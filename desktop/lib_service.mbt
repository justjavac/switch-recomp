// 游戏库（installed/starred）持久化、下载后解压落库、文件哈希核对与启动拉起服务层（Wave 4A）。
// 线程/协程纪律：
// - Model/update 只改纯状态与构造 @cmd；后台 IO 全部在 group.spawn_bg 协程中执行，结果推入 g_lib_inbox；
// - g_lib_persist_enabled 在窗口首次读取 library_state.json 并合并后才置 true，绝不用初始空状态覆盖旧文件；
// - headless 下 can_run=false / g_lib_persist_enabled=false，不拉起任何外部进程、不写用户配置目录、不弹 explorer。

let g_lib_inbox : Array[LibInboxEvent] = []

let g_lib_cfg_inbox : Array[LibCfgResult] = []

// 库配置与库事件 inbox 入队唯一入口：push 后立即唤醒 TEA drain（含校验/启动完成等低频事件）。
fn lib_push_cfg_inbox(res : LibCfgResult) -> Unit {
  g_lib_cfg_inbox.push(res)
  sp_post_bg_wake()
}

fn lib_push_event(ev : LibInboxEvent) -> Unit {
  g_lib_inbox.push(ev)
  sp_post_bg_wake()
}

let g_lib_persist_enabled : Ref[Bool] = Ref(false)

let g_lib_loading_expected : Ref[Bool] = Ref(false)

#derive(Eq)
struct LibCfgResult {
  found : Bool
  starred : Array[String]
  installed : Array[Inst]
}

#derive(Eq)
struct LibPostJob {
  task_id : String
  slug : String
  filename : String
  final_path : String
  dir : String
  ver : String
  source_repo : String
  sha256_actual : String
  size_bytes : Int64
}

#derive(Eq)
enum LibInboxEvent {
  LibPostDone(String, Bool, Inst, String)
  LibVerifyDone(String, String, String)
  LibPlayDone(String, String, Bool)
}

fn lib_make_inst(
  slug : String,
  version : String,
  latest : String,
  size_mb : Int,
  hours : Double,
  last_played : String,
  dir : String,
  exe_path~ : String = "",
  archive_path~ : String = "",
  sha256~ : String = "",
  source_repo~ : String = "",
  asset_name~ : String = "",
) -> Inst {
  { slug, version, latest, size_mb, hours, last_played, dir, exe_path, archive_path, sha256, source_repo, asset_name }
}

fn lib_upsert_record(list : Array[Inst], inst : Inst) -> Array[Inst] {
  let out : Array[Inst] = []
  let mut found = false
  for old in list {
    if old.slug == inst.slug {
      if !found {
        let lp = if old.last_played != "" { old.last_played } else { inst.last_played }
        out.push({
          ..inst,
          hours: old.hours,
          last_played: lp,
        })
      }
      found = true
    } else {
      out.push(old)
    }
  }
  if !found {
    out.push(inst)
  }
  out
}

fn lib_update_last_played(list : Array[Inst], slug : String) -> Array[Inst] {
  let out : Array[Inst] = []
  for it in list {
    if it.slug == slug {
      out.push({ ..it, last_played: "刚刚" })
    } else {
      out.push(it)
    }
  }
  out
}

fn lib_dedup_strings(list : Array[String]) -> Array[String] {
  let out : Array[String] = []
  for s in list {
    if s != "" && !str_arr_has(out, s) {
      out.push(s)
    }
  }
  out
}

fn lib_safe_seg(raw : String) -> String {
  let sb = StringBuilder()
  for ch in raw {
    let code = ch.to_int()
    if code < 32 || ch == '/' || ch == '\\' || ch == ':' || ch == '*' || ch == '?' || ch == '"' || ch == '<' || ch == '>' || ch == '|' {
      sb.write_char('_')
    } else {
      sb.write_char(ch)
    }
  }
  let s = sb.to_string().trim().to_owned().trim_end(chars=".").to_owned()
  if s == "" || s == "." || s == ".." {
    "build"
  } else {
    s
  }
}

fn lib_library_root(dl_dir : String) -> String {
  dlc_join_path(dlb_default_task_dir(dl_dir), "Library")
}

fn lib_post_target_dir(dl_dir : String, slug : String, tag : String) -> String {
  dlc_join_path(dlc_join_path(lib_library_root(dl_dir), lib_safe_seg(slug)), lib_safe_seg(tag))
}

