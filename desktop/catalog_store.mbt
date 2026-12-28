// 全量游戏/项目目录存储与性能索引（解析 data_gen.mbt 内嵌 TSV 快照）。
// 所有跨文件顶层值通过显式函数参数传递依赖，保证初始化顺序确定。

priv struct CsParsedCatalog {
  games : Array[PGame]
  projects : Array[(String, Array[PProj])]
}

fn cs_join_chunks(chunks : Array[String]) -> String {
  let sb = StringBuilder()
  for c in chunks {
    sb.write_string(c)
  }
  sb.to_string()
}

fn cs_non_empty_lines(text : String) -> Array[String] {
  let out : Array[String] = []
  for line in text.split("\n") {
    let l = line.to_owned()
    if l.length() > 0 {
      out.push(l)
    }
  }
  out
}

fn cs_split_tabs(line : String) -> Array[String] {
  let out : Array[String] = []
  for p in line.split("\t") {
    out.push(p.to_owned())
  }
  out
}

fn cs_split_csv(s : String) -> Array[String] {
  let out : Array[String] = []
  if s == "" {
    return out
  }
  for p in s.split(",") {
    let v = p.to_owned()
    if v.length() > 0 {
      out.push(v)
    }
  }
  out
}

fn cs_parse_int(s : String) -> Int {
  let mut v = 0
  for ch in s {
    let code = ch.to_int()
    if code >= 48 && code <= 57 {
      v = v * 10 + (code - 48)
    } else {
      break
    }
  }
  v
}

fn cs_parse_project_map() -> Map[String, PProj] {
  let map : Map[String, PProj] = Map([])
  let text = cs_join_chunks(snapshot_projects_tsv_chunks)
  for line in cs_non_empty_lines(text) {
    let c = cs_split_tabs(line)
    if c.length() < 12 {
      continue
    }
    let stars = cs_parse_int(c[5])
    let repo_state = c[8]
    let score = if repo_state == "" { stars } else { -1 }
    let p : PProj = {
      id: c[11],
      title_zh: c[2],
      repo: c[0],
      host: c[1],
      stars,
      status: c[6],
      platforms: cs_split_csv(c[7]),
      repo_state,
      updated: c[9],
      description: c[10],
      score,
    }
    map[p.repo] = p
  }
  map
}

fn cs_parse_catalog() -> CsParsedCatalog {
  let proj_map = cs_parse_project_map()
  let text = cs_join_chunks(snapshot_games_tsv_chunks)
  let games : Array[PGame] = []
  let projects : Array[(String, Array[PProj])] = []
  for line in cs_non_empty_lines(text) {
    let c = cs_split_tabs(line)
    if c.length() < 15 {
      continue
    }
    let repos = cs_split_csv(c[13])
    let plist : Array[PProj] = []
    for r in repos {
      match proj_map.get(r) {
        Some(p) => plist.push(p)
        None => ()
      }
    }
    let g : PGame = {
      slug: c[14],
      title_zh: c[0],
      title_en: c[1],
      series: c[2],
      genre: c[3],
      year: cs_parse_int(c[4]),
      console: c[5],
      category: c[6],
      status: c[7],
      platforms: cs_split_csv(c[8]),
      stars: cs_parse_int(c[9]),
      blurb: c[10],
      cover: c[11],
      projects_n: plist.length(),
      updated: c[12],
    }
    games.push(g)
    projects.push((g.slug, plist))
  }
  { games, projects }
}

fn cs_parse_cats(text : String) -> Array[PCat] {
  let out : Array[PCat] = []
  for line in cs_non_empty_lines(text) {
    let c = cs_split_tabs(line)
    if c.length() >= 3 {
      out.push({ id: c[0], label: c[1], n: cs_parse_int(c[2]) })
    }
  }
  out
}

fn cs_parse_plats(text : String) -> Array[PPlat] {
  let out : Array[PPlat] = []
  for line in cs_non_empty_lines(text) {
    let c = cs_split_tabs(line)
    if c.length() >= 3 {
      out.push({ id: c[0], label: c[1], short: c[2] })
    }
  }
  out
}

let cs_catalog : CsParsedCatalog = cs_parse_catalog()

