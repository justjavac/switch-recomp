// `--tea-dl-test`：DlcEngine + 真实 TEA（update/subscriptions/root_view）离线回环集成自测。
// IOCP 红线遵守：
// - 监听 socket 只在 group.add_defer 关闭（所有子协程终止后由 group 执行 defer）；
// - 连接 socket 只由处理该连接的协程 defer conn.close() 关闭；
// - 所有等待轮询有次数上限，整体再包一层 120s @async.with_timeout；
// - 所有下载目录与持久化测试文件均在系统临时目录 work_root 下，绝不写用户真实配置目录。

let tds_msg_box : Ref[Msg?] = Ref(None)

let tds_val_ref : Ref[@ui.Val[Model]?] = Ref(None)

priv struct TdsReqLog {
  path : String
  range : String
  mut status : Int
}

priv struct TdsServerState {
  requests : Array[TdsReqLog]
  payloads : Map[String, Bytes]
  trickle_ms : Map[String, Int]
  fast_paths : Map[String, Bool]
  no_range_paths : Map[String, Bool]
  mut flaky_serves : Int
}

priv struct TdsChecker {
  mut passed : Int
  mut failed : Int
  logs : Array[String]
}

fn tds_check(c : TdsChecker, ok : Bool, name : String, detail : String) -> Unit {
  if ok {
    c.passed += 1
    c.logs.push("PASS " + name)
  } else {
    c.failed += 1
    c.logs.push("FAIL " + name + " | " + detail)
  }
}

fn tds_info(c : TdsChecker, msg : String) -> Unit {
  c.logs.push("INFO " + msg)
}

fn tds_hex(bs : Bytes) -> String {
  let digits = "0123456789abcdef".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let b = bs[i].to_int()
    sb.write_char(digits[(b >> 4) & 15])
    sb.write_char(digits[b & 15])
  }
  sb.to_string()
}

fn tds_sha256_hex(b : Bytes) -> String {
  tds_hex(@sha256.sum256(b[:]))
}

fn tds_make_payload(size : Int, seed : Int) -> Bytes {
  Bytes::makei(size, i => {
    let v = (i * 37 + seed * 23 + (i >> 5) + (i % 17) * 11) % 251
    v.to_byte()
  })
}

