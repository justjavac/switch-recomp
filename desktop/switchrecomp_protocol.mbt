// SwitchRecomp 自定义协议 switchrecomp:// 纯解析与白名单校验模块。
// 纯计算、无网络/文件系统/注册表副作用；所有 reg 相关函数只返回 argv 参数数组数据。

///|
const SR_SCHEME : String = "switchrecomp"

///|
const SR_DEEPLINK_MAX_LEN : Int = 16384

///|
const SR_FILENAME_MAX_CHARS : Int = 180

///|
const SR_DEEPLINK_FLAG_PREFIX : String = "--deeplink="

///|
#derive(Eq, Debug)
struct SrPendingDownload {
  url : String
  filename : String
  sha256 : String
  repo : String
}

///|
#derive(Eq, Debug)
enum SrProtoAction {
  SrActionOpenRepo(String)
  SrActionDownload(SrPendingDownload)
  SrActionFocus
}

///|
fn sr_is_repo_part_char(c : Char) -> Bool {
  match c {
    'A'..<='Z' | 'a'..<='z' | '0'..<='9' | '.' | '_' | '-' => true
    _ => false
  }
}

///|
fn sr_valid_owner_repo(repo : String) -> Bool {
  let t = repo.trim().to_owned()
  let parts : Array[String] = []
  for p in t.split("/") {
    parts.push(p.to_owned())
  }
  if parts.length() != 2 {
    return false
  }
  let owner = parts[0]
  let name = parts[1]
  if owner.is_empty() || owner.length() > 100 {
    return false
  }
  if name.is_empty() || name.length() > 100 {
    return false
  }
  if owner == "." || owner == ".." || name == "." || name == ".." {
    return false
  }
  for c in owner {
    if !sr_is_repo_part_char(c) {
      return false
    }
  }
  for c in name {
    if !sr_is_repo_part_char(c) {
      return false
    }
  }
  let oc = owner.to_array()
  if oc[0] == '.' || oc[0] == '-' {
    return false
  }
  true
}

///|
fn sr_hex_val(u : UInt16) -> Int {
  let c = u.to_int()
  if c >= 48 && c <= 57 {
    return c - 48
  }
  if c >= 65 && c <= 70 {
    return c - 65 + 10
  }
  if c >= 97 && c <= 102 {
    return c - 97 + 10
  }
  -1
}

///|
fn sr_pct_decode(s : String, plus_space : Bool) -> String {
  let cu = s.code_units()
  let n = cu.length()
  let out : Array[Byte] = []
  let mut i = 0
  while i < n {
    if cu[i] == 37 {
      if i + 2 < n {
        let hi = sr_hex_val(cu[i + 1])
        let lo = sr_hex_val(cu[i + 2])
        if hi >= 0 && lo >= 0 {
          out.push((hi * 16 + lo).to_byte())
          i = i + 3
          continue
        }
      }
      out.push(b'%')
      i = i + 1
    } else if plus_space && cu[i] == 43 {
      out.push(b' ')
      i = i + 1
    } else {
      let start = i
      while i < n {
        if cu[i] == 37 {
          break
        }
        if plus_space && cu[i] == 43 {
          break
        }
        i = i + 1
      }
      let bs = @utf8.encode(s[start:i])
      for k in 0..<bs.length() {
        out.push(bs[k])
      }
    }
  }
  @utf8.decode_lossy(Bytes::from_array(out))
}

///|
fn sr_pct_encode_component(s : String) -> String {
  let bs = @utf8.encode(s)
  let hex = "0123456789ABCDEF".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let b = bs[i].to_int()
    let keep = (b >= 65 && b <= 90) ||
      (b >= 97 && b <= 122) ||
      (b >= 48 && b <= 57) ||
      b == 45 ||
      b == 95 ||
      b == 46 ||
      b == 126
    if keep {
      sb.write_char(b.unsafe_to_char())
    } else {
      sb.write_char('%')
      sb.write_char(hex[(b >> 4) & 15])
      sb.write_char(hex[b & 15])
    }
  }
  sb.to_string()
}

///|
fn sr_trim_dq(s : String) -> String {
  let mut t = s.trim().to_owned()
  if t.length() >= 2 && t.has_prefix("\"") && t.has_suffix("\"") {
    t = t[1:t.length() - 1].trim().to_owned()
  }
  t
}

