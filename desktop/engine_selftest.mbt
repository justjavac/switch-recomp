// `engine.mbt` 的纯 `core/async` 自测（不依赖任何 BUI / UI 包）。
//
// 可在默认 `core/async` 事件循环（普通 `async fn main`）中运行，也可在
// `run_window` 外部任务组中直接 `await`（本文件只使用 `core/async` 调度原语）。
//
// Windows IOCP 约束遵守：
// - 监听 socket 只在 `group.add_defer` 中关闭（保证所有子协程先终止，`accept()` 先完成取消）；
// - 连接 socket 只由处理该连接的协程自己的 `defer conn.close()` 关闭；
// - 所有等待轮询都有次数上限，整体再包一层 90s `@async.with_timeout`。

priv struct DlcStRequest {
  target : String
  path : String
  range : String
  if_range : String
  user_agent : String
  accept_encoding : String
}

priv struct DlcStReply {
  status : Int
  reason : String
  headers : Array[(String, String)]
  body : Bytes
  trickle_chunk : Int
  trickle_delay_ms : Int
}

priv struct DlcStServerState {
  requests : Array[DlcStRequest]
  mut responder : (DlcStRequest) -> DlcStReply
}

priv struct DlcStChecker {
  mut passed : Int
  mut failed : Int
  logs : Array[String]
}

fn dlc_st_record(c : DlcStChecker, cond : Bool, name : String, detail : String) -> Unit {
  if cond {
    c.passed = c.passed + 1
    c.logs.push("PASS " + name)
  } else {
    c.failed = c.failed + 1
    c.logs.push("FAIL " + name + " | " + detail)
  }
}

fn dlc_st_info(c : DlcStChecker, msg : String) -> Unit {
  c.logs.push("INFO " + msg)
}

fn dlc_st_chars_to_string(arr : Array[Char], start : Int, end : Int) -> String {
  let sb = StringBuilder()
  let lo = if start < 0 { 0 } else { start }
  let hi = if end > arr.length() { arr.length() } else { end }
  for i in lo..<hi {
    sb.write_char(arr[i])
  }
  sb.to_string()
}

fn dlc_st_hex(bs : Bytes) -> String {
  let digits = "0123456789abcdef".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let b = bs[i].to_int()
    sb.write_char(digits[(b >> 4) & 15])
    sb.write_char(digits[b & 15])
  }
  sb.to_string()
}

fn dlc_st_make_payload(size : Int, seed : Int) -> Bytes {
  Bytes::makei(size, i => {
    let v = (i * 31 + seed * 17 + (i >> 7) + (i % 13) * 7) % 251
    v.to_byte()
  })
}

fn dlc_st_join(dir : String, name : String) -> String {
  let norm = dir.replace_all(old="\\", new="/")
  if norm.has_suffix("/") {
    norm + name
  } else {
    norm + "/" + name
  }
}

fn dlc_st_find_byte(arr : Array[Byte], needle : Array[Byte], start : Int) -> Int {
  if needle.length() == 0 || arr.length() < needle.length() {
    return -1
  }
  let scan_hi = arr.length() - needle.length() + 1
  for i in start..<scan_hi {
    let mut ok = true
    for j in 0..<needle.length() {
      if arr[i + j] != needle[j] {
        ok = false
        break
      }
    }
    if ok {
      return i
    }
  }
  -1
}

async fn dlc_st_read_head(conn : @socket.Tcp) -> String? {
  let buf : Array[Byte] = []
  let marker = [13, 10, 13, 10].map(b => b.to_byte())
  let mut reading = true
  let mut found : String? = None
  while reading {
    if dlc_st_find_byte(buf, marker, 0) >= 0 {
      found = Some(@utf8.decode_lossy(Bytes::from_array(buf)[:]))
      reading = false
    } else if buf.length() > 65536 {
      reading = false
    } else {
      let chunk = @async.with_timeout(15000, () => conn.read()) catch {
        _ => None
      }
      match chunk {
        None => reading = false
        Some(data) => {
          if data.length() == 0 {
            reading = false
          } else {
            for i in 0..<data.length() {
              buf.push(data[i])
            }
          }
        }
      }
    }
  }
  found
}

fn dlc_st_split_lines(s : String) -> Array[String] {
  let out : Array[String] = []
  for line in s.split("\r\n") {
    out.push(line.to_owned())
  }
  out
}

fn dlc_st_parse_request(head : String) -> DlcStRequest {
  let lines = dlc_st_split_lines(head)
  let mut target = "/"
  if lines.length() > 0 {
    let chars = lines[0].to_array()
    let sp1 = dlc_st_index_of(chars, ' ', 0)
    if sp1 >= 0 {
      let sp2 = dlc_st_index_of(chars, ' ', sp1 + 1)
      let end = if sp2 >= 0 { sp2 } else { chars.length() }
      target = dlc_st_chars_to_string(chars, sp1 + 1, end)
    }
  }
  let t_chars = target.to_array()
  let q = dlc_st_index_of(t_chars, '?', 0)
  let path = if q >= 0 {
    dlc_st_chars_to_string(t_chars, 0, q)
  } else {
    target
  }
  let mut range = ""
  let mut if_range = ""
  let mut ua = ""
  let mut ae = ""
  for i in 1..<lines.length() {
    let lc = lines[i].to_array()
    let colon = dlc_st_index_of(lc, ':', 0)
    if colon <= 0 {
      continue
    }
    let name = dlc_st_chars_to_string(lc, 0, colon).to_lower()
    let value = dlc_st_chars_to_string(lc, colon + 1, lc.length()).trim().to_owned()
    if name == "range" {
      range = value
    } else if name == "if-range" {
      if_range = value
    } else if name == "user-agent" {
      ua = value
    } else if name == "accept-encoding" {
      ae = value
    }
  }
  { target, path, range, if_range, user_agent: ua, accept_encoding: ae }
}

fn dlc_st_index_of(arr : Array[Char], ch : Char, start : Int) -> Int {
  for i in start..<arr.length() {
    if arr[i] == ch {
      return i
    }
  }
  -1
}

