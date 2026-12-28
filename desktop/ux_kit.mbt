// Interaction ergonomics layer for the SwitchRecomp preview: real keyboard
// shortcuts, list selection and focus management, modal focus cycle/return,
// non-blocking async progress and race-free toast feedback.

let g_active_session : Ref[@ui.Session?] = Ref(None)

let g_return_focus_id : Ref[String] = Ref("")

let g_back_scroll_y : Ref[Double] = Ref(0.0)

fn ux_shadow_focus_ring(col : @style.Color) -> @style.Style {
  @style.Style::new().shadow(
    @style.Shadow::new(x=0.0, y=0.0, blur=0.0, spread=3.0, color=col),
  )
}

/// Ant Design control focus outline token: soft 3px translucent brand halo.
fn ux_focus_ring() -> @style.Style {
  ux_shadow_focus_ring(ca(0x1677ff, 0.32))
}

fn is_input_focused_now() -> Bool {
  match g_active_session.val {
    Some(s) => s.text_input_focused()
    None => false
  }
}

fn focused_dom_id_now() -> String {
  match g_active_session.val {
    Some(s) =>
      match s.focused() {
        Some(id) => id
        None => ""
      }
    None => ""
  }
}

fn first_filtered_slug(m : Model) -> String {
  let l = filter_discover(m)
  if l.length() > 0 { l[0].slug } else { "" }
}

fn normalize_sel_slug(m : Model) -> String {
  for g in filter_discover(m) {
    if g.slug == m.sel_slug {
      return m.sel_slug
    }
  }
  first_filtered_slug(m)
}

fn discover_limit_for_sel(m : Model, slug : String) -> Int {
  if m.route != "discover" || slug == "" {
    return m.discover_limit
  }
  let l = filter_discover(m)
  for i = 0; i < l.length(); i = i + 1 {
    if l[i].slug == slug {
      if i + 1 > m.discover_limit {
        return i + 1
      }
      return m.discover_limit
    }
  }
  m.discover_limit
}

fn platform_summary(ps : Array[String]) -> String {
  let sb = StringBuilder()
  let n = ps.length()
  let lim = if n > 4 { 4 } else { n }
  for i = 0; i < lim; i = i + 1 {
    if i > 0 {
      sb.write_string(" / ")
    }
    sb.write_string(plat_short(ps[i]))
  }
  if n > 4 {
    sb.write_string(" +" + (n - 4).to_string())
  }
  sb.to_string()
}

fn push_toast(m : Model, text : String) -> Model {
  { ..m, toast: text, toast_seq: m.toast_seq + 1 }
}

fn with_toast_timer(
  m_old : Model,
  m_new : Model,
  cmd : @cmd.Cmd,
  emit : @cmd.Emit[Msg],
) -> @cmd.Cmd {
  if m_new.toast_seq != m_old.toast_seq {
    @cmd.batch([cmd, @cmd.delay(emit(Msg::ExpireToast(m_new.toast_seq)), 3000)])
  } else {
    cmd
  }
}

fn after_render_session(f : (@ui.Session) -> Unit) -> @cmd.Cmd {
  @cmd.custom_cmd(
    fn(_sched) {
      match g_active_session.val {
        Some(s) => {
          s.flush()
          f(s)
        }
        None => ()
      }
    },
    kind=@cmd.AfterRender,
  )
}

fn now_session(f : (@ui.Session) -> Unit) -> @cmd.Cmd {
  @cmd.custom_cmd(fn(_sched) {
    match g_active_session.val {
      Some(s) => f(s)
      None => ()
    }
  })
}

fn scroll_view_top_cmd() -> @cmd.Cmd {
  after_render_session(fn(s) {
    let _ = s.scroll_to("view", 0.0, 0.0)
    ()
  })
}

fn modal_btn_id(modal : String, mfocus : Int) -> String {
  if modal == "proto_install" {
    if mfocus == 0 { "pmcancel" } else { "pmok" }
  } else if modal == "install" {
    if mfocus == 0 { "mcancel" } else { "mok" }
  } else if mfocus == 0 {
    "mcancel2"
  } else {
    "mok2"
  }
}

/// Brings the selected result row fully inside `#view` without jumping it
/// needlessly. Uses layout `bounds` plus the container's current scroll offset
/// (`RNode` positions are unscrolled layout coordinates).
fn row_dom_id(m : Model, slug : String) -> String {
  if m.view == "list" {
    "lrow-" + slug
  } else if m.route == "library" {
    "gcard-lib-" + slug
  } else {
    "gcard-disc-" + slug
  }
}

fn ensure_row_visible(s : @ui.Session, m : Model) -> Unit {
  if m.sel_slug == "" || (m.route != "discover" && m.route != "library") {
    return
  }
  let row_id = row_dom_id(m, m.sel_slug)
  match (s.bounds("view"), s.bounds(row_id), s.scroll_of("view")) {
    (Some((_vx, vy, _vw, vh)), Some((_rx, ry, _rw, rh)), Some((csx, csy))) => {
      let pad_top = 10.0
      let pad_bot = 12.0
      let vis_top = ry - csy
      let vis_bot = ry + rh - csy
      let mut new_sy = csy
      if vis_top < vy + pad_top {
        new_sy = ry - vy - pad_top
      } else if vis_bot > vy + vh - pad_bot {
        new_sy = ry + rh - (vy + vh) + pad_bot
      }
      if new_sy < 0.0 {
        new_sy = 0.0
      }
      if (new_sy - csy).abs() > 0.5 {
        let _ = s.scroll_to("view", csx, new_sy)
      }
    }
    _ => ()
  }
}

