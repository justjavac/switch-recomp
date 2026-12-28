// switchrecomp:// 协议桥接与单实例回环 TCP 转发（Wave 4B）。
// 安全边界：
// - 所有入口（CLI 参数、IPC socket、重试转发）都经 sr_parse_deeplink + cs_is_known_repo 白名单二次校验；
// - download 动作只打开确认弹窗（默认焦点在「取消」），绝不静默入队或下载；
// - 注册表/桌面文件修改只在用户点击设置按钮且窗口 group 存在时于后台协程执行（headless 绝不调 reg.exe）；
// - 单实例监听 socket 只在 group.add_defer 关闭（IOCP：所有子协程终止后统一关闭，窗口关闭不挂死）。

let g_sp_inbox : Array[SpInboxEvent] = []

const SP_DEFAULT_IPC_PORT : Int = 39271

const SP_IPC_MAX_BYTES : Int = 65536

#derive(Eq)
enum SpInboxEvent {
  SpLinkArrived(String)
  SpRegDone(Bool, String)
  SpRegChecked(Bool)
  SpIpcStarted(Int)
  SpIpcNote(String)
}

// 所有协议 inbox 入队的唯一入口：push 后立即通过 post_cmd 唤醒 TEA drain（不再依赖 DlTick 定时器恰好在线）。
fn sp_push_inbox(ev : SpInboxEvent) -> Unit {
  g_sp_inbox.push(ev)
  sp_post_bg_wake()
}

suberror SpProtoError {
  SpProtoError(String)
}

fn sp_clear_proto_fields(m : Model) -> Model {
  { ..m, proto_url: "", proto_name: "", proto_sha: "", proto_repo: "", proto_slug: "" }
}

// 在自定义命令（主线程同步回调）里对原生窗口请求还原并前置聚焦；headless 下 g_live_host 为 None 时是安全 no-op。
fn sp_window_focus_cmd() -> @cmd.Cmd {
  @cmd.custom_cmd(fn(_sched) {
    match g_live_host.val {
      Some(host) => host.request_focus()
      None => ()
    }
  })
}

fn sp_apply_link(m : Model, raw : String, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let (act, err) = sr_parse_deeplink(raw, cs_is_known_repo)
  match act {
    None => (push_toast(m, "已拒绝唤起请求：" + err), @cmd.none)
    Some(SrActionFocus) => (push_toast(m, "收到桌面端唤起信号"), sp_window_focus_cmd())
    Some(SrActionOpenRepo(repo)) => {
      let slug = cs_game_slug_for_repo(repo)
      if slug == "" {
        return (push_toast(m, "未找到该仓库对应的游戏页：" + repo), @cmd.none)
      }
      let canon = cs_canonical_repo(repo)
      let mut pid = ""
      for p in projects_for(slug) {
        if p.repo.to_lower() == canon.to_lower() && pid == "" {
          pid = p.id
        }
      }
      let m0 = { ..sp_clear_proto_fields(m), modal: "" }
      let cmd = @cmd.batch([emit(Msg::OpenDetail(slug)), emit(Msg::OpenInstall(slug, pid))])
      (m0, cmd)
    }
    Some(SrActionDownload(pd)) => {
      let slug = cs_game_slug_for_repo(pd.repo)
      let m2 : Model = {
        ..sp_clear_proto_fields(m),
        modal: "proto_install",
        modal_slug: slug,
        modal_pid: "",
        proto_url: pd.url,
        proto_name: pd.filename,
        proto_sha: pd.sha256,
        proto_repo: pd.repo,
        proto_slug: slug,
        mfocus: 0,
        sort_open: false,
      }
      let focus_cancel = after_render_session(fn(s) {
        let _ = s.focus_id("pmcancel")
        ()
      })
      (push_toast(m2, "收到网页唤起下载请求，请确认来源"), focus_cancel)
    }
  }
}

fn sp_tag_from_url(url : String) -> String {
  let segs : Array[String] = []
  for p in url.split("/") {
    segs.push(p.to_owned())
  }
  for i = 0; i + 2 < segs.length(); i = i + 1 {
    if segs[i] == "releases" && segs[i + 1] == "download" {
      let tag = sr_pct_decode(segs[i + 2], false).trim().to_owned()
      if tag != "" {
        return tag
      }
    }
  }
  "release"
}