async fn dlc_st_handle_conn(
  conn : @socket.Tcp,
  st : DlcStServerState,
) -> Unit {
  defer conn.close()
  try {
    match dlc_st_read_head(conn) {
      None => ()
      Some(head) => {
        let req = dlc_st_parse_request(head)
        st.requests.push(req)
        let rep = (st.responder)(req)
        let reason = if rep.reason.is_empty() {
          "OK"
        } else {
          rep.reason
        }
        let s = StringBuilder()
        for c in "HTTP/1.1 " + rep.status.to_string() + " " + reason + "\r\nContent-Length: " + rep.body.length().to_string() + "\r\nConnection: close\r\n" {
          s.write_char(c)
        }
        for (k, v) in rep.headers {
          for c in (k + ": " + v + "\r\n") {
            s.write_char(c)
          }
        }
        for c in "\r\n" {
          s.write_char(c)
        }
        let full_head = s.to_string()
        conn.write(@utf8.encode(full_head)[:])
        let total = rep.body.length()
        if total > 0 {
          if rep.trickle_chunk > 0 {
            let step = rep.trickle_chunk
            let mut pos = 0
            while pos < total {
              let end = if pos + step < total { pos + step } else { total }
              conn.write(rep.body[pos:end])
              pos = end
              if pos < total && rep.trickle_delay_ms > 0 {
                @async.sleep(rep.trickle_delay_ms)
              }
            }
          } else {
            conn.write(rep.body[:])
          }
        }
      }
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => ()
  }
}

async fn dlc_st_accept_loop(
  server : @socket.TcpServer,
  st : DlcStServerState,
  group : @async.TaskGroup,
) -> Unit {
  for ;; {
    let conn = server.accept()
    group.spawn_bg(
      () => dlc_st_handle_conn(conn, st),
      no_wait=true,
      allow_failure=true,
    )
  }
}

fn dlc_st_parse_range_start(range : String) -> Int64 {
  if !range.has_prefix("bytes=") || !range.has_suffix("-") {
    return -1L
  }
  let chars = range.to_array()
  // "bytes=" 长 6，最后一个 '-' 在末尾；要求中间全是数字。
  if chars.length() <= 7 {
    return -1L
  }
  let mut v = 0L
  let mut n = 0
  let digits_hi = chars.length() - 1
  for i in 6..<digits_hi {
    let code = chars[i].to_int()
    if code < 48 || code > 57 {
      return -1L
    }
    if v < 100000000000L {
      v = v * 10L + (code - 48).to_int64()
    }
    n = n + 1
  }
  if n == 0 { -1L } else { v }
}

fn dlc_st_reply(
  status : Int,
  reason : String,
  body : Bytes,
  extra : Array[(String, String)],
  trickle_chunk~ : Int = 0,
  trickle_delay_ms~ : Int = 0,
) -> DlcStReply {
  { status, reason, headers: extra, body, trickle_chunk, trickle_delay_ms }
}

fn dlc_st_range_parts(
  req : DlcStRequest,
  payload : Bytes,
) -> (Int, String, Bytes) {
  let total = payload.length().to_int64()
  let start = dlc_st_parse_range_start(req.range)
  if start < 0L {
    (200, "", payload)
  } else if start >= total {
    (416, "bytes */" + total.to_string(), b"")
  } else {
    let slice = payload[start.to_int():].to_owned()
    let cr = "bytes " +
      start.to_string() +
      "-" +
      (total - 1L).to_string() +
      "/" +
      total.to_string()
    (206, cr, slice)
  }
}

fn dlc_st_range_reply(
  req : DlcStRequest,
  payload : Bytes,
  extra : Array[(String, String)],
  trickle_chunk~ : Int = 0,
  trickle_delay_ms~ : Int = 0,
) -> DlcStReply {
  let (st, cr, body) = dlc_st_range_parts(req, payload)
  let reason = if st == 206 {
    "Partial Content"
  } else if st == 416 {
    "Range Not Satisfiable"
  } else {
    "OK"
  }
  let headers = if cr.is_empty() {
    extra
  } else {
    let h = extra.copy()
    h.push(("Content-Range", cr))
    h
  }
  dlc_st_reply(st, reason, body, headers, trickle_chunk~, trickle_delay_ms~)
}

fn dlc_st_if_range_reply(
  req : DlcStRequest,
  payload : Bytes,
  etag_hdr : String,
  lastmod_hdr : String,
  expected_if_range : String,
  trickle_chunk~ : Int = 0,
  trickle_delay_ms~ : Int = 0,
) -> DlcStReply {
  let headers : Array[(String, String)] = []
  if !etag_hdr.is_empty() {
    headers.push(("ETag", etag_hdr))
  }
  if !lastmod_hdr.is_empty() {
    headers.push(("Last-Modified", lastmod_hdr))
  }
  if !req.range.is_empty() &&
    !req.if_range.is_empty() &&
    req.if_range != expected_if_range {
    return dlc_st_reply(200, "OK", payload, headers, trickle_chunk~, trickle_delay_ms~)
  }
  dlc_st_range_reply(req, payload, headers, trickle_chunk~, trickle_delay_ms~)
}

fn dlc_st_port_from_addr(s : String) -> Int {
  let chars = s.to_array()
  let mut colon = -1
  for i in 0..<chars.length() {
    if chars[i] == ':' {
      colon = i
    }
  }
  if colon < 0 {
    return 0
  }
  let mut p = 0
  for i in (colon + 1)..<chars.length() {
    let code = chars[i].to_int()
    if code >= 48 && code <= 57 {
      p = p * 10 + (code - 48)
    }
  }
  p
}

fn dlc_st_find_info(eng : DlcEngine, slot : Int) -> DlcTaskInfo? {
  for info in dlc_engine_snapshot(eng) {
    if info.slot == slot {
      return Some(info)
    }
  }
  None
}

async fn dlc_st_file_size(path : String) -> Int64 {
  try @fs.file_size(path) catch {
    _ => -1L
  }
}

async fn dlc_st_file_exists(path : String) -> Bool {
  try @fs.exists(path) catch {
    _ => false
  }
}

async fn dlc_st_read_file_opt(path : String) -> Bytes? {
  try Some(@fs.read_binary(path)) catch {
    _ => None
  }
}

async fn dlc_st_wait_terminal(eng : DlcEngine, slot : Int, tries : Int) -> DlcTaskInfo? {
  let mut last = dlc_st_find_info(eng, slot)
  for _ in 0..<tries {
    match last {
      Some(info) =>
        if info.state == "done" ||
          info.state == "failed" ||
          info.state == "canceled" {
          return Some(info)
        }
      None => return None
    }
    @async.sleep(50)
    last = dlc_st_find_info(eng, slot)
  }
  last
}

async fn dlc_st_wait_part_at_least(
  part : String,
  min_bytes : Int64,
  tries : Int,
) -> Int64 {
  let mut sz = dlc_st_file_size(part)
  for _ in 0..<tries {
    if sz >= min_bytes {
      return sz
    }
    @async.sleep(50)
    sz = dlc_st_file_size(part)
  }
  sz
}

async fn dlc_st_wait_part_frozen(part : String) -> Int64 {
  for _ in 0..<50 {
    let s1 = dlc_st_file_size(part)
    @async.sleep(120)
    let s2 = dlc_st_file_size(part)
    if s1 > 0L && s1 == s2 {
      break
    }
  }
  let a = dlc_st_file_size(part)
  @async.sleep(250)
  let b = dlc_st_file_size(part)
  if a != b {
    return dlc_st_file_size(part)
  }
  b
}

async fn dlc_st_poll_resume(eng : DlcEngine, slot : Int, tries : Int) -> Int {
  let mut r = -1
  for _ in 0..<tries {
    r = dlc_engine_resume(eng, slot)
    if r == slot {
      return r
    }
    @async.sleep(50)
  }
  r
}

async fn dlc_st_context(
  eng : DlcEngine,
  slot : Int,
  part : String,
  final_p : String,
) -> String {
  let pe = dlc_st_file_exists(part)
  let fe = dlc_st_file_exists(final_p)
  match dlc_st_find_info(eng, slot) {
    None => "info=<removed> part_exists=" + pe.to_string() + " final_exists=" + fe.to_string()
    Some(i) =>
      "state=" +
      i.state +
      " http_status=" +
      i.http_status.to_string() +
      " err_code=" +
      i.err_code.to_string() +
      " err_detail=" +
      i.err_detail.to_string() +
      " downloaded=" +
      i.downloaded.to_string() +
      " total=" +
      i.total.to_string() +
      " sha256_actual=" +
      i.sha256_actual +
      " part_exists=" +
      pe.to_string() +
      " final_exists=" +
      fe.to_string()
  }
}

fn dlc_st_requests_since(st : DlcStServerState, mark : Int) -> Array[DlcStRequest] {
  let out : Array[DlcStRequest] = []
  for i in mark..<st.requests.length() {
    out.push(st.requests[i])
  }
  out
}

fn dlc_st_targets(reqs : Array[DlcStRequest]) -> String {
  let parts : Array[String] = []
  for r in reqs {
    parts.push(r.target)
  }
  parts.join(" | ")
}

async fn dlc_st_run_cases(
  group : @async.TaskGroup,
  work_dir : String,
  base_url : String,
  st : DlcStServerState,
  c : DlcStChecker,
) -> Unit {
  let eng = dlc_engine_new()
  dlc_engine_attach(eng, group)

  // ---------- 1. 基础 200 下载 ----------
  {
    let payload = dlc_st_make_payload(256 * 1024, 1)
    st.responder = fn(req) { dlc_st_range_reply(req, payload, []) }
    let dir = dlc_st_join(work_dir, "t1")
    let mark = st.requests.length()
    let slot = dlc_engine_start(eng, base_url + "/basic", dir, "basic.bin")
    dlc_st_record(c, slot > 0, "t1_start", "slot=" + slot.to_string())
    let info_opt = dlc_st_wait_terminal(eng, slot, 200)
    let final_p = dlc_st_join(dir, "basic.bin")
    let part_p = final_p + ".part"
    let is_done = match info_opt {
      Some(i) => i.state == "done"
      None => false
    }
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, is_done, "t1_done", ctx)
    let fe = dlc_st_file_exists(final_p)
    let pe = dlc_st_file_exists(part_p)
    dlc_st_record(c, fe && !pe, "t1_final_exists_part_gone", ctx)
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == payload
      None => false
    }
    dlc_st_record(c, bytes_ok, "t1_bytes_equal", ctx)
    let expected_hash = dlc_st_hex(@sha256.sum256(payload))
    let meta_ok = match info_opt {
      Some(i) =>
        i.sha256_actual == expected_hash &&
        i.sha256_expected == "" &&
        i.downloaded == payload.length().to_double() &&
        i.total == payload.length().to_double()
      None => false
    }
    dlc_st_record(c, meta_ok, "t1_sha256_actual_and_sizes", ctx)
    let reqs = dlc_st_requests_since(st, mark)
    let headers_ok = reqs.length() > 0 &&
      reqs[0].user_agent == "SwitchRecomp-Desktop/0.1.0" &&
      reqs[0].accept_encoding == "identity"
    dlc_st_record(
      c,
      headers_ok,
      "t1_user_agent_and_accept_encoding",
      if reqs.length() > 0 {
        "ua=" + reqs[0].user_agent + " ae=" + reqs[0].accept_encoding
      } else {
        "no requests recorded"
      },
    )
  }

  // ---------- 2. 暂停 / Range 续传 ----------
  {
    let payload = dlc_st_make_payload(3 * 1024 * 1024, 2)
    st.responder = fn(req) {
      dlc_st_range_reply(req, payload, [], trickle_chunk=65536, trickle_delay_ms=20)
    }
    let dir = dlc_st_join(work_dir, "t2")
    let final_p = dlc_st_join(dir, "pause.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/pause", dir, "pause.bin")
    let _ = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    let resume_active_rc = dlc_engine_resume(eng, slot)
    dlc_st_record(
      c,
      resume_active_rc == -1,
      "t2_resume_while_active_returns_neg1",
      "rc=" + resume_active_rc.to_string(),
    )
    dlc_engine_pause(eng, slot)
    let info_paused = dlc_st_find_info(eng, slot)
    let paused_now = match info_paused {
      Some(i) => i.state == "paused"
      None => false
    }
    dlc_st_record(
      c,
      paused_now,
      "t2_pause_state_paused_immediately",
      dlc_st_context(eng, slot, part_p, final_p),
    )
    let frozen_sz = dlc_st_wait_part_frozen(part_p)
    let fe_paused = dlc_st_file_exists(final_p)
    dlc_st_record(
      c,
      frozen_sz > 0L &&
        frozen_sz < payload.length().to_int64() &&
        !fe_paused &&
        paused_now,
      "t2_part_exists_partial_frozen_final_absent",
      "frozen_sz=" +
        frozen_sz.to_string() +
        " payload=" +
        payload.length().to_string() +
        " " +
        dlc_st_context(eng, slot, part_p, final_p),
    )
    let req_mark = st.requests.length()
    let rslot = dlc_st_poll_resume(eng, slot, 200)
    dlc_st_record(c, rslot == slot, "t2_resume_accepted", "rc=" + rslot.to_string())
    let info_done = dlc_st_wait_terminal(eng, slot, 400)
    let fe_done = dlc_st_file_exists(final_p)
    let pe_done = dlc_st_file_exists(part_p)
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == payload
      None => false
    }
    let done_state = match info_done {
      Some(i) => i.state == "done"
      None => false
    }
    dlc_st_record(
      c,
      rslot == slot && done_state && fe_done && !pe_done && bytes_ok,
      "t2_resume_done_and_exact_bytes",
      dlc_st_context(eng, slot, part_p, final_p),
    )
    let reqs = dlc_st_requests_since(st, req_mark)
    let mut found_range = false
    let want_range = "bytes=" + frozen_sz.to_string() + "-"
    for r in reqs {
      if r.range == want_range {
        found_range = true
      }
    }
    let st206 = match info_done {
      Some(i) => i.http_status == 206
      None => false
    }
    dlc_st_record(
      c,
      found_range && st206,
      "t2_range_header_and_206",
      "want_range=" + want_range + " st206=" + st206.to_string() + " seen=[" + dlc_st_targets(reqs) + "] reqs_ranges=" + dlc_st_ranges_of(reqs),
    )
  }

  // ---------- 3. 服务器忽略 Range 回 200：从 0 重写 ----------
  {
    let v1 = dlc_st_make_payload(2 * 1024 * 1024, 3)
    let v2 = dlc_st_make_payload(2 * 1024 * 1024 + 12345, 33)
    st.responder = fn(req) {
      dlc_st_range_reply(req, v1, [], trickle_chunk=65536, trickle_delay_ms=20)
    }
    let dir = dlc_st_join(work_dir, "t3")
    let final_p = dlc_st_join(dir, "fallback.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/fallback", dir, "fallback.bin")
    let _ = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    dlc_engine_pause(eng, slot)
    let frozen_sz = dlc_st_wait_part_frozen(part_p)
    st.responder = fn(_req) { dlc_st_reply(200, "OK", v2, []) } // 忽略 Range 总回 200
    let req_mark = st.requests.length()
    let rslot = dlc_st_poll_resume(eng, slot, 200)
    let info_done = dlc_st_wait_terminal(eng, slot, 300)
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == v2
      None => false
    }
    let reqs = dlc_st_requests_since(st, req_mark)
    let mut sent_range = false
    for r in reqs {
      if r.range == "bytes=" + frozen_sz.to_string() + "-" {
        sent_range = true
      }
    }
    let st200 = match info_done {
      Some(i) => i.state == "done" && i.http_status == 200
      None => false
    }
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, rslot == slot && sent_range, "t3_resume_sent_range_nonzero", "sent_range=" + sent_range.to_string() + " frozen=" + frozen_sz.to_string() + " ranges=" + dlc_st_ranges_of(reqs))
    dlc_st_record(c, st200, "t3_server_replied_200", ctx)
    dlc_st_record(c, bytes_ok, "t3_truncated_from_zero_exact_v2_bytes", "v2_len=" + v2.length().to_string() + " " + ctx)
  }

  // ---------- 4. 强 ETag If-Range 校验 -> 不匹配回 200 v2 ----------
  {
    let v1 = dlc_st_make_payload(2 * 1024 * 1024, 4)
    let v2 = dlc_st_make_payload(2 * 1024 * 1024, 44)
    let etag1 = "\"v1\""
    let etag2 = "\"v2\""
    let lm1 = "Wed, 21 Oct 2026 07:28:00 GMT"
    let lm2 = "Thu, 22 Oct 2026 09:00:00 GMT"
    st.responder = fn(req) {
      dlc_st_if_range_reply(req, v1, etag1, lm1, etag1, trickle_chunk=65536, trickle_delay_ms=20)
    }
    let dir = dlc_st_join(work_dir, "t4")
    let final_p = dlc_st_join(dir, "etag.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/etag", dir, "etag.bin")
    let _ = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    dlc_engine_pause(eng, slot)
    let frozen_sz = dlc_st_wait_part_frozen(part_p)
    // 切换为 v2，并严格执行 If-Range（仅当 If-Range == "v2" 才回 206）
    st.responder = fn(req) {
      dlc_st_if_range_reply(req, v2, etag2, lm2, etag2, trickle_chunk=0, trickle_delay_ms=0)
    }
    let req_mark = st.requests.length()
    let rslot = dlc_st_poll_resume(eng, slot, 200)
    let info_done = dlc_st_wait_terminal(eng, slot, 300)
    let reqs = dlc_st_requests_since(st, req_mark)
    let mut first_res_range : String? = None
    let mut first_res_if_range = ""
    for r in reqs {
      if !r.range.is_empty() && first_res_range is None {
        first_res_range = Some(r.range)
        first_res_if_range = r.if_range
      }
    }
    let got_v1_if_range = first_res_if_range == etag1
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, rslot == slot && frozen_sz > 0L && first_res_range is Some(_), "t4_resumed_request_sent_range", "frozen=" + frozen_sz.to_string() + " reqs_ranges=" + dlc_st_ranges_of(reqs))
    dlc_st_record(c, got_v1_if_range, "t4_if_range_equals_strong_etag_v1", "expected=" + etag1 + " actual_if_range=" + first_res_if_range)
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == v2
      None => false
    }
    let expected_hash_v2 = dlc_st_hex(@sha256.sum256(v2))
    let hash_ok = match info_done {
      Some(i) => i.state == "done" && i.http_status == 200 && i.sha256_actual == expected_hash_v2
      None => false
    }
    dlc_st_record(c, bytes_ok, "t4_final_bytes_are_v2", ctx)
    dlc_st_record(c, hash_ok, "t4_if_range_mismatch_got_200_and_sha_matches_v2", ctx)
  }

  // ---------- 5. 弱 ETag 回退 Last-Modified ----------
  {
    let payload = dlc_st_make_payload(2 * 1024 * 1024, 5)
    let weak_etag = "W/\"w1\""
    let lm = "Thu, 22 Oct 2026 08:30:00 GMT"
    st.responder = fn(req) {
      dlc_st_if_range_reply(req, payload, weak_etag, lm, lm, trickle_chunk=65536, trickle_delay_ms=20)
    }
    let dir = dlc_st_join(work_dir, "t5")
    let final_p = dlc_st_join(dir, "weak.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/weak", dir, "weak.bin")
    let _ = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    dlc_engine_pause(eng, slot)
    let frozen_sz = dlc_st_wait_part_frozen(part_p)
    let req_mark = st.requests.length()
    let rslot = dlc_st_poll_resume(eng, slot, 200)
    let info_done = dlc_st_wait_terminal(eng, slot, 300)
    let reqs = dlc_st_requests_since(st, req_mark)
    let mut saw_range = false
    let mut all_if_range_lm = true
    for r in reqs {
      if !r.range.is_empty() {
        saw_range = true
        if r.if_range != lm || r.if_range.contains("W/") {
          all_if_range_lm = false
        }
      }
    }
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, rslot == slot && frozen_sz > 0L && saw_range && all_if_range_lm, "t5_if_range_is_last_modified_no_weak_etag", "want=" + lm + " if_ranges=" + dlc_st_if_ranges_of(reqs))
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == payload
      None => false
    }
    let st206 = match info_done {
      Some(i) => i.state == "done" && i.http_status == 206
      None => false
    }
    dlc_st_record(c, st206, "t5_resumed_with_206_done", ctx)
    dlc_st_record(c, bytes_ok, "t5_content_exact", ctx)
  }

  // ---------- 6. 取消（active 与 paused 非运行态） ----------
  {
    let payload = dlc_st_make_payload(4 * 1024 * 1024, 6)
    st.responder = fn(req) {
      dlc_st_range_reply(req, payload, [], trickle_chunk=65536, trickle_delay_ms=25)
    }
    let dir = dlc_st_join(work_dir, "t6")
    let final_p = dlc_st_join(dir, "cancel.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/cancel_active", dir, "cancel.bin")
    let sz = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    dlc_engine_cancel(eng, slot)
    let mut saw_canceled = false
    for _ in 0..<200 {
      match dlc_st_find_info(eng, slot) {
        Some(i) => if i.state == "canceled" {
          saw_canceled = true
          break
        }
        None => break
      }
      @async.sleep(50)
    }
    // 看到 "canceled" 的瞬间立即断言磁盘状态（不再 sleep）：
    let pe = dlc_st_file_exists(part_p)
    let fe = dlc_st_file_exists(final_p)
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, sz > 0L && saw_canceled && !pe && !fe, "t6_cancel_active_canceled_implies_part_deleted", "sz=" + sz.to_string() + " saw_canceled=" + saw_canceled.to_string() + " " + ctx)

    // 非运行态（paused 且 finalize 已结束）取消：
    let dir2 = dlc_st_join(work_dir, "t6_paused")
    let final_p2 = dlc_st_join(dir2, "cancel2.bin")
    let part_p2 = final_p2 + ".part"
    let slot2 = dlc_engine_start(eng, base_url + "/cancel_paused", dir2, "cancel2.bin")
    let _ = dlc_st_wait_part_at_least(part_p2, 65536L, 120)
    dlc_engine_pause(eng, slot2)
    let _ = dlc_st_wait_part_frozen(part_p2)
    // 再睡一会儿确保 active 已变 false（进入非运行态清理分支）。
    @async.sleep(200)
    dlc_engine_cancel(eng, slot2)
    let mut saw_canceled2 = false
    for _ in 0..<200 {
      match dlc_st_find_info(eng, slot2) {
        Some(i) => if i.state == "canceled" {
          saw_canceled2 = true
          break
        }
        None => break
      }
      @async.sleep(50)
    }
    let pe2 = dlc_st_file_exists(part_p2)
    let fe2 = dlc_st_file_exists(final_p2)
    dlc_st_record(c, saw_canceled2 && !pe2 && !fe2, "t6_cancel_paused_canceled_implies_part_deleted", "saw_canceled2=" + saw_canceled2.to_string() + " " + dlc_st_context(eng, slot2, part_p2, final_p2))
  }

  // ---------- 7. 限速 1024 KB/s 下载 512 KiB ----------
  {
    let payload = dlc_st_make_payload(512 * 1024, 7)
    st.responder = fn(req) { dlc_st_range_reply(req, payload, []) }
    dlc_engine_set_limit_kbps(eng, 1024)
    let dir = dlc_st_join(work_dir, "t7")
    let final_p = dlc_st_join(dir, "limited.bin")
    let part_p = final_p + ".part"
    let t0 = @async.now().to_double()
    let slot = dlc_engine_start(eng, base_url + "/limited", dir, "limited.bin")
    let info_done = dlc_st_wait_terminal(eng, slot, 200)
    let elapsed_ms = @async.now().to_double() - t0
    dlc_engine_set_limit_kbps(eng, 0)
    let done_ok = match info_done {
      Some(i) => i.state == "done"
      None => false
    }
    dlc_st_info(c, "t7 measured elapsed_ms=" + elapsed_ms.to_string() + " for 512 KiB at 1024 KB/s")
    dlc_st_record(c, done_ok && elapsed_ms >= 350.0, "t7_rate_limit_elapsed_at_least_350ms", "elapsed_ms=" + elapsed_ms.to_string() + " " + dlc_st_context(eng, slot, part_p, final_p))
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == payload
      None => false
    }
    dlc_st_record(c, bytes_ok, "t7_rate_limit_bytes_exact", dlc_st_context(eng, slot, part_p, final_p))
  }

  // ---------- 8. 并发、快照按 slot 升序、remove 边界 ----------
  {
    let pa = dlc_st_make_payload(384 * 1024, 81)
    let pb = dlc_st_make_payload(448 * 1024, 82)
    st.responder = fn(req) {
      if req.path == "/conc_a" {
        dlc_st_range_reply(req, pa, [])
      } else {
        dlc_st_range_reply(req, pb, [])
      }
    }
    let dir = dlc_st_join(work_dir, "t8")
    let final_a = dlc_st_join(dir, "a.bin")
    let final_b = dlc_st_join(dir, "b.bin")
    let slot_a = dlc_engine_start(eng, base_url + "/conc_a", dir, "a.bin")
    let slot_b = dlc_engine_start(eng, base_url + "/conc_b", dir, "b.bin")
    let ia = dlc_st_wait_terminal(eng, slot_a, 300)
    let ib = dlc_st_wait_terminal(eng, slot_b, 300)
    let ok_a = match ia {
      Some(i) => i.state == "done"
      None => false
    }
    let ok_b = match ib {
      Some(i) => i.state == "done"
      None => false
    }
    let ca = dlc_st_read_file_opt(final_a)
    let cb = dlc_st_read_file_opt(final_b)
    let bytes_a_ok = match ca {
      Some(b) => b == pa
      None => false
    }
    let bytes_b_ok = match cb {
      Some(b) => b == pb
      None => false
    }
    dlc_st_record(c, slot_a != slot_b && ok_a && bytes_a_ok, "t8_concurrent_a_done_exact", dlc_st_context(eng, slot_a, final_a + ".part", final_a))
    dlc_st_record(c, ok_b && bytes_b_ok, "t8_concurrent_b_done_exact", dlc_st_context(eng, slot_b, final_b + ".part", final_b))

    // remove 正在运行的慢速任务 + remove 已完成任务不删最终文件。
    let slow_payload = dlc_st_make_payload(4 * 1024 * 1024, 83)
    st.responder = fn(req) {
      dlc_st_range_reply(req, slow_payload, [], trickle_chunk=65536, trickle_delay_ms=25)
    }
    let dir_rm = dlc_st_join(work_dir, "t8_rm")
    let final_c = dlc_st_join(dir_rm, "c.bin")
    let part_c = final_c + ".part"
    let slot_c = dlc_engine_start(eng, base_url + "/conc_c", dir_rm, "c.bin")
    let _ = dlc_st_wait_part_at_least(part_c, 65536L, 120)
    dlc_engine_remove(eng, slot_c)
    let c_absent_now = dlc_st_find_info(eng, slot_c) is None
    let mut c_part_gone = false
    for _ in 0..<100 {
      if !dlc_st_file_exists(part_c) {
        c_part_gone = true
        break
      }
      @async.sleep(50)
    }
    dlc_st_record(c, c_absent_now, "t8_remove_active_absent_from_snapshot_immediately", "absent=" + c_absent_now.to_string())
    dlc_st_record(c, c_part_gone && !dlc_st_file_exists(final_c), "t8_remove_active_cleans_part", "part_gone=" + c_part_gone.to_string())

    dlc_engine_remove(eng, slot_a)
    @async.sleep(200)
    dlc_st_record(
      c,
      dlc_st_find_info(eng, slot_a) is None && dlc_st_file_exists(final_a),
      "t8_remove_done_keeps_final_file",
      "final_a_exists=" + dlc_st_file_exists(final_a).to_string(),
    )

    let snap = dlc_engine_snapshot(eng)
    let mut ascending = snap.length() > 0
    for i in 1..<snap.length() {
      if snap[i].slot <= snap[i - 1].slot {
        ascending = false
      }
    }
    dlc_st_record(c, ascending, "t8_snapshot_strictly_sorted_by_slot", "snap_len=" + snap.length().to_string())
  }

  // ---------- 9. SHA-256 正确 + sidecar（顺便测大小写/空白归一化） ----------
  {
    let payload = dlc_st_make_payload(300 * 1024, 9)
    let expected = dlc_st_hex(@sha256.sum256(payload))
    st.responder = fn(req) { dlc_st_range_reply(req, payload, []) }
    let dir = dlc_st_join(work_dir, "t9")
    let fname = "sha_ok.bin"
    let final_p = dlc_st_join(dir, fname)
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/sha_ok", dir, fname, sha256="  " + expected.to_upper() + "  ")
    let info_done = dlc_st_wait_terminal(eng, slot, 300)
    let done_hash_ok = match info_done {
      Some(i) =>
        i.state == "done" &&
        i.sha256_expected == expected &&
        i.sha256_actual == expected &&
        i.downloaded == payload.length().to_double() &&
        i.total == payload.length().to_double()
      None => false
    }
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, done_hash_ok, "t9_done_sha256_expected_actual_match", ctx)
    let sidecar_p = final_p + ".sha256"
    let side_ok = dlc_st_file_exists(sidecar_p)
    let side_txt = if side_ok {
      try @fs.read_text(sidecar_p) catch { _ => "" }
    } else {
      ""
    }
    let want_side = expected + "  " + fname + "\n"
    dlc_st_record(c, side_ok && side_txt == want_side && side_txt.contains(expected), "t9_sidecar_sha256_file_written", "side_ok=" + side_ok.to_string() + " content=[" + side_txt + "] want=[" + want_side + "]")
  }

  // ---------- 10. SHA-256 不匹配：err 7、删 .part、不改名、重下从 0 ----------
  {
    let payload = dlc_st_make_payload(200 * 1024, 10)
    let real_hash = dlc_st_hex(@sha256.sum256(payload))
    let mut wrong = "deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef"
    if wrong == real_hash {
      wrong = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    }
    st.responder = fn(req) { dlc_st_range_reply(req, payload, []) }
    let dir = dlc_st_join(work_dir, "t10")
    let final_p = dlc_st_join(dir, "sha_bad.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng, base_url + "/sha_bad", dir, "sha_bad.bin", sha256=wrong)
    let info_fail = dlc_st_wait_terminal(eng, slot, 300)
    let code7 = match info_fail {
      Some(i) => i.state == "failed" && i.err_code == 7
      None => false
    }
    let actual_ok = match info_fail {
      Some(i) => i.sha256_actual == real_hash
      None => false
    }
    let fe = dlc_st_file_exists(final_p)
    let pe = dlc_st_file_exists(part_p)
    let ctx = dlc_st_context(eng, slot, part_p, final_p)
    dlc_st_record(c, code7, "t10_mismatch_failed_err_code_7", ctx)
    dlc_st_record(c, actual_ok, "t10_mismatch_sha256_actual_recorded", ctx)
    dlc_st_record(c, !fe && !pe, "t10_mismatch_no_final_no_part", ctx)

    // 重试（.part 已删）应从 0 重新下载（请求不带 Range）。
    let mark = st.requests.length()
    let rslot = dlc_engine_resume(eng, slot)
    let info_fail2 = dlc_st_wait_terminal(eng, slot, 300)
    let reqs = dlc_st_requests_since(st, mark)
    let retry_no_range = reqs.length() >= 1 && reqs[0].range.is_empty()
    let still_clean = !dlc_st_file_exists(final_p) && !dlc_st_file_exists(part_p)
    let fail2_ok = match info_fail2 {
      Some(i) => i.state == "failed" && i.err_code == 7
      None => false
    }
    dlc_st_record(c, rslot == slot && fail2_ok && retry_no_range && still_clean, "t10_retry_after_mismatch_restarts_from_zero", "retry_no_range=" + retry_no_range.to_string() + " ranges=" + dlc_st_ranges_of(reqs) + " " + dlc_st_context(eng, slot, part_p, final_p))
  }

  // ---------- 11. 重定向解析、点段归一化、fragment 不上网线 ----------
  {
    let payload = dlc_st_make_payload(96 * 1024, 11)
    let abs_final = base_url + "/redir/final#endfrag"
    st.responder = fn(req) {
      match req.path {
        "/redir/start" => dlc_st_reply(302, "Found", b"", [("Location", "sub/./../two?a=1#frag")])
        "/redir/two" => dlc_st_reply(302, "Found", b"", [("Location", "/redir/./sub/../three?b=2")])
        "/redir/three" => dlc_st_reply(302, "Found", b"", [("Location", abs_final)])
        _ => dlc_st_range_reply(req, payload, [])
      }
    }
    let dir = dlc_st_join(work_dir, "t11_redir")
    let final_p = dlc_st_join(dir, "redir.bin")
    let part_p = final_p + ".part"
    let mark = st.requests.length()
    let slot = dlc_engine_start(eng, base_url + "/redir/start#startfrag", dir, "redir.bin")
    let info_done = dlc_st_wait_terminal(eng, slot, 200)
    let reqs = dlc_st_requests_since(st, mark)
    let targets = dlc_st_targets(reqs)
    let want_targets = "/redir/start | /redir/two?a=1 | /redir/three?b=2 | /redir/final"
    let mut no_hash = true
    for r in reqs {
      if r.target.contains("#") {
        no_hash = false
      }
    }
    let content = dlc_st_read_file_opt(final_p)
    let bytes_ok = match content {
      Some(b) => b == payload
      None => false
    }
    let done_ok = match info_done {
      Some(i) => i.state == "done"
      None => false
    }
    dlc_st_record(c, done_ok && bytes_ok && no_hash && targets == want_targets, "t11_redirect_chain_dot_query_fragment", "targets=[" + targets + "] want=[" + want_targets + "] " + dlc_st_context(eng, slot, part_p, final_p))
  }

  // ---------- 12. 416 续传：本地已满 -> 校验改名；本地脏 -> 清 part 重试一次 ----------
  {
    let payload = dlc_st_make_payload(128 * 1024, 121)
    let full_hash = dlc_st_hex(@sha256.sum256(payload))
    st.responder = fn(req) { dlc_st_range_reply(req, payload, []) }

    // A. 本地 .part 已是完整字节数：服务端回 416 `*/total` == part 大小 -> 直接哈希+改名。
    let dir_a = dlc_st_join(work_dir, "t12a")
    let part_a = dlc_st_join(dir_a, "full.bin.part")
    let final_a = dlc_st_join(dir_a, "full.bin")
    try @fs.mkdir(dir_a, recursive=true, allow_existing=true) catch { _ => () }
    try @fs.write_binary(part_a, payload) catch { _ => () }
    let mark_a = st.requests.length()
    let slot_a = dlc_engine_start(eng, base_url + "/full416", dir_a, "full.bin", sha256=full_hash)
    let info_a = dlc_st_wait_terminal(eng, slot_a, 200)
    let reqs_a = dlc_st_requests_since(st, mark_a)
    let content_a = dlc_st_read_file_opt(final_a)
    let done_a = match info_a {
      Some(i) => i.state == "done" && i.err_code == 0
      None => false
    }
    let bytes_a_ok = match content_a {
      Some(b) => b == payload
      None => false
    }
    let ok_a = done_a && bytes_a_ok && !dlc_st_file_exists(part_a) && reqs_a.length() == 1 && reqs_a[0].range == "bytes=" + payload.length().to_string() + "-"
    dlc_st_record(c, ok_a, "t12a_416_already_complete_verifies_and_renames", "reqs=" + reqs_a.length().to_string() + " ranges=" + dlc_st_ranges_of(reqs_a) + " " + dlc_st_context(eng, slot_a, part_a, final_a))

    // B. 本地 .part 比资源还大（脏偏移）：416 -> 清 .part 从 0 重试一次（最多一次）。
    let dir_b = dlc_st_join(work_dir, "t12b")
    let part_b = dlc_st_join(dir_b, "dirty.bin.part")
    let final_b = dlc_st_join(dir_b, "dirty.bin")
    let dirty = dlc_st_make_payload(128 * 1024 + 4096, 122)
    try @fs.mkdir(dir_b, recursive=true, allow_existing=true) catch { _ => () }
    try @fs.write_binary(part_b, dirty) catch { _ => () }
    let mark_b = st.requests.length()
    let slot_b = dlc_engine_start(eng, base_url + "/dirty416", dir_b, "dirty.bin")
    let info_b = dlc_st_wait_terminal(eng, slot_b, 200)
    let reqs_b = dlc_st_requests_since(st, mark_b)
    let content_b = dlc_st_read_file_opt(final_b)
    let done_b = match info_b {
      Some(i) => i.state == "done"
      None => false
    }
    let bytes_b_ok = match content_b {
      Some(b) => b == payload
      None => false
    }
    let ok_b = done_b && bytes_b_ok && reqs_b.length() == 2 && reqs_b[0].range == "bytes=" + dirty.length().to_string() + "-" && reqs_b[1].range.is_empty()
    dlc_st_record(c, ok_b, "t12b_416_stale_part_cleared_retried_once_from_zero", "reqs=" + reqs_b.length().to_string() + " ranges=" + dlc_st_ranges_of(reqs_b) + " " + dlc_st_context(eng, slot_b, part_b, final_b))
  }

  // ---------- 13. 参数与 filename 防御 ----------
  {
    let dir = dlc_st_join(work_dir, "t13")
    let bad_urls_ok = dlc_engine_start(eng, "ftp://127.0.0.1/x", dir, "x") == -1 &&
      dlc_engine_start(eng, "http://", dir, "x") == -1 &&
      dlc_engine_start(eng, "http:///nohost", dir, "x") == -1 &&
      dlc_engine_start(eng, "http://bad host/x", dir, "x") == -1 &&
      dlc_engine_start(eng, "notaurl", dir, "x") == -1
    dlc_st_record(c, bad_urls_ok, "t13_invalid_urls_rejected_with_neg1", "bad_urls_ok=" + bad_urls_ok.to_string())

    let hex63 = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcde"
    let bad_sha_ok = dlc_engine_start(eng, base_url + "/basic", dir, "x", sha256="abc") == -1 &&
      dlc_engine_start(eng, base_url + "/basic", dir, "x", sha256=hex63) == -1
    dlc_st_record(c, bad_sha_ok, "t13_invalid_sha256_rejected_with_neg1", "bad_sha_ok=" + bad_sha_ok.to_string())

    let tiny = dlc_st_make_payload(4096, 13)
    st.responder = fn(req) { dlc_st_range_reply(req, tiny, []) }
    let slot_n = dlc_engine_start(eng, base_url + "/tiny", dir, "../../..\\evil:bad?.zip")
    let info_n = dlc_st_wait_terminal(eng, slot_n, 100)
    let mut name_ok = false
    let mut content_ok = false
    match info_n {
      Some(i) => {
        name_ok = i.filename == "evilbad.zip" &&
          !i.final_path.contains("evil:bad") &&
          !i.filename.contains("/") &&
          !i.filename.contains("\\") &&
          i.final_path == dlc_st_join(dir, "evilbad.zip")
        let b = dlc_st_read_file_opt(i.final_path)
        content_ok = match b {
          Some(bb) => bb == tiny
          None => false
        }
      }
      None => ()
    }
    dlc_st_record(c, name_ok && content_ok, "t13_filename_sanitized_no_traversal", dlc_st_context(eng, slot_n, dlc_st_join(dir, "evilbad.zip.part"), dlc_st_join(dir, "evilbad.zip")))

    let slot_empty = dlc_engine_start(eng, base_url + "/tiny", dir, "???")
    let info_empty = dlc_st_wait_terminal(eng, slot_empty, 100)
    let fallback_ok = match info_empty {
      Some(i) => i.state == "done" && i.filename == "download"
      None => false
    }
    dlc_st_record(c, fallback_ok, "t13_empty_filename_fallback_download", "slot=" + slot_empty.to_string())
  }

  // ---------- 14. shutdown 同步返回、取消未完成任务并清理 .part ----------
  {
    let eng2 = dlc_engine_new()
    dlc_engine_attach(eng2, group)
    let payload = dlc_st_make_payload(4 * 1024 * 1024, 14)
    st.responder = fn(req) {
      dlc_st_range_reply(req, payload, [], trickle_chunk=65536, trickle_delay_ms=25)
    }
    let dir = dlc_st_join(work_dir, "t14_shutdown")
    let final_p = dlc_st_join(dir, "sd.bin")
    let part_p = final_p + ".part"
    let slot = dlc_engine_start(eng2, base_url + "/sd", dir, "sd.bin")
    let sz = dlc_st_wait_part_at_least(part_p, 65536L, 120)
    let t0 = @async.now().to_double()
    dlc_engine_shutdown(eng2)
    let ret_ms = @async.now().to_double() - t0
    dlc_engine_detach(eng2)
    let mut saw_canceled = false
    for _ in 0..<100 {
      match dlc_st_find_info(eng2, slot) {
        Some(i) => if i.state == "canceled" {
          saw_canceled = true
          break
        }
        None => break
      }
      @async.sleep(50)
    }
    let clean = !dlc_st_file_exists(part_p) && !dlc_st_file_exists(final_p)
    dlc_st_record(c, sz > 0L && ret_ms < 1000.0 && saw_canceled && clean, "t14_shutdown_cancels_and_cleans_part_fast", "ret_ms=" + ret_ms.to_string() + " saw_canceled=" + saw_canceled.to_string() + " clean=" + clean.to_string())

    // 未启动 attach 的 engine 与 shutdown 后 start/resume 拒绝语义（不触碰磁盘，无需清理）。
    let eng3 = dlc_engine_new()
    let unattached_rc = dlc_engine_start(eng3, base_url + "/basic", work_dir, "u.bin")
    dlc_st_record(c, unattached_rc == -1, "t14_start_without_attach_returns_neg1", "rc=" + unattached_rc.to_string())
  }

  dlc_engine_shutdown(eng)
  dlc_engine_detach(eng)
}

