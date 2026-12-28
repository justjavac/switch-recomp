// GitHub 官方 Releases 元数据与 SHA-256 校验清单客户端（纯 core/async + core/json）。
// 合规约束：只接受 https://github.com/<repo>/releases/download/... 的项目上传资产，
// 绝不生成 zipball_url / tarball_url（Source code 源码包），不存放任何全局可变缓存。

///|
const GH_HTTP_TIMEOUT_MS : Int = 15000

///|
const GH_HTTP_MAX_REDIRECTS : Int = 10

// Releases JSON 响应体最大字节数（16 MiB），超过即中断读取并报错。

///|
const GH_JSON_MAX_BYTES : Int = 16 * 1024 * 1024

// 单个校验清单/sidecar 文件最大字节数（4 MiB）。

///|
const GH_CHECKSUM_MAX_BYTES : Int = 4 * 1024 * 1024

///|
const GH_ENRICH_MAX_FILES : Int = 3

///|
const GH_GITHUB_WEB_PREFIX : String = "https://github.com/"

///|
const GH_USER_AGENT : String = "SwitchRecomp-Desktop/0.1.0"

///|
#derive(Eq, Debug)
struct GhAsset {
  name : String
  size : Int64
  url : String
  sha256 : String
  hash_origin : String
  platform_label : String
  kind_label : String
}

///|
#derive(Eq, Debug)
struct GhRelease {
  tag_name : String
  name : String
  html_url : String
  published_at : String
  prerelease : Bool
  assets : Array[GhAsset]
  checksum_assets : Array[GhAsset]
}

///|
struct GhReleaseCache {
  entries : Map[String, Array[GhRelease]]
}

///|
#derive(Eq, Debug)
suberror GhMetaError {
  GhMetaError(String)
}

///|
fn gh_release_cache_new() -> GhReleaseCache {
  { entries: Map([]), }
}

///|
fn gh_release_cache_get(
  cache : GhReleaseCache,
  repo : String,
) -> Array[GhRelease]? {
  match cache.entries.get(repo.to_lower()) {
    Some(rels) => Some(rels.copy())
    None => None
  }
}

///|
fn gh_release_cache_put(
  self : GhReleaseCache,
  repo : String,
  rels : Array[GhRelease],
) -> Unit {
  self.entries[repo.to_lower()] = rels.copy()
}

///|
fn gh_is_repo_part_char(c : Char) -> Bool {
  match c {
    'A'..<='Z' | 'a'..<='z' | '0'..<='9' | '.' | '_' | '-' => true
    _ => false
  }
}