fn close_modal_with_focus(m : Model) -> (Model, @cmd.Cmd) {
  let mc = sp_clear_proto_fields(m)
  let m2 : Model = { ..mc, modal: "", modal_slug: "", modal_pid: "", mfocus: 0 }
  let cmd = after_render_session(fn(s) {
    let ret = g_return_focus_id.val
    if ret != "" {
      let _ = s.focus_id(ret)
    }
    ()
  })
  (m2, cmd)
}

fn open_detail_result(m : Model, slug : String) -> (Model, @cmd.Cmd) {
  let from = if m.route != "detail" { m.route } else { m.from }
  let save_pos = now_session(fn(s) {
    match s.scroll_of("view") {
      Some((_x, y)) => g_back_scroll_y.val = y
      None => ()
    }
  })
  let m2 : Model = {
    ..m,
    detail: slug,
    show_all: false,
    route: "detail",
    from,
    modal: "",
    sort_open: false,
    verify_text: "",
  }
  (m2, @cmd.batch([save_pos, scroll_view_top_cmd()]))
}

fn go_back_result(m : Model) -> (Model, @cmd.Cmd) {
  let r = if m.from != "" { m.from } else { "discover" }
  // Context preservation: keep search query, filters and sort so returning
  // lands on the exact list the user was reading, at its previous scroll offset.
  let m_tmp : Model = { ..m, route: r, sort_open: false }
  let sel = normalize_sel_slug(m_tmp)
  let m2 : Model = { ..m_tmp, sel_slug: sel, discover_limit: discover_limit_for_sel(m_tmp, sel) }
  let saved = g_back_scroll_y.val
  let m_snap = m2
  let cmd = after_render_session(fn(s) {
    let _ = s.scroll_to("view", 0.0, saved)
    if m_snap.sel_slug != "" && !s.text_input_focused() {
      let _ = s.focus_id(row_dom_id(m_snap, m_snap.sel_slug))
    }
    ()
  })
  (m2, cmd)
}

fn start_all_updates_result(m : Model) -> (Model, @cmd.Cmd) {
  // 未解析真实 Release 资产前绝不根据 Inst.latest 编造下载 URL；只提示先解析官方资产。
  (push_toast(m, "请先在项目详情或安装弹窗中解析官方 Release 资产后再下载"), @cmd.none)
}

fn confirm_download_result(m : Model, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  dlb_confirm_download(m, emit)
}

fn confirm_uninstall_result(m : Model) -> (Model, @cmd.Cmd) {
  let slug = m.modal_slug
  let title = match find_game(slug) {
    Some(g) => g.title_zh
    None => slug
  }
  let m2 = push_toast(
    { ..m, installed: remove_inst(m.installed, slug), modal: "", modal_slug: "", modal_pid: "", mfocus: 0 },
    "已移除《" + title + "》的库记录（本地文件已保留，可手动删除）",
  )
  let focus_cmd = after_render_session(fn(s) {
    let ret = g_return_focus_id.val
    if ret != "" {
      let _ = s.focus_id(ret)
    }
    ()
  })
  (m2, focus_cmd)
}

