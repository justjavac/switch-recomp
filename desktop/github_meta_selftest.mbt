// 自检入口：纯 moonbitlang/core/async 实现，使用 127.0.0.1 回环 HTTP 服务做真实网络测试。
// 文件名保持普通源码（非 *_test.mbt / *_wbtest.mbt），兼容 pkgtype(kind: "executable")。

///|
struct GhSelftestServerData {
  api_json : String
  manifest_text : String
  alt_manifest_text : String
  bare_alpha_text : String
  bare_other_text : String
}

///|
fn gh_st_join(arr : Array[String], sep : String) -> String {
  let sb = StringBuilder()
  for i in 0..<arr.length() {
    if i > 0 {
      sb.write_string(sep)
    }
    sb.write_string(arr[i])
  }
  sb.to_string()
}

///|
fn gh_st_record(
  counters : Array[Int],
  logs : Array[String],
  idx : Int,
  name : String,
  errs : Array[String],
) -> Unit {
  if errs.is_empty() {
    counters[0] = counters[0] + 1
    logs.push("[PASS #" + idx.to_string() + "] " + name)
  } else {
    counters[1] = counters[1] + 1
    logs.push(
      "[FAIL #" +
      idx.to_string() +
      "] " +
      name +
      " -> " +
      gh_st_join(errs, "; "),
    )
  }
}

///|
fn gh_st_obj(fields : Array[(String, @json.Json)]) -> @json.Json {
  let m : Map[String, @json.Json] = Map([])
  for kv in fields {
    m[kv.0] = kv.1
  }
  @json.Json::object(m)
}

///|
fn gh_st_asset_json(
  name : String,
  url : String,
  size : Int64,
  digest : String,
) -> @json.Json {
  let fields : Array[(String, @json.Json)] = [
    ("name", @json.Json::string(name)),
    ("size", @json.Json::number(size.to_double())),
    ("browser_download_url", @json.Json::string(url)),
  ]
  if !digest.is_empty() {
    fields.push(("digest", @json.Json::string(digest)))
  }
  gh_st_obj(fields)
}

///|
fn gh_st_asset(
  name : String,
  url : String,
  sha256 : String,
  hash_origin : String,
) -> GhAsset {
  let (platform_label, kind_label) = gh_asset_labels(name)
  { name, size: 4096L, url, sha256, hash_origin, platform_label, kind_label, }
}

///|
fn gh_st_release(
  tag : String,
  assets : Array[GhAsset],
  checksum_assets : Array[GhAsset],
) -> GhRelease {
  {
    tag_name: tag,
    name: tag,
    html_url: gh_repo_releases_web_url("Owner/Repo"),
    published_at: "2026-12-01",
    prerelease: false,
    assets,
    checksum_assets,
  }
}

///|
fn gh_st_find_asset(assets : Array[GhAsset], name : String) -> GhAsset? {
  for a in assets {
    if a.name == name {
      return Some(a)
    }
  }
  None
}

///|
async fn gh_st_write_response(
  conn : @socket.Tcp,
  code : Int,
  reason : String,
  body : String,
  extra_headers : Array[(String, String)],
) -> Unit {
  let body_bytes = @utf8.encode(body)
  let sb = StringBuilder()
  sb.write_string("HTTP/1.1 ")
  sb.write_string(code.to_string())
  sb.write_string(" ")
  sb.write_string(reason)
  sb.write_string(
    "\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: ",
  )
  sb.write_string(body_bytes.length().to_string())
  sb.write_string("\r\nConnection: close\r\n")
  for h in extra_headers {
    sb.write_string(h.0)
    sb.write_string(": ")
    sb.write_string(h.1)
    sb.write_string("\r\n")
  }
  sb.write_string("\r\n")
  let buf = @buffer.Buffer()
  buf.write_string_utf8(sb.to_string())
  buf.write_bytesview(body_bytes)
  conn.write(buf.to_bytes())
}

///|
fn gh_st_route(
  req_path : String,
  port : Int,
  data : GhSelftestServerData,
  fourth_hits : Array[Int],
) -> (Int, String, String, Array[(String, String)]) {
  if req_path == "/r1" || req_path.has_prefix("/r1/") {
    return (302, "Found", "", [("Location", "/r2?from=r1#frag")])
  }
  if req_path == "/r2" {
    return (200, "OK", data.api_json, [])
  }
  if req_path.has_prefix("/direct") {
    return (200, "OK", data.api_json, [])
  }
  if req_path.has_prefix("/empty") {
    return (200, "OK", "[]", [])
  }
  if req_path.has_prefix("/rate") {
    return (
      403,
      "Forbidden",
      "rate limit exceeded",
      [("x-ratelimit-remaining", "0")],
    )
  }
  if req_path.has_prefix("/missing") {
    return (404, "Not Found", "not found", [])
  }
  if req_path.has_prefix("/err500") {
    return (500, "Internal Server Error", "boom", [])
  }
  if req_path == "/sha.txt" {
    return (200, "OK", data.manifest_text, [])
  }
  if req_path == "/sha_alt.txt" {
    return (200, "OK", data.alt_manifest_text, [])
  }
  if req_path == "/sha_fourth.txt" {
    fourth_hits[0] = fourth_hits[0] + 1
    return (200, "OK", data.alt_manifest_text, [])
  }
  if req_path == "/bad_sha.txt" {
    return (404, "Not Found", "missing checksum file", [])
  }
  if req_path == "/bare_alpha.sha256" {
    return (200, "OK", data.bare_alpha_text, [])
  }
  if req_path == "/bare_other.sha256" {
    return (200, "OK", data.bare_other_text, [])
  }
  if req_path == "/redir/sub/start" {
    return (302, "Found", "", [("Location", "../done/./out?x=1#frag")])
  }
  if req_path == "/redir/done/out" {
    return (200, "OK", data.api_json, [])
  }
  if req_path == "/redir_proto/src" {
    let loc = "//127.0.0.1:" +
      port.to_string() +
      "/direct/repos/Owner/Repo/releases"
    return (302, "Found", "", [("Location", loc)])
  }
  (404, "Not Found", "no route for " + req_path, [])
}