fn sp_confirm_download(m : Model, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let valid = cs_is_known_repo(m.proto_repo) &&
    m.proto_url.has_prefix("https://github.com/") &&
    sr_is_official_release_asset_url(m.proto_repo, m.proto_url)
  let base_clear : Model = { ..sp_clear_proto_fields(m), modal: "", modal_slug: "", modal_pid: "", mfocus: 0 }
  if !valid {
    return (push_toast(base_clear, "已拒绝非法下载地址"), @cmd.none)
  }
  let slug = if m.proto_slug != "" { m.proto_slug } else { cs_game_slug_for_repo(m.proto_repo) }
  let ver = sp_tag_from_url(m.proto_url)
  let repo = cs_canonical_repo(m.proto_repo)
  let prov = "网页唤起确认 · " + repo + " · " + ver
  let (m_enq, cmd) = lib_enqueue_url_result(m, slug, m.proto_url, m.proto_name, ver, m.proto_sha, 0L, repo, prov, emit)
  let prev_route = m.route
  let next : Model = {
    ..m_enq,
    modal: "",
    modal_slug: "",
    modal_pid: "",
    mfocus: 0,
    route: "downloads",
    from: if prev_route != "downloads" { prev_route } else { m.from },
    query: "",
  }
  ({ ..next, proto_url: "", proto_name: "", proto_sha: "", proto_repo: "", proto_slug: "" }, cmd)
}

fn sp_reduce_inbox(m : Model, ev : SpInboxEvent, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  match ev {
    SpLinkArrived(raw) => sp_apply_link(m, raw, emit)
    SpRegDone(reg, msg) =>
      (push_toast({ ..m, proto_registered: reg, proto_busy: false, proto_checked: true }, msg), @cmd.none)
    SpRegChecked(reg) =>
      if m.proto_busy {
        (m, @cmd.none)
      } else {
        ({ ..m, proto_registered: reg, proto_checked: true }, @cmd.none)
      }
    SpIpcStarted(_) => ({ ..m, proto_ipc_on: true, startup_sr_ready: true }, @cmd.none)
    SpIpcNote(note) => (push_toast({ ..m, proto_ipc_on: false, startup_sr_ready: true }, note), @cmd.none)
  }
}

fn sp_tick(m : Model, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let have_inbox = !g_sp_inbox.is_empty()
  let have_startup = m.startup_sr_ready && !m.startup_sr_links.is_empty()
  if !have_inbox && !have_startup {
    return (m, @cmd.none)
  }
  let cmds : Array[@cmd.Cmd] = []
  let mut m_cur = m
  if !g_sp_inbox.is_empty() {
    let evs = g_sp_inbox.copy()
    g_sp_inbox.clear()
    for ev in evs {
      let (m_next, c) = sp_reduce_inbox(m_cur, ev, emit)
      m_cur = m_next
      cmds.push(c)
    }
  }
  if m_cur.startup_sr_ready && !m_cur.startup_sr_links.is_empty() {
    let links = m_cur.startup_sr_links
    m_cur = { ..m_cur, startup_sr_links: [] }
    for link in links {
      let (m_next, c) = sp_apply_link(m_cur, link, emit)
      m_cur = m_next
      cmds.push(c)
    }
  }
  (m_cur, @cmd.batch(cmds))
}

// ---- 端口参数解析（纯函数） ----

fn sp_parse_port_num(s : String) -> Int {
  let t = s.trim().to_owned()
  if t == "" {
    return 0
  }
  let mut v = 0
  for ch in t {
    let code = ch.to_int()
    if code < 48 || code > 57 {
      return 0
    }
    v = v * 10 + (code - 48)
    if v > 100000 {
      return 0
    }
  }
  if v >= 1024 && v <= 65535 {
    v
  } else {
    0
  }
}