///|
fn sr_cut_url_path_only(s : String) -> String {
  let mut cur = s
  match cur.split_once("#") {
    Some((p, _)) => cur = p.to_owned()
    None => ()
  }
  match cur.split_once("?") {
    Some((p, _)) => cur = p.to_owned()
    None => ()
  }
  cur
}

///|
fn sr_is_official_release_asset_url(repo : String, url : String) -> Bool {
  let u = url.trim().to_owned()
  let web_prefix = "https://github.com/"
  if !u.to_lower().has_prefix(web_prefix) {
    return false
  }
  let host_prefix = "https://github.com"
  let after_host = u[host_prefix.length():].to_owned()
  if !after_host.has_prefix("/") {
    return false
  }
  let raw_path = sr_cut_url_path_only(after_host)
  let path = sr_pct_decode(raw_path, false)
  for c in path {
    let code = c.to_int()
    if c == '\\' || code < 32 || code == 127 {
      return false
    }
  }
  for seg in path.split("/") {
    if seg == ".." || seg == "." {
      return false
    }
  }
  let lp = path.to_lower()
  let want = "/" + repo.to_lower() + "/releases/download/"
  if !lp.has_prefix(want) {
    return false
  }
  let after = lp[want.length():]
  !after.is_empty() && !after.has_prefix("/") && !after.has_suffix("/")
}

///|
fn sr_is_valid_http_url(url : String) -> Bool {
  let u = url.trim().to_owned()
  let lower = u.to_lower()
  let mut rest = u
  if lower.has_prefix("https://") {
    rest = u[8:].to_owned()
  } else if lower.has_prefix("http://") {
    rest = u[7:].to_owned()
  } else {
    return false
  }
  for c in u {
    if c.to_int() <= 32 || c.to_int() == 127 {
      return false
    }
  }
  let mut host = rest
  match host.split_once("/") {
    Some((h, _)) => host = h.to_owned()
    None => ()
  }
  match host.split_once("?") {
    Some((h, _)) => host = h.to_owned()
    None => ()
  }
  match host.split_once("#") {
    Some((h, _)) => host = h.to_owned()
    None => ()
  }
  if host.is_empty() {
    return false
  }
  for c in host {
    if c == '\\' || c.to_int() <= 32 {
      return false
    }
  }
  true
}

///|
fn sr_query_param(query : String, key : String) -> String? {
  if query.is_empty() {
    return None
  }
  for pair in query.split("&") {
    let mut k_view = pair
    let mut v_view : StringView = ""
    match pair.split_once("=") {
      Some((ks, vs)) => {
        k_view = ks
        v_view = vs
      }
      None => ()
    }
    let kd = sr_pct_decode(k_view.to_owned(), true)
    if kd == key {
      return Some(sr_pct_decode(v_view.to_owned(), true))
    }
  }
  None
}

///|
fn sr_is_bad_filename_char(c : Char) -> Bool {
  match c {
    '/' | '\\' | ':' | '*' | '?' | '\"' | '<' | '>' | '|' => true
    _ => false
  }
}

///|
fn sr_clean_name_once(raw : String) -> String {
  let sb = StringBuilder()
  for c in raw {
    if sr_is_bad_filename_char(c) || c.to_int() < 32 {
      sb.write_char('_')
    } else {
      sb.write_char(c)
    }
  }
  let trimmed = sb.to_string().trim(chars=" .").to_owned()
  let out = StringBuilder()
  let mut count = 0
  for c in trimmed {
    if count >= SR_FILENAME_MAX_CHARS {
      break
    }
    out.write_char(c)
    count = count + 1
  }
  out.to_string().trim(chars=" .").to_owned()
}

///|
fn sr_sanitize_filename(name : String, fallback : String) -> String {
  let cleaned = sr_clean_name_once(name)
  if !cleaned.is_empty() && cleaned != "." && cleaned != ".." {
    return cleaned
  }
  let fb = sr_clean_name_once(fallback)
  if !fb.is_empty() && fb != "." && fb != ".." {
    return fb
  }
  "download.bin"
}

///|
fn sr_is_valid_sha256_hex(s : String) -> Bool {
  if s.length() != 64 {
    return false
  }
  for c in s {
    match c {
      '0'..<='9' | 'a'..<='f' => ()
      _ => return false
    }
  }
  true
}

