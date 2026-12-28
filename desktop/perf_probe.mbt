// Performance probe harness (headless event timings + real-window OS pump).

extern "c" fn perf_client_origin_ffi() -> Int64 = "spike_perf_client_origin"

extern "c" fn perf_sleep_ms_ffi(ms : Int) -> Unit = "spike_perf_sleep_ms"

extern "c" fn extern_send_move(x : Int, y : Int) -> Unit = "spike_perf_move_screen"
extern "c" fn post_move_ffi(cx : Int, cy : Int) -> Unit = "spike_perf_post_move"
extern "c" fn post_wheel_ffi(cx : Int, cy : Int, delta : Int) -> Unit = "spike_perf_post_wheel"
extern "c" fn cursor_save_ffi() -> Unit = "spike_perf_cursor_save"
extern "c" fn cursor_restore_ffi() -> Unit = "spike_perf_cursor_restore"
extern "c" fn move_real_ffi(cx : Int, cy : Int) -> Unit = "spike_perf_move_client_real"
extern "c" fn place_fg_ffi() -> Unit = "spike_perf_place_foreground"
#borrow(out)
extern "c" fn client_dims_ffi(out : FixedArray[Int]) -> Unit = "spike_perf_client_dims"


fn pct(arr : Array[Double], q : Double) -> Double {
  if arr.length() == 0 {
    return 0.0
  }
  let b = arr.copy()
  let n = b.length()
  for i = 1; i < n; i = i + 1 {
    let v = b[i]
    let mut j = i - 1
    while j >= 0 && b[j] > v {
      b[j + 1] = b[j]
      j -= 1
    }
    b[j + 1] = v
  }
  b[(n.to_double() * q).to_int().clamp(min=0, max=n - 1)]
}

fn mean_of(a : Array[Double]) -> Double {
  let mut s = 0.0
  for v in a { s += v }
  if a.length() == 0 { 0.0 } else { s / a.length().to_double() }
}