fn lib_task_archive_path(d : DlTask) -> String {
  if d.final_path != "" {
    d.final_path
  } else {
    dlc_join_path(d.dir, d.asset)
  }
}

fn lib_direct_inst(d : DlTask) -> Inst {
  let arch = lib_task_archive_path(d)
  let exe = if d.asset.to_lower().has_suffix(".exe") { arch } else { "" }
  let size_mb = if d.size_mb > 0 { d.size_mb } else { rel_asset_size_mb(d.total_bytes.to_int64()) }
  lib_make_inst(d.slug, d.ver, d.ver, size_mb, 0.0, "尚未启动", d.dir, exe_path=exe, archive_path=arch, sha256=d.sha256_actual, source_repo=d.source_repo, asset_name=d.asset)
}

fn lib_post_toast_text(title : String, is_zip : Bool, sha_exp : String, sha_act : String) -> String {
  let hash_ok = sha_exp != "" && (sha_act == "" || sha_exp.to_lower() == sha_act.to_lower())
  if is_zip {
    if hash_ok {
      "《" + title + "》已下载、SHA-256 校验通过并解压到库"
    } else {
      "《" + title + "》已下载并解压（官方未提供哈希，已记录本地 SHA-256）"
    }
  } else if hash_ok {
    "《" + title + "》已下载并通过 SHA-256 校验"
  } else {
    "《" + title + "》已下载（官方未提供哈希，已记录本地 SHA-256）"
  }
}

fn lib_game_title(slug : String) -> String {
  match find_game(slug) {
    Some(g) => g.title_zh
    None => slug
  }
}

// 按任意真实 URL 入队下载（供 Wave 4B switchrecomp:// 协议确认弹窗等直接调用）。
// 不改动 modal/route 导航（由调用方决定），返回 (Model, @cmd.Cmd) 可直接从 update 返回。
fn lib_enqueue_url_model(m : Model, slug : String, url : String, filename : String, ver : String, sha256 : String, size_bytes : Int64, source_repo : String, prov : String, attached : Bool) -> (Model, Bool) {
  if url == "" || dlb_url_active_in_queue(m.dls, url) {
    return (m, false)
  }
  let seq = m.next_dl_seq
  let task = dlb_new_task(
    "d-" + seq.to_string(),
    slug,
    filename,
    ver,
    url=url,
    dir=dlb_default_task_dir(m.dl_dir),
    sha256=sha256,
    prov=prov,
    size_bytes=size_bytes,
    state="queued",
    source_repo=source_repo,
  )
  let ds = m.dls.copy()
  ds.push(task)
  let m_add : Model = {
    ..m,
    dls: ds,
    next_dl_seq: seq + 1,
    dl_save_seq: m.dl_save_seq + 1,
  }
  (dl_pick_startable(m_add, attached, 2), true)
}

fn lib_enqueue_url_result(
  m : Model,
  slug : String,
  url : String,
  filename : String,
  ver : String,
  sha256 : String,
  size_bytes : Int64,
  source_repo : String,
  prov : String,
  emit : @cmd.Emit[Msg],
) -> (Model, @cmd.Cmd) {
  let (m_enq, added) = lib_enqueue_url_model(m, slug, url, filename, ver, sha256, size_bytes, source_repo, prov, g_dl_engine_group_attached.val)
  if url == "" {
    (push_toast(m, "下载地址为空，无法加入下载队列"), @cmd.none)
  } else if added {
    let m2 = push_toast(m_enq, "已加入下载队列：《" + lib_game_title(slug) + "》（" + ver + "）")
    (m2, dlb_start_pending_cmd(m2, emit))
  } else {
    (push_toast(m_enq, "该官方构建已在下载队列中"), @cmd.none)
  }
}

fn lib_settle_non_io_posts(m : Model) -> Model {
  let mut dls_changed = false
  let next_dls : Array[DlTask] = []
  let mut inst = m.installed
  let msgs : Array[String] = []
  for d in m.dls {
    let is_zip = d.asset.to_lower().has_suffix(".zip")
    if !d.simulated && d.state == "done" && d.post_kind == "pending" && !(is_zip && m.auto_extract_zip) {
      let record = lib_direct_inst(d)
      inst = lib_upsert_record(inst, record)
      next_dls.push({ ..d, post_kind: "done", post_err: "" })
      dls_changed = true
      msgs.push(lib_post_toast_text(lib_game_title(d.slug), false, d.sha256_expected, d.sha256_actual))
    } else {
      next_dls.push(d)
    }
  }
  if !dls_changed {
    return m
  }
  let m1 : Model = { ..m, dls: next_dls, installed: inst }
  if msgs.length() == 1 {
    push_toast(m1, msgs[0])
  } else if msgs.length() > 1 {
    push_toast(m1, msgs.length().to_string() + " 个游戏已完成下载并写入本地游戏库")
  } else {
    m1
  }
}