let all_games : Array[PGame] = cs_catalog.games

let all_projects : Array[(String, Array[PProj])] = cs_catalog.projects

let all_cats : Array[PCat] = cs_parse_cats(snapshot_cats_tsv)

let all_plats : Array[PPlat] = cs_parse_plats(snapshot_plats_tsv)

fn cs_build_game_index(games : Array[PGame]) -> Map[String, PGame] {
  let m : Map[String, PGame] = Map([])
  for g in games {
    m[g.slug] = g
  }
  m
}

fn cs_build_project_index(projs : Array[(String, Array[PProj])]) -> Map[String, Array[PProj]] {
  let m : Map[String, Array[PProj]] = Map([])
  for kv in projs {
    m[kv.0] = kv.1
  }
  m
}

let cs_game_by_slug : Map[String, PGame] = cs_build_game_index(all_games)

let cs_projs_by_slug : Map[String, Array[PProj]] = cs_build_project_index(all_projects)

fn cs_build_haystack_index(games : Array[PGame], projs : Array[(String, Array[PProj])]) -> Map[String, String] {
  let pmap : Map[String, Array[PProj]] = Map([])
  for kv in projs {
    pmap[kv.0] = kv.1
  }
  let hm : Map[String, String] = Map([])
  for g in games {
    let sb = StringBuilder()
    sb.write_string(g.title_zh)
    sb.write_string(" ")
    sb.write_string(g.title_en)
    sb.write_string(" ")
    sb.write_string(g.series)
    sb.write_string(" ")
    sb.write_string(g.genre)
    sb.write_string(" ")
    sb.write_string(g.console)
    sb.write_string(" ")
    sb.write_string(g.slug)
    sb.write_string(" ")
    match pmap.get(g.slug) {
      Some(ps) =>
        for p in ps {
          sb.write_string(p.repo)
          sb.write_string(" ")
          sb.write_string(p.title_zh)
          sb.write_string(" ")
        }
      None => ()
    }
    hm[g.slug] = sb.to_string().to_lower()
  }
  hm
}

let cs_hay_by_slug : Map[String, String] = cs_build_haystack_index(all_games, all_projects)

fn cs_game_le(a : PGame, b : PGame, mode : String) -> Bool {
  match mode {
    "updated" =>
      if a.updated != b.updated {
        a.updated > b.updated
      } else {
        a.stars >= b.stars
      }
    "playable" =>
      if status_rank(a.status) != status_rank(b.status) {
        status_rank(a.status) < status_rank(b.status)
      } else {
        a.stars >= b.stars
      }
    _ => a.stars >= b.stars
  }
}

fn cs_merge_sort_range(arr : Array[PGame], tmp : Array[PGame], start : Int, end : Int, mode : String) -> Unit {
  if end - start <= 1 {
    return
  }
  let mid = (start + end) / 2
  cs_merge_sort_range(arr, tmp, start, mid, mode)
  cs_merge_sort_range(arr, tmp, mid, end, mode)
  let mut i = start
  let mut j = mid
  let mut k = start
  while i < mid && j < end {
    if cs_game_le(arr[i], arr[j], mode) {
      tmp[k] = arr[i]
      i += 1
    } else {
      tmp[k] = arr[j]
      j += 1
    }
    k += 1
  }
  while i < mid {
    tmp[k] = arr[i]
    i += 1
    k += 1
  }
  while j < end {
    tmp[k] = arr[j]
    j += 1
    k += 1
  }
  for idx = start; idx < end; idx = idx + 1 {
    arr[idx] = tmp[idx]
  }
}

fn cs_merge_sort_games(input : Array[PGame], mode : String) -> Array[PGame] {
  let arr = input.copy()
  let tmp = input.copy()
  cs_merge_sort_range(arr, tmp, 0, arr.length(), mode)
  arr
}

let cs_sorted_stars : Array[PGame] = cs_merge_sort_games(all_games, "stars")

let cs_sorted_updated : Array[PGame] = cs_merge_sort_games(all_games, "updated")

let cs_sorted_playable : Array[PGame] = cs_merge_sort_games(all_games, "playable")

