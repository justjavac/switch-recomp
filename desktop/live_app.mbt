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
  let app = @ui.elmish(
    model=im,
    update=fn(m, msg, emit) { update(m, msg, emit) },
    // 薄包装闭包：BUI 在挂载时（on_start 之前）调用它加载订阅，此时缓存 emit 供后台 inbox 立即唤醒；
    // app_subscriptions 本体保持纯 Model 函数，elmish 仍负责 dispose_state_cell 卸载订阅。
    subscriptions=fn(m, emit) {
      sp_bg_wake_capture_emit(emit)
      app_subscriptions(m, emit)
    },
    view=fn(m, emit) { root_view(m, emit) },
  )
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
      // host 与 host.session() 均为 borrowed：绝不调用 free()。
      // sp_bg_wake 的 emit 已由上面的 subscriptions 闭包在 mount 阶段缓存好。
      g_live_host.val = Some(host)
      g_active_session.val = Some(host.session())
      sp_bg_wake_bind()
    },
    on_start=fn(group : @async.TaskGroup) -> Unit {
      g_tea_task_group.val = Some(group)
      // 只有确认成为主实例（或 --no-ipc 单机）后才 attach 引擎、读配置/库并查询协议注册；
      // 副进程转发成功后直接自关，不碰配置/库文件、不派生 reg.exe，避免自关取消延迟与双实例写竞争。
      let started_primary = Ref(false)
      let start_primary_services = fn() -> Unit {
        if !started_primary.val {
          started_primary.val = true
          dlc_engine_attach(g_app_dl_engine, group)
          g_dl_engine_group_attached.val = true
          g_dl_persist_enabled.val = false
          g_lib_persist_enabled.val = false
          dlb_spawn_config_load(group)
          g_lib_loading_expected.val = true
          lib_spawn_lib_load(group)
          sp_spawn_reg_query(group)
        }
      }
      if has_flag(args, "--no-ipc") {
        start_primary_services()
        return
      }
      match g_live_host.val {
        Some(host) => {
          let port = sp_ipc_port_from(sp_cli_ipc_port_arg(args), @env.get_env_var("SWITCHRECOMP_IPC_PORT").unwrap_or(""), SP_DEFAULT_IPC_PORT)
          let links_for_elec = im.startup_sr_links
          group.spawn_bg(
            async fn() -> Unit {
              try {
                sp_run_election(port, links_for_elec, host, group, on_primary=start_primary_services)
              } catch {
                e if @async.is_being_cancelled() => raise e
                _ => {
                  start_primary_services()
                  sp_push_inbox(SpIpcNote("单实例唤起初始化失败，已改为单机模式"))
                }
              }
            },
            no_wait=true,
            allow_failure=true,
          )
        }
        None => start_primary_services()
      }
    },
    on_close=fn() -> Unit {
      // 在 !host.is_open() 后、子协程取消/join 前执行；先关唤醒门闩再 shutdown 引擎。
      g_dl_engine_group_attached.val = false
      g_dl_persist_enabled.val = false
      g_lib_persist_enabled.val = false
      g_lib_loading_expected.val = false
      g_tea_task_group.val = None
      sp_bg_wake_unbind()
      dlc_engine_shutdown(g_app_dl_engine)
    },
  )
  // run_window 已完成 on_close 与任务组收尾；host 尚未 free，由随后 ExternalEventLoop::terminate 统一释放。
  g_dl_engine_group_attached.val = false
  g_dl_persist_enabled.val = false
  g_lib_persist_enabled.val = false
  g_lib_loading_expected.val = false
  g_active_session.val = None
  g_live_host.val = None
  g_tea_task_group.val = None
  sp_bg_wake_unbind()
}
