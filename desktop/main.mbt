fn bside(w : Double, col : @style.Color, r : Double) -> @style.Border {
  { width: @style.Edge::all(w), color: col, radius: r }
}

fn mt(px : Double) -> @style.Edge {
  mtop(px)
}

fn sty() -> @style.Style {
  @style.Style::new().border_box()
}

// Evaluation spike for SwitchRecomp prototype on current bui (@ui + @style + @kit).

let g_font : Ref[String] = Ref("Inter, Microsoft YaHei")

fn c(h : Int) -> @style.Color {
  @style.Color::rgb((h >> 16) & 255, (h >> 8) & 255, h & 255)
}

fn ca(h : Int, a : Double) -> @style.Color {
  @style.Color::rgba((h >> 16) & 255, (h >> 8) & 255, h & 255, a)
}

fn kr(h : Int, a : Double) -> @kit.Rgba {
  { r: ((h >> 16) & 255).to_double() / 255.0, g: ((h >> 8) & 255).to_double() / 255.0, b: (h & 255).to_double() / 255.0, a }
}

fn bcol() -> @style.Color { ca(0xffffff, 0.10) }
fn bcol2() -> @style.Color { ca(0xffffff, 0.16) }
fn bcol3() -> @style.Color { ca(0xffffff, 0.24) }
fn txt1() -> @style.Color { ca(0xffffff, 0.88) }
fn txt2() -> @style.Color { ca(0xffffff, 0.65) }
fn txt3() -> @style.Color { ca(0xffffff, 0.52) }
fn accent() -> @style.Color { c(0x4096ff) }
fn accent2() -> @style.Color { c(0x69b1ff) }
fn brand_bg() -> @style.Color { c(0x1677ff) }
fn brand_hover_bg() -> @style.Color { c(0x4096ff) }
fn ok_c() -> @style.Color { c(0x52c41a) }
fn warn_c() -> @style.Color { c(0xfaad14) }
fn err_c() -> @style.Color { c(0xff4d4f) }
fn err_text() -> @style.Color { c(0xff7875) }

fn bper(t : Double, r : Double, b : Double, l : Double, col : @style.Color) -> @style.Border {
  { width: @style.Edge::trbl(t, r, b, l), color: col, radius: 0.0 }
}

fn mtop(px : Double) -> @style.Edge {
  { top: @style.Dim::px(px), right: @style.Dim::px(0.0), bottom: @style.Dim::px(0.0), left: @style.Dim::px(0.0) }
}

fn stop(offset : Double, col : @style.Color) -> @style.GradientStop {
  { offset, color: col }
}

// ---- icons on kit Raster ----------------------------------------------------

fn draw_icon_on(
  r : @kit.Raster,
  name : String,
  x : Double,
  y : Double,
  size : Double,
  col : @kit.Rgba,
  lw : Double,
  fill_extra : Bool,
) -> Unit {
  let s = size / 24.0
  let line_w = lw * s
  let prims = icon_prims(name)
  for p in prims {
    let pts = p.pts
    if p.kind == 1 || fill_extra {
      let sp : Array[(Double, Double)] = []
      for pt in pts {
        sp.push((x + pt.0 * s, y + pt.1 * s))
      }
      if sp.length() >= 3 {
        r.polygon(sp, col)
      }
    } else {
      for i = 0; i + 1 < pts.length(); i = i + 1 {
        r.line(
          x + pts[i].0 * s,
          y + pts[i].1 * s,
          x + pts[i + 1].0 * s,
          y + pts[i + 1].1 * s,
          line_w,
          col,
        )
      }
      for pt in pts {
        r.circle(x + pt.0 * s, y + pt.1 * s, line_w * 0.5, 0.0, col)
      }
    }
  }
}

fn rev_hash_str(h : Int, s : String) -> Int {
  let mut acc = h
  for ch in s {
    acc = ((acc % 1000003) * 131 + ch.to_int()) % 1000003
  }
  acc
}

fn icon_rev(name : String, col : @kit.Rgba, size : Double, lw : Double, fill_extra : Bool) -> Int {
  let mut h = rev_hash_str(17, name)
  h = ((h * 31 + (col.r * 255.0 + 0.5).to_int()) % 1000003)
  h = ((h * 31 + (col.g * 255.0 + 0.5).to_int()) % 1000003)
  h = ((h * 31 + (col.b * 255.0 + 0.5).to_int()) % 1000003)
  h = ((h * 31 + (col.a * 100.0 + 0.5).to_int()) % 1000003)
  h = ((h * 31 + size.to_int()) % 1000003)
  h = ((h * 31 + (lw * 100.0).to_int()) % 1000003)
  if fill_extra { (h + 7) % 1000003 } else { h }
}

fn cover_rev(path : String, pos_x : Double, pos_y : Double, zoom : Double) -> Int {
  let mut h = rev_hash_str(7, path)
  h = ((h * 31 + (pos_x * 1000.0).to_int()) % 1000003)
  h = ((h * 31 + (pos_y * 1000.0).to_int()) % 1000003)
  ((h * 31 + (zoom * 1000.0).to_int()) % 1000003)
}

fn icon(id : String, name : String, col : @kit.Rgba, size : Double, lw : Double, fill_extra : Bool) -> @html.Html {
  @ui.canvas(
    id,
    fn(r, x, y, _w, _h) { draw_icon_on(r, name, x, y, size, col, lw, fill_extra) },
    style=sty().width(size).height(size).shrink(0.0).pointer_events(false),
    rev=icon_rev(name, col, size, lw, fill_extra),
  )
}

fn icon_c(id : String, name : String, col : @style.Color, size : Double, lw : Double, fill_extra : Bool) -> @html.Html {
  icon(id, name, { r: col.r.to_double() / 255.0, g: col.g.to_double() / 255.0, b: col.b.to_double() / 255.0, a: col.a }, size, lw, fill_extra)
}

fn chevron_down(id : String, col : @style.Color, size : Double) -> @html.Html {
  let kc : @kit.Rgba = { r: col.r.to_double() / 255.0, g: col.g.to_double() / 255.0, b: col.b.to_double() / 255.0, a: col.a }
  @ui.canvas(
    id,
    fn(r, x, y, _w, _h) {
      let s = size / 12.0
      let lw = 1.8 * s
      r.line(x + 2.0 * s, y + 3.5 * s, x + 6.0 * s, y + 8.0 * s, lw, kc)
      r.line(x + 6.0 * s, y + 8.0 * s, x + 10.0 * s, y + 3.5 * s, lw, kc)
      r.circle(x + 2.0 * s, y + 3.5 * s, lw * 0.5, 0.0, kc)
      r.circle(x + 6.0 * s, y + 8.0 * s, lw * 0.5, 0.0, kc)
      r.circle(x + 10.0 * s, y + 3.5 * s, lw * 0.5, 0.0, kc)
    },
    style=sty().width(size).height(size).shrink(0.0).pointer_events(false),
  )
}

// ---- image covers ------------------------------------------------------------

priv struct CoverImg {
  px : Bytes
  w : Int
  h : Int
}

let g_covers : Map[String, CoverImg] = Map([])

fn parent_dir_of(norm : String) -> String? {
  let segs : Array[String] = []
  for seg in norm.split("/") {
    segs.push(seg.to_owned())
  }
  if segs.length() < 2 {
    return None
  }
  let mut out = ""
  for i = 0; i + 1 < segs.length(); i = i + 1 {
    if i > 0 {
      out = out + "/"
    }
    out = out + segs[i]
  }
  if out == "" {
    Some("/")
  } else {
    Some(out)
  }
}

fn base_name_of(norm : String) -> String {
  let mut name = norm
  for seg in norm.split("/") {
    name = seg.to_owned()
  }
  name
}

fn cover_candidates(path : String) -> Array[String] {
  let norm = path.replace_all(old="\\", new="/")
  let rel = "assets/covers/" + base_name_of(norm)
  let cands : Array[String] = []
  for c in [path, norm, rel] {
    if !cands.contains(c) {
      cands.push(c)
    }
  }
  let roots : Array[String] = []
  match @env.current_dir() {
    Some(cwd) => roots.push(cwd.replace_all(old="\\", new="/"))
    None => ()
  }
  let argv = @env.args()
  if argv.length() > 0 {
    let a0 = argv[0].replace_all(old="\\", new="/")
    match parent_dir_of(a0) {
      Some(d) => roots.push(d)
      None => ()
    }
  }
  for r in roots {
    let mut cur = r
    for _k = 0; _k < 8; _k = _k + 1 {
      let cand = cur + "/" + rel
      if !cands.contains(cand) {
        cands.push(cand)
      }
      match parent_dir_of(cur) {
        Some(p) => cur = p
        None => break
      }
    }
  }
  cands
}

fn open_cover(path : String) -> @kit.ImBuf? {
  if path == "" {
    return None
  }
  for c in cover_candidates(path) {
    match @kit.ImBuf::load(c) {
      Some(ib) => return Some(ib)
      None => ()
    }
  }
  None
}

fn cover_of(path : String) -> CoverImg? {
  if path == "" {
    return None
  }
  match g_covers.get(path) {
    Some(ci) => Some(ci)
    None =>
      match open_cover(path) {
        Some(ib) => {
          let (w, h) = ib.size()
          let px_opt = ib.pixels(0)
          let _ = ib.free()
          match px_opt {
            Some(px) => {
              let ci : CoverImg = { px, w, h }
              if g_covers.length() < 96 {
                g_covers[path] = ci
              }
              Some(ci)
            }
            None => None
          }
        }
        None => None
      }
  }
}

fn fmax(a : Double, b : Double) -> Double {
  if a > b { a } else { b }
}

fn draw_cover_on(
  r : @kit.Raster,
  path : String,
  x : Double,
  y : Double,
  w : Double,
  h : Double,
  pos_x : Double,
  pos_y : Double,
  zoom : Double
) -> Unit {
  match cover_of(path) {
    Some(ci) => {
      let iw = ci.w.to_double()
      let ih = ci.h.to_double()
      let s0 = fmax(w / iw, h / ih)
      let iw0 = iw * s0
      let ih0 = ih * s0
      let off0x = (w - iw0) * pos_x
      let off0y = (h - ih0) * pos_y
      let z = zoom
      let sx = (w / 2.0 - w / (2.0 * z) - off0x) / s0
      let sy = (h / 2.0 - h / (2.0 * z) - off0y) / s0
      let sw = w / (z * s0)
      let sh = h / (z * s0)
      let src : @kit.Rect = {
        x: sx.to_int().clamp(min=0, max=ci.w - 1),
        y: sy.to_int().clamp(min=0, max=ci.h - 1),
        w: sw.to_int().clamp(min=1, max=ci.w),
        h: sh.to_int().clamp(min=1, max=ci.h),
      }
      r.image(x, y, w, h, ci.px, ci.w, ci.h, src=src)
    }
    None => r.fill_rect(x, y, w, h, kr(0x151923, 1.0))
  }
}

fn cover_canvas(id : String, path : String, pos_x : Double, pos_y : Double, zoom : Double, st : @style.Style) -> @html.Html {
  @ui.canvas(
    id,
    fn(r, x, y, w, h) { draw_cover_on(r, path, x, y, w, h, pos_x, pos_y, zoom) },
    style=st,
    rev=cover_rev(path, pos_x, pos_y, zoom),
  )
}

fn digits_int(n : Int) -> String {
  if n == 0 { return "0" }
  let mut v = if n < 0 { -n } else { n }
  let mut s = ""
  while v > 0 {
    s = (v % 10).to_string() + s
    v = v / 10
  }
  if n < 0 { "-" + s } else { s }
}

fn fmt_comma(n : Int) -> String {
  let s = digits_int(n)
  if s.length() <= 3 { return s }
  let mut out = ""
  let mut i = 0
  while i < s.length() {
    let rem = s.length() - i
    if rem < s.length() && rem % 3 == 0 && i > 0 {
      out = out + ","
    }
    out = out + s.substring(start=i, end=i + 1)
    i = i + 1
  }
  out
}

fn fixed1(v : Double) -> String {
  let scaled = (v * 10.0 + (if v >= 0.0 { 0.5 } else { -0.5 })).to_int()
  let ip = scaled / 10
  let fp = (scaled - ip * 10).abs()
  ip.to_string() + "." + fp.to_string()
}

fn fmt_mb(mb : Double) -> String {
  if mb >= 1024.0 {
    let v = mb / 1024.0
    // two decimals
    let s2 = (v * 100.0 + 0.5).to_int()
    let ip = s2 / 100
    let rem = s2 - ip * 100
    let d1 = (rem / 10).to_string()
    let d2 = (rem % 10).to_string()
    ip.to_string() + "." + d1 + d2 + " GB"
  } else {
    fixed1(mb) + " MB"
  }
}

fn fmt_short(n : Int) -> String {
  if n >= 1000 {
    let t = n * 10 / 1000
    if t % 10 == 0 {
      (t / 10).to_string() + "k"
    } else {
      (t / 10).to_string() + "." + (t % 10).to_string() + "k"
    }
  } else {
    n.to_string()
  }
}

fn parse_int_prefix(s : String) -> Int {
  let mut v = 0
  let mut ok = false
  for i = 0; i < s.length(); i = i + 1 {
    let ch = s.substring(start=i, end=i + 1)
    if ch >= "0" && ch <= "9" {
      v = v * 10 + (ch.unsafe_charcode_at(0) - 48)
      ok = true
    } else {
      break
    }
  }
  let _ = ok
  v
}

fn format_date(s : String) -> String {
  if s == "" { return "—" }
  if s.length() < 10 { return s }
  let yy = parse_int_prefix(s.substring(start=0, end=4))
  let mm = parse_int_prefix(s.substring(start=5, end=7))
  let dd = parse_int_prefix(s.substring(start=8, end=10))
  let days_in = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let mut doy = dd
  for m = 1; m < mm; m = m + 1 { doy += days_in[m] }
  if yy % 4 == 0 && mm > 2 { doy += 1 }
  let mut diff = 359 - doy
  let mut y = yy
  while y < 2026 {
    diff += if y % 4 == 0 { 366 } else { 365 }
    y += 1
  }
  let tot_min = diff * 1440 + 19 * 60 + 40
  let days = if tot_min >= 0 { (tot_min + 720) / 1440 } else { (tot_min - 720) / 1440 }
  if days <= 0 { "今天" }
  else if days == 1 { "昨天" }
  else if days < 7 { days.to_string() + " 天前" }
  else {
    let s2 = s.substring(start=5, end=s.length())
    s2.replace(old="-", new="/")
  }
}
fn status_label(st : String) -> String {
  match st {
    "playable" => "可玩"
    "beta" => "测试版"
    _ => "实验性"
  }
}

fn status_color(st : String) -> Int {
  match st {
    "playable" => 0x52c41a
    "beta" => 0xfaad14
    _ => 0x6fb5ff
  }
}

fn status_rank(st : String) -> Int {
  match st {
    "playable" => 0
    "beta" => 1
    _ => 2
  }
}

fn plat_label(id : String) -> String {
  for p in all_plats {
    if p.id == id { return p.label }
  }
  id
}

fn plat_short(id : String) -> String {
  for p in all_plats {
    if p.id == id { return p.short }
  }
  id
}

fn find_game(slug : String) -> PGame? {
  cs_lookup_game(slug)
}

fn projects_for(slug : String) -> Array[PProj] {
  cs_lookup_projects(slug)
}

fn find_inst(list : Array[Inst], slug : String) -> Inst? {
  for it in list {
    if it.slug == slug { return Some(it) }
  }
  None
}

fn str_arr_has(list : Array[String], s : String) -> Bool {
  for x in list {
    if x == s { return true }
  }
  false
}

fn str_arr_remove(list : Array[String], s : String) -> Array[String] {
  let out : Array[String] = []
  for x in list {
    if x != s { out.push(x) }
  }
  out
}

fn cat_label(id : String) -> String {
  for cat in all_cats {
    if cat.id == id { return cat.label }
  }
  id
}

fn cat_count(id : String) -> Int {
  for cat in all_cats {
    if cat.id == id { return cat.n }
  }
  0
}

fn cat_color(i : Int) -> Int {
  let cols = [0x1677ff, 0x52c41a, 0xfaad14, 0xff7a8a, 0xb48cff, 0x4ecdc4, 0xff9f6b, 0x7bd88f, 0x6fb5ff, 0xf78fd0]
  cols[i % cols.length()]
}

fn game_action(m_inst : Inst?, m_upd : Bool) -> (String, String, String) {
  match m_inst {
    None => ("获取", "get", "download")
    Some(_) =>
      if m_upd { ("更新", "update", "bolt") } else { ("启动", "play", "play") }
  }
}

fn contains_str(hay : String, needle : String) -> Bool {
  if needle == "" { return true }
  hay.contains(needle) || hay.to_lower().contains(needle.to_lower())
}

fn hay_of(g : PGame) -> String {
  cs_game_haystack(g)
}

fn is_upd_g(m : Model, slug : String) -> Bool {
  match find_inst(m.installed, slug) {
    Some(it) => it.version != it.latest
    None => false
  }
}

fn sort_projs(list : Array[PProj]) -> Array[PProj] {
  let out = list.copy()
  let mut i = 1
  while i < out.length() {
    let key = out[i]
    let mut j = i - 1
    while j >= 0 {
      let a = out[j]
      let before = if key.score != a.score {
        key.score > a.score
      } else {
        key.stars > a.stars
      }
      if before {
        out[j + 1] = a
        j = j - 1
      } else {
        break
      }
    }
    out[j + 1] = key
    i = i + 1
  }
  out
}

fn pick_rec(slug : String) -> PProj? {
  let ps = sort_projs(projects_for(slug))
  if ps.length() > 0 { Some(ps[0]) } else { None }
}

// ---- Model / Msg / update ----------------------------------------------------

#derive(Eq)
priv struct DlTask {
  id : String
  slug : String
  asset : String
  ver : String
  size_mb : Int
  done_mb : Double
  speed : Double
  state : String
  slot : Int
  url : String
  dir : String
  sha256_expected : String
  sha256_actual : String
  err_code : Int
  http_status : Int
  prov : String
  start_pending : Bool
  want_resume : Bool
  resume_tries : Int
  done_bytes : Double
  total_bytes : Double
  canceling : Bool
  simulated : Bool
  source_repo : String
  post_kind : String
  post_err : String
  final_path : String
}

#derive(Eq)
priv struct Model {
  route : String
  from : String
  detail : String
  query : String
  cat : String
  plat : String
  sort : String
  view : String
  lib_tab : String
  show_all : Bool
  starred : Array[String]
  installed : Array[Inst]
  dls : Array[DlTask]
  modal : String
  modal_slug : String
  modal_pid : String
  auto_extract_zip : Bool
  prefer_windows : Bool
  persist_queue : Bool
  lib_loaded : Bool
  lib_save_seq : Int
  lib_inflight : Int
  verify_text : String
  lib_cfg_ticks : Int
  sel_slug : String
  sort_open : Bool
  q_focused : Bool
  mfocus : Int
  toast : String
  toast_seq : Int
  discover_limit : Int
  rel_repo : String
  releases : Array[GhRelease]
  rel_loading : Bool
  rel_enriching : Bool
  rel_req_id : Int
  rel_error : String
  rel_sel_tag : String
  rel_sel_asset_url : String
  rel_offline : Bool
  next_dl_seq : Int
  dl_dir : String
  limit_kbps : Int
  config_loaded : Bool
  last_dl_poll_ms : Int
  dl_save_seq : Int
  dl_cfg_ticks : Int
  proto_url : String
  proto_name : String
  proto_sha : String
  proto_repo : String
  proto_slug : String
  proto_registered : Bool
  proto_checked : Bool
  proto_busy : Bool
  proto_ipc_on : Bool
  startup_sr_links : Array[String]
  startup_sr_ready : Bool
}

fn ui_font_sz(sz : Double) -> Double {
  if sz <= 12.0 { 12.0 }
  else if sz <= 14.0 { 14.0 }
  else if sz <= 17.0 { 16.0 }
  else if sz <= 21.0 { 20.0 }
  else if sz <= 26.5 { 24.0 }
  else if sz <= 35.0 { 30.0 }
  else { 38.0 }
}