///|
fn gh_is_valid_repo(repo : String) -> Bool {
  let parts : Array[String] = []
  for p in repo.split("/") {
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
    if !gh_is_repo_part_char(c) {
      return false
    }
  }
  for c in name {
    if !gh_is_repo_part_char(c) {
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
fn gh_hex_digit(u : UInt16) -> Int {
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

// 路径专用 percent-decode：%XX 按十六进制字节解码，'+' 保持原样不转为空格。

///|
fn gh_percent_decode_path(s : String) -> String? {
  let cu = s.code_units()
  let n = cu.length()
  let buf = @buffer.Buffer()
  let mut i = 0
  while i < n {
    if cu[i] == 37 {
      if i + 2 < n {
        let hi = gh_hex_digit(cu[i + 1])
        let lo = gh_hex_digit(cu[i + 2])
        if hi >= 0 && lo >= 0 {
          let b = hi * 16 + lo
          buf.write_byte(b.to_byte())
          i = i + 3
          continue
        }
      }
      buf.write_byte(b'%')
      i = i + 1
    } else {
      let start = i
      while i < n && cu[i] != 37 {
        i = i + 1
      }
      buf.write_bytesview(@utf8.encode(s[start:i]))
    }
  }
  let out = @utf8.decode(buf.to_bytes()) catch { _ => return None }
  Some(out)
}

///|
fn gh_cut_fragment(s : String) -> String {
  match s.find("#") {
    Some(i) => s[:i].to_owned()
    None => s
  }
}

///|
fn gh_is_official_asset_url(repo : String, url : String) -> Bool {
  if !url.has_prefix(GH_GITHUB_WEB_PREFIX) {
    return false
  }
  let host_prefix = "https://github.com"
  let rest = url[host_prefix.length():].to_owned()
  let q_idx = rest.find("?")
  let h_idx = rest.find("#")
  let mut cut = rest.length()
  match q_idx {
    Some(q) if q < cut => cut = q
    _ => ()
  }
  match h_idx {
    Some(h) if h < cut => cut = h
    _ => ()
  }
  let raw_path = rest[:cut].to_owned()
  let path = match gh_percent_decode_path(raw_path) {
    Some(p) => p
    None => return false
  }
  if path.contains("\\") {
    return false
  }
  for seg in path.split("/") {
    if seg == ".." {
      return false
    }
  }
  let lp = path.to_lower()
  let want = "/" + repo.to_lower() + "/releases/download/"
  if !lp.has_prefix(want) {
    return false
  }
  let after = lp[want.length():]
  !after.is_empty() && !after.has_prefix("/")
}

///|
fn gh_normalize_sha256(raw : String) -> String {
  let mut s = raw.trim().to_lower().to_owned()
  if s.has_prefix("sha256:") {
    s = s[7:].trim().to_owned()
  }
  if s.length() != 64 {
    return ""
  }
  for c in s {
    match c {
      '0'..<='9' | 'a'..<='f' => ()
      _ => return ""
    }
  }
  s
}

///|
fn gh_is_checksum_name(name : String) -> Bool {
  let s = name.to_lower()
  let bin_exts = [
    ".exe", ".dll", ".zip", ".7z", ".so", ".appimage", ".dmg", ".apk",
  ]
  for ext in bin_exts {
    if s.has_suffix(ext) {
      return false
    }
  }
  s.has_suffix(".sha256") ||
  s.has_suffix(".sha256sum") ||
  s.has_suffix(".sha256sums") ||
  s.contains("sha256sums") ||
  s.contains("sha256sum") ||
  s.contains("checksums.txt") ||
  s == "checksums" ||
  s == "sha256sums"
}

///|
fn gh_asset_labels(name : String) -> (String, String) {
  let s = name.to_lower()
  let kind = if s.has_suffix(".zip") {
    "ZIP"
  } else if s.has_suffix(".7z") {
    "7Z"
  } else if s.has_suffix(".rar") {
    "RAR"
  } else if s.has_suffix(".tar.gz") || s.has_suffix(".tgz") {
    "TGZ"
  } else if s.has_suffix(".tar.zst") {
    "TZST"
  } else if s.has_suffix(".tar.xz") {
    "TXZ"
  } else if s.has_suffix(".tar") {
    "TAR"
  } else if s.has_suffix(".exe") {
    "EXE"
  } else if s.has_suffix(".msi") {
    "MSI"
  } else if s.has_suffix(".apk") {
    "APK"
  } else if s.has_suffix(".dmg") {
    "DMG"
  } else if s.has_suffix(".appimage") {
    "APP"
  } else if s.has_suffix(".deb") {
    "DEB"
  } else if s.has_suffix(".nro") {
    "NRO"
  } else {
    "文件"
  }
  let platform = if s.contains("android") || s.has_suffix(".apk") {
    "Android"
  } else if s.has_suffix(".nro") {
    "Switch"
  } else if s.contains("windows") ||
    s.contains("win64") ||
    s.contains("win32") ||
    s.contains("win-") ||
    s.contains("win_") ||
    s.has_suffix("-win.zip") ||
    s.has_suffix("_win.zip") ||
    s.has_suffix(".exe") ||
    s.has_suffix(".msi") {
    "Windows"
  } else if s.contains("macos") ||
    s.contains("darwin") ||
    s.contains("osx") ||
    s.contains("mac-") ||
    s.contains("mac_") ||
    s.has_suffix("-mac.zip") ||
    s.has_suffix(".dmg") {
    "macOS"
  } else if s.contains("linux") ||
    s.contains("ubuntu") ||
    s.contains("debian") ||
    s.has_suffix(".appimage") ||
    s.has_suffix(".deb") ||
    s.has_suffix(".rpm") {
    "Linux"
  } else if s.contains("switch") {
    "Switch"
  } else {
    "跨平台"
  }
  (platform, kind)
}

///|
fn gh_basename(path : String) -> String {
  match path.rev_find("/") {
    Some(i) => path[i + 1:].to_owned()
    None => path
  }
}

///|
fn gh_lookup_manifest_sha(
  pairs : Array[(String, String)],
  asset_name : String,
) -> String {
  let want = asset_name.to_lower()
  if want.is_empty() {
    return ""
  }
  for pair in pairs {
    let (k, h) = pair
    if k.to_lower() == want {
      let nh = gh_normalize_sha256(h)
      if !nh.is_empty() {
        return nh
      }
    }
  }
  for pair in pairs {
    let (k, h) = pair
    if gh_basename(k).to_lower() == want {
      let nh = gh_normalize_sha256(h)
      if !nh.is_empty() {
        return nh
      }
    }
  }
  ""
}

///|
fn gh_is_hash_label(s : String) -> Bool {
  let l = s.to_lower()
  l == "sha256" ||
  l == "sha-256" ||
  l == "sha256sum" ||
  l == "sha256sums" ||
  l == "hash" ||
  l == "checksum" ||
  l == "checksums" ||
  l == "checksums.txt" ||
  l == "file" ||
  l == "filename" ||
  l == "name" ||
  l == "artifact" ||
  l == "asset"
}

///|
fn gh_is_space_unit(u : UInt16) -> Bool {
  let c = u.to_int()
  c == 32 || c == 9 || c == 10 || c == 13
}

// 清理文件名侧的 markdown/列表/分隔符与标签前缀。

///|
fn gh_clean_manifest_name(raw : String, from_before : Bool) -> String {
  let mut t = raw.replace_all(old="`", new="").trim().to_owned()
  if !from_before {
    if t.has_prefix("*") {
      t = t[1:].trim().to_owned()
    }
    if t.has_prefix("- ") || t.has_prefix(": ") || t.has_prefix("= ") {
      t = t[2:].trim().to_owned()
    }
  }
  for _ in 0..<8 {
    t = t.trim(chars=" \t|").to_owned()
    if t.has_prefix("- ") || t.has_prefix("* ") || t.has_prefix("+ ") {
      t = t[2:].trim(chars=" \t|").to_owned()
    }
    t = t.trim_end(chars=" \t|=-*:").to_owned()
    if t.is_empty() {
      return ""
    }
    if t.has_suffix(")") {
      match t.rev_find("(") {
        Some(p) => {
          if p + 1 < t.length() {
            let inside = t[p + 1:t.length() - 1].trim().to_owned()
            if !inside.is_empty() {
              t = inside
            }
          }
          break
        }
        None => ()
      }
    }
    let colon = t.find(":")
    let eq = t.find("=")
    let mut sep : Int? = None
    match colon {
      Some(c) => sep = Some(c)
      None => ()
    }
    match eq {
      Some(e) =>
        match sep {
          Some(s) if e < s => sep = Some(e)
          None => sep = Some(e)
          _ => ()
        }
      None => ()
    }
    match sep {
      Some(si) => {
        let head = t[:si].trim().to_owned()
        if gh_is_hash_label(head) {
          t = t[si + 1:].trim().to_owned()
          continue
        }
      }
      None => ()
    }
    break
  }
  while t.has_prefix("./") {
    t = t[2:].to_owned()
  }
  t.trim().to_owned()
}

///|
fn gh_parse_sha256_manifest(text : String) -> Array[(String, String)] {
  let out : Array[(String, String)] = []
  let seen : Map[String, Bool] = Map([])
  for raw_line in text.split("\n") {
    let mut line = raw_line.trim().to_owned()
    if line.has_prefix("\u{FEFF}") {
      line = line[1:].trim().to_owned()
    }
    if line.is_empty() || line.has_prefix("#") {
      continue
    }
    // 1) GNU sha256sum：行首直接是 64 hex，后接空白与文件名（可带 * 二进制标记）。
    let cu = line.code_units()
    let n = cu.length()
    let mut t_end = 0
    while t_end < n && !gh_is_space_unit(cu[t_end]) {
      t_end = t_end + 1
    }
    let first_hash = gh_normalize_sha256(line[:t_end].to_owned())
    if !first_hash.is_empty() {
      let rest = line[t_end:].trim().to_owned()
      if !rest.is_empty() {
        let fname = gh_clean_manifest_name(rest, false)
        if !fname.is_empty() && !gh_is_hash_label(fname) {
          let key = fname.to_lower()
          if !seen.contains(key) {
            seen[key] = true
            out.push((key, first_hash))
          }
        }
      }
      continue
    }
    // 2) 其余格式（BSD / 反引号列表 / Markdown 表格 / file: hash / file = hash）：
    // 先定位行内第一个 64 hex token，再清理它前面的文件名部分。
    let mut i = 0
    let mut found : (Int, String)? = None
    while i < n {
      while i < n && gh_is_space_unit(cu[i]) {
        i = i + 1
      }
      if i >= n {
        break
      }
      let start = i
      while i < n && !gh_is_space_unit(cu[i]) {
        i = i + 1
      }
      let tok = line[start:i]
      let cleaned = tok.trim(chars="`|=():[]\"'").to_owned()
      let h = gh_normalize_sha256(cleaned)
      if !h.is_empty() {
        found = Some((start, h))
        break
      }
    }
    match found {
      Some((pos, hash)) => {
        let before = line[:pos].to_owned()
        let fname = gh_clean_manifest_name(before, true)
        if !fname.is_empty() && !gh_is_hash_label(fname) {
          let key = fname.to_lower()
          if !seen.contains(key) {
            seen[key] = true
            out.push((key, hash))
          }
        }
      }
      None => ()
    }
  }
  out
}

///|
fn gh_iso_date(raw : String) -> String {
  let chars = raw.to_array()
  if chars.length() >= 10 {
    String::from_array(chars[:10])
  } else {
    raw
  }
}

///|
fn gh_json_str(m : Map[String, @json.Json], key : String) -> String {
  match m.get(key) {
    Some(@json.String(s)) => s
    _ => ""
  }
}

///|
fn gh_parse_releases_json(repo : String, text : String) -> Array[GhRelease]? {
  let parsed = @json.parse(text) catch { _ => return None }
  let items = match parsed {
    @json.Array(items) => items
    _ => return None
  }
  let out : Array[GhRelease] = []
  for item in items {
    let obj = match item {
      @json.Object(o) => o
      _ => continue
    }
    if obj.get("draft") is Some(@json.True) {
      continue
    }
    let tag_name = gh_json_str(obj, "tag_name")
    if tag_name.is_empty() {
      continue
    }
    let mut html_url = gh_json_str(obj, "html_url")
    if !html_url.has_prefix(GH_GITHUB_WEB_PREFIX) {
      html_url = GH_GITHUB_WEB_PREFIX + repo + "/releases"
    }
    let published_at = gh_iso_date(gh_json_str(obj, "published_at"))
    let name = gh_json_str(obj, "name")
    let prerelease = obj.get("prerelease") is Some(@json.True)
    let body = gh_json_str(obj, "body")
    let body_pairs = if body.is_empty() {
      []
    } else {
      gh_parse_sha256_manifest(body)
    }
    let assets : Array[GhAsset] = []
    let checksum_assets : Array[GhAsset] = []
    let raw_assets = match obj.get("assets") {
      Some(@json.Array(a)) => a
      _ => []
    }
    for a in raw_assets {
      let ao = match a {
        @json.Object(o) => o
        _ => continue
      }
      let url = gh_json_str(ao, "browser_download_url")
      if url.is_empty() || !gh_is_official_asset_url(repo, url) {
        continue
      }
      let aname = gh_json_str(ao, "name")
      let size : Int64 = match ao.get("size") {
        Some(@json.Number(d, ..)) if d > 0.0 => d.to_int64()
        _ => 0L
      }
      let digest = gh_normalize_sha256(gh_json_str(ao, "digest"))
      let mut sha256 = ""
      let mut hash_origin = ""
      if !digest.is_empty() {
        sha256 = digest
        hash_origin = "github-digest"
      } else {
        let bh = gh_lookup_manifest_sha(body_pairs, aname)
        if !bh.is_empty() {
          sha256 = bh
          hash_origin = "release-notes"
        }
      }
      let (platform_label, kind_label) = gh_asset_labels(aname)
      let asset : GhAsset = {
        name: aname,
        size,
        url,
        sha256,
        hash_origin,
        platform_label,
        kind_label,
      }
      if gh_is_checksum_name(aname) {
        checksum_assets.push(asset)
      } else {
        assets.push(asset)
      }
    }
    out.push({
      tag_name,
      name,
      html_url,
      published_at,
      prerelease,
      assets,
      checksum_assets,
    })
  }
  Some(out)
}

///|
fn gh_parse_nonnegative_i64(s : String) -> Int64? {
  let t = s.trim()
  if t.is_empty() {
    return None
  }
  let mut v = 0L
  for c in t {
    match c {
      '0'..<='9' => {
        let d = (c.to_int() - 48).to_int64()
        if v > (9223372036854775807L - d) / 10L {
          return None
        }
        v = v * 10L + d
      }
      _ => return None
    }
  }
  Some(v)
}

// 解析 URL 为 (scheme, authority, path_and_query)，仅接受 http/https。

///|
fn gh_url_parts(url : String) -> (String, String, String) raise {
  for c in url {
    match c {
      ' ' | '\t' | '\r' | '\n' => raise GhMetaError("URL 含非法空白字符")
      _ => ()
    }
  }
  let clean = gh_cut_fragment(url.trim().to_owned())
  let scheme_idx = match clean.find("://") {
    Some(i) => i
    None => raise GhMetaError("URL 缺少协议头（仅支持 http/https）")
  }
  let scheme = clean[:scheme_idx].to_lower().to_owned()
  if scheme != "http" && scheme != "https" {
    raise GhMetaError("URL 协议不受支持（仅支持 http/https）")
  }
  let rest = clean[scheme_idx + 3:].to_owned()
  let slash_idx = rest.find("/")
  let q_idx = rest.find("?")
  let mut auth_end = rest.length()
  match slash_idx {
    Some(s) if s < auth_end => auth_end = s
    _ => ()
  }
  match q_idx {
    Some(q) if q < auth_end => auth_end = q
    _ => ()
  }
  let authority = rest[:auth_end].to_owned()
  if authority.is_empty() || authority.contains("\\") || authority.contains("@") {
    raise GhMetaError("URL 主机名无效")
  }
  let tail = rest[auth_end:].to_owned()
  let path_q = if tail.is_empty() {
    "/"
  } else if tail.has_prefix("?") {
    "/" + tail
  } else {
    tail
  }
  (scheme, authority, path_q)
}

///|
fn gh_normalize_dot_path(p : String) -> String {
  let stack : Array[String] = []
  for seg in p.split("/") {
    let s = seg.to_owned()
    if s.is_empty() || s == "." {
      continue
    }
    if s == ".." {
      ignore(stack.pop())
    } else {
      stack.push(s)
    }
  }
  let sb = StringBuilder()
  sb.write_string("/")
  for idx in 0..<stack.length() {
    if idx > 0 {
      sb.write_string("/")
    }
    sb.write_string(stack[idx])
  }
  let had_trailing = p.has_suffix("/") ||
    p.has_suffix("/.") ||
    p.has_suffix("/..")
  let out = sb.to_string()
  if had_trailing && !out.has_suffix("/") {
    out + "/"
  } else {
    out
  }
}

// 将 Location（绝对、//host、根相对、相对路径、?query）解析为完整 URL 并做 path 点段归一化。

///|
fn gh_resolve_redirect_url(
  base_scheme : String,
  base_auth : String,
  base_path_q : String,
  location : String,
) -> String {
  let loc = gh_cut_fragment(location.trim().to_owned())
  let loc_lower = loc.to_lower()
  if loc_lower.has_prefix("http://") || loc_lower.has_prefix("https://") {
    return loc
  }
  if loc.has_prefix("//") {
    return base_scheme + ":" + loc
  }
  let base_path = match base_path_q.find("?") {
    Some(q) => base_path_q[:q].to_owned()
    None => base_path_q
  }
  let base_origin = base_scheme + "://" + base_auth
  if loc.is_empty() {
    return base_origin + gh_normalize_dot_path(base_path)
  }
  if loc.has_prefix("?") {
    return base_origin + gh_normalize_dot_path(base_path) + loc
  }
  if loc.has_prefix("/") {
    let p = match loc.find("?") {
      Some(q) => loc[:q].to_owned()
      None => loc
    }
    let q = match loc.find("?") {
      Some(idx) => loc[idx:].to_owned()
      None => ""
    }
    return base_origin + gh_normalize_dot_path(p) + q
  }
  let dir = match base_path.rev_find("/") {
    Some(i) => base_path[:i + 1].to_owned()
    None => "/"
  }
  let merged = dir + loc
  let mp = match merged.find("?") {
    Some(q) => merged[:q].to_owned()
    None => merged
  }
  let mq = match merged.find("?") {
    Some(idx) => merged[idx:].to_owned()
    None => ""
  }
  base_origin + gh_normalize_dot_path(mp) + mq
}

// 单跳 HTTP GET：返回 (status_code, 小写键响应头, body_text, location)。
// 仅 200 读取正文并做 Content-Length 与流式上限检查；其余状态直接关闭连接并返回空头正文。

///|
async fn gh_http_get_once(
  url : String,
  is_api : Bool,
  max_bytes : Int,
) -> (Int, Map[String, String], String, String?) {
  let (scheme, authority, path_q) = gh_url_parts(url)
  let base_uri = scheme + "://" + authority + "/"
  let headers : Map[@http.CaseInsensitiveString, String] = Map([])
  headers["User-Agent"] = GH_USER_AGENT
  // 通过 extra_headers 传入 identity：@http 会原样发送 Accept-Encoding: identity 且关闭 gzip 解压。
  headers["Accept-Encoding"] = "identity"
  if is_api {
    headers["Accept"] = "application/vnd.github+json"
    headers["X-GitHub-Api-Version"] = "2022-11-28"
  } else {
    headers["Accept"] = "*/*"
  }
  let (resp, conn) = @async.with_timeout(
    GH_HTTP_TIMEOUT_MS,
    () => {
      let c = @http.ClientConnection(base_uri)
      let mut keep = false
      defer (if !keep { c.close() })
      c.request(@http.Get, path_q, extra_headers=headers)
      let r = c.end_request()
      keep = true
      (r, c)
    },
    error=GhMetaError("连接服务器或接收响应头超时（15 秒）"),
  )
  defer conn.close()
  let code = resp.code.to_int()
  let hmap : Map[String, String] = Map([])
  for k, v in resp.headers {
    hmap[k.0.to_lower()] = v
  }
  let location = match resp.headers.get("Location") {
    Some(v) => Some(v)
    None => None
  }
  if code is (301 | 302 | 303 | 307 | 308) {
    return (code, hmap, "", location)
  }
  if code != 200 {
    return (code, hmap, "", None)
  }
  match hmap.get("content-length") {
    Some(cl) =>
      match gh_parse_nonnegative_i64(cl) {
        Some(len) =>
          if len > max_bytes.to_int64() {
            raise GhMetaError(
              "响应内容超过大小上限（最大 " +
              max_bytes.to_string() +
              " 字节）",
            )
          }
        None => raise GhMetaError("响应 Content-Length 头无效")
      }
    None => ()
  }
  let buf = @buffer.Buffer()
  for ;; {
    let chunk = @async.with_timeout(
      GH_HTTP_TIMEOUT_MS,
      () => conn.read(),
      error=GhMetaError("读取响应数据超时（15 秒无新数据）"),
    )
    match chunk {
      None => break
      Some(bytes) => {
        if buf.length().to_int64() + bytes.length().to_int64() >
          max_bytes.to_int64() {
          raise GhMetaError(
            "响应内容超过大小上限（最大 " +
            max_bytes.to_string() +
            " 字节）",
          )
        }
        buf.write_bytesview(bytes)
      }
    }
  }
  let text = @utf8.decode(buf.to_bytes(), ignore_bom=true) catch {
    _ => raise GhMetaError("响应内容不是有效的 UTF-8 文本")
  }
  (200, hmap, text, None)
}

// 手动跟随最多 10 跳 301/302/303/307/308 重定向，每跳校验 http(s) 并关闭上一跳连接。

///|
async fn gh_http_get_text_follow(
  url : String,
  is_api : Bool,
  max_bytes : Int,
) -> (Int, Map[String, String], String) {
  let mut cur = gh_cut_fragment(url.trim().to_owned())
  for hop in 0..<=GH_HTTP_MAX_REDIRECTS {
    let (scheme, authority, base_path_q) = gh_url_parts(cur)
    let (code, headers, body, location) = gh_http_get_once(
      cur, is_api, max_bytes,
    )
    if code is (301 | 302 | 303 | 307 | 308) {
      match location {
        Some(raw_loc) if !raw_loc.trim().is_empty() => {
          if hop == GH_HTTP_MAX_REDIRECTS {
            raise GhMetaError("重定向次数过多（超过 10 跳）")
          }
          cur = gh_resolve_redirect_url(scheme, authority, base_path_q, raw_loc)
          continue
        }
        _ => return (code, headers, "")
      }
    }
    return (code, headers, body)
  }
  raise GhMetaError("重定向次数过多（超过 10 跳）")
}

///|
async fn gh_try_fetch_checksum_text(url : String) -> String? {
  try {
    let (code, _, text) = gh_http_get_text_follow(
      url,
      false,
      GH_CHECKSUM_MAX_BYTES,
    )
    if code == 200 {
      Some(text)
    } else {
      None
    }
  } catch {
    err if @async.is_being_cancelled() => raise err
    _ => None
  } noraise {
    r => r
  }
}

///|
async fn gh_enrich_release_checksums(rel : GhRelease) -> GhRelease {
  let assets = rel.assets.copy()
  let total = rel.checksum_assets.length()
  let limit = if total < GH_ENRICH_MAX_FILES {
    total
  } else {
    GH_ENRICH_MAX_FILES
  }
  for i in 0..<limit {
    let ca = rel.checksum_assets[i]
    match gh_try_fetch_checksum_text(ca.url) {
      None => continue
      Some(text) => {
        let pairs = gh_parse_sha256_manifest(text)
        if pairs.length() > 0 {
          for idx in 0..<assets.length() {
            let cur = assets[idx]
            if cur.sha256.is_empty() {
              let h = gh_lookup_manifest_sha(pairs, cur.name)
              if !h.is_empty() {
                assets[idx] = {
                  ..cur,
                  sha256: h,
                  hash_origin: "checksum-file",
                }
              }
            }
          }
        } else {
          let bare = gh_normalize_sha256(text.trim().to_owned())
          if !bare.is_empty() {
            let cn_lower = ca.name.to_lower()
            let mut target_name = ""
            if cn_lower.has_suffix(".sha256") {
              target_name = ca.name[:ca.name.length() - 7].to_owned()
            }
            let target_lower = target_name.to_lower()
            let mut matched = false
            if !target_lower.is_empty() {
              for idx in 0..<assets.length() {
                let cur = assets[idx]
                if cur.sha256.is_empty() && cur.name.to_lower() == target_lower {
                  assets[idx] = {
                    ..cur,
                    sha256: bare,
                    hash_origin: "checksum-file",
                  }
                  matched = true
                }
              }
            }
            if !matched && assets.length() == 1 && assets[0].sha256.is_empty() {
              let cur = assets[0]
              assets[0] = { ..cur, sha256: bare, hash_origin: "checksum-file", }
            }
          }
        }
      }
    }
  }
  { ..rel, assets, }
}

// 返回三元组 (ok, releases, error_message)。
// 成功（含空 Release 列表）为 (true, rels, "")；本函数不读写任何全局缓存。

///|
async fn gh_fetch_releases(
  repo : String,
  api_base~ : String = "https://api.github.com",
) -> (Bool, Array[GhRelease], String) {
  if !gh_is_valid_repo(repo) {
    return (
      false,
      [],
      "仓库名格式无效（应为 owner/name，仅含字母数字 . _ -）",
    )
  }
  let base = api_base.trim().trim_end(chars="/").to_owned()
  if base.is_empty() {
    return (false, [], "GitHub API 地址无效（api_base 为空）")
  }
  let url = base + "/repos/" + repo + "/releases?per_page=20&page=1"
  try {
    let (code, headers, text) = gh_http_get_text_follow(
      url,
      true,
      GH_JSON_MAX_BYTES,
    )
    if code == 200 {
      match gh_parse_releases_json(repo, text) {
        Some(rels) => (true, rels, "")
        None =>
          (
            false,
            [],
            "GitHub Releases 数据解析失败：返回内容不是有效的 Release JSON 数组",
          )
      }
    } else if code == 403 || code == 429 {
      let remaining = match headers.get("x-ratelimit-remaining") {
        Some(v) => v.trim().to_owned()
        None => ""
      }
      if remaining == "0" || code == 429 {
        (
          false,
          [],
          "GitHub API 请求频率受限（HTTP " +
          code.to_string() +
          "）：未认证额度已用完，约 1 小时恢复，建议稍后重试，或在网页打开 Release 页面查看下载",
        )
      } else {
        (
          false,
          [],
          "GitHub API 请求被限流或拒绝（HTTP " +
          code.to_string() +
          "），建议稍后重试，或在网页打开 Release 页面查看下载",
        )
      }
    } else if code == 404 {
      (
        false,
        [],
        "未找到仓库 Releases（HTTP 404）：仓库可能已改名、删除或尚未发布 Release",
      )
    } else {
      (false, [], "GitHub API 请求失败（HTTP " + code.to_string() + "）")
    }
  } catch {
    err if @async.is_being_cancelled() => raise err
    err => {
      let msg = match err {
        GhMetaError(m) => m
        @async.TimeoutError => "请求超时（网络响应超时）"
        _ => ""
      }
      if msg.is_empty() {
        (
          false,
          [],
          "网络请求失败（连接或传输异常）：" +
          err.to_string() +
          "，请检查网络连接或稍后重试",
        )
      } else {
        (false, [], msg)
      }
    }
  } noraise {
    r => r
  }
}

// 平台匹配排序分（越小越靠前，供 UI 稳定排序：同分保持原顺序）。
// preferred 支持 "windows" / "linux" / "macos" / "android"（小写）；
// preferred 为空或未识别时默认按 Windows 优先处理。

///|
fn gh_preferred_asset_score(asset : GhAsset, preferred : String) -> Int {
  let p = preferred.to_lower()
  let target = match p {
    "linux" => "Linux"
    "macos" => "macOS"
    "android" => "Android"
    _ => "Windows"
  }
  if asset.platform_label == target {
    0
  } else if asset.platform_label == "跨平台" {
    5
  } else {
    10
  }
}

///|
fn gh_repo_web_url(repo : String) -> String {
  GH_GITHUB_WEB_PREFIX + repo
}

///|
fn gh_repo_releases_web_url(repo : String) -> String {
  GH_GITHUB_WEB_PREFIX + repo + "/releases"
}