/// Routes all application keys on the single `@sub` keydown channel. Plain
/// typed letters are never mapped except `/` when search is not focused, so
/// typing into the native search input never hijacks characters.
fn key_to_cmd(m : Model, k : @common.Keyboard, emit : @cmd.Emit[Msg]) -> @cmd.Cmd {
  if k.is_composing() {
    return @cmd.none
  }
  let key = k.key()
  let key_l = key.to_lower()
  let input_focused = is_input_focused_now()
  let ctrl_or_cmd = k.ctrl_key() || k.meta_key()

  if ctrl_or_cmd && (key_l == "k" || key_l == "f" || key_l == "l") {
    if m.modal == "" {
      return emit(Msg::FocusSearch(false))
    }
    return @cmd.none
  }
  if key == "/" && !ctrl_or_cmd && !k.alt_key() && !input_focused && m.modal == "" &&
    (m.route == "discover" || m.route == "library") {
    return emit(Msg::FocusSearch(true))
  }

  if key == "Escape" || key == "Esc" {
    if k.repeat() {
      return @cmd.none
    }
    if m.modal != "" {
      return emit(Msg::CloseModal)
    }
    if m.sort_open {
      return emit(Msg::ToggleSortMenu)
    }
    if m.route == "detail" {
      return emit(Msg::GoBack)
    }
    if input_focused && m.query != "" {
      return emit(Msg::ClearSearchText)
    }
    if input_focused && m.query == "" {
      return emit(Msg::BlurSearch)
    }
    if m.query != "" {
      return emit(Msg::ClearSearchText)
    }
    if m.cat != "all" || m.plat != "all" {
      return emit(Msg::ClearQuery)
    }
    return @cmd.none
  }

  if m.modal != "" {
    if key == "Tab" {
      return emit(Msg::ModalTab(k.shift_key()))
    }
    if key == "Return" || key == "Enter" || key == " " || key == "Space" {
      if k.repeat() {
        return @cmd.none
      }
      return emit(Msg::ModalEnter)
    }
    return @cmd.none
  }

  // Open select menu keyboard contract (Ant Design Select): arrows move the
  // option while keeping the menu open, Enter/Space commits & closes, Tab
  // closes then moves focus, Escape (handled above) closes only the menu.
  if m.sort_open {
    if key == "ArrowDown" || key == "Down" {
      return emit(Msg::SortMenuStep(1))
    }
    if key == "ArrowUp" || key == "Up" {
      return emit(Msg::SortMenuStep(-1))
    }
    if (key == "Return" || key == "Enter" || key == " " || key == "Space") && !k.repeat() {
      return emit(Msg::ToggleSortMenu)
    }
    if key == "Tab" {
      return @cmd.batch([
        emit(Msg::ToggleSortMenu),
        after_render_session(fn(s) {
          let _ = s.focus_next(backwards=k.shift_key())
          ()
        }),
      ])
    }
    return @cmd.none
  }

  if key == "Tab" {
    return after_render_session(fn(s) {
      let _ = s.focus_next(backwards=k.shift_key())
      ()
    })
  }

  let code = k.code()
  if key == "ArrowDown" || key == "Down" || code == "ArrowDown" || code == "Down" {
    if m.route == "discover" || m.route == "library" {
      let step = if m.view == "grid" { 5 } else { 1 }
      return emit(Msg::MoveSel(step))
    }
    return @cmd.none
  }
  if key == "ArrowUp" || key == "Up" || code == "ArrowUp" || code == "Up" {
    if m.route == "discover" || m.route == "library" {
      let step = if m.view == "grid" { -5 } else { -1 }
      return emit(Msg::MoveSel(step))
    }
    return @cmd.none
  }
  if !input_focused && (m.route == "discover" || m.route == "library") && m.view == "grid" {
    if key == "ArrowLeft" || key == "Left" || code == "ArrowLeft" || code == "Left" {
      return emit(Msg::MoveSel(-1))
    }
    if key == "ArrowRight" || key == "Right" || code == "ArrowRight" || code == "Right" {
      return emit(Msg::MoveSel(1))
    }
  }

  if key == "Return" || key == "Enter" || key == " " || key == "Space" {
    if k.repeat() {
      return @cmd.none
    }
    let is_space = key == " " || key == "Space"
    if input_focused {
      if !is_space && (m.route == "discover" || m.route == "library") && m.sel_slug != "" {
        return emit(Msg::OpenSel)
      }
      return @cmd.none
    }
    // Activate the focused element via its own click handler (buttons, chips,
    // switches, side nav, rows, cards), with no hardcoded id prefix table.
    if focused_dom_id_now() != "" {
      return after_render_session(fn(s) {
        let _ = s.click_focused()
        ()
      })
    }
    if !is_space && (m.route == "discover" || m.route == "library") && m.sel_slug != "" {
      return emit(Msg::OpenSel)
    }
    return @cmd.none
  }
  @cmd.none
}

fn app_subscriptions(m : Model, emit : @cmd.Emit[Msg]) -> @sub.Sub {
  let subs : Array[@sub.Sub] = [
    @sub.on_key_down(@cmd.Emit(fn(k : @common.Keyboard) { key_to_cmd(m, k, emit) })),
  ]
  if dl_has_pending_ticks(m) || (!m.config_loaded && g_dl_engine_group_attached.val) ||
    m.lib_inflight > 0 || lib_has_pending_posts(m) || (!m.lib_loaded && g_lib_loading_expected.val) ||
    m.proto_ipc_on || m.proto_busy || !g_sp_inbox.is_empty() ||
    (m.startup_sr_ready && !m.startup_sr_links.is_empty()) ||
    g_lib_inbox.length() > 0 || g_lib_cfg_inbox.length() > 0 {
    subs.push(@sub.every(200, emit(Msg::DlTick)))
  }
  @sub.batch(subs)
}

fn rel_repo_for_pid(slug : String, pid : String) -> String {
  for p in projects_for(slug) {
    if p.id == pid {
      return p.repo
    }
  }
  match pick_rec(slug) {
    Some(p) => p.repo
    None => ""
  }
}

