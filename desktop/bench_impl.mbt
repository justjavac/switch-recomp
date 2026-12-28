extern "c" fn perf_now_ms() -> Double = "spike_perf_now_ms"

extern "c" fn perf_flush_out() -> Unit = "spike_flush_out"

fn blog(s : String) -> Unit {
  println(s)
  perf_flush_out()
}

fn bench_model(state : String) -> Model {
  let mut im = initial_model()
  match state {
    "discover_list" => im = { ..im, view: "list" }
    "discover_search" => im = { ..im, query: "塞尔达" }
    "detail_botw" => im = { ..im, route: "detail", detail: "breath-of-the-wild", from: "discover" }
    "library" => im = { ..im, route: "library", from: "library" }
    "downloads" => im = { ..im, route: "downloads" }
    "settings" => im = { ..im, route: "settings" }
    "modal_install" => {
      let pid = match pick_rec("ocarina-of-time") {
        Some(p) => p.id
        None => ""
      }
      im = { ..im, modal: "install", modal_slug: "ocarina-of-time", modal_pid: pid }
    }
    _ => ()
  }
  im
}

fn mount_bench(state : String) -> @ui.Session {
  let app = @ui.elmish(model=bench_model(state), update=fn(m, msg, emit) { update(m, msg, emit) }, view=fn(m, emit) { root_view(m, emit) })
  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 16.0, line_height: 1.5 }
  app.mount_headless(width=1440, height=900, theme=theme)
}

fn run_bench() -> Unit {
  let args = @env.args()
  let only = arg_val(args, "--only")

  if only == "" || only == "covers" {
    for pass = 0; pass < 2; pass = pass + 1 {
      let t0 = perf_now_ms()
      let mut ok_n = 0
      let mut total_px : Int64 = 0L
      for g in all_games {
        match open_cover(g.cover) {
          Some(ib) => {
            let (w, h) = ib.size()
            total_px += w.to_int64() * h.to_int64()
            let _ = ib.free()
            ok_n += 1
          }
          None => ()
        }
      }
      let t1 = perf_now_ms()
      blog("BENCH cover_decode pass=" + pass.to_string() + " ok=" + ok_n.to_string() + "/54 ms=" + fixed1(t1 - t0) + " rgba_mb=" + fixed1(total_px.to_double() * 4.0 / 1048576.0))
    }
  }

  let states = ["discover", "discover_list", "discover_search", "library", "detail_botw", "downloads", "settings", "modal_install"]
  for st in states {
    if only != "" && only != "all" && only != st { continue }
    let mt0 = perf_now_ms()
    let s = mount_bench(st)
    let mt1 = perf_now_ms()
    s.tick(700)
    s.flush()
    s.flush()
    let n = 10
    let t0 = perf_now_ms()
    for i = 0; i < n; i = i + 1 { s.flush() }
    let t1 = perf_now_ms()
    let avg_flush = (t1 - t0) / n.to_double()
    blog("BENCH scene=" + st + " nodes=" + s.node_count().to_string() + " mount_ms=" + fixed1(mt1 - mt0) + " flush_avg_ms=" + fixed1(avg_flush))

    let ht0 = perf_now_ms()
    for i = 0; i < 5; i = i + 1 {
      let hx = 300.0 + (i % 5).to_double() * 232.0
      let _ = s.mouse_move(hx, 885.0)
    }
    let ht1 = perf_now_ms()
    blog("BENCH hover scene=" + st + " avg_ms=" + fixed1((ht1 - ht0) / 5.0))

    let st0 = perf_now_ms()
    for i = 0; i < 5; i = i + 1 {
      let _ = s.wheel(700.0, 500.0, 0.0, 40.0)
    }
    let st1 = perf_now_ms()
    blog("BENCH wheel scene=" + st + " avg_ms=" + fixed1((st1 - st0) / 5.0))
    s.free()
  }

  if only == "" || only == "all" || only == "covers" {
    let ct0 = perf_now_ms()
    for _k = 0; _k < 10; _k = _k + 1 {
      for g in all_games {
        let _ = cover_of(g.cover)
      }
    }
    let ct1 = perf_now_ms()
    blog("BENCH cached_lookup_54_ms=" + (((ct1 - ct0) / 10.0).to_string()))
  }
  @kit.text_sync()
}

fn run_live_window(live_ms : Int) -> Unit {
  let app = @ui.elmish(model=bench_model("discover"), update=fn(m, msg, emit) { update(m, msg, emit) }, view=fn(m, emit) { root_view(m, emit) })
  let theme : @style.Theme = { ..@style.Theme::dark(), font_family: g_font.val, font_size: 14.0, line_height: 1.5 }
  let t0 = perf_now_ms()
  match app.mount_window(title="SwitchRecomp - bui spike (auto close in 2.5s)", width=1440, height=900, theme=theme) {
    None => {
      blog("LIVE_WINDOW FAILED mount_window returned None")
    }
    Some(host) => {
      let mt = perf_now_ms() - t0
      let mut pumps = 0
      while perf_now_ms() - t0 < (live_ms + 1500).to_double() {
        host.pump()
        host.request_repaint()
        pumps += 1
        let s0 = perf_now_ms()
        while perf_now_ms() - s0 < 10.0 { () }
      }
      let opened = host.is_open()
      blog("LIVE_WINDOW mount_ms=" + fixed1(mt) + " pumps=" + pumps.to_string() + " is_open_before_close=" + opened.to_string())
      host.close()
      host.free()
      @kit.text_sync()
    }
  }
}