///|
async fn gh_st_handle_conn_inner(
  conn : @socket.Tcp,
  port : Int,
  data : GhSelftestServerData,
  request_heads : Array[String],
  fourth_hits : Array[Int],
) -> Unit {
  let head_opt = @async.with_timeout(10000, () => {
    conn.read_until(b"\r\n\r\n", include_delimiter=true)
  })
  match head_opt {
    None => ()
    Some(head_bytes) => {
      let head = @utf8.decode(head_bytes, ignore_bom=true) catch { _ => "" }
      request_heads.push(head)
      let first_line = match head.find("\r\n") {
        Some(i) => head[:i].to_owned()
        None => head
      }
      let toks : Array[String] = []
      for t in first_line.split(" ") {
        toks.push(t.to_owned())
      }
      let target = if toks.length() >= 2 { toks[1] } else { "/" }
      let req_path = match target.find("?") {
        Some(q) => target[:q].to_owned()
        None => target
      }
      let (code, reason, body, extra) = gh_st_route(
        req_path, port, data, fourth_hits,
      )
      @async.with_timeout(10000, () => {
        gh_st_write_response(conn, code, reason, body, extra)
      })
    }
  }
}

///|
async fn gh_st_handle_conn(
  conn : @socket.Tcp,
  port : Int,
  data : GhSelftestServerData,
  request_heads : Array[String],
  fourth_hits : Array[Int],
) -> Unit {
  defer conn.close()
  try
    gh_st_handle_conn_inner(conn, port, data, request_heads, fourth_hits)
  catch {
    err if @async.is_being_cancelled() => raise err
    _ => ()
  } noraise {
    _ => ()
  }
}

///|
fn gh_st_header_seen(
  request_heads : Array[String],
  predicate : (String) -> Bool,
) -> Bool {
  for h in request_heads {
    if predicate(h) {
      return true
    }
  }
  false
}

