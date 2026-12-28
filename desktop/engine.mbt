// 纯 MoonBit（`moonbitlang/core/async`）HTTP 下载引擎。
//
// 所有协程都在 `DlcEngine` attach 的同一个 `@async.TaskGroup` 中协作执行，
// 不创建原生工作线程、不使用 `.c` stub，也不用可变全局变量保存任务状态。
//
// `err_code` 约定：
// - `0`：无错误
// - `1`：URL 非法（含重定向目标不是合法 http/https URL、重定向缺少合法目标）
// - `2`：连接/打开失败（TCP/TLS/HTTP 请求打开失败；任务池满在 `start`/`resume` 同步返回 `-1`）
// - `3`：HTTP 状态错误（响应非 200/206 且不属于可处理的 416 分支，或 10 跳重定向仍未到达 200/206）
// - `4`：文件创建目录、写入 `.part` 或改名失败
// - `5`：响应流读取中断（非超时的读取异常）
// - `7`：SHA-256 与期望值不匹配（已先删除 `.part`，绝不改名生成最终文件）
// - `8`：SHA-256 哈希计算失败（读取 `.part` 失败，非取消导致）
//
// `err_detail` 约定：
// - `10060`：连接或单次读取超时（`@async.with_timeout` 触发）
// - HTTP 状态码：当 `err_code == 3` 时记录触发失败的 HTTP 状态码
// - `0`：其余情况无附加底层码
//
// 参数校验约定：
// - `url` 必须是 `http://` 或 `https://`，host 非空且不含空白/控制字符；非法时 `start` 返回 `-1`。
// - `sha256` 会先去除首尾空白并转小写；空串表示不校验；非空但不是 64 位 hex 时 `start` 直接返回 `-1`
//   （拒绝启动，避免调用方误以为哈希已校验）。
// - `filename` 会清洗路径分隔符、控制字符和 Windows 非法字符并截断到 120 字符，清洗后为空用 `download`。
//
// 一致性约定：
// - 快照按 `slot` 升序返回，且排除已被 `remove` 的任务；`DlcTaskInfo` 是不可变快照副本。
// - 快照中出现 `"canceled"` 状态时，对应 `.part` 已经在状态置位前删除完成（不假装异步已删）。
// - `"done"` 状态下 `downloaded` 与 `total` 都等于最终文件的实际字节数。

const DLC_MAX_ACTIVE : Int = 64

const DLC_MAX_REDIRECTS : Int = 10

const DLC_CONNECT_TIMEOUT_MS : Int = 15000

const DLC_READ_TIMEOUT_MS : Int = 15000

const DLC_DETAIL_TIMEOUT : Int = 10060

const DLC_ERR_URL : Int = 1

const DLC_ERR_OPEN : Int = 2

const DLC_ERR_HTTP_STATUS : Int = 3

const DLC_ERR_FILE : Int = 4

const DLC_ERR_READ : Int = 5

const DLC_ERR_SHA_MISMATCH : Int = 7

const DLC_ERR_HASH : Int = 8

const DLC_FILENAME_MAX_CHARS : Int = 120

#derive(Eq, Debug)
pub(all) struct DlcTaskInfo {
  slot : Int
  state : String
  url : String
  dir : String
  filename : String
  http_status : Int
  err_code : Int
  err_detail : Int
  downloaded : Double
  total : Double
  sha256_expected : String
  sha256_actual : String
  final_path : String
}

pub struct DlcEngine {
  tasks : Map[Int, DlcTaskState]
  mut next_slot : Int
  mut limit_kbps : Int
  mut group : @async.TaskGroup?
  mut closing : Bool
}

pub struct DlcTaskState {
  slot : Int
  url : String
  dir : String
  filename : String
  final_path : String
  sha256_expected : String
  mut state : String
  mut http_status : Int
  mut err_code : Int
  mut err_detail : Int
  mut downloaded : Double
  mut total : Double
  mut sha256_actual : String
  mut etag : String
  mut lastmod : String
  mut cancel_flag : Bool
  mut pause_flag : Bool
  mut dead : Bool
  mut active : Bool
  mut task : @async.Task[Unit]?
}

priv suberror DlcError {
  DlcError(Int, Int, Int)
}

priv enum DlcOutcome {
  DlcFinished
  DlcStopped
  DlcFailed(Int, Int, Int)
}

fn dlc_chars_to_string(arr : Array[Char], start : Int, end : Int) -> String {
  let sb = StringBuilder()
  let lo = if start < 0 { 0 } else { start }
  let hi = if end > arr.length() { arr.length() } else { end }
  for i in lo..<hi {
    sb.write_char(arr[i])
  }
  sb.to_string()
}

fn dlc_hex_lower(bs : Bytes) -> String {
  let digits = "0123456789abcdef".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let b = bs[i].to_int()
    sb.write_char(digits[(b >> 4) & 15])
    sb.write_char(digits[b & 15])
  }
  sb.to_string()
}