fn run_live_pass(label : String, model : Model, theme : @style.Theme) -> Unit {
  let app = @ui.elmish(
    model=model,
    update=fn(m, msg, emit) { update(m, msg, emit) },
    subscriptions=app_subscriptions,
    view=fn(m, emit) { root_view(m, emit) },
  )
  match app.mount_window(title="SwitchRecomp - bui @ui live preview", width=1500, height=900, theme=theme) {
    None => blog("PP live mount failed")
    Some(host) => {
      let ls = host.session()
      g_active_session.val = Some(ls)
      let t_boot = perf_now_ms()
      while perf_now_ms() - t_boot < 1000.0 {
        host.pump()
        perf_sleep_ms_ffi(4)
      }
      place_fg_ffi()
      let t_fg = perf_now_ms()
      while perf_now_ms() - t_fg < 200.0 {
        host.pump()
        perf_sleep_ms_ffi(4)
      }
      let cd : FixedArray[Int] = FixedArray::make(2, 100)
      client_dims_ffi(cd)
      let cw = cd[0]
      let ch = cd[1]
      let base_x = (cw.to_double() * 0.32).to_int()
      let base_y = (ch.to_double() * 0.35).to_int()

      cursor_save_ffi()
      blog("PP live[" + label + "] pre nodes=" + ls.node_count().to_string() + " anim=" + ls.has_active_animations().to_string() + " client=" + cw.to_string() + "x" + ch.to_string())

      // 1. Real 1px micro-jitter inside one element (no hover target change)
      move_real_ffi(base_x, base_y)
      let t_set = perf_now_ms()
      while perf_now_ms() - t_set < 120.0 {
        host.pump()
        perf_sleep_ms_ffi(2)
      }
      let noop_costs : Array[Double] = []
      for i = 0; i < 100; i = i + 1 {
        let xx = if i % 2 == 0 { base_x } else { base_x + 1 }
        let t0 = perf_now_ms()
        move_real_ffi(xx, base_y)
        host.pump()
        noop_costs.push(perf_now_ms() - t0)
        perf_sleep_ms_ffi(4)
      }
      blog("PP live[" + label + "] noop_real_move_pump_ms mean=" + fixed1(mean_of(noop_costs)) + " med=" + fixed1(pct(noop_costs, 0.5)) + " p95=" + fixed1(pct(noop_costs, 0.95)))

      // 2. Live wheel latency
      let wts : Array[Double] = []
      for i = 0; i < 24; i = i + 1 {
        let dy = if i % 2 == 0 { -120 } else { 120 }
        let t0 = perf_now_ms()
        post_wheel_ffi(700, 450, dy)
        while perf_now_ms() - t0 < 150.0 {
          let _ = host.pump()
          if perf_now_ms() - t0 > 2.0 { break }
          perf_sleep_ms_ffi(1)
        }
        wts.push(perf_now_ms() - t0)
      }
      blog("PP live[" + label + "] wheel_pump_ms mean=" + fixed1(mean_of(wts)) + " med=" + fixed1(pct(wts, 0.5)) + " p95=" + fixed1(pct(wts, 0.95)))

      // 3. Burst of 160 posted client-coord moves at ~8ms pacing
      let n_ev = 160
      let t_start = perf_now_ms()
      let pump_costs : Array[Double] = []
      for i = 0; i < n_ev; i = i + 1 {
        let row = i % 14
        let yy = 300 + row * 44
        let xx = 430 + (i % 5) * 110
        post_move_ffi(xx, yy)
        let t_next = perf_now_ms() + 8.0
        while perf_now_ms() < t_next {
          let b0 = perf_now_ms()
          let _ = host.pump()
          let bdt = perf_now_ms() - b0
          if bdt > 0.05 { pump_costs.push(bdt) }
          if perf_now_ms() >= t_next { break }
          perf_sleep_ms_ffi(1)
        }
      }
      let t_inject_done = perf_now_ms()
      let mut quiet_start = perf_now_ms()
      let mut slow_pumps = 0
      while perf_now_ms() - quiet_start < 150.0 {
        let b0 = perf_now_ms()
        let _ = host.pump()
        let dt = perf_now_ms() - b0
        if dt > 5.0 {
          quiet_start = perf_now_ms()
          slow_pumps = slow_pumps + 1
        } else {
          perf_sleep_ms_ffi(2)
        }
      }
      let t_all_done = perf_now_ms()
      blog(
        "PP live[" + label + "] burst duration_ms=" + fixed1(t_inject_done - t_start) +
        " drain_tail_ms=" + fixed1(t_all_done - t_inject_done) +
        " slow_pumps_after=" + slow_pumps.to_string() +
        " active_pump_med_ms=" + fixed1(pct(pump_costs, 0.5)) +
        " active_pump_p95_ms=" + fixed1(pct(pump_costs, 0.95)),
      )

      // 4. Input-to-present latency with real OS cursor moves (frames() counter)
      let settle_ms : Array[Double] = []
      let proc_ms : Array[Double] = []
      let mut timeouts = 0
      for i = 0; i < 40; i = i + 1 {
        move_real_ffi((cw.to_double() * 0.5).to_int(), (ch.to_double() * 0.14).to_int())
        let th = perf_now_ms()
        while perf_now_ms() - th < 60.0 {
          let _ = host.pump()
          perf_sleep_ms_ffi(2)
        }
        host.pump()
        let f0 = host.frames()
        let tx = base_x + (i % 5) * 80
        let ty = base_y + (i % 10) * 36
        let t0 = perf_now_ms()
        move_real_ffi(tx, ty)
        let mut changed = false
        while perf_now_ms() - t0 < 200.0 {
          let b0 = perf_now_ms()
          let _ = host.pump()
          let bdt = perf_now_ms() - b0
          if host.frames() > f0 {
            changed = true
            proc_ms.push(bdt)
            break
          }
          perf_sleep_ms_ffi(1)
        }
        if !changed {
          settle_ms.push(200.0)
          timeouts = timeouts + 1
        } else {
          settle_ms.push(perf_now_ms() - t0)
        }
      }
      blog("PP live[" + label + "] hover_present_latency_ms med=" + fixed1(pct(settle_ms, 0.5)) + " p90=" + fixed1(pct(settle_ms, 0.9)) + " mean=" + fixed1(mean_of(settle_ms)) + " timeouts=" + timeouts.to_string() + " proc_pump_med=" + fixed1(pct(proc_ms, 0.5)) + " proc_pump_p95=" + fixed1(pct(proc_ms, 0.95)))

      cursor_restore_ffi()
      host.close()
      host.free()
      g_active_session.val = None
      @kit.text_sync()
    }
  }
}