fn cs_lookup_game(slug : String) -> PGame? {
  cs_game_by_slug.get(slug)
}

fn cs_lookup_projects(slug : String) -> Array[PProj] {
  match cs_projs_by_slug.get(slug) {
    Some(ps) => ps.copy()
    None => []
  }
}

fn cs_game_haystack(g : PGame) -> String {
  match cs_hay_by_slug.get(g.slug) {
    Some(h) => h
    None => ""
  }
}

fn cs_has_platform(ps : Array[String], plat : String) -> Bool {
  for p in ps {
    if p == plat {
      return true
    }
  }
  false
}

fn cs_filter_sorted_games(sort : String, cat : String, plat : String, query : String) -> Array[PGame] {
  let base = match sort {
    "updated" => cs_sorted_updated
    "playable" => cs_sorted_playable
    _ => cs_sorted_stars
  }
  let q = query.trim().to_owned().to_lower()
  let out : Array[PGame] = []
  for g in base {
    if cat != "all" && g.category != cat {
      continue
    }
    if plat != "all" && !cs_has_platform(g.platforms, plat) {
      continue
    }
    if q != "" && !cs_game_haystack(g).contains(q) {
      continue
    }
    out.push(g)
  }
  out
}

fn cs_default_download_dir() -> String {
  let home = match @env.get_env_var("USERPROFILE") {
    Some(v) if v != "" => v
    _ => match @env.get_env_var("HOME") {
      Some(v) if v != "" => v
      _ => ""
    }
  }
  if home == "" {
    "downloads"
  } else {
    home.replace_all(old="\\", new="/") + "/Downloads/SwitchRecomp"
  }
}

fn cs_inst_dir_text(dir : String) -> String {
  if dir == "" {
    "未绑定本地目录"
  } else {
    dir
  }
}

fn cs_demo_star_seed() -> Array[String] {
  initial_starred.copy()
}

priv struct CsRepoMaps {
  canon : Map[String, String]
  slugs : Map[String, String]
}

fn cs_build_repo_maps(projs : Array[(String, Array[PProj])]) -> CsRepoMaps {
  let canon : Map[String, String] = Map([])
  let slugs : Map[String, String] = Map([])
  for kv in projs {
    for p in kv.1 {
      let key = p.repo.to_lower()
      if canon.get(key) is None {
        canon[key] = p.repo
      }
      if slugs.get(key) is None {
        slugs[key] = kv.0
      }
    }
  }
  { canon, slugs }
}

let cs_repo_maps : CsRepoMaps = cs_build_repo_maps(all_projects)

fn cs_is_known_repo(repo : String) -> Bool {
  let key = repo.trim().to_owned().to_lower()
  cs_repo_maps.canon.get(key) is Some(_)
}

fn cs_canonical_repo(repo : String) -> String {
  let key = repo.trim().to_owned().to_lower()
  match cs_repo_maps.canon.get(key) {
    Some(c) => c
    None => repo
  }
}

fn cs_game_slug_for_repo(repo : String) -> String {
  let key = repo.trim().to_owned().to_lower()
  match cs_repo_maps.slugs.get(key) {
    Some(s) => s
    None => ""
  }
}

fn cs_demo_inst_seed() -> Array[Inst] {
  let rows = [
    ("ocarina-of-time", "v1.2.4", "v1.3.4", 180, 8.2, "3 天前"),
    ("breath-of-the-wild", "v2.6.2", "v2.6.2", 509, 12.0, "今天"),
    ("super-mario-odyssey", "v1.0.3", "v1.0.3", 308, 12.9, "3 天前"),
    ("diablo", "v1.10.8", "v1.10.8", 954, 11.0, "今天"),
    ("mario-kart-64", "v1.8.9", "v1.8.9", 930, 12.1, "昨天"),
    ("links-awakening", "v1.8.5", "v1.9.5", 364, 10.9, "3 天前"),
    ("rollercoaster-tycoon-2", "v3.0.7", "v3.0.7", 84, 12.3, "3 天前"),
  ]
  let out : Array[Inst] = []
  for r in rows {
    out.push(lib_make_inst(r.0, r.1, r.2, r.3, r.4, r.5, ""))
  }
  out
}
