// switchrecomp:// 协议纯解析与白名单校验同步自测。
// 纯同步执行，不访问网络/文件系统/注册表；每个断言独立计 1 个 check。

///|
fn sr_st_record(
  counters : Array[Int],
  logs : Array[String],
  name : String,
  ok : Bool,
  detail : String,
) -> Unit {
  if ok {
    counters[0] = counters[0] + 1
    logs.push("[PASS] " + name)
  } else {
    counters[1] = counters[1] + 1
    logs.push("[FAIL] " + name + ": " + detail)
  }
}

///|
fn sr_st_parse_ok(
  counters : Array[Int],
  logs : Array[String],
  name : String,
  link : String,
  expected : SrProtoAction,
  is_known : (String) -> Bool,
) -> Unit {
  let (act, err) = sr_parse_deeplink(link, is_known)
  sr_st_record(
    counters,
    logs,
    name,
    act == Some(expected) && err == "",
    "err=" + err,
  )
}

///|
fn sr_st_parse_err(
  counters : Array[Int],
  logs : Array[String],
  name : String,
  link : String,
  expected_err : String,
  is_known : (String) -> Bool,
) -> Unit {
  let (act, err) = sr_parse_deeplink(link, is_known)
  sr_st_record(
    counters,
    logs,
    name,
    act is None && err == expected_err,
    "got_err=" + err,
  )
}

///|
fn sr_st_parse_rejected_contains(
  counters : Array[Int],
  logs : Array[String],
  name : String,
  link : String,
  err_substr : String,
  is_known : (String) -> Bool,
) -> Unit {
  let (act, err) = sr_parse_deeplink(link, is_known)
  sr_st_record(
    counters,
    logs,
    name,
    act is None && !err.is_empty() && err.contains(err_substr),
    "got_err=" + err,
  )
}

///|
fn sr_st_check_download_fields(
  counters : Array[Int],
  logs : Array[String],
  prefix : String,
  link : String,
  want_url : String,
  want_name : String,
  want_sha : String,
  want_repo : String,
  is_known : (String) -> Bool,
) -> Unit {
  let (act, err) = sr_parse_deeplink(link, is_known)
  let fields : (String, String, String, String) = match act {
    Some(SrActionDownload(d)) => (d.url, d.filename, d.sha256, d.repo)
    _ => ("", "", "", "")
  }
  let (f_url, f_name, f_sha, f_repo) = fields
  sr_st_record(
    counters,
    logs,
    prefix + ".is_download",
    act is Some(SrActionDownload(_)) && err == "",
    "err=" + err,
  )
  sr_st_record(
    counters,
    logs,
    prefix + ".url",
    f_url == want_url,
    "got=" + f_url,
  )
  sr_st_record(
    counters,
    logs,
    prefix + ".filename",
    f_name == want_name,
    "got=" + f_name,
  )
  sr_st_record(
    counters,
    logs,
    prefix + ".sha256",
    f_sha == want_sha,
    "got=" + f_sha,
  )
  sr_st_record(
    counters,
    logs,
    prefix + ".repo",
    f_repo == want_repo,
    "got=" + f_repo,
  )
}