fn tds_bytes_equal(a : Bytes, b : Bytes) -> Bool {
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

fn tds_join(dir : String, name : String) -> String {
  let norm = dir.replace_all(old="\\", new="/")
  if norm.has_suffix("/") {
    norm + name
  } else {
    norm + "/" + name
  }
}

async fn tds_file_size_or_neg(path : String) -> Int64 {
  try {
    @fs.file_size(path)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => -1L
  }
}

async fn tds_file_exists(path : String) -> Bool {
  try {
    @fs.exists(path)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => false
  }
}

async fn tds_read_bytes_opt(path : String) -> Bytes? {
  try {
    Some(@fs.read_binary(path))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
}

async fn tds_read_text_opt(path : String) -> String? {
  try {
    Some(@fs.read_text(path))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
}

fn tds_chars_str(arr : Array[Char], start : Int, end : Int) -> String {
  let sb = StringBuilder()
  let hi = if end > arr.length() { arr.length() } else { end }
  for i in start..<hi {
    sb.write_char(arr[i])
  }
  sb.to_string()
}

fn tds_index_char(arr : Array[Char], ch : Char) -> Int {
  for i in 0..<arr.length() {
    if arr[i] == ch {
      return i
    }
  }
  -1
}

async fn tds_read_head(conn : @socket.Tcp) -> String? {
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
    } else if buf.length() > 65536 {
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

fn tds_parse_req_line(head : String) -> (String, String, String) {
  let lines : Array[String] = []
  for l in head.split("\r\n") {
    lines.push(l.to_owned())
  }
  let mut target = "/"
  if lines.length() > 0 {
    let lc = lines[0].to_array()
    let s1 = tds_index_char(lc, ' ')
    if s1 >= 0 {
      let rest = tds_chars_str(lc, s1 + 1, lc.length()).to_array()
      let s2 = tds_index_char(rest, ' ')
      target = tds_chars_str(rest, 0, if s2 >= 0 { s2 } else { rest.length() })
    }
  }
  let tc = target.to_array()
  let qi = tds_index_char(tc, '?')
  let path = if qi >= 0 { tds_chars_str(tc, 0, qi) } else { target }
  let mut range = ""
  let mut if_range = ""
  for i in 1..<lines.length() {
    let lc = lines[i].to_array()
    let colon = tds_index_char(lc, ':')
    if colon <= 0 {
      continue
    }
    let name = tds_chars_str(lc, 0, colon).to_lower()
    let val = tds_chars_str(lc, colon + 1, lc.length()).trim().to_owned()
    if name == "range" {
      range = val
    } else if name == "if-range" {
      if_range = val
    }
  }
  (path, range, if_range)
}

fn tds_parse_range_start(range : String) -> Int64 {
  if !range.has_prefix("bytes=") || !range.has_suffix("-") {
    return -1L
  }
  let chars = range.to_array()
  if chars.length() <= 7 {
    return -1L
  }
  let mut v = 0L
  let mut n = 0
  for i in 6..<(chars.length() - 1) {
    let code = chars[i].to_int()
    if code < 48 || code > 57 {
      return -1L
    }
    v = v * 10L + (code - 48).to_int64()
    n += 1
  }
  if n == 0 { -1L } else { v }
}

async fn tds_handle_conn(conn : @socket.Tcp, st : TdsServerState) -> Unit {
  defer conn.close()
  try {
    match tds_read_head(conn) {
      None => ()
      Some(head) => {
        let (path, range, if_range) = tds_parse_req_line(head)
        let log : TdsReqLog = { path, range, status: 0 }
        st.requests.push(log)
        let mut status = 200
        let mut body : Bytes = b""
        let extra : Array[(String, String)] = [("ETag", "\"tds-v1\"")]
        if path == "/flaky.bin" {
          let pa = st.payloads.get("flaky_a").unwrap_or(b"")
          let pb = st.payloads.get("flaky_b").unwrap_or(b"")
          if range == "" {
            st.flaky_serves += 1
            body = if st.flaky_serves == 1 { pa } else { pb }
          } else {
            body = pa
          }
        } else {
          match st.payloads.get(path) {
            None => {
              status = 404
              body = b""
            }
            Some(p) => {
              let total = p.length().to_int64()
              let start = tds_parse_range_start(range)
              let cfg_no_range = match st.no_range_paths.get(path) {
                Some(v) => v
                None => false
              }
              let no_range = cfg_no_range || (if_range != "" && if_range != "\"tds-v1\"")
              if range != "" && start >= 0L && start >= total {
                status = 416
                extra.push(("Content-Range", "bytes */" + total.to_string()))
                body = b""
              } else if range != "" && start >= 0L && !no_range {
                status = 206
                body = p[start.to_int():].to_owned()
                extra.push(("Content-Range", "bytes " + start.to_string() + "-" + (total - 1L).to_string() + "/" + total.to_string()))
              } else {
                status = 200
                body = p
              }
            }
          }
        }
        log.status = status
        let reason = if status == 206 { "Partial Content" } else if status == 416 { "Range Not Satisfiable" } else if status == 404 { "Not Found" } else { "OK" }
        let sb = StringBuilder()
        sb.write_string("HTTP/1.1 " + status.to_string() + " " + reason + "\r\nContent-Length: " + body.length().to_string() + "\r\nConnection: close\r\n")
        for kv in extra {
          sb.write_string(kv.0 + ": " + kv.1 + "\r\n")
        }
        sb.write_string("\r\n")
        conn.write(@utf8.encode(sb.to_string())[:])
        let total_b = body.length()
        let trickle = if st.fast_paths.get(path) == Some(true) { 0 } else { st.trickle_ms.get(path).unwrap_or(0) }
        if total_b > 0 {
          if trickle > 0 {
            let step = 32768
            let mut pos = 0
            while pos < total_b {
              let end = if pos + step < total_b { pos + step } else { total_b }
              conn.write(body[pos:end])
              pos = end
              if pos < total_b {
                @async.sleep(trickle)
              }
            }
          } else {
            conn.write(body[:])
          }
        }
      }
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => ()
  }
}

async fn tds_accept_loop(server : @socket.TcpServer, st : TdsServerState, group : @async.TaskGroup) -> Unit {
  for ;; {
    let conn = server.accept()
    group.spawn_bg(
      () => tds_handle_conn(conn, st),
      no_wait=true,
      allow_failure=true,
    )
  }
}

fn tds_port_from_addr(s : String) -> Int {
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

fn tds_cur_model() -> Model {
  match tds_val_ref.val {
    Some(v) => v.evaluate()
    None => initial_model()
  }
}

fn tds_dispatch(s : @ui.Session, msg : Msg) -> Unit {
  tds_msg_box.val = Some(msg)
  let clicked = s.click_id("tds-dispatch")
  if !clicked {
    tds_msg_box.val = None
  }
  s.tick(2)
}

async fn tds_poll_until(s : @ui.Session, max_iter : Int, pred : () -> Bool) -> Bool {
  for _i = 0; _i < max_iter; _i = _i + 1 {
    if pred() {
      return true
    }
    s.tick(50)
    @async.sleep(40)
  }
  s.tick(50)
  pred()
}

fn tds_find_url_task(m : Model, url : String) -> DlTask? {
  for d in m.dls {
    if d.url == url {
      return Some(d)
    }
  }
  None
}

fn tds_make_asset(name : String, size : Int64, url : String, sha : String) -> GhAsset {
  { name, size, url, sha256: sha, hash_origin: if sha == "" { "" } else { "github-digest" }, platform_label: "Windows", kind_label: "ZIP" }
}

fn tds_make_release(tag : String, asset : GhAsset) -> GhRelease {
  {
    tag_name: tag,
    name: tag,
    html_url: "https://github.com/tds-local/fixture/releases/tag/" + tag,
    published_at: "2026-12-26",
    prerelease: false,
    assets: [asset],
    checksum_assets: [],
  }
}

fn tds_ui_enqueue(s : @ui.Session, slug : String, asset : GhAsset, tag : String) -> DlTask? {
  let rel = tds_make_release(tag, asset)
  let pid = match pick_rec(slug) {
    Some(p) => p.id
    None => ""
  }
  let repo = rel_repo_for_pid(slug, pid)
  // 预置本地内存缓存：OpenInstall 走缓存命中，绝不请求 api.github.com，也不触发校验文件外网拉取。
  gh_release_cache_put(g_rel_cache, repo, [rel])
  tds_dispatch(s, Msg::OpenInstall(slug, pid))
  let m_after_open = tds_cur_model()
  if m_after_open.modal != "install" || m_after_open.rel_sel_asset_url != asset.url {
    return None
  }
  tds_dispatch(s, Msg::ConfirmDownload)
  s.tick(5)
  tds_find_url_task(tds_cur_model(), asset.url)
}

fn tds_count_state_in(m : Model, urls : Array[String], states : Array[String]) -> Int {
  // 只统计已下发到引擎（slot >= 0）且处于给定状态的行；纯排队未分配 slot 的不计入引擎活跃并发。
  let mut n = 0
  for d in m.dls {
    if d.slot >= 0 && str_arr_has(urls, d.url) && str_arr_has(states, d.state) {
      n += 1
    }
  }
  n
}

async fn tds_inner_suite(work_root : String, base_url : String, st : TdsServerState, c : TdsChecker) -> Unit {
  let dl_dir = tds_join(work_root, "dl")
  let norm_dl_dir = dl_dir.replace_all(old="\\", new="/")
  let norm_work = work_root.replace_all(old="\\", new="/")

  let p_alpha = tds_make_payload(1572864, 11)
  let h_alpha = tds_sha256_hex(p_alpha)
  let p_c1 = tds_make_payload(2097152, 21)
  let p_c2 = tds_make_payload(2097152, 22)
  let p_c3 = tds_make_payload(2097152, 23)
  let p_pause = tds_make_payload(3145728, 31)
  let h_pause = tds_sha256_hex(p_pause)
  let p_cancel = tds_make_payload(2097152, 41)
  let p_flaky_a = tds_make_payload(524288, 51)
  let p_flaky_b = tds_make_payload(524288, 52)
  let h_flaky_a = tds_sha256_hex(p_flaky_a)
  let h_flaky_b = tds_sha256_hex(p_flaky_b)
  let p_noran = tds_make_payload(2097152, 61)
  let h_noran = tds_sha256_hex(p_noran)
  let p_nosha = tds_make_payload(262144, 71)
  let h_nosha = tds_sha256_hex(p_nosha)

  st.payloads["/alpha.bin"] = p_alpha
  st.payloads["/c1.bin"] = p_c1
  st.payloads["/c2.bin"] = p_c2
  st.payloads["/c3.bin"] = p_c3
  st.payloads["/pause.bin"] = p_pause
  st.payloads["/cancel.bin"] = p_cancel
  st.payloads["flaky_a"] = p_flaky_a
  st.payloads["flaky_b"] = p_flaky_b
  st.payloads["/noran.bin"] = p_noran
  st.payloads["/nosha.bin"] = p_nosha
  st.trickle_ms["/pause.bin"] = 40
  st.trickle_ms["/cancel.bin"] = 40
  st.trickle_ms["/noran.bin"] = 40

  let im_base : Model = {
    ..initial_model(),
    route: "downloads",
    dl_dir: norm_dl_dir,
    config_loaded: true,
    // 本套件载荷为原始测试字节流（非 ZIP 包），走非解压直接入库分支；ZIP 自动解压落库由 --lib-test 全链路验证。
    auto_extract_zip: false,
    modal: "install",
    modal_slug: "ocarina-of-time",
    modal_pid: "",
    rel_repo: "tds-local/alpha-recomp",
    rel_req_id: 5,
  }
  let a_asset = tds_make_asset("AlphaRecomp-v2.0.0-win64.zip", p_alpha.length().to_int64(), base_url + "/alpha.bin", h_alpha)
  let a_rel = tds_make_release("v2.0.0-alpha", a_asset)
  let im = rel_reduce_event(im_base, RelFetchDone("tds-local/alpha-recomp", 5, true, [a_rel], ""))

  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0 }
  let app = @ui.App::new(fn() -> @ui.Val[@html.Html] {
    let (v, emit) = @ui.create_state(im, update=update, subscriptions=app_subscriptions)
    tds_val_ref.val = Some(v)
    v.view(fn(m : Model) -> @html.Html {
      @html.div(
        style=sty().relative().width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0)),
        [
          root_view(m, emit),
          @html.div(
            id="tds-dispatch",
            style=sty().absolute().left(0.0).top(0.0).width(6.0).height(6.0).z_index(500).bg(ca(0x0d1017, 1.0)),
            attrs=@html.Attrs::build().stop_propagation().on_click(fn(_ev) {
              match tds_msg_box.val {
                Some(msg) => {
                  tds_msg_box.val = None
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
  s.tick(80)

  // ---- Phase A：通过真实 mok 点击入队 alpha 并完整下载 + SHA-256 核对 ----
  let mok_before = s.bounds("mok") is Some(_)
  let clicked_mok = s.click_id("mok")
  s.tick(30)
  let m_after_a0 = tds_cur_model()
  let a_url = a_asset.url
  let row_a0 = tds_find_url_task(m_after_a0, a_url)
  let mut enq_a_ok = false
  if row_a0 is Some(ra) {
    enq_a_ok = mok_before && clicked_mok && m_after_a0.dls.length() == 1 && m_after_a0.modal == "" &&
      ra.asset == a_asset.name && ra.ver == "v2.0.0-alpha" && ra.sha256_expected == h_alpha &&
      ra.dir == norm_dl_dir && ra.total_bytes == p_alpha.length().to_double() && ra.prov.contains("tds-local/alpha-recomp")
  }
  tds_check(c, enq_a_ok, "tea-a-modal-confirm-created-real-task", "mok=" + mok_before.to_string() + " click=" + clicked_mok.to_string() + " dls_n=" + m_after_a0.dls.length().to_string() + " info=" + (if row_a0 is Some(r) { r.asset + " " + r.prov } else { "NONE" }))

  let slot_bound_now = match row_a0 {
    Some(ra) => ra.slot >= 0 && !ra.start_pending
    None => false
  }
  let got_slot = tds_poll_until(s, 60, fn() {
    match tds_find_url_task(tds_cur_model(), a_url) {
      Some(r) => r.slot >= 0 && !r.start_pending
      None => false
    }
  })
  tds_check(c, slot_bound_now || got_slot, "tea-a-slot-bound-to-engine", "now=" + slot_bound_now.to_string() + " polled=" + got_slot.to_string())

  let mut prev_bytes = 0.0
  let mut mono_ok = true
  let mut speed_nonneg = true
  let mut saw_progress = false
  let mut reached_a_done = false
  for _i = 0; _i < 300; _i = _i + 1 {
    let m_now = tds_cur_model()
    match tds_find_url_task(m_now, a_url) {
      Some(r) => {
        if r.done_bytes < prev_bytes {
          mono_ok = false
        }
        if r.done_bytes > prev_bytes {
          saw_progress = true
        }
        prev_bytes = r.done_bytes
        if r.speed < 0.0 {
          speed_nonneg = false
        }
        if r.state == "done" {
          reached_a_done = true
        }
      }
      None => ()
    }
    if reached_a_done {
      break
    }
    s.tick(50)
    @async.sleep(30)
  }
  let row_a_done = tds_find_url_task(tds_cur_model(), a_url)
  tds_check(c, reached_a_done && mono_ok && speed_nonneg && saw_progress, "tea-a-progress-monotonic-and-done", "done=" + reached_a_done.to_string() + " mono=" + mono_ok.to_string() + " prev_bytes=" + prev_bytes.to_string())

  let mut bytes_ok = false
  let mut sha_ok = false
  let mut slot_nonneg_done = false
  let mut a_done_bytes = 0.0
  if row_a_done is Some(rd) {
    a_done_bytes = rd.total_bytes
    bytes_ok = rd.total_bytes == p_alpha.length().to_double() && rd.done_bytes == p_alpha.length().to_double()
    sha_ok = rd.sha256_actual == h_alpha
    slot_nonneg_done = rd.slot >= 0
  }
  tds_check(c, bytes_ok && slot_nonneg_done, "tea-a-exact-total-and-done-bytes", "total=" + a_done_bytes.to_string() + " expect=" + p_alpha.length().to_string())
  tds_check(c, sha_ok, "tea-a-sha256-actual-matches-official", "actual_ok=" + sha_ok.to_string())

  let a_final = tds_join(norm_dl_dir, a_asset.name)
  let a_disk_ok = match tds_read_bytes_opt(a_final) {
    Some(b) => tds_bytes_equal(b, p_alpha)
    None => false
  }
  tds_check(c, a_disk_ok, "tea-a-final-disk-bytes-match-source", "final_exists=" + tds_file_exists(a_final).to_string())
  tds_check(c, !(tds_file_exists(a_final + ".part")), "tea-a-part-file-cleaned", "part_still_exists")

  let sidecar_txt = tds_read_text_opt(a_final + ".sha256")
  let mut sidecar_ok = false
  if sidecar_txt is Some(stxt) {
    sidecar_ok = stxt.contains(h_alpha)
  }
  tds_check(c, sidecar_ok, "tea-a-sha256-sidecar-written", "sidecar_ok=" + sidecar_ok.to_string())

  let s_now = tds_cur_model()
  let hash_ui_ok = s_now.route == "downloads" && s.has_text("SHA-256 校验通过") && tds_done_hash_label_in_model(s_now, a_url) == "SHA-256 校验通过"
  tds_check(c, hash_ui_ok, "tea-a-ui-shows-sha256-verified", "route=" + s_now.route + " has_text=" + s.has_text("SHA-256 校验通过").to_string())

  let inst_a_ok = match find_inst(s_now.installed, "ocarina-of-time") {
    Some(it) => it.version == "v2.0.0-alpha" && it.latest == "v2.0.0-alpha" && it.dir == norm_dl_dir &&
      it.archive_path != "" && it.source_repo == "tds-local/alpha-recomp" && s_now.installed.length() == 1 &&
      (row_a_done is Some(rd) && rd.post_kind == "done")
    None => false
  }
  tds_check(c, inst_a_ok, "tea-a-installed-upserted-after-postprocess", "inst_len=" + s_now.installed.length().to_string() + " post_ok=" + inst_a_ok.to_string())

  // ---- Phase B：并发上限 2 与全局限速联动 ----
  tds_dispatch(s, Msg::SetLimitKbps(1024))
  let lim_model_ok = tds_cur_model().limit_kbps == 1024
  tds_check(c, lim_model_ok, "tea-b-set-limit-kbps-message-model", "lim=" + tds_cur_model().limit_kbps.to_string())

  let c1_asset = tds_make_asset("ConcOne-win64.zip", p_c1.length().to_int64(), base_url + "/c1.bin", tds_sha256_hex(p_c1))
  let c2_asset = tds_make_asset("ConcTwo-win64.zip", p_c2.length().to_int64(), base_url + "/c2.bin", tds_sha256_hex(p_c2))
  let c3_asset = tds_make_asset("ConcThree-win64.zip", p_c3.length().to_int64(), base_url + "/c3.bin", tds_sha256_hex(p_c3))
  let _ = tds_ui_enqueue(s, "breath-of-the-wild", c1_asset, "v1.1-c1")
  let _ = tds_ui_enqueue(s, "super-mario-odyssey", c2_asset, "v1.1-c2")
  let t3_opt = tds_ui_enqueue(s, "mario-kart-64", c3_asset, "v1.1-c3")
  let conc_urls = [c1_asset.url, c2_asset.url, c3_asset.url]
  let active_states = ["queued", "connecting", "downloading", "verifying"]
  let t3_immediate_queued = match t3_opt {
    Some(t3) => t3.slot < 0 && t3.state == "queued" && !t3.start_pending
    None => false
  }
  let mut max_model_active = 0
  let mut max_engine_active = 0
  let mut saw_three_queued_wait = t3_immediate_queued
  for _k = 0; _k < 20; _k = _k + 1 {
    s.tick(20)
    let m_cur = tds_cur_model()
    let mn = tds_count_state_in(m_cur, conc_urls, active_states)
    if mn > max_model_active {
      max_model_active = mn
    }
    let snap = dlc_engine_snapshot(g_app_dl_engine)
    let mut en = 0
    for info in snap {
      if str_arr_has(conc_urls, info.url) && str_arr_has(active_states, info.state) {
        en += 1
      }
    }
    if en > max_engine_active {
      max_engine_active = en
    }
    match tds_find_url_task(m_cur, c3_asset.url) {
      Some(t3r) if t3r.slot < 0 && t3r.state == "queued" => saw_three_queued_wait = true
      _ => ()
    }
    @async.sleep(20)
  }
  tds_check(c, max_model_active <= 2 && max_engine_active <= 2 && (max_model_active == 2 || max_engine_active == 2), "tea-b-concurrency-max-two-active", "max_model=" + max_model_active.to_string() + " max_engine=" + max_engine_active.to_string())
  tds_check(c, t3_immediate_queued && saw_three_queued_wait, "tea-b-third-queued-until-slot-free", "imm=" + t3_immediate_queued.to_string() + " saw_wait=" + saw_three_queued_wait.to_string())

  tds_dispatch(s, Msg::SetLimitKbps(0))
  let lim_restored = tds_cur_model().limit_kbps == 0
  let all3_done = tds_poll_until(s, 300, fn() { tds_count_state_in(tds_cur_model(), conc_urls, ["done"]) == 3 })
  let mut three_files_ok = true
  let triples : Array[(String, Bytes)] = [(c1_asset.name, p_c1), (c2_asset.name, p_c2), (c3_asset.name, p_c3)]
  for (fn_name, pbytes) in triples {
    match tds_read_bytes_opt(tds_join(norm_dl_dir, fn_name)) {
      Some(b) => if !tds_bytes_equal(b, pbytes) { three_files_ok = false }
      None => three_files_ok = false
    }
  }
  tds_check(c, lim_restored && all3_done && three_files_ok, "tea-b-all-three-complete-after-unlimit", "lim0=" + lim_restored.to_string() + " done3=" + all3_done.to_string() + " files=" + three_files_ok.to_string())

  // ---- Phase C：暂停冻结 + Range 非零偏移续传 ----
  let pause_asset = tds_make_asset("PauseBuild-win64.zip", p_pause.length().to_int64(), base_url + "/pause.bin", h_pause)
  let pause_enq = tds_ui_enqueue(s, "links-awakening", pause_asset, "v4.0.0")
  if pause_enq is None {
    tds_check(c, false, "tea-c-pause-enqueue", "pause task not enqueued")
  } else {
    let pause_prog = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), pause_asset.url) {
        Some(r) => r.done_bytes >= 131072.0 && r.state == "downloading"
        None => false
      }
    })
    tds_dispatch(s, Msg::DlOp(pause_enq.unwrap().id, "pause"))
    let paused_ok = tds_poll_until(s, 120, fn() {
      match tds_find_url_task(tds_cur_model(), pause_asset.url) {
        Some(r) => r.state == "paused"
        None => false
      }
    })
    @async.sleep(180)
    s.tick(50)
    let part_p = tds_join(norm_dl_dir, pause_asset.name) + ".part"
    let sz1 = tds_file_size_or_neg(part_p)
    s.tick(300)
    @async.sleep(260)
    s.tick(50)
    let sz2 = tds_file_size_or_neg(part_p)
    let part_exists = sz1 > 0L
    tds_check(c, pause_prog && paused_ok && part_exists, "tea-c-pause-state-and-part-exists", "prog=" + pause_prog.to_string() + " paused=" + paused_ok.to_string() + " sz=" + sz1.to_string())
    tds_check(c, sz1 > 0L && sz1 == sz2, "tea-c-part-bytes-frozen-while-paused", "sz1=" + sz1.to_string() + " sz2=" + sz2.to_string())

    st.fast_paths["/pause.bin"] = true
    let req_mark = st.requests.length()
    let paused_id = pause_enq.unwrap().id
    tds_dispatch(s, Msg::DlOp(paused_id, "resume"))
    let resumed_done = tds_poll_until(s, 300, fn() {
      match tds_find_url_task(tds_cur_model(), pause_asset.url) {
        Some(r) => r.state == "done"
        None => false
      }
    })
    let mut saw_range_206 = false
    let mut range_off_str = ""
    for i in req_mark..<st.requests.length() {
      let rl = st.requests[i]
      if rl.path == "/pause.bin" && rl.range != "" && tds_parse_range_start(rl.range) > 0L && rl.status == 206 {
        saw_range_206 = true
        range_off_str = rl.range
      }
    }
    tds_check(c, saw_range_206, "tea-c-resume-sent-nonzero-range-206", "range_seen=" + range_off_str)
    let p_final = tds_join(norm_dl_dir, pause_asset.name)
    let p_file_ok = match tds_read_bytes_opt(p_final) {
      Some(b) => tds_bytes_equal(b, p_pause)
      None => false
    }
    let row_p_done = tds_find_url_task(tds_cur_model(), pause_asset.url)
    let p_sha_ok = match row_p_done {
      Some(r) => r.sha256_actual == h_pause && r.state == "done" && r.total_bytes == p_pause.length().to_double()
      None => false
    }
    tds_check(c, resumed_done && p_file_ok && p_sha_ok, "tea-c-resume-file-exact-and-hash-match", "done=" + resumed_done.to_string() + " bytes_eq=" + p_file_ok.to_string() + " sha_ok=" + p_sha_ok.to_string())
  }

  // ---- Phase D：取消清理 .part 且模型到达 canceled ----
  let cancel_asset = tds_make_asset("CancelBuild-win64.zip", p_cancel.length().to_int64(), base_url + "/cancel.bin", tds_sha256_hex(p_cancel))
  let cancel_enq = tds_ui_enqueue(s, "rollercoaster-tycoon-2", cancel_asset, "v5.0.0")
  if cancel_enq is None {
    tds_check(c, false, "tea-d-cancel-enqueue", "cancel task not enqueued")
  } else {
    let cid = cancel_enq.unwrap().id
    let c_prog = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), cancel_asset.url) {
        Some(r) => r.done_bytes >= 65536.0
        None => false
      }
    })
    tds_dispatch(s, Msg::DlOp(cid, "cancel"))
    st.fast_paths["/cancel.bin"] = true
    let c_canceled = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), cancel_asset.url) {
        Some(r) => r.state == "canceled"
        None => false
      }
    })
    let c_final = tds_join(norm_dl_dir, cancel_asset.name)
    let c_part = c_final + ".part"
    let part_gone_now = !(tds_file_exists(c_part))
    tds_check(c, c_prog && c_canceled && part_gone_now, "tea-d-cancel-reaches-canceled-and-clears-part", "prog=" + c_prog.to_string() + " canceled=" + c_canceled.to_string() + " part_gone=" + part_gone_now.to_string())
    let final_absent = !(tds_file_exists(c_final))
    let c_row_now = tds_find_url_task(tds_cur_model(), cancel_asset.url)
    let flag_cleared = match c_row_now {
      Some(r) => !r.canceling && issue_dls(tds_cur_model().dls).length() >= 1
      None => false
    }
    tds_check(c, c_canceled && part_gone_now && final_absent && flag_cleared, "tea-d-cancel-no-final-file-and-flag-clear", "final_absent=" + final_absent.to_string() + " flag_clear=" + flag_cleared.to_string())
  }

  // ---- Phase E：SHA-256 不匹配失败 + retry 后服务器换正确内容成功 ----
  let flaky_asset = tds_make_asset("FlakyBuild-win64.zip", p_flaky_b.length().to_int64(), base_url + "/flaky.bin", h_flaky_b)
  let flaky_enq = tds_ui_enqueue(s, "bloodborne", flaky_asset, "v6.0.0-flaky")
  if flaky_enq is None {
    tds_check(c, false, "tea-e-flaky-enqueue", "flaky task not enqueued")
  } else {
    let fid = flaky_enq.unwrap().id
    let fail_reached = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), flaky_asset.url) {
        Some(r) => r.state == "failed" || r.state == "done"
        None => false
      }
    })
    let r_fail = tds_find_url_task(tds_cur_model(), flaky_asset.url)
    let mut err7_ok = false
    let mut sha_a_match = false
    if r_fail is Some(rf) {
      err7_ok = rf.state == "failed" && rf.err_code == 7
      sha_a_match = rf.sha256_actual == h_flaky_a
    }
    tds_check(c, fail_reached && err7_ok && sha_a_match, "tea-e-sha-mismatch-failed-err7-and-actual-hash", "err7=" + err7_ok.to_string() + " shaA=" + sha_a_match.to_string())

    let fl_final = tds_join(norm_dl_dir, flaky_asset.name)
    let fl_clean = !(tds_file_exists(fl_final)) && !(tds_file_exists(fl_final + ".part"))
    s.tick(50)
    let warn_ui = s.has_text("SHA-256 校验不匹配")
    tds_check(c, fl_clean && warn_ui, "tea-e-sha-mismatch-files-cleaned-and-ui-warns", "files_clean=" + fl_clean.to_string() + " warn_ui=" + warn_ui.to_string())

    tds_dispatch(s, Msg::DlOp(fid, "retry"))
    let retry_done = tds_poll_until(s, 300, fn() {
      match tds_find_url_task(tds_cur_model(), flaky_asset.url) {
        Some(r) => r.state == "done"
        None => false
      }
    })
    let r_retry = tds_find_url_task(tds_cur_model(), flaky_asset.url)
    let fl_bytes_ok = match tds_read_bytes_opt(fl_final) {
      Some(b) => tds_bytes_equal(b, p_flaky_b)
      None => false
    }
    let retry_meta_ok = match r_retry {
      Some(rr) => rr.err_code == 0 && rr.sha256_actual == h_flaky_b && rr.state == "done"
      None => false
    }
    tds_check(c, retry_done && fl_bytes_ok && retry_meta_ok && st.flaky_serves >= 2, "tea-e-retry-redownloads-and-succeeds", "done=" + retry_done.to_string() + " serves=" + st.flaky_serves.to_string() + " bytesB=" + fl_bytes_ok.to_string())

    let inst_f_ok = match find_inst(tds_cur_model().installed, "bloodborne") {
      Some(it) => it.version == "v6.0.0-flaky" && it.dir == norm_dl_dir
      None => false
    }
    tds_check(c, inst_f_ok, "tea-e-retry-lands-installed-new-slug", "inst_f=" + inst_f_ok.to_string())
  }

  // ---- Phase F：200 回退（收到非零 Range 但服务器忽略 Range 回 200，截断重写不错位） ----
  let noran_asset = tds_make_asset("NoRangeBuild-win64.zip", p_noran.length().to_int64(), base_url + "/noran.bin", h_noran)
  let noran_enq = tds_ui_enqueue(s, "tears-of-the-kingdom", noran_asset, "v7.0.0")
  if noran_enq is None {
    tds_check(c, false, "tea-f-noran-enqueue", "noran task not enqueued")
  } else {
    let nid = noran_enq.unwrap().id
    let n_prog = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), noran_asset.url) {
        Some(r) => r.done_bytes >= 131072.0
        None => false
      }
    })
    tds_dispatch(s, Msg::DlOp(nid, "pause"))
    let n_paused = tds_poll_until(s, 120, fn() {
      match tds_find_url_task(tds_cur_model(), noran_asset.url) {
        Some(r) => r.state == "paused"
        None => false
      }
    })
    @async.sleep(180)
    st.no_range_paths["/noran.bin"] = true
    st.fast_paths["/noran.bin"] = true
    let n_mark = st.requests.length()
    tds_dispatch(s, Msg::DlOp(nid, "resume"))
    let n_done = tds_poll_until(s, 300, fn() {
      match tds_find_url_task(tds_cur_model(), noran_asset.url) {
        Some(r) => r.state == "done"
        None => false
      }
    })
    let mut saw_range_200 = false
    for i in n_mark..<st.requests.length() {
      let rl = st.requests[i]
      if rl.path == "/noran.bin" && rl.range != "" && tds_parse_range_start(rl.range) > 0L && rl.status == 200 {
        saw_range_200 = true
      }
    }
    tds_check(c, n_prog && n_paused && saw_range_200, "tea-f-200-fallback-client-sent-range-server-200", "prog=" + n_prog.to_string() + " paused=" + n_paused.to_string() + " r200=" + saw_range_200.to_string())
    let n_final = tds_join(norm_dl_dir, noran_asset.name)
    let n_bytes_ok = match tds_read_bytes_opt(n_final) {
      Some(b) => tds_bytes_equal(b, p_noran)
      None => false
    }
    let n_row = tds_find_url_task(tds_cur_model(), noran_asset.url)
    let n_model_ok = match n_row {
      Some(r) => r.sha256_actual == h_noran && r.total_bytes == p_noran.length().to_double()
      None => false
    }
    let n_part_gone = !(tds_file_exists(n_final + ".part"))
    tds_check(c, n_done && n_bytes_ok && n_model_ok && n_part_gone, "tea-f-200-fallback-final-bytes-exact", "done=" + n_done.to_string() + " bytes=" + n_bytes_ok.to_string() + " model=" + n_model_ok.to_string())
  }

  // ---- Phase G：官方未提供哈希 -> sha256_actual 计算并展示“已计算”，不写 sidecar ----
  let nosha_asset = tds_make_asset("NoHashBuild-win64.zip", p_nosha.length().to_int64(), base_url + "/nosha.bin", "")
  let nosha_enq = tds_ui_enqueue(s, "morrowind", nosha_asset, "v8.0.0-nosha")
  if nosha_enq is None {
    tds_check(c, false, "tea-g-nosha-enqueue", "nosha task not enqueued")
  } else {
    let ns_done = tds_poll_until(s, 200, fn() {
      match tds_find_url_task(tds_cur_model(), nosha_asset.url) {
        Some(r) => r.state == "done"
        None => false
      }
    })
    let ns_final = tds_join(norm_dl_dir, nosha_asset.name)
    let ns_sidecar_absent = !(tds_file_exists(ns_final + ".sha256"))
    let ns_row = tds_find_url_task(tds_cur_model(), nosha_asset.url)
    let ns_meta = match ns_row {
      Some(r) => r.sha256_expected == "" && r.sha256_actual == h_nosha && dlb_done_hash_label(r) == "SHA-256 已计算"
      None => false
    }
    s.tick(50)
    let ns_ui = s.has_text("SHA-256 已计算")
    tds_check(c, ns_done && ns_meta && ns_sidecar_absent && ns_ui, "tea-g-no-hash-computes-sha-and-badge", "done=" + ns_done.to_string() + " meta=" + ns_meta.to_string() + " no_sidecar=" + ns_sidecar_absent.to_string() + " ui=" + ns_ui.to_string())
  }

  // ---- Phase H：纯 merge_engine_snapshot 单测（无网络、合成快照） ----
  let p_sha = "1111111111111111111111111111111111111111111111111111111111111111"
  let r1 = { ..dlb_new_task("p1", "pure-slug-a", "p1.bin", "v9", url="https://github.com/x/y/releases/download/v9/p1.bin", dir="C:/tmp_pure_dl", sha256=p_sha, size_bytes=10485760L, state="downloading"), slot: 77, done_bytes: 1048576.0 }
  let r2 = { ..dlb_new_task("p2", "pure-slug-b", "p2.bin", "v9", url="https://github.com/x/y/releases/download/v9/p2.bin", dir="C:/tmp_pure_dl", sha256=p_sha, size_bytes=10485760L, state="paused"), slot: 78, done_bytes: 1048576.0 }
  let pm0 : Model = { ..initial_model(), installed: [], dls: [r1, r2] }
  let pm1 = merge_engine_snapshot(pm0, [dlb_synth_info(78, "paused", 2097152.0, 10485760.0), dlb_synth_info(77, "downloading", 3145728.0, 10485760.0)], 1000)
  let pm2 = merge_engine_snapshot(pm1, [dlb_synth_info(77, "downloading", 4194304.0, 10485760.0), dlb_synth_info(78, "paused", 2097152.0, 10485760.0)], 1500)
  let speed_pure_ok = (pm1.dls[0].speed - 10.0).abs() < 0.0001 && (pm2.dls[0].speed - 6.0).abs() < 0.0001 &&
    pm1.dls[1].speed == 0.0 && pm1.dls[1].slot == 78 && pm2.dls[0].done_bytes == 4194304.0
  tds_check(c, speed_pure_ok, "tea-pure-merge-speed-formula-and-slot-map", "s1=" + pm1.dls[0].speed.to_string() + " s2=" + pm2.dls[0].speed.to_string())

  let pd_snap = [dlb_synth_info(77, "done", 10485760.0, 10485760.0, sha256_expected=p_sha, sha256_actual=p_sha, filename="p1.bin", dir="C:/tmp_pure_dl")]
  let pm_raw_done = merge_engine_snapshot(pm2, pd_snap, 1600)
  let pm_done1 = lib_settle_non_io_posts(pm_raw_done)
  let pm_done2 = lib_settle_non_io_posts(merge_engine_snapshot(pm_done1, pd_snap, 1800))
  let inst_once_ok = pm_raw_done.dls[0].post_kind == "pending" && pm_raw_done.installed.length() == 0 &&
    pm_done1.dls[0].post_kind == "done" && pm_done1.installed.length() == 1 && pm_done2.installed.length() == 1 &&
    (find_inst(pm_done2.installed, "pure-slug-a") is Some(_)) && pm_done2.dls[0].state == "done" && pm_done2.dls[0].speed == 0.0 &&
    pm_done2.toast_seq == pm_done1.toast_seq
  tds_check(c, inst_once_ok, "tea-pure-merge-installed-idempotent", "len1=" + pm_done1.installed.length().to_string() + " len2=" + pm_done2.installed.length().to_string())

  // ---- Phase I：持久化纯函数 + 指定临时目录文件读写（不碰用户真实配置目录） ----
  let p_cfg_dir = tds_join(norm_work, "cfg_test")
  let persist_dls : Array[DlTask] = [
    { ..dlb_new_task("x1", "s1", "save-me.zip", "v1.2", url="https://github.com/a/b/releases/download/v1.2/save-me.zip", dir=p_cfg_dir + "/sub", sha256=p_sha, prov="prov-test", size_bytes=33554432L, state="paused"), slot: 88 },
    { ..dlb_new_task("x2", "s2", "done.zip", "v2", url="https://github.com/a/b/releases/download/v2/done.zip", size_bytes=1048576L, state="done"), slot: 89 },
    { ..dlb_new_task("x3", "s3", "cancel.zip", "v3", url="https://github.com/a/b/releases/download/v3/cancel.zip", size_bytes=1048576L, state="canceled") },
  ]
  let json_s = dlb_queue_to_json(8192, p_cfg_dir, persist_dls)
  let (pr_ok, pr_lim, pr_dir, pr_tasks) = dlb_parse_saved_queue(json_s)
  let roundtrip_ok = pr_ok && pr_lim == 8192 && pr_dir == p_cfg_dir && pr_tasks.length() == 1 &&
    pr_tasks[0].url == persist_dls[0].url && pr_tasks[0].asset == "save-me.zip" && pr_tasks[0].dir == p_cfg_dir + "/sub" &&
    pr_tasks[0].sha256_expected == p_sha && pr_tasks[0].prov == "prov-test" && pr_tasks[0].state == "queued" &&
    pr_tasks[0].slot == -1 && !pr_tasks[0].start_pending && !pr_tasks[0].want_resume && pr_tasks[0].done_bytes == 0.0 &&
    pr_tasks[0].total_bytes == 33554432.0
  tds_check(c, roundtrip_ok, "tea-persist-json-roundtrip-and-exclusions", "ok=" + pr_ok.to_string() + " tasks=" + pr_tasks.length().to_string() + " lim=" + pr_lim.to_string())

  let bad1 = dlb_parse_saved_queue("{not valid json").0
  let bad2 = dlb_parse_saved_queue("[1,2,3]").0
  let bad3 = dlb_parse_saved_queue("{\"version\":2,\"tasks\":[]}").0
  let bad4 = dlb_parse_saved_queue("{\"version\":1,\"limit_kbps\":\"oops\",\"tasks\":[]}").0
  let bad5 = dlb_parse_saved_queue("{\"version\":1,\"limit_kbps\":0,\"tasks\":[{\"slug\":123}]}").0
  tds_check(c, !(bad1 || bad2 || bad3 || bad4 || bad5), "tea-persist-corrupt-json-rejected", "bads=" + bad1.to_string() + bad2.to_string() + bad3.to_string() + bad4.to_string() + bad5.to_string())

  tds_save_dir_roundtrip(c, p_cfg_dir, json_s)

  let cd1 = cs_app_data_dir(Some("C:\\LA"), Some("/home/u"), Some("C:/UP")) == "C:/LA/SwitchRecomp"
  let cd2 = cs_app_data_dir(None, Some("/home/u"), Some("C:/UP")) == "C:/UP/AppData/Local/SwitchRecomp"
  let cd3 = cs_app_data_dir(None, Some("/home/u"), None) == "/home/u/.local/share/switchrecomp"
  let cd4 = cs_app_data_dir(None, None, None) == "./.switchrecomp-state"
  let cfg_dir_expected = cs_app_data_dir(@env.get_env_var("LOCALAPPDATA"), @env.get_env_var("HOME"), @env.get_env_var("USERPROFILE"))
  let state_dir_default_ok = if @env.get_env_var("SWITCHRECOMP_STATE_DIR") is Some(ov) && ov != "" { dlb_state_dir() == ov } else { dlb_state_dir() == cfg_dir_expected }
  tds_check(c, cd1 && cd2 && cd3 && cd4 && state_dir_default_ok && !p_cfg_dir.has_prefix(dlb_state_dir()), "tea-config-dir-precedence-and-isolation", "cd=" + cd1.to_string() + cd2.to_string() + cd3.to_string() + cd4.to_string())

  // ---- Phase J：纯入队去重 / 订阅 pending 判定 / slot 迟到孤儿模型保护 ----
  let dup_asset = tds_make_asset("Dup.zip", 1048576L, "https://github.com/a/b/releases/download/v1/Dup.zip", p_sha)
  let dup_rel = tds_make_release("v1", dup_asset)
  let dm0 = { ..initial_model(), modal: "install", modal_slug: "bloodborne", modal_pid: "", rel_repo: "a/b", rel_req_id: 1, releases: [dup_rel], rel_sel_tag: "v1", rel_sel_asset_url: dup_asset.url, dls: [] }
  let test_emit : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })
  let dm1 = confirm_download_result(dm0, test_emit).0
  let dm2 = confirm_download_result({ ..dm1, modal: "install", modal_slug: "bloodborne" }, test_emit).0
  let dedup_ok = dm1.dls.length() == 1 && dm2.dls.length() == 1 && dm2.toast.contains("该官方构建已在下载队列中") && !dm2.dls[0].simulated && !dm1.dls[0].simulated
  let idle_ok = !dl_has_pending_ticks(initial_model())
  let paused_only : Model = { ..initial_model(), dls: [{ ..dlb_new_task("z", "s", "a", "v", state="paused"), slot: 5 }] }
  let paused_no_tick = !dl_has_pending_ticks(paused_only)
  let wr_only : Model = { ..paused_only, dls: [{ ..paused_only.dls[0], want_resume: true, state: "queued" }] }
  let wr_tick = dl_has_pending_ticks(wr_only)
  tds_check(c, dedup_ok && idle_ok && paused_no_tick && wr_tick, "tea-model-dedup-and-pending-tick-truth", "dedup=" + dedup_ok.to_string() + " idle=" + idle_ok.to_string() + " p=" + paused_no_tick.to_string() + " wr=" + wr_tick.to_string())

  let orphan_m = initial_model()
  let (orphan_out, _) = dlb_slot_bound(orphan_m, "not-in-list", 999)
  let c_flag_m : Model = { ..initial_model(), dls: [{ ..dlb_new_task("cf", "s", "c", "v", url="https://github.com/x/y/a.zip"), start_pending: true, state: "canceled" }] }
  let (cf_out, _) = dlb_slot_bound(c_flag_m, "cf", 1001)
  let orphan_ok = orphan_out.dls.length() == 0 && cf_out.dls.length() == 1 && cf_out.dls[0].slot == -1 && cf_out.dls[0].state == "canceled" && !cf_out.dls[0].start_pending
  tds_check(c, orphan_ok, "tea-slot-bound-orphan-canceled-protection", "orphan_ok=" + orphan_ok.to_string())

  // ---- 会话内清理（在 group 仍 Running 时停引擎，group teardown 会等所有子协程结束） ----
  g_dl_engine_group_attached.val = false
  g_dl_persist_enabled.val = false
  tds_dispatch(s, Msg::Nav("settings"))
  dlc_engine_shutdown(g_app_dl_engine)
  @async.sleep(200)
  g_tea_task_group.val = None
  g_active_session.val = None
  tds_msg_box.val = None
  s.free()
  tds_val_ref.val = None
  @kit.text_sync()
  @ui.reset_runtime()
}