///|
fn sr_normalize_sha256_param(raw : String) -> String? {
  if raw.trim().is_empty() {
    return Some("")
  }
  let sb = StringBuilder()
  for c in raw {
    if c.to_int() > 32 {
      sb.write_char(c)
    }
  }
  let mut norm = sb.to_string().to_lower()
  if norm.has_prefix("sha256:") {
    norm = norm[7:].to_owned()
  }
  norm = norm.trim().to_owned()
  if !sr_is_valid_sha256_hex(norm) {
    return None
  }
  Some(norm)
}

// 合规边界说明：sr_parse_deeplink 对 download 只解析并返回数据型 SrActionDownload，
// 本函数自身绝不发起下载、不写文件、不访问网络；真正的下载动作必须由调用方在 UI 弹出
// 确认卡片（展示仓库、文件名、大小/哈希、官方 Release 来源）并由用户明确确认后再执行。

///|
fn sr_parse_deeplink(
  raw : String,
  is_known_repo : (String) -> Bool,
) -> (SrProtoAction?, String) {
  let s = sr_trim_dq(raw)
  if s.length() > SR_DEEPLINK_MAX_LEN {
    return (None, "唤起链接过长")
  }
  let scheme_full = SR_SCHEME + "://"
  if !s.to_lower().has_prefix(scheme_full) {
    return (None, "不是 switchrecomp:// 协议链接")
  }
  let body = s[scheme_full.length():].to_owned()
  let mut no_frag = body
  match no_frag.split_once("#") {
    Some((p, _)) => no_frag = p.to_owned()
    None => ()
  }
  let mut action_and_path = no_frag
  let mut query = ""
  match no_frag.split_once("?") {
    Some((a, q)) => {
      action_and_path = a.to_owned()
      query = q.to_owned()
    }
    None => ()
  }
  let mut action_raw = action_and_path
  let mut path_part = ""
  match action_and_path.split_once("/") {
    Some((a, p)) => {
      action_raw = a.to_owned()
      path_part = p.to_owned()
    }
    None => ()
  }
  let action = action_raw.to_lower()
  if action == "focus" || action == "show" {
    if path_part.is_empty() {
      return (Some(SrActionFocus), "")
    }
    return (None, "不支持的唤起动作（支持 open / download / focus）")
  }
  if action == "open" || action == "release" || action == "repo" {
    let mut repo = ""
    match sr_query_param(query, "repo") {
      Some(r) => repo = r.trim().to_owned()
      None => {
        let parts : Array[String] = []
        for seg in path_part.split("/") {
          let decoded = sr_pct_decode(seg.to_owned(), false).trim().to_owned()
          if !decoded.is_empty() {
            parts.push(decoded)
          }
        }
        repo = parts.join("/").trim().to_owned()
      }
    }
    let canonical_repo = repo.trim(chars="/").to_owned().trim().to_owned()
    if !sr_valid_owner_repo(canonical_repo) {
      return (None, "仓库名格式无效")
    }
    if !is_known_repo(canonical_repo) {
      return (None, "仓库不在 SwitchRecomp 收录清单中，已拒绝唤起：" + canonical_repo)
    }
    return (Some(SrActionOpenRepo(canonical_repo)), "")
  }
  if action == "download" {
    let mut url = ""
    match sr_query_param(query, "url") {
      Some(u) => url = u.trim().to_owned()
      None => ()
    }
    if !sr_is_valid_http_url(url) || !url.has_prefix("https://") {
      return (None, "下载地址必须是以 https:// 开头的有效 URL（host 非空且无空白）")
    }
    let mut repo = ""
    match sr_query_param(query, "repo") {
      Some(r) => repo = r.trim().to_owned()
      None => ()
    }
    if !sr_valid_owner_repo(repo) {
      return (None, "仓库名格式无效")
    }
    if !is_known_repo(repo) {
      return (None, "仓库未收录（不在 SwitchRecomp 收录清单中）：" + repo)
    }
    if !sr_is_official_release_asset_url(repo, url) {
      return (None, "下载地址不是该仓库的官方 GitHub Release 资产直链")
    }
    let mut sha = ""
    match sr_query_param(query, "sha256") {
      Some(raw_sha) => {
        match sr_normalize_sha256_param(raw_sha) {
          Some(v) => sha = v
          None => return (None, "sha256 参数格式无效（需 64 位十六进制）")
        }
      }
      None => ()
    }
    let url_path = sr_cut_url_path_only(url)
    let mut last_seg = ""
    for seg in url_path.split("/") {
      last_seg = seg.to_owned()
    }
    let fallback = sr_sanitize_filename(
      sr_pct_decode(last_seg, false),
      "download.bin",
    )
    let mut filename = fallback
    match sr_query_param(query, "name") {
      Some(n) => {
        if !n.is_empty() {
          filename = sr_sanitize_filename(n, fallback)
        }
      }
      None => ()
    }
    if filename.is_empty() {
      filename = "download.bin"
    }
    // 只构造数据 action，不在此处触发任何下载（确认卡片由调用方负责）。
    return (
      Some(
        SrActionDownload({ url: url, filename: filename, sha256: sha, repo: repo }),
      ),
      "",
    )
  }
  (None, "不支持的唤起动作（支持 open / download / focus）")
}

