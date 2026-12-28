// GitHub Releases TEA 异步接入层：
// - worker 协程只 spawn 到窗口 TaskGroup（group.spawn_bg），结果写入 g_rel_inbox；
// - Model 只通过纯 reducer `rel_reduce_event` 在 update(DlTick) drain 收件箱时合并；
// - 缓存自持在 g_rel_cache；headless（无 TaskGroup）完全离线、不发网络请求。

let g_tea_task_group : Ref[@async.TaskGroup?] = Ref(None)

let g_rel_cache : GhReleaseCache = gh_release_cache_new()

let g_rel_inbox : Array[RelInboxEvent] = []

// Releases inbox 入队唯一入口：push 后立即唤醒 TEA drain。
fn rel_push_inbox(ev : RelInboxEvent) -> Unit {
  g_rel_inbox.push(ev)
  sp_post_bg_wake()
}

let g_rel_enrich_active : Array[Int] = []

#derive(Eq)
enum RelInboxEvent {
  RelFetchDone(String, Int, Bool, Array[GhRelease], String)
  RelEnrichOne(String, Int, GhRelease)
  RelEnrichBatchDone(String, Int)
}

fn rel_find_release_by_tag(rels : Array[GhRelease], tag : String) -> GhRelease? {
  for r in rels {
    if r.tag_name == tag {
      return Some(r)
    }
  }
  None
}

fn rel_asset_score(a : GhAsset) -> Int {
  gh_preferred_asset_score(a, "windows")
}

fn rel_sorted_assets(rel : GhRelease, prefer_windows~ : Bool = true) -> Array[GhAsset] {
  let out = rel.assets.copy()
  if !prefer_windows {
    return out
  }
  let mut i = 1
  while i < out.length() {
    let key = out[i]
    let ks = rel_asset_score(key)
    let mut j = i - 1
    while j >= 0 && ks < rel_asset_score(out[j]) {
      out[j + 1] = out[j]
      j -= 1
    }
    out[j + 1] = key
    i += 1
  }
  out
}

fn rel_best_asset(rel : GhRelease, prefer_windows~ : Bool = true) -> GhAsset? {
  let sa = rel_sorted_assets(rel, prefer_windows=prefer_windows)
  if sa.length() > 0 {
    Some(sa[0])
  } else {
    None
  }
}

fn rel_selected_release(m : Model) -> GhRelease? {
  if m.rel_sel_tag == "" {
    return None
  }
  rel_find_release_by_tag(m.releases, m.rel_sel_tag)
}

fn rel_selected_asset(m : Model) -> GhAsset? {
  if m.rel_sel_asset_url == "" {
    return None
  }
  match rel_selected_release(m) {
    Some(rel) =>
      for a in rel.assets {
        if a.url == m.rel_sel_asset_url {
          return Some(a)
        }
      }
    None => ()
  }
  None
}

fn rel_asset_size_mb(size : Int64) -> Int {
  let mb = (size + 524288L) / 1048576L
  let n = mb.to_int()
  if n < 1 {
    1
  } else {
    n
  }
}

fn rel_fmt_bytes(size : Int64) -> String {
  if size <= 0L {
    return "未知大小"
  }
  let kb = 1024L
  let mb = 1048576L
  let gb = 1073741824L
  if size >= gb {
    let v = (size * 100L + gb / 2L) / gb
    let ip = v / 100L
    let rem = (v % 100L).to_int()
    let d1 = (rem / 10).to_string()
    let d2 = (rem % 10).to_string()
    ip.to_string() + "." + d1 + d2 + " GB"
  } else if size >= mb {
    let v = (size * 10L + mb / 2L) / mb
    (v / 10L).to_string() + "." + (v % 10L).to_string() + " MB"
  } else {
    let k = (size * 10L + kb / 2L) / kb
    (k / 10L).to_string() + "." + (k % 10L).to_string() + " KB"
  }
}

fn rel_hash_origin_label(origin : String) -> String {
  match origin {
    "github-digest" => "官方摘要"
    "release-notes" => "发布说明"
    "checksum-file" => "校验文件"
    _ => "未提供官方哈希"
  }
}

fn rel_hash_badge_text(a : GhAsset) -> String {
  if a.sha256 != "" {
    "SHA-256 · " + rel_hash_origin_label(a.hash_origin)
  } else {
    "未提供官方哈希"
  }
}

fn rel_default_tag(rels : Array[GhRelease]) -> String {
  for r in rels {
    if !r.prerelease {
      return r.tag_name
    }
  }
  if rels.length() > 0 {
    rels[0].tag_name
  } else {
    ""
  }
}

