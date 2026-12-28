// `--lib-test`：安装记录/星标持久化、ZIP 自动解压落库、VerifyFiles 与 PlayAction、真实设置开关离线自测。
// 约束：
// - 所有下载与持久化写入仅发生在 @fs.tmpdir 创建的临时根目录内（显式路径函数）；
// - g_lib_persist_enabled 与 g_dl_persist_enabled 在自测中始终为 false，绝不写真实用户配置目录；
// - 绝不启动 explorer 或任何 GUI 程序；唯一子进程冒烟是立即退出的 `cmd.exe /c exit 0`；
// - IOCP：监听 socket 只在 group.add_defer 关闭，连接 socket 由各自处理协程 defer 关闭。

let lbs_msg_box : Ref[Msg?] = Ref(None)

let lbs_val_ref : Ref[@ui.Val[Model]?] = Ref(None)

priv struct LbsServerState {
  payloads : Map[String, Bytes]
  counts : Map[String, Int]
}

priv struct LbsChecker {
  mut passed : Int
  mut failed : Int
  logs : Array[String]
}

fn lbs_check(c : LbsChecker, ok : Bool, name : String, detail : String) -> Unit {
  if ok {
    c.passed += 1
    c.logs.push("PASS " + name)
  } else {
    c.failed += 1
    c.logs.push("FAIL " + name + " | " + detail)
  }
}

fn lbs_info(c : LbsChecker, msg : String) -> Unit {
  c.logs.push("INFO " + msg)
}

fn lbs_join(dir : String, name : String) -> String {
  dlc_join_path(dir, name)
}

async fn lbs_exists(path : String) -> Bool {
  try {
    @fs.exists(path)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => false
  }
}

async fn lbs_read_bytes_opt(path : String) -> Bytes? {
  try {
    Some(@fs.read_binary(path))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
}

async fn lbs_dir_entry_count(path : String) -> Int {
  let entries : Array[String] = try {
    @fs.readdir(path, sort=true)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => []
  }
  let mut n = 0
  for e in entries {
    if e != "." && e != ".." {
      n += 1
    }
  }
  n
}

fn lbs_bytes_equal(a : Bytes, b : Bytes) -> Bool {
  if a.length() != b.length() {
    return false
  }
  for i in 0..<a.length() {
    if a[i] != b[i] {
      return false
    }
  }
  true
}

fn lbs_sha_hex(b : Bytes) -> String {
  lbs_hex_of(@sha256.sum256(b[:]))
}

fn lbs_hex_of(bs : Bytes) -> String {
  let digits = "0123456789abcdef".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let v = bs[i].to_int()
    sb.write_char(digits[(v >> 4) & 15])
    sb.write_char(digits[v & 15])
  }
  sb.to_string()
}

fn lbs_payload(size : Int, seed : Int) -> Bytes {
  Bytes::makei(size, i => ((i * 29 + seed * 13 + (i >> 4)) % 251).to_byte())
}

fn lbs_build_zip(items : Array[(String, Bytes)]) -> Bytes raise {
  let buf = @buffer.Buffer()
  let w = @zip.Writer(chunk => buf.write_bytesview(chunk))
  for it in items {
    w.insert(it.0, it.1, compression=@zip.Compression::Deflate)
  }
  w.finish()
  buf.to_bytes()
}