fn lib_has_pending_posts(m : Model) -> Bool {
  for d in m.dls {
    if !d.simulated && d.state == "done" && d.post_kind == "pending" {
      return true
    }
  }
  false
}

fn lib_dec_inflight(n : Int) -> Int {
  if n > 0 { n - 1 } else { 0 }
}

fn lib_reduce_event(m : Model, ev : LibInboxEvent) -> Model {
  match ev {
    LibPostDone(task_id, ok, record, err) => {
      let mut found_row : DlTask? = None
      for d in m.dls {
        if d.id == task_id {
          found_row = Some(d)
        }
      }
      let next_dls : Array[DlTask] = []
      for d in m.dls {
        if d.id == task_id {
          next_dls.push({ ..d, post_kind: if ok { "done" } else { "failed" }, post_err: if ok { "" } else { err } })
        } else {
          next_dls.push(d)
        }
      }
      let base : Model = { ..m, dls: next_dls, lib_inflight: lib_dec_inflight(m.lib_inflight) }
      match found_row {
        None => base
        Some(row) =>
          if ok {
            let inst2 = lib_upsert_record(m.installed, record)
            push_toast({ ..base, installed: inst2 }, lib_post_toast_text(lib_game_title(row.slug), true, row.sha256_expected, row.sha256_actual))
          } else {
            push_toast(base, "《" + lib_game_title(row.slug) + "》下载完成但解压失败：" + err)
          }
      }
    }
    LibVerifyDone(slug, kind, detail) => {
      let base : Model = { ..m, lib_inflight: lib_dec_inflight(m.lib_inflight) }
      let title = lib_game_title(slug)
      match kind {
        "ok" => {
          let prefix = if detail.length() >= 16 { detail[:16].to_owned() } else { detail }
          let txt = if prefix != "" { "SHA-256 校验通过（" + prefix + "…）" } else { "SHA-256 校验通过：与安装记录一致" }
          push_toast({ ..base, verify_text: txt }, "《" + title + "》文件 SHA-256 校验通过")
        }
        "mismatch" => {
          let vt = "校验失败：与安装时记录的哈希不符"
          push_toast({ ..base, verify_text: vt }, "《" + title + "》文件校验失败：与安装时记录的哈希不符（文件可能被修改或损坏）")
        }
        "missing_file" => {
          let vt = "找不到原始安装包文件，无法校验"
          push_toast({ ..base, verify_text: vt }, vt)
        }
        _ => {
          let vt = "读取安装包出错，无法校验"
          push_toast({ ..base, verify_text: if detail != "" { vt + "：" + detail } else { vt } }, vt)
        }
      }
    }
    LibPlayDone(slug, kind, ok) => {
      let base : Model = { ..m, lib_inflight: lib_dec_inflight(m.lib_inflight) }
      let title = lib_game_title(slug)
      if ok {
        if kind == "launch_exe" {
          push_toast({ ..base, installed: lib_update_last_played(m.installed, slug) }, "已启动《" + title + "》")
        } else {
          // open_dir 只是打开目录而非运行游戏，不修改 last_played。
          push_toast(base, "未自动定位主程序，已打开所在文件夹")
        }
      } else if kind == "launch_exe" {
        push_toast(base, "启动失败：主程序文件不存在或无法运行")
      } else {
        push_toast(base, "安装目录不存在或无法打开")
      }
    }
  }
}

// ---- library_state.json 序列化 / 解析 / 原子文件读写 ----