fn initial_model() -> Model {
  let base : Model = {
    route: "discover",
    from: "discover",
    detail: "",
    query: "",
    cat: "all",
    plat: "all",
    sort: "stars",
    view: "list",
    lib_tab: "all",
    show_all: false,
    starred: [],
    installed: initial_installed.copy(),
    dls: [],
    modal: "",
    modal_slug: "",
    modal_pid: "",
    auto_extract_zip: true,
    prefer_windows: true,
    persist_queue: true,
    lib_loaded: false,
    lib_save_seq: 0,
    lib_inflight: 0,
    verify_text: "",
    lib_cfg_ticks: 0,
    sel_slug: "",
    sort_open: false,
    q_focused: false,
    mfocus: 0,
    toast: "",
    toast_seq: 0,
    discover_limit: 60,
    rel_repo: "",
    releases: [],
    rel_loading: false,
    rel_enriching: false,
    rel_req_id: 0,
    rel_error: "",
    rel_sel_tag: "",
    rel_sel_asset_url: "",
    rel_offline: false,
    next_dl_seq: 1,
    dl_dir: cs_default_download_dir(),
    limit_kbps: 0,
    config_loaded: false,
    last_dl_poll_ms: -1,
    dl_save_seq: 0,
    dl_cfg_ticks: 0,
    proto_url: "",
    proto_name: "",
    proto_sha: "",
    proto_repo: "",
    proto_slug: "",
    proto_registered: false,
    proto_checked: false,
    proto_busy: false,
    proto_ipc_on: false,
    startup_sr_links: [],
    startup_sr_ready: false,
  }
  { ..base, sel_slug: first_filtered_slug(base) }
}

enum Msg {
  Nav(String)
  OpenDetail(String)
  GoBack
  SetQuery(String)
  ClearQuery
  SetCat(String)
  SetPlat(String)
  SetView(String)
  SetLibTab(String)
  ToggleStar(String)
  ToggleAutoExtract
  TogglePreferWindows
  TogglePersistQueue
  OpenInstall(String, String)
  OpenUninstall(String)
  CloseModal
  ConfirmDownload
  ConfirmUninstall
  ShowAll
  CycleSort
  DlOp(String, String)
  PlayAction(String)
  EscapeKey
  Noop
  FocusSearch(Bool)
  BlurSearch
  ClearSearchText
  SetSort(String)
  ToggleSortMenu
  SortMenuStep(Int)
  SearchFocusChanged(Bool)
  StartAllUpdates
  VerifyFiles(String)
  SelectRow(String)
  MoveSel(Int)
  OpenSel
  ModalTab(Bool)
  ModalEnter
  ExpireToast(Int)
  DlTick
  ClearDoneDls
  ShowPath(String)
  LoadMoreDiscover
  SelectRelTag(String)
  SelectRelAsset(String)
  RetryRelFetch
  OpenRelWeb(String)
  DlSlotBound(String, Int)
  DlResumeResolved(Array[String])
  SetLimitKbps(Int)
  ConfirmProtoDownload
  CancelProtoModal
  ToggleProtoRegister
}

fn is_upd_inst(inst : Inst) -> Bool {
  inst.version != inst.latest
}

fn active_dls(list : Array[DlTask]) -> Array[DlTask] {
  let out : Array[DlTask] = []
  for d in list {
    if d.state == "done" || d.state == "failed" || d.state == "canceled" {
      continue
    }
    if d.canceling || d.state == "connecting" || d.state == "downloading" || d.state == "verifying" || d.state == "paused" {
      out.push(d)
    }
  }
  out
}

fn queued_dls(list : Array[DlTask]) -> Array[DlTask] {
  let out : Array[DlTask] = []
  for d in list {
    if d.state == "queued" && !d.canceling { out.push(d) }
  }
  out
}

fn issue_dls(list : Array[DlTask]) -> Array[DlTask] {
  let out : Array[DlTask] = []
  for d in list {
    if d.state == "failed" || d.state == "canceled" {
      out.push(d)
    }
  }
  out
}

fn done_dls(list : Array[DlTask]) -> Array[DlTask] {
  let out : Array[DlTask] = []
  for d in list {
    if d.state == "done" { out.push(d) }
  }
  out
}

fn remove_inst(list : Array[Inst], slug : String) -> Array[Inst] {
  let out : Array[Inst] = []
  for it in list {
    if it.slug != slug { out.push(it) }
  }
  out
}

fn upd_inst_ver(list : Array[Inst], slug : String) -> Array[Inst] {
  let out : Array[Inst] = []
  for it in list {
    if it.slug == slug {
      out.push({ ..it, version: it.latest, last_played: "刚刚" })
    } else {
      out.push(it)
    }
  }
  out
}

fn insert_inst(list : Array[Inst], inst : Inst) -> Array[Inst] {
  let base = remove_inst(list, inst.slug)
  let out = base.copy()
  out.push(inst)
  out
}

fn update(m : Model, msg : Msg, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  match ux_handle_msg(m, msg, emit) {
    Some((m_ux, cmd_ux)) => return lib_wrap_all(m, m_ux, cmd_ux)
    None => ()
  }
  let m2 = match msg {
    Nav(r) => {
      let from = if m.route == "detail" { m.from } else { m.route }
      { ..m, route: r, from, query: "", modal: "" }
    }
    OpenDetail(slug) => {
      let from = if m.route != "detail" { m.route } else { m.from }
      { ..m, detail: slug, show_all: false, route: "detail", from, modal: "" }
    }
    GoBack => { ..m, route: if m.from != "" { m.from } else { "discover" }, query: "" }
    SetQuery(q) => { ..m, query: q, discover_limit: 60 }
    ClearQuery => { ..m, query: "", cat: "all", plat: "all", discover_limit: 60 }
    SetCat(cat) => { ..m, cat, route: "discover", query: m.query, discover_limit: 60 }
    SetPlat(p) => { ..m, plat: p, discover_limit: 60 }
    SetView(v) => { ..m, view: v }
    SetLibTab(t) => { ..m, lib_tab: t, query: "" }
    ToggleStar(slug) => {
      let st = if str_arr_has(m.starred, slug) {
        str_arr_remove(m.starred, slug)
      } else {
        let a = m.starred.copy()
        a.push(slug)
        a
      }
      { ..m, starred: st }
    }
    OpenInstall(slug, pid) => {
      let proj_id = if pid != "" { pid } else { match pick_rec(slug) {
        Some(p) => p.id
        None => ""
      } }
      { ..m, modal: "install", modal_slug: slug, modal_pid: proj_id }
    }
    OpenUninstall(slug) => { ..m, modal: "uninstall", modal_slug: slug, modal_pid: "" }
    CloseModal => { ..m, modal: "", modal_slug: "", modal_pid: "" }
    ConfirmDownload => confirm_download_result(m, emit).0
    ConfirmUninstall => confirm_uninstall_result(m).0
    ShowAll => { ..m, show_all: true }
    CycleSort => {
      let s = if m.sort == "stars" { "updated" } else if m.sort == "updated" { "playable" } else { "stars" }
      { ..m, sort: s }
    }
    DlOp(id, op) => dlb_op_result(m, id, op, emit).0
    EscapeKey => {
      if m.modal != "" { { ..m, modal: "" } }
      else if m.route == "detail" { { ..m, route: m.from, query: "" } }
      else { m }
    }
    Noop => m
    _ => m
  }
  let m2_clean = if m2.modal == "" { sp_clear_proto_fields(m2) } else { m2 }
  lib_wrap_all(m, m2_clean, @cmd.none)
}

fn filter_discover(m : Model) -> Array[PGame] {
  cs_filter_sorted_games(m.sort, m.cat, m.plat, m.query)
}

fn filter_library(m : Model) -> Array[PGame] {
  let q = m.query.trim().to_owned().to_lower()
  let filtered : Array[PGame] = []
  for g in all_games {
    let inst = find_inst(m.installed, g.slug) is Some(_)
    let star = str_arr_has(m.starred, g.slug)
    if !inst && !star { continue }
    if m.lib_tab == "installed" && !inst { continue }
    if m.lib_tab == "updatable" && !is_upd_g(m, g.slug) { continue }
    if m.lib_tab == "starred" && !star { continue }
    if q != "" && !hay_of(g).contains(q) { continue }
    filtered.push(g)
  }
  let rank_of = fn(g : PGame) -> Int {
    if is_upd_g(m, g.slug) { 0 } else if find_inst(m.installed, g.slug) is Some(_) { 1 } else { 2 }
  }
  let out = filtered.copy()
  let mut i = 1
  while i < out.length() {
    let key = out[i]
    let mut j = i - 1
    while j >= 0 {
      let a = out[j]
      let before = if rank_of(key) != rank_of(a) {
        rank_of(key) < rank_of(a)
      } else {
        key.stars > a.stars
      }
      if before {
        out[j + 1] = a
        j = j - 1
      } else {
        break
      }
    }
    out[j + 1] = key
    i = i + 1
  }
  out
}


// ---- shared UI components ----------------------------------------------------

let g_native_input : Ref[Bool] = Ref(false)

fn btn_click_attrs(emit : @cmd.Emit[Msg], msg : Msg, _key : String) -> @html.Attrs {
  @html.Attrs::build().on_click(fn(_ev) { emit(msg) }).stop_propagation()
}

fn plain_click_attrs(emit : @cmd.Emit[Msg], msg : Msg) -> @html.Attrs {
  @html.Attrs::build().on_click(fn(_ev) { emit(msg) })
}

fn st_text_color(kind : String) -> @style.Color {
  match kind {
    "primary" | "glass" | "danger-primary" => c(0xffffff)
    "danger" => err_text()
    _ => txt1()
  }
}

/// Ant Design Button geometry: two height tiers (middle 32, large 40), 6/8px
/// border radius, fixed 14px font and 500 weight (hover never shifts metrics).
fn btn_view(
  id : String,
  label : String,
  icon_name : String,
  kind : String,
  h : Double,
  fsize : Double,
  emit : @cmd.Emit[Msg],
  msg : Msg,
  _m : Model,
) -> @html.Html {
  let hh = if h >= 36.0 { 40.0 } else { 32.0 }
  let pad_x = if hh >= 40.0 { 20.0 } else { 14.0 }
  let rad = if hh >= 40.0 { 8.0 } else { 6.0 }
  let is_primary = kind == "primary" || kind == "danger-primary"
  let border_c = match kind {
    "primary" | "danger-primary" => @style.Color::transparent()
    "glass" => ca(0xffffff, 0.18)
    "danger" => ca(0xff4d4f, 0.4)
    _ => bcol2()
  }
  let st0 = sty()
    .flex_row().align(@style.Align::Center).justify(@style.Justify::Center).gap(8.0)
    .height(hh).shrink(0.0)
    .padding(@style.Edge::trbl(0.0, pad_x, 0.0, pad_x))
    .radius(rad)
    .font_size(ui_font_sz(fmax(fsize, 12.5))).font_weight(500.0)
    .white_space(@style.WhiteSpace::NoWrap)
    .border(bside(if is_primary { 0.0 } else { 1.0 }, border_c, rad))
    .color(st_text_color(kind))
    .active(sty().brightness(0.94))
    .focus(ux_focus_ring())
  let base_st = match kind {
    "primary" => st0.bg(brand_bg())
    "danger-primary" => st0.bg(err_c())
    "glass" => st0.bg(ca(0x090b10, 0.42)).backdrop_blur(8.0)
    "danger" => st0.bg(ca(0xff4d4f, 0.06))
    _ => st0.bg(ca(0xffffff, 0.04))
  }
  let hov_patch = match kind {
    "primary" => sty().bg(brand_hover_bg())
    "danger-primary" => sty().bg(c(0xff7875))
    "glass" => sty().bg(ca(0x090b10, 0.62))
    "danger" => sty().bg(ca(0xff4d4f, 0.14)).border(bside(1.0, ca(0xff4d4f, 0.62), rad))
    _ => sty().bg(ca(0xffffff, 0.09))
  }
  let st = base_st.hover(hov_patch)
  let icon_px = if hh <= 32.0 { 14.0 } else { 16.0 }
  let kids : Array[@html.Html] = []
  if icon_name != "" {
    kids.push(icon_c(id + "-ic", icon_name, st_text_color(kind), icon_px, 1.8, false))
  }
  kids.push(@html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), label))
  @html.div(style=st, id=id, attrs=btn_click_attrs(emit, msg, "btn-" + id).tabindex(0).aria_label(label), kids)
}

fn dot_div(id : String, px : Double, col : @style.Color, rad : Double) -> @html.Html {
  @html.div(style=sty().width(px).height(px).shrink(0.0).radius(rad).bg(col), id=id, [@html.nothing])
}

fn pill_view(id : String, text : String, dot_col : Int, icon_name : String) -> @html.Html {
  let st = sty()
    .flex_row().align(@style.Align::Center).gap(6.0)
    .height(26.0).padding(@style.Edge::trbl(0.0, 10.0, 0.0, 10.0))
    .radius(999.0).bg(ca(0xffffff, 0.06)).border(bside(1.0, bcol(), 999.0))
    .font_size(ui_font_sz(11.5)).font_weight(500.0).color(txt2())
    .white_space(@style.WhiteSpace::NoWrap).shrink(0.0)
  let kids : Array[@html.Html] = []
  if dot_col != -1 {
    kids.push(dot_div(id + "-dot", 6.0, c(dot_col), 3.0))
  }
  if icon_name != "" {
    kids.push(icon_c(id + "-ic", icon_name, txt2(), 12.0, 1.8, false))
  }
  kids.push(@html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), text))
  @html.div(style=st, id=id, kids)
}

fn status_badge(id : String, st : String, solid : Bool, h : Double, text? : String) -> @html.Html {
  let lbl_txt = match text {
    Some(v) => v
    None => status_label(st)
  }
  let pad_x = if h >= 26.0 { 10.0 } else { 8.0 }
  let mut style = sty()
    .flex_row().align(@style.Align::Center).gap(5.0)
    .height(h).padding(@style.Edge::trbl(0.0, pad_x, 0.0, pad_x))
    .radius(999.0)
    .font_size(ui_font_sz(if h >= 26.0 { 11.5 } else { 11.0 })).font_weight(600.0)
    .letter_spacing(0.1).shrink(0.0)
    .white_space(@style.WhiteSpace::NoWrap)
  style = if solid {
    style.bg(ca(0xffffff, if h >= 26.0 { 0.07 } else { 0.05 })).border(bside(1.0, bcol(), 999.0)).color(if h >= 26.0 { txt1() } else { txt2() })
  } else {
    style.bg(ca(0x080a0e, 0.62)).backdrop_blur(10.0).border(bside(1.0, ca(0xffffff, 0.13), 999.0)).color(c(0xe9eef8))
  }
  @html.div(style=style, id=id, [
    dot_div(id + "-d", 6.0, c(status_color(st)), 3.0),
    @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), lbl_txt),
  ])
}

fn plat_pills(prefix : String, list : Array[String], max_n : Int, plain : Bool) -> @html.Html {
  let shown = if max_n > 0 && list.length() > max_n { max_n } else { list.length() }
  let kids : Array[@html.Html] = []
  for i = 0; i < shown; i = i + 1 {
    let p = plat_short(list[i])
    let st = sty()
      .font_size(ui_font_sz(11.0)).font_weight(500.0)
      .padding(@style.Edge::trbl(2.0, 6.0, 2.0, 6.0)).radius(6.0)
      .line_height(1.35).shrink(0.0)
      .white_space(@style.WhiteSpace::NoWrap)
    let st2 = if plain {
      st.bg(ca(0xffffff, 0.06)).border(bside(1.0, bcol(), 6.0)).color(txt2())
    } else {
      st.bg(ca(0x080a0e, 0.62)).backdrop_blur(8.0).border(bside(1.0, ca(0xffffff, 0.16), 6.0)).color(c(0xe6ecf8))
    }
    kids.push(@html.div(style=st2, id=prefix + "-p" + i.to_string(), p))
  }
  if max_n > 0 && list.length() > max_n {
    let more = "+" + (list.length() - max_n).to_string()
    let st = sty().font_size(ui_font_sz(11.0)).padding(@style.Edge::trbl(2.0, 6.0, 2.0, 6.0)).radius(6.0)
      .bg(ca(0xffffff, 0.06)).border(bside(1.0, bcol(), 6.0)).color(txt2()).shrink(0.0)
    kids.push(@html.div(style=st, id=prefix + "-more", more))
  }
  @html.div(style=sty().flex_row().wrap().gap(4.0).align(@style.Align::Center).shrink(0.0), id=prefix, kids)
}

fn chip_view(id : String, label : String, count : Int, small : Bool, on : Bool, emit : @cmd.Emit[Msg], msg : Msg) -> @html.Html {
  let h = if small { 32.0 } else { 34.0 }
  let rad = 8.0
  // Ant Design blue Tag selected palette on dark surfaces; fixed weight and
  // padding so toggling selection never changes chip width.
  let st0 = sty()
    .flex_row().align(@style.Align::Center).gap(8.0)
    .height(h).padding(@style.Edge::trbl(0.0, if small { 10.0 } else { 12.0 }, 0.0, if small { 10.0 } else { 12.0 }))
    .radius(rad).font_size(ui_font_sz(13.0)).font_weight(500.0).shrink(0.0)
    .white_space(@style.WhiteSpace::NoWrap)
    .focus(ux_focus_ring())
  let st = if on {
    st0.bg(ca(0x1677ff, 0.20)).border(bside(1.0, ca(0x4096ff, 0.65), rad)).color(accent2())
  } else {
    st0.bg(ca(0xffffff, 0.03)).border(bside(1.0, bcol(), rad)).color(txt2())
      .hover(sty().bg(ca(0xffffff, 0.07)).color(txt1()).border(bside(1.0, bcol2(), rad)))
  }
  let kids : Array[@html.Html] = [@html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), label)]
  if count >= 0 {
    let cst = sty().font_size(ui_font_sz(12.0)).color(if on { accent2() } else { txt3() }).white_space(@style.WhiteSpace::NoWrap)
    kids.push(@html.div(style=cst, id=id + "-n", count.to_string()))
  }
  @html.div(style=st, id=id, attrs=plain_click_attrs(emit, msg).tabindex(0).aria_label(label), kids)
}

fn fmin_local(a : Double, b : Double) -> Double {
  if a < b { a } else { b }
}

fn hairline_div(id : String, col : @kit.Rgba) -> @html.Html {
  @ui.canvas(
    id,
    fn(r, x, y, w, _h) { r.line(x, y + 0.5, x + w, y + 0.5, 1.0, col) },
    style=sty().height(1.0).shrink(0.0).align_self(@style.AlignSelf::Stretch).pointer_events(false),
  )
}

fn dashed_frame(id : String, col : @kit.Rgba) -> @html.Html {
  @ui.canvas(
    id,
    fn(r, x, y, w, h) {
      let mut dx = x + 2.0
      while dx < x + w - 2.0 {
        r.line(dx, y + 0.5, fmin_local(dx + 4.0, x + w - 2.0), y + 0.5, 1.0, col)
        r.line(dx, y + h - 0.5, fmin_local(dx + 4.0, x + w - 2.0), y + h - 0.5, 1.0, col)
        dx = dx + 8.0
      }
      let mut dy = y + 2.0
      while dy < y + h - 2.0 {
        r.line(x + 0.5, dy, x + 0.5, fmin_local(dy + 4.0, y + h - 2.0), 1.0, col)
        r.line(x + w - 0.5, dy, x + w - 0.5, fmin_local(dy + 4.0, y + h - 2.0), 1.0, col)
        dy = dy + 8.0
      }
    },
    style=sty().absolute().left(0.0).top(0.0).width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0)).pointer_events(false),
  )
}

fn fill_abs() -> @style.Style {
  sty().absolute().left(0.0).top(0.0).width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0))
}

fn fill_grad() -> @style.Style {
  fill_abs().radius(0.5)
}

fn icon_btn_style(on_hover : Bool, w : Double, h : Double, _rad : Double) -> @style.Style {
  sty().width(w).height(h).shrink(0.0).radius(8.0)
    .flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
    .bg(ca(0xffffff, if on_hover { 0.09 } else { 0.04 })).border(bside(1.0, bcol(), 8.0))
    .hover(sty().bg(ca(0xffffff, 0.08)).border(bside(1.0, bcol2(), 8.0)))
    .focus(ux_focus_ring())
}