async fn lbs_read_head(conn : @socket.Tcp) -> String? {
  let buf : Array[Byte] = []
  let marker : Array[Byte] = [13, 10, 13, 10].map(b => b.to_byte())
  let mut reading = true
  let mut out : String? = None
  while reading {
    let mut found = false
    if buf.length() >= 4 {
      for i in 0..<(buf.length() - 3) {
        if buf[i] == marker[0] && buf[i + 1] == marker[1] && buf[i + 2] == marker[2] && buf[i + 3] == marker[3] {
          found = true
          break
        }
      }
    }
    if found {
      out = Some(@utf8.decode_lossy(Bytes::from_array(buf)[:]))
      reading = false
    } else if buf.length() > 32768 {
      reading = false
    } else {
      let chunk = try {
        @async.with_timeout(10000, () => conn.read())
      } catch {
        _ => None
      }
      match chunk {
        None => reading = false
        Some(data) =>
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
  out
}

fn lbs_parse_target(head : String) -> (String, String) {
  let mut line0 = ""
  for l in head.split("\r\n") {
    line0 = l.to_owned()
    break
  }
  let lc = line0.to_array()
  let mut s1 = -1
  let mut s2 = -1
  for i in 0..<lc.length() {
    if lc[i] == ' ' {
      if s1 < 0 {
        s1 = i
      } else {
        s2 = i
        break
      }
    }
  }
  let mut target = "/"
  if s1 >= 0 {
    let hi = if s2 >= 0 { s2 } else { lc.length() }
    let sb = StringBuilder()
    for i in (s1 + 1)..<hi {
      sb.write_char(lc[i])
    }
    target = sb.to_string()
  }
  let tc = target.to_array()
  let mut path = target
  for i in 0..<tc.length() {
    if tc[i] == '?' {
      let sb = StringBuilder()
      for j in 0..<i {
        sb.write_char(tc[j])
      }
      path = sb.to_string()
      break
    }
  }
  let mut range = ""
  for l in head.split("\r\n") {
    let ls = l.to_owned()
    if ls.to_lower().has_prefix("range:") {
      range = ls[6:ls.length()].trim().to_owned()
    }
  }
  (path, range)
}

fn lbs_range_start(range : String) -> Int64 {
  if !range.has_prefix("bytes=") || !range.has_suffix("-") {
    return -1L
  }
  let cs = range.to_array()
  if cs.length() <= 7 {
    return -1L
  }
  let mut v = 0L
  for i in 6..<(cs.length() - 1) {
    let code = cs[i].to_int()
    if code < 48 || code > 57 {
      return -1L
    }
    v = v * 10L + (code - 48).to_int64()
  }
  v
}

async fn lbs_handle_conn(conn : @socket.Tcp, st : LbsServerState) -> Unit {
  defer conn.close()
  try {
    match lbs_read_head(conn) {
      None => ()
      Some(head) => {
        let (path, range) = lbs_parse_target(head)
        st.counts[path] = st.counts.get(path).unwrap_or(0) + 1
        let mut status = 200
        let mut body : Bytes = b""
        match st.payloads.get(path) {
          None => {
            status = 404
            body = b""
          }
          Some(p) => {
            let start = lbs_range_start(range)
            if start > 0L && start < p.length().to_int64() {
              status = 206
              body = p[start.to_int():].to_owned()
            } else {
              body = p
            }
          }
        }
        let reason = if status == 206 { "Partial Content" } else if status == 404 { "Not Found" } else { "OK" }
        let mut h = "HTTP/1.1 " + status.to_string() + " " + reason + "\r\nContent-Length: " + body.length().to_string() + "\r\nConnection: close\r\nETag: \"lbs-v1\"\r\n"
        if status == 206 {
          h = h + "Content-Range: bytes " + lbs_range_start(range).to_string() + "-" + (body.length().to_int64() + lbs_range_start(range) - 1L).to_string() + "/" + st.payloads.get(path).unwrap_or(b"").length().to_string() + "\r\n"
        }
        h = h + "\r\n"
        conn.write(@utf8.encode(h)[:])
        if body.length() > 0 {
          conn.write(body[:])
        }
      }
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => ()
  }
}

async fn lbs_accept_loop(server : @socket.TcpServer, st : LbsServerState, group : @async.TaskGroup) -> Unit {
  for ;; {
    let conn = server.accept()
    group.spawn_bg(
      () => lbs_handle_conn(conn, st),
      no_wait=true,
      allow_failure=true,
    )
  }
}

fn lbs_port_of(s : String) -> Int {
  let cs = s.to_array()
  let mut p = 0
  let mut seen = false
  for ch in cs {
    let code = ch.to_int()
    if ch == ':' {
      seen = true
    } else if seen && code >= 48 && code <= 57 {
      p = p * 10 + (code - 48)
    }
  }
  p
}

fn lbs_cur_model() -> Model {
  match lbs_val_ref.val {
    Some(v) => v.evaluate()
    None => initial_model()
  }
}

fn lbs_dispatch(s : @ui.Session, msg : Msg) -> Unit {
  lbs_msg_box.val = Some(msg)
  let clicked = s.click_id("lbs-dispatch")
  if !clicked {
    lbs_msg_box.val = None
  }
  s.tick(2)
}

async fn lbs_poll(s : @ui.Session, max_iter : Int, pred : () -> Bool) -> Bool {
  for _i = 0; _i < max_iter; _i = _i + 1 {
    if pred() {
      s.tick(2)
      return true
    }
    s.tick(50)
    @async.sleep(30)
  }
  s.tick(20)
  pred()
}

fn lbs_find_url_task(m : Model, url : String) -> DlTask? {
  for d in m.dls {
    if d.url == url {
      return Some(d)
    }
  }
  None
}

fn lbs_find_id_task(m : Model, id : String) -> DlTask? {
  for d in m.dls {
    if d.id == id {
      return Some(d)
    }
  }
  None
}

fn lbs_ui_enqueue(s : @ui.Session, slug : String, asset : GhAsset, tag : String) -> DlTask? {
  let rel : GhRelease = {
    tag_name: tag,
    name: tag,
    html_url: "https://github.com/lbs-local/fixture/releases/tag/" + tag,
    published_at: "2026-12-27",
    prerelease: false,
    assets: [asset],
    checksum_assets: [],
  }
  let pid = match pick_rec(slug) {
    Some(p) => p.id
    None => ""
  }
  let repo = rel_repo_for_pid(slug, pid)
  gh_release_cache_put(g_rel_cache, repo, [rel])
  lbs_dispatch(s, Msg::OpenInstall(slug, pid))
  let m_open = lbs_cur_model()
  if m_open.modal != "install" || m_open.rel_sel_asset_url != asset.url {
    return None
  }
  lbs_dispatch(s, Msg::ConfirmDownload)
  s.tick(5)
  lbs_find_url_task(lbs_cur_model(), asset.url)
}

fn lbs_index_in_dls(list : Array[DlTask], id : String) -> Int {
  for i = 0; i < list.length(); i = i + 1 {
    if list[i].id == id {
      return i
    }
  }
  -1
}

#cfg(platform="windows")
async fn lbs_run_exit_zero() -> Int {
  let r = @process.run("cmd.exe", ["/c", "exit", "0"], no_console_window=true)
  r.exit_code.to_int()
}

#cfg(not(platform="windows"))
async fn lbs_run_exit_zero() -> Int {
  let r = @process.run("/bin/sh", ["-c", "exit 0"])
  r.exit_code.to_int()
}

async fn lbs_run_cases(root_raw : String, base_url : String, st : LbsServerState, c : LbsChecker) -> Unit {
  let root = root_raw.replace_all(old="\\", new="/")
  let dl_dir = lbs_join(root, "dl")

  // ---- 1. 生产初始模型与纯辅助 ----
  let im0 = initial_model()
  lbs_check(
    c,
    im0.installed.length() == 0 && im0.starred.length() == 0 && im0.dls.length() == 0 &&
      im0.auto_extract_zip && im0.prefer_windows && im0.persist_queue && !im0.lib_loaded &&
      im0.lib_inflight == 0 && !g_lib_persist_enabled.val && !g_dl_persist_enabled.val &&
      cs_demo_inst_seed().length() == 7 && cs_demo_star_seed().length() > 0,
    "lib-initial-model-clean-no-demo-seeds",
    "inst=" + im0.installed.length().to_string() + " star=" + im0.starred.length().to_string() + " latch=" + g_lib_persist_enabled.val.to_string(),
  )
  let seg_ok = lib_safe_seg("a/b\\c:d*e?") == "a_b_c_d_e_" && lib_safe_seg("..") == "build" && lib_safe_seg("") == "build" && lib_safe_seg("v1.2.3") == "v1.2.3"
  lbs_check(c, seg_ok, "lib-safe-seg-sanitizes-illegal-chars", "seg_ok=" + seg_ok.to_string())

  // ---- 2. library_state JSON roundtrip / 兼容 / 容错 ----
  let inst1 = lib_make_inst("中文游戏-slug", "v1.0-测试", "v1.2", 512, 3.5, "昨天", "C:\\测试目录\\a\"b/c", exe_path="C:/dir/Game.exe", archive_path="C:/pkg.zip", sha256="ab12cd34", source_repo="owner/repo", asset_name="构建-win64.zip")
  let inst2 = lib_make_inst("second-game", "v0.9", "v0.9", 100, 12.25, "3 天前", "/tmp/g2", exe_path="/tmp/g2/run", archive_path="/tmp/g2/a.tar.gz", sha256="", source_repo="o/r2", asset_name="a.tar.gz")
  let stars = ["slug-a", "中文-slug"]
  let j_text = lib_state_to_json(stars, [inst1, inst2])
  let (p_ok, p_stars, p_inst) = lib_parse_saved_state(j_text)
  lbs_check(c, p_ok && p_stars == stars && p_inst == [inst1, inst2], "lib-json-roundtrip-all-12-fields-escapes", "ok=" + p_ok.to_string() + " inst_eq=" + (p_inst == [inst1, inst2]).to_string())

  let old_json = "{\"v\":1,\"starred\":[\"a\"],\"installed\":[{\"slug\":\"old1\",\"version\":\"v1\",\"latest\":\"v1\",\"size_mb\":10,\"hours\":1.5,\"last_played\":\"今天\",\"dir\":\"/tmp/old\"}]}"
  let (o_ok, o_st, o_in) = lib_parse_saved_state(old_json)
  let old_compat_ok = o_ok && o_st == ["a"] && o_in.length() == 1 && o_in[0].version == "v1" &&
    o_in[0].exe_path == "" && o_in[0].archive_path == "" && o_in[0].sha256 == "" && o_in[0].source_repo == "" && o_in[0].asset_name == ""
  lbs_check(c, old_compat_ok, "lib-json-old-7-field-backward-compat", "compat=" + old_compat_ok.to_string())

  let bad_a = lib_parse_saved_state("{broken").0
  let bad_b = lib_parse_saved_state("[]").0
  let bad_c = lib_parse_saved_state("{\"v\":2}").0
  let bad_d = lib_parse_saved_state("{\"v\":1,\"starred\":[123]}").0
  let (skip_ok, _, skip_inst) = lib_parse_saved_state("{\"v\":1,\"installed\":[{\"slug\":\"bad\",\"size_mb\":\"notnum\"},{\"slug\":\"ok\",\"version\":\"v1\"}]}")
  lbs_check(c, !(bad_a || bad_b || bad_c || bad_d) && skip_ok && skip_inst.length() == 1 && skip_inst[0].slug == "ok", "lib-json-corrupt-reject-and-bad-item-skip", "skip_n=" + skip_inst.length().to_string())

  // ---- 3. 临时目录显式路径原子写盘 + 读回 ----
  let cfg_dir = lbs_join(root, "cfg_atomic")
  let mut atomic_ok = false
  let mut atomic_detail = ""
  try {
    lib_save_library_to_dir(cfg_dir, j_text, 42)
    let target = lib_library_file_path(cfg_dir)
    let tmp_gone = !(lbs_exists(target + ".42.tmp"))
    let rr = lib_read_library_file(target)
    atomic_ok = (lbs_exists(target)) && tmp_gone && rr.found && rr.starred == stars && rr.installed == [inst1, inst2]
    atomic_detail = "exists=" + (lbs_exists(target)).to_string() + " tmp_gone=" + tmp_gone.to_string() + " found=" + rr.found.to_string()
  } catch {
    e if @async.is_being_cancelled() => raise e
    e => atomic_detail = "ex " + e.to_string()
  }
  lbs_check(c, atomic_ok, "lib-temp-atomic-save-and-load-roundtrip", atomic_detail)
  let missing_res = lib_read_library_file(lbs_join(cfg_dir, "missing_file.json"))
  lbs_check(c, !missing_res.found && missing_res.installed.is_empty() && missing_res.starred.is_empty(), "lib-missing-file-read-found-false", "found=" + missing_res.found.to_string())

  // ---- 准备 ZIP 与原始字节载荷 ----
  let data_bytes = lbs_payload(20480, 77)
  let fake_exe_bytes = lbs_payload(12288, 88)
  let zip_good = lbs_build_zip([
    ("unins000.exe", fake_exe_bytes),
    ("MorrowindSetup.exe", fake_exe_bytes),
    ("Updater.exe", fake_exe_bytes),
    ("Morrowind.exe", fake_exe_bytes),
    ("sub/data.bin", data_bytes),
    ("sub/deep/DeepOnly.exe", fake_exe_bytes),
    ("tools/Tools.exe", fake_exe_bytes),
  ])
  let h_zip_good = lbs_sha_hex(zip_good)
  st.payloads["/build-alpha.zip"] = zip_good

  let bad_zip_bytes = lbs_payload(16384, 99)
  st.payloads["/broken-pkg.zip"] = bad_zip_bytes

  let zip_noext = lbs_build_zip([("NoExt.exe", fake_exe_bytes), ("res/a.bin", data_bytes)])
  st.payloads["/noext.zip"] = zip_noext

  let exe_direct_bytes = lbs_payload(24576, 111)
  st.payloads["/portable-tool.exe"] = exe_direct_bytes
  let bin_direct_bytes = lbs_payload(8192, 122)
  st.payloads["/plain-data.bin"] = bin_direct_bytes

  // ---- 挂载真实 TEA Session（create_state + update/app_subscriptions + root_view） ----
  let im = { ..initial_model(), route: "downloads", dl_dir, config_loaded: true, auto_extract_zip: true }
  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0 }
  let app = @ui.App::new(fn() -> @ui.Val[@html.Html] {
    let (v, emit) = @ui.create_state(im, update=update, subscriptions=app_subscriptions)
    lbs_val_ref.val = Some(v)
    v.view(fn(m : Model) -> @html.Html {
      @html.div(
        style=sty().relative().width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0)),
        [
          root_view(m, emit),
          @html.div(
            id="lbs-dispatch",
            style=sty().absolute().left(0.0).top(0.0).width(6.0).height(6.0).z_index(500).bg(ca(0x0d1017, 1.0)),
            attrs=@html.Attrs::build().stop_propagation().on_click(fn(_ev) {
              match lbs_msg_box.val {
                Some(msg) => {
                  lbs_msg_box.val = None
                  emit(msg)
                }
                None => @cmd.none
              }
            }),
            [@html.nothing],
          ),
        ],
      )
    })
  })
  let s = app.mount_headless(width=1440, height=900, theme=theme)
  g_active_session.val = Some(s)
  s.tick(60)

  // ---- 4. 回环下载真实 ZIP -> 自动解压落库 + 主程序定位 ----
  let slug_a = "morrowind"
  let tag_a = "v3.0.0"
  let zip_a_name = "Morrowind-v3.0.0-win64.zip"
  let a_url = base_url + "/build-alpha.zip"
  let a_asset : GhAsset = { name: zip_a_name, size: zip_good.length().to_int64(), url: a_url, sha256: h_zip_good, hash_origin: "github-digest", platform_label: "Windows", kind_label: "ZIP" }
  let enq_a = lbs_ui_enqueue(s, slug_a, a_asset, tag_a)
  let a_done = lbs_poll_dl_post_done(s, enq_a, a_url)
  let m_a_done = lbs_cur_model()
  let row_a = lbs_find_url_task(m_a_done, a_url)
  let a_state_ok = enq_a is Some(_) && a_done && row_a is Some(r) && r.state == "done" && r.post_kind == "done" && m_a_done.lib_inflight == 0 && g_lib_inbox.length() == 0
  lbs_check(c, a_state_ok, "lib-zip-download-and-post-done-balanced", "done=" + a_done.to_string() + " inflight=" + m_a_done.lib_inflight.to_string())

  let target_a = lib_post_target_dir(dl_dir, slug_a, tag_a)
  let zip_a_final = lbs_join(dl_dir, zip_a_name)
  let row_a_sha = match row_a {
    Some(r) => r.sha256_actual
    None => ""
  }
  let mut inst_a_fields_ok = false
  match find_inst(m_a_done.installed, slug_a) {
    Some(it) =>
      inst_a_fields_ok = it.dir == target_a && it.dir != dl_dir && it.exe_path == target_a + "/Morrowind.exe" &&
        it.archive_path == zip_a_final && it.sha256 == h_zip_good && it.sha256 == row_a_sha &&
        it.source_repo == rel_repo_for_pid(slug_a, "") && it.asset_name == zip_a_name && it.version == tag_a && it.latest == tag_a
    None => inst_a_fields_ok = false
  }
  lbs_check(c, inst_a_fields_ok, "lib-zip-inst-dir-exe-archive-sha-source", "ok=" + inst_a_fields_ok.to_string())

  let ext_exe_ok = lbs_exists(target_a + "/Morrowind.exe")
  let ext_sub_ok = match lbs_read_bytes_opt(target_a + "/sub/data.bin") {
    Some(b) => lbs_bytes_equal(b, data_bytes)
    None => false
  }
  let deep_extracted_but_not_chosen = lbs_exists(target_a + "/sub/deep/DeepOnly.exe") && (match find_inst(m_a_done.installed, slug_a) {
    Some(it) => it.exe_path != target_a + "/sub/deep/DeepOnly.exe" && it.exe_path != target_a + "/tools/Tools.exe"
    None => false
  })
  lbs_check(c, ext_exe_ok && ext_sub_ok && deep_extracted_but_not_chosen, "lib-zip-extracted-files-and-exe-depth-exclusion", "exe=" + ext_exe_ok.to_string() + " data=" + ext_sub_ok.to_string() + " deep=" + deep_extracted_but_not_chosen.to_string())

  let side_txt : String? = try {
    Some(@fs.read_text(zip_a_final + ".sha256"))
  } catch {
    _ => None
  }
  let sidecar_ok = match side_txt {
    Some(t) => t.contains(h_zip_good)
    None => false
  }
  let toast_ok = s.has_text("SHA-256 校验通过并解压到库")
  lbs_check(c, sidecar_ok && toast_ok, "lib-zip-sidecar-and-honest-toast-ui", "sidecar=" + sidecar_ok.to_string() + " toast=" + toast_ok.to_string())

  // ---- 5. 坏 ZIP 解压失败 -> 本地覆盖有效 zip -> 重试解压（零重新下载） ----
  let slug_bad = "bloodborne"
  let tag_bad = "v9.9.9"
  let bad_name = "BrokenRecomp-win64.zip"
  let bad_url = base_url + "/broken-pkg.zip"
  let bad_asset : GhAsset = { name: bad_name, size: bad_zip_bytes.length().to_int64(), url: bad_url, sha256: lbs_sha_hex(bad_zip_bytes), hash_origin: "github-digest", platform_label: "Windows", kind_label: "ZIP" }
  let enq_bad = lbs_ui_enqueue(s, slug_bad, bad_asset, tag_bad)
  let mut row_bad_id = ""
  if enq_bad is Some(rb) {
    row_bad_id = rb.id
  }
  let bad_post_failed = lbs_poll(s, 250, fn() {
    match lbs_find_id_task(lbs_cur_model(), row_bad_id) {
      Some(r) => r.post_kind == "failed"
      None => false
    }
  })
  let m_bad = lbs_cur_model()
  let bad_row_now = lbs_find_id_task(m_bad, row_bad_id)
  let bad_not_installed = find_inst(m_bad.installed, slug_bad) is None
  let bad_err_ok = match bad_row_now {
    Some(r) => r.state == "done" && r.post_kind == "failed" && r.post_err != ""
    None => false
  }
  lbs_check(c, enq_bad is Some(_) && bad_post_failed && bad_not_installed && bad_err_ok, "lib-badzip-failed-post-and-not-installed", "failed=" + bad_post_failed.to_string() + " not_inst=" + bad_not_installed.to_string())

  let bad_target_dir = lib_post_target_dir(dl_dir, slug_bad, tag_bad)
  let bad_leftover_n = lbs_dir_entry_count(bad_target_dir)
  lbs_check(c, bad_leftover_n == 0, "lib-badzip-no-half-extracted-files-left", "left_entries=" + bad_leftover_n.to_string())

  s.tick(20)
  let done_list_b = done_dls(m_bad.dls)
  let bad_done_idx = match bad_row_now {
    Some(r) => lbs_index_in_dls(done_list_b, r.id)
    None => -1
  }
  let retry_btn_id = "retry-extract-" + bad_done_idx.to_string()
  let err_text_visible = match bad_row_now {
    Some(r) => s.has_text(r.post_err)
    None => false
  }
  lbs_check(c, bad_done_idx >= 0 && s.bounds(retry_btn_id) is Some(_) && s.has_text("重试解压") && err_text_visible, "lib-badzip-ui-shows-post-err-and-retry-btn", "btn=" + (s.bounds(retry_btn_id) is Some(_)).to_string() + " err_txt=" + err_text_visible.to_string())

  let retry_exe_bytes = lbs_payload(10240, 133)
  let zip_retry = lbs_build_zip([("bloodborne.exe", retry_exe_bytes), ("assets/c.bin", data_bytes)])
  try {
    @fs.write_binary(lbs_join(dl_dir, bad_name), zip_retry[:])
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => ()
  }
  let hits_before_retry = st.counts.get("/broken-pkg.zip").unwrap_or(0)
  if s.bounds(retry_btn_id) is Some(_) {
    let _ = s.click_id(retry_btn_id)
    s.tick(5)
  }
  if (lbs_find_id_task(lbs_cur_model(), row_bad_id) is Some(r)) && r.post_kind == "failed" {
    lbs_dispatch(s, Msg::DlOp(row_bad_id, "retry_extract"))
  }
  let retry_extracted_ok = lbs_poll(s, 300, fn() {
    let m = lbs_cur_model()
    match lbs_find_id_task(m, row_bad_id) {
      Some(r) => r.post_kind == "done" && m.lib_inflight == 0 && (find_inst(m.installed, slug_bad) is Some(_))
      None => false
    }
  })
  let hits_after_retry = st.counts.get("/broken-pkg.zip").unwrap_or(0)
  lbs_check(c, retry_extracted_ok && hits_after_retry == hits_before_retry, "lib-retry-extract-succeeds-without-redownload", "ok=" + retry_extracted_ok.to_string() + " hits_before=" + hits_before_retry.to_string() + " after=" + hits_after_retry.to_string())

  let extracted_retry_ok = match find_inst(lbs_cur_model().installed, slug_bad) {
    Some(it) => it.exe_path == bad_target_dir + "/bloodborne.exe" && (match lbs_read_bytes_opt(bad_target_dir + "/bloodborne.exe") {
      Some(b) => lbs_bytes_equal(b, retry_exe_bytes)
      None => false
    }) && it.archive_path == lbs_join(dl_dir, bad_name)
    None => false
  }
  lbs_check(c, retry_extracted_ok && extracted_retry_ok, "lib-retry-extract-installed-exe-and-files-correct", "ok=" + extracted_retry_ok.to_string())

  // ---- 6. auto_extract_zip = false 分支 ----
  lbs_dispatch(s, Msg::ToggleAutoExtract)
  let toggled_off = !lbs_cur_model().auto_extract_zip
  lbs_check(c, toggled_off, "lib-toggle-auto-extract-off-model", "off=" + toggled_off.to_string())
  let slug_noext = "mario-kart-64"
  let tag_noext = "v5.5"
  let noext_url = base_url + "/noext.zip"
  let noext_asset : GhAsset = { name: "NoExtGame-win64.zip", size: zip_noext.length().to_int64(), url: noext_url, sha256: lbs_sha_hex(zip_noext), hash_origin: "github-digest", platform_label: "Windows", kind_label: "ZIP" }
  let _ = lbs_ui_enqueue(s, slug_noext, noext_asset, tag_noext)
  let noext_done = lbs_poll(s, 200, fn() {
    match lbs_find_url_task(lbs_cur_model(), noext_url) {
      Some(r) => r.state == "done" && r.post_kind == "done"
      None => false
    }
  })
  let noext_target = lib_post_target_dir(dl_dir, slug_noext, tag_noext)
  let noext_left_n = lbs_dir_entry_count(noext_target)
  let noext_rec_ok = match find_inst(lbs_cur_model().installed, slug_noext) {
    Some(it) => it.archive_path == lbs_join(dl_dir, "NoExtGame-win64.zip") && it.exe_path == "" && it.dir == dl_dir && it.version == tag_noext
    None => false
  }
  lbs_check(c, noext_done && noext_left_n == 0 && noext_rec_ok, "lib-auto-extract-false-keeps-zip-direct-record", "done=" + noext_done.to_string() + " n=" + noext_left_n.to_string() + " rec=" + noext_rec_ok.to_string())
  lbs_dispatch(s, Msg::ToggleAutoExtract)
  let restored_extract_on = lbs_cur_model().auto_extract_zip
  lbs_check(c, restored_extract_on, "lib-toggle-auto-extract-restored-on", "on=" + restored_extract_on.to_string())

  // ---- 7. 非 zip .exe / .bin 直存分支 ----
  let ex_url = base_url + "/portable-tool.exe"
  let ex_asset : GhAsset = { name: "PortTool.exe", size: exe_direct_bytes.length().to_int64(), url: ex_url, sha256: lbs_sha_hex(exe_direct_bytes), hash_origin: "github-digest", platform_label: "Windows", kind_label: "EXE" }
  let _ = lbs_ui_enqueue(s, "tears-of-the-kingdom", ex_asset, "v1.0")
  let ex_done = lbs_poll(s, 200, fn() {
    match find_inst(lbs_cur_model().installed, "tears-of-the-kingdom") {
      Some(_) => true
      None => false
    }
  })
  let ex_rec_ok = match find_inst(lbs_cur_model().installed, "tears-of-the-kingdom") {
    Some(it) => it.exe_path == it.archive_path && it.exe_path == lbs_join(dl_dir, "PortTool.exe") && (lbs_exists(it.exe_path)) && it.dir == dl_dir
    None => false
  }
  lbs_check(c, ex_done && ex_rec_ok, "lib-direct-exe-record-sets-exe-path", "done=" + ex_done.to_string() + " rec=" + ex_rec_ok.to_string())

  let bin_url = base_url + "/plain-data.bin"
  let bin_asset : GhAsset = { name: "DataPack.bin", size: bin_direct_bytes.length().to_int64(), url: bin_url, sha256: lbs_sha_hex(bin_direct_bytes), hash_origin: "github-digest", platform_label: "Windows", kind_label: "文件" }
  let _ = lbs_ui_enqueue(s, "diablo", bin_asset, "v1.0")
  let bin_done = lbs_poll(s, 200, fn() { find_inst(lbs_cur_model().installed, "diablo") is Some(_) })
  let bin_rec_ok = match find_inst(lbs_cur_model().installed, "diablo") {
    Some(it) => it.exe_path == "" && it.archive_path == lbs_join(dl_dir, "DataPack.bin")
    None => false
  }
  let toast_t1 = lib_post_toast_text("X", false, "abc", "abc")
  let toast_t2 = lib_post_toast_text("X", false, "", "abc")
  let honest_txt_ok = toast_t1.contains("通过 SHA-256 校验") && !toast_t1.contains("官方未提供哈希") && toast_t2.contains("官方未提供哈希") && !toast_t2.contains("通过 SHA-256 校验")
  lbs_check(c, bin_done && bin_rec_ok && honest_txt_ok, "lib-direct-bin-no-exe-and-honest-hash-toast-text", "rec=" + bin_rec_ok.to_string() + " txt=" + honest_txt_ok.to_string())

  // ---- 8. 真实 VerifyFiles（通过 / 篡改失败 / 文件丢失 / 缺信息） ----
  lbs_dispatch(s, Msg::OpenDetail(slug_a))
  s.tick(80)
  let dverify_present = s.bounds("d-verify") is Some(_)
  if dverify_present {
    let _ = s.click_id("d-verify")
    s.tick(5)
  }
  if lbs_cur_model().lib_inflight == 0 && lbs_cur_model().verify_text == "" {
    lbs_dispatch(s, Msg::VerifyFiles(slug_a))
  }
  let v_pass_ok = lbs_poll(s, 200, fn() { lbs_cur_model().lib_inflight == 0 && lbs_cur_model().verify_text.contains("SHA-256 校验通过") })
  s.tick(10)
  lbs_check(c, dverify_present && v_pass_ok && s.has_text("SHA-256 校验通过") && !lbs_cur_model().verify_text.contains("失败"), "lib-verify-files-real-pass-and-ui-text", "pass=" + v_pass_ok.to_string() + " ui=" + s.has_text("SHA-256 校验通过").to_string())

  let mor_zip_path = lbs_join(dl_dir, zip_a_name)
  try {
    @fs.write_binary(mor_zip_path, b"X", append=true)
  } catch {
    _ => ()
  }
  lbs_dispatch(s, Msg::VerifyFiles(slug_a))
  let v_mm_ok = lbs_poll(s, 200, fn() { lbs_cur_model().lib_inflight == 0 && lbs_cur_model().verify_text.contains("不符") })
  s.tick(10)
  lbs_check(c, v_mm_ok && lbs_cur_model().verify_text.contains("失败") && s.has_text("校验失败"), "lib-verify-files-tamper-mismatch-ui", "mm=" + v_mm_ok.to_string() + " vt=" + lbs_cur_model().verify_text)

  try {
    @fs.remove(mor_zip_path)
  } catch {
    _ => ()
  }
  lbs_dispatch(s, Msg::VerifyFiles(slug_a))
  let v_miss_ok = lbs_poll(s, 200, fn() { lbs_cur_model().lib_inflight == 0 && lbs_cur_model().verify_text.contains("找不到") })
  s.tick(10)
  lbs_check(c, v_miss_ok && lbs_cur_model().verify_text.contains("无法校验") && !lbs_cur_model().verify_text.contains("校验通过"), "lib-verify-files-missing-archive-honest", "vt=" + lbs_cur_model().verify_text)

  let inst_no_hash = lib_make_inst(slug_a, "v1", "v1", 10, 0.0, "", dl_dir, archive_path="", sha256="")
  let m_nh : Model = { ..initial_model(), installed: [inst_no_hash], lib_inflight: 0 }
  let (m_nh_after, _) = lib_handle_verify(m_nh, slug_a, true)
  let (m_nh2, _) = lib_handle_verify({ ..m_nh, installed: [lib_make_inst(slug_a, "v1", "v1", 10, 0.0, "", dl_dir, archive_path=lbs_join(root, "nonexistent_archive.bin"), sha256="abcd")] }, slug_a, false)
  let (m_nh3, _) = lib_handle_verify(m_nh, "no-such-game-slug", true)
  let nh_ok = m_nh_after.verify_text.contains("无法核对") && m_nh_after.toast.contains("无法核对") && m_nh_after.lib_inflight == 0 &&
    m_nh2.lib_inflight == 0 && !m_nh2.toast.contains("校验通过") && m_nh3.toast.contains("未找到该游戏的安装记录") && m_nh3.lib_inflight == 0
  lbs_check(c, nh_ok, "lib-verify-files-no-hash-headless-and-unknown-branches", "ok=" + nh_ok.to_string())

  // ---- 9. PlayAction 纯决策 / 安全约束 / 结果 reducer / 无害进程冒烟 ----
  let inst_e = lib_make_inst("s1", "v1", "v1", 10, 0.0, "3 天前", "/d", exe_path="/d/Game.exe")
  let inst_d_only = lib_make_inst("s2", "v1", "v1", 10, 0.0, "3 天前", "/d2", exe_path="")
  let inst_empty = lib_make_inst("s3", "v1", "v1", 10, 0.0, "3 天前", "", exe_path="")
  let p0 = lib_play_plan(None)
  let p1 = lib_play_plan(Some(inst_e))
  let p2 = lib_play_plan(Some(inst_d_only))
  let p3 = lib_play_plan(Some(inst_empty))
  lbs_check(c, p0.0 == "unavailable" && p1.0 == "launch_exe" && p1.1 == "/d/Game.exe" && p2.0 == "open_dir" && p2.1 == "/d2" && p3.0 == "unavailable", "lib-play-plan-four-branches", "kinds=" + p0.0 + "," + p1.0 + "," + p2.0 + "," + p3.0)

  let m_pm : Model = { ..initial_model(), installed: [inst_e, inst_empty], lib_inflight: 0 }
  let (m_pm1, _) = lib_handle_play(m_pm, "s1", false)
  let (m_pm2, _) = lib_handle_play(m_pm, "s3", true)
  let play_safe_ok = m_pm1.lib_inflight == 0 && m_pm1.toast.contains("预览模式未执行") && !m_pm1.toast.contains("已启动") &&
    m_pm2.lib_inflight == 0 && m_pm2.toast.contains("未绑定本地安装目录") &&
    (find_inst(m_pm1.installed, "s1") is Some(it) && it.last_played == "3 天前")
  lbs_check(c, play_safe_ok, "lib-play-headless-safe-no-process-and-dir-empty-hint", "safe=" + play_safe_ok.to_string())

  let m_li : Model = { ..m_pm, lib_inflight: 1 }
  let m_li_ok = lib_reduce_event(m_li, LibPlayDone("s1", "launch_exe", true))
  let m_li_bad = lib_reduce_event(m_li, LibPlayDone("s1", "launch_exe", false))
  lbs_check(
    c,
    m_li_ok.lib_inflight == 0 && m_li_bad.lib_inflight == 0 &&
      (find_inst(m_li_ok.installed, "s1") is Some(it) && it.last_played == "刚刚" && m_li_ok.toast.contains("已启动")) &&
      (find_inst(m_li_bad.installed, "s1") is Some(it) && it.last_played == "3 天前" && m_li_bad.toast.contains("启动失败")),
    "lib-play-done-reducer-updates-last-played-only-on-success",
    "ok",
  )
  let exit_rc = lbs_run_exit_zero()
  lbs_check(c, exit_rc == 0, "lib-process-runner-cmd-exit-zero-smoke", "rc=" + exit_rc.to_string())

  // ---- 10. 卸载只移除记录不删磁盘文件 ----
  let un_inst = find_inst(lbs_cur_model().installed, slug_bad)
  let mut disk_before = false
  if un_inst is Some(ui) {
    disk_before = (lbs_exists(ui.archive_path)) && (lbs_exists(ui.exe_path))
  }
  let m_un_before : Model = { ..lbs_cur_model(), installed: (match un_inst {
    Some(u) => [u]
    None => []
  }), modal: "uninstall", modal_slug: slug_bad }
  let (m_un_after, _) = confirm_uninstall_result(m_un_before)
  let disk_still_there = if un_inst is Some(ui) { (lbs_exists(ui.archive_path)) && (lbs_exists(ui.exe_path)) && (lbs_exists(bad_target_dir + "/assets/c.bin")) } else { false }
  lbs_check(c, un_inst is Some(_) && disk_before && find_inst(m_un_after.installed, slug_bad) is None && m_un_after.toast.contains("本地文件已保留") && disk_still_there, "lib-uninstall-removes-record-keeps-disk-files", "before=" + disk_before.to_string() + " after_disk=" + disk_still_there.to_string())

  // ---- 11. 持久化门闩与 lib_inflight 配对 ----
  let m_latch0 : Model = { ..initial_model(), lib_save_seq: 0 }
  let (m_latch1, _) = lib_wrap_all(m_latch0, { ..m_latch0, starred: ["x"] }, @cmd.none)
  lbs_check(c, !g_lib_persist_enabled.val && m_latch1.starred == ["x"] && m_latch1.lib_save_seq == 0, "lib-persist-latch-blocks-save-before-load", "seq=" + m_latch1.lib_save_seq.to_string())

  let m_clamp = lib_reduce_event({ ..m_latch0, lib_inflight: 0 }, LibVerifyDone("x", "ok", ""))
  let idle_pump = lib_pump(initial_model())
  lbs_check(c, m_clamp.lib_inflight == 0 && idle_pump.0.lib_inflight == 0 && idle_pump.0.dls.is_empty(), "lib-inflight-nonnegative-and-idle-pump-balance", "inf=" + m_clamp.lib_inflight.to_string())

  let m_pre : Model = { ..initial_model(), starred: ["pre-star"], installed: [inst2] }
  let m_loaded_f = lib_apply_loaded_cfg(m_pre, { found: true, starred: ["loaded-star"], installed: [inst1] })
  let m_loaded_nf = lib_apply_loaded_cfg(m_pre, { found: false, starred: [], installed: [] })
  lbs_check(c, m_loaded_f.lib_loaded && str_arr_has(m_loaded_f.starred, "pre-star") && str_arr_has(m_loaded_f.starred, "loaded-star") &&
    find_inst(m_loaded_f.installed, inst1.slug) is Some(_) && find_inst(m_loaded_f.installed, inst2.slug) is Some(_) &&
    m_loaded_nf.lib_loaded && m_loaded_nf.installed == m_pre.installed && m_loaded_nf.starred == m_pre.starred, "lib-apply-loaded-cfg-merge-semantics", "ok")

  // ---- 12. 3 个真实设置开关 / prefer_windows / persist_queue / 假文案清理 DOM ----
  let te : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })
  let t_a1 = update(initial_model(), Msg::ToggleAutoExtract, te).0
  let t_a2 = update(t_a1, Msg::ToggleAutoExtract, te).0
  let t_p1 = update(initial_model(), Msg::TogglePreferWindows, te).0
  let t_p2 = update(t_p1, Msg::TogglePreferWindows, te).0
  let t_q1 = update(initial_model(), Msg::TogglePersistQueue, te).0
  let t_q2 = update(t_q1, Msg::TogglePersistQueue, te).0
  lbs_check(c, !t_a1.auto_extract_zip && t_a2.auto_extract_zip && !t_p1.prefer_windows && t_p2.prefer_windows &&
    !t_q1.persist_queue && t_q2.persist_queue && t_q1.dl_save_seq == initial_model().dl_save_seq + 1, "lib-three-setting-toggle-msgs-flip-model", "toggles_ok")

  let lin_a : GhAsset = { name: "game-linux.zip", size: 10L, url: "https://github.com/o/r/releases/download/v1/game-linux.zip", sha256: "", hash_origin: "", platform_label: "Linux", kind_label: "ZIP" }
  let mac_a : GhAsset = { name: "game-mac.zip", size: 10L, url: "https://github.com/o/r/releases/download/v1/game-mac.zip", sha256: "", hash_origin: "", platform_label: "macOS", kind_label: "ZIP" }
  let win_a : GhAsset = { name: "game-win.zip", size: 10L, url: "https://github.com/o/r/releases/download/v1/game-win.zip", sha256: "", hash_origin: "", platform_label: "Windows", kind_label: "ZIP" }
  let rel_order : GhRelease = { tag_name: "v1", name: "v1", html_url: "https://github.com/o/r/releases/tag/v1", published_at: "2026-12-27", prerelease: false, assets: [lin_a, mac_a, win_a], checksum_assets: [] }
  let s_false = rel_sorted_assets(rel_order, prefer_windows=false)
  let s_true = rel_sorted_assets(rel_order, prefer_windows=true)
  let sel_false = rel_apply_loaded_selection({ ..initial_model(), prefer_windows: false }, [rel_order])
  let sel_true = rel_apply_loaded_selection({ ..initial_model(), prefer_windows: true }, [rel_order])
  let order_ok = s_false.length() == 3 && s_false[0].name == "game-linux.zip" && s_false[2].name == "game-win.zip" &&
    s_true[0].name == "game-win.zip" && s_true[1].name == "game-linux.zip" && s_true[2].name == "game-mac.zip" &&
    sel_false.rel_sel_asset_url == lin_a.url && sel_true.rel_sel_asset_url == win_a.url
  lbs_check(c, order_ok, "lib-prefer-windows-sort-and-default-selection", "order_ok=" + order_ok.to_string())

  let q_tasks = [dlb_new_task("qt", "s", "q.zip", "v1", url="https://github.com/o/r/releases/download/v1/q.zip", size_bytes=1024L, state="paused")]
  let qj_false = dlb_queue_to_json(0, dl_dir, q_tasks, persist_queue=false)
  let (qp_ok_f, _, _, qp_tasks_f) = dlb_parse_saved_queue(qj_false)
  let (qp_ok_t, _, _, qp_tasks_t) = dlb_parse_saved_queue(dlb_queue_to_json(0, dl_dir, q_tasks, persist_queue=true))
  lbs_check(c, qp_ok_f && qp_tasks_f.length() == 0 && qj_false.contains("\"persist_queue\":false") && qp_ok_t && qp_tasks_t.length() == 1, "lib-persist-queue-false-writes-and-restores-empty", "f=" + qp_tasks_f.length().to_string() + " t=" + qp_tasks_t.length().to_string())

  lbs_dispatch(s, Msg::Nav("settings"))
  s.tick(80)
  let fake_free_ok = s.has_text("自动解压 ZIP 构建") && s.has_text("优先推荐 Windows 构建") && s.has_text("记住未完成下载队列") &&
    !s.has_text("安装后创建桌面快捷方式") && !s.has_text("最小化到托盘") && !s.has_text("manifest.json") &&
    !s.has_text("自动检查数据库更新") && !s.has_text("数据库已是最新") && !s.has_text("dbVersion") && s.has_text("schema v2") &&
    s.bounds("sw-auto-extract") is Some(_) && s.bounds("sw-prefer-windows") is Some(_) && s.bounds("sw-persist-queue") is Some(_)
  lbs_check(c, fake_free_ok, "lib-settings-dom-real-switches-and-no-fake-copy", "dom_ok=" + fake_free_ok.to_string())

  // ---- 14. 协议（switchrecomp://）白名单 / 确认弹窗 / 键盘闭环 / 单实例端口解析 TEA 测试 ----
  let p_repo = "peiikai/LASRecomp"
  let p_asset_url = "https://github.com/peiikai/LASRecomp/releases/download/v1.0.0/LASRecomp-win64.zip"
  let p_sha = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
  let te_p : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })

  let p_slug = cs_game_slug_for_repo(p_repo)
  lbs_check(c, cs_is_known_repo(p_repo) && cs_is_known_repo("Peiikai/lasrecomp") && !cs_is_known_repo("evil/notcatalogrepo999") &&
    cs_canonical_repo("peiikai/lasrecomp") == p_repo && p_slug != "" && find_game(p_slug) is Some(_), "proto-known-repo-index-and-canonical", "slug=" + p_slug)

  let dl_link1 = lbs_dl_link(p_asset_url, p_repo, "pkg-win.zip", p_sha)
  let m_p0 = initial_model()
  let (m_p_dl, _) = sp_apply_link(m_p0, dl_link1, te_p)
  let (m_p_nosha, _) = sp_apply_link(m_p0, lbs_dl_link(p_asset_url, p_repo, "", ""), te_p)
  lbs_check(
    c,
    m_p_dl.modal == "proto_install" && m_p_dl.proto_url == p_asset_url && m_p_dl.proto_name == "pkg-win.zip" &&
      m_p_dl.proto_sha == p_sha && m_p_dl.proto_repo == p_repo && m_p_dl.mfocus == 0 && m_p_dl.dls.length() == 0 &&
      m_p_nosha.modal == "proto_install" && m_p_nosha.proto_sha == "" && m_p_nosha.proto_name != "" && m_p_nosha.dls.length() == 0,
    "proto-download-opens-confirm-no-silent-task",
    "modal=" + m_p_dl.modal + " mfocus=" + m_p_dl.mfocus.to_string() + " dls=" + m_p_dl.dls.length().to_string(),
  )

  let evil_links = [
    "switchrecomp://download?url=" + sr_pct_encode_component("https://evil.com/a.zip") + "&repo=" + sr_pct_encode_component(p_repo),
    lbs_dl_link("http://github.com/peiikai/LASRecomp/releases/download/v1/a.zip", p_repo, "a.zip", ""),
    lbs_dl_link("https://github.com/peiikai/LASRecomp/releases/download/v1/%2e%2e/evil.zip", p_repo, "a.zip", ""),
    lbs_dl_link("https://github.com/evil/notcatalogrepo999/releases/download/v1/a.zip", "evil/notcatalogrepo999", "a.zip", ""),
    lbs_dl_link("https://github.com/HarbourMasters/Shipwright/releases/download/v1/a.zip", p_repo, "a.zip", ""),
  ]
  let mut rej_ok = true
  for el in evil_links {
    let (mr, _) = sp_apply_link(m_p0, el, te_p)
    if mr.modal == "proto_install" || mr.dls.length() != m_p0.dls.length() || !mr.toast.contains("已拒绝") {
      rej_ok = false
    }
  }
  lbs_check(c, rej_ok, "proto-rejects-evil-http-traversal-unknown-mismatch-repo", "rej_ok=" + rej_ok.to_string())

  lbs_check(c, modal_btn_id("proto_install", 0) == "pmcancel" && modal_btn_id("proto_install", 1) == "pmok" &&
    modal_btn_id("install", 0) == "mcancel" && modal_btn_id("install", 1) == "mok" &&
    modal_btn_id("uninstall", 0) == "mcancel2" && modal_btn_id("uninstall", 1) == "mok2", "proto-modal-btn-ids-preserve-existing", "ids_ok")

  let saved_att_p = g_dl_engine_group_attached.val
  g_dl_engine_group_attached.val = false
  let m_modal_cancel = update({ ..m_p_dl, mfocus: 0 }, Msg::ModalEnter, te_p).0
  let m_modal_confirm = update({ ..m_p_dl, mfocus: 1 }, Msg::ModalEnter, te_p).0
  let conf_fields_ok = m_modal_confirm.dls.length() == m_p_dl.dls.length() + 1 && lbs_task_fields_ok(lbs_last_task(m_modal_confirm.dls), p_asset_url, "pkg-win.zip", p_sha, p_repo)
  lbs_check(c, m_modal_cancel.modal == "" && m_modal_cancel.dls.length() == m_p_dl.dls.length() && m_modal_cancel.proto_url == "" &&
    m_modal_confirm.modal == "" && m_modal_confirm.proto_url == "" && m_modal_confirm.route == "downloads" &&
    (m_modal_confirm.dls.length() > 0 && m_modal_confirm.dls[m_modal_confirm.dls.length() - 1].state == "queued") && conf_fields_ok,
    "proto-modal-enter-cancel-safe-confirm-enqueues", "conf_fields=" + conf_fields_ok.to_string())

  let m_dl_dir_test = dl_dir + "/proto_sub_dl"
  let (m_sp_out, _) = sp_confirm_download({ ..m_p_dl, dl_dir: m_dl_dir_test }, te_p)
  let direct_ok = m_sp_out.modal == "" && m_sp_out.dls.length() == m_p_dl.dls.length() + 1 &&
    (match lbs_last_task(m_sp_out.dls) {
      Some(t) => t.dir == m_dl_dir_test && t.sha256_expected == p_sha && t.source_repo == p_repo && !t.simulated && t.state == "queued" && t.total_bytes == 0.0 && t.ver == "v1.0.0"
      None => false
    }) &&
    (match lbs_last_task(m_sp_out.dls) {
      Some(t) => t.url == p_asset_url && t.asset == "pkg-win.zip"
      None => false
    }) &&
    sp_tag_from_url("https://github.com/a/b/releases/download/v1.2%2Bf/tag.zip") == "v1.2+f"
  let (m_bad_confirm, _) = sp_confirm_download({ ..m_p_dl, proto_url: "https://evil.com/x.zip" }, te_p)
  let bad_conf_ok = m_bad_confirm.dls.length() == m_p_dl.dls.length() && m_bad_confirm.toast.contains("已拒绝非法下载地址")
  lbs_check(c, direct_ok && bad_conf_ok, "proto-confirm-url-fields-tag-decode-and-defensive-check", "direct=" + direct_ok.to_string() + " bad=" + bad_conf_ok.to_string())

  let (m_p_second, _) = sp_apply_link(m_p_dl, lbs_dl_link(p_asset_url, p_repo, "second-pkg.zip", p_sha), te_p)
  lbs_check(c, m_p_second.modal == "proto_install" && m_p_second.proto_name == "second-pkg.zip" && m_p_second.proto_url == p_asset_url &&
    m_p_second.mfocus == 0 && m_p_second.dls.length() == m_p_dl.dls.length(), "proto-rapid-second-link-replaces-pending-only", "name=" + m_p_second.proto_name)

  let m_closed1 = update(m_p_dl, Msg::CloseModal, te_p).0
  let m_closed2 = update(m_p_dl, Msg::EscapeKey, te_p).0
  lbs_check(c, m_closed1.modal == "" && m_closed1.proto_url == "" && m_closed1.proto_sha == "" && m_closed1.proto_name == "" &&
    m_closed1.proto_repo == "" && m_closed1.proto_slug == "" && m_closed1.dls.length() == m_p_dl.dls.length() &&
    m_closed2.modal == "" && m_closed2.proto_url == "", "proto-close-and-escapekey-clear-pending-fields", "cleared_ok")

  let (m_reg_done, _) = sp_reduce_inbox({ ..m_p0, proto_busy: true }, SpRegDone(true, "reg-ok-msg"), te_p)
  let (m_chk_busy, _) = sp_reduce_inbox({ ..m_p0, proto_busy: true, proto_registered: false }, SpRegChecked(true), te_p)
  let (m_chk_idle, _) = sp_reduce_inbox({ ..m_p0, proto_busy: false, toast_seq: 7 }, SpRegChecked(true), te_p)
  let (m_ipc_on, _) = sp_reduce_inbox(m_p0, SpIpcStarted(41234), te_p)
  let (m_ipc_note, _) = sp_reduce_inbox({ ..m_p0, proto_ipc_on: true }, SpIpcNote("ipc note"), te_p)
  lbs_check(c, m_reg_done.proto_registered && !m_reg_done.proto_busy && m_reg_done.proto_checked && m_reg_done.toast.contains("reg-ok-msg") &&
    m_chk_busy.proto_registered == false && m_chk_busy.proto_busy &&
    m_chk_idle.proto_registered && m_chk_idle.proto_checked && m_chk_idle.toast_seq == 7 &&
    m_ipc_on.proto_ipc_on && m_ipc_on.startup_sr_ready && !m_ipc_note.proto_ipc_on && m_ipc_note.startup_sr_ready,
    "proto-inbox-reg-and-ipc-reducers", "reg_reducer_ok")

  let startup_link = lbs_dl_link(p_asset_url, p_repo, "startup.zip", p_sha)
  let m_st0 : Model = { ..m_p0, startup_sr_links: [startup_link], startup_sr_ready: false, proto_ipc_on: false }
  g_sp_inbox.clear()
  let (m_st_hold, _) = sp_tick(m_st0, te_p)
  let (m_st_go, _) = sp_tick({ ..m_st0, startup_sr_ready: true }, te_p)
  lbs_check(c, m_st_hold.startup_sr_links.length() == 1 && m_st_hold.modal == "" &&
    m_st_go.startup_sr_links.is_empty() && m_st_go.modal == "proto_install" && m_st_go.dls.length() == 0,
    "proto-startup-links-ready-gate-opens-confirm-only", "hold=" + m_st_hold.startup_sr_links.length().to_string() + " go_modal=" + m_st_go.modal)

  let port_ok = sp_ipc_port_from("45678", "45679", 39271) == 45678 && sp_ipc_port_from("", "45679", 39271) == 45679 &&
    sp_ipc_port_from("", "", 39271) == 39271 && sp_ipc_port_from("80", "", 39271) == 39271 &&
    sp_ipc_port_from("abc", "", 39271) == 39271 && sp_ipc_port_from("", "99999", 39271) == 39271 && sp_ipc_port_from("65536", "", 39271) == 39271 &&
    sp_cli_ipc_port_arg(["exe", "--ipc-port", "45678"]) == "45678" && sp_cli_ipc_port_arg(["exe", "--ipc-port=45679"]) == "45679" &&
    sp_cli_ipc_port_arg(["exe", "--ipc-port"]) == ""
  lbs_check(c, port_ok, "proto-ipc-port-parse-priority-and-bounds", "port_ok=" + port_ok.to_string())

  let m_idle_eq = merge_engine_snapshot(initial_model(), [], 999999)
  g_sp_inbox.clear()
  let (m_sp_idle_eq, _) = sp_tick(initial_model(), te_p)
  let (m_open_pure, _) = sp_apply_link(m_p0, sr_build_open_link(p_repo), te_p)
  let (m_focus_toast, _) = sp_apply_link(m_p0, "switchrecomp://focus", te_p)
  let cli_links = sr_collect_cli_deeplinks(["exe", "--ipc-port", "45678", "--deeplink", dl_link1, startup_link, "--url", "switchrecomp://ignored"])
  lbs_check(c, m_idle_eq == initial_model() && m_sp_idle_eq == initial_model() &&
    m_open_pure.modal != "proto_install" && m_open_pure.dls.length() == 0 &&
    m_focus_toast.toast.contains("收到桌面端唤起信号") && m_focus_toast.dls.length() == 0 &&
    cli_links.length() == 2 && cli_links[0] == dl_link1 && cli_links[1] == startup_link,
    "proto-idle-eq-memo-focus-and-cli-collect", "idle_eq=" + (m_idle_eq == initial_model()).to_string())

  lbs_dispatch(s, Msg::CloseModal)
  lbs_dispatch(s, Msg::Nav("discover"))
  g_sp_inbox.clear()
  g_dl_engine_group_attached.val = saved_att_p
  let saved_eng_ui = g_dl_engine_group_attached.val
  g_dl_engine_group_attached.val = false
  let dls_before_esc = lbs_cur_model().dls.length()
  g_sp_inbox.push(SpLinkArrived(dl_link1))
  lbs_dispatch(s, Msg::DlTick)
  s.tick(60)
  let m_ui_open = lbs_cur_model()
  let card_ok = m_ui_open.modal == "proto_install" && m_ui_open.mfocus == 0 &&
    s.bounds("modal-card") is Some(_) && s.bounds("pmok") is Some(_) && s.bounds("pmcancel") is Some(_) &&
    s.has_text("网页唤起下载确认") && s.focused() == Some("pmcancel")
  let _ = s.key("", "Tab", 0)
  s.tick(60)
  let focus_tab_ok = s.focused() == Some("pmok")
  let _ = s.key("", "Escape", 0)
  s.tick(80)
  let m_after_esc = lbs_cur_model()
  lbs_check(c, card_ok && focus_tab_ok && m_after_esc.modal == "" && m_after_esc.proto_url == "" &&
    m_after_esc.dls.length() == dls_before_esc, "proto-session-modal-tab-and-escape-loop", "card=" + card_ok.to_string() + " tab=" + focus_tab_ok.to_string() + " focus_after=" + s.focused().unwrap_or("NONE"))

  let dls_n0 = lbs_cur_model().dls.length()
  g_sp_inbox.push(SpLinkArrived(dl_link1))
  lbs_dispatch(s, Msg::DlTick)
  s.tick(30)
  let click_pmc = s.click_id("pmcancel")
  s.tick(40)
  let after_pmc = lbs_cur_model()
  g_sp_inbox.push(SpLinkArrived(dl_link1))
  lbs_dispatch(s, Msg::DlTick)
  s.tick(30)
  let dls_n1 = lbs_cur_model().dls.length()
  let click_pmok = s.click_id("pmok")
  s.tick(40)
  let after_pmok = lbs_cur_model()
  g_dl_engine_group_attached.val = saved_eng_ui
  lbs_check(c, click_pmc && click_pmok && after_pmc.modal == "" && after_pmc.dls.length() == dls_n0 && after_pmc.proto_url == "" &&
    after_pmok.modal == "" && after_pmok.route == "downloads" && after_pmok.dls.length() == dls_n1 + 1 &&
    lbs_task_fields_ok(lbs_last_task(after_pmok.dls), p_asset_url, "pkg-win.zip", p_sha, p_repo),
    "proto-session-pmcancel-pmok-real-clicks", "pmc=" + click_pmc.to_string() + " pmok=" + click_pmok.to_string() + " dls_n0=" + dls_n0.to_string() + " after_pmok=" + after_pmok.dls.length().to_string())

  let canon_r = cs_canonical_repo(p_repo)
  let fix_asset : GhAsset = { name: "las-fixture.zip", size: 1024L, url: base_url + "/las-fixture.zip", sha256: p_sha, hash_origin: "github-digest", platform_label: "Windows", kind_label: "ZIP" }
  let fix_rel : GhRelease = { tag_name: "v9.9", name: "v9.9", html_url: "https://github.com/" + canon_r + "/releases/tag/v9.9", published_at: "2026-12-27", prerelease: false, assets: [fix_asset], checksum_assets: [] }
  gh_release_cache_put(g_rel_cache, canon_r, [fix_rel])
  let dls_n_open = lbs_cur_model().dls.length()
  g_sp_inbox.push(SpLinkArrived(sr_build_open_link(p_repo)))
  lbs_dispatch(s, Msg::DlTick)
  s.tick(40)
  let m_open_repo = lbs_cur_model()
  let open_repo_ok = m_open_repo.route == "detail" && m_open_repo.modal == "install" && m_open_repo.rel_repo.to_lower() == p_repo.to_lower() &&
    m_open_repo.dls.length() == dls_n_open
  lbs_dispatch(s, Msg::CloseModal)
  s.tick(20)
  lbs_check(c, open_repo_ok, "proto-open-repo-via-inbox-cache-hit", "route=" + m_open_repo.route + " modal=" + m_open_repo.modal + " rel_repo=" + m_open_repo.rel_repo)

  let saved_grp_ui = g_tea_task_group.val
  g_tea_task_group.val = None
  lbs_dispatch(s, Msg::Nav("settings"))
  s.tick(60)
  let reg_btn_present = s.bounds("btn-toggle-proto") is Some(_) && s.has_text("网页端唤起协议")
  let reg_before_click = lbs_cur_model().proto_registered
  let clicked_tog = s.click_id("btn-toggle-proto")
  s.tick(80)
  let m_after_tog = lbs_cur_model()
  let preview_toast_ok = s.has_text("预览模式不修改系统协议注册")
  g_tea_task_group.val = saved_grp_ui
  lbs_check(c, reg_btn_present && clicked_tog && m_after_tog.proto_registered == reg_before_click && !m_after_tog.proto_busy && preview_toast_ok,
    "proto-settings-toggle-headless-btn-safe", "btn=" + reg_btn_present.to_string() + " click=" + clicked_tog.to_string() + " toast=" + preview_toast_ok.to_string())

  g_sp_inbox.clear()

  g_dl_engine_group_attached.val = false
  dlc_engine_shutdown(g_app_dl_engine)
  @async.sleep(200)
  g_tea_task_group.val = None
  g_active_session.val = None
  lbs_msg_box.val = None
  s.free()
  lbs_val_ref.val = None
  @kit.text_sync()
  @ui.reset_runtime()
}