fn ux_handle_msg(
  m : Model,
  msg : Msg,
  emit : @cmd.Emit[Msg],
) -> (Model, @cmd.Cmd)? {
  let out : (Model, @cmd.Cmd)? = match msg {
    FocusSearch(clear_q) => {
      let r = if m.route == "discover" || m.route == "library" { m.route } else { "discover" }
      let m_tmp : Model = { ..m, route: r, modal: "", sort_open: false, query: (if clear_q { "" } else { m.query }) }
      let sel = normalize_sel_slug(m_tmp)
      let m2 : Model = { ..m_tmp, sel_slug: sel, discover_limit: discover_limit_for_sel(m_tmp, sel) }
      let cmd = after_render_session(fn(s) {
        let _ = s.focus_id("q")
        ()
      })
      Some((m2, cmd))
    }
    SearchFocusChanged(v) => Some(({ ..m, q_focused: v }, @cmd.none))
    BlurSearch => {
      let cmd = after_render_session(fn(s) {
        s.blur()
      })
      Some((m, cmd))
    }
    ClearSearchText => {
      // Ant Design Input allowClear: clearing text keeps focus in the input
      // and preserves non-text filters (category/platform).
      let m_tmp : Model = { ..m, query: "", discover_limit: 60 }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      let cmd = after_render_session(fn(s) {
        let _ = s.scroll_to("view", 0.0, 0.0)
        let _ = s.focus_id("q")
        ()
      })
      Some((m2, cmd))
    }
    ClearQuery => {
      let m_tmp : Model = { ..m, query: "", cat: "all", plat: "all", sort_open: false, discover_limit: 60 }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    SetQuery(q) => {
      let m_tmp : Model = { ..m, query: q, discover_limit: 60 }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    SetCat(cat) => {
      let m_tmp : Model = { ..m, cat, route: "discover", sort_open: false, discover_limit: 60 }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    SetPlat(p) => {
      let m_tmp : Model = { ..m, plat: p, sort_open: false, discover_limit: 60 }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    SetSort(v) => {
      let m_tmp : Model = { ..m, sort: v, sort_open: false }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      let from_open_menu = m.sort_open
      let cmd = after_render_session(fn(s) {
        let _ = s.scroll_to("view", 0.0, 0.0)
        if from_open_menu {
          let _ = s.focus_id("sort-box")
        }
        ()
      })
      Some((m2, cmd))
    }
    SortMenuStep(d) => {
      let opts = ["stars", "updated", "playable"]
      let mut cur = 0
      for i = 0; i < opts.length(); i = i + 1 {
        if opts[i] == m.sort {
          cur = i
        }
      }
      let nxt = ((cur + d) % opts.length() + opts.length()) % opts.length()
      let m_tmp : Model = { ..m, sort: opts[nxt], sort_open: true }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    ToggleSortMenu => {
      if m.modal != "" {
        Some((m, @cmd.none))
      } else {
        Some(({ ..m, sort_open: !m.sort_open }, @cmd.none))
      }
    }
    SetView(v) => {
      let m_tmp : Model = { ..m, view: v }
      let sel = normalize_sel_slug(m_tmp)
      let m2 : Model = { ..m_tmp, sel_slug: sel, discover_limit: discover_limit_for_sel(m_tmp, sel) }
      let m_snap = m2
      let cmd = after_render_session(fn(s) {
        ensure_row_visible(s, m_snap)
        ()
      })
      Some((m2, cmd))
    }
    SetLibTab(t) => {
      let m_tmp : Model = { ..m, lib_tab: t, query: "" }
      let m2 : Model = { ..m_tmp, sel_slug: normalize_sel_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    StartAllUpdates => Some(start_all_updates_result(m))
    ToggleAutoExtract => Some(({ ..m, auto_extract_zip: !m.auto_extract_zip }, @cmd.none))
    TogglePreferWindows => Some(({ ..m, prefer_windows: !m.prefer_windows }, @cmd.none))
    TogglePersistQueue => Some(({ ..m, persist_queue: !m.persist_queue, dl_save_seq: m.dl_save_seq + 1 }, @cmd.none))
    VerifyFiles(slug) => Some(lib_handle_verify(m, slug, g_tea_task_group.val is Some(_)))
    SelectRow(slug) => Some(({ ..m, sel_slug: slug }, @cmd.none))
    MoveSel(d) => {
      if (m.route != "discover" && m.route != "library") || m.modal != "" {
        Some((m, @cmd.none))
      } else {
        let l = if m.route == "library" { filter_library(m) } else { filter_discover(m) }
        if l.length() == 0 {
          Some(({ ..m, sel_slug: "" }, @cmd.none))
        } else {
          let mut cur = -1
          for i = 0; i < l.length(); i = i + 1 {
            if l[i].slug == m.sel_slug {
              cur = i
            }
          }
          let mut nxt = if cur < 0 {
            if d >= 0 { 0 } else { l.length() - 1 }
          } else {
            cur + d
          }
          if nxt < 0 {
            nxt = 0
          } else if nxt >= l.length() {
            nxt = l.length() - 1
          }
          let next_lim = if m.route == "discover" && nxt + 1 > m.discover_limit { nxt + 1 } else { m.discover_limit }
          let m2 : Model = { ..m, sel_slug: l[nxt].slug, discover_limit: next_lim }
          let m_snap = m2
          let cmd = after_render_session(fn(s) {
            ensure_row_visible(s, m_snap)
            if !s.text_input_focused() {
              let _ = s.focus_id(row_dom_id(m_snap, m_snap.sel_slug))
            }
            ()
          })
          Some((m2, cmd))
        }
      }
    }
    OpenSel => {
      if m.sel_slug != "" && m.modal == "" {
        Some(open_detail_result(m, m.sel_slug))
      } else {
        Some((m, @cmd.none))
      }
    }
    OpenDetail(slug) => Some(open_detail_result(m, slug))
    GoBack => Some(go_back_result(m))
    Nav(r) => {
      let from = if m.route == "detail" { m.from } else { m.route }
      let m_tmp : Model = {
        ..m,
        route: r,
        from,
        query: "",
        cat: "all",
        plat: "all",
        modal: "",
        sort_open: false,
        verify_text: "",
      }
      let m2 : Model = { ..m_tmp, sel_slug: first_filtered_slug(m_tmp) }
      Some((m2, scroll_view_top_cmd()))
    }
    OpenInstall(slug, pid) => {
      let proj_id = if pid != "" {
        pid
      } else {
        match pick_rec(slug) {
          Some(p) => p.id
          None => ""
        }
      }
      let target_repo = rel_repo_for_pid(slug, proj_id)
      let (m_rel, fetch_cmd) = rel_fetch_start(m, target_repo)
      let m2 : Model = {
        ..m_rel,
        modal: "install",
        modal_slug: slug,
        modal_pid: proj_id,
        sort_open: false,
        mfocus: 1,
      }
      let save_opener = now_session(fn(s) {
        g_return_focus_id.val = match s.focused() {
          Some(id) => id
          None => ""
        }
      })
      let m_snap = m2
      let focus_btn = after_render_session(fn(s) {
        if m_snap.modal != "" {
          let _ = s.focus_id(modal_btn_id(m_snap.modal, m_snap.mfocus))
        }
        ()
      })
      Some((m2, @cmd.batch([save_opener, focus_btn, fetch_cmd])))
    }
    OpenUninstall(slug) => {
      let m2 : Model = {
        ..m,
        modal: "uninstall",
        modal_slug: slug,
        modal_pid: "",
        sort_open: false,
        mfocus: 0,
      }
      let save_opener = now_session(fn(s) {
        g_return_focus_id.val = match s.focused() {
          Some(id) => id
          None => ""
        }
      })
      let m_snap = m2
      let focus_btn = after_render_session(fn(s) {
        if m_snap.modal != "" {
          let _ = s.focus_id(modal_btn_id(m_snap.modal, m_snap.mfocus))
        }
        ()
      })
      Some((m2, @cmd.batch([save_opener, focus_btn])))
    }
    ModalTab(_shift) => {
      if m.modal == "" {
        Some((m, @cmd.none))
      } else {
        let next = if m.mfocus == 0 { 1 } else { 0 }
        let m2 : Model = { ..m, mfocus: next }
        let m_snap = m2
        let cmd = after_render_session(fn(s) {
          if m_snap.modal != "" {
            let _ = s.focus_id(modal_btn_id(m_snap.modal, m_snap.mfocus))
          }
          ()
        })
        Some((m2, cmd))
      }
    }
    ModalEnter => {
      if m.modal == "" {
        Some((m, @cmd.none))
      } else if m.modal == "proto_install" {
        if m.mfocus == 0 {
          Some(close_modal_with_focus(m))
        } else {
          Some(sp_confirm_download(m, emit))
        }
      } else if m.mfocus == 0 {
        Some(close_modal_with_focus(m))
      } else if m.modal == "install" {
        Some(confirm_download_result(m, emit))
      } else {
        Some(confirm_uninstall_result(m))
      }
    }
    CloseModal => Some(close_modal_with_focus(m))
    EscapeKey => {
      if m.modal != "" {
        Some(close_modal_with_focus(m))
      } else if m.route == "detail" {
        Some(go_back_result(m))
      } else {
        Some((m, @cmd.none))
      }
    }
    ConfirmDownload => Some(confirm_download_result(m, emit))
    ConfirmProtoDownload => Some(sp_confirm_download(m, emit))
    CancelProtoModal => Some(close_modal_with_focus(m))
    ToggleProtoRegister => Some(sp_toggle_register(m))
    ConfirmUninstall => Some(confirm_uninstall_result(m))
    PlayAction(slug) => Some(lib_handle_play(m, slug, g_tea_task_group.val is Some(_)))
    ExpireToast(seq) => {
      if m.toast_seq == seq {
        Some(({ ..m, toast: "" }, @cmd.none))
      } else {
        Some((m, @cmd.none))
      }
    }
    DlTick => {
      let (m_dl, dl_cmd) = dlb_tick(m, @ui.now_ms().to_int(), emit)
      let (m_lib, lib_cmd) = lib_pump(m_dl)
      let (m_sp, sp_cmd) = sp_tick(m_lib, emit)
      Some((m_sp, @cmd.batch([dl_cmd, lib_cmd, sp_cmd])))
    }
    DlOp(id, op) => Some(dlb_op_result(m, id, op, emit))
    DlSlotBound(id, slot) => Some(dlb_slot_bound(m, id, slot))
    DlResumeResolved(ids) => Some((dlb_resume_resolved(m, ids), @cmd.none))
    SetLimitKbps(kbps) => {
      let kb = if kbps < 0 { 0 } else { kbps }
      let m2 : Model = { ..m, limit_kbps: kb, dl_save_seq: m.dl_save_seq + 1 }
      Some((m2, @cmd.custom_cmd(fn(_sched) { dlc_engine_set_limit_kbps(g_app_dl_engine, kb) })))
    }
    ClearDoneDls => {
      let (m_d, slots) = dlb_clear_done_result(m)
      Some((push_toast(m_d, "已清除已完成的下载记录"), dlb_remove_slots_cmd(slots)))
    }
    ShowPath(slug) => {
      let dir = match find_inst(m.installed, slug) {
        Some(it) => cs_inst_dir_text(it.dir)
        None => {
          let mut found_d = ""
          for d in m.dls {
            if d.slug == slug && d.dir != "" {
              found_d = d.dir
            }
          }
          if found_d != "" { found_d } else { cs_default_download_dir() }
        }
      }
      Some((push_toast(m, "路径：" + dir), @cmd.none))
    }
    LoadMoreDiscover =>
      Some(({ ..m, discover_limit: m.discover_limit + 60 }, @cmd.none))
    SelectRelTag(tag) =>
      match rel_find_release_by_tag(m.releases, tag) {
        Some(_) =>
          Some(({ ..m, rel_sel_tag: tag, rel_sel_asset_url: rel_asset_url_for_tag(m.releases, tag, prefer_windows=m.prefer_windows) }, @cmd.none))
        None => Some((m, @cmd.none))
      }
    SelectRelAsset(url) => {
      let mut ok = false
      match rel_selected_release(m) {
        Some(rel) =>
          for a in rel.assets {
            if a.url == url {
              ok = true
            }
          }
        None => ()
      }
      if ok {
        Some(({ ..m, rel_sel_asset_url: url }, @cmd.none))
      } else {
        Some((m, @cmd.none))
      }
    }
    RetryRelFetch => Some(rel_fetch_start(m, m.rel_repo, force=true))
    OpenRelWeb(url) => Some(rel_open_web_result(m, url))
    _ => None
  }
  match out {
    Some((m2, cmd)) => {
      let m3 : Model = match msg {
        ToggleSortMenu => m2
        SortMenuStep(_) => m2
        _ => { ..m2, sort_open: false }
      }
      let m3_clean = if m3.modal == "" { sp_clear_proto_fields(m3) } else { m3 }
      Some((m3_clean, with_toast_timer(m, m3_clean, cmd, emit)))
    }
    None => None
  }
}

/// Ant Design Message global feedback: top-center floating card above content
/// (z-index above modal mask), status icon + 14px text, auto-dismiss in 3s,
/// pointer-events disabled so it never blocks clicks or shifts layout.
fn toast_slot_view(m : Model) -> @html.Html {
  if m.toast == "" {
    @html.nothing
  } else {
    let is_ok = m.toast.contains("完成") || m.toast.contains("最新") || m.toast.contains("已清除") || m.toast.contains("校验通过")
    let ic_name = if is_ok { "check" } else if m.toast.contains("路径") { "folder" } else { "info" }
    let ic_col = if is_ok { ok_c() } else { accent2() }
    @html.div(
      style=sty()
        .absolute().top(74.0).left(0.0).width_dim(@style.Dim::pct(100.0))
        .z_index(120).flex_row().justify(@style.Justify::Center)
        .pointer_events(false),
      id="toast-slot",
      attrs=@html.Attrs::build(),
      [
        @html.div(
          style=sty()
            .max_width(640.0).min_height(40.0).shrink(0.0)
            .flex_row().align(@style.Align::Center).gap(8.0)
            .padding(@style.Edge::trbl(8.0, 16.0, 8.0, 16.0)).radius(8.0)
            .bg(c(0x222834)).border(bside(1.0, bcol2(), 8.0))
            .shadow(@style.Shadow::new(x=0.0, y=8.0, blur=24.0, spread=-6.0, color=ca(0, 0.45)))
            .font_size(ui_font_sz(14.0)).font_weight(400.0).color(txt1())
            .white_space(@style.WhiteSpace::NoWrap)
            .text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden)
            .pointer_events(false)
            .animation(@style.Animation::new(
              @style.Keyframes::new("toast-in", [
                (0.0, sty().opacity(0.0).translate(0.0, -6.0)),
                (1.0, sty().opacity(1.0).translate(0.0, 0.0)),
              ]),
              150,
            )),
          id="toast-pill",
          attrs=@html.Attrs::build(),
          [
            icon_c("toast-ic", ic_name, ic_col, 16.0, 2.0, false),
            @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap).overflow(@style.Overflow::Hidden).text_overflow(@style.TextOverflow::Ellipsis), m.toast),
          ],
        ),
      ],
    )
  }
}

/// Compact sort dropdown with a real open state, checkmark on the active option,
/// Escape/outside-safe closing and keyboard support.
fn ux_sort_select_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let btn_st = sty()
    .flex_row().align(@style.Align::Center).justify(@style.Justify::SpaceBetween).gap(12.0)
    .height(34.0).padding(@style.Edge::trbl(0.0, 12.0, 0.0, 12.0)).radius(8.0)
    .bg(ca(0xffffff, if m.sort_open { 0.07 } else { 0.04 }))
    .border(bside(1.0, if m.sort_open { ca(0x4096ff, 0.8) } else { bcol2() }, 8.0))
    .font_size(ui_font_sz(14.0)).font_weight(400.0).color(txt1()).shrink(0.0)
    .white_space(@style.WhiteSpace::NoWrap)
    .hover(sty().border(bside(1.0, accent(), 8.0)))
    .focus(ux_focus_ring())
  let btn = @html.div(
    style=btn_st,
    id="sort-box",
    attrs=plain_click_attrs(emit, Msg::ToggleSortMenu)
      .tabindex(0)
      .aria_label("排序方式")
      .set_bool("aria-expanded", m.sort_open)
      .title("选择列表排序方式（展开后 ↑↓ 切换，Enter 确认，Esc 关闭）"),
    [
      @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), sort_select_label(m.sort)),
      chevron_down("sort-chev", txt3(), 12.0),
    ],
  )
  let wrap_kids : Array[@html.Html] = [btn]
  if m.sort_open {
    let opts = [
      ("stars", sort_select_label("stars")),
      ("updated", sort_select_label("updated")),
      ("playable", sort_select_label("playable")),
    ]
    let items : Array[@html.Html] = []
    for o in opts {
      let v = o.0
      let lbl = o.1
      let on = m.sort == v
      let ist = sty()
        .flex_row().align(@style.Align::Center).justify(@style.Justify::SpaceBetween).gap(12.0)
        .height(36.0).padding(@style.Edge::trbl(0.0, 10.0, 0.0, 10.0)).radius(6.0)
        .bg(if on { ca(0x1677ff, 0.18) } else { @style.Color::transparent() })
        .hover(sty().bg(ca(0xffffff, 0.06)))
        .font_size(ui_font_sz(14.0)).font_weight(400.0)
        .color(if on { accent2() } else { txt1() })
        .white_space(@style.WhiteSpace::NoWrap)
      let right_ic = if on {
        icon_c("sort-ok-" + v, "check", accent2(), 14.0, 2.0, false)
      } else {
        @html.div(style=sty().width(14.0).height(14.0), [@html.nothing])
      }
      items.push(
        @html.div(
          style=ist,
          id="sort-opt-" + v,
          attrs=plain_click_attrs(emit, Msg::SetSort(v)).aria_label(lbl),
          [@html.div(style=sty(), lbl), right_ic],
        ),
      )
    }
    wrap_kids.push(
      @html.div(
        id="sort-menu",
        style=sty()
            .absolute().right(0.0).top(40.0).width(208.0).z_index(60)
            .flex_col().gap(4.0).padding(@style.Edge::all(4.0)).radius(8.0)
            .bg(c(0x222834)).border(bside(1.0, bcol2(), 8.0))
            .shadow(@style.Shadow::new(x=0.0, y=12.0, blur=32.0, spread=-8.0, color=ca(0, 0.55))),
        attrs=@html.Attrs::build().stop_propagation().aria_label("排序选项"),
        items,
      ),
    )
  }
  @html.div(style=sty().relative().z_index(60).shrink(0.0), id="sort-wrap", wrap_kids)
}

/// Fixed, non-scrolling discover filter bar above `#view`: result count, active
/// one-click reset, sort menu, wrapping category and platform chips. Filter
/// controls never scroll out of reach and chips never clip horizontally.
fn discover_filter_bar_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let list = filter_discover(m)
  let filtering = m.query.trim().length() > 0 || m.cat != "all" || m.plat != "all"
  // Proximity (Ant Design): title + count form one group (8px apart), shortcut
  // hint and controls sit on the far right separated by flexible space.
  let title_group = @html.div(
    style=sty().flex_row().align(@style.Align::Center).gap(12.0).shrink(0.0),
    [
      @html.div(style=sty().font_size(ui_font_sz(20.0)).font_weight(600.0).white_space(@style.WhiteSpace::NoWrap), "全部游戏"),
      @html.div(
        style=sty().font_size(ui_font_sz(12.0)).font_weight(400.0).color(txt2()).white_space(@style.WhiteSpace::NoWrap)
          .bg(ca(0xffffff, 0.05)).padding(@style.Edge::trbl(2.0, 8.0, 2.0, 8.0)).radius(6.0),
        if filtering { "找到 " + list.length().to_string() + " 款（共 " + count_games_str + " 款）" } else { list.length().to_string() + " 款游戏" },
      ),
    ],
  )
  let row1_kids : Array[@html.Html] = [title_group]
  row1_kids.push(@html.div(style=sty().grow(1.0), [@html.nothing]))
  row1_kids.push(
    @html.div(
      style=sty().font_size(ui_font_sz(12.0)).color(txt3()).white_space(@style.WhiteSpace::NoWrap).shrink(1.0)
        .text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
      "↑↓ 选择 · Enter 详情 · / 搜索 · Esc 清除",
    ),
  )
  if filtering {
    row1_kids.push(
      btn_view("reset-filters", "重置筛选", "x", "ghost", 32.0, 14.0, emit, Msg::ClearQuery, m),
    )
  }
  row1_kids.push(ux_sort_select_view(m, emit))
  let row1 = @html.div(style=sty().relative().z_index(50).flex_row().align(@style.Align::Center).gap(12.0), row1_kids)

  // Both chip rows share a fixed-width prefix label so chips start at the exact
  // same left x coordinate (Alignment principle).
  let cat_kids : Array[@html.Html] = [
    @html.div(style=sty().width(32.0).font_size(ui_font_sz(12.0)).color(txt3()).shrink(0.0).white_space(@style.WhiteSpace::NoWrap), "分类"),
    chip_view("chip-cat-all", "全部", all_games.length(), false, m.cat == "all", emit, Msg::SetCat("all")),
  ]
  for cat in all_cats {
    cat_kids.push(chip_view("chip-cat-" + cat.id, cat.label, cat.n, false, m.cat == cat.id, emit, Msg::SetCat(cat.id)))
  }
  let cat_row = @html.div(style=sty().relative().z_index(1).flex_row().align(@style.Align::Center).wrap().gap(8.0).margin(@style.Edge::trbl(12.0, 0.0, 0.0, 0.0)), cat_kids)

  let plat_kids : Array[@html.Html] = [
    @html.div(style=sty().width(32.0).font_size(ui_font_sz(12.0)).color(txt3()).shrink(0.0).white_space(@style.WhiteSpace::NoWrap), "平台"),
    chip_view("chip-plat-all", "全部平台", -1, true, m.plat == "all", emit, Msg::SetPlat("all")),
  ]
  for p in all_plats {
    plat_kids.push(chip_view("chip-plat-" + p.id, p.label, -1, true, m.plat == p.id, emit, Msg::SetPlat(p.id)))
  }
  let plat_row = @html.div(
    style=sty().relative().z_index(1).flex_row().align(@style.Align::Center).wrap().gap(8.0).margin(@style.Edge::trbl(8.0, 0.0, 0.0, 0.0)),
    plat_kids,
  )

  @html.div(
    id="discover-toolbar",
    style=sty()
      .relative().z_index(30).shrink(0.0).flex_col()
      .padding(@style.Edge::trbl(12.0, 24.0, 12.0, 24.0))
      .bg(c(0x090b10)).border(bper(0.0, 0.0, 1.0, 0.0, bcol())),
    [row1, cat_row, plat_row],
  )
}