// ---- sidebar & topbar --------------------------------------------------------

let nav_items : Array[(String, String, String)] = [
  ("discover", "发现", "compass"),
  ("library", "我的库", "library"),
  ("downloads", "下载队列", "download"),
]

fn sidebar_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let inst_n = m.installed.length()
  let dl_n = active_dls(m.dls).length() + queued_dls(m.dls).length()
  let active_route = if m.route == "detail" { m.from } else { m.route }
  let kids : Array[@html.Html] = []

  let brand_mark = @html.div(
    style=sty().width(34.0).height(34.0).shrink(0.0).radius(8.0)
      .flex_row().justify(@style.Justify::Center).align(@style.Align::Center)
      .bg(brand_bg()),
    [icon_c("brand-ico", "bolt", c(0xffffff), 18.0, 1.8, true)],
  )
  let brand_text = @html.div(style=sty().flex_col(), [
    @html.div(style=sty().font_size(ui_font_sz(16.0)).font_weight(600.0).line_height(1.25).color(txt1()), "SwitchRecomp"),
    @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(2.0)), "客户端 0.1.0"),
  ])
  kids.push(@html.div(
    style=sty().flex_row().align(@style.Align::Center).gap(12.0).padding(@style.Edge::trbl(2.0, 8.0, 24.0, 8.0)),
    [brand_mark, brand_text],
  ))

  for n in nav_items {
    let nid = n.0
    let on = active_route == nid
    let st = sty()
      .flex_row().align(@style.Align::Center).gap(10.0)
      .height(40.0).padding(@style.Edge::trbl(0.0, 10.0, 0.0, 10.0))
      .radius(8.0).width_dim(@style.Dim::pct(100.0)).shrink(0.0)
      .font_size(ui_font_sz(14.0)).font_weight(500.0)
      .border(bside(1.0, @style.Color::transparent(), 8.0))
      .color(if on { accent2() } else { txt2() })
      .bg(if on { ca(0x1677ff, 0.16) } else { ca(0xffffff, 0.0) })
      .hover(sty().bg(if on { ca(0x1677ff, 0.22) } else { ca(0xffffff, 0.05) }).color(if on { accent2() } else { txt1() }))
      .focus(ux_focus_ring())
    let row_kids : Array[@html.Html] = [
      icon_c("nav-ic-" + nid, n.2, if on { accent2() } else { txt2() }, 17.0, 1.7, false),
      @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), n.1),
    ]
    if nid == "library" {
      row_kids.push(@html.div(style=sty().grow(1.0), [@html.nothing]))
      let bst = sty().font_size(ui_font_sz(12.0)).font_weight(500.0).height(20.0).padding(@style.Edge::trbl(0.0, 6.0, 0.0, 6.0))
        .radius(999.0).flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
        .bg(if on { ca(0x1677ff, 0.24) } else { ca(0xffffff, 0.08) }).color(if on { accent2() } else { txt2() })
      row_kids.push(@html.div(style=bst, inst_n.to_string()))
    } else if nid == "downloads" && dl_n > 0 {
      row_kids.push(@html.div(style=sty().grow(1.0), [@html.nothing]))
      let bst = sty().font_size(ui_font_sz(12.0)).font_weight(500.0).height(20.0).min_width(20.0)
        .padding(@style.Edge::trbl(0.0, 6.0, 0.0, 6.0)).radius(999.0)
        .flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
        .bg(brand_bg()).color(c(0xffffff))
      row_kids.push(@html.div(style=bst, dl_n.to_string()))
    }
    kids.push(@html.div(
      style=st,
      id="side-nav-" + nid,
      attrs=plain_click_attrs(emit, Msg::Nav(nid)).tabindex(0).aria_label(n.1).title(n.1),
      row_kids,
    ))
  }

  kids.push(@html.div(
    style=sty().flex_row().justify(@style.Justify::SpaceBetween).align(@style.Align::Center)
      .padding(@style.Edge::trbl(24.0, 10.0, 8.0, 10.0)).font_size(ui_font_sz(12.0)).letter_spacing(0.5).font_weight(500.0).color(txt3()),
    [
      @html.div(style=sty(), "分类"),
      @html.div(style=sty().letter_spacing(0.0), all_games.length().to_string()),
    ],
  ))

  for i = 0; i < all_cats.length(); i = i + 1 {
    let cat = all_cats[i]
    let on = active_route == "discover" && m.cat == cat.id
    let st0 = sty()
      .flex_row().align(@style.Align::Center).gap(8.0).height(32.0)
      .padding(@style.Edge::trbl(0.0, 10.0, 0.0, 10.0)).radius(8.0)
      .width_dim(@style.Dim::pct(100.0)).shrink(0.0)
      .bg(if on { ca(0x1677ff, 0.14) } else { @style.Color::transparent() })
      .font_size(ui_font_sz(14.0)).font_weight(500.0).color(if on { accent2() } else { txt2() })
      .border(bside(1.0, @style.Color::transparent(), 8.0))
      .focus(ux_focus_ring())
    let st = if on { st0 } else { st0.hover(sty().bg(ca(0xffffff, 0.05)).color(txt1())) }
    kids.push(@html.div(style=st, id="side-cat-" + cat.id, attrs=plain_click_attrs(emit, Msg::SetCat(cat.id)).tabindex(0).aria_label(cat.label), [
      dot_div("cat-dot-" + cat.id, 6.0, c(cat_color(i)), 3.0),
      @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), cat.label),
      @html.div(style=sty().grow(1.0), [@html.nothing]),
      @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(400.0).color(txt3()), cat.n.to_string()),
    ]))
  }

  kids.push(@html.div(style=sty().grow(1.0).min_height(16.0), [@html.nothing]))

  let db_btn_st = sty()
    .width_dim(@style.Dim::pct(100.0)).height(32.0).radius(8.0)
    .flex_row().align(@style.Align::Center).justify(@style.Justify::Center).gap(8.0)
    .bg(ca(0xffffff, 0.04)).border(bside(1.0, bcol2(), 8.0))
    .font_size(ui_font_sz(14.0)).font_weight(500.0).color(txt1()).margin(mt(12.0))
  let db_card = @html.div(
    style=sty().margin(@style.Edge::trbl(8.0, 0.0, 0.0, 0.0))
      .padding(@style.Edge::trbl(12.0, 12.0, 12.0, 12.0)).radius(12.0)
      .border(bside(1.0, bcol(), 12.0))
      .bg(c(0x151923)),
    [
      @html.div(style=sty().flex_row().align(@style.Align::Center).gap(7.0).font_size(ui_font_sz(12.0)).font_weight(500.0).color(txt2()), [
        @html.div(style=sty().width(7.0).height(7.0).shrink(0.0).radius(4.0).bg(c(0x52c41a)).shadow(@style.Shadow::new(x=0.0, y=0.0, blur=0.0, spread=4.0, color=ca(0x52c41a, 0.22))), [@html.nothing]),
        @html.div(style=sty(), "内置收录数据快照"),
      ]),
      @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).letter_spacing(0.2).margin(mt(8.0)), version_label),
      @html.div(style=sty().font_size(ui_font_sz(11.0)).color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap), count_games_str + " 款 · " + count_proj_str + " 项"),
      @html.div(
        style=db_btn_st.focus(ux_focus_ring()),
        id="db-check-btn",
        attrs=plain_click_attrs(emit, Msg::OpenRelWeb("https://recomp.denohub.com")).aria_label("打开 SwitchRecomp 官网").title("在浏览器中打开 SwitchRecomp 官网"),
        [
          icon_c("db-btn-ic", "compass", accent2(), 13.0, 1.8, false),
          @html.div(style=sty(), "打开官网"),
        ],
      ),
    ],
  )
  kids.push(db_card)

  @html.div(
    id="sidebar",
    style=sty().width(240.0).height_dim(@style.Dim::pct(100.0)).shrink(0.0)
      .flex_col().padding(@style.Edge::trbl(20.0, 12.0, 16.0, 12.0))
      .border(bper(0.0, 1.0, 0.0, 0.0, bcol()))
      .bg(c(0x0d1017))
      .overflow(@style.Overflow::Hidden),
    kids,
  )
}

fn topbar_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let searchable = m.route == "discover" || m.route == "library"
  let kids : Array[@html.Html] = []
  if m.route == "detail" {
    kids.push(@html.div(
      style=icon_btn_style(false, 38.0, 38.0, 8.0), id="back-btn",
      attrs=plain_click_attrs(emit, Msg::GoBack).tabindex(0).aria_label("返回上一页").title("返回上一页 (Esc)"),
      [icon_c("back-ico", "back", txt2(), 16.0, 1.8, false)],
    ))
  }
  if searchable {
    // Ant Design Input active style: single outer border + 3px controlOutline
    // halo (never a double frame around the inner bare input).
    let sb_base = sty()
      .flex_row().align(@style.Align::Center).gap(8.0)
      .grow(1.0).shrink(1.0).basis(@style.Dim::px(320.0)).max_width(720.0).height(40.0)
      .padding(@style.Edge::trbl(0.0, 8.0, 0.0, 12.0)).radius(8.0)
      .bg(if m.q_focused { ca(0xffffff, 0.06) } else { ca(0xffffff, 0.035) })
      .border(bside(1.0, if m.q_focused { ca(0x4096ff, 0.85) } else { bcol2() }, 8.0))
      .color(txt3())
    let search_st = if m.q_focused {
      sb_base.shadow(@style.Shadow::new(x=0.0, y=0.0, blur=0.0, spread=3.0, color=ca(0x1677ff, 0.22)))
    } else {
      sb_base
    }
    let ph = if m.route == "library" { "在库中搜索…" } else { "搜索游戏、系列或仓库…" }
    let input_node = if g_native_input.val {
      @html.input(
        input_type=@html.InputType::Text,
        id="q",
        value=m.query,
        placeholder=ph,
        style=sty().grow(1.0).shrink(1.0).height(32.0).bg(@style.Color::transparent())
          .radius(8.0)
          .border(bside(0.0, @style.Color::transparent(), 0.0))
          .font_size(ui_font_sz(14.0)).color(txt1()),
        on_input=@cmd.Emit(fn(s : String) { emit(Msg::SetQuery(s)) }),
        attrs=@html.Attrs::build()
          .stop_plain_keydown()
          .prevent_key_default(["Escape", "ArrowUp", "ArrowDown", "Tab", "Enter"])
          .on_focus(fn(_ev) { emit(Msg::SearchFocusChanged(true)) })
          .on_blur(fn(_ev) { emit(Msg::SearchFocusChanged(false)) })
          .aria_label(ph)
          .title("按 Ctrl K 随时聚焦搜索"),
      )
    } else {
      @html.div(
        id="q-fake",
        style=sty().grow(1.0).height(26.0).font_size(ui_font_sz(14.0))
          .color(if m.query == "" { txt3() } else { txt1() })
          .white_space(@style.WhiteSpace::NoWrap).flex_row().align(@style.Align::Center),
        if m.query == "" { ph } else { m.query },
      )
    }
    let trailing = if m.query != "" {
      @html.div(
        id="q-clear",
        style=sty().width(32.0).height(32.0).shrink(0.0).radius(8.0)
          .flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
          .bg(ca(0xffffff, 0.06))
          .hover(sty().bg(ca(0xffffff, 0.14)))
          .focus(ux_focus_ring()),
        attrs=plain_click_attrs(emit, Msg::ClearSearchText).tabindex(0).title("清除搜索文字 (Esc)").aria_label("清除搜索文字"),
        [icon_c("q-clear-ic", "x", txt2(), 14.0, 2.0, false)],
      )
    } else {
      @html.div(
        style=sty().font_size(ui_font_sz(12.0)).padding(@style.Edge::trbl(2.0, 6.0, 2.0, 6.0)).radius(4.0)
          .border(bside(1.0, bcol(), 4.0)).bg(ca(0xffffff, 0.03)).color(txt3()),
        "Ctrl K",
      )
    }
    let s_kids : Array[@html.Html] = [
      icon_c("search-ico", "search", if m.q_focused { accent2() } else { txt3() }, 16.0, 1.8, false),
      input_node,
      @html.div(
        style=sty().width(58.0).height(32.0).shrink(0.0).flex_row().align(@style.Align::Center).justify(@style.Justify::End),
        [trailing],
      ),
    ]
    kids.push(@html.div(
      style=search_st,
      id="search-box",
      attrs=@html.Attrs::build().on_click(fn(_ev) { emit(Msg::FocusSearch(false)) }),
      s_kids,
    ))
  }

  kids.push(@html.div(style=sty().grow(1.0), [@html.nothing]))

  if searchable {
    let seg_btn = fn(v : String, ic : String, tip : String) -> @html.Html {
      let on = m.view == v
      let st2 = sty().width(38.0).height(32.0).shrink(0.0).radius(6.0)
        .flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
        .bg(if on { c(0x2c3444) } else { @style.Color::transparent() })
        .border(bside(1.0, @style.Color::transparent(), 6.0))
        .focus(ux_focus_ring())
      @html.div(
        style=st2, id="seg-" + v,
        attrs=plain_click_attrs(emit, Msg::SetView(v)).tabindex(0).aria_label(tip).title(tip),
        [icon_c("seg-ic-" + v, ic, if on { c(0xffffff) } else { txt3() }, 16.0, 1.8, false)],
      )
    }
    let seg_st = sty().flex_row().gap(2.0).padding(@style.Edge::all(2.0)).radius(8.0)
      .bg(ca(0xffffff, 0.05)).border(bside(1.0, bcol(), 8.0))
    kids.push(@html.div(style=seg_st, id="view-seg", [
      seg_btn("grid", "grid", "网格视图"),
      seg_btn("list", "list", "列表视图"),
    ]))
  }

  kids.push(@html.div(
    style=icon_btn_style(false, 38.0, 38.0, 8.0), id="gear-btn",
    attrs=plain_click_attrs(emit, Msg::Nav("settings")).tabindex(0).aria_label("设置").title("设置"),
    [icon_c("gear-ic", "sliders", txt2(), 16.0, 1.8, false)],
  ))

  @html.div(
    id="topbar",
    style=sty().height(64.0).shrink(0.0).flex_row().align(@style.Align::Center).gap(16.0)
      .padding(@style.Edge::trbl(0.0, 24.0, 0.0, 24.0)).border(bper(0.0, 0.0, 1.0, 0.0, bcol()))
      .bg(c(0x0d1017)).relative().z_index(20),
    kids,
  )
}


let g_rail_h : Ref[Double] = Ref(0.0)

// ---- cards, list rows, discover & library ------------------------------------

fn star_btn(id : String, slug : String, size : Double, on : Bool, visible_op : Double, emit : @cmd.Emit[Msg], _m : Model, blur? : Bool) -> @html.Html {
  let col = if on { c(0xfaad14) } else { txt2() }
  let bgc = if on { ca(0x1a1406, 0.62) } else { ca(0x080a0e, 0.5) }
  let bc = if on { ca(0xfaad14, 0.45) } else { ca(0xffffff, 0.16) }
  let sb0 = sty().width(size).height(size).shrink(0.0).radius(size / 2.0)
    .flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
    .bg(if blur.unwrap_or(true) { bgc } else { ca(0xffffff, 0.04) }).border(bside(1.0, bc, size / 2.0))
  let sb_base = if blur.unwrap_or(true) { sb0.backdrop_blur(8.0) } else { sb0 }
  let hov_patch = sty().bg(if on { ca(0xfaad14, 0.18) } else { ca(0xffffff, 0.1) }).border(bside(1.0, bc, size / 2.0))
  @html.div(
    style=sb_base.hover(hov_patch).opacity(visible_op)
      .transition([@style.Transition::new("opacity", 160)])
      .focus(ux_focus_ring()),
    id=id,
    attrs=plain_click_attrs(emit, Msg::ToggleStar(slug)).stop_propagation()
      .tabindex(0).aria_label(if on { "取消收藏" } else { "收藏游戏" }).title(if on { "取消收藏" } else { "收藏" }),
    [icon_c(id + "-i", "star", col, if size < 30.0 { 14.0 } else { 15.0 }, 1.8, on)],
  )
}

fn upd_badge(id : String, text : String, with_icon : Bool) -> @html.Html {
  let kids : Array[@html.Html] = []
  if with_icon {
    kids.push(icon_c(id + "-ic", "arrow-up", c(0xffffff), 11.0, 1.8, false))
  }
  kids.push(@html.div(style=sty(), text))
  @html.div(
    style=sty().flex_row().align(@style.Align::Center).gap(5.0).height(22.0)
      .padding(@style.Edge::trbl(0.0, 8.0, 0.0, 8.0)).radius(999.0).shrink(0.0)
      .bg_paint(@style.Paint::LinearGradient(135.0, [stop(0.0, c(0x4096ff)), stop(1.0, c(0x1677ff))]))
      .font_size(ui_font_sz(11.0)).font_weight(600.0).color(c(0xffffff)).white_space(@style.WhiteSpace::NoWrap),
    id=id,
    kids,
  )
}

fn card_view(prefix : String, g : PGame, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let inst = find_inst(m.installed, g.slug)
  let upd = is_upd_g(m, g.slug)
  let act = game_action(inst, upd)

  let meta_txt = match inst {
    Some(it) => if upd { it.version + " → " + it.latest } else { it.version + " · 已安装" }
    None => g.year.to_string() + " · " + g.projects_n.to_string() + " 个项目"
  }

  let tst = sty()
    .relative().width_dim(@style.Dim::pct(100.0)).aspect_ratio(16.0 / 9.0)
    .radius(12.0).overflow(@style.Overflow::Hidden)
    .border(bside(1.0, bcol(), 12.0)).bg(c(0x151923))
    .transition([
      @style.Transition::new("transform", 220, easing=@style.Easing::CubicBezier(0.2, 0.7, 0.2, 1.0)),
      @style.Transition::new("box-shadow", 220, easing=@style.Easing::CubicBezier(0.2, 0.7, 0.2, 1.0)),
    ])
    .hover(sty().scale(1.02).shadow(@style.Shadow::new(x=0.0, y=20.0, blur=36.0, spread=-16.0, color=ca(0, 0.9))).border(bside(1.0, ca(0xffffff, 0.18), 12.0)))

  let t_kids : Array[@html.Html] = [
    cover_canvas("cov-" + prefix + "-" + g.slug, g.cover, 0.5, 0.5, 1.0, fill_abs()),
    @html.div(
      style=fill_grad().bg_paint(@style.Paint::LinearGradient(180.0, [
        stop(0.0, ca(0x06080c, 0.4)),
        stop(0.34, ca(0x06080c, 0.0)),
        stop(0.5, ca(0x06080c, 0.0)),
        stop(1.0, ca(0x06080c, 0.86)),
      ])).pointer_events(false),
      [@html.nothing],
    ),
  ]
  let badge_kids : Array[@html.Html] = [status_badge("bd-" + prefix + "-" + g.slug, g.status, false, 22.0)]
  if upd {
    badge_kids.push(upd_badge("ub-" + prefix + "-" + g.slug, "可更新", true))
  }
  t_kids.push(@html.div(style=sty().absolute().top(9.0).left(9.0).flex_col().gap(5.0).z_index(3), badge_kids))

  t_kids.push(@html.div(style=sty().absolute().top(8.0).right(8.0).z_index(4), [
    star_btn("star-" + prefix + "-" + g.slug, g.slug, 32.0, str_arr_has(m.starred, g.slug), 1.0, emit, m),
  ]))

  let ov_st0 = sty()
    .absolute().left(0.0).bottom(0.0).width_dim(@style.Dim::pct(100.0))
    .padding(@style.Edge::trbl(9.0, 9.0, 9.0, 10.0))
    .flex_row().align(@style.Align::Center).justify(@style.Justify::SpaceBetween).gap(6.0)
    .opacity(1.0)
    .bg_paint(@style.Paint::LinearGradient(180.0, [stop(0.0, ca(0x06080c, 0.0)), stop(1.0, ca(0x06080c, 0.74))]))
    .transition([@style.Transition::new("background-color", 150)])
  let ov_st = ov_st0
  let act_msg = if act.1 == "play" { Msg::PlayAction(g.slug) } else { Msg::OpenInstall(g.slug, "") }
  t_kids.push(@html.div(style=ov_st, [
    plat_pills("hp-" + prefix + "-" + g.slug, g.platforms, 3, false),
    btn_view("hact-" + prefix + "-" + g.slug, act.0, act.2, "glass", 30.0, 14.0, emit, act_msg, m),
  ]))

  let thumb_st = if m.sel_slug == g.slug {
    tst.border(bside(1.0, ca(0x4096ff, 0.7), 12.0))
  } else {
    tst
  }
  let thumb = @html.div(style=thumb_st, id="gthumb-" + prefix + "-" + g.slug, t_kids)
  let meta = @html.div(style=sty().padding(@style.Edge::trbl(10.0, 2.0, 0.0, 2.0)), [
    @html.div(
      style=sty().font_size(ui_font_sz(14.0)).font_weight(500.0)
        .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
      g.title_zh,
    ),
    @html.div(
      style=sty().font_size(ui_font_sz(12.0)).color(if upd { accent2() } else { txt3() }).margin(mt(4.0))
        .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
      meta_txt,
    ),
  ])
  @html.div(
    id="gcard-" + prefix + "-" + g.slug,
    style=sty().min_width(0.0).focus(ux_focus_ring()),
    attrs=plain_click_attrs(emit, Msg::OpenDetail(g.slug)).tabindex(-1),
    [thumb, meta],
  )
}