async fn lbs_poll_dl_post_done(s : @ui.Session, enq : DlTask?, url : String) -> Bool {
  if enq is None {
    return false
  }
  let mut ok = false
  for _i = 0; _i < 300; _i = _i + 1 {
    let m = lbs_cur_model()
    match lbs_find_url_task(m, url) {
      Some(r) =>
        if r.state == "done" && r.post_kind == "done" && m.lib_inflight == 0 {
          ok = true
          break
        }
      None => ()
    }
    s.tick(50)
    @async.sleep(30)
  }
  s.tick(2)
  ok
}

fn lbs_dl_link(url : String, repo : String, name : String, sha : String) -> String {
  let mut s = "switchrecomp://download?url=" + sr_pct_encode_component(url) + "&repo=" + sr_pct_encode_component(repo)
  if name != "" {
    s = s + "&name=" + sr_pct_encode_component(name)
  }
  if sha != "" {
    s = s + "&sha256=" + sha
  }
  s
}

fn lbs_last_task(arr : Array[DlTask]) -> DlTask? {
  if arr.is_empty() {
    None
  } else {
    Some(arr[arr.length() - 1])
  }
}

fn lbs_task_fields_ok(t : DlTask?, url : String, asset : String, sha : String, repo : String) -> Bool {
  match t {
    Some(d) => d.url == url && d.asset == asset && d.sha256_expected == sha && d.source_repo == repo && d.state == "queued"
    None => false
  }
}

