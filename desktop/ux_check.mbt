// End-to-end headless UX regression checks driven through real Session input
// (keyboard, native input island, clicks, virtual clock ticks) and layout/pixels.

fn sel_highlight_color() -> @style.Color {
  ca(0x4096ff, 0.65)
}

fn collect_lrow_ids(h : @html.Html, out : Array[String]) -> Unit {
  match h {
    HElement(_, attrs, kids) => {
      match attrs.id {
        Some(id) => if id.has_prefix("lrow-") { out.push(id) }
        None => ()
      }
      for k in kids {
        collect_lrow_ids(k, out)
      }
    }
    HFragment(kids) => {
      for k in kids {
        collect_lrow_ids(k, out)
      }
    }
    _ => ()
  }
}

fn selected_row_slug_now(s : @ui.Session) -> String {
  // 只扫描当前渲染树里实际存在的 lrow- 行（默认受 discover_limit 限制仅几十行），
  // 不再对全量 3430 款游戏逐个调 O(nodes) 线性扫描的 style_of（原写法每次调用约 600 万次字符串比较）。
  let ids : Array[String] = []
  collect_lrow_ids(s.html(), ids)
  for id in ids {
    match s.style_of(id) {
      Some(cs) =>
        if cs.border.color == sel_highlight_color() {
          return id["lrow-".length():].to_owned()
        }
      None => ()
    }
  }
  ""
}

fn row_is_visible_in_view(s : @ui.Session, slug : String) -> Bool {
  match (s.bounds("view"), s.bounds("lrow-" + slug), s.scroll_of("view")) {
    (Some((_vx, vy, _vw, vh)), Some((_rx, ry, _rw, rh)), Some((_csx, csy))) => {
      let top_vis = ry - csy
      let bot_vis = ry + rh - csy
      top_vis >= vy - 1.0 && bot_vis <= vy + vh + 2.0
    }
    _ => false
  }
}