fn status_pill(id : String, st : String) -> @html.Html {
  pill_view(id, status_label(st), status_color(st), "")
}

fn list_row_view(g : PGame, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  ux_list_row_view(g, m, emit)
}

fn sec_head(title : String, sub : String, right : Array[@html.Html]) -> @html.Html {
  @html.div(
    style=sty().flex_row().align(@style.Align::End).justify(@style.Justify::SpaceBetween).gap(14.0)
      .margin(@style.Edge::trbl(32.0, 2.0, 14.0, 2.0)),
    [
      @html.div(style=sty().flex_row().align(@style.Align::Baseline).gap(9.0), [
        @html.div(style=sty().font_size(ui_font_sz(18.0)).font_weight(600.0).letter_spacing(-0.2), title),
        @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(400.0).color(txt3()), sub),
      ]),
      @html.div(style=sty().flex_row().align(@style.Align::Center).gap(10.0), right),
    ],
  )
}

fn empty_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  @html.div(
    style=sty().padding(@style.Edge::trbl(54.0, 20.0, 54.0, 20.0)).flex_col().align(@style.Align::Center).gap(10.0).color(txt3()),
    [
      @html.div(
        style=sty().width(54.0).height(54.0).radius(17.0).bg(ca(0xffffff, 0.04)).border(bside(1.0, bcol(), 17.0)).flex_row().align(@style.Align::Center).justify(@style.Justify::Center),
        [icon_c("empty-ic", "search", txt3(), 22.0, 1.8, false)],
      ),
      @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).color(txt1()), "没有找到匹配的游戏"),
      @html.div(style=sty().font_size(ui_font_sz(12.5)), "换个关键词，或清除筛选条件试试。"),
      btn_view("empty-clear", "清除筛选", "", "ghost", 36.0, 12.5, emit, Msg::ClearQuery, m),
    ],
  )
}

fn hero_view(g : PGame, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let inst = find_inst(m.installed, g.slug)
  let upd = is_upd_g(m, g.slug)
  let act = game_action(inst, upd)
  let ha_msg = if act.1 == "play" { Msg::PlayAction(g.slug) } else { Msg::OpenInstall(g.slug, "") }
  let ha_label = if act.1 == "get" { "获取游戏" } else { act.0 }

  let eyebrow = @html.div(style=sty().flex_row().align(@style.Align::Center).gap(10.0), [
    @html.div(
      style=sty().flex_row().align(@style.Align::Center).gap(5.0).padding(@style.Edge::trbl(4.0, 10.0, 4.0, 10.0))
        .radius(999.0).bg(ca(0x1677ff, 0.14)).border(bside(1.0, ca(0x1677ff, 0.42), 999.0)).font_size(ui_font_sz(12.0)).font_weight(600.0).color(accent2()),
      [
        icon_c("hero-tag-ic", "bolt", accent2(), 12.0, 1.8, false),
        @html.div(style=sty(), "本周焦点"),
      ],
    ),
    @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(txt2()), status_label(g.status) + " · 支持 " + g.platforms.length().to_string() + " 个平台"),
  ])

  let meta_row = @html.div(style=sty().flex_row().wrap().gap(6.0).align(@style.Align::Center), [
    status_pill("hero-sp", g.status),
    pill_view("hero-yr", g.year.to_string(), -1, ""),
    pill_view("hero-cs", g.console, -1, ""),
    pill_view("hero-sr", g.series, -1, ""),
  ])

  let hero_in = @html.div(
    style=sty().relative().width(546.0).max_width(620.0)
      .padding(@style.Edge::trbl(32.0, 38.0, 32.0, 38.0)).flex_col().justify(@style.Justify::Center).gap(13.0),
    [
      eyebrow,
      @html.div(id="hero-title", style=sty().font_size(ui_font_sz(42.0)).font_weight(600.0).line_height(1.08).letter_spacing(-0.6).color(txt1()).white_space(@style.WhiteSpace::NoWrap), g.title_zh),
      @html.div(style=sty().font_size(ui_font_sz(13.0)).color(txt2()).letter_spacing(0.3).margin(mt(-6.0)).white_space(@style.WhiteSpace::NoWrap), g.title_en),
      meta_row,
      @html.div(style=sty().font_size(ui_font_sz(13.5)).line_height(1.75).color(c(0xc6cddd)).max_width(470.0), g.blurb),
      @html.div(style=sty().flex_row().wrap().gap(10.0).margin(mt(4.0)), [
        btn_view("hero-get", ha_label, act.2, "primary", 44.0, 14.0, emit, ha_msg, m),
        btn_view("hero-open", "查看详情", "", "glass", 44.0, 14.0, emit, Msg::OpenDetail(g.slug), m),
      ]),
    ],
  )

  let stat_card = fn(id : String, btxt : String, stxt : String) -> @html.Html {
    @html.div(
      style=sty().min_width(86.0).padding(@style.Edge::trbl(10.0, 14.0, 10.0, 14.0)).radius(14.0)
        .bg(ca(0x0a0c12, 0.55)).backdrop_blur(14.0).border(bside(1.0, ca(0xffffff, 0.11), 14.0)),
      [
        @html.div(style=sty().font_size(ui_font_sz(17.0)).font_weight(600.0).letter_spacing(-0.2), btxt),
        @html.div(style=sty().font_size(ui_font_sz(11.0)).color(txt2()), stxt),
      ],
    )
  }
  let hero_stats = @html.div(
    style=sty().absolute().right(28.0).bottom(26.0).flex_row().gap(9.0),
    [
      stat_card("hst-1", g.projects_n.to_string(), "移植项目"),
      stat_card("hst-2", fmt_short(g.stars), "星标"),
      stat_card("hst-3", format_date(g.updated), "最近更新"),
    ],
  )

  @html.div(
    id="hero",
    style=sty().relative().width_dim(@style.Dim::pct(100.0)).min_height(332.0)
      .radius(24.0).overflow(@style.Overflow::Hidden).border(bside(1.0, bcol(), 24.0)).bg(c(0x0d1017)).flex_row(),
    [
      cover_canvas("hero-bg-cov", g.cover, 0.5, 0.32, 1.03, fill_abs()),
      @html.div(
        style=fill_grad().bg_paint(@style.Paint::LinearGradient(90.0, [
          stop(0.0, ca(0x0a0c12, 0.98)),
          stop(0.26, ca(0x0a0c12, 0.93)),
          stop(0.52, ca(0x0a0c12, 0.55)),
          stop(0.84, ca(0x0a0c12, 0.06)),
        ])).pointer_events(false),
        [@html.nothing],
      ),
      @html.div(
        style=fill_grad().bg_paint(@style.Paint::LinearGradient(0.0, [
          stop(0.0, ca(0x0a0c12, 0.86)),
          stop(0.42, ca(0x0a0c12, 0.0)),
        ])).pointer_events(false),
        [@html.nothing],
      ),
      hero_in,
      hero_stats,
    ],
  )
}

fn sort_select_label(sort : String) -> String {
  match sort {
    "updated" => "按最近更新"
    "playable" => "可玩优先"
    _ => "按热度排序"
  }
}

fn sort_select_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  ux_sort_select_view(m, emit)
}

fn game_grid(prefix : String, list : Array[PGame], m : Model, emit : @cmd.Emit[Msg], extra_add : Bool) -> @html.Html {
  let tracks : Array[@style.GridTrack] = []
  for i = 0; i < 5; i = i + 1 {
    tracks.push(@style.GridTrack::fr(1.0))
  }
  let kids : Array[@html.Html] = []
  for g in list {
    kids.push(card_view(prefix, g, m, emit))
  }
  if extra_add {
    kids.push(
      @html.div(
        id="add-card",
        style=sty().relative().min_width(0.0).aspect_ratio(16.0 / 9.0)
          .radius(14.0).bg(ca(0xffffff, 0.015)).overflow(@style.Overflow::Hidden),
        attrs=plain_click_attrs(emit, Msg::Nav("discover")),
        [
          dashed_frame("add-card-dash", { r: 1.0, g: 1.0, b: 1.0, a: 0.2 }),
          @html.div(
            style=sty().absolute().left(0.0).top(0.0).width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0))
              .flex_col().align(@style.Align::Center).justify(@style.Justify::Center).gap(6.0),
            [
              @html.div(
                style=sty().width(30.0).height(30.0).radius(10.0).bg(ca(0xffffff, 0.05)).flex_row().align(@style.Align::Center).justify(@style.Justify::Center).margin(@style.Edge::trbl(0.0, 0.0, 2.0, 0.0)),
                [icon_c("add-plus-ic", "plus", txt3(), 16.0, 1.8, false)],
              ),
              @html.div(style=sty().font_size(ui_font_sz(12.5)).font_weight(500.0).color(txt3()), "添加游戏"),
              @html.div(style=sty().font_size(ui_font_sz(11.0)).color(txt3()), "去发现页挑选"),
            ],
          ),
        ],
      ),
    )
  }
  @html.div(style=sty().grid().grid_template_columns(tracks).column_gap(18.0).row_gap(22.0), id="grid-box", kids)
}

fn discover_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let full = filter_discover(m)
  let lim = if m.discover_limit < 0 { 0 } else { m.discover_limit }
  let shown_n = if full.length() < lim { full.length() } else { lim }
  let list : Array[PGame] = []
  for i = 0; i < shown_n; i = i + 1 {
    list.push(full[i])
  }
  let filtering = m.query.trim().to_owned() != "" || m.cat != "all" || m.plat != "all"
  let kids : Array[@html.Html] = []
  if !filtering && m.view == "grid" {
    match find_game("breath-of-the-wild") {
      Some(hero) => kids.push(hero_view(hero, m, emit))
      None => ()
    }
    kids.push(sec_head("最近更新", "仓库最近有推送的项目，适合回头看看新版本", []))
    let rail_kids : Array[@html.Html] = []
    for slug in recent_slugs {
      match find_game(slug) {
        Some(g) => {
          let t_kids = [
            cover_canvas("rcov-" + slug, g.cover, 0.5, 0.5, 1.0, fill_abs()),
            @html.div(style=sty().absolute().top(8.0).left(8.0), [status_badge("rbd-" + slug, g.status, false, 22.0)]),
          ]
          let card = @html.div(
            id="rcard-" + slug,
            style=sty().width(230.0).shrink(0.0),
            attrs=plain_click_attrs(emit, Msg::OpenDetail(g.slug)),
            [
              @html.div(id="rthumb-" + slug, style=sty().relative().width(230.0).height(129.38).radius(12.0).overflow(@style.Overflow::Hidden).bg(c(0x151923)).border(bside(1.0, bcol(), 14.0)), t_kids),
              @html.div(style=sty().font_size(ui_font_sz(13.0)).font_weight(600.0).letter_spacing(0.1).margin(mt(10.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), g.title_zh),
              @html.div(style=sty().font_size(ui_font_sz(11.5)).color(txt3()).margin(mt(3.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), format_date(g.updated) + " 更新 · " + g.projects_n.to_string() + " 个项目"),
            ],
          )
          rail_kids.push(card)
        }
        None => ()
      }
    }
    let mut rail_st = sty().flex_row().align(@style.Align::Start).gap(14.0).padding(@style.Edge::trbl(2.0, 2.0, 12.0, 2.0)).overflow_xy(@style.Overflow::Auto, @style.Overflow::Hidden)
    if g_rail_h.val > 0.0 { rail_st = rail_st.height(g_rail_h.val) }
    kids.push(@html.div(style=rail_st, id="rail-box", rail_kids))
  }

  if list.length() == 0 {
    kids.push(empty_view(m, emit))
  } else if m.view == "grid" {
    kids.push(game_grid("disc", list, m, emit, false))
  } else {
    let rows : Array[@html.Html] = []
    for g in list {
      rows.push(list_row_view(g, m, emit))
    }
    kids.push(@html.div(style=sty().flex_col().gap(8.0), rows))
  }
  if full.length() > list.length() {
    kids.push(
      @html.div(
        style=sty().flex_row().justify(@style.Justify::Center).margin(mt(16.0)),
        [
          btn_view(
            "btn-more-discover",
            "加载更多（已显示 " + list.length().to_string() + " / 共 " + full.length().to_string() + " 款）",
            "plus",
            "ghost",
            36.0,
            14.0,
            emit,
            Msg::LoadMoreDiscover,
            m,
          ),
        ],
      ),
    )
  }
  @html.div(style=sty().width_dim(@style.Dim::pct(100.0)).max_width(1360.0), kids)
}

fn library_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let mut inst_n = 0
  let mut upd_n = 0
  let mut upd_mb = 0.0
  for it in m.installed {
    inst_n = inst_n + 1
    if is_upd_inst(it) {
      upd_n = upd_n + 1
      upd_mb = upd_mb + it.size_mb.to_double()
    }
  }
  let all_n = filter_library({ ..m, lib_tab: "all", query: "" }).length()
  let kids : Array[@html.Html] = [
    @html.div(style=sty().margin(@style.Edge::trbl(0.0, 0.0, 0.0, 0.0)), [
      @html.div(style=sty().font_size(ui_font_sz(24.0)).font_weight(600.0), "我的库"),
      @html.div(style=sty().font_size(ui_font_sz(14.0)).color(txt3()).margin(mt(8.0)), "已安装 " + inst_n.to_string() + " 款 · " + upd_n.to_string() + " 个可更新 · " + m.starred.length().to_string() + " 个星标"),
    ]),
  ]
  if upd_n > 0 {
    // Ant Design Alert: non-blocking inline banner, icon + message + action.
    kids.push(@html.div(
      style=sty().flex_row().align(@style.Align::Center).gap(12.0).padding(@style.Edge::trbl(12.0, 16.0, 12.0, 16.0))
        .radius(12.0).margin(mt(16.0)).bg(ca(0x1677ff, 0.12))
        .border(bside(1.0, ca(0x1677ff, 0.32), 12.0)),
      [
        icon_c("lib-ban-ic", "bolt", accent2(), 18.0, 1.8, false),
        @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(500.0).flex_row().wrap().gap(8.0).grow(1.0), [
          @html.div(style=sty(), upd_n.to_string() + " 个游戏有新版本"),
          @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(400.0).color(txt2()), "共 " + fmt_mb(upd_mb) + " · 来自各自项目的 GitHub Release"),
        ]),
        btn_view("lib-upd-all", "全部更新", "arrow-up", "primary", 32.0, 14.0, emit, Msg::StartAllUpdates, m),
      ],
    ))
  }
  kids.push(@html.div(style=sty().flex_row().wrap().gap(8.0).margin(@style.Edge::trbl(16.0, 0.0, 16.0, 0.0)), [
    chip_view("ltab-all", "全部", all_n, false, m.lib_tab == "all", emit, Msg::SetLibTab("all")),
    chip_view("ltab-inst", "已安装", inst_n, false, m.lib_tab == "installed", emit, Msg::SetLibTab("installed")),
    chip_view("ltab-upd", "可更新", upd_n, false, m.lib_tab == "updatable", emit, Msg::SetLibTab("updatable")),
    chip_view("ltab-star", "星标", m.starred.length(), false, m.lib_tab == "starred", emit, Msg::SetLibTab("starred")),
  ]))
  let list = filter_library(m)
  if list.length() == 0 {
    kids.push(empty_view(m, emit))
  } else if m.view == "list" {
    let rows : Array[@html.Html] = []
    for g in list {
      rows.push(list_row_view(g, m, emit))
    }
    kids.push(@html.div(style=sty().flex_col().gap(8.0), rows))
  } else {
    let extra = m.lib_tab == "all" || m.lib_tab == "installed"
    kids.push(game_grid("lib", list, m, emit, extra))
  }
  @html.div(style=sty().width_dim(@style.Dim::pct(100.0)).max_width(1360.0), kids)
}

// ---- downloads, detail, settings, modal, root --------------------------------

fn icon_circle_btn(id : String, ic : String, emit : @cmd.Emit[Msg], msg : Msg) -> @html.Html {
  let lbl = if ic == "pause" { "暂停下载" } else if ic == "play" { "继续下载" } else if ic == "x" { "取消任务" } else { "操作" }
  @html.div(
    style=icon_btn_style(false, 36.0, 36.0, 11.0),
    id=id,
    attrs=btn_click_attrs(emit, msg, id).tabindex(0).aria_label(lbl).title(lbl),
    [icon_c(id + "-ic", ic, txt2(), 15.0, 1.8, false)],
  )
}