pub async fn run_lib_self_test() -> (Int, Int, Array[String]) {
  let c : LbsChecker = { passed: 0, failed: 0, logs: [] }
  let mut work_root = ""
  try {
    @async.with_timeout(90000, () => {
      work_root = @fs.tmpdir(prefix="sr_lib_st")
      @async.with_task_group(async fn(group : @async.TaskGroup) -> Unit {
        let server = @socket.TcpServer(@socket.Addr::parse("127.0.0.1:0"))
        group.add_defer(() => server.close())
        let base_url = "http://127.0.0.1:" + lbs_port_of(server.local_addr().to_string()).to_string()
        lbs_info(c, "lib-test loopback server " + base_url + " root=" + work_root)
        let st : LbsServerState = { payloads: Map([]), counts: Map([]) }
        group.spawn_bg(() => lbs_accept_loop(server, st, group), no_wait=true, allow_failure=true)
        g_tea_task_group.val = Some(group)
        dlc_engine_attach(g_app_dl_engine, group)
        g_dl_engine_group_attached.val = true
        g_dl_persist_enabled.val = false
        g_lib_persist_enabled.val = false
        g_lib_loading_expected.val = false
        lbs_run_cases(work_root, base_url, st, c)
      })
    })
  } catch {
    _ if @async.is_being_cancelled() => {
      c.failed += 1
      c.logs.push("FAIL lib-outer-timeout-or-cancel | 90s budget or cancellation")
    }
    err => {
      c.failed += 1
      c.logs.push("FAIL lib-outer-exception | " + err.to_string())
    }
  }

  g_dl_engine_group_attached.val = false
  g_dl_persist_enabled.val = false
  g_lib_persist_enabled.val = false
  g_lib_loading_expected.val = false
  g_tea_task_group.val = None
  g_active_session.val = None
  lbs_msg_box.val = None
  lbs_val_ref.val = None
  dlc_engine_detach(g_app_dl_engine)
  let inboxes_clean = g_lib_inbox.is_empty() && g_lib_cfg_inbox.is_empty() && g_dlb_cfg_inbox.is_empty() && g_sp_inbox.is_empty()
  g_sp_inbox.clear()
  g_lib_inbox.clear()
  g_lib_cfg_inbox.clear()
  g_dlb_cfg_inbox.clear()
  g_rel_inbox.clear()
  @ui.reset_runtime()
  @kit.text_sync()

  if work_root != "" {
    @async.protect_from_cancel(() => {
      @fs.remove(work_root, recursive=true, allow_missing=true) catch {
        _ => ()
      }
    })
  }
  let root_exists_now : Bool = try { @fs.exists(work_root) } catch { _ => false }
  let root_gone = work_root != "" && !root_exists_now
  lbs_check(c, root_gone && inboxes_clean && !g_lib_persist_enabled.val && !g_dl_persist_enabled.val &&
    (g_tea_task_group.val is None) && (g_active_session.val is None) && @ui.active_subscriptions() == 0,
    "lib-cleanup-root-inboxes-latches-subs-restored",
    "gone=" + root_gone.to_string() + " inboxes_clean=" + inboxes_clean.to_string() + " subs=" + @ui.active_subscriptions().to_string())

  (c.passed, c.failed, c.logs)
}