fn sp_ipc_port_from(cli_val : String, env_val : String, default_p : Int) -> Int {
  let c = sp_parse_port_num(cli_val)
  if c >= 1024 {
    return c
  }
  let e = sp_parse_port_num(env_val)
  if e >= 1024 {
    return e
  }
  default_p
}

fn sp_cli_ipc_port_arg(args : Array[String]) -> String {
  let mut i = 1
  while i < args.length() {
    let a = args[i]
    if a == "--ipc-port" {
      if i + 1 < args.length() {
        return args[i + 1]
      }
      return ""
    }
    if a.has_prefix("--ipc-port=") {
      return a["--ipc-port=".length():].to_owned()
    }
    i += 1
  }
  ""
}

// ---- 协议注册状态查询与注册/注销（只在窗口 group 后台协程执行，绝不 headless 调用） ----

#cfg(platform="windows")
async fn sp_query_registered() -> Bool {
  try {
    let r = @process.run(
      "reg.exe",
      ["query", "HKCU\\Software\\Classes\\switchrecomp\\shell\\open\\command"],
      stdin=@process.ProcessInput::Empty,
      stdout=@process.ProcessOutput::Discard,
      stderr=@process.ProcessOutput::Discard,
      no_console_window=true,
    )
    r.exit_code == 0
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => false
  }
}

#cfg(not(platform="windows"))
fn sp_linux_desktop_path(home : String) -> String {
  dlc_join_path(dlc_join_path(home, ".local/share/applications"), "switchrecomp.desktop")
}

#cfg(not(platform="windows"))
async fn sp_query_registered() -> Bool {
  match @env.get_env_var("HOME") {
    Some(h) if h != "" => @fs.exists(sp_linux_desktop_path(h)) catch { _ => false }
    _ => false
  }
}

async fn sp_exe_path_for_reg() -> String {
  let args = @env.args()
  let a0 = if args.length() > 0 { args[0] } else { "SwitchRecomp.exe" }
  let real = try {
    @fs.realpath(a0)
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => a0
  }
  sr_strip_win_extended_prefix(real)
}

#cfg(platform="windows")
async fn sp_apply_registration(enable : Bool) -> (Bool, String) {
  let exe_path = sp_exe_path_for_reg()
  let cmds = sr_windows_reg_commands(exe_path, enable)
  for argv in cmds {
    let r = try {
      @process.run(
        "reg.exe",
        argv,
        stdin=@process.ProcessInput::Empty,
        stdout=@process.ProcessOutput::Discard,
        stderr=@process.ProcessOutput::Discard,
        no_console_window=true,
      )
    } catch {
      e if @async.is_being_cancelled() => raise e
      _ => {
        return (false, "协议注册失败：无法执行 reg.exe（可能被安全软件拦截）")
      }
    }
    if enable && r.exit_code != 0 {
      return (false, "协议注册失败（reg.exe 退出码 " + r.exit_code.to_string() + "），可能被杀毒软件拦截")
    }
  }
  let now_reg = sp_query_registered()
  if enable {
    if now_reg {
      (true, "已启用 switchrecomp:// 网页唤起（仅当前用户注册表，免管理员权限）")
    } else {
      (false, "协议注册未完成：注册表项未生效")
    }
  } else {
    if !now_reg {
      (false, "已关闭 switchrecomp:// 网页唤起（已删除当前用户注册表项）")
    } else {
      (true, "关闭网页唤起失败：注册表项仍存在")
    }
  }
}