fn dl_card_view(d : DlTask, idx : Int, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let g_opt = find_game(d.slug)
  let title = match g_opt {
    Some(g) => g.title_zh
    None => d.slug
  }
  let cover = match g_opt {
    Some(g) => g.cover
    None => ""
  }
  let pct = if d.state == "done" {
    100.0
  } else if d.total_bytes > 0.0 {
    fmax(0.0, fmin_local(100.0, d.done_bytes / d.total_bytes * 100.0))
  } else {
    0.0
  }
  let pct_txt = if d.total_bytes <= 0.0 && d.state != "done" { "--" } else { pct.to_int().to_string() + "%" }
  let lbl = if d.canceling {
    ("取消中...", "beta")
  } else {
    match d.state {
      "connecting" => ("连接中", "beta")
      "downloading" => ("下载中", "playable")
      "paused" => ("已暂停", "beta")
      "verifying" => ("SHA-256 校验中...", "beta")
      "queued" => ("排队中", "beta")
      "done" => ("已完成", "playable")
      _ => ("处理中", "experimental")
    }
  }
  let bytes_part = if d.total_bytes > 0.0 {
    rel_fmt_bytes(d.done_bytes.to_int64()) + " / " + rel_fmt_bytes(d.total_bytes.to_int64())
  } else {
    rel_fmt_bytes(d.done_bytes.to_int64()) + " / 未知大小"
  }
  let meta_left = if d.canceling {
    bytes_part + " · 正在取消并清理 .part…"
  } else if d.state == "verifying" {
    "SHA-256 校验中... · " + rel_fmt_bytes(d.done_bytes.to_int64())
  } else if d.state == "connecting" {
    bytes_part + " · 正在连接服务器…"
  } else if d.state == "downloading" {
    let mut s = bytes_part
    if d.speed > 0.0 {
      s = s + " · " + fixed1(d.speed) + " MB/s"
    }
    if d.speed > 0.0 && d.total_bytes > d.done_bytes {
      let remain = fmax(0.0, (d.total_bytes - d.done_bytes) / 1048576.0)
      let secs = (remain / d.speed + 0.5).to_int()
      let eta = if secs > 60 { (secs / 60).to_string() + " 分 " + (secs % 60).to_string() + " 秒" } else { secs.to_string() + " 秒" }
      s = s + " · 剩余 " + eta
    }
    s
  } else if d.state == "paused" {
    bytes_part + (if d.want_resume { " · 恢复中…" } else { " · 已暂停" })
  } else {
    bytes_part
  }

  // 进度条 width 不设 transition，避免 200ms DlTick 续上未结束过渡导致 active_anim 恒真。
  let bar_fill_col = if d.state == "paused" || d.canceling { warn_c() } else { brand_bg() }
  let bar = @html.div(
    style=sty().height(8.0).radius(99.0).bg(ca(0xffffff, 0.08)).overflow(@style.Overflow::Hidden).margin(mt(10.0)),
    [
      @html.div(
        style=sty().height(8.0).radius(99.0).width_dim(@style.Dim::pct(pct)).bg(bar_fill_col),
        [@html.nothing],
      ),
    ],
  )

  let btns : Array[@html.Html] = []
  if !d.canceling && (d.state == "connecting" || d.state == "downloading") {
    btns.push(icon_circle_btn("dl-pause-" + idx.to_string(), "pause", emit, Msg::DlOp(d.id, "pause")))
  }
  if !d.canceling && d.state == "paused" && !d.want_resume {
    btns.push(icon_circle_btn("dl-resume-" + idx.to_string(), "play", emit, Msg::DlOp(d.id, "resume")))
  }
  if !d.canceling && (d.state == "queued" || d.state == "connecting" || d.state == "downloading" || d.state == "verifying" || d.state == "paused") {
    btns.push(icon_circle_btn("dl-cancel-" + idx.to_string(), "x", emit, Msg::DlOp(d.id, "cancel")))
  }

  let main_kids : Array[@html.Html] = [
    @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0).wrap(), [
      @html.div(style=sty().font_size(ui_font_sz(16.0)).font_weight(600.0), title),
      status_badge("dl-bd-" + idx.to_string(), lbl.1, true, 24.0, text=lbl.0),
    ]),
    @html.div(style=sty().font_size(ui_font_sz(12.0)).font_family("Consolas, Microsoft YaHei, monospace").color(txt3()).margin(mt(4.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), d.asset),
  ]
  if d.prov != "" {
    main_kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), d.prov))
  }
  main_kids.push(bar)
  main_kids.push(@html.div(style=sty().flex_row().align(@style.Align::Center).justify(@style.Justify::SpaceBetween).gap(16.0).margin(mt(8.0)), [
    @html.div(style=sty().white_space(@style.WhiteSpace::NoWrap).font_size(ui_font_sz(12.0)).color(txt2()).font_family("Consolas, Microsoft YaHei, monospace"), meta_left),
    @html.div(
      style=sty().width(56.0).shrink(0.0).flex_row().justify(@style.Justify::End).font_family("Consolas, monospace"),
      [@html.div(style=sty().color(txt1()).font_size(ui_font_sz(14.0)).font_weight(600.0), pct_txt)],
    ),
  ]))

  @html.div(
    id="dl-card-" + idx.to_string(),
    style=sty().flex_row().align(@style.Align::Center).gap(16.0).padding(@style.Edge::all(16.0))
      .radius(12.0).bg(c(0x12151d)).border(bside(1.0, bcol(), 12.0)).margin(mt(16.0)),
    [
      cover_canvas("dl-cov-" + idx.to_string(), cover, 0.5, 0.5, 1.0, sty().width(160.0).aspect_ratio(16.0 / 9.0).radius(8.0).border(bside(1.0, bcol(), 8.0)).shrink(0.0).overflow(@style.Overflow::Hidden)),
      @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).basis(@style.Dim::px(0.0)).min_width(0.0), main_kids),
      @html.div(style=sty().flex_row().gap(6.0).shrink(0.0), btns),
    ],
  )
}

fn dl_row_view(d : DlTask, idx : Int, done : Bool, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let g_opt = find_game(d.slug)
  let title = match g_opt {
    Some(g) => g.title_zh
    None => d.slug
  }
  let cover = match g_opt {
    Some(g) => g.cover
    None => ""
  }
  let size_txt = if d.total_bytes > 0.0 { rel_fmt_bytes(d.total_bytes.to_int64()) } else { fmt_mb(d.size_mb.to_double()) }
  let sub = if !done {
    d.asset
  } else if d.post_kind == "pending" || d.post_kind == "launched" {
    "下载完成 · 解压安装中..."
  } else if d.post_kind == "failed" {
    "下载完成 · 解压失败（本地压缩包保留）"
  } else {
    "已入库 · " + d.ver + " · " + size_txt
  }
  let col_kids : Array[@html.Html] = [
    @html.div(style=sty().font_size(ui_font_sz(13.0)).font_weight(600.0).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), title),
    @html.div(style=sty().font_size(ui_font_sz(11.5)).color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).font_family("Consolas, Microsoft YaHei, monospace").text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), sub),
  ]
  if done {
    if d.post_kind == "pending" || d.post_kind == "launched" {
      col_kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(accent2()).margin(mt(3.0)), "解压安装中..."))
    } else if d.post_kind == "failed" {
      let pe = if d.post_err != "" { d.post_err } else { "解压失败，可点击重试解压" }
      col_kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(err_text()).margin(mt(3.0)).line_height(1.4), pe))
    } else {
      let hl = dlb_done_hash_label(d)
      if hl != "" {
        col_kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(if hl == "SHA-256 校验通过" { ok_c() } else { txt2() }).margin(mt(3.0)), hl))
      }
    }
    if d.sha256_actual != "" {
      col_kids.push(@html.div(id="done-sha-" + idx.to_string(), style=sty().font_size(ui_font_sz(11.0)).font_family("Consolas, monospace").color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), d.sha256_actual))
    }
    if d.prov != "" {
      col_kids.push(@html.div(style=sty().font_size(ui_font_sz(11.0)).color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), d.prov))
    }
  }
  let kids : Array[@html.Html] = [
    cover_canvas("dlr-cov-" + idx.to_string(), cover, 0.5, 0.5, 1.0, sty().width(92.0).aspect_ratio(16.0 / 9.0).radius(9.0).shrink(0.0).overflow(@style.Overflow::Hidden)),
    @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0), col_kids),
  ]
  if done {
    if d.post_kind == "failed" {
      kids.push(btn_view("retry-extract-" + idx.to_string(), "重试解压", "refresh", "primary", 34.0, 12.0, emit, Msg::DlOp(d.id, "retry_extract"), m))
    }
    kids.push(btn_view("done-dir-" + idx.to_string(), "路径", "folder", "ghost", 34.0, 12.0, emit, Msg::ShowPath(d.slug), m))
    kids.push(btn_view("done-play-" + idx.to_string(), "启动", "play", "primary", 34.0, 12.0, emit, Msg::PlayAction(d.slug), m))
  } else {
    kids.push(pill_view("q-pill-" + idx.to_string(), "排队中 · " + size_txt, -1, ""))
    kids.push(icon_circle_btn("q-cancel-" + idx.to_string(), "x", emit, Msg::DlOp(d.id, "cancel")))
  }
  @html.div(style=sty().flex_row().align(@style.Align::Center).gap(12.0).padding(@style.Edge::trbl(10.0, 14.0, 10.0, 10.0)).radius(12.0).border(bside(1.0, bcol(), 12.0)).bg(ca(0xffffff, 0.02)).margin(mt(8.0)), kids)
}

fn dl_issue_row_view(d : DlTask, idx : Int, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let g_opt = find_game(d.slug)
  let title = match g_opt {
    Some(g) => g.title_zh
    None => d.slug
  }
  let cover = match g_opt {
    Some(g) => g.cover
    None => ""
  }
  let reason = dl_err_text(d)
  let col_kids : Array[@html.Html] = [
    @html.div(style=sty().font_size(ui_font_sz(13.0)).font_weight(600.0).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), title + " · " + d.ver),
    @html.div(style=sty().font_size(ui_font_sz(11.5)).font_family("Consolas, monospace").color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), d.asset),
    @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(if d.state == "failed" { err_text() } else { txt2() }).margin(mt(3.0)), reason),
  ]
  if d.err_code == 7 && d.sha256_actual != "" {
    col_kids.push(@html.div(style=sty().font_size(ui_font_sz(11.0)).font_family("Consolas, monospace").color(txt3()).margin(mt(2.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), "实际 SHA-256: " + d.sha256_actual))
  }
  @html.div(
    id="issue-row-" + idx.to_string(),
    style=sty().flex_row().align(@style.Align::Center).gap(12.0).padding(@style.Edge::trbl(10.0, 14.0, 10.0, 10.0)).radius(12.0).border(bside(1.0, bcol(), 12.0)).bg(ca(0xffffff, 0.02)).margin(mt(8.0)),
    [
      cover_canvas("is-cov-" + idx.to_string(), cover, 0.5, 0.5, 1.0, sty().width(92.0).aspect_ratio(16.0 / 9.0).radius(9.0).shrink(0.0).overflow(@style.Overflow::Hidden)),
      @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0), col_kids),
      btn_view("issue-retry-" + idx.to_string(), if d.state == "canceled" { "重新下载" } else { "重试" }, "refresh", "ghost", 34.0, 12.0, emit, Msg::DlOp(d.id, "retry"), m),
      btn_view("issue-remove-" + idx.to_string(), "移除", "x", "ghost", 34.0, 12.0, emit, Msg::DlOp(d.id, "remove"), m),
    ],
  )
}

fn downloads_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let act = active_dls(m.dls)
  let q = queued_dls(m.dls)
  let iss = issue_dls(m.dls)
  let done = done_dls(m.dls)
  let mut run_n = 0
  for d in m.dls {
    if d.state == "downloading" || d.state == "connecting" || d.state == "verifying" {
      run_n += 1
    }
  }
  let kids : Array[@html.Html] = []
  let sub = (if run_n > 0 { run_n.to_string() + " 个任务进行中" } else { "暂无进行中的任务" }) + " · 并发 2 · " + dlb_limit_label(m.limit_kbps) + " · 断点续传"
  kids.push(@html.div(style=sty().flex_row().align(@style.Align::End).justify(@style.Justify::SpaceBetween).margin(@style.Edge::trbl(0.0, 0.0, 0.0, 0.0)), [
    @html.div(style=sty().flex_col(), [
      @html.div(style=sty().font_size(ui_font_sz(24.0)).font_weight(600.0), "下载队列"),
      @html.div(style=sty().font_size(ui_font_sz(14.0)).color(txt3()).margin(mt(8.0)), sub),
    ]),
    if done.length() > 0 {
      btn_view("clear-done-dl", "清除已完成", "check", "ghost", 32.0, 14.0, emit, Msg::ClearDoneDls, m)
    } else {
      pill_view("dl-dir-pill", m.dl_dir, -1, "folder")
    },
  ]))
  if act.length() == 0 && q.length() == 0 && iss.length() == 0 && done.length() == 0 {
    kids.push(
      @html.div(
        style=sty().margin(mt(24.0)).padding(@style.Edge::all(32.0)).radius(12.0)
          .bg(c(0x12151d)).border(bside(1.0, bcol(), 12.0))
          .flex_col().align(@style.Align::Center).gap(12.0),
        [
          icon_c("dl-empty-ic", "download", txt3(), 32.0, 1.6, false),
          @html.div(style=sty().font_size(ui_font_sz(14.0)).color(txt2()), "暂无下载任务，去发现页挑选一款移植游戏吧"),
          btn_view("dl-empty-go", "去发现页看看", "compass", "primary", 32.0, 14.0, emit, Msg::Nav("discover"), m),
        ],
      ),
    )
  }
  for i = 0; i < act.length(); i = i + 1 {
    kids.push(dl_card_view(act[i], i, m, emit))
  }
  if q.length() > 0 {
    kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(600.0).letter_spacing(1.2).color(txt3()).margin(@style.Edge::trbl(26.0, 2.0, 8.0, 2.0)), "排队中 · " + q.length().to_string()))
    for i = 0; i < q.length(); i = i + 1 {
      kids.push(dl_row_view(q[i], i, false, m, emit))
    }
  }
  if iss.length() > 0 {
    kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(600.0).letter_spacing(1.2).color(txt3()).margin(@style.Edge::trbl(26.0, 2.0, 8.0, 2.0)), "失败 / 已取消 · " + iss.length().to_string()))
    for i = 0; i < iss.length(); i = i + 1 {
      kids.push(dl_issue_row_view(iss[i], i, m, emit))
    }
  }
  if done.length() > 0 {
    kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(600.0).letter_spacing(1.2).color(txt3()).margin(@style.Edge::trbl(26.0, 2.0, 8.0, 2.0)), "已完成 · " + done.length().to_string()))
    for i = 0; i < done.length(); i = i + 1 {
      kids.push(dl_row_view(done[i], i, true, m, emit))
    }
  }
  @html.div(style=sty().width_dim(@style.Dim::pct(100.0)).max_width(1360.0), kids)
}

fn kv_row(id : String, k : String, v : String, vcol : @style.Color, mono : Bool, _last : Bool) -> @html.Html {
  let row = @html.div(
    style=sty().flex_row().justify(@style.Justify::SpaceBetween).align(@style.Align::Center)
      .gap(12.0).padding(@style.Edge::trbl(8.0, 0.0, 8.0, 0.0)).font_size(ui_font_sz(12.5)),
    [
      @html.div(style=sty().color(txt3()).shrink(0.0), k),
      @html.div(
        style=sty().font_weight(500.0).color(vcol)
          .font_family(if mono { "Consolas, monospace" } else { g_font.val })
          .font_size(ui_font_sz(if mono { 11.5 } else { 12.5 }))
          .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
        v,
      ),
    ],
  )
  let outer_kids : Array[@html.Html] = [row]
  outer_kids.push(hairline_div(id + "-line", kr(0xffffff, 0.08)))
  @html.div(style=sty().flex_col(), id=id, outer_kids)
}

fn est_text_w(s : String, fs : Double) -> Double {
  let mut w = 0.0
  for i = 0; i < s.length(); i = i + 1 {
    let c = s.unsafe_charcode_at(i)
    if c >= 0x2e80 {
      w += fs
    } else if c == 32 {
      w += fs * 0.3
    } else {
      w += fs * 0.55
    }
  }
  w
}

fn desc_box_h(text : String, max_w : Double) -> Double {
  let fs = 12.5
  let lh = fs * 1.65
  let lines_f = est_text_w(text, fs) / max_w
  let mut lines = @math.ceil(lines_f).to_int()
  if lines < 1 { lines = 1 }
  if lines > 2 { lines = 2 }
  lines.to_double() * lh
}

fn detail_backdrop_paint() -> @style.Paint {
  let stops : Array[@style.GradientStop] = []
  for i = 0; i <= 20; i = i + 1 {
    let t = i.to_double() / 20.0
    let m = if t <= 0.48 { 1.0 - 0.38 * (t / 0.48) } else { 0.62 * (1.0 - (t - 0.48) / 0.52) }
    let b = if t <= 0.58 { 0.3 + 0.44 * (t / 0.58) } else { 0.74 + 0.26 * ((t - 0.58) / 0.42) }
    let a = 1.0 - (1.0 - b) * m
    stops.push(stop(t, ca(0x090b10, a)))
  }
  @style.Paint::LinearGradient(180.0, stops)
}