///|
async fn gh_run_all_meta_checks(
  counters : Array[Int],
  logs : Array[String],
) -> Unit {
  // 1. gh_is_valid_repo 正反例
  {
    let errs : Array[String] = []
    let valid_cases = [
      "owner/repo", "Owner-1/my.repo_2", "owner/.github", "justjavac/switch-recomp",
      "a/b", "_owner/.github", "owner/-repo",
    ]
    for r in valid_cases {
      if !gh_is_valid_repo(r) {
        errs.push("expected valid: " + r)
      }
    }
    let invalid_cases = [
      "owner/..", "-o/r", ".owner/r", "a/b/c", "owner", "owner/", "/repo", "", "./r",
      "owner/.", "owner/a b", "owner/repo!", "owner//repo", ".github/r",
    ]
    for r in invalid_cases {
      if gh_is_valid_repo(r) {
        errs.push("expected invalid: " + r)
      }
    }
    let long_owner = "a".repeat(101) + "/repo"
    let long_name = "owner/" + "b".repeat(101)
    let ok_owner = "a".repeat(100) + "/repo"
    if gh_is_valid_repo(long_owner) {
      errs.push("101-char owner should be invalid")
    }
    if gh_is_valid_repo(long_name) {
      errs.push("101-char repo should be invalid")
    }
    if !gh_is_valid_repo(ok_owner) {
      errs.push("100-char owner should be valid")
    }
    gh_st_record(counters, logs, 1, "gh_is_valid_repo 正反例", errs)
  }

  // 2. gh_normalize_sha256 大小写 / sha256: 前缀 / 非法长度
  {
    let errs : Array[String] = []
    let lower = "0123456789abcdef".repeat(4)
    let upper = lower.to_upper()
    if gh_normalize_sha256(upper) != lower {
      errs.push("uppercase hex not normalized to lowercase")
    }
    if gh_normalize_sha256("  SHA256:" + upper + "  ") != lower {
      errs.push("sha256: prefix with surrounding spaces failed")
    }
    if gh_normalize_sha256("sha256:" + lower) != lower {
      errs.push("lowercase sha256: prefix failed")
    }
    if gh_normalize_sha256(lower[:63].to_owned()) != "" {
      errs.push("63 hex chars should return empty")
    }
    if gh_normalize_sha256(lower + "0") != "" {
      errs.push("65 hex chars should return empty")
    }
    if gh_normalize_sha256("g".repeat(64)) != "" {
      errs.push("non-hex char 'g' should return empty")
    }
    if gh_normalize_sha256("") != "" || gh_normalize_sha256("sha256:") != "" {
      errs.push("empty input or bare sha256: should return empty")
    }
    gh_st_record(
      counters, logs, 2, "gh_normalize_sha256 归一化与校验", errs,
    )
  }

  // 3. gh_is_checksum_name
  {
    let errs : Array[String] = []
    let yes = [
      "SHA256SUMS", "checksums.txt", "a.zip.sha256", "Checksums", "sha256sums", "SHA256SUMS.txt",
      "sha256sum", "game.SHA256", "app.sha256sum", "checksums",
    ]
    for n in yes {
      if !gh_is_checksum_name(n) {
        errs.push("expected checksum name: " + n)
      }
    }
    let no = [
      "checksum-tool.exe", "game.zip", "sha256sum-tool.exe", "SHA256SUMS.apk", "mylib.dll",
      "game.zip.sha256.exe", "CHECKSUMS.TXT.7z", "port.dmg",
    ]
    for n in no {
      if gh_is_checksum_name(n) {
        errs.push("expected non-checksum name: " + n)
      }
    }
    gh_st_record(counters, logs, 3, "gh_is_checksum_name 识别", errs)
  }

  // 4. gh_is_official_asset_url 正反例
  {
    let errs : Array[String] = []
    let repo = "Owner/Repo"
    let yes = [
      "https://github.com/Owner/Repo/releases/download/v1.0/app-win.zip", "https://github.com/owner/repo/RELEASES/DOWNLOAD/v1/App.zip",
      "https://github.com/Owner/Repo/releases/download/v1/my%20app.zip", "https://github.com/Owner/Repo/releases/download/v1/a+b.zip?x=1#frag",
      "https://github.com/owner/REPO/releases/download/v1/sub/dir.zip",
    ]
    for u in yes {
      if !gh_is_official_asset_url(repo, u) {
        errs.push("expected official url: " + u)
      }
    }
    let no = [
      "http://github.com/Owner/Repo/releases/download/v1/a.zip", "https://github.com.evil.com/Owner/Repo/releases/download/v1/a.zip",
      "https://evil.com/Owner/Repo/releases/download/v1/a.zip", "https://github.com/Other/Repo/releases/download/v1/a.zip",
      "https://github.com/Owner/Repo/releases/download/%2e%2e/evil.zip", "https://github.com/Owner/%2E%2E/Other/releases/download/v1/a.zip",
      "https://github.com/Owner/Repo/releases/download/v1/a%5cb.zip", "https://github.com/Owner/Repo/releases/download/",
      "https://github.com/Owner/Repo/releases/download//a.zip", "https://github.com/Owner/Repo/releases/download",
      "https://github.com/Owner/Repo/releases/download/v1\\a.zip",
    ]
    for u in no {
      if gh_is_official_asset_url(repo, u) {
        errs.push("expected non-official url: " + u)
      }
    }
    gh_st_record(
      counters, logs, 4, "gh_is_official_asset_url 校验与防穿越", errs,
    )
  }

  // 5. gh_asset_labels 各平台与扩展名映射
  {
    let errs : Array[String] = []
    let cases : Array[(String, String, String)] = [
      ("Game-Windows-x64.zip", "Windows", "ZIP"),
      ("setup.exe", "Windows", "EXE"),
      ("tool.msi", "Windows", "MSI"),
      ("port-win64.zip", "Windows", "ZIP"),
      ("port-win.zip", "Windows", "ZIP"),
      ("my-win_build.zip", "Windows", "ZIP"),
      ("port-linux.tar.gz", "Linux", "TGZ"),
      ("Port-x86_64.AppImage", "Linux", "APP"),
      ("pkg.deb", "Linux", "DEB"),
      ("ubuntu-port.zip", "Linux", "ZIP"),
      ("game-macOS.dmg", "macOS", "DMG"),
      ("port-darwin.zip", "macOS", "ZIP"),
      ("app-mac.zip", "macOS", "ZIP"),
      ("game-android.apk", "Android", "APK"),
      ("port-android.zip", "Android", "ZIP"),
      ("game-switch.nro", "Switch", "NRO"),
      ("bundle.tar.zst", "跨平台", "TZST"),
      ("bundle.tar.xz", "跨平台", "TXZ"),
      ("bundle.tar", "跨平台", "TAR"),
      ("bundle.tgz", "跨平台", "TGZ"),
      ("archive.7z", "跨平台", "7Z"),
      ("archive.rar", "跨平台", "RAR"),
      ("port.zip", "跨平台", "ZIP"),
      ("readme.txt", "跨平台", "文件"),
    ]
    for c in cases {
      let (p, k) = gh_asset_labels(c.0)
      if p != c.1 {
        errs.push(c.0 + " platform got " + p + " want " + c.1)
      }
      if k != c.2 {
        errs.push(c.0 + " kind got " + k + " want " + c.2)
      }
    }
    // 单独校验 switch 含名优先级（不含 nro 时）
    let (sp, sk) = gh_asset_labels("switch-port.zip")
    if sp != "Switch" || sk != "ZIP" {
      errs.push("switch-port.zip should be Switch/ZIP")
    }
    gh_st_record(
      counters, logs, 5, "gh_asset_labels 平台与扩展名映射", errs,
    )
  }

  // 6. gh_parse_sha256_manifest 多格式解析与去重
  {
    let errs : Array[String] = []
    let h1 = "0123456789abcdef".repeat(4)
    let h2 = "fedcba9876543210".repeat(4)
    let h3 = "deadbeef".repeat(8)
    let h4 = "cafebabe".repeat(8)
    let h5 = "a1b2c3d4".repeat(8)
    let text = [
      "# comment line should be ignored",
      "",
      h1 + "  normal-win.zip",
      h2 + " *bin-mode.zip",
      "SHA256 (mac-port.dmg) = " + h3,
      "- `listed app.zip`: `" + h4 + "`",
      "./direct-rel.7z: " + h5,
      "| table-file.tar.gz | " + h1 + " |",
      "| --- | --- |",
      "| SHA256 | HASH |",
      "dist/subdir-asset.zip = " + h2,
      "sha256: " + h3,
      h3 + "  normal-win.zip",
    ]
    let body = gh_st_join(text, "\n")
    let pairs = gh_parse_sha256_manifest(body)
    let expect_exact : Array[(String, String)] = [
      ("normal-win.zip", h1),
      ("bin-mode.zip", h2),
      ("mac-port.dmg", h3),
      ("listed app.zip", h4),
      ("direct-rel.7z", h5),
      ("table-file.tar.gz", h1),
      ("dist/subdir-asset.zip", h2),
    ]
    for e in expect_exact {
      let got = gh_lookup_manifest_sha(pairs, e.0)
      if got != e.1 {
        errs.push("lookup " + e.0 + " got len=" + got.length().to_string())
      }
    }
    if gh_lookup_manifest_sha(pairs, "subdir-asset.zip") != h2 {
      errs.push("basename lookup for dist/subdir-asset.zip failed")
    }
    if gh_lookup_manifest_sha(pairs, "sha256") != "" {
      errs.push("label word sha256 must not be a filename")
    }
    if gh_lookup_manifest_sha(pairs, "HASH") != "" {
      errs.push("table label word HASH must not be a filename")
    }
    for kv in pairs {
      if kv.0 != kv.0.to_lower() {
        errs.push("manifest key not lowercase: " + kv.0)
      }
    }
    // 文件名含空格的多词 GNU 条目
    let spaced = gh_parse_sha256_manifest(h2 + "  My Game Build.zip")
    if gh_lookup_manifest_sha(spaced, "my game build.zip") != h2 {
      errs.push("GNU filename with spaces failed")
    }
    gh_st_record(
      counters, logs, 6, "gh_parse_sha256_manifest 多格式解析", errs,
    )
  }

  // 7. gh_parse_releases_json 过滤规则
  let api_h = "1111111122222222333333334444444455555555666666667777777788888888"
  let notes_h = "9999999900000000" + api_h[:48].to_owned()
  {
    let errs : Array[String] = []
    let repo = "Owner/Repo"
    let dl_base = "https://github.com/Owner/Repo/releases/download/v2.0.0/"
    let r_draft = gh_st_obj([
      ("draft", @json.Json::boolean(true)),
      ("tag_name", @json.Json::string("v-draft")),
      (
        "assets",
        @json.Json::array([
          gh_st_asset_json("draft.zip", dl_base + "draft.zip", 10L, ""),
        ]),
      ),
    ])
    let r_main = gh_st_obj([
      ("draft", @json.Json::boolean(false)),
      ("tag_name", @json.Json::string("v2.0.0")),
      ("name", @json.Json::string("Release 2.0")),
      ("html_url", @json.Json::string("http://evil.example.com/release")),
      ("published_at", @json.Json::string("2026-12-01T10:20:30Z")),
      ("prerelease", @json.Json::boolean(true)),
      (
        "zipball_url",
        @json.Json::string(
          "https://api.github.com/repos/Owner/Repo/zipball/v2.0.0",
        ),
      ),
      (
        "tarball_url",
        @json.Json::string(
          "https://api.github.com/repos/Owner/Repo/tarball/v2.0.0",
        ),
      ),
      ("body", @json.Json::string(notes_h + "  body-only.zip\n")),
      (
        "assets",
        @json.Json::array([
          gh_st_asset_json(
            "win-build.zip",
            dl_base + "win-build.zip",
            1234567L,
            "",
          ),
          gh_st_asset_json("body-only.zip", dl_base + "body-only.zip", 20L, ""),
          gh_st_asset_json("neg-size.zip", dl_base + "neg-size.zip", -5L, ""),
          gh_st_asset_json("SHA256SUMS", dl_base + "SHA256SUMS", 30L, ""),
          gh_st_asset_json(
            "evil-host.zip", "https://evil.com/Owner/Repo/releases/download/v2.0.0/evil-host.zip",
            40L, "",
          ),
          gh_st_asset_json(
            "http-asset.zip", "http://github.com/Owner/Repo/releases/download/v2.0.0/http-asset.zip",
            40L, "",
          ),
          @json.Json::string("not-an-object"),
        ]),
      ),
    ])
    let r_no_tag = gh_st_obj([
      ("tag_name", @json.Json::string("")),
      ("name", @json.Json::string("empty tag skipped")),
    ])
    let r_bad_tag_type = gh_st_obj([("tag_name", @json.Json::number(123.0))])
    let doc = @json.Json::array([r_draft, r_main, r_no_tag, r_bad_tag_type]).stringify()
    let parsed = gh_parse_releases_json(repo, doc)
    match parsed {
      None => errs.push("expected Some for valid releases array")
      Some(rels) =>
        if rels.length() != 1 {
          errs.push(
            "expected 1 non-draft tagged release, got " +
            rels.length().to_string(),
          )
        } else {
          let rel = rels[0]
          if rel.tag_name != "v2.0.0" || rel.name != "Release 2.0" {
            errs.push("tag_name/name mismatch")
          }
          if rel.html_url != "https://github.com/Owner/Repo/releases" {
            errs.push(
              "non-https github html_url did not fall back: " + rel.html_url,
            )
          }
          if rel.published_at != "2026-12-01" {
            errs.push("published_at slice wrong: " + rel.published_at)
          }
          if !rel.prerelease {
            errs.push("prerelease bool lost")
          }
          if rel.assets.length() != 3 {
            errs.push(
              "assets count expected 3, got " + rel.assets.length().to_string(),
            )
          }
          if rel.checksum_assets.length() != 1 ||
            rel.checksum_assets[0].name != "SHA256SUMS" {
            errs.push("checksum file not isolated into checksum_assets")
          }
          for a in rel.assets {
            if a.url.contains("zipball") || a.url.contains("tarball") {
              errs.push("source code url leaked into assets")
            }
            if a.name == "SHA256SUMS" {
              errs.push("checksum file leaked into assets")
            }
            if a.name == "evil-host.zip" || a.name == "http-asset.zip" {
              errs.push("non-official asset leaked into assets")
            }
            if a.name == "win-build.zip" && a.size != 1234567L {
              errs.push("size Int64 mismatch: " + a.size.to_string())
            }
            if a.name == "neg-size.zip" && a.size != 0L {
              errs.push("negative size should normalize to 0")
            }
          }
        }
    }
    match gh_parse_releases_json(repo, "[]") {
      Some(rels) =>
        if !rels.is_empty() {
          errs.push("empty array should yield Some([])")
        }
      None => errs.push("empty array [] must return Some([])")
    }
    if gh_parse_releases_json(repo, "{broken json") is Some(_) {
      errs.push("invalid JSON must return None")
    }
    if gh_parse_releases_json(repo, "{\"a\":1}") is Some(_) {
      errs.push("non-array top-level JSON must return None")
    }
    gh_st_record(
      counters, logs, 7, "gh_parse_releases_json 过滤与字段解析", errs,
    )
  }

  // 8. sha256 来源优先级：github-digest > release-notes
  {
    let errs : Array[String] = []
    let repo = "Owner/Repo"
    let dl_base = "https://github.com/Owner/Repo/releases/download/v1/"
    let digest_h = "abcdef0123456789".repeat(4)
    let body_h_for_a = "fedcba9876543210".repeat(4)
    let body_h_for_b = "cafebabe12345678".repeat(4)
    let body_h_for_c = "1122334455667788".repeat(4)
    let body = body_h_for_a +
      "  a.zip\n" +
      "SHA256 (b.zip) = " +
      body_h_for_b +
      "\n" +
      "- `" +
      "c.zip" +
      "`: `" +
      body_h_for_c +
      "`"
    let r = gh_st_obj([
      ("tag_name", @json.Json::string("v1")),
      (
        "html_url",
        @json.Json::string("https://github.com/Owner/Repo/releases/tag/v1"),
      ),
      ("published_at", @json.Json::string("2026")),
      ("body", @json.Json::string(body)),
      (
        "assets",
        @json.Json::array([
          gh_st_asset_json(
            "a.zip",
            dl_base + "a.zip",
            10L,
            "sha256:" + digest_h.to_upper(),
          ),
          gh_st_asset_json("b.zip", dl_base + "b.zip", 20L, ""),
          gh_st_asset_json(
            "c.zip",
            dl_base + "c.zip",
            30L,
            "sha256:invalid-digest",
          ),
          gh_st_asset_json("d.zip", dl_base + "d.zip", 40L, ""),
        ]),
      ),
    ])
    match gh_parse_releases_json(repo, @json.Json::array([r]).stringify()) {
      Some(rels) if rels.length() == 1 => {
        let rel = rels[0]
        if rel.html_url != "https://github.com/Owner/Repo/releases/tag/v1" {
          errs.push("valid https html_url should be preserved")
        }
        if rel.published_at != "2026" {
          errs.push("short published_at should be kept as-is")
        }
        match gh_st_find_asset(rel.assets, "a.zip") {
          Some(a) =>
            if a.sha256 != digest_h || a.hash_origin != "github-digest" {
              errs.push("digest did not take priority over release body")
            }
          None => errs.push("a.zip missing")
        }
        match gh_st_find_asset(rel.assets, "b.zip") {
          Some(b) =>
            if b.sha256 != body_h_for_b || b.hash_origin != "release-notes" {
              errs.push("body fallback for b.zip failed")
            }
          None => errs.push("b.zip missing")
        }
        match gh_st_find_asset(rel.assets, "c.zip") {
          Some(c) =>
            if c.sha256 != body_h_for_c || c.hash_origin != "release-notes" {
              errs.push("invalid digest should fall back to release body")
            }
          None => errs.push("c.zip missing")
        }
        match gh_st_find_asset(rel.assets, "d.zip") {
          Some(d) =>
            if !d.sha256.is_empty() || !d.hash_origin.is_empty() {
              errs.push(
                "unmatched asset should keep empty sha256 and hash_origin",
              )
            }
          None => errs.push("d.zip missing")
        }
      }
      _ => errs.push("expected 1 release in priority fixture")
    }
    gh_st_record(counters, logs, 8, "sha256 来源优先级与回退", errs)
  }

  // 准备 loopback 服务器共享 fixture
  let h_win = "0123456789abcdef".repeat(4)
  let h_linux = "fedcba9876543210".repeat(4)
  let h_alt = "cafebabe".repeat(8)
  let h_keep_digest = "aaaaaaaaaaaaaaaa".repeat(4)
  let h_keep_notes = "bbbbbbbbbbbbbbbb".repeat(8)
  let h_other = "99999999".repeat(8)
  let h_bare_alpha = "deadbeef".repeat(8)
  let h_bare_other = "76543210".repeat(8)

  let http_dl_base = "https://github.com/Owner/Repo/releases/download/v9.1.0/"
  let api_doc = @json.Json::array([
    gh_st_obj([
      ("tag_name", @json.Json::string("v9.1.0")),
      ("name", @json.Json::string("HTTP Release")),
      (
        "html_url",
        @json.Json::string("https://github.com/Owner/Repo/releases/tag/v9.1.0"),
      ),
      ("published_at", @json.Json::string("2026-12-20T08:00:00Z")),
      ("prerelease", @json.Json::boolean(false)),
      (
        "assets",
        @json.Json::array([
          gh_st_asset_json(
            "app-win.zip",
            http_dl_base + "app-win.zip",
            555L,
            "sha256:" + h_win,
          ),
          gh_st_asset_json(
            "app-linux.tar.gz",
            http_dl_base + "app-linux.tar.gz",
            666L,
            "",
          ),
        ]),
      ),
    ]),
  ]).stringify()

  let server_data : GhSelftestServerData = {
    api_json: api_doc,
    manifest_text: h_win +
    "  portable-win.zip\n" +
    "SHA256 (linux-build.tar.gz) = " +
    h_linux +
    "\n" +
    h_other +
    "  has-digest.zip\n" +
    h_other +
    "  has-notes.zip\n",
    alt_manifest_text: h_alt +
    "  portable-win.zip\n" +
    h_alt +
    "  alt-only.zip\n",
    bare_alpha_text: h_bare_alpha + "\n",
    bare_other_text: h_bare_other,
  }

  let request_heads : Array[String] = []
  let fourth_hits = [0]
  let local_port = [0]

  let server_ran : Result[Unit, Error] = try
    @async.with_task_group(group => {
      let addr = @socket.Addr::parse("127.0.0.1:0")
      let server = @socket.TcpServer(addr)
      // Windows IOCP 红线：只在 group.add_defer 里关闭监听 socket（所有子协程退出后执行）。
      group.add_defer(() => server.close())
      local_port[0] = server.local_addr().port.to_int()
      group.spawn_bg(no_wait=true, allow_failure=true, () => {
        for ;; {
          let conn_opt : @socket.Tcp? = try Some(server.accept()) catch {
            err if @async.is_being_cancelled() => raise err
            _ => None
          } noraise {
            r => r
          }
          match conn_opt {
            None => break
            Some(conn) => {
              let p = local_port[0]
              group.spawn_bg(no_wait=true, allow_failure=true, () => {
                gh_st_handle_conn(
                  conn, p, server_data, request_heads, fourth_hits,
                )
              })
            }
          }
        }
      })
      let origin = "http://127.0.0.1:" + local_port[0].to_string()

      // 9. 真实本地 HTTP：302 跳转获取 releases JSON + 请求头校验
      {
        let errs : Array[String] = []
        let (ok, rels, err) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/r1/",
        )
        if !ok || !err.is_empty() {
          errs.push(
            "expected ok after 302, got ok=" + ok.to_string() + " err=" + err,
          )
        }
        if rels.length() != 1 {
          errs.push(
            "expected 1 release after redirect, got " +
            rels.length().to_string(),
          )
        } else {
          let r = rels[0]
          if r.tag_name != "v9.1.0" || r.name != "HTTP Release" {
            errs.push("redirect release tag/name mismatch")
          }
          if r.assets.length() != 2 {
            errs.push("redirect assets count mismatch")
          } else {
            if r.assets[0].sha256 != h_win ||
              r.assets[0].hash_origin != "github-digest" {
              errs.push("redirect asset digest mismatch")
            }
            if r.assets[0].platform_label != "Windows" ||
              r.assets[0].kind_label != "ZIP" {
              errs.push("redirect asset labels mismatch")
            }
          }
        }
        let saw_r1 = gh_st_header_seen(request_heads, h => {
          h.has_prefix(
            "GET /r1/repos/Owner/Repo/releases?per_page=20&page=1 HTTP/1.1",
          )
        })
        let saw_r2 = gh_st_header_seen(request_heads, h => {
          h.has_prefix("GET /r2?from=r1 HTTP/1.1")
        })
        if !saw_r1 || !saw_r2 {
          errs.push(
            "expected both /r1 and /r2 requests on server (redirect chain)",
          )
        }
        let saw_ua = gh_st_header_seen(request_heads, h => {
          h.to_lower().contains("user-agent:") &&
          h.to_lower().contains("switchrecomp")
        })
        if !saw_ua {
          errs.push("User-Agent SwitchRecomp not observed on server")
        }
        let saw_api_headers = gh_st_header_seen(request_heads, h => {
          let l = h.to_lower()
          l.contains("accept-encoding: identity") &&
          l.contains("accept: application/vnd.github+json") &&
          l.contains("x-github-api-version: 2022-11-28")
        })
        if !saw_api_headers {
          errs.push(
            "API Accept / Accept-Encoding / X-GitHub-Api-Version headers missing",
          )
        }
        // 直接请求验证 per_page/page 拼接、空列表成功语义，以及非法 repo 不发起请求
        let (ok_d, rels_d, err_d) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/direct",
        )
        if !ok_d || rels_d.length() != 1 || !err_d.is_empty() {
          errs.push("direct fetch failed: " + err_d)
        }
        let saw_exact_url = gh_st_header_seen(request_heads, h => {
          h.has_prefix(
            "GET /direct/repos/Owner/Repo/releases?per_page=20&page=1 HTTP/1.1",
          )
        })
        if !saw_exact_url {
          errs.push("request target missing exact ?per_page=20&page=1")
        }
        let (ok_e, rels_e, err_e) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/empty",
        )
        if !ok_e || !rels_e.is_empty() || !err_e.is_empty() {
          errs.push("empty releases [] should be successful (true, [], \"\")")
        }
        let n_before_bad = request_heads.length()
        let (ok_bad, _, err_bad) = gh_fetch_releases(
          "bad/repo/name",
          api_base=origin,
        )
        if ok_bad ||
          err_bad.is_empty() ||
          request_heads.length() != n_before_bad {
          errs.push("invalid repo must fail fast without HTTP request")
        }
        gh_st_record(
          counters, logs, 9, "本地 HTTP 302 跟随与请求头", errs,
        )
      }

      // 10. 本地 HTTP 403/404 与其他状态码
      {
        let errs : Array[String] = []
        let (ok1, rels1, err1) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/rate",
        )
        if ok1 ||
          !rels1.is_empty() ||
          !err1.contains("403") ||
          !err1.contains("额度") {
          errs.push("403 rate limit error message unexpected: " + err1)
        }
        let (ok2, _, err2) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/missing",
        )
        if ok2 ||
          !err2.contains("404") ||
          !err2.contains("未找到仓库 Releases") {
          errs.push("404 error message unexpected: " + err2)
        }
        let (ok3, _, err3) = gh_fetch_releases(
          "Owner/Repo",
          api_base=origin + "/err500",
        )
        if ok3 || !err3.contains("HTTP 500") {
          errs.push("500 error message unexpected: " + err3)
        }
        gh_st_record(
          counters, logs, 10, "本地 HTTP 403 限流 / 404 / 500 错误提示",
          errs,
        )
      }

      // 11. gh_enrich_release_checksums 本地拉取清单、跳过失败文件、不覆盖已有哈希、最多 3 个文件
      {
        let errs : Array[String] = []
        let rel = gh_st_release(
          "v1",
          [
            gh_st_asset(
              "portable-win.zip",
              http_dl_base + "portable-win.zip",
              "",
              "",
            ),
            gh_st_asset(
              "linux-build.tar.gz",
              http_dl_base + "linux-build.tar.gz",
              "",
              "",
            ),
            gh_st_asset("alt-only.zip", http_dl_base + "alt-only.zip", "", ""),
            gh_st_asset("unmatched.zip", http_dl_base + "unmatched.zip", "", ""),
            gh_st_asset(
              "has-digest.zip",
              http_dl_base + "has-digest.zip",
              h_keep_digest,
              "github-digest",
            ),
            gh_st_asset(
              "has-notes.zip",
              http_dl_base + "has-notes.zip",
              h_keep_notes,
              "release-notes",
            ),
          ],
          [
            gh_st_asset("missing-sums.txt", origin + "/bad_sha.txt", "", ""),
            gh_st_asset("SHA256SUMS.txt", origin + "/sha.txt", "", ""),
            gh_st_asset("SHA256SUMS-2.txt", origin + "/sha_alt.txt", "", ""),
            gh_st_asset("SHA256SUMS-3.txt", origin + "/sha_fourth.txt", "", ""),
          ],
        )
        let enriched = gh_enrich_release_checksums(rel)
        match gh_st_find_asset(enriched.assets, "portable-win.zip") {
          Some(a) =>
            if a.sha256 != h_win || a.hash_origin != "checksum-file" {
              errs.push("portable-win.zip not filled from checksum file")
            }
          None => errs.push("portable-win.zip lost")
        }
        match gh_st_find_asset(enriched.assets, "linux-build.tar.gz") {
          Some(a) =>
            if a.sha256 != h_linux || a.hash_origin != "checksum-file" {
              errs.push(
                "linux-build.tar.gz not filled from BSD entry in checksum file",
              )
            }
          None => errs.push("linux-build.tar.gz lost")
        }
        match gh_st_find_asset(enriched.assets, "alt-only.zip") {
          Some(a) =>
            if a.sha256 != h_alt || a.hash_origin != "checksum-file" {
              errs.push(
                "alt-only.zip should be filled from second reachable checksum file",
              )
            }
          None => errs.push("alt-only.zip lost")
        }
        match gh_st_find_asset(enriched.assets, "has-digest.zip") {
          Some(a) =>
            if a.sha256 != h_keep_digest || a.hash_origin != "github-digest" {
              errs.push(
                "existing github-digest was overwritten by checksum file!",
              )
            }
          None => errs.push("has-digest.zip lost")
        }
        match gh_st_find_asset(enriched.assets, "has-notes.zip") {
          Some(a) =>
            if a.sha256 != h_keep_notes || a.hash_origin != "release-notes" {
              errs.push(
                "existing release-notes hash was overwritten by checksum file!",
              )
            }
          None => errs.push("has-notes.zip lost")
        }
        match gh_st_find_asset(enriched.assets, "unmatched.zip") {
          Some(a) =>
            if !a.sha256.is_empty() || !a.hash_origin.is_empty() {
              errs.push("unmatched asset must remain empty")
            }
          None => errs.push("unmatched.zip lost")
        }
        if fourth_hits[0] != 0 {
          errs.push(
            "enrich must fetch at most first 3 checksum files, 4th was fetched",
          )
        }
        if !rel.assets[0].sha256.is_empty() {
          errs.push("enrich must not mutate original rel.assets in place")
        }
        if enriched.checksum_assets != rel.checksum_assets ||
          enriched.tag_name != rel.tag_name ||
          enriched.html_url != rel.html_url {
          errs.push("enrich changed non-assets fields of release")
        }
        gh_st_record(
          counters, logs, 11, "gh_enrich_release_checksums 清单补全", errs,
        )
      }

      // 12. bare .sha256 sidecar 单哈希文件配给
      {
        let errs : Array[String] = []
        if !gh_parse_sha256_manifest(server_data.bare_alpha_text).is_empty() {
          errs.push("bare hash text should yield empty manifest pairs")
        }
        let rel_a = gh_st_release(
          "v1",
          [
            gh_st_asset(
              "Alpha-Port.zip",
              http_dl_base + "Alpha-Port.zip",
              "",
              "",
            ),
            gh_st_asset("Beta-Port.zip", http_dl_base + "Beta-Port.zip", "", ""),
          ],
          [
            gh_st_asset(
              "alpha-port.zip.sha256",
              origin + "/bare_alpha.sha256",
              "",
              "",
            ),
          ],
        )
        let out_a = gh_enrich_release_checksums(rel_a)
        match gh_st_find_asset(out_a.assets, "Alpha-Port.zip") {
          Some(a) =>
            if a.sha256 != h_bare_alpha || a.hash_origin != "checksum-file" {
              errs.push(
                "bare .sha256 sidecar did not fill case-insensitive matching asset",
              )
            }
          None => errs.push("Alpha-Port.zip missing")
        }
        match gh_st_find_asset(out_a.assets, "Beta-Port.zip") {
          Some(b) =>
            if !b.sha256.is_empty() {
              errs.push("bare sidecar leaked into non-matching asset")
            }
          None => errs.push("Beta-Port.zip missing")
        }
        // 匹配不到同名且仅 1 个资产时的兜底配给
        let rel_b = gh_st_release(
          "v1",
          [gh_st_asset("only-one.zip", http_dl_base + "only-one.zip", "", "")],
          [
            gh_st_asset(
              "unrelated-name.sha256",
              origin + "/bare_other.sha256",
              "",
              "",
            ),
          ],
        )
        let out_b = gh_enrich_release_checksums(rel_b)
        match gh_st_find_asset(out_b.assets, "only-one.zip") {
          Some(a) =>
            if a.sha256 != h_bare_other || a.hash_origin != "checksum-file" {
              errs.push("single-asset fallback for bare sidecar failed")
            }
          None => errs.push("only-one.zip missing")
        }
        gh_st_record(
          counters, logs, 12, "bare .sha256 sidecar 文件配给", errs,
        )
      }

      // 13. GhReleaseCache 读写与副本隔离（不依赖服务器，放在服务器关闭后同样安全）
      {
        let errs : Array[String] = []
        let cache = gh_release_cache_new()
        if gh_release_cache_get(cache, "Owner/Repo") is Some(_) {
          errs.push("cache should miss before put")
        }
        let r1 = gh_st_release(
          "v1",
          [
            gh_st_asset(
              "a.zip", "https://github.com/Owner/Repo/releases/download/v1/a.zip",
              "", "",
            ),
          ],
          [],
        )
        let r2 = gh_st_release("v2", [], [])
        let input_arr = [r1]
        gh_release_cache_put(cache, "Owner/Repo", input_arr)
        // 改动 put 时的原始数组不应污染内部缓存
        input_arr.push(r2)
        match gh_release_cache_get(cache, "owner/repo") {
          None => errs.push("cache key lookup must be case-insensitive")
          Some(got) => {
            if got.length() != 1 {
              errs.push(
                "put should store copy, got length " + got.length().to_string(),
              )
            }
            // 改动 get 返回的数组不影响内部缓存
            got.push(r2)
            got[0] = r2
          }
        }
        match gh_release_cache_get(cache, "OWNER/REPO") {
          None => errs.push("cache miss on second read")
          Some(again) =>
            if again.length() != 1 || again[0].tag_name != "v1" {
              errs.push("mutating returned array corrupted cache")
            }
        }
        if gh_release_cache_get(cache, "other/repo") is Some(_) {
          errs.push("different repo must miss")
        }
        gh_st_record(
          counters, logs, 13, "GhReleaseCache 缓存与副本隔离", errs,
        )
      }

      // 14. gh_preferred_asset_score 排序偏好
      {
        let errs : Array[String] = []
        let win_a = gh_st_asset("app-win.zip", "u1", "", "")
        let cross_a = gh_st_asset("app.zip", "u2", "", "")
        let lin_a = gh_st_asset("app-linux.tar.gz", "u3", "", "")
        let mac_a = gh_st_asset("app.dmg", "u4", "", "")
        let and_a = gh_st_asset("app.apk", "u5", "", "")
        let sw_win = gh_preferred_asset_score(win_a, "windows")
        let sc_win = gh_preferred_asset_score(cross_a, "windows")
        let sl_win = gh_preferred_asset_score(lin_a, "windows")
        let sm_win = gh_preferred_asset_score(mac_a, "windows")
        if !(sw_win < sc_win && sc_win < sl_win) || sl_win != sm_win {
          errs.push("windows preference ordering mismatch")
        }
        if gh_preferred_asset_score(lin_a, "linux") != 0 ||
          gh_preferred_asset_score(cross_a, "linux") != 5 ||
          gh_preferred_asset_score(win_a, "linux") != 10 {
          errs.push("linux preference scores mismatch")
        }
        if gh_preferred_asset_score(mac_a, "macos") != 0 ||
          gh_preferred_asset_score(and_a, "android") != 0 {
          errs.push("macos/android preference exact match must be 0")
        }
        gh_st_record(
          counters, logs, 14, "gh_preferred_asset_score 排序分", errs,
        )
      }

      // 附加项 15：相对/点段/query/协议相对重定向解析与网页 URL 辅助函数
      let errs : Array[String] = []
      let (ok2, rels2, err2) = gh_fetch_releases_via_raw_url_test(origin)
      if !ok2 || rels2.length() != 1 || !err2.is_empty() {
        errs.push("relative .././ redirect fetch failed: " + err2)
      }
      let saw_q = gh_st_header_seen(request_heads, h => {
        h.has_prefix("GET /redir/done/out?x=1 HTTP/1.1")
      })
      if !saw_q {
        errs.push(
          "normalized redirect target /redir/done/out?x=1 not requested",
        )
      }
      let (ok3, rels3, err3) = gh_fetch_releases_proto_redir_test(origin)
      if !ok3 || rels3.length() != 1 || !err3.is_empty() {
        errs.push("//host protocol-relative redirect fetch failed: " + err3)
      }
      if gh_repo_web_url("a/b") != "https://github.com/a/b" ||
        gh_repo_releases_web_url("a/b") != "https://github.com/a/b/releases" {
        errs.push("web url helpers mismatch")
      }
      gh_st_record(
        counters, logs, 15, "重定向路径归一化与网页 URL 辅助函数",
        errs,
      )
    })
  catch {
    err => Err(err)
  } noraise {
    r => Ok(r)
  }
  match server_ran {
    Ok(_) => ()
    Err(err) => {
      logs.push("[ERROR] loopback server group aborted: " + err.to_string())
      counters[1] = counters[1] + 1
    }
  }
}