fn run_perf_probe() -> Unit {
  let m_head : Model = { ..initial_model(), dls: [] }
  let s = mount_bench("discover")
  let _ = m_head
  s.tick(700)
  s.flush()
  s.flush()

  let fl : Array[Double] = []
  for _i = 0; _i < 15; _i = _i + 1 {
    let t0 = perf_now_ms()
    s.flush()
    fl.push(perf_now_ms() - t0)
  }
  blog("PP headless static_flush mean=" + fixed1(mean_of(fl)) + " med=" + fixed1(pct(fl, 0.5)) + " p95=" + fixed1(pct(fl, 0.95)))

  let pts : Array[(Double, Double)] = []
  let mut y = 280.0
  while y < 840.0 {
    pts.push((700.0, y))
    pts.push((450.0, y + 12.0))
    pts.push((1200.0, y + 24.0))
    y = y + 28.0
  }

  let mv : Array[Double] = []
  for p in pts {
    let t0 = perf_now_ms()
    let _ = s.mouse_move(p.0, p.1)
    mv.push(perf_now_ms() - t0)
  }
  blog("PP headless row_mouse_move count=" + mv.length().to_string() +
    " mean=" + fixed1(mean_of(mv)) + " med=" + fixed1(pct(mv, 0.5)) + " p95=" + fixed1(pct(mv, 0.95)))

  // No-op mouse moves: exact same point and tiny jitter within the same target.
  let noop_exact : Array[Double] = []
  let _ = s.mouse_move(700.0, 500.0)
  for _i = 0; _i < 500; _i = _i + 1 {
    let t0 = perf_now_ms()
    let _ = s.mouse_move(700.0, 500.0)
    noop_exact.push(perf_now_ms() - t0)
  }
  blog("PP headless noop_mouse_exact count=500 mean_us=" + fixed1(mean_of(noop_exact) * 1000.0) + " med_us=" + fixed1(pct(noop_exact, 0.5) * 1000.0) + " p95_us=" + fixed1(pct(noop_exact, 0.95) * 1000.0))

  let noop_jit : Array[Double] = []
  for i = 0; i < 500; i = i + 1 {
    let dx = if i % 2 == 0 { 0.15 } else { -0.15 }
    let t0 = perf_now_ms()
    let _ = s.mouse_move(700.0 + dx, 500.0)
    noop_jit.push(perf_now_ms() - t0)
  }
  blog("PP headless noop_mouse_jitter count=500 mean_us=" + fixed1(mean_of(noop_jit) * 1000.0) + " med_us=" + fixed1(pct(noop_jit, 0.5) * 1000.0) + " p95_us=" + fixed1(pct(noop_jit, 0.95) * 1000.0) + " hovered=" + (if s.hovered() is Some(h) { h } else { "none" }))

  let _ = s.click_id("q")
  s.tick(80)
  let kts : Array[Double] = []
  for ch in ["z", "e", "l", "d", "a", "x", "y", "z", "a", "b", "c", "d"] {
    let t0 = perf_now_ms()
    let _ = s.key(ch, ch, 0)
    kts.push(perf_now_ms() - t0)
  }
  blog("PP headless key_type mean=" + fixed1(mean_of(kts)) + " med=" + fixed1(pct(kts, 0.5)) + " p95=" + fixed1(pct(kts, 0.95)))
  let _ = s.key("", "Escape", 0)
  s.tick(50)

  let wh : Array[Double] = []
  for i = 0; i < 15; i = i + 1 {
    let dy = if i % 2 == 0 { 80.0 } else { -40.0 }
    let t0 = perf_now_ms()
    let _ = s.wheel(700.0, 500.0, 0.0, dy)
    wh.push(perf_now_ms() - t0)
  }
  blog("PP headless wheel mean=" + fixed1(mean_of(wh)) + " med=" + fixed1(pct(wh, 0.5)) + " p95=" + fixed1(pct(wh, 0.95)))
  s.free()
  @kit.text_sync()

  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0 }
  run_live_pass("idle", { ..initial_model(), dls: [] }, theme)
  run_live_pass("dl_active", initial_model(), theme)
}