///|
// repo 不合法时返回空串 ""；调用方需自行判断空串表示构造失败。
fn sr_build_open_link(repo : String) -> String {
  if !sr_valid_owner_repo(repo) {
    return ""
  }
  "switchrecomp://open?repo=" + sr_pct_encode_component(repo.trim().to_owned())
}

///|
fn sr_is_cli_value_flag(arg : String) -> Bool {
  match arg {
    "--dir" |
    "--url" |
    "--limit-mbps" |
    "--size" |
    "--repo" |
    "--font" |
    "--state" |
    "--out" |
    "--server" |
    "--ipc-port" => true
    _ => false
  }
}

///|
fn sr_collect_cli_deeplinks(args : Array[String]) -> Array[String] {
  let out : Array[String] = []
  let mut i = 1
  while i < args.length() {
    let arg = args[i]
    if arg == "--deeplink" {
      if i + 1 < args.length() {
        out.push(args[i + 1].trim().to_owned())
        i = i + 2
      } else {
        i = i + 1
      }
    } else if arg.has_prefix(SR_DEEPLINK_FLAG_PREFIX) {
      out.push(arg[SR_DEEPLINK_FLAG_PREFIX.length():].trim().to_owned())
      i = i + 1
    } else if arg.has_prefix("--") {
      if arg.contains("=") {
        i = i + 1
      } else if sr_is_cli_value_flag(arg) {
        i = i + 2
      } else {
        i = i + 1
      }
    } else {
      let cleaned = sr_trim_dq(arg)
      if cleaned.to_lower().has_prefix(SR_SCHEME + "://") {
        out.push(cleaned)
      }
      i = i + 1
    }
  }
  out
}

///|
fn sr_strip_win_extended_prefix(path : String) -> String {
  let ext_prefix = "\\\\?\\"
  if !path.has_prefix(ext_prefix) {
    return path
  }
  let rest = path[ext_prefix.length():].to_owned()
  if rest.to_lower().has_prefix("unc\\") {
    return "\\\\" + rest[4:].to_owned()
  }
  rest
}

///|
fn sr_windows_open_command(exe_path : String) -> String {
  "\"" + exe_path + "\" \"%1\""
}

///|
fn sr_windows_reg_commands(
  exe_path : String,
  enable : Bool,
) -> Array[Array[String]] {
  let root = "HKCU\\Software\\Classes\\switchrecomp"
  if !enable {
    return [["delete", root, "/f"]]
  }
  [
    ["add", root, "/ve", "/t", "REG_SZ", "/d", "URL:SwitchRecomp Protocol", "/f"],
    ["add", root, "/v", "URL Protocol", "/t", "REG_SZ", "/d", "", "/f"],
    [
      "add",
      root + "\\DefaultIcon",
      "/ve",
      "/t",
      "REG_SZ",
      "/d",
      exe_path + ",0",
      "/f",
    ],
    [
      "add",
      root + "\\shell\\open\\command",
      "/ve",
      "/t",
      "REG_SZ",
      "/d",
      sr_windows_open_command(exe_path),
      "/f",
    ],
  ]
}

///|
fn sr_linux_desktop_content(exe_path : String) -> String {
  let safe_exe = exe_path.replace_all(old="\"", new="'")
  let lines : Array[String] = [
    "[Desktop Entry]",
    "Type=Application",
    "Name=SwitchRecomp",
    "Comment=SwitchRecomp official Release desktop client",
    "Exec=\"" + safe_exe + "\" %u",
    "Terminal=false",
    "MimeType=x-scheme-handler/switchrecomp;",
    "Categories=Network;",
  ]
  let sb = StringBuilder()
  for line in lines {
    sb.write_string(line)
    sb.write_char('\n')
  }
  sb.to_string()
}