fn dlc_join_path(dir : String, name : String) -> String {
  let norm : Array[Char] = []
  for c in dir {
    if c == '\\' {
      norm.push('/')
    } else {
      norm.push(c)
    }
  }
  let mut end = norm.length()
  while end > 1 && norm[end - 1] == '/' {
    if end == 3 && norm[1] == ':' {
      break
    }
    end = end - 1
  }
  let base = dlc_chars_to_string(norm, 0, end)
  if base.is_empty() {
    name
  } else if norm[end - 1] == '/' {
    base + name
  } else {
    base + "/" + name
  }
}

fn dlc_part_path(t : DlcTaskState) -> String {
  dlc_join_path(t.dir, t.filename + ".part")
}

fn dlc_sanitize_filename(raw : String) -> String {
  // 先剥离目录部分，防止传入 "../../x" 或 "C:\\a\\b.zip"。
  let chars = raw.to_array()
  let mut seg_start = 0
  for i in 0..<chars.length() {
    if chars[i] == '/' || chars[i] == '\\' {
      seg_start = i + 1
    }
  }
  let out : Array[Char] = []
  for i in seg_start..<chars.length() {
    let c = chars[i]
    let code = c.to_int()
    if code < 32 || code == 127 {
      continue
    }
    match c {
      ':' | '*' | '?' | '"' | '<' | '>' | '|' | '/' | '\\' => continue
      _ => out.push(c)
    }
  }
  while out.length() > 0 && (out[out.length() - 1] == '.' || out[out.length() - 1] == ' ') {
    ignore(out.pop())
  }
  while out.length() > 0 && out[0] == ' ' {
    ignore(out.remove(0))
  }
  if out.length() > DLC_FILENAME_MAX_CHARS {
    out.truncate(DLC_FILENAME_MAX_CHARS)
    while out.length() > 0 && (out[out.length() - 1] == '.' || out[out.length() - 1] == ' ') {
      ignore(out.pop())
    }
  }
  let s = dlc_chars_to_string(out, 0, out.length())
  if s.is_empty() || s == "." || s == ".." {
    "download"
  } else {
    s
  }
}

fn dlc_normalize_sha256(raw : String) -> String? {
  let t = raw.trim().to_owned().to_lower()
  if t.is_empty() {
    return Some("")
  }
  let arr = t.to_array()
  if arr.length() != 64 {
    return None
  }
  for c in arr {
    let code = c.to_int()
    let ok = (code >= 48 && code <= 57) || (code >= 97 && code <= 102)
    if !ok {
      return None
    }
  }
  Some(t)
}

fn dlc_match_prefix_ci(arr : Array[Char], prefix : String) -> Bool {
  let p = prefix.to_array()
  if arr.length() < p.length() {
    return false
  }
  for i in 0..<p.length() {
    if arr[i].to_ascii_lowercase() != p[i] {
      return false
    }
  }
  true
}

fn dlc_is_digit(c : Char) -> Bool {
  let code = c.to_int()
  code >= 48 && code <= 57
}

fn dlc_is_valid_http_url(raw : String) -> Bool {
  if raw.is_empty() {
    return false
  }
  for c in raw {
    let code = c.to_int()
    if c.is_whitespace() || code < 32 || code == 127 || c == '\\' {
      return false
    }
  }
  let arr = raw.to_array()
  let auth_start = if dlc_match_prefix_ci(arr, "http://") {
    7
  } else if dlc_match_prefix_ci(arr, "https://") {
    8
  } else {
    return false
  }
  let mut auth_end = arr.length()
  for i in auth_start..<arr.length() {
    if arr[i] == '/' || arr[i] == '?' || arr[i] == '#' {
      auth_end = i
      break
    }
  }
  if auth_end <= auth_start {
    return false
  }
  let mut host_start = auth_start
  for i in auth_start..<auth_end {
    if arr[i] == '@' {
      host_start = i + 1
    }
  }
  if host_start >= auth_end {
    return false
  }
  if arr[host_start] == '[' {
    let mut close = -1
    for i in (host_start + 1)..<auth_end {
      if arr[i] == ']' {
        close = i
        break
      }
    }
    if close <= host_start + 1 {
      return false
    }
    if close + 1 < auth_end {
      if arr[close + 1] != ':' || close + 2 >= auth_end {
        return false
      }
      for i in (close + 2)..<auth_end {
        if !dlc_is_digit(arr[i]) {
          return false
        }
      }
    }
    return true
  }
  let mut colon = auth_end
  for i in host_start..<auth_end {
    if arr[i] == ':' {
      colon = i
      break
    }
  }
  if colon == host_start {
    return false
  }
  if colon < auth_end {
    if colon + 1 >= auth_end {
      return false
    }
    for i in (colon + 1)..<auth_end {
      if !dlc_is_digit(arr[i]) {
        return false
      }
    }
  }
  true
}

fn dlc_strip_fragment(s : String) -> String {
  let chars = s.to_array()
  for i in 0..<chars.length() {
    if chars[i] == '#' {
      return dlc_chars_to_string(chars, 0, i)
    }
  }
  s
}