fn lib_state_to_json(starred : Array[String], installed : Array[Inst]) -> String {
  let sb = StringBuilder()
  sb.write_char('{')
  dlb_json_key(sb, "v")
  sb.write_string("1,")
  dlb_json_key(sb, "starred")
  sb.write_char('[')
  for i = 0; i < starred.length(); i = i + 1 {
    if i > 0 {
      sb.write_char(',')
    }
    sb.write_string(dlb_json_quote(starred[i]))
  }
  sb.write_string("],")
  dlb_json_key(sb, "installed")
  sb.write_char('[')
  for i = 0; i < installed.length(); i = i + 1 {
    if i > 0 {
      sb.write_char(',')
    }
    let it = installed[i]
    sb.write_char('{')
    dlb_json_key(sb, "slug")
    sb.write_string(dlb_json_quote(it.slug))
    sb.write_char(',')
    dlb_json_key(sb, "version")
    sb.write_string(dlb_json_quote(it.version))
    sb.write_char(',')
    dlb_json_key(sb, "latest")
    sb.write_string(dlb_json_quote(it.latest))
    sb.write_char(',')
    dlb_json_key(sb, "size_mb")
    sb.write_string(it.size_mb.to_string())
    sb.write_char(',')
    dlb_json_key(sb, "hours")
    sb.write_string(it.hours.to_string())
    sb.write_char(',')
    dlb_json_key(sb, "last_played")
    sb.write_string(dlb_json_quote(it.last_played))
    sb.write_char(',')
    dlb_json_key(sb, "dir")
    sb.write_string(dlb_json_quote(it.dir))
    sb.write_char(',')
    dlb_json_key(sb, "exe_path")
    sb.write_string(dlb_json_quote(it.exe_path))
    sb.write_char(',')
    dlb_json_key(sb, "archive_path")
    sb.write_string(dlb_json_quote(it.archive_path))
    sb.write_char(',')
    dlb_json_key(sb, "sha256")
    sb.write_string(dlb_json_quote(it.sha256))
    sb.write_char(',')
    dlb_json_key(sb, "source_repo")
    sb.write_string(dlb_json_quote(it.source_repo))
    sb.write_char(',')
    dlb_json_key(sb, "asset_name")
    sb.write_string(dlb_json_quote(it.asset_name))
    sb.write_char('}')
  }
  sb.write_string("]}")
  sb.to_string()
}

fn lib_field_num(m : Map[String, @json.Json], key : String, def : Double) -> (Bool, Double) {
  match m.get(key) {
    None => (true, def)
    Some(@json.Number(n, ..)) => (true, n)
    _ => (false, def)
  }
}

fn lib_parse_saved_state(text : String) -> (Bool, Array[String], Array[Inst]) {
  let bad : (Bool, Array[String], Array[Inst]) = (false, [], [])
  match dlb_json_parse_opt(text) {
    None => bad
    Some(@json.Object(obj)) => {
      let v_ok = match obj.get("v") {
        Some(@json.Number(v, ..)) => v == 1.0
        None => true
        _ => false
      }
      if !v_ok {
        return bad
      }
      let starred : Array[String] = []
      match obj.get("starred") {
        None => ()
        Some(@json.Array(sa)) =>
          for item in sa {
            match item {
              @json.String(s) => if s != "" { starred.push(s) }
              _ => return bad
            }
          }
        _ => return bad
      }
      let installed : Array[Inst] = []
      match obj.get("installed") {
        None => ()
        Some(@json.Array(ia)) =>
          for item in ia {
            match item {
              @json.Object(o) => {
                // 单条策略：slug 非非空字符串或字段类型错误的记录跳过该条；新 5 字段缺失补 ""（向后兼容旧 7 字段）。
                let slug = match o.get("slug") {
                  Some(@json.String(s)) if s != "" => s
                  _ => continue
                }
                let (ok_v, ver) = dlb_field_str(o, "version")
                let (ok_l, latest) = dlb_field_str(o, "latest")
                let (ok_lp, last_played) = dlb_field_str(o, "last_played")
                let (ok_dir, dir) = dlb_field_str(o, "dir")
                let (ok_ex, exe_path) = dlb_field_str(o, "exe_path")
                let (ok_ar, archive_path) = dlb_field_str(o, "archive_path")
                let (ok_sha, sha) = dlb_field_str(o, "sha256")
                let (ok_sr, source_repo) = dlb_field_str(o, "source_repo")
                let (ok_an, asset_name) = dlb_field_str(o, "asset_name")
                let (ok_sz, sz) = lib_field_num(o, "size_mb", 0.0)
                let (ok_h, hours) = lib_field_num(o, "hours", 0.0)
                if !(ok_v && ok_l && ok_lp && ok_dir && ok_ex && ok_ar && ok_sha && ok_sr && ok_an && ok_sz && ok_h) {
                  continue
                }
                let size_mb = if sz < 0.0 { 0 } else { sz.to_int() }
                let inst = lib_make_inst(slug, ver, if latest == "" { ver } else { latest }, size_mb, hours, last_played, dir, exe_path=exe_path, archive_path=archive_path, sha256=sha, source_repo=source_repo, asset_name=asset_name)
                installed.push(inst)
              }
              _ => continue
            }
          }
        _ => return bad
      }
      // 按 slug 去重（保留先出现项）
      let dedup_inst : Array[Inst] = []
      for it in installed {
        if find_inst(dedup_inst, it.slug) is None {
          dedup_inst.push(it)
        }
      }
      (true, lib_dedup_strings(starred), dedup_inst)
    }
    Some(_) => bad
  }
}