fn dlc_st_ranges_of(reqs : Array[DlcStRequest]) -> String {
  let parts : Array[String] = []
  for r in reqs {
    parts.push(if r.range.is_empty() { "<none>" } else { r.range })
  }
  parts.join(", ")
}

fn dlc_st_if_ranges_of(reqs : Array[DlcStRequest]) -> String {
  let parts : Array[String] = []
  for r in reqs {
    if !r.range.is_empty() {
      parts.push(if r.if_range.is_empty() { "<none>" } else { r.if_range })
    }
  }
  parts.join(", ")
}

pub async fn run_dlc_self_test() -> (Int, Int, Array[String]) {
  let c : DlcStChecker = { passed: 0, failed: 0, logs: [] }
  let mut work_dir = ""
  try {
    @async.with_timeout(90000, () => {
      work_dir = @fs.tmpdir(prefix="sr_dlc_st")
      @async.with_task_group <| group => {
        let server = @socket.TcpServer(@socket.Addr::parse("127.0.0.1:0"))
        group.add_defer(() => server.close())
        let addr_s = server.local_addr().to_string()
        let port = dlc_st_port_from_addr(addr_s)
        let base_url = "http://127.0.0.1:" + port.to_string()
        dlc_st_info(c, "test server listening at " + base_url + " (local_addr=" + addr_s + ")")
        let st : DlcStServerState = {
          requests: [],
          responder: fn(_req) { dlc_st_reply(404, "Not Found", b"", []) },
        }
        group.spawn_bg(
          () => dlc_st_accept_loop(server, st, group),
          no_wait=true,
          allow_failure=true,
        )
        dlc_st_run_cases(group, work_dir, base_url, st, c)
      }
    })
  } catch {
    _ if @async.is_being_cancelled() => {
      dlc_st_record(c, false, "selftest_outer_timeout_or_cancel", "cancelled/timeout after 90s budget")
    }
    _ => {
      dlc_st_record(c, false, "selftest_outer_exception", "unexpected exception aborted selftest before completion")
    }
  }
  if !work_dir.is_empty() {
    @async.protect_from_cancel(() => {
      @fs.remove(work_dir, recursive=true, allow_missing=true) catch {
        _ => ()
      }
    })
  }
  (c.passed, c.failed, c.logs)
}
