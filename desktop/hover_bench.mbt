fn hb_median(a : Array[Double]) -> Double {
  let b = a.copy()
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
  b[n / 2]
}

fn hb_emit(scene : String, metric : String, vals : Array[Double]) -> Unit {
  if vals.length() == 0 {
    blog("HB|" + scene + "|" + metric + "|-")
  } else {
    blog("HB|" + scene + "|" + metric + "|" + hb_median(vals).to_string())
  }
}

fn run_hover_bench() -> Unit {
  for st in ["discover", "discover_search", "detail_botw", "settings", "downloads"] {
    let bm = bench_model(st)
    let s = mount_bench(st)
    s.tick(700)
    s.flush()

    let fl : Array[Double] = []
    for _i = 0; _i < 12; _i = _i + 1 {
      let t0 = perf_now_ms()
      s.flush()
      let t1 = perf_now_ms()
      fl.push(t1 - t0)
    }
    hb_emit(st, "static_flush", fl)

    // 按场景选择当前真实渲染的交互目标：发现页默认列表视图为 lrow-<slug>，其它页取稳定存在的按钮/输入框 id。
    // 找不到目标立即非零退出，绝不静默跳过卡片 hover 指标。
    let card_id = match st {
      "discover" | "discover_search" => {
        let list = filter_discover(bm)
        if list.length() > 0 { "lrow-" + list[0].slug } else { "" }
      }
      "detail_botw" => "d-main-act"
      "settings" => "btn-toggle-proto"
      _ => "side-nav-discover"
    }
    match s.bounds(card_id) {
      Some((x, y, w, h)) => {
        let cx = x + w * 0.5
        let cy = y + h * 0.5
        let mv : Array[Double] = []
        let ticks : Array[Double] = []
        for _round = 0; _round < 3; _round = _round + 1 {
          let _ = s.mouse_move(5.0, 5.0)
          s.tick(400)
          let m0 = perf_now_ms()
          let _ = s.mouse_move(cx, cy)
          let m1 = perf_now_ms()
          mv.push(m1 - m0)
          for _t = 0; _t < 8; _t = _t + 1 {
            let t0 = perf_now_ms()
            s.tick(16)
            let t1 = perf_now_ms()
            if s.has_active_animations() {
              ticks.push(t1 - t0)
            }
          }
        }
        hb_emit(st, "card_mouse_move", mv)
        hb_emit(st, "active_trans_tick", ticks)
      }
      None => {
        blog("HB|" + st + "|ERROR|target_not_found|" + card_id)
        @env.exit(1)
      }
    }

    let wh : Array[Double] = []
    for i = 0; i < 9; i = i + 1 {
      let t0 = perf_now_ms()
      let dy = if i % 2 == 0 { 120.0 } else { -120.0 }
      let _ = s.wheel(700.0, 500.0, 0.0, dy)
      let t1 = perf_now_ms()
      wh.push(t1 - t0)
    }
    hb_emit(st, "wheel", wh)
    s.free()
  }
  @kit.text_sync()
}