///|
fn run_sr_proto_self_test() -> (Int, Int, Array[String]) {
  let counters = [0, 0]
  let logs : Array[String] = []
  let is_known = fn(repo : String) -> Bool {
    repo == "peiikai/LASRecomp" || repo == "owner/repo" || repo == "o/.github"
  }

  // 1. owner/repo 格式校验与 percent 编解码
  sr_st_record(
    counters,
    logs,
    "valid_repo.basic",
    sr_valid_owner_repo("owner/repo"),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.trim",
    sr_valid_owner_repo("  peiikai/LASRecomp \t"),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.dot_github_name",
    sr_valid_owner_repo("o/.github"),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.dot_owner_rejected",
    !sr_valid_owner_repo(".owner/repo"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.dash_owner_rejected",
    !sr_valid_owner_repo("-owner/repo"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.dotdot_name_rejected",
    !sr_valid_owner_repo("owner/.."),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.dot_name_rejected",
    !sr_valid_owner_repo("owner/."),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.three_segments_rejected",
    !sr_valid_owner_repo("owner/repo/extra"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.empty_name_rejected",
    !sr_valid_owner_repo("owner/"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.space_rejected",
    !sr_valid_owner_repo("own er/repo"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.len100_ok",
    sr_valid_owner_repo(String::make(100, 'a') + "/" + String::make(100, 'b')),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.len101_rejected",
    !sr_valid_owner_repo(String::make(101, 'a') + "/repo"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "valid_repo.non_ascii_rejected",
    !sr_valid_owner_repo("owner/仓库"),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "pct_decode.plus_space_true",
    sr_pct_decode("a%20b+c%2B", true) == "a b c+",
    "got=" + sr_pct_decode("a%20b+c%2B", true),
  )
  sr_st_record(
    counters,
    logs,
    "pct_decode.plus_space_false",
    sr_pct_decode("a%20b+c%2B", false) == "a b+c+",
    "got=" + sr_pct_decode("a%20b+c%2B", false),
  )
  sr_st_record(
    counters,
    logs,
    "pct_decode.utf8_and_invalid_pct_kept",
    sr_pct_decode("%E4%B8%AD%E6%96%87%ZZ%2", true) == "中文%ZZ%2",
    "got=" + sr_pct_decode("%E4%B8%AD%E6%96%87%ZZ%2", true),
  )
  sr_st_record(
    counters,
    logs,
    "pct_decode.literal_pct",
    sr_pct_decode("100%25", false) == "100%",
    "got=" + sr_pct_decode("100%25", false),
  )
  sr_st_record(
    counters,
    logs,
    "pct_decode.lossy_invalid_byte",
    sr_pct_decode("%FF", true) == "\u{FFFD}",
    "lossy decode should produce replacement char",
  )
  let expected_enc = "owner%2Frepo%3Fa%3Db%26c%3D%E4%B8%AD%20%E6%96%87~1"
  sr_st_record(
    counters,
    logs,
    "pct_encode.component",
    sr_pct_encode_component("owner/repo?a=b&c=中 文~1") == expected_enc,
    "got=" + sr_pct_encode_component("owner/repo?a=b&c=中 文~1"),
  )

  // 2. 官方 Release 资产 URL 白名单
  sr_st_record(
    counters,
    logs,
    "official_url.valid",
    sr_is_official_release_asset_url(
      "owner/repo",
      "https://github.com/owner/repo/releases/download/v1/a.zip",
    ),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "official_url.case_and_query_fragment",
    sr_is_official_release_asset_url(
      "owner/repo",
      "HTTPS://GITHUB.COM/OWNER/REPO/releases/download/v1/A.Zip?x=1#frag",
    ),
    "expected true",
  )
  sr_st_record(
    counters,
    logs,
    "official_url.http_rejected",
    !sr_is_official_release_asset_url(
      "owner/repo",
      "http://github.com/owner/repo/releases/download/v1/a.zip",
    ),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "official_url.evil_suffix_host_rejected",
    !sr_is_official_release_asset_url(
      "owner/repo",
      "https://github.com.evil.com/owner/repo/releases/download/v1/a.zip",
    ),
    "expected false",
  )
  sr_st_record(
    counters,
    logs,
    "official_url.empty_filename_rejected",
    !sr_is_official_release_asset_url(
      "owner/repo",
      "https://github.com/owner/repo/releases/download/v1/",
    ),
    "expected false",
  )

  // 3. open / release / repo / focus 解析与白名单
  sr_st_parse_ok(
    counters,
    logs,
    "open.query_repo",
    "switchrecomp://open?repo=owner%2Frepo",
    SrActionOpenRepo("owner/repo"),
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "open.path_owner_repo",
    "switchrecomp://open/owner/repo",
    SrActionOpenRepo("owner/repo"),
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "open.mixed_case_scheme_action_keep_repo_case",
    "SwItChReCoMp://OpEn/peiikai/LASRecomp",
    SrActionOpenRepo("peiikai/LASRecomp"),
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "release.outer_quotes_and_trim",
    "  \"SWITCHRECOMP://ReLeAsE?repo=o%2F.github\"  ",
    SrActionOpenRepo("o/.github"),
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "repo.path_form_pct_segment",
    "switchrecomp://repo/peiikai/LAS%52ecomp",
    SrActionOpenRepo("peiikai/LASRecomp"),
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "focus.basic",
    "switchrecomp://focus",
    SrActionFocus,
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "focus.show_alias",
    "SWITCHRECOMP://SHOW",
    SrActionFocus,
    is_known,
  )
  sr_st_parse_ok(
    counters,
    logs,
    "open.fragment_stripped",
    "switchrecomp://open?repo=owner/repo#readme",
    SrActionOpenRepo("owner/repo"),
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "open.missing_repo_invalid_format",
    "switchrecomp://open",
    "仓库名格式无效",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "open.bad_owner_space_invalid_format",
    "switchrecomp://open?repo=bad%20owner%2Frepo",
    "仓库名格式无效",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "open.three_path_segments_rejected",
    "switchrecomp://open/owner/repo/extra",
    "仓库名格式无效",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "open.unknown_repo_rejected_by_known",
    "switchrecomp://open?repo=evil/not-listed",
    "仓库不在 SwitchRecomp 收录清单中，已拒绝唤起：evil/not-listed",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "scheme.http_rejected",
    "http://switchrecomp/open?repo=owner/repo",
    "不是 switchrecomp:// 协议链接",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "scheme.no_double_slash_rejected",
    "switchrecomp:open?repo=owner/repo",
    "不是 switchrecomp:// 协议链接",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "deeplink.too_long_rejected",
    "switchrecomp://open?repo=" + String::make(16400, 'a'),
    "唤起链接过长",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "action.unknown_rejected",
    "switchrecomp://formatdisk?repo=owner/repo",
    "不支持的唤起动作（支持 open / download / focus）",
    is_known,
  )

  // 4. download 合法官方直链与字段清洗/解码
  let url_default_name = "https://github.com/owner/repo/releases/download/v1.0/LAS%20Recomp+v1.zip"
  let link_dl_default = "switchrecomp://download?repo=owner%2Frepo&url=" +
    sr_pct_encode_component(url_default_name)
  sr_st_check_download_fields(
    counters,
    logs,
    "dl.default_filename_pct20_plus",
    link_dl_default,
    url_default_name,
    "LAS Recomp+v1.zip",
    "",
    "owner/repo",
    is_known,
  )

  let url_with_eq = "https://github.com/peiikai/LASRecomp/releases/download/v1.2.3/LASRecomp-win.zip?token=abc%3D123&foo=bar=="
  let hex64_upper = "ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789"
  let hex64_lower = "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789"
  let link_dl_full = "switchrecomp://download?url=" +
    sr_pct_encode_component(url_with_eq) +
    "&repo=peiikai%2FLASRecomp&sha256=" +
    sr_pct_encode_component("SHA256: " + hex64_upper) +
    "&name=" +
    sr_pct_encode_component("中文游戏包.zip")
  sr_st_check_download_fields(
    counters,
    logs,
    "dl.url_query_eq_sha256_prefix_cjk_name",
    link_dl_full,
    url_with_eq,
    "中文游戏包.zip",
    hex64_lower,
    "peiikai/LASRecomp",
    is_known,
  )

  let url_plain = "https://github.com/owner/repo/releases/download/v2/tool.exe"
  let link_dl_empty_sha = "switchrecomp://download?url=" +
    sr_pct_encode_component(url_plain) +
    "&repo=owner/repo&sha256=   "
  sr_st_check_download_fields(
    counters,
    logs,
    "dl.blank_sha256_becomes_empty",
    link_dl_empty_sha,
    url_plain,
    "tool.exe",
    "",
    "owner/repo",
    is_known,
  )
  let link_dl_plus_in_name = "switchrecomp://download?repo=owner/repo&url=" +
    sr_pct_encode_component(
      "https://github.com/owner/repo/releases/download/v1/a+b.zip",
    )
  sr_st_check_download_fields(
    counters,
    logs,
    "dl.path_plus_preserved_in_default_name",
    link_dl_plus_in_name,
    "https://github.com/owner/repo/releases/download/v1/a+b.zip",
    "a+b.zip",
    "",
    "owner/repo",
    is_known,
  )

  // filename 清洗规则直接检查
  let cleaned_evil = sr_sanitize_filename("..\\..\\evil.exe", "fallback.zip")
  sr_st_record(
    counters,
    logs,
    "sanitize.evil_name_exact",
    cleaned_evil == "_.._evil.exe",
    "got=" + cleaned_evil,
  )
  sr_st_record(
    counters,
    logs,
    "sanitize.dotdot_fallback",
    sr_sanitize_filename("..", "fb.zip") == "fb.zip",
    "got=" + sr_sanitize_filename("..", "fb.zip"),
  )
  sr_st_record(
    counters,
    logs,
    "sanitize.empty_both_fallback_bin",
    sr_sanitize_filename("", "") == "download.bin",
    "got=" + sr_sanitize_filename("", ""),
  )
  let long_cleaned = sr_sanitize_filename(String::make(200, 'a'), "fb.zip")
  sr_st_record(
    counters,
    logs,
    "sanitize.truncate_180_chars",
    long_cleaned.to_array().length() == 180,
    "got_len=" + long_cleaned.to_array().length().to_string(),
  )

  // 5. download 安全拒绝全集
  sr_st_parse_rejected_contains(
    counters,
    logs,
    "dl_reject.not_https_http",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("http://github.com/owner/repo/releases/download/v1/a.zip"),
    "https://",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.evil_host",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://evil.com/owner/repo/releases/download/v1/a.zip"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.github_lookalike_host",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com.evil.com/owner/repo/releases/download/v1/a.zip"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.url_repo_mismatch_with_repo_param",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com/other/repo/releases/download/v1/a.zip"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_rejected_contains(
    counters,
    logs,
    "dl_reject.repo_not_known",
    "switchrecomp://download?repo=stranger%2Fnot-listed&url=" +
      sr_pct_encode_component(
        "https://github.com/stranger/not-listed/releases/download/v1/a.zip",
      ),
    "未收录",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.repo_invalid_format_distinct_reason",
    "switchrecomp://download?repo=bad%20repo&url=" +
      sr_pct_encode_component("https://github.com/owner/repo/releases/download/v1/a.zip"),
    "仓库名格式无效",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.pct2e2e_traversal",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com/owner/repo/releases/%2e%2e/other/a.zip"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.pct2f_slash_traversal",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com/owner/repo/releases/download/v1/..%2f..%2fevil.exe"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.pct5c_backslash_traversal",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com/owner/repo/releases/download/v1/..%5c..%5cevil.exe"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.empty_filename_trailing_slash",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component("https://github.com/owner/repo/releases/download/v1/"),
    "下载地址不是该仓库的官方 GitHub Release 资产直链",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.sha256_len63",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component(url_plain) +
      "&sha256=" +
      sr_pct_encode_component(hex64_lower[:63].to_owned()),
    "sha256 参数格式无效（需 64 位十六进制）",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.sha256_non_hex_char",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component(url_plain) +
      "&sha256=" +
      sr_pct_encode_component(String::make(63, 'a') + "g"),
    "sha256 参数格式无效（需 64 位十六进制）",
    is_known,
  )
  sr_st_parse_err(
    counters,
    logs,
    "dl_reject.sha256_len65",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component(url_plain) +
      "&sha256=" +
      sr_pct_encode_component(hex64_lower + "0"),
    "sha256 参数格式无效（需 64 位十六进制）",
    is_known,
  )
  sr_st_check_download_fields(
    counters,
    logs,
    "dl_reject.evil_name_query_sanitized_safe",
    "switchrecomp://download?repo=owner%2Frepo&url=" +
      sr_pct_encode_component(url_plain) +
      "&name=" +
      sr_pct_encode_component("..\\..\\evil.exe"),
    url_plain,
    "_.._evil.exe",
    "",
    "owner/repo",
    is_known,
  )

  // 6. sr_build_open_link roundtrip 与无效返回空串
  let open_link_1 = sr_build_open_link("peiikai/LASRecomp")
  sr_st_parse_ok(
    counters,
    logs,
    "build_open_link.roundtrip_lasrecomp",
    open_link_1,
    SrActionOpenRepo("peiikai/LASRecomp"),
    is_known,
  )
  let open_link_2 = sr_build_open_link("o/.github")
  sr_st_parse_ok(
    counters,
    logs,
    "build_open_link.roundtrip_dot_github",
    open_link_2,
    SrActionOpenRepo("o/.github"),
    is_known,
  )
  sr_st_record(
    counters,
    logs,
    "build_open_link.expected_query_encoding",
    open_link_1 == "switchrecomp://open?repo=peiikai%2FLASRecomp",
    "got=" + open_link_1,
  )
  sr_st_record(
    counters,
    logs,
    "build_open_link.invalid_returns_empty",
    sr_build_open_link("no-slash-here") == "",
    "expected empty string",
  )

  // 7. CLI 参数收集白名单/flag 跳过规则
  let pos_dl_link = "switchrecomp://download?repo=owner%2Frepo&url=https%3A%2F%2Fgithub.com%2Fowner%2Frepo%2Freleases%2Fdownload%2Fv1%2Fa.zip%3Fx%3D1"
  let cli1 = sr_collect_cli_deeplinks(["desktop.exe", pos_dl_link])
  sr_st_record(
    counters,
    logs,
    "cli.positional_with_equals_collected",
    cli1 == [pos_dl_link],
    "got_len=" + cli1.length().to_string(),
  )
  let cli2 = sr_collect_cli_deeplinks([
    "desktop.exe", "--url", "switchrecomp://open?repo=owner%2Frepo", "--repo", "switchrecomp://focus",
    "--dir=/tmp/x", "--url=https://example.com", "--verbose", "switchrecomp://focus",
  ])
  sr_st_record(
    counters,
    logs,
    "cli.flag_values_skipped_positional_kept",
    cli2 == ["switchrecomp://focus"],
    "got_len=" + cli2.length().to_string(),
  )
  let cli3 = sr_collect_cli_deeplinks([
    "desktop.exe", "--deeplink", "  switchrecomp://focus  ", "--deeplink=switchrecomp://open?repo=owner%2Frepo",
  ])
  sr_st_record(
    counters,
    logs,
    "cli.deeplink_flag_and_equals_forms",
    cli3 == ["switchrecomp://focus", "switchrecomp://open?repo=owner%2Frepo"],
    "got_len=" + cli3.length().to_string(),
  )
  let cli4 = sr_collect_cli_deeplinks([
    "desktop.exe", "switchrecomp://focus", "https://example.com/?a=1", "\"switchrecomp://open?repo=owner/repo\"",
    "switchrecomp://release/owner/repo?x=1&y=2",
  ])
  sr_st_record(
    counters,
    logs,
    "cli.multiple_positionals_in_order_quoted",
    cli4 ==
      [
        "switchrecomp://focus",
        "switchrecomp://open?repo=owner/repo",
        "switchrecomp://release/owner/repo?x=1&y=2",
      ],
    "got_len=" + cli4.length().to_string(),
  )
  sr_st_record(
    counters,
    logs,
    "cli.exe_argv0_itself_ignored",
    sr_collect_cli_deeplinks(["switchrecomp://focus"]).length() == 0,
    "argv[0] must be skipped",
  )

  // 8. Windows 路径/命令/reg 参数与 Linux desktop 文本
  sr_st_record(
    counters,
    logs,
    "win_ext_prefix.drive",
    sr_strip_win_extended_prefix("\\\\?\\C:\\Tools\\desktop.exe") ==
      "C:\\Tools\\desktop.exe",
    "got=" + sr_strip_win_extended_prefix("\\\\?\\C:\\Tools\\desktop.exe"),
  )
  sr_st_record(
    counters,
    logs,
    "win_ext_prefix.unc",
    sr_strip_win_extended_prefix("\\\\?\\UNC\\srv\\share\\app.exe") ==
      "\\\\srv\\share\\app.exe",
    "got=" + sr_strip_win_extended_prefix("\\\\?\\UNC\\srv\\share\\app.exe"),
  )
  sr_st_record(
    counters,
    logs,
    "win_ext_prefix.unc_lowercase",
    sr_strip_win_extended_prefix("\\\\?\\unc\\srv\\share") == "\\\\srv\\share",
    "got=" + sr_strip_win_extended_prefix("\\\\?\\unc\\srv\\share"),
  )
  sr_st_record(
    counters,
    logs,
    "win_ext_prefix.plain_path_unchanged",
    sr_strip_win_extended_prefix("C:\\Tools\\desktop.exe") ==
      "C:\\Tools\\desktop.exe",
    "got=" + sr_strip_win_extended_prefix("C:\\Tools\\desktop.exe"),
  )
  let exe_space = "C:\\Program Files\\SwitchRecomp\\desktop.exe"
  sr_st_record(
    counters,
    logs,
    "win_open_command.quoted_exe_and_pct1",
    sr_windows_open_command(exe_space) ==
      "\"C:\\Program Files\\SwitchRecomp\\desktop.exe\" \"%1\"",
    "got=" + sr_windows_open_command(exe_space),
  )

  let reg_on = sr_windows_reg_commands(exe_space, true)
  sr_st_record(
    counters,
    logs,
    "reg_on.count_4",
    reg_on.length() == 4,
    "got=" + reg_on.length().to_string(),
  )
  for idx in 0..<4 {
    let first_is_add = if idx < reg_on.length() {
      reg_on[idx][0] == "add"
    } else {
      false
    }
    sr_st_record(
      counters,
      logs,
      "reg_on.cmd" + idx.to_string() + "_first_add",
      first_is_add,
      "expected add at cmd[0]",
    )
    let root_ok = if idx < reg_on.length() {
      reg_on[idx][1].has_prefix("HKCU\\Software\\Classes\\switchrecomp") &&
        !reg_on[idx][1].contains("HKLM")
    } else {
      false
    }
    sr_st_record(
      counters,
      logs,
      "reg_on.cmd" + idx.to_string() + "_hkcu_root_only",
      root_ok,
      "expected HKCU switchrecomp root",
    )
  }
  sr_st_record(
    counters,
    logs,
    "reg_on.cmd2_exact_url_protocol_empty_val",
    reg_on.length() >= 2 &&
      reg_on[1] ==
      [
        "add",
        "HKCU\\Software\\Classes\\switchrecomp",
        "/v",
        "URL Protocol",
        "/t",
        "REG_SZ",
        "/d",
        "",
        "/f",
      ] &&
      reg_on[1][6] == "/d" &&
      reg_on[1][7] == "",
    "unexpected second reg command",
  )
  sr_st_record(
    counters,
    logs,
    "reg_on.cmd4_command_key_and_value",
    reg_on.length() >= 4 &&
      reg_on[3].length() == 8 &&
      reg_on[3][1] ==
      "HKCU\\Software\\Classes\\switchrecomp\\shell\\open\\command" &&
      reg_on[3][5] == "/d" &&
      reg_on[3][6] == sr_windows_open_command(exe_space) &&
      reg_on[3][6] == "\"C:\\Program Files\\SwitchRecomp\\desktop.exe\" \"%1\"" &&
      reg_on[3][7] == "/f",
    "unexpected fourth reg command",
  )
  sr_st_record(
    counters,
    logs,
    "reg_on.default_icon_uses_exe_plus_0",
    reg_on.length() >= 3 &&
      reg_on[2].length() == 8 &&
      reg_on[2][1] == "HKCU\\Software\\Classes\\switchrecomp\\DefaultIcon" &&
      reg_on[2][5] == "/d" &&
      reg_on[2][6] == exe_space + ",0" &&
      reg_on[2][7] == "/f",
    "unexpected third reg command",
  )
  let reg_off = sr_windows_reg_commands(exe_space, false)
  sr_st_record(
    counters,
    logs,
    "reg_off.single_delete_command",
    reg_off.length() == 1 &&
      reg_off[0] == ["delete", "HKCU\\Software\\Classes\\switchrecomp", "/f"] &&
      reg_off[0][0] == "delete",
    "unexpected disable reg command",
  )

  let desktop_txt = sr_linux_desktop_content("/usr/local/bin/switch-recomp")
  sr_st_record(
    counters,
    logs,
    "linux_desktop.mime_type_handler",
    desktop_txt.contains("MimeType=x-scheme-handler/switchrecomp;\n"),
    "mime line missing",
  )
  sr_st_record(
    counters,
    logs,
    "linux_desktop.exec_line",
    desktop_txt.contains("Exec=\"/usr/local/bin/switch-recomp\" %u\n"),
    "exec line missing",
  )
  sr_st_record(
    counters,
    logs,
    "linux_desktop.header_comment_footer",
    desktop_txt.has_prefix("[Desktop Entry]\n") &&
      desktop_txt.contains(
        "Comment=SwitchRecomp official Release desktop client\n",
      ) &&
      desktop_txt.has_suffix("Categories=Network;\n") &&
      desktop_txt.contains("Terminal=false\n") &&
      desktop_txt.contains("Type=Application\n") &&
      desktop_txt.contains("Name=SwitchRecomp\n"),
    "unexpected desktop entry lines",
  )
  let mut nl_count = 0
  for c in desktop_txt {
    if c == '\n' {
      nl_count = nl_count + 1
    }
  }
  sr_st_record(
    counters,
    logs,
    "linux_desktop.every_line_ends_newline_8_lines",
    nl_count == 8 && !desktop_txt.contains("\r"),
    "nl_count=" + nl_count.to_string(),
  )
  let desktop_quoted = sr_linux_desktop_content("/opt/a\"b/sr")
  sr_st_record(
    counters,
    logs,
    "linux_desktop.quote_in_path_replaced_by_single_quote",
    desktop_quoted.contains("Exec=\"/opt/a'b/sr\" %u\n"),
    "safe exe quote escaping failed",
  )

  (counters[0], counters[1], logs)
}