fn lib_library_file_path(dir : String) -> String {
  dlc_join_path(dir.replace_all(old="\\", new="/"), "library_state.json")
}

async fn lib_save_library_to_dir(dir : String, text : String, seq : Int) -> Unit {
  @fs.mkdir(dir, recursive=true, allow_existing=true)
  let target = lib_library_file_path(dir)
  let tmp = target + "." + seq.to_string() + ".tmp"
  try {
    @fs.write_text(tmp, text)
    @fs.rename(tmp, target, replace=true)
  } catch {
    e if @async.is_being_cancelled() => raise e
    e => {
      @fs.remove(tmp, allow_missing=true) catch {
        _ => ()
      }
      raise e
    }
  }
}

async fn lib_read_library_file(path : String) -> LibCfgResult {
  let txt : String? = try {
    Some(@fs.read_text(path))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
  match txt {
    Some(t) => {
      let (ok, starred, installed) = lib_parse_saved_state(t)
      if ok {
        { found: true, starred, installed }
      } else {
        { found: false, starred: [], installed: [] }
      }
    }
    None => { found: false, starred: [], installed: [] }
  }
}

fn lib_apply_loaded_cfg(m : Model, res : LibCfgResult) -> Model {
  if !res.found {
    return { ..m, lib_loaded: true }
  }
  let merged_stars = res.starred.copy()
  for s in m.starred {
    merged_stars.push(s)
  }
  let mut merged_inst = res.installed.copy()
  for it in m.installed {
    merged_inst = lib_upsert_record(merged_inst, it)
  }
  { ..m, starred: lib_dedup_strings(merged_stars), installed: merged_inst, lib_loaded: true }
}

fn lib_wrap_save(m_old : Model, m_new : Model, cmd : @cmd.Cmd) -> (Model, @cmd.Cmd) {
  if m_new.installed == m_old.installed && m_new.starred == m_old.starred {
    return (m_new, cmd)
  }
  if !g_lib_persist_enabled.val {
    return (m_new, cmd)
  }
  match g_tea_task_group.val {
    None => (m_new, cmd)
    Some(group) => {
      let seq = m_new.lib_save_seq + 1
      let text = lib_state_to_json(m_new.starred, m_new.installed)
      let dir = dlb_state_dir()
      let save_cmd = @cmd.custom_cmd(fn(_sched) {
        group.spawn_bg(
          async fn() -> Unit {
            try {
              lib_save_library_to_dir(dir, text, seq)
            } catch {
              e if @async.is_being_cancelled() => raise e
              _ => ()
            }
          },
          no_wait=true,
          allow_failure=true,
        )
      })
      ({ ..m_new, lib_save_seq: seq }, @cmd.batch([cmd, save_cmd]))
    }
  }
}

fn lib_wrap_all(m_old : Model, m_new : Model, cmd : @cmd.Cmd) -> (Model, @cmd.Cmd) {
  let (m1, c1) = dlb_wrap_save(m_old, m_new, cmd)
  lib_wrap_save(m_old, m1, c1)
}

fn lib_spawn_lib_load(group : @async.TaskGroup) -> Unit {
  let path = lib_library_file_path(dlb_state_dir())
  group.spawn_bg(
    async fn() -> Unit {
      let res = try {
        lib_read_library_file(path)
      } catch {
        e if @async.is_being_cancelled() => raise e
        _ => {
          let fallback : LibCfgResult = { found: false, starred: [], installed: [] }
          fallback
        }
      }
      lib_push_cfg_inbox(res)
    },
    no_wait=true,
    allow_failure=true,
  )
}

// ---- 解压后主程序定位（有界扫描：根目录 + 一级子目录列表，最多两层目录） ----

fn lib_is_helper_exe(name : String) -> Bool {
  let s = name.to_lower()
  s.contains("unins") || s.contains("setup") || s.contains("update") || s.contains("crash")
}

fn lib_alnum_lower(s : String) -> String {
  let sb = StringBuilder()
  let alpha = "abcdefghijklmnopqrstuvwxyz".to_array()
  for ch in s {
    let code = ch.to_int()
    if (code >= 48 && code <= 57) || (code >= 97 && code <= 122) {
      sb.write_char(ch)
    } else if code >= 65 && code <= 90 {
      sb.write_char(alpha[code - 65])
    }
  }
  sb.to_string()
}

fn lib_exe_stem(name : String) -> String {
  let lower = name.to_lower()
  if lower.has_suffix(".exe") {
    name[:name.length() - 4].to_owned()
  } else {
    name
  }
}

fn lib_exe_score(name : String, is_root : Bool, slug : String, zip_stem : String) -> Int {
  let stem = lib_alnum_lower(lib_exe_stem(name))
  let sl = lib_alnum_lower(slug)
  let zs = lib_alnum_lower(zip_stem)
  let mut score = if is_root { 50 } else { 0 }
  if stem != "" && (stem == sl || (zs != "" && stem == zs)) {
    score += 1000
  } else if sl != "" && stem.contains(sl) {
    score += 400
  } else if zs != "" && stem.contains(zs) {
    score += 300
  } else if stem != "" && sl != "" && sl.contains(stem) {
    score += 200
  }
  score - stem.length()
}

async fn lib_find_main_exe(root_dir : String, slug : String, zip_name : String) -> String {
  let zip_stem = lib_exe_stem(zip_name)
  let cands : Array[(String, Int)] = [] // (full_path, score)
  let subdirs : Array[String] = []
  let root_entries = try {
    @fs.readdir(root_dir, sort=true)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => []
  }
  for name in root_entries {
    if name == "." || name == ".." {
      continue
    }
    let full = dlc_join_path(root_dir, name)
    let fk = try {
      @fs.kind(full, follow_symlink=false)
    } catch {
      e if @async.is_being_cancelled() => raise e
      _ => @fs.FileKind::Unknown
    }
    if fk is @fs.FileKind::Directory {
      subdirs.push(full)
    } else if fk is @fs.FileKind::Regular && name.to_lower().has_suffix(".exe") && !lib_is_helper_exe(name) {
      cands.push((full, lib_exe_score(name, true, slug, zip_stem)))
    }
  }
  // 只看第一层子目录列表（不再进入子目录下的子目录，保证深度有界）。
  for sd in subdirs {
    let entries = try {
      @fs.readdir(sd, sort=true)
    } catch {
      e if @async.is_being_cancelled() => raise e
      _ => []
    }
    for name in entries {
      if name.to_lower().has_suffix(".exe") && !lib_is_helper_exe(name) {
        let full = dlc_join_path(sd, name)
        let is_file = try {
          @fs.kind(full, follow_symlink=false) is @fs.FileKind::Regular
        } catch {
          e if @async.is_being_cancelled() => raise e
          _ => false
        }
        if is_file {
          cands.push((full, lib_exe_score(name, false, slug, zip_stem)))
        }
      }
    }
  }
  // 稳定插入排序：分数降序，平分按路径字典序升序。
  let mut i = 1
  while i < cands.length() {
    let key = cands[i]
    let mut j = i - 1
    while j >= 0 && (key.1 > cands[j].1 || (key.1 == cands[j].1 && key.0 < cands[j].0)) {
      cands[j + 1] = cands[j]
      j -= 1
    }
    cands[j + 1] = key
    i += 1
  }
  if cands.length() > 0 { cands[0].0 } else { "" }
}

async fn lib_exec_post_job(job : LibPostJob) -> Unit {
  let target_dir = lib_post_target_dir(job.dir, job.slug, job.ver)
  let ev : LibInboxEvent = try {
    let res = ze_extract_zip(job.final_path, target_dir, limits=ze_default_limits())
    if res.ok {
      let exe = lib_find_main_exe(target_dir, job.slug, job.filename)
      let mb = if res.bytes_written > 0L { rel_asset_size_mb(res.bytes_written) } else { rel_asset_size_mb(job.size_bytes) }
      let record = lib_make_inst(
        job.slug,
        job.ver,
        job.ver,
        mb,
        0.0,
        "尚未启动",
        target_dir,
        exe_path=exe,
        archive_path=job.final_path,
        sha256=job.sha256_actual,
        source_repo=job.source_repo,
        asset_name=job.filename,
      )
      LibPostDone(job.task_id, true, record, "")
    } else {
      LibPostDone(job.task_id, false, lib_make_inst(job.slug, job.ver, job.ver, 1, 0.0, "", ""), res.error)
    }
  } catch {
    e if @async.is_being_cancelled() => raise e
    e => LibPostDone(job.task_id, false, lib_make_inst(job.slug, job.ver, job.ver, 1, 0.0, "", ""), "解压异常：" + e.to_string())
  }
  lib_push_event(ev)
}

fn lib_post_job_of_task(d : DlTask) -> LibPostJob {
  {
    task_id: d.id,
    slug: d.slug,
    filename: d.asset,
    final_path: lib_task_archive_path(d),
    dir: d.dir,
    ver: d.ver,
    source_repo: d.source_repo,
    sha256_actual: d.sha256_actual,
    size_bytes: d.total_bytes.to_int64(),
  }
}

fn lib_pump(m : Model) -> (Model, @cmd.Cmd) {
  let mut m_cur = m
  let mut cfg_cmd : @cmd.Cmd = @cmd.none
  if !m_cur.lib_loaded {
    if g_lib_cfg_inbox.length() > 0 {
      let res = g_lib_cfg_inbox[0]
      g_lib_cfg_inbox.clear()
      m_cur = lib_apply_loaded_cfg(m_cur, res)
      // 门闩在 custom_cmd 中开启（晚于本次 update 的 lib_wrap_save 判断），确保加载本身不立即回写、之前绝不写盘。
      cfg_cmd = @cmd.custom_cmd(fn(_sched) {
        g_lib_persist_enabled.val = true
        g_lib_loading_expected.val = false
      })
    } else if g_lib_loading_expected.val {
      let ticks = m_cur.lib_cfg_ticks + 1
      if ticks >= 150 {
        m_cur = { ..m_cur, lib_loaded: true, lib_cfg_ticks: ticks }
        cfg_cmd = @cmd.custom_cmd(fn(_sched) {
          g_lib_persist_enabled.val = true
          g_lib_loading_expected.val = false
        })
      } else {
        m_cur = { ..m_cur, lib_cfg_ticks: ticks }
      }
    }
  }

  if g_lib_inbox.length() > 0 {
    let evs = g_lib_inbox.copy()
    g_lib_inbox.clear()
    for ev in evs {
      m_cur = lib_reduce_event(m_cur, ev)
    }
  }

  m_cur = lib_settle_non_io_posts(m_cur)

  match g_tea_task_group.val {
    None => (m_cur, cfg_cmd)
    Some(group) => {
      let jobs : Array[LibPostJob] = []
      let next_dls : Array[DlTask] = []
      for d in m_cur.dls {
        if !d.simulated && d.state == "done" && d.post_kind == "pending" && d.asset.to_lower().has_suffix(".zip") && m_cur.auto_extract_zip {
          jobs.push(lib_post_job_of_task(d))
          next_dls.push({ ..d, post_kind: "launched", post_err: "" })
        } else {
          next_dls.push(d)
        }
      }
      if jobs.length() == 0 {
        return (m_cur, cfg_cmd)
      }
      let m_out : Model = { ..m_cur, dls: next_dls, lib_inflight: m_cur.lib_inflight + jobs.length() }
      let post_cmd = @cmd.custom_cmd(fn(_sched) {
        for job in jobs {
          let j_snap = job
          group.spawn_bg(
            async fn() -> Unit {
              lib_exec_post_job(j_snap)
            },
            no_wait=true,
            allow_failure=true,
          )
        }
      })
      (m_out, @cmd.batch([cfg_cmd, post_cmd]))
    }
  }
}

// ---- 真实 VerifyFiles 与 PlayAction ----

fn lib_hex_lower(bs : Bytes) -> String {
  let digits = "0123456789abcdef".to_array()
  let sb = StringBuilder()
  for i in 0..<bs.length() {
    let b = bs[i].to_int()
    sb.write_char(digits[(b >> 4) & 15])
    sb.write_char(digits[b & 15])
  }
  sb.to_string()
}

async fn lib_file_sha256_hex(path : String) -> String {
  let f = @fs.open(path, mode=@fs.Mode::ReadOnly)
  defer f.close()
  let h = @sha256.Sha256()
  let mut reading = true
  while reading {
    let chunk = f.read()
    match chunk {
      None => reading = false
      Some(data) => if data.length() > 0 {
        h.update(data[:])
      }
    }
  }
  lib_hex_lower(h.finish())
}

fn lib_handle_verify(m : Model, slug : String, can_run : Bool) -> (Model, @cmd.Cmd) {
  match find_inst(m.installed, slug) {
    None => (push_toast(m, "未找到该游戏的安装记录"), @cmd.none)
    Some(inst) => {
      if inst.archive_path == "" || inst.sha256 == "" {
        let msg = "该记录缺少原始包哈希信息，无法核对文件完整性"
        return (push_toast({ ..m, verify_text: msg }, msg), @cmd.none)
      }
      if !can_run {
        let msg = "预览模式未执行后台哈希核对（窗口模式下点击校验自动核对）"
        return (push_toast({ ..m, verify_text: msg }, msg), @cmd.none)
      }
      match g_tea_task_group.val {
        None => {
          let msg = "当前环境无法启动后台哈希任务"
          (push_toast({ ..m, verify_text: msg }, msg), @cmd.none)
        }
        Some(group) => {
          let path = inst.archive_path
          let expected = inst.sha256.to_lower()
          let m2 : Model = { ..m, lib_inflight: m.lib_inflight + 1, verify_text: "正在核对文件 SHA-256..." }
          let m_out = push_toast(m2, "正在核对原始安装包 SHA-256…")
          let cmd = @cmd.custom_cmd(fn(_sched) {
            group.spawn_bg(
              async fn() -> Unit {
                let outcome : (String, String) = try {
                  if !@fs.exists(path) {
                    ("missing_file", "")
                  } else {
                    let actual = lib_file_sha256_hex(path)
                    if actual.to_lower() == expected { ("ok", actual) } else { ("mismatch", actual) }
                  }
                } catch {
                  e if @async.is_being_cancelled() => raise e
                  e => ("error", e.to_string())
                }
                lib_push_event(LibVerifyDone(slug, outcome.0, outcome.1))
              },
              no_wait=true,
              allow_failure=true,
            )
          })
          (m_out, cmd)
        }
      }
    }
  }
}

fn lib_play_plan(inst : Inst?) -> (String, String, String) {
  match inst {
    None => ("unavailable", "", "未找到该游戏的安装记录，无法启动")
    Some(it) => {
      if it.exe_path != "" && it.exe_path.to_lower().has_suffix(".exe") {
        ("launch_exe", it.exe_path, "启动主程序")
      } else if it.dir != "" {
        ("open_dir", it.dir, "未自动定位主程序，将打开所在文件夹")
      } else {
        ("unavailable", "", "该记录未绑定本地安装目录，无法启动")
      }
    }
  }
}

#cfg(platform="windows")
async fn lib_open_folder_proc(dir : String) -> Unit {
  let p = @process.spawn_orphan("explorer.exe", [dir], no_console_window=true)
  p.close()
}

#cfg(platform="macos")
async fn lib_open_folder_proc(dir : String) -> Unit {
  let p = @process.spawn_orphan("open", [dir])
  p.close()
}

#cfg(all(not(platform="windows"), not(platform="macos")))
async fn lib_open_folder_proc(dir : String) -> Unit {
  let p = @process.spawn_orphan("xdg-open", [dir], no_console_window=true)
  p.close()
}

fn lib_handle_play(m : Model, slug : String, can_run : Bool) -> (Model, @cmd.Cmd) {
  let inst_opt = find_inst(m.installed, slug)
  let plan = lib_play_plan(inst_opt)
  let kind = plan.0
  if kind == "unavailable" {
    return (push_toast(m, plan.2), @cmd.none)
  }
  if !can_run {
    let what = if kind == "launch_exe" { "启动主程序" } else { "打开所在文件夹" }
    return (push_toast(m, "预览模式未执行外部操作（窗口模式下将" + what + "）"), @cmd.none)
  }
  match g_tea_task_group.val {
    None => {
      (push_toast(m, "当前环境未执行外部程序"), @cmd.none)
    }
    Some(group) => {
      let target = plan.1
      let m_out = { ..m, lib_inflight: m.lib_inflight + 1 }
      let cmd = @cmd.custom_cmd(fn(_sched) {
        group.spawn_bg(
          async fn() -> Unit {
            let ok : Bool = try {
              if kind == "launch_exe" {
                if @fs.exists(target) {
                  let p = @process.spawn_orphan(target[:], [], no_console_window=true)
                  p.close()
                  true
                } else {
                  false
                }
              } else if @fs.exists(target) {
                lib_open_folder_proc(target)
                true
              } else {
                false
              }
            } catch {
              e if @async.is_being_cancelled() => raise e
              _ => false
            }
            lib_push_event(LibPlayDone(slug, kind, ok))
          },
          no_wait=true,
          allow_failure=true,
        )
      })
      (m_out, cmd)
    }
  }
}