fn dlc_index_of_char(arr : Array[Char], ch : Char, start : Int) -> Int {
  for i in start..<arr.length() {
    if arr[i] == ch {
      return i
    }
  }
  -1
}

fn dlc_last_index_of_char(arr : Array[Char], ch : Char) -> Int {
  let mut found = -1
  for i in 0..<arr.length() {
    if arr[i] == ch {
      found = i
    }
  }
  found
}

fn dlc_request_url_clean(raw : String) -> String {
  let s = dlc_strip_fragment(raw)
  let sc = s.to_array()
  let mut colon = -1
  let sc_limit = sc.length() - 2
  for i in 0..<sc_limit {
    if sc[i] == ':' && sc[i + 1] == '/' && sc[i + 2] == '/' {
      colon = i
      break
    }
  }
  if colon < 0 {
    return s
  }
  let auth_start = colon + 3
  let mut i = auth_start
  while i < sc.length() && sc[i] != '/' && sc[i] != '?' {
    i = i + 1
  }
  if i == sc.length() {
    return s + "/"
  }
  if sc[i] == '?' {
    return dlc_chars_to_string(sc, 0, i) + "/" + dlc_chars_to_string(sc, i, sc.length())
  }
  s
}

fn dlc_normalize_dot_path(path_and_query : String) -> String {
  let chars = path_and_query.to_array()
  let q_idx_raw = dlc_index_of_char(chars, '?', 0)
  let q_idx = if q_idx_raw < 0 { chars.length() } else { q_idx_raw }
  let path = dlc_chars_to_string(chars, 0, q_idx)
  let query = dlc_chars_to_string(chars, q_idx, chars.length())
  let stack : Array[String] = []
  for seg in path.split("/") {
    let s = seg.to_owned()
    if s.is_empty() || s == "." {
      continue
    } else if s == ".." {
      if !stack.is_empty() {
        ignore(stack.pop())
      }
    } else {
      stack.push(s)
    }
  }
  let body = if path.has_prefix("/") {
    "/" + stack.join("/")
  } else {
    stack.join("/")
  }
  let with_slash = if body.is_empty() {
    "/"
  } else if path.has_suffix("/") && !body.has_suffix("/") {
    body + "/"
  } else {
    body
  }
  with_slash + query
}

fn dlc_has_uri_scheme(s : String) -> Bool {
  let arr = s.to_array()
  if arr.length() == 0 || !arr[0].is_ascii_alphabetic() {
    return false
  }
  for i in 1..<arr.length() {
    let c = arr[i]
    if c == ':' {
      return true
    }
    if c == '/' || c == '?' {
      return false
    }
    if !((c.is_ascii_alphabetic() || c.is_ascii_digit()) || c == '+' || c == '-' || c == '.') {
      return false
    }
  }
  false
}

fn dlc_resolve_location(base : String, loc_raw : String) -> String? {
  let loc = loc_raw.trim().to_owned()
  if loc.is_empty() {
    return None
  }
  let base_clean = dlc_request_url_clean(base)
  let loc_bare = dlc_strip_fragment(loc)
  if dlc_has_uri_scheme(loc_bare) {
    let low = loc_bare.to_lower()
    if low.has_prefix("http://") || low.has_prefix("https://") {
      return Some(dlc_request_url_clean(loc_bare))
    }
    return None
  }
  let base_chars = base_clean.to_array()
  let colon = dlc_index_of_char(base_chars, ':', 0)
  if colon < 0 || colon + 3 >= base_chars.length() {
    return None
  }
  let scheme = dlc_chars_to_string(base_chars, 0, colon)
  let auth_start = colon + 3
  let mut path_start = base_chars.length()
  for i in auth_start..<base_chars.length() {
    if base_chars[i] == '/' {
      path_start = i
      break
    }
  }
  let authority = dlc_chars_to_string(base_chars, auth_start, path_start)
  if authority.is_empty() {
    return None
  }
  let origin = scheme + "://" + authority
  if loc_bare.has_prefix("//") {
    return Some(dlc_request_url_clean(scheme + ":" + loc_bare))
  }
  if loc_bare.has_prefix("/") {
    return Some(dlc_request_url_clean(origin + dlc_normalize_dot_path(loc_bare)))
  }
  if loc_bare.is_empty() {
    return Some(base_clean)
  }
  let base_path_chars = dlc_chars_to_string(base_chars, path_start, base_chars.length()).to_array()
  let mut bp_end = base_path_chars.length()
  for i in 0..<base_path_chars.length() {
    if base_path_chars[i] == '?' {
      bp_end = i
      break
    }
  }
  let bp = dlc_chars_to_string(base_path_chars, 0, bp_end)
  if loc_bare.has_prefix("?") {
    return Some(dlc_request_url_clean(origin + bp + loc_bare))
  }
  let last_slash = dlc_last_index_of_char(bp.to_array(), '/')
  let dir_part = if last_slash >= 0 {
    dlc_chars_to_string(bp.to_array(), 0, last_slash + 1)
  } else {
    "/"
  }
  Some(dlc_request_url_clean(origin + dlc_normalize_dot_path(dir_part + loc_bare)))
}