// 内部测试辅助：直接对任意 URL 调用内部 HTTP follow（验证 ../ 相对重定向）。

///|
async fn gh_fetch_releases_via_raw_url_test(
  origin : String,
) -> (Bool, Array[GhRelease], String) {
  try {
    let (code, _, text) = gh_http_get_text_follow(
      origin + "/redir/sub/start",
      false,
      4 * 1024 * 1024,
    )
    if code == 200 {
      let rels = gh_parse_releases_json("Owner/Repo", text)
      match rels {
        Some(r) => (true, r, "")
        None => (false, [], "parse failed")
      }
    } else {
      (false, [], "http " + code.to_string())
    }
  } catch {
    err => (false, [], err.to_string())
  }
}

///|
async fn gh_fetch_releases_proto_redir_test(
  origin : String,
) -> (Bool, Array[GhRelease], String) {
  try {
    let (code, _, text) = gh_http_get_text_follow(
      origin + "/redir_proto/src",
      false,
      4 * 1024 * 1024,
    )
    if code == 200 {
      let rels = gh_parse_releases_json("Owner/Repo", text)
      match rels {
        Some(r) => (true, r, "")
        None => (false, [], "parse failed")
      }
    } else {
      (false, [], "http " + code.to_string())
    }
  } catch {
    err => (false, [], err.to_string())
  }
}

///|
async fn run_gh_meta_self_test() -> (Int, Int, Array[String]) {
  let counters = [0, 0]
  let logs : Array[String] = []
  let finished : Bool = try {
    @async.with_timeout(45000, () => gh_run_all_meta_checks(counters, logs))
    true
  } catch {
    err => {
      logs.push("[SELFTEST TIMEOUT/ERROR] " + err.to_string())
      false
    }
  }
  if !finished && counters[1] == 0 {
    counters[1] = counters[1] + 1
  }
  (counters[0], counters[1], logs)
}