fn tds_done_hash_label_in_model(m : Model, url : String) -> String {
  match tds_find_url_task(m, url) {
    Some(r) => dlb_done_hash_label(r)
    None => ""
  }
}

async fn tds_save_dir_roundtrip(c : TdsChecker, cfg_dir : String, json_s : String) -> Unit {
  let mut ok = false
  let mut detail = ""
  try {
    dlb_save_queue_to_dir(cfg_dir, json_s, 7)
    let file_path = dlb_state_file_path(cfg_dir)
    let tmp_left = file_path + ".7.tmp"
    let res = dlb_read_saved_queue_file(file_path)
    let tmp_gone = !(tds_file_exists(tmp_left))
    ok = res.found && res.limit_kbps == 8192 && res.tasks.length() == 1 && res.tasks[0].asset == "save-me.zip" && tmp_gone &&
      file_path.has_prefix(cfg_dir)
    detail = "found=" + res.found.to_string() + " n=" + res.tasks.length().to_string() + " tmp_gone=" + tmp_gone.to_string()
  } catch {
    e if @async.is_being_cancelled() => raise e
    e => detail = "exception " + e.to_string()
  }
  tds_check(c, ok, "tea-persist-temp-dir-file-save-load", detail)
}

pub async fn run_tea_dl_self_test() -> (Int, Int, Array[String]) {
  let c : TdsChecker = { passed: 0, failed: 0, logs: [] }
  let mut work_root = ""
  try {
    @async.with_timeout(120000, () => {
      work_root = @fs.tmpdir(prefix="sr_tea_dl")
      @async.with_task_group(async fn(group : @async.TaskGroup) -> Unit {
        let server = @socket.TcpServer(@socket.Addr::parse("127.0.0.1:0"))
        group.add_defer(() => server.close())
        let addr_s = server.local_addr().to_string()
        let port = tds_port_from_addr(addr_s)
        let base_url = "http://127.0.0.1:" + port.to_string()
        tds_info(c, "loopback server at " + base_url + " work_root=" + work_root)
        let st : TdsServerState = {
          requests: [],
          payloads: Map([]),
          trickle_ms: Map([]),
          fast_paths: Map([]),
          no_range_paths: Map([]),
          flaky_serves: 0,
        }
        group.spawn_bg(
          () => tds_accept_loop(server, st, group),
          no_wait=true,
          allow_failure=true,
        )
        g_tea_task_group.val = Some(group)
        dlc_engine_attach(g_app_dl_engine, group)
        g_dl_engine_group_attached.val = true
        g_dl_persist_enabled.val = false
        tds_inner_suite(work_root, base_url, st, c)
      })
    })
  } catch {
    _ if @async.is_being_cancelled() => {
      c.failed += 1
      c.logs.push("FAIL tea-outer-timeout-or-cancel | 120s budget or cancellation reached")
    }
    err => {
      c.failed += 1
      c.logs.push("FAIL tea-outer-exception | " + err.to_string())
    }
  }

  // 无条件外部清理：先置标志位防任何后续 TEA 命令触引擎，再 detach 引擎（绝不在已终止 group 上 shutdown/spawn）。
  g_dl_engine_group_attached.val = false
  g_dl_persist_enabled.val = false
  g_tea_task_group.val = None
  g_active_session.val = None
  tds_msg_box.val = None
  tds_val_ref.val = None
  dlc_engine_detach(g_app_dl_engine)
  g_rel_inbox.clear()
  g_rel_enrich_active.clear()
  g_dlb_cfg_inbox.clear()
  g_lib_inbox.clear()
  g_lib_cfg_inbox.clear()
  g_lib_persist_enabled.val = false
  g_lib_loading_expected.val = false
  @ui.reset_runtime()
  @kit.text_sync()

  if work_root != "" {
    @async.protect_from_cancel(() => {
      @fs.remove(work_root, recursive=true, allow_missing=true) catch {
        _ => ()
      }
    })
  }
  let work_gone = if work_root == "" { false } else {
    let p = work_root
    try {
      !@fs.exists(p)
    } catch {
      _ => true
    }
  }
  let norm_root = work_root.replace_all(old="\\", new="/")
  let outside_repo = !norm_root.to_lower().contains("game-recomp") && !norm_root.to_lower().contains("/desktop/")
  let clean_ok = work_root != "" && work_gone && outside_repo &&
    !g_dl_engine_group_attached.val && !g_dl_persist_enabled.val &&
    (g_tea_task_group.val is None) && (g_active_session.val is None) &&
    @ui.active_subscriptions() == 0
  tds_check(c, clean_ok, "tea-cleanup-globals-subs-and-workdir-restored", "work_gone=" + work_gone.to_string() + " outside_repo=" + outside_repo.to_string() + " subs=" + @ui.active_subscriptions().to_string())

  (c.passed, c.failed, c.logs)
}