fn dlc_header_str(
  headers : Map[@http.CaseInsensitiveString, String],
  name : String,
) -> String? {
  match headers.get(@http.CaseInsensitiveString(name)) {
    Some(v) => {
      let t = v.trim().to_owned()
      if t.is_empty() {
        None
      } else {
        Some(t)
      }
    }
    None => None
  }
}

fn dlc_capture_validators(
  t : DlcTaskState,
  headers : Map[@http.CaseInsensitiveString, String],
) -> Unit {
  t.etag = dlc_header_str(headers, "ETag").unwrap_or("")
  t.lastmod = dlc_header_str(headers, "Last-Modified").unwrap_or("")
}

fn dlc_if_range_value(t : DlcTaskState) -> String {
  if !t.etag.is_empty() && !t.etag.has_prefix("W/") {
    t.etag
  } else {
    t.lastmod
  }
}

fn dlc_parse_content_length(
  headers : Map[@http.CaseInsensitiveString, String],
) -> Int64 {
  match dlc_header_str(headers, "Content-Length") {
    None => -1L
    Some(s) => {
      let mut v = 0L
      let mut digits = 0
      for c in s {
        if !dlc_is_digit(c) {
          return -1L
        }
        if v < 1000000000000000L {
          v = v * 10L + (c.to_int() - 48).to_int64()
        }
        digits = digits + 1
      }
      if digits == 0 {
        -1L
      } else {
        v
      }
    }
  }
}

fn dlc_parse_content_range_total(s : String) -> Int64 {
  let chars = s.trim().to_owned().to_array()
  let slash = dlc_last_index_of_char(chars, '/')
  if slash < 0 || slash + 1 >= chars.length() {
    return -1L
  }
  let mut v = 0L
  let mut digits = 0
  for i in (slash + 1)..<chars.length() {
    if !dlc_is_digit(chars[i]) {
      return -1L
    }
    if v < 100000000000000L {
      v = v * 10L + (chars[i].to_int() - 48).to_int64()
    }
    digits = digits + 1
  }
  if digits == 0 {
    -1L
  } else {
    v
  }
}

fn dlc_is_redirect_code(code : Int) -> Bool {
  code == 301 || code == 302 || code == 303 || code == 307 || code == 308
}

fn dlc_build_get_headers(
  t : DlcTaskState,
  offset : Int64,
) -> Map[@http.CaseInsensitiveString, String] {
  let h : Map[@http.CaseInsensitiveString, String] = Map([])
  h[@http.CaseInsensitiveString("User-Agent")] = "SwitchRecomp-Desktop/0.1.0"
  h[@http.CaseInsensitiveString("Accept-Encoding")] = "identity"
  if offset > 0L {
    h[@http.CaseInsensitiveString("Range")] = "bytes=" + offset.to_string() + "-"
    let v = dlc_if_range_value(t)
    if !v.is_empty() {
      h[@http.CaseInsensitiveString("If-Range")] = v
    }
  }
  h
}

async fn dlc_remove_quiet(path : String) -> Unit {
  @fs.remove(path, allow_missing=true) catch {
    _ => ()
  }
}

async fn dlc_file_size_or_zero(path : String) -> Int64 {
  try @fs.file_size(path) catch {
    e if @async.is_being_cancelled() => raise e
    _ => 0L
  }
}

async fn dlc_open_stream(
  t : DlcTaskState,
  offset : Int64,
) -> (@http.ResponseHeader, @http.ClientConnection) {
  let mut url = dlc_request_url_clean(t.url)
  let mut last_http = 0
  for _hop in 0..<DLC_MAX_REDIRECTS {
    url = dlc_request_url_clean(url)
    if !dlc_is_valid_http_url(url) {
      raise DlcError(DLC_ERR_URL, 0, last_http)
    }
    let h = dlc_build_get_headers(t, offset)
    let (resp, conn) = @async.with_timeout(
      DLC_CONNECT_TIMEOUT_MS,
      () => @http.get_stream(url[:], headers=h),
      error=DlcError(DLC_ERR_OPEN, DLC_DETAIL_TIMEOUT, 0),
    ) catch {
      DlcError(code, detail, st) => raise DlcError(code, detail, st)
      e if @async.is_being_cancelled() => raise e
      _ => raise DlcError(DLC_ERR_OPEN, 0, 0)
    }
    last_http = resp.code
    t.http_status = resp.code
    if dlc_is_redirect_code(resp.code) {
      match dlc_header_str(resp.headers, "Location") {
        Some(loc) => {
          conn.close()
          match dlc_resolve_location(url, loc) {
            Some(next_url) => {
              if !dlc_is_valid_http_url(next_url) {
                raise DlcError(DLC_ERR_URL, 0, resp.code)
              }
              url = dlc_request_url_clean(next_url)
              continue
            }
            None => raise DlcError(DLC_ERR_URL, 0, resp.code)
          }
        }
        None => return (resp, conn)
      }
    } else {
      return (resp, conn)
    }
  }
  raise DlcError(DLC_ERR_HTTP_STATUS, last_http, last_http)
}

