let g_app_dl_engine : DlcEngine = dlc_engine_new()

let g_live_host : Ref[@ui.WindowHost?] = Ref(None)

async fn run_live_app() -> Unit {
  let args = @env.args()
  g_native_input.val = !has_flag(args, "--fake-input")
  if arg_val(args, "--font") != "" {
    g_font.val = arg_val(args, "--font")
  }
  let im0 = initial_model()
  let im : Model = {
    ..im0,
    startup_sr_links: sr_collect_cli_deeplinks(args),
    startup_sr_ready: has_flag(args, "--no-ipc"),
  }
  let app = @ui.elmish(model=im, update=fn(m, msg, emit) { update(m, msg, emit) }, subscriptions=app_subscriptions, view=fn(m, emit) { root_view(m, emit) })
  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0, line_height: 1.5 }
  let (w, h) = @ui.size_arg(1440, 900)
  // run_window 在首次挂起前同步安装 WindowEventLoop（set_external_event_loop + wake_init），
  // 统一托管 mount_window、is_open 轮询与 ExternalEventLoop::terminate 的 host.free()。
  @async_window.run_window(
    app,
    title="SwitchRecomp",
    width=w,
    height=h,
    theme=theme,
    on_mounted=fn(host : @ui.WindowHost) -> Unit {
      // host 与 host.session() 均为 borrowed：绝不调用 free()，对 session 的焦点/滚动调用在 host 存活期内有效。
      g_live_host.val = Some(host)
      g_active_session.val = Some(host.session())
    },
    on_start=fn(group : @async.TaskGroup) -> Unit {
      // on_mounted 已先于 on_start 同步执行，此处可直接使用已保存的 g_live_host。
      match g_live_host.val {
        Some(host) => {
          g_tea_task_group.val = Some(group)
          dlc_engine_attach(g_app_dl_engine, group)
          g_dl_engine_group_attached.val = true
          // 持久化写盘须等首次配置读取/合并完成后才开启，避免用默认空状态覆盖旧配置。
          g_dl_persist_enabled.val = false
          g_lib_persist_enabled.val = false
          dlb_spawn_config_load(group)
          g_lib_loading_expected.val = true
          lib_spawn_lib_load(group)
          sp_spawn_reg_query(group)
          if !has_flag(args, "--no-ipc") {
            let port = sp_ipc_port_from(sp_cli_ipc_port_arg(args), @env.get_env_var("SWITCHRECOMP_IPC_PORT").unwrap_or(""), SP_DEFAULT_IPC_PORT)
            let links_for_elec = im.startup_sr_links
            group.spawn_bg(
              async fn() -> Unit {
                try {
                  sp_run_election(port, links_for_elec, host, group)
                } catch {
                  e if @async.is_being_cancelled() => raise e
                  _ => g_sp_inbox.push(SpIpcNote("单实例唤起初始化失败，已改为单机模式"))
                }
              },
              no_wait=true,
              allow_failure=true,
            )
          }
        }
        None => ()
      }
    },
    on_close=fn() -> Unit {
      // 在 !host.is_open() 后、子协程取消/join 前执行（与原 group 内 while 退出后的收尾位置一致）。
      g_dl_engine_group_attached.val = false
      g_dl_persist_enabled.val = false
      g_lib_persist_enabled.val = false
      g_lib_loading_expected.val = false
      g_tea_task_group.val = None
      dlc_engine_shutdown(g_app_dl_engine)
    },
  )
  // run_window 已完成 on_close 与任务组取消/join；host 尚未 free，由随后 ExternalEventLoop::terminate 统一释放。
  g_dl_engine_group_attached.val = false
  g_dl_persist_enabled.val = false
  g_lib_persist_enabled.val = false
  g_lib_loading_expected.val = false
  g_active_session.val = None
  g_live_host.val = None
  g_tea_task_group.val = None
}