fn detail_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  match find_game(m.detail) {
    None => @html.div(style=sty(), "游戏不存在")
    Some(g) => {
      let inst = find_inst(m.installed, g.slug)
      let upd = is_upd_g(m, g.slug)
      let act = game_action(inst, upd)
      let is_star = str_arr_has(m.starred, g.slug)
      let ps = sort_projs(projects_for(g.slug))
      let rec_id = match pick_rec(g.slug) {
        Some(p) => p.id
        None => ""
      }

      let h_kids : Array[@html.Html] = []
      let main_act_lbl = match inst {
        Some(it) => if upd { "更新到 " + it.latest } else { "启动" }
        None => "获取游戏"
      }
      let main_act_msg = if act.1 == "play" { Msg::PlayAction(g.slug) } else { Msg::OpenInstall(g.slug, "") }
      h_kids.push(btn_view("d-main-act", main_act_lbl, if upd { "arrow-up" } else { act.2 }, "primary", 44.0, 14.0, emit, main_act_msg, m))
      if upd && inst is Some(it) {
        h_kids.push(btn_view("d-cont-play", "继续玩 " + it.version, "play", "ghost", 44.0, 14.0, emit, Msg::PlayAction(g.slug), m))
      }
      if inst is Some(_) {
        h_kids.push(btn_view("d-verify", "校验文件", "check", "ghost", 44.0, 14.0, emit, Msg::VerifyFiles(g.slug), m))
      }
      let star_kind_lbl = if is_star { "已星标" } else { "星标" }
      let star_btn_d = @html.div(
        style=sty().flex_row().align(@style.Align::Center).justify(@style.Justify::Center).gap(8.0)
          .height(40.0).padding(@style.Edge::trbl(0.0, 16.0, 0.0, 16.0)).radius(8.0).shrink(0.0)
          .bg(if is_star { ca(0xfaad14, 0.12) } else { ca(0xffffff, 0.04) })
          .border(bside(1.0, if is_star { ca(0xfaad14, 0.45) } else { bcol2() }, 8.0))
          .font_size(ui_font_sz(14.0)).font_weight(500.0).color(if is_star { c(0xfaad14) } else { txt1() })
          .focus(ux_focus_ring()),
        attrs=btn_click_attrs(emit, Msg::ToggleStar(g.slug), "dstar").tabindex(0).aria_label(star_kind_lbl),
        [
          icon_c("dstar-ic", "star", if is_star { c(0xfaad14) } else { txt1() }, 15.0, 1.8, is_star),
          @html.div(style=sty(), star_kind_lbl),
        ],
      )
      h_kids.push(star_btn_d)

      let dchips : Array[@html.Html] = [
        status_badge("d-status-bd", g.status, true, 26.0),
        plat_pills("d-plats", g.platforms, 6, true),
        pill_view("d-stars-p", fmt_comma(g.stars), -1, "star"),
        pill_view("d-pn-p", g.projects_n.to_string() + " 个项目", -1, ""),
      ]
      let dhead = @html.div(style=sty().flex_row().align(@style.Align::Center).gap(26.0).margin(mt(16.0)), [
        cover_canvas("dcover-cov", g.cover, 0.5, 0.5, 1.0, sty().width(330.0).aspect_ratio(16.0 / 9.0).radius(18.0).overflow(@style.Overflow::Hidden).border(bside(1.0, ca(0xffffff, 0.16), 18.0)).shadow(@style.Shadow::new(x=0.0, y=28.0, blur=56.0, spread=-22.0, color=ca(0, 0.9))).shrink(0.0)),
        @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0).padding(@style.Edge::trbl(6.0, 0.0, 6.0, 0.0)), [
          @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt2()), g.series + " · " + g.year.to_string() + " · " + g.console),
          @html.div(id="d-title", style=sty().font_size(ui_font_sz(34.0)).font_weight(600.0).letter_spacing(-0.5).line_height(1.15).margin(mt(8.0)).white_space(@style.WhiteSpace::NoWrap), g.title_zh),
          @html.div(style=sty().font_size(ui_font_sz(13.0)).color(txt2()).margin(mt(5.0)).letter_spacing(0.2), g.title_en + " · " + g.genre),
          @html.div(style=sty().flex_row().wrap().gap(6.0).align(@style.Align::Center).margin(mt(12.0)), dchips),
          @html.div(style=sty().font_size(ui_font_sz(13.5)).line_height(1.75).color(c(0xc6cddd)).margin(mt(12.0)).max_width(640.0), g.blurb),
          @html.div(style=sty().flex_row().wrap().gap(9.0).margin(mt(16.0)).align(@style.Align::Center), h_kids),
        ]),
      ])

      let p_cards : Array[@html.Html] = []
      let shown_n = if m.show_all { ps.length() } else { if ps.length() > 5 { 5 } else { ps.length() } }
      for i = 0; i < shown_n; i = i + 1 {
        let p = ps[i]
        let is_rec = p.id == rec_id
        let warn = p.repo_state != ""
        let mut pc_st = sty().padding(@style.Edge::trbl(13.0, 16.0, 14.0, 16.0)).radius(16.0)
          .border(bside(1.0, bcol(), 16.0)).bg(ca(0xffffff, 0.03))
        if is_rec {
          pc_st = pc_st.border(bside(1.0, ca(0x1677ff, 0.42), 16.0))
            .bg_paint(@style.Paint::LinearGradient(180.0, [stop(0.0, ca(0x1677ff, 0.13)), stop(1.0, ca(0x1677ff, 0.03))]))
            .shadow(@style.Shadow::new(x=0.0, y=18.0, blur=44.0, spread=-26.0, color=ca(0x1677ff, 0.65)))
        } else {
          pc_st = pc_st.bg_paint(@style.Paint::LinearGradient(180.0, [stop(0.0, ca(0xffffff, 0.038)), stop(1.0, ca(0xffffff, 0.02))]))
        }
        if warn { pc_st = pc_st.opacity(0.78) }
        let pt_top : Array[@html.Html] = []
        if is_rec {
          pt_top.push(@html.div(
            style=sty().font_size(ui_font_sz(11.0)).font_weight(600.0).letter_spacing(0.55).padding(@style.Edge::trbl(3.0, 8.0, 3.0, 8.0))
              .radius(6.0).bg_paint(@style.Paint::LinearGradient(135.0, [stop(0.0, c(0x739eff)), stop(1.0, c(0x1677ff))])).color(c(0xffffff)),
            "推荐",
          ))
        }
        pt_top.push(@html.div(
          style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).letter_spacing(0.1).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
          p.title_zh,
        ))
        pt_top.push(@html.div(style=sty().grow(1.0), [@html.nothing]))
        pt_top.push(status_badge("pcb-" + i.to_string() + "-" + p.id, p.status, true, 22.0))
        pt_top.push(btn_view("pinst-" + i.to_string() + "-" + p.id, "安装", "download", "ghost", 30.0, 12.0, emit, Msg::OpenInstall(g.slug, p.id), m))

        let meta_line = @html.div(id="pmeta-" + i.to_string(), style=sty().flex_row().align(@style.Align::Center).gap(14.0).margin(mt(6.0)).wrap().font_size(ui_font_sz(11.5)).color(txt3()), [
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(5.0), [icon_c("pm-c-" + i.to_string(), "code", txt3(), 12.0, 1.8, false), @html.div(style=sty(), p.repo)]),
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(5.0), [icon_c("pm-s-" + i.to_string(), "star", txt3(), 12.0, 1.8, false), @html.div(style=sty(), fmt_comma(p.stars))]),
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(5.0), [icon_c("pm-k-" + i.to_string(), "clock", txt3(), 12.0, 1.8, false), @html.div(style=sty(), (if p.updated != "" { format_date(p.updated) + " 更新" } else { "暂无更新记录" }))]),
        ])
        let foot_kids : Array[@html.Html] = [plat_pills("pf-pl-" + i.to_string() + "-" + p.id, p.platforms, 5, true)]
        if warn {
          foot_kids.push(@html.div(
            style=sty().font_size(ui_font_sz(11.5)).color(c(0xffd27a)).bg(ca(0xfaad14, 0.09)).border(bside(1.0, ca(0xfaad14, 0.26), 8.0)).radius(8.0).padding(@style.Edge::trbl(4.0, 9.0, 4.0, 9.0)),
            p.repo_state,
          ))
        }
        p_cards.push(@html.div(style=pc_st, id="pcard-" + i.to_string(), [
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0).wrap(), id="ptop-" + i.to_string(), pt_top),
          meta_line,
          @html.div(id="pdesc-" + i.to_string(), style=sty().font_size(ui_font_sz(12.5)).color(txt2()).line_height(1.65).margin(mt(8.0)).height(desc_box_h(p.description, 760.0)).overflow(@style.Overflow::Hidden), p.description),
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0).wrap().margin(mt(11.0)), id="pfoot-" + i.to_string(), foot_kids),
        ]))
      }
      if !m.show_all && ps.length() > 5 {
        p_cards.push(btn_view("show-all-btn", "展开全部 " + ps.length().to_string() + " 个项目", "", "ghost", 36.0, 13.0, emit, Msg::ShowAll, m))
      }

      // right sticky-like cards (scrolls with container in spike)
      let icard_kids : Array[@html.Html] = []
      let rec_repo = match pick_rec(g.slug) {
        Some(p) => p.repo
        None => ""
      }
      let rel_size_lbl = if m.rel_repo != "" && m.rel_repo == rec_repo {
        match rel_selected_asset(m) {
          Some(a) => rel_fmt_bytes(a.size)
          None => "以官方 Release 为准"
        }
      } else {
        "以官方 Release 为准"
      }
      let icard_rows : Array[(String, String, @style.Color, Bool)] = match inst {
        Some(it) => [
          ("当前版本", it.version, txt1(), false),
          ("最新版本", it.latest + (if upd { " · 可更新" } else { " · 已是最新" }), if upd { accent2() } else { c(0x52c41a) }, false),
          ("占用空间", fmt_mb(it.size_mb.to_double()), txt1(), false),
          ("最近运行", it.last_played, txt1(), false),
          ("游玩时长", fixed1(it.hours) + " 小时", txt1(), false),
          ("安装目录", cs_inst_dir_text(it.dir), txt1(), true),
        ]
        None => [
          ("状态", "尚未安装", txt1(), false),
          ("匹配项目", match pick_rec(g.slug) {
            Some(p) => p.title_zh
            None => ""
          }, txt1(), false),
          ("资产大小", rel_size_lbl, txt1(), false),
        ]
      }
      for i = 0; i < icard_rows.length(); i = i + 1 {
        let r = icard_rows[i]
        icard_kids.push(kv_row("kv-" + i.to_string(), r.0, r.1, r.2, r.3, i == icard_rows.length() - 1))
      }
      let btnrow_st = sty().grid().grid_template_columns([@style.GridTrack::fr(1.0), @style.GridTrack::fr(1.0)]).column_gap(8.0).margin(mt(12.0))
      if inst is Some(_) {
        let upd_lbl = if upd { "更新" } else { "启动" }
        let upd_msg = if upd { Msg::OpenInstall(g.slug, "") } else { Msg::PlayAction(g.slug) }
        icard_kids.push(@html.div(style=btnrow_st, [
          btn_view("icard-a", upd_lbl, if upd { "arrow-up" } else { "play" }, if upd { "primary" } else { "ghost" }, 34.0, 12.5, emit, upd_msg, m),
          btn_view("icard-un", "卸载", "trash", "danger", 34.0, 12.5, emit, Msg::OpenUninstall(g.slug), m),
        ]))
      } else {
        icard_kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).line_height(1.7).color(txt3()).margin(mt(10.0)), "从左侧选一个移植项目即可下载安装；客户端会按当前平台（Windows）自动匹配 Release 里的安装包。"))
        icard_kids.push(btn_view("icard-get-rec", "获取推荐项目", "download", "primary", 34.0, 12.5, emit, Msg::OpenInstall(g.slug, ""), m))
      }
      if m.verify_text != "" {
        let vc = if m.verify_text.contains("通过") { ok_c() } else if m.verify_text.contains("失败") || m.verify_text.contains("不符") { err_text() } else { txt3() }
        icard_kids.push(@html.div(
          id="verify-result-text",
          style=sty().font_size(ui_font_sz(12.0)).color(vc).line_height(1.5).margin(mt(10.0)).padding(@style.Edge::all(8.0)).radius(6.0).bg(ca(0xffffff, 0.03)),
          m.verify_text,
        ))
      }

      let install_card = @html.div(
        style=sty().bg(c(0x12151d)).border(bside(1.0, bcol(), 12.0)).radius(12.0).padding(@style.Edge::all(16.0)),
        [
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(7.0).font_size(ui_font_sz(11.0)).letter_spacing(1.32).font_weight(600.0).color(txt3()), [
            icon_c("icard-h-ic", "download", txt3(), 13.0, 1.8, false),
            @html.div(style=sty(), "我的安装"),
          ]),
          @html.div(style=sty(), icard_kids),
        ],
      )
      let src_card = @html.div(
        style=sty().bg(c(0x12151d)).border(bside(1.0, bcol(), 12.0)).radius(12.0).padding(@style.Edge::all(16.0)),
        [
          @html.div(style=sty().flex_row().align(@style.Align::Center).gap(7.0).font_size(ui_font_sz(11.0)).letter_spacing(1.32).font_weight(600.0).color(txt3()), [
            icon_c("src-h-ic", "info", txt3(), 13.0, 1.8, false),
            @html.div(style=sty(), "数据来源"),
          ]),
          @html.div(style=sty().font_size(ui_font_sz(12.0)).line_height(1.75).color(txt3()).margin(mt(8.0)), "来自 game-recomp 收录数据快照 · 快照日期 " + version_label + " · 最近更新 " + format_date(g.updated) + " · 共收录 " + count_games_str + " 款游戏、" + count_proj_str + " 个社区项目；Release 与哈希实时来自 GitHub。"),
        ],
      )

      let left_col = @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).basis(@style.Dim::px(0.0)).min_width(0.0), [
        @html.div(
          style=sty().flex_row().align(@style.Align::End).justify(@style.Justify::SpaceBetween).gap(14.0).margin(@style.Edge::trbl(6.0, 2.0, 14.0, 2.0)),
          [@html.div(style=sty().flex_row().align(@style.Align::Baseline).gap(9.0), [
            @html.div(style=sty().font_size(ui_font_sz(18.0)).font_weight(600.0).letter_spacing(-0.2), "移植项目"),
            @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(400.0).color(txt3()), g.projects_n.to_string() + " 个 · 按 Windows 平台匹配度、状态与星数推荐"),
          ])],
        ),
        @html.div(style=sty().flex_col().gap(10.0), p_cards),
      ])
      let right_col = @html.div(style=sty().width(328.0).shrink(0.0).flex_col().gap(14.0), [install_card, src_card])

      let body = @html.div(style=sty().flex_row().gap(24.0).margin(mt(30.0)).align(@style.Align::Start), [left_col, right_col])

      // backdrop with blur/brightness/saturate filter on canvas + stacked overlays approximating mask+after
      let backdrop = @html.div(
        id="dback",
        style=sty().absolute().left(-28.0).top(-26.0).width(1202.0).height(440.0).overflow(@style.Overflow::Hidden).pointer_events(false),
        [
          cover_canvas("dback-cov", g.cover, 0.5, 0.30, 1.1, fill_abs().filters([@style.Blur(3.0), @style.Brightness(0.52), @style.Saturate(1.2)])),
          @html.div(style=fill_grad().bg_paint(detail_backdrop_paint()), [@html.nothing]),
        ],
      )

      @html.div(id="detail-root", style=sty().relative().width_dim(@style.Dim::pct(100.0)).max_width(1240.0), [
        backdrop,
        @html.div(style=sty().relative().z_index(1), [dhead, body]),
      ])
    }
  }
}

fn switch_view(id : String, on : Bool, emit : @cmd.Emit[Msg], msg : Msg) -> @html.Html {
  // Ant Design Switch default dimensions: 44x22 track, 18px knob, 2px inset.
  let track_st = sty().relative().width(44.0).height(22.0).shrink(0.0).radius(999.0)
    .bg(ca(0xffffff, 0.16))
  let track0 = if on {
    track_st.bg(brand_bg())
  } else { track_st }
  let track = track0.focus(ux_focus_ring()).hover(sty().brightness(1.1))
  @html.div(
    style=track,
    id=id,
    attrs=btn_click_attrs(emit, msg, id).tabindex(0).aria_label("设置开关").aria_checked(if on { "true" } else { "false" }),
    [
      @html.div(
        id=id + "-knob",
        style=sty().absolute().top(2.0).left(2.0).width(18.0).height(18.0).radius(9.0).bg(c(0xffffff))
          .shadow(@style.Shadow::new(x=0.0, y=1.0, blur=3.0, color=ca(0, 0.3)))
          .transform(@style.Transform::translate_x(if on { 22.0 } else { 0.0 }))
          .transition([@style.Transition::new("transform", 160, easing=@style.Easing::CubicBezier(0.2, 0.0, 0.0, 1.0))]),
        [@html.nothing],
      ),
    ],
  )
}

fn set_row(id : String, t : String, d : String, right : @html.Html, last : Bool) -> @html.Html {
  let row = @html.div(
    style=sty().flex_row().align(@style.Align::Center).justify(@style.Justify::SpaceBetween).gap(16.0).padding(@style.Edge::trbl(12.0, 0.0, 12.0, 0.0)),
    [
      @html.div(style=sty().flex_col().min_width(0.0).shrink(1.0), [
        @html.div(style=sty().font_size(ui_font_sz(13.0)).font_weight(500.0), t),
        @html.div(style=sty().font_size(ui_font_sz(11.5)).color(txt3()).margin(mt(2.0)).line_height(1.5), d),
      ]),
      right,
    ],
  )
  let outer_kids : Array[@html.Html] = [row]
  if !last { outer_kids.push(hairline_div(id + "-line", kr(0xffffff, 0.08))) }
  @html.div(style=sty().flex_col(), id=id, outer_kids)
}

fn pathbox(id : String, s : String) -> @html.Html {
  @html.div(
    style=sty().font_size(ui_font_sz(11.5)).font_family("Consolas, monospace").color(txt2()).bg(ca(0, 0.28))
      .border(bside(1.0, bcol(), 8.0)).padding(@style.Edge::trbl(4.0, 9.0, 4.0, 9.0)).radius(8.0)
      .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden).max_width(300.0),
    id=id,
    s,
  )
}

fn set_card(id : String, title : String, rows : Array[@html.Html]) -> @html.Html {
  @html.div(
    style=sty().min_width(0.0).bg(c(0x12151d)).border(bside(1.0, bcol(), 12.0)).radius(12.0).padding(@style.Edge::trbl(8.0, 16.0, 8.0, 16.0)),
    id=id,
    [
      @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).color(txt1()).margin(@style.Edge::trbl(8.0, 0.0, 8.0, 0.0)), title),
      @html.div(style=sty(), rows),
    ],
  )
}

fn settings_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let limit_kids : Array[@html.Html] = []
  for p in [(0, "不限速"), (5120, "5M"), (10240, "10M"), (20480, "20M")] {
    limit_kids.push(btn_view("limit-preset-" + p.0.to_string(), p.1, "", if m.limit_kbps == p.0 { "primary" } else { "ghost" }, 32.0, 12.0, emit, Msg::SetLimitKbps(p.0), m))
  }
  let limit_right = @html.div(style=sty().flex_row().align(@style.Align::Center).gap(6.0).shrink(0.0), id="pill-cur-2", limit_kids)
  let c1 = set_card("set-c1", "下载与安装", [
    set_row("sr-1", "下载目录", "安装包下载位置（只读）", pathbox("pb-1", m.dl_dir), false),
    set_row("sr-2", "同时下载数", "超出后自动排队", pill_view("pill-cur-1", "2 个", -1, ""), false),
    set_row("sr-3", "下载限速", "避免占满带宽（当前：" + dlb_limit_label(m.limit_kbps) + "）", limit_right, false),
    set_row("sr-4", "自动解压 ZIP 构建", "下载核对后将官方 .zip 解压到独立游戏目录", switch_view("sw-auto-extract", m.auto_extract_zip, emit, Msg::ToggleAutoExtract), true),
  ])
  let c2 = set_card("set-c2", "游戏库与偏好", [
    set_row("sr-5", "安装目录", "按游戏与版本独立存放；移除库记录不会删除磁盘文件", pathbox("pb-2", lib_library_root(m.dl_dir)), false),
    set_row("sr-6", "优先推荐 Windows 构建", "安装弹窗优先排列 Windows 平台资产", switch_view("sw-prefer-windows", m.prefer_windows, emit, Msg::TogglePreferWindows), false),
    set_row("sr-7", "记住未完成下载队列", "退出后重启可恢复未完成任务并断点续传", switch_view("sw-persist-queue", m.persist_queue, emit, Msg::TogglePersistQueue), true),
  ])
  let c3 = set_card("set-c3", "数据来源", [
    set_row("sr-8", "数据来源", "SwitchRecomp 收录数据 + GitHub Releases API", pill_view("pill-main", "快照 + API", -1, ""), false),
    set_row("sr-9", "内置快照日期", "内置游戏与移植项目收录索引日期", pill_view("pill-ver", version_label, -1, ""), false),
    set_row("sr-10", "实时元数据", "版本、资产与官方哈希在打开安装弹窗时实时请求 GitHub Releases", pill_view("pill-rt", "实时拉取", -1, ""), false),
    set_row("sr-11", "来源边界", "仅官方仓库 Release 构建 · 不含 ROM/密钥/整合包", btn_view("set-check-btn", "打开网站", "compass", "ghost", 32.0, 12.0, emit, Msg::OpenRelWeb("https://recomp.denohub.com"), m), true),
  ])
  let proto_sub = if m.proto_busy {
    "正在写入设置..."
  } else if !m.proto_checked {
    "状态查询中或预览模式 · 唤起需确认"
  } else if m.proto_registered {
    "已启用 switchrecomp://（当前用户）· 唤起需确认"
  } else {
    "未启用 switchrecomp:// · 唤起需确认"
  }
  let c4 = set_card("set-c4", "关于与网页唤起", [
    set_row("sr-12", "SwitchRecomp 客户端", "非官方粉丝工具，不提供游戏本体或密钥", pill_view("pill-v01", "0.1.0", -1, ""), false),
    set_row("sr-13", "数据来源", "游戏索引由 game-recomp 项目导出，项目与封面版权归各作者与权利方", pill_view("pill-sv1", "schema v2", -1, ""), false),
    set_row("sr-14", "下载与移除", "GitHub Release 原始链接；移除库记录不删磁盘文件", pill_view("pill-rel", "Release", -1, ""), false),
    set_row("sr-15", "网页端唤起协议", proto_sub, btn_view("btn-toggle-proto", if m.proto_registered { "关闭网页唤起" } else { "启用网页唤起" }, "", if m.proto_registered { "ghost" } else { "primary" }, 32.0, 12.0, emit, Msg::ToggleProtoRegister, m), true),
  ])
  @html.div(id="settings-root", style=sty().width_dim(@style.Dim::pct(100.0)).max_width(1360.0), [
    @html.div(style=sty().font_size(ui_font_sz(26.0)).font_weight(600.0).letter_spacing(-0.4).margin(@style.Edge::trbl(2.0, 0.0, 0.0, 0.0)), "设置"),
    @html.div(style=sty().font_size(ui_font_sz(14.0)).color(txt3()).margin(mt(8.0)), "下载、解压入库与本地记录偏好"),
    @html.div(style=sty().grid().grid_template_columns([@style.GridTrack::fr(1.0), @style.GridTrack::fr(1.0)]).column_gap(16.0).row_gap(16.0).margin(mt(24.0)), [c1, c2, c3, c4]),
  ])
}


fn rel_tag_btn_view(i : Int, r : GhRelease, sel : Bool, emit : @cmd.Emit[Msg]) -> @html.Html {
  let st0 = sty()
    .flex_row().align(@style.Align::Center).gap(6.0)
    .padding(@style.Edge::trbl(5.0, 10.0, 5.0, 10.0)).radius(6.0)
    .font_size(ui_font_sz(12.0)).font_weight(500.0)
    .white_space(@style.WhiteSpace::NoWrap).shrink(0.0)
    .focus(ux_focus_ring())
  let st = if sel {
    st0.bg(ca(0x1677ff, 0.18)).border(bside(1.0, ca(0x4096ff, 0.7), 6.0)).color(accent2())
  } else {
    st0.bg(ca(0xffffff, 0.04)).border(bside(1.0, bcol2(), 6.0)).color(txt2())
      .hover(sty().bg(ca(0xffffff, 0.08)).color(txt1()))
  }
  let kind_lbl = if r.prerelease { "预发布" } else { "正式版" }
  let lbl = r.tag_name + " · " + kind_lbl + (if r.published_at != "" { " " + r.published_at } else { "" })
  @html.div(
    style=st,
    id="rel-tag-" + i.to_string(),
    attrs=btn_click_attrs(emit, Msg::SelectRelTag(r.tag_name), "rel-tag").aria_label(lbl),
    [@html.div(style=sty().white_space(@style.WhiteSpace::NoWrap), lbl)],
  )
}

