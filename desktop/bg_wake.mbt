// 后台 inbox 入队后的立即唤醒桥（仅 --live 原生窗口模式开启）。
// 通过 bui 0.1.6 的 WindowHost::post_cmd 在主线程把 Msg::DlTick 投递进 TEA 命令运行时：
// - post_cmd 内部执行命令与 job drain、标脏精确损伤、重装定时器并 @kit.wake()，不嵌套 core/async 事件循环；
// - 不再依赖条件式 @sub.every(200, DlTick) 定时器恰好处于挂载状态，后台 push 数组后立刻触发 drain；
// - headless 自测/截图（门闩从未打开）下 sp_post_bg_wake 恒为纯 no-op，保持自测确定性。
// 注意：long-lived 后台协程必须 group.spawn_bg(..., no_wait=true, ...)，否则 core/async 会等它自然结束才关组。

let g_sp_bg_wake_live : Ref[Bool] = Ref(false)

let g_sp_bg_wake_emit : Ref[@cmd.Emit[Msg]?] = Ref(None)

// 在 live_app 的 subscriptions 包装闭包里调用：BUI 在挂载时（on_start 之前）与每次 Model 更新后同步调用。
// app_subscriptions 本体保持纯函数，emit 引用只缓存在这里，供 sp_post_bg_wake 构造唤醒消息。
fn sp_bg_wake_capture_emit(emit : @cmd.Emit[Msg]) -> Unit {
  g_sp_bg_wake_emit.val = Some(emit)
}

fn sp_bg_wake_bind() -> Unit {
  g_sp_bg_wake_live.val = true
}

fn sp_bg_wake_unbind() -> Unit {
  g_sp_bg_wake_live.val = false
  g_sp_bg_wake_emit.val = None
}

fn sp_post_bg_wake() -> Unit {
  if !g_sp_bg_wake_live.val {
    return
  }
  match (g_live_host.val, g_sp_bg_wake_emit.val) {
    (Some(host), Some(emit)) => host.post_cmd(emit(Msg::DlTick))
    _ => ()
  }
}