/// Ergonomic list row: aligned columns for fast vertical scanning (cover |
/// title+blurb+concise meta | aligned status/version column | always-visible
/// star and action buttons). Selected/hovered state is one shared highlight.
fn ux_list_row_view(g : PGame, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let inst = find_inst(m.installed, g.slug)
  let upd = is_upd_g(m, g.slug)
  let act = game_action(inst, upd)
  let sel = m.sel_slug == g.slug
  let row_st0 = sty()
    .flex_row().align(@style.Align::Center).gap(16.0)
    .padding(@style.Edge::trbl(12.0, 16.0, 12.0, 16.0)).radius(12.0)
    .bg(if sel { ca(0x1677ff, 0.14) } else { ca(0xffffff, 0.02) })
    .border(bside(1.0, if sel { ca(0x4096ff, 0.65) } else { bcol() }, 12.0))
    .focus(ux_focus_ring())
    .transition([
      @style.Transition::new("background-color", 90),
      @style.Transition::new("border-color", 90),
    ])
  let st = if sel { row_st0 } else { row_st0.hover(sty().bg(ca(0x4096ff, 0.12)).border(bside(1.0, ca(0x4096ff, 0.45), 12.0))) }

  let title_row = @html.div(
    style=sty().flex_row().align(@style.Align::Baseline).gap(10.0)
      .white_space(@style.WhiteSpace::NoWrap).overflow(@style.Overflow::Hidden),
    [
      @html.div(style=sty().font_size(ui_font_sz(16.0)).font_weight(500.0).color(txt1()).white_space(@style.WhiteSpace::NoWrap), g.title_zh),
      @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).white_space(@style.WhiteSpace::NoWrap).overflow(@style.Overflow::Hidden).text_overflow(@style.TextOverflow::Ellipsis), g.title_en),
    ],
  )
  let blurb = @html.div(
    style=sty().font_size(ui_font_sz(14.0)).color(txt2()).margin(mt(4.0))
      .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
    g.blurb,
  )
  let meta_line = @html.div(
    style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(4.0))
      .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
    g.year.to_string() + " 年  ·  " + g.projects_n.to_string() + " 个项目  ·  " + platform_summary(g.platforms),
  )
  let main_col = @html.div(
    style=sty().flex_col().grow(1.0).shrink(1.0).basis(@style.Dim::px(0.0)).min_width(0.0),
    [title_row, blurb, meta_line],
  )

  let status_kids : Array[@html.Html] = [status_pill("lsp-" + g.slug, g.status)]
  if upd {
    status_kids.push(upd_badge("lub-" + g.slug, "可更新", true))
  } else {
    let vt = match inst {
      Some(it) => it.version
      None => "未安装"
    }
    status_kids.push(
      @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).white_space(@style.WhiteSpace::NoWrap), vt),
    )
  }
  let status_col = @html.div(
    style=sty().width(112.0).shrink(0.0).flex_col().align(@style.Align::Start).gap(4.0),
    status_kids,
  )

  let act_msg = if act.1 == "play" { Msg::PlayAction(g.slug) } else { Msg::OpenInstall(g.slug, "") }
  let act_col = @html.div(
    style=sty().flex_row().align(@style.Align::Center).gap(12.0).shrink(0.0),
    [
      star_btn("lstar-" + g.slug, g.slug, 36.0, str_arr_has(m.starred, g.slug), 1.0, emit, m, blur=false),
      btn_view("lbtn-" + g.slug, act.0, act.2, "ghost", 32.0, 14.0, emit, act_msg, m),
    ],
  )

  // Roving tabindex on rows: Tab stops on the active row once rather than
  // requiring 54 Tab presses to walk the whole list; arrows move inside it.
  let row_attrs = @html.Attrs::build()
    .on_click(fn(_ev) { emit(Msg::OpenDetail(g.slug)) })
    .tabindex(if sel { 0 } else { -1 })
    .aria_label("游戏：" + g.title_zh + "，回车查看详情")
  @html.div(
    id="lrow-" + g.slug,
    style=st,
    attrs=row_attrs,
    [
      cover_canvas("lcov-" + g.slug, g.cover, 0.5, 0.5, 1.0, sty().width(128.0).height(72.0).radius(8.0).border(bside(1.0, bcol(), 8.0)).shrink(0.0).overflow(@style.Overflow::Hidden)),
      main_col,
      status_col,
      act_col,
    ],
  )
}