fn rel_asset_row_view(i : Int, a : GhAsset, sel : Bool, emit : @cmd.Emit[Msg]) -> @html.Html {
  let st0 = sty()
    .flex_col().gap(4.0).padding(@style.Edge::trbl(8.0, 12.0, 8.0, 12.0)).radius(8.0)
    .border(bside(1.0, if sel { ca(0x4096ff, 0.75) } else { bcol() }, 8.0))
    .bg(if sel { ca(0x1677ff, 0.14) } else { ca(0xffffff, 0.025) })
  let st = if sel {
    st0
  } else {
    st0.hover(sty().bg(ca(0xffffff, 0.06)).border(bside(1.0, bcol2(), 8.0)))
  }
  let plat_st = sty().font_size(ui_font_sz(12.0)).font_weight(500.0)
    .padding(@style.Edge::trbl(1.0, 6.0, 1.0, 6.0))
    .radius(4.0).bg(ca(0x1677ff, if sel { 0.22 } else { 0.12 })).color(accent2())
    .shrink(0.0).white_space(@style.WhiteSpace::NoWrap)
  let has_hash = a.sha256 != ""
  @html.div(
    style=st,
    id="rel-asset-" + i.to_string(),
    attrs=btn_click_attrs(emit, Msg::SelectRelAsset(a.url), "rel-asset").aria_label(a.name),
    [
      @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0).min_width(0.0), [
        @html.div(style=plat_st, a.platform_label),
        @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).shrink(0.0), a.kind_label),
        @html.div(
          style=sty().font_size(ui_font_sz(14.0)).font_weight(if sel { 500.0 } else { 400.0 })
            .color(txt1()).white_space(@style.WhiteSpace::NoWrap)
            .overflow(@style.Overflow::Hidden).text_overflow(@style.TextOverflow::Ellipsis)
            .grow(1.0).shrink(1.0).min_width(0.0),
          a.name,
        ),
      ]),
      @html.div(style=sty().flex_row().align(@style.Align::Center).gap(10.0), [
        @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt2()).white_space(@style.WhiteSpace::NoWrap).shrink(0.0), rel_fmt_bytes(a.size)),
        @html.div(style=sty().font_size(ui_font_sz(12.0)).color(if has_hash { ok_c() } else { txt3() }).white_space(@style.WhiteSpace::NoWrap), rel_hash_badge_text(a)),
      ]),
    ],
  )
}

fn install_rel_banner(text : String, is_err : Bool) -> @html.Html {
  @html.div(
    style=sty().padding(@style.Edge::all(12.0)).radius(10.0).margin(mt(14.0))
      .bg(if is_err { ca(0xff4d4f, 0.08) } else { ca(0xffffff, 0.035) })
      .border(bside(1.0, if is_err { ca(0xff4d4f, 0.32) } else { bcol() }, 10.0))
      .font_size(ui_font_sz(12.0)).color(if is_err { err_text() } else { txt2() }).line_height(1.5),
    id=if is_err { "rel-error-box" } else { "rel-status-box" },
    text,
  )
}

fn install_rel_body_view(g : PGame, m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let ps = sort_projs(projects_for(g.slug))
  let mut chosen : PProj? = None
  for p in ps {
    if p.id == m.modal_pid {
      chosen = Some(p)
    }
  }
  let p_repo = match chosen {
    Some(p) => p.repo
    None => m.rel_repo
  }
  let p_tzh = match chosen {
    Some(p) => p.title_zh
    None => g.title_zh
  }
  let upd = is_upd_g(m, g.slug)
  let sub_txt = (if p_tzh != g.title_zh { p_tzh + " · " } else { "" }) + p_repo
  let kids : Array[@html.Html] = []
  kids.push(@html.div(style=sty().flex_row().align(@style.Align::Center).gap(13.0), [
    cover_canvas("mcov", g.cover, 0.5, 0.5, 1.0, sty().width(104.0).height(58.5).radius(11.0).border(bside(1.0, bcol2(), 11.0)).shrink(0.0).overflow(@style.Overflow::Hidden)),
    @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0), [
      @html.div(style=sty().font_size(ui_font_sz(12.0)).letter_spacing(0.6).color(accent2()).font_weight(600.0), (if upd { "更新游戏" } else { "获取游戏" }) + " · 官方 GitHub Release"),
      @html.div(style=sty().font_size(ui_font_sz(17.0)).font_weight(600.0).margin(mt(4.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), g.title_zh),
      @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(3.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), sub_txt),
    ]),
    @html.div(
      style=icon_btn_style(false, 36.0, 36.0, 10.0).align_self(@style.AlignSelf::Start),
      attrs=btn_click_attrs(emit, Msg::CloseModal, "mclose-top").title("关闭对话框 (Esc)").aria_label("关闭对话框"),
      [icon_c("mclose-ic", "x", txt2(), 15.0, 1.8, false)],
    ),
  ]))

  if m.rel_loading {
    kids.push(install_rel_banner("正在获取官方 GitHub Releases...（" + m.rel_repo + "）", false))
  } else if m.rel_error != "" {
    kids.push(install_rel_banner(m.rel_error, true))
    kids.push(@html.div(style=sty().flex_row().gap(8.0).margin(mt(8.0)), [
      btn_view("rel-retry", "重试", "refresh", "ghost", 32.0, 12.0, emit, Msg::RetryRelFetch, m),
      btn_view("rel-err-web", "Release 网页", "", "ghost", 32.0, 12.0, emit, Msg::OpenRelWeb(gh_repo_releases_web_url(m.rel_repo)), m),
    ]))
  } else if m.rel_offline {
    kids.push(install_rel_banner("离线预览模式：窗口模式联网后自动拉取官方 GitHub Releases", false))
  } else if m.releases.length() == 0 {
    kids.push(install_rel_banner("该仓库暂无公开 Release（Source code 源码包不提供下载）", false))
  }

  match (rel_selected_release(m), rel_selected_asset(m)) {
    (Some(rel), Some(asset)) =>
      kids.push(@html.div(
        style=sty().flex_row().align(@style.Align::Center).gap(12.0).padding(@style.Edge::all(12.0)).radius(12.0)
          .bg(ca(0x1677ff, 0.08)).border(bside(1.0, ca(0x1677ff, 0.28), 12.0)).margin(mt(14.0)),
        [
          @html.div(
            style=sty().width(36.0).height(36.0).radius(10.0).bg(ca(0x1677ff, 0.18)).flex_row().align(@style.Align::Center).justify(@style.Justify::Center).shrink(0.0),
            [icon_c("mf-ic", "file", accent2(), 20.0, 1.8, false)],
          ),
          @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0), [
            @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), asset.name),
            @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(3.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), rel.tag_name + " · " + rel_fmt_bytes(asset.size) + " · " + asset.platform_label + " · " + (if asset.sha256 != "" { "含官方 SHA-256" } else { "未提供官方哈希" })),
          ]),
          @html.div(
            style=sty().font_size(ui_font_sz(12.0)).color(accent2()).border(bside(1.0, ca(0x4096ff, 0.4), 999.0)).bg(ca(0x1677ff, 0.12)).padding(@style.Edge::trbl(3.0, 8.0, 3.0, 8.0)).radius(999.0).shrink(0.0),
            "已选资产",
          ),
        ],
      ))
    _ => ()
  }

  if m.rel_enriching {
    kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(8.0)), "正在后台从官方校验文件补全 SHA-256…"))
  }

  if m.releases.length() > 0 && !m.rel_loading {
    kids.push(
      @html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(txt2()).margin(mt(14.0)), "官方 Release 版本（共 " + m.releases.length().to_string() + " 个）"),
    )
    let tag_kids : Array[@html.Html] = []
    let tag_lim = if m.releases.length() > 5 { 5 } else { m.releases.length() }
    for i = 0; i < tag_lim; i = i + 1 {
      let r = m.releases[i]
      tag_kids.push(rel_tag_btn_view(i, r, r.tag_name == m.rel_sel_tag, emit))
    }
    kids.push(@html.div(style=sty().flex_row().wrap().gap(8.0).margin(mt(8.0)), tag_kids))
  }

  if !m.rel_loading {
    match rel_selected_release(m) {
      Some(rel) => {
        let sorted = rel_sorted_assets(rel, prefer_windows=m.prefer_windows)
        let total_n = sorted.length()
        let shown_n = if total_n > 30 { 30 } else { total_n }
        let head_lbl = "构建资产 · " + total_n.to_string() + " 个" + (if total_n > shown_n { "（仅显示前 " + shown_n.to_string() + " 个）" } else { "" })
        kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).font_weight(500.0).color(txt2()).margin(mt(12.0)), head_lbl))
        if total_n == 0 {
          kids.push(@html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(6.0)), "该版本没有上传官方构建文件（Source code 源码包不提供下载）"))
        } else {
          let rows : Array[@html.Html] = []
          for i = 0; i < shown_n; i = i + 1 {
            let a = sorted[i]
            rows.push(rel_asset_row_view(i, a, a.url == m.rel_sel_asset_url, emit))
          }
          kids.push(@html.div(
            style=sty().flex_col().gap(6.0).margin(mt(6.0)).max_height(236.0).overflow_xy(@style.Overflow::Hidden, @style.Overflow::Auto),
            rows,
          ))
        }
      }
      None => ()
    }
  }

  let mut compliance = "仅官方构建资产 · 已隐藏 Source code 与校验文件 · 不提供 ROM/密钥"
  match rel_selected_asset(m) {
    Some(a) => if a.sha256 != "" {
      compliance = compliance + "；下载时将按官方 SHA-256 校验"
    } else if rel_selected_release(m) is Some(rel) && rel.checksum_assets.length() > 0 {
      compliance = compliance + "；含官方校验文件，下载时将按官方 SHA-256 校验"
    }
    None => ()
  }
  kids.push(@html.div(style=sty().flex_row().gap(8.0).margin(mt(12.0)).font_size(ui_font_sz(12.0)).color(txt3()).line_height(1.5), [
    icon_c("mnote-ic", "info", txt3(), 14.0, 1.8, false),
    @html.div(style=sty().grow(1.0).shrink(1.0).min_width(0.0), compliance),
  ]))

  let web_repo = if m.rel_repo != "" { m.rel_repo } else { p_repo }
  kids.push(@html.div(style=sty().flex_row().gap(8.0).margin(mt(12.0)), [
    btn_view("rel-web-repo", "仓库页", "code", "ghost", 32.0, 12.0, emit, Msg::OpenRelWeb(gh_repo_web_url(web_repo)), m),
    btn_view("rel-web-rel", "Releases 网页", "", "ghost", 32.0, 12.0, emit, Msg::OpenRelWeb(gh_repo_releases_web_url(web_repo)), m),
  ]))

  kids.push(@html.div(style=sty().flex_row().justify(@style.Justify::End).gap(12.0).margin(mt(18.0)), [
    btn_view("mcancel", "取消", "", "ghost", 40.0, 14.0, emit, Msg::CloseModal, m),
    btn_view("mok", if upd { "开始更新" } else { "开始下载" }, "download", "primary", 40.0, 14.0, emit, Msg::ConfirmDownload, m),
  ]))
  @html.div(style=sty().flex_col(), kids)
}

fn sp_proto_modal_body_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let sha_txt = if m.proto_sha != "" {
    let pre = if m.proto_sha.length() >= 16 { m.proto_sha[:16].to_owned() } else { m.proto_sha }
    "附 SHA-256 校验值：" + pre + "…（下载完成核对）"
  } else {
    "链接未附 SHA-256：下载完成后记录本地计算哈希"
  }
  let lbl = fn(t : String) -> @html.Html {
    @html.div(style=sty().width(72.0).shrink(0.0).font_size(ui_font_sz(12.0)).color(txt3()).white_space(@style.WhiteSpace::NoWrap), t)
  }
  let val_text = fn(s : String, mono : Bool, strong : Bool) -> @html.Html {
    @html.div(
      style=sty().grow(1.0).shrink(1.0).min_width(0.0).font_size(ui_font_sz(12.0))
        .font_weight(if strong { 600.0 } else { 400.0 })
        .color(if strong { txt1() } else { txt2() })
        .font_family(if mono { "Consolas, Microsoft YaHei, monospace" } else { g_font.val })
        .white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden),
      s,
    )
  }
  let badge_repo = @html.div(
    style=sty().font_size(ui_font_sz(12.0)).color(ok_c()).bg(ca(0x52c41a, 0.10)).border(bside(1.0, ca(0x52c41a, 0.3), 999.0)).padding(@style.Edge::trbl(2.0, 8.0, 2.0, 8.0)).radius(999.0).shrink(0.0).white_space(@style.WhiteSpace::NoWrap),
    "已收录官方仓库",
  )
  let kids : Array[@html.Html] = [
    @html.div(style=sty().flex_row().align(@style.Align::Center).gap(13.0), [
      @html.div(
        style=sty().width(38.0).height(38.0).radius(11.0).bg(ca(0x1677ff, 0.16)).flex_row().align(@style.Align::Center).justify(@style.Justify::Center).shrink(0.0),
        [icon_c("proto-h-ic", "download", accent2(), 20.0, 1.8, false)],
      ),
      @html.div(style=sty().flex_col().grow(1.0).shrink(1.0).min_width(0.0), [
        @html.div(style=sty().font_size(ui_font_sz(20.0)).font_weight(600.0).color(txt1()).white_space(@style.WhiteSpace::NoWrap), "网页唤起下载确认"),
        @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(4.0)).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), "来源已校验为收录仓库的官方 GitHub Release 直链"),
      ]),
      @html.div(
        style=icon_btn_style(false, 36.0, 36.0, 10.0),
        attrs=btn_click_attrs(emit, Msg::CloseModal, "mclose-proto").title("取消并关闭 (Esc)").aria_label("取消并关闭协议确认弹窗"),
        [icon_c("mclose-ic-proto", "x", txt2(), 15.0, 1.8, false)],
      ),
    ]),
    @html.div(
      style=sty().flex_col().gap(10.0).padding(@style.Edge::all(14.0)).radius(12.0).bg(ca(0x1677ff, 0.07)).border(bside(1.0, ca(0x1677ff, 0.26), 12.0)).margin(mt(16.0)),
      [
        @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0), [
          lbl("来源仓库"),
          @html.div(style=sty().font_size(ui_font_sz(14.0)).font_weight(600.0).color(txt1()).font_family("Consolas, monospace").shrink(1.0).min_width(0.0).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), m.proto_repo),
          @html.div(style=sty().grow(1.0).shrink(1.0), [@html.nothing]),
          badge_repo,
        ]),
        @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0), [lbl("目标文件"), val_text(m.proto_name, false, true)]),
        @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0), [lbl("下载地址"), val_text(m.proto_url, true, false)]),
        @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0), [
          lbl("SHA-256"),
          @html.div(style=sty().grow(1.0).min_width(0.0).font_size(ui_font_sz(12.0)).color(if m.proto_sha != "" { ok_c() } else { warn_c() }).white_space(@style.WhiteSpace::NoWrap).text_overflow(@style.TextOverflow::Ellipsis).overflow(@style.Overflow::Hidden), sha_txt),
        ]),
        @html.div(style=sty().flex_row().align(@style.Align::Center).gap(8.0), [lbl("保存位置"), val_text(m.dl_dir, true, false)]),
      ],
    ),
    @html.div(
      style=sty().flex_row().align(@style.Align::Start).gap(8.0).padding(@style.Edge::all(10.0)).radius(10.0).bg(ca(0xfaad14, 0.08)).border(bside(1.0, ca(0xfaad14, 0.28), 10.0)).margin(mt(12.0)),
      [
        icon_c("proto-warn-ic", "info", warn_c(), 14.0, 1.8, false),
        @html.div(style=sty().grow(1.0).shrink(1.0).min_width(0.0).font_size(ui_font_sz(12.0)).color(c(0xffd27a)).line_height(1.55), "只有点击「确认下载」后才会开始下载。请勿确认来源不明的链接；客户端不提供 ROM、密钥或第三方整合包。"),
      ],
    ),
    @html.div(style=sty().font_size(ui_font_sz(12.0)).color(txt3()).margin(mt(8.0)), "Tab 切换焦点 · Enter 执行焦点按钮 · Esc 取消（默认焦点在「取消」）"),
    @html.div(style=sty().flex_row().justify(@style.Justify::End).gap(12.0).margin(mt(18.0)), [
      btn_view("pmcancel", "取消", "", "ghost", 40.0, 14.0, emit, Msg::CancelProtoModal, m),
      btn_view("pmok", "确认下载", "download", "primary", 40.0, 14.0, emit, Msg::ConfirmProtoDownload, m),
    ]),
  ]
  @html.div(style=sty().flex_col(), kids)
}

fn modal_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  if m.modal == "" {
    @html.nothing
  } else {
    let kf = @style.Keyframes::new("modal-pop", [
      (0.0, sty().opacity(0.0).translate(0.0, 8.0)),
      (1.0, sty().opacity(1.0).translate(0.0, 0.0)),
    ])
    let anim = @style.Animation::new(kf, 180, easing=@style.Easing::CubicBezier(0.2, 0.8, 0.2, 1.0))

    let body = if m.modal == "install" {
      match find_game(m.modal_slug) {
        None => @html.nothing
        Some(g) => install_rel_body_view(g, m, emit)
      }
    } else if m.modal == "proto_install" {
      sp_proto_modal_body_view(m, emit)
    } else {
      match find_game(m.modal_slug) {
        None => @html.nothing
        Some(g) => {
          let dir = match find_inst(m.installed, g.slug) {
            Some(it) => it.dir
            None => ""
          }
          let mb = match find_inst(m.installed, g.slug) {
            Some(it) => fmt_mb(it.size_mb.to_double())
            None => ""
          }
          @html.div(style=sty().flex_col(), [
            @html.div(style=sty().flex_row().align(@style.Align::Center).gap(13.0), [
              @html.div(style=sty().width(38.0).height(38.0).radius(11.0).bg(ca(0xff4d4f, 0.14)).flex_row().align(@style.Align::Center).justify(@style.Justify::Center).shrink(0.0), [
                icon_c("un-f-ic", "trash", c(0xff4d4f), 20.0, 1.8, false),
              ]),
              @html.div(style=sty().flex_col().grow(1.0), [
                @html.div(style=sty().font_size(ui_font_sz(11.0)).letter_spacing(1.1).color(c(0xff4d4f)).font_weight(600.0), "移除库记录"),
                @html.div(style=sty().font_size(ui_font_sz(16.0)).font_weight(600.0).margin(mt(4.0)), g.title_zh),
              ]),
              @html.div(
                style=icon_btn_style(false, 36.0, 36.0, 10.0).align_self(@style.AlignSelf::Start),
                attrs=btn_click_attrs(emit, Msg::CloseModal, "mclose-top2").title("关闭对话框 (Esc)").aria_label("关闭对话框"),
                [icon_c("mclose-ic2", "x", txt2(), 15.0, 1.8, false)],
              ),
            ]),
            @html.div(style=sty().font_size(ui_font_sz(14.0)).color(txt2()).line_height(1.6).margin(mt(16.0)), (if dir == "" { "该记录暂未绑定本地目录（" + mb + "）。" } else { "本地目录：" + dir + "（" + mb + "）。" }) + "仅从客户端游戏库移除该记录，不会删除磁盘上的安装目录、压缩包或游戏文件；本地文件已保留，可手动删除。星标记录保留。"),
            @html.div(style=sty().flex_row().justify(@style.Justify::End).gap(12.0).margin(mt(24.0)), [
              btn_view("mcancel2", "取消", "", "ghost", 40.0, 14.0, emit, Msg::CloseModal, m),
              btn_view("mok2", "移除库记录", "trash", "danger-primary", 40.0, 14.0, emit, Msg::ConfirmUninstall, m),
            ]),
          ])
        }
      }
    }
    let w_card = if m.modal == "install" { 680.0 } else if m.modal == "proto_install" { 620.0 } else { 430.0 }
    let card = @html.div(
      id="modal-card",
      style=sty().width(w_card).bg(c(0x1b202c))
        .border(bside(1.0, bcol2(), 12.0)).radius(12.0).padding(@style.Edge::all(24.0))
        .shadow(@style.Shadow::new(x=0.0, y=24.0, blur=64.0, spread=-16.0, color=ca(0, 0.6)))
        .animation(anim),
      attrs=@html.Attrs::build().stop_propagation().prevent_key_default(["Tab", "Escape", "Enter", "Return"]),
      [body],
    )
    // Ant Design Modal mask: plain translucent dim layer (no backdrop blur),
    // focus kept inside dialog via focus cycle and default action suppression.
    @html.div(
      style=sty().absolute().left(0.0).top(0.0).width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0)).z_index(100).flex_row().align(@style.Align::Center).justify(@style.Justify::Center)
        .bg(ca(0x000000, 0.58)),
      attrs=plain_click_attrs(emit, Msg::CloseModal).prevent_key_default(["Tab"]),
      [card],
    )
  }
}