#cfg(not(platform="windows"))
async fn sp_apply_registration(enable : Bool) -> (Bool, String) {
  let home = match @env.get_env_var("HOME") {
    Some(h) if h != "" => h
    _ => return (false, "未找到 HOME 目录，无法配置协议唤起")
  }
  let path = sp_linux_desktop_path(home)
  if enable {
    let exe_path = sp_exe_path_for_reg()
    let r : Result[Unit, Error] = try {
      @fs.mkdir(dlc_join_path(home, ".local/share/applications"), recursive=true, allow_existing=true)
      @fs.write_text(path, sr_linux_desktop_content(exe_path))
      Ok(())
    } catch {
      e if @async.is_being_cancelled() => raise e
      e => Err(e)
    }
    match r {
      Err(_) => (false, "写入 .desktop 协议文件失败")
      Ok(_) => {
        ignore(try { Some(@process.run("xdg-mime", ["default", "switchrecomp.desktop", "x-scheme-handler/switchrecomp"], no_console_window=true)) } catch { _ => None })
        (true, "已启用 switchrecomp:// 网页唤起（.desktop 桌面入口）")
      }
    }
  } else {
    let rm : Result[Unit, Error] = try {
      @fs.remove(path, recursive=false, allow_missing=true)
      Ok(())
    } catch {
      e if @async.is_being_cancelled() => raise e
      e => Err(e)
    }
    match rm {
      Ok(_) => (false, "已关闭 switchrecomp:// 网页唤起（已移除 .desktop 协议项）")
      Err(_) => (true, "移除 .desktop 协议项失败，请检查文件权限")
    }
  }
}

fn sp_spawn_reg_query(group : @async.TaskGroup) -> Unit {
  group.spawn_bg(
    async fn() -> Unit {
      let reg = try {
        sp_query_registered()
      } catch {
        e if @async.is_being_cancelled() => raise e
        _ => false
      }
      sp_push_inbox(SpRegChecked(reg))
    },
    no_wait=true,
    allow_failure=true,
  )
}

fn sp_toggle_register(m : Model) -> (Model, @cmd.Cmd) {
  if m.proto_busy {
    return (m, @cmd.none)
  }
  match g_tea_task_group.val {
    None => (push_toast(m, "预览模式不修改系统协议注册（请在 --live 窗口中操作）"), @cmd.none)
    Some(group) => {
      let target = !m.proto_registered
      let m2 : Model = { ..m, proto_busy: true }
      let cmd = @cmd.custom_cmd(fn(_sched) {
        group.spawn_bg(
          async fn() -> Unit {
            let out : (Bool, String) = try {
              sp_apply_registration(target)
            } catch {
              e if @async.is_being_cancelled() => raise e
              _ => (target, "协议注册操作出现异常，请稍后重试")
            }
            sp_push_inbox(SpRegDone(out.0, out.1))
          },
          no_wait=true,
          allow_failure=true,
        )
      })
      (m2, cmd)
    }
  }
}

// ---- 单实例回环 TCP 转发与监听（127.0.0.1 only，纯 core/async/socket） ----

async fn sp_do_forward(addr : @socket.Addr, links : Array[String]) -> Bool {
  let conn = @socket.Tcp::connect(addr)
  defer conn.close()
  for raw in links {
    let line = raw.replace_all(old="\r", new="").replace_all(old="\n", new=" ").trim().to_owned()
    if line != "" && line.length() <= 8192 {
      conn.write(@utf8.encode(line + "\n")[:])
    }
  }
  true
}

async fn sp_try_forward(port : Int, links : Array[String]) -> Bool {
  let addr = try {
    @socket.Addr::parse("127.0.0.1:" + port.to_string())
  } catch {
    _ => return false
  }
  try {
    @async.with_timeout(600, () => sp_do_forward(addr, links), error=SpProtoError("connect timeout"))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => false
  }
}

async fn sp_serve_ipc_conn(conn : @socket.Tcp) -> Unit {
  defer conn.close()
  let buf = @buffer.Buffer()
  let mut total = 0
  let mut reading = true
  while reading && total <= SP_IPC_MAX_BYTES {
    let chunk = conn.read()
    match chunk {
      None => reading = false
      Some(b) => {
        if b.length() == 0 {
          reading = false
        } else {
          total += b.length()
          buf.write_bytesview(b[:])
        }
      }
    }
  }
  if total <= SP_IPC_MAX_BYTES {
    let text = @utf8.decode_lossy(buf.to_bytes()[:])
    for part in text.split("\n") {
      let line = part.to_owned().replace_all(old="\r", new="").trim().to_owned()
      if line.length() > 0 && line.length() <= 8192 {
        let (act, _) = sr_parse_deeplink(line, cs_is_known_repo)
        if act is Some(_) {
          sp_push_inbox(SpLinkArrived(line))
        }
      }
    }
  }
}