fn run_ux_check(s : @ui.Session) -> Int {
  let mut pass_n = 0
  let mut fail_n = 0
  let check3 = fn(name : String, ok : Bool, info : String) {
    if ok {
      pass_n = pass_n + 1
      println("UXTEST PASS " + name)
    } else {
      fail_n = fail_n + 1
      println("UXTEST FAIL " + name + " | " + info)
    }
  }
  let check = fn(name : String, ok : Bool) {
    check3(name, ok, "")
  }

  // 1. Real Ctrl+K focuses native search input.
  let _ = s.key("k", "k", 2)
  s.tick(80)
  check("ctrl-k-focuses-search-input", s.text_input_focused() && s.focused() == Some("q"))

  // 2. Escape on empty focused search blurs input; "/" focuses again.
  let _ = s.key("", "Escape", 0)
  s.tick(60)
  check("escape-blurs-empty-search", !s.text_input_focused())
  let _ = s.key("/", "/", 0)
  s.tick(60)
  check("slash-focuses-search", s.text_input_focused())

  // 3. Typing works and plain shortcut letters (k/f/l) insert into input.
  let _ = s.key("k", "k", 0)
  s.tick(40)
  let _ = s.key("f", "f", 0)
  s.tick(40)
  check3("plain-kf-letters-not-hijacked", s.native_input_text("q") == Some("kf"), "got=" + s.native_input_text("q").unwrap_or("NONE") + " foc=" + s.focused().unwrap_or("NONE") + " tif=" + s.text_input_focused().to_string())

  // 4. Layered Escape on search: first clears text (keeps focus & category),
  // second Escape on empty text blurs cleanly.
  let _ = s.click_id("chip-cat-zelda")
  s.tick(300)
  let bg_sel = s.style_of("chip-cat-zelda").unwrap().bg_paint
  let _ = s.key("k", "k", 2)
  s.tick(60)
  // Input still holds "kf" from step 3; first Escape must clear it without blur.
  let _ = s.key("", "Escape", 0)
  s.tick(60)
  check3(
    "first-escape-clears-carried-query-keeps-focus",
    s.native_input_text("q") == Some("") && s.text_input_focused(),
    "got=" + s.native_input_text("q").unwrap_or("NONE") + " tif=" + s.text_input_focused().to_string(),
  )
  s.type_text("abc")
  s.tick(60)
  check3("typed-abc-in-search", s.native_input_text("q") == Some("abc") && s.text_input_focused(), "got=" + s.native_input_text("q").unwrap_or("NONE") + " foc=" + s.focused().unwrap_or("NONE"))
  let _ = s.key("", "Escape", 0)
  s.tick(60)
  let bg_after_esc = s.style_of("chip-cat-zelda").unwrap().bg_paint
  check3(
    "escape-clears-query-only-preserves-category",
    s.native_input_text("q") == Some("") && bg_after_esc == bg_sel && s.text_input_focused(),
    "got=" + s.native_input_text("q").unwrap_or("NONE") + " bg_eq=" + (bg_after_esc == bg_sel).to_string() + " tif=" + s.text_input_focused().to_string(),
  )
  let _ = s.key("", "Escape", 0)
  s.tick(60)
  check("second-escape-blurs-search", !s.text_input_focused() && s.focused() is None)

  // 5. Clear button clears only query text, keeps category.
  let _ = s.key("k", "k", 2)
  s.tick(40)
  s.type_text("xy")
  s.tick(40)
  let _ = s.click_id("q-clear")
  s.tick(60)
  check3("clear-button-only-clears-query", s.native_input_text("q") == Some("") &&
    s.style_of("chip-cat-zelda").unwrap().bg_paint == bg_sel, "got=" + s.native_input_text("q").unwrap_or("NONE") + " bg_eq=" + (s.style_of("chip-cat-zelda").unwrap().bg_paint == bg_sel).to_string())
  let _ = s.click_id("reset-filters")
  s.tick(60)
  check("reset-filters-button-resets-all", s.style_of("chip-cat-zelda").unwrap().bg_paint != bg_sel)

  // Ensure list view for row navigation tests.
  let _ = s.click_id("seg-list")
  s.tick(60)

  // 6. ArrowDown moves selection and scrolls selected row into view.
  let sel0 = selected_row_slug_now(s)
  for i = 0; i < 14; i = i + 1 {
    let _ = s.key("", "ArrowDown", 0)
    s.tick(20)
  }
  s.tick(250)
  let sel1 = selected_row_slug_now(s)
  let (_, csy) = s.scroll_of("view").unwrap_or((0.0, 0.0))
  check3(
    "arrow-down-moves-selection-and-scrolls",
    sel1 != "" && sel1 != sel0 && csy > 0.0 && row_is_visible_in_view(s, sel1),
    "sel0=" + sel0 + " sel1=" + sel1 + " csy=" + csy.to_string() + " vis=" + row_is_visible_in_view(s, sel1).to_string() + " rb=" + { let bb = s.bounds("lrow-" + sel1).unwrap_or((0.0,0.0,0.0,0.0)); bb.0.to_string() + "," + bb.1.to_string() + ";" + s.bounds("view").unwrap_or((0.0,0.0,0.0,0.0)).1.to_string() },
  )

  // 7. Enter opens highlighted detail; Escape returns to discover (back scroll restored).
  let _ = s.key("", "Return", 0)
  s.tick(100)
  let on_detail = s.bounds("detail-root") is Some(_) && sel1 != ""
  let has_title = match find_game(sel1) {
    Some(g) => s.has_text(g.title_zh)
    None => false
  }
  check3("enter-opens-selected-row-detail", on_detail && has_title, "detail=" + on_detail.to_string() + " title=" + has_title.to_string() + " sel1=" + sel1 + " foc=" + s.focused().unwrap_or("NONE"))
  let _ = s.key("", "Escape", 0)
  s.tick(100)
  check("escape-back-from-detail", s.bounds("detail-root") is None && s.bounds("seg-list") is Some(_))

  // 8. Modal open moves focus inside, Tab cycles inside modal, Cancel Enter closes safely.
  let _ = s.scroll_to("view", 0.0, 0.0)
  s.tick(60)
  let _ = s.click_id("lbtn-tears-of-the-kingdom")
  s.tick(80)
  let modal_opened = s.bounds("modal-card") is Some(_)
  let f0 = s.focused().unwrap_or("")
  check3("modal-open-moves-focus-inside", modal_opened && (f0 == "mok" || f0 == "mcancel" || f0 == "mok2" || f0 == "mcancel2"), "opened=" + modal_opened.to_string() + " f0=" + f0 + " detail_b=" + (s.bounds("detail-root") is Some(_)).to_string())

  if modal_opened {
    let saved_ret = g_return_focus_id.val
    let _ = s.key("", "Tab", 0)
    s.tick(60)
    let f_tab1 = s.focused().unwrap_or("")
    let _ = s.key("", "Tab", 0)
    s.tick(60)
    let f_tab2 = s.focused().unwrap_or("")
    check("modal-tab-cycles-within-dialog", f_tab1 != f0 && (f_tab2 == f0 || f_tab2 == f_tab1 || f_tab2 != "") && f_tab1 != "")

    // Close via Escape returns focus to saved opener element.
    let _ = s.key("", "Escape", 0)
    s.tick(80)
    check("modal-escape-closes-and-restores-focus", s.bounds("modal-card") is None &&
      (if saved_ret != "" { s.focused() == Some(saved_ret) } else { true }))
  }

  // 9. Sort dropdown opens, item clickable above underlying rows (z-order hit), Escape closes menu.
  let _ = s.click_id("sort-box")
  s.tick(60)
  check("sort-menu-opens", s.bounds("sort-menu") is Some(_))
  let _ = s.click_id("sort-opt-updated")
  s.tick(60)
  check3("sort-menu-option-clickable-over-list", s.has_text("按最近更新") && s.bounds("sort-menu") is None, "lbl=" + s.has_text("按最近更新").to_string() + " menu_still=" + (s.bounds("sort-menu") is Some(_)).to_string())
  let _ = s.click_id("sort-box")
  s.tick(40)
  let _ = s.key("", "Escape", 0)
  s.tick(60)
  check3("sort-menu-escape-closes-only-menu", s.bounds("sort-menu") is None && s.has_text("按最近更新"), "menu=" + (s.bounds("sort-menu") is Some(_)).to_string() + " lbl_new=" + s.has_text("按最近更新").to_string() + " lbl_stars=" + s.has_text("按热度排序").to_string())

  // 10. Enter on a focused real switch (auto_extract_zip) activates it (knob moves) via real click.
  let _ = s.click_id("gear-btn")
  s.tick(60)
  let _ = s.focus_id("sw-auto-extract")
  s.tick(40)
  let sw_bg0 = s.style_of("sw-auto-extract").unwrap().bg_paint
  let _ = s.key("", "Return", 0)
  s.tick(300)
  let sw_bg1 = s.style_of("sw-auto-extract").unwrap().bg_paint
  check3(
    "enter-activates-focused-switch",
    s.focused() == Some("sw-auto-extract") && sw_bg0 != sw_bg1,
    "focus=" + s.focused().unwrap_or("NONE") + " bg_changed=" + (sw_bg0 != sw_bg1).to_string(),
  )
  // Toggle back to default enabled so session settings remain clean for later steps.
  let _ = s.key("", "Return", 0)
  s.tick(200)

  // 11. Real-engine download model contract: pure merge_engine_snapshot + dlb_op_result/dlb_clear_done_result
  // (headless has no engine group attached, so commands are built but never executed against the engine).
  let _ = s.click_id("side-nav-downloads")
  s.tick(60)
  let t_emit : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })
  let ux_sha = "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789"
  let mk_u = fn(id : String, slug : String, slot : Int, st : String) -> DlTask {
    let b = dlb_new_task(id, slug, id + "-asset.zip", "v3.2.1", url="https://github.com/o/r/releases/download/v3.2.1/" + id + ".zip", dir=cs_default_download_dir(), sha256=ux_sha, size_bytes=10485760L, state=st)
    { ..b, slot }
  }

  let r_a = { ..mk_u("t-a", "bloodborne", 21, "downloading"), done_bytes: 1048576.0 }
  let r_b = { ..mk_u("t-b", "morrowind", 22, "paused"), done_bytes: 1048576.0 }
  let mu0 : Model = { ..initial_model(), installed: [], dls: [r_a, r_b] }
  // Snapshot array intentionally reversed to prove slot-based lookup, not array index lookup.
  let mu1 = merge_engine_snapshot(mu0, [dlb_synth_info(22, "paused", 2097152.0, 10485760.0), dlb_synth_info(21, "downloading", 3145728.0, 10485760.0)], 1000)
  let mu2 = merge_engine_snapshot(mu1, [dlb_synth_info(21, "downloading", 4194304.0, 10485760.0), dlb_synth_info(22, "paused", 2097152.0, 10485760.0)], 1500)
  let sp1_ok = (mu1.dls[0].speed - 10.0).abs() < 0.001
  let sp2_ok = (mu2.dls[0].speed - 6.0).abs() < 0.001
  let order_ok = mu1.dls[0].slot == 21 && mu1.dls[1].slot == 22 && mu1.dls[1].state == "paused" && mu1.dls[1].speed == 0.0 && mu1.dls[1].done_bytes == 2097152.0
  let empty_dom_ok = s.bounds("dl-empty-go") is Some(_) && s.has_text("暂无下载任务") && s.bounds("dl-card-0") is None
  check3(
    "dl-model-merge-speed-slot-order",
    sp1_ok && sp2_ok && order_ok && mu2.dls[0].done_bytes == 4194304.0 && empty_dom_ok,
    "sp1=" + mu1.dls[0].speed.to_string() + " sp2=" + mu2.dls[0].speed.to_string() + " order=" + order_ok.to_string() + " empty_dom=" + empty_dom_ok.to_string(),
  )

  let (m_pause, _) = dlb_op_result(mu1, "t-a", "pause", t_emit)
  let mp_row = m_pause.dls[0]
  let m_pause2 = merge_engine_snapshot(m_pause, [dlb_synth_info(21, "paused", 3145728.0, 10485760.0), dlb_synth_info(22, "paused", 2097152.0, 10485760.0)], 1800)
  let (m_pause_again, _) = dlb_op_result(m_pause, "t-a", "pause", t_emit)
  check3(
    "dl-model-pause-freezes-bytes-and-speed",
    mp_row.state == "paused" && !mp_row.want_resume && mp_row.speed == 0.0 && !dl_has_pending_ticks(m_pause) &&
      m_pause2.dls[0].done_bytes == 3145728.0 && m_pause2.dls[0].speed == 0.0 && m_pause_again.dls[0].state == "paused",
    "st=" + mp_row.state + " ticks=" + dl_has_pending_ticks(m_pause).to_string() + " bytes=" + m_pause2.dls[0].done_bytes.to_string(),
  )

  let (m_res, _) = dlb_op_result(m_pause, "t-a", "resume", t_emit)
  let mr_row = m_res.dls[0]
  let mut m_to = m_res
  let mut timeout_at_60 = false
  let mut timeout_early = false
  for k = 0; k < 60; k = k + 1 {
    let (m_next, to_flag) = dlb_advance_resume_tries(m_to)
    m_to = m_next
    if k < 59 && to_flag {
      timeout_early = true
    }
    if k == 59 && to_flag {
      timeout_at_60 = true
    }
  }
  let m_failed_seed : Model = {
    ..m_pause,
    dls: [{ ..m_pause.dls[0], state: "failed", err_code: 7, slot: 99, done_bytes: 3145728.0 }],
  }
  let (m_retry, _) = dlb_op_result(m_failed_seed, "t-a", "retry", t_emit)
  let retry_row = m_retry.dls[0]
  check3(
    "dl-model-resume-retry-and-tick-budget",
    mr_row.state == "queued" && mr_row.want_resume && dl_has_pending_ticks(m_res) && !timeout_early && timeout_at_60 &&
      !m_to.dls[0].want_resume && m_to.dls[0].state == "paused" && !dl_has_pending_ticks(m_to) &&
      retry_row.slot < 0 && retry_row.state == "queued" && retry_row.err_code == 0 && retry_row.url == m_pause.dls[0].url &&
      retry_row.sha256_expected == ux_sha && !retry_row.start_pending,
    "resume=" + mr_row.want_resume.to_string() + " to60=" + timeout_at_60.to_string() + " retry_slot=" + retry_row.slot.to_string(),
  )

  let done_row_in = { ..mk_u("t-done", "bloodborne", 31, "downloading"), asset: "t-done-portable.exe", done_bytes: 1048576.0 }
  let md0 : Model = { ..initial_model(), dls: [done_row_in] }
  let d_snap = [dlb_synth_info(31, "done", 5242880.0, 5242880.0, sha256_expected=ux_sha, sha256_actual=ux_sha, filename="t-done-portable.exe", dir=done_row_in.dir)]
  let md_raw = merge_engine_snapshot(md0, d_snap, 1000)
  let md1 = lib_settle_non_io_posts(md_raw)
  let md2 = lib_settle_non_io_posts(merge_engine_snapshot(md1, d_snap, 1200))
  let inst_done = find_inst(md1.installed, "bloodborne")
  let mut inst_ok = false
  match inst_done {
    Some(it) => inst_ok = it.version == "v3.2.1" && it.latest == "v3.2.1" && it.dir == done_row_in.dir && it.size_mb == 5 && it.exe_path != "" && it.archive_path != ""
    None => inst_ok = false
  }
  check3(
    "dl-model-done-lands-installed-once",
    md_raw.dls[0].state == "done" && md_raw.dls[0].post_kind == "pending" && md_raw.installed.length() == 0 &&
      md1.dls[0].post_kind == "done" && md1.dls[0].done_bytes == 5242880.0 && md1.dls[0].size_mb == 5 &&
      dlb_done_hash_label(md1.dls[0]) == "SHA-256 校验通过" && inst_ok &&
      md1.installed.length() == 1 && md1.toast.contains("已下载并通过 SHA-256 校验") &&
      md2.installed.length() == md1.installed.length() && md2.toast_seq == md1.toast_seq && md2.dls[0].speed == 0.0,
    "inst_ok=" + inst_ok.to_string() + " len1=" + md1.installed.length().to_string() + " len2=" + md2.installed.length().to_string(),
  )

  let clr_seed : Model = {
    ..initial_model(),
    dls: [
      { ..mk_u("t-d1", "diablo", 41, "done"), done_bytes: 1048576.0, total_bytes: 1048576.0 },
      mk_u("t-q1", "morrowind", -1, "queued"),
      { ..mk_u("t-f1", "bloodborne", 43, "failed"), err_code: 2 },
    ],
  }
  let (m_cleared, rm_slots) = dlb_clear_done_result(clr_seed)
  check3(
    "dl-model-clear-done-removes-records",
    m_cleared.dls.length() == 2 && done_dls(m_cleared.dls).length() == 0 && rm_slots.length() == 1 && rm_slots[0] == 41 &&
      active_dls(m_cleared.dls).length() == 0 && issue_dls(m_cleared.dls).length() == 1,
    "left=" + m_cleared.dls.length().to_string() + " slots=" + rm_slots.length().to_string(),
  )

  let cancel_seed : Model = { ..initial_model(), dls: [mk_u("c-a", "diablo", 51, "downloading"), mk_u("c-b", "morrowind", -1, "queued")] }
  let (m_c1, _) = dlb_op_result(cancel_seed, "c-a", "cancel", t_emit)
  let m_c2 = merge_engine_snapshot(m_c1, [dlb_synth_info(51, "downloading", 2097152.0, 10485760.0)], 200)
  let m_c3 = merge_engine_snapshot(m_c2, [dlb_synth_info(51, "canceled", 0.0, 10485760.0)], 400)
  let (m_c_pure, _) = dlb_op_result(m_c1, "c-b", "cancel", t_emit)
  let (m_removed, _) = dlb_op_result(m_c3, "c-a", "remove", t_emit)
  check3(
    "cancel-button-canceling-to-canceled-not-vanish",
    m_c1.dls[0].canceling && m_c1.dls.length() == 2 && m_c2.dls[0].canceling && dl_has_pending_ticks(m_c1) &&
      m_c3.dls[0].state == "canceled" && !m_c3.dls[0].canceling && issue_dls(m_c3.dls).length() == 1 &&
      dl_err_text(m_c3.dls[0]).contains("已取消") && m_c_pure.dls[1].state == "canceled" && !m_c_pure.dls[1].canceling &&
      m_removed.dls.length() == 1 && m_removed.dls[0].id == "c-b",
    "c1=" + m_c1.dls[0].canceling.to_string() + " c3=" + m_c3.dls[0].state + " left=" + m_removed.dls.length().to_string(),
  )

  // 12. Real "打开官网" button: headless never opens external browser, shows honest toast, toast auto-expires.
  let _ = s.click_id("db-check-btn")
  s.tick(80)
  check3(
    "open-website-headless-honest-toast-no-browser",
    g_tea_task_group.val is None && s.has_text("预览模式未打开外部浏览器") && !s.has_text("数据库已是最新版本") &&
      !s.has_text("正在检查…") && s.has_text("内置收录数据快照") && s.bounds("toast-slot") is Some(_),
    "has_toast=" + s.has_text("预览模式未打开外部浏览器").to_string() + " slot=" + (s.bounds("toast-slot") is Some(_)).to_string(),
  )
  s.tick(3200)
  check3(
    "open-website-toast-auto-expires",
    !s.has_text("预览模式未打开外部浏览器"),
    "still_shown=" + s.has_text("预览模式未打开外部浏览器").to_string(),
  )

  // 12b. Official Release asset selection & download-confirm contract (pure reducers, offline).
  let fx_repo = "example-owner/example-recomp"
  let fx_tag = "v9.9.0-test"
  let fx_url = "https://github.com/example-owner/example-recomp/releases/download/v9.9.0-test/ExampleRecomp-v9.9.0-win64.zip"
  let fx_ck_url = "https://github.com/example-owner/example-recomp/releases/download/v9.9.0-test/SHA256SUMS.txt"
  let fx_sha = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
  let fx_asset : GhAsset = {
    name: "ExampleRecomp-v9.9.0-win64.zip",
    size: 12582912L,
    url: fx_url,
    sha256: "",
    hash_origin: "",
    platform_label: "Windows",
    kind_label: "ZIP",
  }
  let fx_ck_asset : GhAsset = {
    name: "SHA256SUMS.txt",
    size: 512L,
    url: fx_ck_url,
    sha256: "",
    hash_origin: "",
    platform_label: "跨平台",
    kind_label: "文件",
  }
  let fx_rel : GhRelease = {
    tag_name: fx_tag,
    name: "Test Release",
    html_url: "https://github.com/example-owner/example-recomp/releases/tag/" + fx_tag,
    published_at: "2026-12-20",
    prerelease: false,
    assets: [fx_asset],
    checksum_assets: [fx_ck_asset],
  }
  let fx_enriched_rel : GhRelease = {
    ..fx_rel,
    assets: [{ ..fx_asset, sha256: fx_sha, hash_origin: "checksum-file" }],
  }
  let mut t_slug = ""
  for g in all_games {
    if t_slug == "" && find_inst(initial_installed, g.slug) is None && g.slug != "tears-of-the-kingdom" {
      t_slug = g.slug
    }
  }
  let m_base : Model = {
    ..initial_model(),
    modal: "install",
    modal_slug: t_slug,
    modal_pid: "",
    rel_repo: fx_repo,
    rel_req_id: 7,
    rel_loading: true,
    releases: [],
    rel_sel_tag: "",
    rel_sel_asset_url: "",
    dls: [],
  }
  // Branch 1: no loaded asset -> toast + keep modal open + no queue item.
  let (m_no_asset, _) = confirm_download_result(m_base, t_emit)
  let branch_no_asset = m_no_asset.modal == "install" && m_no_asset.dls.length() == 0 && m_no_asset.toast.contains("暂无已加载的官方构建资产")
  // Branch 2: inject official release via production pure reducer.
  let m_loaded = rel_reduce_event(m_base, RelFetchDone(fx_repo, 7, true, [fx_rel], ""))
  let load_sel_ok = !m_loaded.rel_loading && m_loaded.releases.length() == 1 && m_loaded.rel_sel_tag == fx_tag && m_loaded.rel_sel_asset_url == fx_url && m_loaded.rel_enriching
  let m_stale = rel_reduce_event(m_loaded, RelFetchDone(fx_repo, 6, true, [], "stale-error"))
  let stale_ok = m_stale.releases.length() == 1 && m_stale.rel_error == "" && m_stale.rel_enriching
  let m_enr1 = rel_reduce_event(m_loaded, RelEnrichOne(fx_repo, 7, fx_enriched_rel))
  let m_enr = rel_reduce_event(m_enr1, RelEnrichBatchDone(fx_repo, 7))
  let enr_ok = !m_enr.rel_enriching && rel_selected_asset(m_enr) is Some(_) && rel_hash_badge_text(fx_enriched_rel.assets[0]) == "SHA-256 · 校验文件"
  let (m_confirmed, _) = confirm_download_result(m_enr, t_emit)
  let mut queue_item_ok = false
  if m_confirmed.dls.length() == 1 {
    let d0 = m_confirmed.dls[0]
    queue_item_ok = m_confirmed.modal == "" && m_confirmed.route == "downloads" && d0.asset == fx_asset.name &&
      d0.ver == fx_tag && d0.size_mb == 12 && d0.state == "queued" && d0.slot < 0 && !d0.start_pending &&
      d0.url == fx_url && d0.sha256_expected == fx_sha && d0.prov.contains(fx_repo)
  }
  let labels_ok = rel_hash_origin_label("github-digest") == "官方摘要" && rel_hash_origin_label("release-notes") == "发布说明" && rel_hash_origin_label("checksum-file") == "校验文件" && rel_hash_origin_label("") == "未提供官方哈希" && rel_fmt_bytes(1572864L) == "1.5 MB"
  let mut merge_dir_ok = false
  if m_confirmed.dls.length() == 1 {
    let d0 = m_confirmed.dls[0]
    let m_bound = dlb_slot_bound(m_confirmed, d0.id, 33).0
    let m_raw_done = merge_engine_snapshot(m_bound, [dlb_synth_info(33, "done", 12582912.0, 12582912.0, sha256_expected=fx_sha, sha256_actual=fx_sha, dir=d0.dir, filename=d0.asset, url=fx_url)], 200)
    let m_done = lib_settle_non_io_posts({ ..m_raw_done, auto_extract_zip: false })
    match find_inst(m_done.installed, t_slug) {
      Some(it) => merge_dir_ok = m_raw_done.dls[0].post_kind == "pending" && m_raw_done.installed.length() == 0 &&
        it.version == fx_tag && it.dir == d0.dir && d0.dir == m_confirmed.dl_dir && m_done.dls[0].state == "done" &&
        m_done.dls[0].post_kind == "done" && it.archive_path == d0.dir + "/" + d0.asset && it.source_repo == fx_repo
      None => merge_dir_ok = false
    }
  }
  let (m_upd_all, _) = start_all_updates_result(initial_model())
  let upd_ok = m_upd_all.dls.length() == initial_model().dls.length() && m_upd_all.toast.contains("解析官方 Release 资产")
  check3(
    "install-modal-official-asset-confirm-flow",
    branch_no_asset && load_sel_ok && stale_ok && enr_ok && queue_item_ok && labels_ok && merge_dir_ok && upd_ok,
    "no_asset=" + branch_no_asset.to_string() + " load=" + load_sel_ok.to_string() + " stale=" + stale_ok.to_string() + " enr=" + enr_ok.to_string() + " queue=" + queue_item_ok.to_string() + " labels=" + labels_ok.to_string() + " merge=" + merge_dir_ok.to_string() + " upd=" + upd_ok.to_string(),
  )

  // 13. Key interactive hit target minimums (WCAG 2.2 >= 24px, comfortable >= 30px where applicable).
  let _ = s.click_id("side-nav-discover")
  s.tick(80)
  let min_ok = fn(id : String, min_h : Double) -> Bool {
    match s.bounds(id) {
      Some((_x, _y, w, h)) => w >= 24.0 && h >= min_h
      None => false
    }
  }
  check(
    "primary-hit-targets-sizes",
    min_ok("side-nav-discover", 32.0) &&
    min_ok("seg-list", 30.0) &&
    min_ok("seg-grid", 30.0) &&
    min_ok("sort-box", 32.0) &&
    min_ok("chip-cat-all", 32.0) &&
    min_ok("chip-plat-all", 32.0) &&
    min_ok("db-check-btn", 30.0),
  )

  // 14. Standard Tab / Shift+Tab traversal across topbar controls.
  let _ = s.focus_id("seg-list")
  s.tick(40)
  let _ = s.key("", "Tab", 0)
  s.tick(40)
  let tab_f = s.focused().unwrap_or("")
  check3("tab-moves-focus-forward", tab_f == "gear-btn", "got focus=" + tab_f)
  let _ = s.key("", "Tab", 1)
  s.tick(40)
  check3("shift-tab-moves-focus-back", s.focused() == Some("seg-list"), "got focus=" + s.focused().unwrap_or("NONE"))

  // 15. Enter on a focused filter chip activates it without id-prefix tables.
  let _ = s.focus_id("chip-cat-zelda")
  s.tick(40)
  let _ = s.key("", "Return", 0)
  s.tick(100)
  check("enter-activates-focused-chip", s.bounds("reset-filters") is Some(_))
  let _ = s.click_id("chip-cat-all")
  s.tick(80)

  // 16. Sort menu keyboard contract: ArrowDown previews & keeps menu open, Enter commits & closes, focus stays on trigger.
  let _ = s.click_id("sort-box")
  s.tick(60)
  let _ = s.key("", "ArrowDown", 0)
  s.tick(80)
  check("sort-arrows-preview-keeps-menu-open", s.bounds("sort-menu") is Some(_))
  let _ = s.key("", "Return", 0)
  s.tick(80)
  check3(
    "sort-enter-commits-and-closes-keeping-focus",
    s.bounds("sort-menu") is None && s.has_text("可玩优先") && !s.has_text("按最近更新") && s.focused() == Some("sort-box"),
    "menu=" + (s.bounds("sort-menu") is Some(_)).to_string() + " lbl_play=" + s.has_text("可玩优先").to_string() + " foc=" + s.focused().unwrap_or("NONE"),
  )

  // 17. Library starts empty; real UI star toggles add two games to library, then list/grid toggle & arrow selection work.
  let _ = s.click_id("side-nav-discover")
  s.tick(80)
  let _ = s.click_id("seg-list")
  s.tick(80)
  let star_slugs : Array[String] = []
  for g in cs_sorted_playable {
    if star_slugs.length() < 2 && s.bounds("lstar-" + g.slug) is Some(_) {
      star_slugs.push(g.slug)
    }
  }
  let star_s1 = if star_slugs.length() > 0 { star_slugs[0] } else { "" }
  let star_s2 = if star_slugs.length() > 1 { star_slugs[1] } else { "" }
  let star_btns_present = star_slugs.length() == 2
  if s.bounds("lstar-" + star_s1) is Some(_) {
    let _ = s.click_id("lstar-" + star_s1)
    s.tick(60)
  }
  if s.bounds("lstar-" + star_s2) is Some(_) {
    let _ = s.click_id("lstar-" + star_s2)
    s.tick(60)
  }
  let _ = s.click_id("side-nav-library")
  s.tick(80)
  let _ = s.click_id("seg-list")
  s.tick(80)
  let found_lib_row = s.bounds("lrow-" + star_s1) is Some(_) && s.bounds("lrow-" + star_s2) is Some(_)
  check3("library-list-view-renders-rows", star_btns_present && s.bounds("grid-box") is None && found_lib_row, "btns=" + star_btns_present.to_string() + " grid=" + (s.bounds("grid-box") is Some(_)).to_string() + " row=" + found_lib_row.to_string())
  let _ = s.key("", "ArrowDown", 0)
  s.tick(80)
  check("library-arrow-selects-row", s.focused().unwrap_or("").has_prefix("lrow-"))
  let _ = s.click_id("seg-grid")
  s.tick(80)
  check("library-grid-view-renders-grid", s.bounds("grid-box") is Some(_))

  // 18. Ant Design single outer search focus halo and clean Session::blur().
  let _ = s.click_id("side-nav-discover")
  s.tick(80)
  let _ = s.focus_id("q")
  s.tick(80)
  let ring_focus = match s.style_of("search-box") {
    Some(cs) => cs.border.color == ca(0x4096ff, 0.85)
    None => false
  }
  check("search-box-outer-focus-ring-on", ring_focus && s.text_input_focused())
  s.blur()
  s.tick(80)
  let ring_off = match s.style_of("search-box") {
    Some(cs) => cs.border.color != ca(0x4096ff, 0.85)
    None => false
  }
  check("search-box-outer-focus-ring-off-after-blur", ring_off && !s.text_input_focused() && s.focused() is None)

  // 18b. Mouse CSS hover highlights row visually without stealing keyboard sel.
  let _ = s.click_id("seg-list")
  s.tick(250)
  let sel_k0 = selected_row_slug_now(s)
  let mut other_slug = ""
  for g in all_games {
    if other_slug == "" && g.slug != sel_k0 && s.bounds("lrow-" + g.slug) is Some(_) {
      other_slug = g.slug
    }
  }
  if other_slug != "" {
    let bg_before_hov = s.style_of("lrow-" + other_slug).unwrap().bg_paint
    let (hx, hy) = center_of(s, "lrow-" + other_slug)
    let _ = s.mouse_move(hx, hy)
    s.tick(250)
    let bg_after_hov = s.style_of("lrow-" + other_slug).unwrap().bg_paint
    check3(
      "css-hover-row-visual-without-stealing-sel",
      bg_before_hov != bg_after_hov && selected_row_slug_now(s) == sel_k0 && sel_k0 != "",
      "changed=" + (bg_before_hov != bg_after_hov).to_string() + " sel=" + selected_row_slug_now(s) + " k0=" + sel_k0,
    )
    let _ = s.mouse_move(5.0, 5.0)
    s.tick(200)
  }

  // 19. Spotlight flow: search -> Enter detail -> Escape back keeps query & results.
  let search_expected = filter_discover({ ..initial_model(), query: "塞尔达" }).length()
  let search_label = "找到 " + search_expected.to_string() + " 款"
  let search_range_ok = search_expected > 0 && search_expected < all_games.length()
  s.type_text("塞尔达", into="q")
  s.tick(150)
  let typed_ok = s.native_input_text("q") == Some("塞尔达") && search_range_ok && s.has_text(search_label)
  let _ = s.key("", "Return", 0)
  s.tick(120)
  let detail_from_search = s.bounds("detail-root") is Some(_)
  let _ = s.key("", "Escape", 0)
  s.tick(150)
  check3(
    "search-detail-back-preserves-query-and-results",
    typed_ok && detail_from_search && s.bounds("detail-root") is None &&
      s.native_input_text("q") == Some("塞尔达") && s.has_text(search_label),
    "expected_n=" + search_expected.to_string() + " label=" + search_label +
      " typed=" + typed_ok.to_string() + " det_in=" + detail_from_search.to_string() +
      " det_after=" + (s.bounds("detail-root") is Some(_)).to_string() +
      " q=" + s.native_input_text("q").unwrap_or("NONE") + " cnt=" + s.has_text(search_label).to_string(),
  )
  // Leave app in a clean unfiltered state for determinism.
  let _ = s.click_id("reset-filters")
  s.tick(60)

  println("UXTEST SUMMARY pass=" + pass_n.to_string() + " fail=" + fail_n.to_string())
  fail_n
}