fn rel_asset_url_for_tag(rels : Array[GhRelease], tag : String, prefer_windows~ : Bool = true) -> String {
  match rel_find_release_by_tag(rels, tag) {
    Some(r) =>
      match rel_best_asset(r, prefer_windows=prefer_windows) {
        Some(a) => a.url
        None => ""
      }
    None => ""
  }
}

fn rel_apply_loaded_selection(m : Model, rels : Array[GhRelease]) -> Model {
  let tag = rel_default_tag(rels)
  let url = rel_asset_url_for_tag(rels, tag, prefer_windows=m.prefer_windows)
  { ..m, releases: rels, rel_sel_tag: tag, rel_sel_asset_url: url, rel_error: "" }
}

fn rel_needs_enrich(rel : GhRelease) -> Bool {
  if rel.checksum_assets.length() == 0 {
    return false
  }
  for a in rel.assets {
    if a.sha256 == "" {
      return true
    }
  }
  false
}

fn rel_enrich_plan(rels : Array[GhRelease], sel_tag : String) -> Array[GhRelease] {
  let plan : Array[GhRelease] = []
  match rel_find_release_by_tag(rels, sel_tag) {
    Some(r) => if rel_needs_enrich(r) { plan.push(r) }
    None => ()
  }
  for r in rels {
    if plan.length() >= 3 {
      break
    }
    if !rel_needs_enrich(r) {
      continue
    }
    let mut already = false
    for p in plan {
      if p.tag_name == r.tag_name {
        already = true
      }
    }
    if !already {
      plan.push(r)
    }
  }
  plan
}

fn rel_reduce_event(m : Model, ev : RelInboxEvent) -> Model {
  match ev {
    RelFetchDone(repo, req_id, ok, rels, err) => {
      if repo != m.rel_repo || req_id != m.rel_req_id {
        return m
      }
      if !ok {
        return {
          ..m,
          releases: [],
          rel_loading: false,
          rel_enriching: false,
          rel_error: err,
          rel_sel_tag: "",
          rel_sel_asset_url: "",
          rel_offline: false,
        }
      }
      let m_sel = rel_apply_loaded_selection(m, rels)
      let plan = rel_enrich_plan(rels, m_sel.rel_sel_tag)
      {
        ..m_sel,
        rel_loading: false,
        rel_enriching: plan.length() > 0,
        rel_offline: false,
      }
    }
    RelEnrichOne(repo, req_id, er) => {
      if repo != m.rel_repo || req_id != m.rel_req_id {
        return m
      }
      let next : Array[GhRelease] = []
      let mut found = false
      for r in m.releases {
        if r.tag_name == er.tag_name {
          next.push(er)
          found = true
        } else {
          next.push(r)
        }
      }
      if !found {
        return m
      }
      { ..m, releases: next }
    }
    RelEnrichBatchDone(repo, req_id) => {
      if repo == m.rel_repo && req_id == m.rel_req_id {
        { ..m, rel_enriching: false }
      } else {
        m
      }
    }
  }
}

fn rel_cache_store_enriched(repo : String, er : GhRelease) -> Unit {
  match gh_release_cache_get(g_rel_cache, repo) {
    Some(list) => {
      let next : Array[GhRelease] = []
      let mut found = false
      for r in list {
        if r.tag_name == er.tag_name {
          next.push(er)
          found = true
        } else {
          next.push(r)
        }
      }
      if found {
        gh_release_cache_put(g_rel_cache, repo, next)
      }
    }
    None => ()
  }
}

fn rel_spawn_fetch(group : @async.TaskGroup, repo : String, req_id : Int) -> Unit {
  group.spawn_bg(
    async fn() -> Unit {
      try {
        let (ok, rels, err) = gh_fetch_releases(repo)
        if ok {
          gh_release_cache_put(g_rel_cache, repo, rels)
        }
        rel_push_inbox(RelFetchDone(repo, req_id, ok, rels, err))
      } catch {
        err if @async.is_being_cancelled() => raise err
        err => {
          rel_push_inbox(
            RelFetchDone(repo, req_id, false, [], "拉取 Releases 出现异常：" + err.to_string()),
          )
        }
      }
    },
    no_wait=true,
    allow_failure=true,
  )
}

fn rel_spawn_enrich_batch(group : @async.TaskGroup, repo : String, req_id : Int, plan : Array[GhRelease]) -> Unit {
  group.spawn_bg(
    async fn() -> Unit {
      for r in plan {
        try {
          let er = gh_enrich_release_checksums(r)
          rel_cache_store_enriched(repo, er)
          rel_push_inbox(RelEnrichOne(repo, req_id, er))
        } catch {
          err if @async.is_being_cancelled() => raise err
          _ => ()
        }
      }
      rel_push_inbox(RelEnrichBatchDone(repo, req_id))
    },
    no_wait=true,
    allow_failure=true,
  )
}