// 每个连接独立协程处理，单连接读超时 1500ms：避免外部端口扫描/慢连接挂住 accept 循环阻塞后续正常唤起。
const SP_IPC_CONN_READ_TIMEOUT_MS : Int = 1500

async fn sp_ipc_accept_loop(srv : @socket.TcpServer, group : @async.TaskGroup) -> Unit {
  for ;; {
    let conn_opt : @socket.Tcp? = try {
      Some(srv.accept())
    } catch {
      e if @async.is_being_cancelled() => raise e
      _ => None
    }
    match conn_opt {
      None => break
      Some(conn) => {
        // 连接 socket 只由 sp_serve_ipc_conn 自己的 defer conn.close() 关闭（含超时/取消展开路径）；
        // group 取消时子协程先结束，监听 socket srv 再由 group.add_defer 最后关闭。
        group.spawn_bg(
          async fn() -> Unit {
            try {
              ignore(@async.with_timeout(SP_IPC_CONN_READ_TIMEOUT_MS, () => sp_serve_ipc_conn(conn), error=SpProtoError("ipc read timeout")))
            } catch {
              e if @async.is_being_cancelled() => raise e
              _ => ()
            }
          },
          no_wait=true,
          allow_failure=true,
        )
      }
    }
  }
}

async fn sp_try_bind_ipc(port : Int) -> @socket.TcpServer? {
  let bind_addr = try {
    Some(@socket.Addr::parse("127.0.0.1:" + port.to_string()))
  } catch {
    _ => None
  }
  match bind_addr {
    None => None
    Some(a) =>
      try {
        Some(@socket.TcpServer(a, reuse_addr=false))
      } catch {
        _ => None
      }
  }
}

fn sp_become_primary(
  port : Int,
  srv : @socket.TcpServer,
  group : @async.TaskGroup,
  on_primary : (() -> Unit)?,
) -> Unit {
  // IOCP 红线：监听 socket 只在 group.add_defer 关闭（所有子协程退出后统一执行），绝不在其它地方提前 close。
  group.add_defer(() => srv.close())
  group.spawn_bg(
    async fn() -> Unit {
      sp_ipc_accept_loop(srv, group)
    },
    no_wait=true,
    allow_failure=true,
  )
  // 先挂监听与 on_primary 服务，再发 SpIpcStarted（经 sp_push_inbox 立即唤醒 TEA），避免主实例 tick 早于引擎 attach。
  match on_primary {
    Some(f) => f()
    None => ()
  }
  sp_push_inbox(SpIpcStarted(port))
}

// 先 bind 后 connect 的单实例选举：
// 1) 主实例 bind 是同步系统调用立即返回，无需先白等 connect 超时（部分机器回环未监听端口 RST 延迟可达秒级）；
// 2) bind 失败说明端口已被占用，走 connect 转发给已监听主实例（已监听端口握手立即成功），成功后立即关窗自退；
// 3) 端口被第三方占用且两次转发均失败时降级单机模式，仍执行 on_primary 启动本地服务并放行本地 startup 链接。
async fn sp_run_election(port : Int, startup_links : Array[String], host : @ui.WindowHost, group : @async.TaskGroup, on_primary? : () -> Unit) -> Unit {
  let to_send = if startup_links.is_empty() { ["switchrecomp://focus"] } else { startup_links }
  match sp_try_bind_ipc(port) {
    Some(srv) => {
      sp_become_primary(port, srv, group, on_primary)
      return
    }
    None => ()
  }
  if sp_try_forward(port, to_send) {
    host.close()
    return
  }
  @async.sleep(150)
  match sp_try_bind_ipc(port) {
    Some(srv) => {
      sp_become_primary(port, srv, group, on_primary)
      return
    }
    None => ()
  }
  if sp_try_forward(port, to_send) {
    host.close()
  } else {
    match on_primary {
      Some(f) => f()
      None => ()
    }
    sp_push_inbox(SpIpcNote("本机唤起端口被占用，跳过单实例监听"))
  }
}