async fn dlc_open_part_file(part : String, append_mode : Bool) -> @fs.File {
  try {
    if append_mode {
      @fs.open(
        part,
        mode=@fs.Mode::WriteOnly,
        create_mode=@fs.CreateMode::OpenOrCreate,
        append=true,
      )
    } else {
      @fs.open(
        part,
        mode=@fs.Mode::WriteOnly,
        create_mode=@fs.CreateMode::CreateOrTruncate,
      )
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => raise DlcError(DLC_ERR_FILE, 0, 0)
  }
}

async fn dlc_read_chunk(
  conn : @http.ClientConnection,
  status : Int,
) -> Bytes? {
  @async.with_timeout(
    DLC_READ_TIMEOUT_MS,
    () => conn.read(),
    error=DlcError(DLC_ERR_READ, DLC_DETAIL_TIMEOUT, status),
  ) catch {
    DlcError(code, detail, st) => raise DlcError(code, detail, st)
    e if @async.is_being_cancelled() => raise e
    _ => raise DlcError(DLC_ERR_READ, 0, status)
  }
}

async fn dlc_pace_bytes(
  eng : DlcEngine,
  t : DlcTaskState,
  lim : Int,
  session_bytes : Int64,
  win_start_ms : Double,
  win_start_bytes : Int64,
) -> Unit {
  let target_ms = (session_bytes - win_start_bytes).to_double() * 1000.0 /
    (lim.to_double() * 1024.0)
  while !t.cancel_flag && !t.pause_flag && !t.dead {
    if eng.limit_kbps != lim {
      break
    }
    let elapsed = @async.now().to_double() - win_start_ms
    if elapsed >= target_ms {
      break
    }
    let rem = target_ms - elapsed
    let slp : Int = if rem > 40.0 {
      40
    } else if rem > 1.0 {
      rem.to_int()
    } else {
      1
    }
    @async.sleep(slp)
  }
}

async fn dlc_download_body(
  eng : DlcEngine,
  t : DlcTaskState,
  part : String,
  conn : @http.ClientConnection,
  offset : Int64,
  total_i64 : Int64,
  status : Int,
  append_mode : Bool,
) -> Bool {
  let f = dlc_open_part_file(part, append_mode) catch {
    e if @async.is_being_cancelled() => {
      conn.close()
      raise e
    }
    DlcError(code, detail, _) => {
      conn.close()
      t.err_code = code
      t.err_detail = detail
      return false
    }
    _ => {
      conn.close()
      t.err_code = DLC_ERR_FILE
      t.err_detail = 0
      return false
    }
  }
  defer {
    f.close()
    conn.close()
  }
  t.downloaded = offset.to_double()
  t.total = total_i64.to_double()
  t.state = "downloading"
  let ok : Bool = try {
    let mut done = false
    let mut sess_bytes = 0L
    let mut last_lim = eng.limit_kbps
    let mut win_start_ms = @async.now().to_double()
    let mut win_start_bytes = 0L
    while !done {
      if t.cancel_flag || t.pause_flag || t.dead {
        break
      }
      let chunk = dlc_read_chunk(conn, status)
      match chunk {
        None => done = true
        Some(data) => {
          if data.length() == 0 {
            continue
          }
          try f.write(data[:]) catch {
            e if @async.is_being_cancelled() => raise e
            _ => raise DlcError(DLC_ERR_FILE, 0, status)
          }
          sess_bytes = sess_bytes + data.length().to_int64()
          t.downloaded = (offset + sess_bytes).to_double()
          let lim = eng.limit_kbps
          if lim != last_lim {
            // 限速值变化时重新锚定窗口，避免降速偿还历史欠账或提速补偿性爆发。
            last_lim = lim
            win_start_ms = @async.now().to_double()
            win_start_bytes = sess_bytes
          }
          if lim > 0 {
            dlc_pace_bytes(eng, t, lim, sess_bytes, win_start_ms, win_start_bytes)
            if eng.limit_kbps != lim {
              last_lim = eng.limit_kbps
              win_start_ms = @async.now().to_double()
              win_start_bytes = sess_bytes
            }
          }
        }
      }
    }
    done && !t.cancel_flag && !t.pause_flag && !t.dead
  } catch {
    DlcError(code, detail, st) => {
      t.err_code = code
      t.err_detail = detail
      t.http_status = st
      false
    }
    e if @async.is_being_cancelled() => raise e
    _ => {
      t.err_code = DLC_ERR_READ
      t.err_detail = 0
      t.http_status = status
      false
    }
  }
  if ok {
    f.sync(only_data=true) catch {
      _ => ()
    }
  }
  ok
}

async fn dlc_run_attempts(
  eng : DlcEngine,
  t : DlcTaskState,
  restart : Bool,
) -> DlcOutcome {
  t.state = "connecting"
  if t.cancel_flag || t.pause_flag || t.dead {
    return DlcStopped
  }
  let part = dlc_part_path(t)
  try @fs.mkdir(t.dir, recursive=true, allow_existing=true) catch {
    e if @async.is_being_cancelled() => raise e
    _ => return DlcFailed(DLC_ERR_FILE, 0, t.http_status)
  }
  if restart {
    dlc_remove_quiet(part)
    t.etag = ""
    t.lastmod = ""
  }
  let mut offset = dlc_file_size_or_zero(part)
  if offset < 0L {
    offset = 0L
  }
  let mut force_restart = restart
  for attempt in 0..<2 {
    if t.cancel_flag || t.pause_flag || t.dead {
      return DlcStopped
    }
    let req_off = if force_restart { 0L } else { offset }
    let (resp, conn) = dlc_open_stream(t, req_off) catch {
      DlcError(code, detail, st) => return DlcFailed(code, detail, st)
      e if @async.is_being_cancelled() => raise e
      _ => return DlcFailed(DLC_ERR_OPEN, 0, 0)
    }
    t.http_status = resp.code
    if resp.code == 416 {
      conn.close()
      if attempt == 0 {
        let cr_total = match dlc_header_str(resp.headers, "Content-Range") {
          Some(cs) => dlc_parse_content_range_total(cs)
          None => -1L
        }
        if !force_restart && req_off > 0L && cr_total >= 0L && req_off == cr_total {
          t.downloaded = offset.to_double()
          t.total = offset.to_double()
          return DlcFinished
        }
        force_restart = true
        offset = 0L
        dlc_remove_quiet(part)
        continue
      }
      return DlcFailed(DLC_ERR_HTTP_STATUS, resp.code, resp.code)
    }
    if resp.code != 200 && resp.code != 206 {
      conn.close()
      return DlcFailed(DLC_ERR_HTTP_STATUS, resp.code, resp.code)
    }
    if t.cancel_flag || t.pause_flag || t.dead {
      conn.close()
      return DlcStopped
    }
    dlc_capture_validators(t, resp.headers)
    let cl = dlc_parse_content_length(resp.headers)
    let mut eff_offset = req_off
    let mut append_mode = false
    if resp.code == 200 || force_restart {
      // 200 回退或强制重下：从 0 截断重写，绝不把新响应拼到旧偏移后。
      eff_offset = 0L
    } else if resp.code == 206 && req_off > 0L {
      append_mode = true
    }
    let total_i64 = if cl >= 0L { eff_offset + cl } else { 0L }
    let body_ok = dlc_download_body(
      eng, t, part, conn, eff_offset, total_i64, resp.code, append_mode,
    )
    if body_ok {
      return DlcFinished
    } else if t.cancel_flag || t.pause_flag || t.dead {
      return DlcStopped
    } else {
      let code = if t.err_code == 0 { DLC_ERR_READ } else { t.err_code }
      return DlcFailed(code, t.err_detail, t.http_status)
    }
  }
  DlcFailed(DLC_ERR_HTTP_STATUS, 416, 416)
}

async fn dlc_hash_part(part : String, t : DlcTaskState) -> String? {
  try {
    let f = @fs.open(part, mode=@fs.Mode::ReadOnly)
    defer f.close()
    let h = @sha256.Sha256()
    let mut reading = true
    let mut aborted = false
    while reading {
      if t.cancel_flag || t.dead {
        aborted = true
        reading = false
      } else {
        let chunk = f.read()
        match chunk {
          None => reading = false
          Some(data) => if data.length() > 0 {
            h.update(data[:])
          }
        }
      }
    }
    if aborted {
      None
    } else {
      Some(dlc_hex_lower(h.finish()))
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
}

async fn dlc_write_sidecar_quiet(path : String, content : String) -> Unit {
  @fs.write_text(path, content) catch {
    _ => ()
  }
}

async fn dlc_finish_task_inner(
  t : DlcTaskState,
  outcome : DlcOutcome,
) -> Unit {
  let part = dlc_part_path(t)
  let final_p = t.final_path
  if t.dead {
    // remove：只清理 .part，绝不触碰已完成的最终文件。
    dlc_remove_quiet(part)
    t.state = "canceled"
    return
  }
  if t.cancel_flag {
    // 先确认 .part 已删，再把状态标为 canceled（快照一致性硬保证）。
    dlc_remove_quiet(part)
    t.state = "canceled"
    t.err_code = 0
    t.err_detail = 0
    return
  }
  match outcome {
    DlcStopped => {
      if t.pause_flag {
        t.state = "paused"
        let sz = dlc_file_size_or_zero(part)
        if sz >= 0L {
          t.downloaded = sz.to_double()
        }
      } else {
        dlc_remove_quiet(part)
        t.cancel_flag = true
        t.state = "canceled"
        t.err_code = 0
        t.err_detail = 0
      }
    }
    DlcFailed(code, detail, st) => {
      t.state = "failed"
      t.err_code = code
      t.err_detail = detail
      if st != 0 || t.http_status == 0 {
        t.http_status = st
      }
    }
    DlcFinished => {
      if t.pause_flag {
        t.state = "paused"
        let sz = dlc_file_size_or_zero(part)
        if sz >= 0L {
          t.downloaded = sz.to_double()
        }
      } else {
        t.state = "verifying"
        let hash_opt = dlc_hash_part(part, t)
        if t.cancel_flag || t.dead {
          dlc_remove_quiet(part)
          t.state = "canceled"
          t.err_code = 0
          t.err_detail = 0
        } else {
          match hash_opt {
            None => {
              t.state = "failed"
              t.err_code = DLC_ERR_HASH
              t.err_detail = 0
            }
            Some(hex) => {
              t.sha256_actual = hex
              if !t.sha256_expected.is_empty() && t.sha256_expected != hex {
                dlc_remove_quiet(part)
                t.state = "failed"
                t.err_code = DLC_ERR_SHA_MISMATCH
                t.err_detail = 0
              } else {
                let renamed = try {
                  @fs.rename(part, final_p, replace=true)
                  true
                } catch {
                  _ => false
                }
                if renamed {
                  let sz = dlc_file_size_or_zero(final_p)
                  t.state = "done"
                  t.err_code = 0
                  t.err_detail = 0
                  if sz >= 0L {
                    t.downloaded = sz.to_double()
                    t.total = sz.to_double()
                  } else {
                    t.total = t.downloaded
                  }
                  if !t.sha256_expected.is_empty() {
                    dlc_write_sidecar_quiet(
                      final_p + ".sha256",
                      hex + "  " + t.filename + "\n",
                    )
                  }
                } else {
                  t.state = "failed"
                  t.err_code = DLC_ERR_FILE
                  t.err_detail = 0
                }
              }
            }
          }
        }
      }
    }
  }
  if t.dead {
    // 覆盖 verify/rename 让出事件循环期间收到 remove 的情况。
    dlc_remove_quiet(part)
  }
}

async fn dlc_finish_task(
  eng : DlcEngine,
  t : DlcTaskState,
  outcome : DlcOutcome,
) -> Unit {
  try dlc_finish_task_inner(t, outcome) catch {
    _ => if t.state != "done" && t.state != "canceled" {
      t.state = "failed"
      if t.err_code == 0 {
        t.err_code = DLC_ERR_READ
      }
    }
  }
  if t.dead {
    eng.tasks.remove(t.slot)
  }
  t.active = false
  t.task = None
}

fn dlc_spawn_task_coroutine(
  eng : DlcEngine,
  t : DlcTaskState,
  restart : Bool,
  group : @async.TaskGroup,
) -> Unit {
  let task = group.spawn(
    () => {
      // 编译器取消信号不被普通 try/catch 捕获，须由 handle_cancellation 接住（返回 None）。
      let outcome : DlcOutcome = match @async.handle_cancellation(() => {
        try dlc_run_attempts(eng, t, restart) catch {
          DlcError(code, detail, st) => DlcFailed(code, detail, st)
          e if @async.is_being_cancelled() => raise e
          _ => DlcFailed(DLC_ERR_READ, 0, t.http_status)
        }
      }) {
        Some(o) => o
        None => DlcStopped
      }
      @async.protect_from_cancel(() => dlc_finish_task(eng, t, outcome))
    },
    no_wait=true,
    allow_failure=true,
  )
  t.task = Some(task)
}

fn dlc_schedule_part_cleanup(
  eng : DlcEngine,
  t : DlcTaskState,
  part : String,
  forget : Bool,
  mark_canceled : Bool,
) -> Unit {
  match eng.group {
    Some(group) => {
      t.active = true
      let task = group.spawn(
        () => {
          @async.protect_from_cancel(() => {
            try {
              dlc_remove_quiet(part)
            } catch {
              _ => ()
            }
            if forget || t.dead {
              eng.tasks.remove(t.slot)
            } else if mark_canceled {
              t.state = "canceled"
              t.err_code = 0
              t.err_detail = 0
            }
            t.active = false
            t.task = None
          })
        },
        no_wait=true,
        allow_failure=true,
      )
      t.task = Some(task)
    }
    None =>
      if forget || t.dead {
        eng.tasks.remove(t.slot)
        t.active = false
      }
  }
}

fn dlc_active_count(eng : DlcEngine) -> Int {
  let mut n = 0
  for _slot, t in eng.tasks {
    if t.active {
      n = n + 1
    }
  }
  n
}

pub fn dlc_engine_new() -> DlcEngine {
  { tasks: Map([]), next_slot: 1, limit_kbps: 0, group: None, closing: false }
}

pub fn dlc_engine_attach(self : DlcEngine, group : @async.TaskGroup) -> Unit {
  self.group = Some(group)
  self.closing = false
}

pub fn dlc_engine_detach(self : DlcEngine) -> Unit {
  self.group = None
}

pub fn dlc_engine_start(
  self : DlcEngine,
  url : String,
  dir : String,
  filename : String,
  sha256~ : String = "",
) -> Int {
  if self.closing {
    return -1
  }
  match self.group {
    None => -1
    Some(group) => {
      if !dlc_is_valid_http_url(url) || dir.trim().is_empty() {
        return -1
      }
      let expected = match dlc_normalize_sha256(sha256) {
        Some(s) => s
        None => return -1
      }
      if dlc_active_count(self) >= DLC_MAX_ACTIVE {
        return -1
      }
      let clean_name = dlc_sanitize_filename(filename)
      let slot = self.next_slot
      self.next_slot = slot + 1
      let final_p = dlc_join_path(dir, clean_name)
      let t : DlcTaskState = {
        slot,
        url,
        dir,
        filename: clean_name,
        final_path: final_p,
        sha256_expected: expected,
        state: "queued",
        http_status: 0,
        err_code: 0,
        err_detail: 0,
        downloaded: 0.0,
        total: 0.0,
        sha256_actual: "",
        etag: "",
        lastmod: "",
        cancel_flag: false,
        pause_flag: false,
        dead: false,
        active: true,
        task: None,
      }
      self.tasks[slot] = t
      dlc_spawn_task_coroutine(self, t, false, group)
      slot
    }
  }
}

pub fn dlc_engine_pause(self : DlcEngine, slot : Int) -> Unit {
  match self.tasks.get(slot) {
    Some(t) => {
      if t.dead || t.cancel_flag {
        return
      }
      if t.state == "queued" || t.state == "connecting" || t.state == "downloading" {
        t.pause_flag = true
        t.state = "paused"
        if t.active {
          if t.task is Some(task) {
            task.cancel()
          }
        }
      }
    }
    None => ()
  }
}

pub fn dlc_engine_resume(
  self : DlcEngine,
  slot : Int,
  restart~ : Bool = false,
) -> Int {
  if self.closing {
    return -1
  }
  match (self.group, self.tasks.get(slot)) {
    (Some(group), Some(t)) => {
      if t.dead || t.active {
        return -1
      }
      if dlc_active_count(self) >= DLC_MAX_ACTIVE {
        return -1
      }
      t.cancel_flag = false
      t.pause_flag = false
      if restart {
        t.etag = ""
        t.lastmod = ""
      }
      t.err_code = 0
      t.err_detail = 0
      t.http_status = 0
      t.sha256_actual = ""
      t.state = "queued"
      t.active = true
      dlc_spawn_task_coroutine(self, t, restart, group)
      slot
    }
    _ => -1
  }
}

pub fn dlc_engine_cancel(self : DlcEngine, slot : Int) -> Unit {
  match self.tasks.get(slot) {
    Some(t) => {
      if t.state == "done" || t.dead {
        return
      }
      t.cancel_flag = true
      t.pause_flag = false
      if t.active {
        if t.task is Some(task) {
          task.cancel()
        }
      } else if t.state != "canceled" {
        // 非运行态（如 paused/failed）也必须异步删掉 .part 后才标 canceled。
        dlc_schedule_part_cleanup(
          self,
          t,
          dlc_part_path(t),
          false,
          true,
        )
      }
    }
    None => ()
  }
}

pub fn dlc_engine_remove(self : DlcEngine, slot : Int) -> Unit {
  match self.tasks.get(slot) {
    Some(t) => {
      t.cancel_flag = true
      t.pause_flag = false
      t.dead = true
      if t.active {
        if t.task is Some(task) {
          task.cancel()
        }
      } else {
        dlc_schedule_part_cleanup(
          self,
          t,
          dlc_part_path(t),
          true,
          false,
        )
      }
    }
    None => ()
  }
}

pub fn dlc_engine_set_limit_kbps(self : DlcEngine, kbps : Int) -> Unit {
  self.limit_kbps = if kbps < 0 { 0 } else { kbps }
}

pub fn dlc_engine_snapshot(self : DlcEngine) -> Array[DlcTaskInfo] {
  let out : Array[DlcTaskInfo] = []
  for _slot, t in self.tasks {
    if t.dead {
      continue
    }
    out.push({
      slot: t.slot,
      state: t.state,
      url: t.url,
      dir: t.dir,
      filename: t.filename,
      http_status: t.http_status,
      err_code: t.err_code,
      err_detail: t.err_detail,
      downloaded: t.downloaded,
      total: t.total,
      sha256_expected: t.sha256_expected,
      sha256_actual: t.sha256_actual,
      final_path: t.final_path,
    })
  }
  out.sort_by_key(t => t.slot)
  out
}

pub fn dlc_engine_shutdown(self : DlcEngine) -> Unit {
  self.closing = true
  for _slot, t in self.tasks {
    if t.state != "done" && t.state != "failed" && t.state != "canceled" {
      t.cancel_flag = true
      t.pause_flag = false
      if t.active {
        if t.task is Some(task) {
          task.cancel()
        }
      } else {
        dlc_schedule_part_cleanup(
          self,
          t,
          dlc_part_path(t),
          false,
          true,
        )
      }
    }
  }
}