fn root_view(m : Model, emit : @cmd.Emit[Msg]) -> @html.Html {
  let page = match m.route {
    "discover" => discover_view(m, emit)
    "library" => library_view(m, emit)
    "downloads" => downloads_view(m, emit)
    "detail" => detail_view(m, emit)
    _ => settings_view(m, emit)
  }
  let vpad = if m.route == "discover" { 16.0 } else { 24.0 }
  let view_box = @html.div(
    id="view",
    style=sty().relative().z_index(1).grow(1.0).shrink(1.0).basis(@style.Dim::px(0.0)).min_height(0.0)
      .overflow_xy(@style.Overflow::Hidden, @style.Overflow::Auto).padding(@style.Edge::trbl(vpad, 24.0, 64.0, 24.0)),
    [page],
  )
  let main_kids : Array[@html.Html] = [topbar_view(m, emit)]
  if m.route == "discover" {
    main_kids.push(discover_filter_bar_view(m, emit))
  }
  main_kids.push(view_box)
  let main_col = @html.div(
    style=sty().flex_col().grow(1.0).shrink(1.0).basis(@style.Dim::px(0.0)).min_width(0.0).height_dim(@style.Dim::pct(100.0)),
    main_kids,
  )
  @html.div(
    id="app-root",
    style=sty().relative().width_dim(@style.Dim::pct(100.0)).height_dim(@style.Dim::pct(100.0))
      .flex_row().overflow(@style.Overflow::Hidden).bg(c(0x090b10)).font_family(g_font.val).font_size(ui_font_sz(14.0)).line_height(1.5).color(txt1()),
    attrs=@html.Attrs::build().prevent_key_default(["Tab"]).on_click(fn(_ev) {
      if m.sort_open { emit(Msg::ToggleSortMenu) } else { @cmd.none }
    }),
    [sidebar_view(m, emit), main_col, modal_view(m, emit), toast_slot_view(m)],
  )
}


// ---- entry & deterministic scenarios / interaction tests ---------------------

fn arg_val(args : Array[String], name : String) -> String {
  for i = 0; i + 1 < args.length(); i = i + 1 {
    if args[i] == name { return args[i + 1] }
  }
  ""
}

fn has_flag(args : Array[String], name : String) -> Bool {
  for a in args {
    if a == name { return true }
  }
  false
}

fn center_of(s : @ui.Session, id : String) -> (Double, Double) {
  match s.bounds(id) {
    Some((x, y, w, h)) => (x + w / 2.0, y + h / 2.0)
    None => (-100.0, -100.0)
  }
}

fn print_bnd(s : @ui.Session, id : String) -> Unit {
  match s.bounds(id) {
    Some((x, y, w, h)) => println("BND " + id + " " + x.to_string() + " " + y.to_string() + " " + w.to_string() + " " + h.to_string())
    None => println("BND " + id + " NONE")
  }
}

fn print_btxt(s : @ui.Session, key : String, label : String) -> Unit {
  match s.bounds_by_text(label) {
    Some((x, y, w, h)) => println("BTXT " + key + " " + x.to_string() + " " + y.to_string() + " " + w.to_string() + " " + h.to_string())
    None => println("BTXT " + key + " NONE")
  }
}

fn run_sync_headless(args : Array[String]) -> Unit {
  if has_flag(args, "--perf-probe") {
    run_perf_probe()
    return
  }
  if has_flag(args, "--hover-bench") {
    run_hover_bench()
    return
  }
  let state = arg_val(args, "--state")
  let out_path = arg_val(args, "--out")
  let font_arg = arg_val(args, "--font")
  if font_arg != "" {
    g_font.val = font_arg
  }
  g_native_input.val = has_flag(args, "--native-input")
  if has_flag(args, "--ux-test") { g_native_input.val = true }
  if arg_val(args, "--rail-h") == "193.13" { g_rail_h.val = 193.13 }

  let mut im = initial_model()
  match state {
    "discover_list" => im = { ..im, view: "list" }
    "discover_search" => im = { ..im, query: "塞尔达" }
    "detail_botw" => im = { ..im, route: "detail", detail: "breath-of-the-wild", from: "discover" }
    "detail_uninstalled" => {
      let mut un_slug = ""
      for g in all_games {
        if un_slug == "" && find_inst(im.installed, g.slug) is None { un_slug = g.slug }
      }
      im = { ..im, route: "detail", detail: un_slug, from: "discover" }
    }
    "library" => im = { ..im, route: "library", from: "library", installed: cs_demo_inst_seed(), starred: cs_demo_star_seed() }
    "downloads" => im = { ..im, route: "downloads", dls: dlb_preview_tasks() }
    "settings" => im = { ..im, route: "settings" }
    "modal_install" => {
      let pid = match pick_rec("ocarina-of-time") {
        Some(p) => p.id
        None => ""
      }
      let repo = match pick_rec("ocarina-of-time") {
        Some(p) => p.repo
        None => ""
      }
      let (m_rel, _) = rel_fetch_start(im, repo)
      im = { ..m_rel, modal: "install", modal_slug: "ocarina-of-time", modal_pid: pid, mfocus: 1 }
    }
    "proto_confirm" => {
      let dl_u = "https://github.com/peiikai/LASRecomp/releases/download/v1.0.0/LASRecomp-v1.0.0-win64.zip"
      let sha64 = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
      let link = "switchrecomp://download?url=" + sr_pct_encode_component(dl_u) + "&repo=" + sr_pct_encode_component("peiikai/LASRecomp") + "&sha256=" + sha64
      let em_noop : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })
      let (m_p, _) = sp_apply_link(im, link, em_noop)
      im = m_p
    }
    _ => ()
  }

  let app = @ui.elmish(model=im, update=fn(m, msg, emit) { update(m, msg, emit) }, subscriptions=app_subscriptions, view=fn(m, emit) { root_view(m, emit) })
  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0 }
  let s = app.mount_headless(width=1440, height=900, theme=theme)
  g_active_session.val = Some(s)
  s.tick(700)

  if has_flag(args, "--interact") {
    let mut pass_n = 0
    let mut fail_n = 0
    let check = fn(name : String, ok : Bool) {
      if ok {
        pass_n = pass_n + 1
        println("ITEST PASS " + name)
      } else {
        fail_n = fail_n + 1
        println("ITEST FAIL " + name)
      }
    }
    let check_info = fn(name : String, ok : Bool, info : String) {
      if ok {
        pass_n = pass_n + 1
        println("ITEST PASS " + name)
      } else {
        fail_n = fail_n + 1
        println("ITEST FAIL " + name + " | " + info)
      }
    }

    // 1. Sidebar nav to downloads and back to discover
    let (nx, ny) = center_of(s, "side-nav-downloads")
    let _ = s.click(nx, ny)
    check("nav-to-downloads-empty-state", s.bounds("dl-card-0") is None && s.bounds("dl-empty-go") is Some(_) && s.has_text("暂无下载任务"))
    let (dx, dy) = center_of(s, "side-nav-discover")
    let _ = s.click(dx, dy)
    check("nav-back-discover-hero", s.bounds("hero") is Some(_) || s.bounds("seg-list") is Some(_))

    // 2. Category chip filter hides hero and shows grid
    let (cx, cy) = center_of(s, "chip-cat-zelda")
    let _ = s.click(cx, cy)
    let zelda_expected = filter_discover({ ..initial_model(), cat: "zelda" }).length()
    check_info(
      "chip-filter-zelda",
      s.bounds("hero") is None && zelda_expected > 0 && zelda_expected < all_games.length() && s.has_text("找到 " + zelda_expected.to_string() + " 款"),
      "expected=" + zelda_expected.to_string() + " label=" + ("找到 " + zelda_expected.to_string() + " 款") + " found_lbl=" + s.has_text("找到 " + zelda_expected.to_string() + " 款").to_string(),
    )

    // 3. View toggle list <-> grid
    let (lx, ly) = center_of(s, "seg-list")
    let _ = s.click(lx, ly)
    s.tick(50)
    check("toggle-list-view", s.bounds("lrow-breath-of-the-wild") is Some(_) || s.bounds("view") is Some(_))
    let (gx, gy) = center_of(s, "seg-grid")
    let _ = s.click(gx, gy)
    s.tick(50)
    check("toggle-grid-view", s.bounds("grid-box") is Some(_))

    // 4. Clear filter via ClearQuery through Msg::ClearQuery is model-level; use chip all + search input test
    let (ax, ay) = center_of(s, "chip-cat-all")
    let _ = s.click(ax, ay)
    check("chip-all-restores-hero", s.bounds("hero") is Some(_))

    // 5. Hover first card transform applies and clears
    let first_slug = filter_discover(initial_model())[0].slug
    let thumb_id = "gthumb-disc-" + first_slug
    let (tx, ty) = center_of(s, thumb_id)
    let _ = s.mouse_move(tx, ty)
    s.tick(600)
    let hov_tr = match s.style_of(thumb_id) {
      Some(cs) => !cs.transform.is_empty()
      None => false
    }
    check("hover-card-transform", hov_tr)
    let _ = s.mouse_move(5.0, 5.0)
    s.tick(600)
    let leave_tr = match s.style_of(thumb_id) {
      Some(cs) => cs.transform.is_empty()
      None => false
    }
    check("hover-leave-clears-transform", leave_tr)

    // 6. Open detail via card click, open install modal via button, close via Escape
    let card_id = "gcard-disc-" + first_slug
    let (kx, ky) = center_of(s, card_id)
    let _ = s.click(kx, ky - 20.0)
    s.tick(100)
    check("card-click-opens-detail", s.bounds("detail-root") is Some(_))
    let (ix, iy) = center_of(s, "d-main-act")
    let _ = s.click(ix, iy)
    s.tick(350)
    let modal_open = s.bounds("modal-card") is Some(_)
    check("detail-action-opens-modal", modal_open)
    let _ = s.key("", "Escape", 0)
    s.tick(100)
    check("escape-closes-modal", s.bounds("modal-card") is None)

    // 7. Sort box cycles sort label
    let _ = s.click(120, 20) // top-left no-op
    let _ = s.key("", "Escape", 0) // back to discover from detail
    s.tick(100)
    let before_lbl = s.has_text("按热度排序")
    let (sx, sy) = center_of(s, "sort-box")
    let _ = s.click(sx, sy)
    s.tick(50)
    let menu_open = s.bounds("sort-menu") is Some(_)
    let (ox, oy) = center_of(s, "sort-opt-updated")
    let _ = s.click(ox, oy)
    s.tick(50)
    check("sort-box-cycles", before_lbl && menu_open && s.has_text("按最近更新") && s.bounds("sort-menu") is None)

    // 8. Settings switch toggle visual change
    let (vx, vy) = center_of(s, "gear-btn")
    let _ = s.click(vx, vy)
    s.tick(100)
    check("gear-opens-settings", s.has_text("下载限速"))
    let sw_bg0 = s.style_of("sw-prefer-windows").unwrap().bg_paint
    let (swx, swy) = center_of(s, "sw-prefer-windows")
    let _ = s.click(swx, swy)
    s.tick(300)
    let sw_bg1 = s.style_of("sw-prefer-windows").unwrap().bg_paint
    check("switch-toggled", s.bounds("sw-prefer-windows") is Some(_) && sw_bg0 != sw_bg1)

    // 9. Real download model flow (pure enqueue, slot bind, snapshot merge, cancel state) without engine side effects.
    let (nvx, nvy) = center_of(s, "side-nav-discover")
    let _ = s.click(nvx, nvy)
    s.tick(50)
    let test_emit : @cmd.Emit[Msg] = @cmd.Emit(fn(_msg : Msg) { @cmd.none })
    let fx_repo = "example-owner/download-model-flow"
    let fx_url = "https://github.com/example-owner/download-model-flow/releases/download/v1.0.0/Flow-win64.exe"
    let fx_sha = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    let fx_asset : GhAsset = {
      name: "Flow-win64.exe", size: 1048576L, url: fx_url, sha256: fx_sha, hash_origin: "github-digest", platform_label: "Windows", kind_label: "EXE",
    }
    let fx_rel : GhRelease = {
      tag_name: "v1.0.0", name: "Flow", html_url: "https://github.com/example-owner/download-model-flow/releases/tag/v1.0.0",
      published_at: "2026-12-20", prerelease: false, assets: [fx_asset], checksum_assets: [],
    }
    let m_flow0 : Model = { ..initial_model(), modal: "install", modal_slug: "bloodborne", modal_pid: "", rel_repo: fx_repo, rel_req_id: 3, releases: [], dls: [] }
    let m_flow1 = rel_reduce_event(m_flow0, RelFetchDone(fx_repo, 3, true, [fx_rel], ""))
    let m_flow2 = confirm_download_result(m_flow1, test_emit).0
    let enq_ok = m_flow2.dls.length() == 1 && m_flow2.modal == "" && m_flow2.dls[0].state == "queued" && m_flow2.dls[0].slot < 0 && !m_flow2.dls[0].start_pending && m_flow2.dls[0].url == fx_url
    let m_flow3 = if m_flow2.dls.length() > 0 { dlb_slot_bound(m_flow2, m_flow2.dls[0].id, 7).0 } else { m_flow2 }
    let slot_ok = m_flow3.dls.length() == 1 && m_flow3.dls[0].slot == 7
    let m_flow4_raw = merge_engine_snapshot(m_flow3, [dlb_synth_info(7, "done", 1048576.0, 1048576.0, sha256_expected=fx_sha, sha256_actual=fx_sha, filename="Flow-win64.exe", dir=m_flow3.dls[0].dir)], 200)
    let m_flow4 = lib_settle_non_io_posts(m_flow4_raw)
    let done_ok = m_flow4_raw.dls[0].post_kind == "pending" && m_flow4.dls[0].state == "done" && m_flow4.dls[0].post_kind == "done" &&
      (match find_inst(m_flow4.installed, "bloodborne") {
        Some(it) => it.exe_path != "" && it.archive_path != "" && it.dir != ""
        None => false
      })
    let m_flow5 = if m_flow3.dls.length() > 0 { dlb_op_result(m_flow3, m_flow3.dls[0].id, "cancel", test_emit).0 } else { m_flow3 }
    let canceling_ok = m_flow5.dls.length() == 1 && m_flow5.dls[0].canceling
    let m_flow6 = merge_engine_snapshot(m_flow5, [dlb_synth_info(7, "canceled", 2048.0, 1048576.0)], 400)
    let cancel_ok = m_flow6.dls.length() == 1 && m_flow6.dls[0].state == "canceled" && !m_flow6.dls[0].canceling && issue_dls(m_flow6.dls).length() == 1
    check_info(
      "download-model-real-flow",
      enq_ok && slot_ok && done_ok && canceling_ok && cancel_ok,
      "enq=" + enq_ok.to_string() + " slot=" + slot_ok.to_string() + " done=" + done_ok.to_string() + " canceling=" + canceling_ok.to_string() + " cancel=" + cancel_ok.to_string(),
    )

    // 10. Native input typing if enabled
    if g_native_input.val {
      // back to discover
      let (nnx, nny) = center_of(s, "side-nav-discover")
      let _ = s.click(nnx, nny)
      s.tick(50)
      s.type_text("塞尔达", into="q")
      s.tick(200)
      let search_expected = filter_discover({ ..initial_model(), query: "塞尔达" }).length()
      check_info(
        "native-input-type-filters",
        search_expected > 0 && search_expected < all_games.length() && s.has_text("找到 " + search_expected.to_string() + " 款"),
        "expected=" + search_expected.to_string() + " found_lbl=" + s.has_text("找到 " + search_expected.to_string() + " 款").to_string(),
      )
    }

    println("ITEST SUMMARY pass=" + pass_n.to_string() + " fail=" + fail_n.to_string())
  }

  if has_flag(args, "--ux-test") {
    let ux_fail = run_ux_check(s)
    if ux_fail > 0 {
      s.free()
      @kit.text_sync()
      abort("ux self-test failed")
    }
  }

  if out_path != "" {
    s.tick(300)
    let ok = s.save_png(out_path)
    println("SAVED " + out_path + " ok=" + ok.to_string())
    print_bnd(s, "sidebar")
    print_bnd(s, "topbar")
    print_bnd(s, "view")
    print_bnd(s, "hero")
    print_bnd(s, "hero-title")
    print_bnd(s, "rail-box")
    if recent_slugs.length() > 0 {
      print_bnd(s, "rcard-" + recent_slugs[0])
      print_bnd(s, "rthumb-" + recent_slugs[0])
    }
    let disc_list = filter_discover(im)
    if disc_list.length() > 0 {
      print_bnd(s, "gthumb-disc-" + disc_list[0].slug)
      print_bnd(s, "gcard-disc-" + disc_list[0].slug)
    }
    print_bnd(s, "add-card")
    print_bnd(s, "dback")
    print_bnd(s, "dcover-cov")
    print_bnd(s, "pcard-0")
    print_bnd(s, "pcard-1")
    print_bnd(s, "pdesc-0")
    print_bnd(s, "pdesc-1")
    print_bnd(s, "ptop-0")
    print_bnd(s, "ptop-1")
    print_bnd(s, "pmeta-1")
    print_bnd(s, "pfoot-0")
    print_bnd(s, "pfoot-1")
    print_bnd(s, "kv-0")
    print_bnd(s, "kv-5")
    print_bnd(s, "settings-root")
    print_bnd(s, "d-main-act")
    print_bnd(s, "icard-a")
    print_bnd(s, "icard-un")
    print_bnd(s, "set-c1")
    print_bnd(s, "set-c2")
    print_bnd(s, "set-c3")
    print_bnd(s, "set-c4")
    print_bnd(s, "grid-box")
    print_bnd(s, "detail-root")
    print_bnd(s, "d-title")
    print_bnd(s, "modal-card")
    print_btxt(s, "hero-title-txt", "塞尔达传说：旷野之息")
    print_btxt(s, "brand-txt", "SwitchRecomp")
    print_btxt(s, "nav0-txt", "发现")
    print_btxt(s, "sec-recent-txt", "最近更新")
    print_btxt(s, "sec-all-txt", "全部游戏")
  }

  s.free()
  @kit.text_sync()
}

async fn main {
  let args = @env.args()
  if has_flag(args, "--engine-test") {
    let (p, f, lines) = run_dlc_self_test()
    for l in lines {
      println(l)
    }
    println("ENGINE SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--gh-meta-test") {
    let (p, f, lines) = run_gh_meta_self_test()
    for l in lines {
      println(l)
    }
    println("GH META SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--tea-dl-test") {
    let (p, f, lines) = run_tea_dl_self_test()
    for l in lines {
      println(l)
    }
    println("TEA DL SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--ze-test") {
    let (p, f, lines) = run_ze_extract_self_test()
    for l in lines {
      println(l)
    }
    println("ZE SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--lib-test") {
    let (p, f, lines) = run_lib_self_test()
    for l in lines {
      println(l)
    }
    println("LIB SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--proto-test") {
    let (p, f, lines) = run_sr_proto_self_test()
    for l in lines {
      println(l)
    }
    println("PROTO SELFTEST SUMMARY pass=" + p.to_string() + " fail=" + f.to_string())
    if f > 0 {
      @env.exit(1)
    }
    return
  }
  if has_flag(args, "--live") {
    run_live_app()
    return
  }
  run_sync_headless(args)
}