fn rel_enrich_cmd_if_needed(m : Model) -> @cmd.Cmd {
  if !m.rel_enriching {
    return @cmd.none
  }
  match g_tea_task_group.val {
    None => @cmd.none
    Some(group) => {
      for rid in g_rel_enrich_active {
        if rid == m.rel_req_id {
          return @cmd.none
        }
      }
      let plan = rel_enrich_plan(m.releases, m.rel_sel_tag)
      if plan.length() == 0 {
        return @cmd.none
      }
      let req_id = m.rel_req_id
      let repo = m.rel_repo
      g_rel_enrich_active.push(req_id)
      @cmd.custom_cmd(fn(_sched) { rel_spawn_enrich_batch(group, repo, req_id, plan) })
    }
  }
}

fn rel_drain_inbox(m : Model) -> (Model, @cmd.Cmd) {
  let mut cur = m
  if g_rel_inbox.length() > 0 {
    let evs = g_rel_inbox.copy()
    g_rel_inbox.clear()
    for ev in evs {
      match ev {
        RelEnrichBatchDone(_, rid) => g_rel_enrich_active.retain(fn(x) { x != rid })
        _ => ()
      }
      cur = rel_reduce_event(cur, ev)
    }
  }
  (cur, rel_enrich_cmd_if_needed(cur))
}

fn rel_fetch_start(m : Model, repo : String, force~ : Bool = false) -> (Model, @cmd.Cmd) {
  let req_id = m.rel_req_id + 1
  let base : Model = {
    ..m,
    rel_repo: repo,
    releases: [],
    rel_loading: false,
    rel_enriching: false,
    rel_req_id: req_id,
    rel_error: "",
    rel_sel_tag: "",
    rel_sel_asset_url: "",
    rel_offline: false,
  }
  if repo == "" {
    return ({ ..base, rel_error: "未找到该游戏可用的项目仓库" }, @cmd.none)
  }
  if !gh_is_valid_repo(repo) {
    return ({ ..base, rel_error: "仓库名格式无效（应为 owner/name）" }, @cmd.none)
  }
  if !force {
    match gh_release_cache_get(g_rel_cache, repo) {
      Some(cached) => {
        let m_sel = rel_apply_loaded_selection(base, cached)
        let plan = rel_enrich_plan(cached, m_sel.rel_sel_tag)
        let need_e = plan.length() > 0 && g_tea_task_group.val is Some(_)
        let m_out : Model = { ..m_sel, rel_loading: false, rel_enriching: need_e, rel_offline: false }
        let cmd = rel_enrich_cmd_if_needed(m_out)
        return (m_out, cmd)
      }
      None => ()
    }
  }
  match g_tea_task_group.val {
    None => ({ ..base, rel_offline: true }, @cmd.none)
    Some(group) => {
      let cmd = @cmd.custom_cmd(fn(_sched) { rel_spawn_fetch(group, repo, req_id) })
      ({ ..base, rel_loading: true }, cmd)
    }
  }
}

#cfg(platform="windows")
async fn rel_open_url_proc(url : String) -> Unit {
  let p = @process.spawn_orphan("explorer.exe", [url], no_console_window=true)
  p.close()
}

#cfg(platform="macos")
async fn rel_open_url_proc(url : String) -> Unit {
  let p = @process.spawn_orphan("open", [url])
  p.close()
}

#cfg(all(not(platform="windows"), not(platform="macos")))
async fn rel_open_url_proc(url : String) -> Unit {
  let p = @process.spawn_orphan("xdg-open", [url], no_console_window=true)
  p.close()
}

fn rel_spawn_open_url(group : @async.TaskGroup, url : String) -> Unit {
  group.spawn_bg(
    async fn() -> Unit {
      try {
        rel_open_url_proc(url)
      } catch {
        err if @async.is_being_cancelled() => raise err
        _ => ()
      }
    },
    no_wait=true,
    allow_failure=true,
  )
}

fn rel_is_allowed_web_url(url : String) -> Bool {
  url.has_prefix("https://github.com/") || url == "https://recomp.denohub.com" || url.has_prefix("https://recomp.denohub.com/")
}

fn rel_open_web_result(m : Model, url : String) -> (Model, @cmd.Cmd) {
  if !rel_is_allowed_web_url(url) {
    return (push_toast(m, "仅允许打开 GitHub 或 SwitchRecomp 官方网页链接"), @cmd.none)
  }
  match g_tea_task_group.val {
    None => (push_toast(m, "预览模式未打开外部浏览器（窗口模式下点击可打开官方网页）"), @cmd.none)
    Some(group) => {
      let u = url
      let cmd = @cmd.custom_cmd(fn(_sched) { rel_spawn_open_url(group, u) })
      (push_toast(m, "正在打开官方网页…"), cmd)
    }
  }
}
