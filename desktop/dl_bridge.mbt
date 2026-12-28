// DlcEngine 与 TEA Model 的桥接层（Wave 3）。
// 约定：
// - Model 只存值与状态字段；所有引擎副作用（start/pause/resume/cancel/remove/set_limit）
//   都封装在 @cmd.custom_cmd 同步回调里执行，绝不在 update/view 里直接改引擎；
// - merge_engine_snapshot / dl_pick_startable / dl_has_pending_ticks 等纯函数不读墙钟，
//   now_ms 由调用处传入 @ui.now_ms() 虚拟时钟；
// - simulated == true 的行仅是 --state downloads 截图预览夹具，绝不触碰引擎、不推进假字节、不触发 DlTick。

let g_dl_engine_group_attached : Ref[Bool] = Ref(false)

let g_dl_persist_enabled : Ref[Bool] = Ref(false)

let g_dlb_cfg_inbox : Array[DlbCfgResult] = []

// 配置 inbox 入队唯一入口：push 后立即唤醒 TEA drain。
fn dlb_push_cfg_inbox(res : DlbCfgResult) -> Unit {
  g_dlb_cfg_inbox.push(res)
  sp_post_bg_wake()
}

#derive(Eq)
struct DlbCfgResult {
  found : Bool
  limit_kbps : Int
  dl_dir : String
  tasks : Array[DlTask]
  persist_queue : Bool
}

fn dlb_mb_from_bytes(b : Int64) -> Int {
  if b <= 0L {
    return 0
  }
  let mb = ((b + 524288L) / 1048576L).to_int()
  if mb < 1 {
    1
  } else {
    mb
  }
}

fn dlb_new_task(
  id : String,
  slug : String,
  asset : String,
  ver : String,
  url~ : String = "",
  dir~ : String = "",
  sha256~ : String = "",
  prov~ : String = "",
  size_bytes~ : Int64 = 0L,
  state~ : String = "queued",
  source_repo~ : String = "",
) -> DlTask {
  {
    id,
    slug,
    asset,
    ver,
    size_mb: if size_bytes > 0L { rel_asset_size_mb(size_bytes) } else { 0 },
    done_mb: 0.0,
    speed: 0.0,
    state,
    slot: -1,
    url,
    dir,
    sha256_expected: sha256,
    sha256_actual: "",
    err_code: 0,
    http_status: 0,
    prov,
    start_pending: false,
    want_resume: false,
    resume_tries: 0,
    done_bytes: 0.0,
    total_bytes: size_bytes.to_double(),
    canceling: false,
    simulated: false,
    source_repo,
    post_kind: "",
    post_err: "",
    final_path: "",
  }
}

fn dlb_default_task_dir(dl_dir : String) -> String {
  let d = dl_dir.trim().to_owned()
  if d == "" {
    cs_default_download_dir()
  } else {
    d
  }
}

fn dlb_url_active_in_queue(dls : Array[DlTask], url : String) -> Bool {
  if url == "" {
    return false
  }
  for d in dls {
    if !d.simulated && d.url == url {
      match d.state {
        "queued" | "downloading" | "connecting" | "verifying" | "paused" => return true
        _ => ()
      }
    }
  }
  false
}

fn dl_active_engine_count(dls : Array[DlTask]) -> Int {
  let mut n = 0
  for d in dls {
    if !d.simulated && d.slot >= 0 {
      match d.state {
        "queued" | "connecting" | "downloading" | "verifying" => n += 1
        _ => ()
      }
    }
  }
  n
}

fn dl_pick_startable(m : Model, can_start : Bool, max_conc : Int) -> Model {
  if !can_start {
    return m
  }
  let mut budget = max_conc - dl_active_engine_count(m.dls)
  if budget <= 0 {
    return m
  }
  let mut changed = false
  let out : Array[DlTask] = []
  for d in m.dls {
    if budget > 0 && !d.simulated && d.state == "queued" && d.slot < 0 &&
      !d.start_pending && !d.want_resume && !d.canceling && d.url != "" {
      out.push({ ..d, start_pending: true })
      budget -= 1
      changed = true
    } else {
      out.push(d)
    }
  }
  if changed {
    { ..m, dls: out }
  } else {
    m
  }
}

fn dl_has_pending_ticks(m : Model) -> Bool {
  if m.rel_loading || m.rel_enriching {
    return true
  }
  for d in m.dls {
    if d.simulated {
      continue
    }
    if d.start_pending || d.want_resume || d.canceling {
      return true
    }
    match d.state {
      "queued" | "connecting" | "downloading" | "verifying" => return true
      _ => ()
    }
  }
  false
}

fn dlb_start_pending_cmd(m : Model, emit : @cmd.Emit[Msg]) -> @cmd.Cmd {
  if !g_dl_engine_group_attached.val {
    return @cmd.none
  }
  let jobs : Array[(String, String, String, String, String)] = []
  for d in m.dls {
    if !d.simulated && d.start_pending && d.slot < 0 && d.state == "queued" && d.url != "" {
      jobs.push((d.id, d.url, d.dir, d.asset, d.sha256_expected))
    }
  }
  if jobs.length() == 0 {
    return @cmd.none
  }
  @cmd.custom_cmd(fn(sched) {
    if !g_dl_engine_group_attached.val {
      return
    }
    for j in jobs {
      let slot = dlc_engine_start(g_app_dl_engine, j.1, j.2, j.3, sha256=j.4)
      sched.add(emit(Msg::DlSlotBound(j.0, slot)))
    }
  })
}

fn dlb_remove_slots_cmd(slots : Array[Int]) -> @cmd.Cmd {
  if slots.length() == 0 {
    return @cmd.none
  }
  @cmd.custom_cmd(fn(_sched) {
    for s in slots {
      if s >= 0 {
        dlc_engine_remove(g_app_dl_engine, s)
      }
    }
  })
}

fn dlb_slot_bound(m : Model, id : String, slot : Int) -> (Model, @cmd.Cmd) {
  let mut found : DlTask? = None
  for d in m.dls {
    if d.id == id {
      found = Some(d)
    }
  }
  match found {
    None =>
      // 行在等待 slot 期间被用户 remove：收到迟到 slot 时立即清理引擎孤儿任务。
      if slot >= 0 {
        (m, dlb_remove_slots_cmd([slot]))
      } else {
        (m, @cmd.none)
      }
    Some(d) => {
      let mut cmd : @cmd.Cmd = @cmd.none
      let mut extra_save = false
      let mut row_new = d
      if slot < 0 {
        if d.state == "canceled" || d.canceling {
          row_new = { ..d, slot: -1, start_pending: false, state: "canceled", canceling: false, want_resume: false, speed: 0.0 }
        } else {
          row_new = { ..d, slot: -1, start_pending: false, state: "failed", err_code: 2, speed: 0.0, want_resume: false }
        }
        extra_save = true
      } else if d.state == "canceled" {
        // 用户在该任务 start_pending 期间已取消纯排队行：行保持 canceled，直接 remove 新引擎 slot 防偷跑。
        row_new = { ..d, slot: -1, start_pending: false, canceling: false, want_resume: false, speed: 0.0 }
        cmd = dlb_remove_slots_cmd([slot])
      } else if d.canceling {
        row_new = { ..d, slot, start_pending: false, want_resume: false }
        cmd = @cmd.custom_cmd(fn(_sched) { dlc_engine_cancel(g_app_dl_engine, slot) })
      } else if d.state == "paused" {
        // start_pending 期间用户点了 pause：绑定 slot 并立即对引擎 pause。
        row_new = { ..d, slot, start_pending: false }
        cmd = @cmd.custom_cmd(fn(_sched) { dlc_engine_pause(g_app_dl_engine, slot) })
      } else {
        row_new = { ..d, slot, start_pending: false }
      }
      let ordered : Array[DlTask] = []
      for orig in m.dls {
        if orig.id == id {
          ordered.push(row_new)
        } else {
          ordered.push(orig)
        }
      }
      let m2 : Model = {
        ..m,
        dls: ordered,
        dl_save_seq: if extra_save { m.dl_save_seq + 1 } else { m.dl_save_seq },
      }
      let m_out = if slot < 0 && !(d.state == "canceled" || d.canceling) {
        push_toast(m2, "任务启动失败（引擎未接受任务），可在下载队列点重试")
      } else {
        m2
      }
      (m_out, cmd)
    }
  }
}

fn dlb_resume_attempt_cmd(m : Model, emit : @cmd.Emit[Msg]) -> @cmd.Cmd {
  if !g_dl_engine_group_attached.val {
    return @cmd.none
  }
  let pairs : Array[(String, Int)] = []
  for d in m.dls {
    if !d.simulated && d.want_resume && d.slot >= 0 {
      pairs.push((d.id, d.slot))
    }
  }
  if pairs.length() == 0 {
    return @cmd.none
  }
  @cmd.custom_cmd(fn(sched) {
    if !g_dl_engine_group_attached.val {
      return
    }
    let ok_ids : Array[String] = []
    let snap = dlc_engine_snapshot(g_app_dl_engine)
    for (tid, slot) in pairs {
      let r = dlc_engine_resume(g_app_dl_engine, slot, restart=false)
      if r >= 0 {
        ok_ids.push(tid)
      } else {
        let mut running = false
        for info in snap {
          if info.slot == slot {
            match info.state {
              "queued" | "connecting" | "downloading" | "verifying" => running = true
              _ => ()
            }
          }
        }
        if running {
          ok_ids.push(tid)
        }
      }
    }
    if ok_ids.length() > 0 {
      sched.add(emit(Msg::DlResumeResolved(ok_ids)))
    }
  })
}

fn dlb_advance_resume_tries(m : Model) -> (Model, Bool) {
  let mut timed_out = false
  let mut changed = false
  let out : Array[DlTask] = []
  for d in m.dls {
    if !d.simulated && d.want_resume {
      let nt = d.resume_tries + 1
      if nt >= 60 {
        out.push({ ..d, want_resume: false, resume_tries: 0, state: "paused", speed: 0.0 })
        timed_out = true
      } else {
        out.push({ ..d, resume_tries: nt })
      }
      changed = true
    } else {
      out.push(d)
    }
  }
  let m2 = if changed { { ..m, dls: out } } else { m }
  let m3 = if timed_out {
    { ..m2, dl_save_seq: m2.dl_save_seq + 1 }
  } else {
    m2
  }
  (m3, timed_out)
}

fn dlb_resume_resolved(m : Model, ids : Array[String]) -> Model {
  let mut changed = false
  let out : Array[DlTask] = []
  for d in m.dls {
    if d.want_resume && str_arr_has(ids, d.id) {
      out.push({ ..d, want_resume: false, resume_tries: 0 })
      changed = true
    } else {
      out.push(d)
    }
  }
  if changed {
    { ..m, dls: out }
  } else {
    m
  }
}

fn merge_engine_snapshot(m : Model, snap : Array[DlcTaskInfo], now_ms : Int) -> Model {
  // 空闲无引擎绑定行时直接返回原 Model：保持值相等（Model : Eq memo 不重算视图，last_dl_poll_ms 不跳动）。
  let mut any_bound = false
  for d in m.dls {
    if !d.simulated && d.slot >= 0 {
      any_bound = true
      break
    }
  }
  if !any_bound {
    return m
  }
  let smap : Map[Int, DlcTaskInfo] = Map([])
  for info in snap {
    smap[info.slot] = info
  }
  let dt_ms = if m.last_dl_poll_ms < 0 || now_ms <= m.last_dl_poll_ms {
    200
  } else {
    now_ms - m.last_dl_poll_ms
  }
  let dt_s = dt_ms.to_double() / 1000.0
  let mut new_failed = 0
  let mut save_dirty = false
  let next_dls : Array[DlTask] = []
  for d in m.dls {
    if d.simulated || d.slot < 0 {
      next_dls.push(d)
      continue
    }
    match smap.get(d.slot) {
      None =>
        // 引擎槽位从快照消失（例如外部 shutdown 或被 remove）：保留行当前状态，不伪造进度。
        next_dls.push(d)
      Some(info) => {
        let info_state = info.state
        let terminal = info_state == "done" || info_state == "failed" || info_state == "canceled"
        let mut state = info_state
        let mut canceling = d.canceling
        if d.canceling && info_state != "canceled" && !terminal {
          // 取消中：等引擎删完 .part 报告 canceled 后再切换状态，期间保持本地显示状态。
          state = d.state
          canceling = true
        } else if terminal {
          canceling = false
        }
        let done_bytes = if info.downloaded >= 0.0 { info.downloaded } else { d.done_bytes }
        let mut total_bytes = info.total
        if total_bytes <= 0.0 {
          if state == "done" {
            total_bytes = done_bytes
          } else if d.total_bytes > 0.0 {
            total_bytes = d.total_bytes
          } else {
            total_bytes = 0.0
          }
        }
        let size_mb = if total_bytes > 0.0 { dlb_mb_from_bytes(total_bytes.to_int64()) } else { d.size_mb }
        let done_mb = done_bytes / 1048576.0
        let speed = if state == "downloading" {
          let inst_speed = if done_bytes >= d.done_bytes { (done_bytes - d.done_bytes) / dt_s / 1048576.0 } else { 0.0 }
          if d.state == "downloading" && d.speed > 0.0 {
            0.5 * d.speed + 0.5 * inst_speed
          } else {
            inst_speed
          }
        } else {
          0.0
        }
        let sha_exp = if info.sha256_expected != "" { info.sha256_expected } else { d.sha256_expected }
        let sha_act = if info.sha256_actual != "" { info.sha256_actual } else { d.sha256_actual }
        let was_term = d.state == "done" || d.state == "failed" || d.state == "canceled"
        if terminal && !was_term {
          save_dirty = true
        }
        if state == "failed" && d.state != "failed" {
          new_failed += 1
        }
        // 下载完成不立即写入 installed：先置 post_kind="pending"，由后处理（解压/直存）落库后写 installed 与完成 toast。
        let next_post_kind = if state == "done" && d.post_kind == "" { "pending" } else { d.post_kind }
        next_dls.push({
          ..d,
          state,
          speed,
          done_bytes,
          total_bytes,
          size_mb,
          done_mb,
          err_code: info.err_code,
          http_status: info.http_status,
          sha256_expected: sha_exp,
          sha256_actual: sha_act,
          canceling,
          final_path: if info.final_path != "" { info.final_path } else { d.final_path },
          post_kind: next_post_kind,
          want_resume: if terminal { false } else { d.want_resume },
          resume_tries: if terminal { 0 } else { d.resume_tries },
        })
      }
    }
  }
  let mut m2 : Model = {
    ..m,
    dls: next_dls,
    last_dl_poll_ms: now_ms,
    dl_save_seq: if save_dirty { m.dl_save_seq + 1 } else { m.dl_save_seq },
  }
  if new_failed == 1 {
    m2 = push_toast(m2, "1 个任务下载失败，可在下载队列查看原因并重试")
  } else if new_failed > 1 {
    m2 = push_toast(m2, new_failed.to_string() + " 个任务下载失败，可在下载队列重试")
  }
  m2
}

fn dlb_confirm_download(m : Model, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let slug = m.modal_slug
  match (rel_selected_release(m), rel_selected_asset(m)) {
    (Some(rel), Some(asset)) => {
      let repo = if m.rel_repo != "" { m.rel_repo } else { rel_repo_for_pid(slug, m.modal_pid) }
      let prov = "官方 Release · " + repo + " · " + rel.tag_name
      let (m_enq, cmd) = lib_enqueue_url_result(m, slug, asset.url, asset.name, rel.tag_name, asset.sha256, asset.size, repo, prov, emit)
      ({ ..m_enq, modal: "", modal_slug: "", modal_pid: "", mfocus: 0, route: "downloads", query: "" }, cmd)
    }
    _ => (push_toast(m, "暂无已加载的官方构建资产，请稍候或在窗口模式联网重试"), @cmd.none)
  }
}

fn dlb_op_result(m : Model, id : String, op : String, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let mut target : DlTask? = None
  for d in m.dls {
    if d.id == id {
      target = Some(d)
    }
  }
  match target {
    None => (m, @cmd.none)
    Some(d) => {
      if op == "remove" {
        let out : Array[DlTask] = []
        for r in m.dls {
          if r.id != id {
            out.push(r)
          }
        }
        let slots : Array[Int] = []
        if !d.simulated && d.slot >= 0 {
          slots.push(d.slot)
        }
        return ({ ..m, dls: out, dl_save_seq: m.dl_save_seq + 1 }, dlb_remove_slots_cmd(slots))
      }
      let mut changed = false
      let mut row_new = d
      let mut cmd : @cmd.Cmd = @cmd.none
      if op == "pause" {
        if !d.canceling {
          match d.state {
            "queued" | "connecting" | "downloading" => {
              row_new = { ..d, state: "paused", want_resume: false, resume_tries: 0, speed: 0.0 }
              changed = true
              if !d.simulated && d.slot >= 0 {
                let sl = d.slot
                cmd = @cmd.custom_cmd(fn(_sched) { dlc_engine_pause(g_app_dl_engine, sl) })
              }
            }
            _ => ()
          }
        }
      } else if op == "resume" {
        if d.state == "paused" && !d.canceling {
          if d.slot < 0 || d.simulated {
            row_new = { ..d, state: "queued", want_resume: false, resume_tries: 0 }
            changed = true
          } else {
            row_new = { ..d, state: "queued", want_resume: true, resume_tries: 0 }
            changed = true
          }
        }
      } else if op == "retry" {
        if d.state == "failed" || d.state == "canceled" || d.state == "paused" {
          // retry 复用新任务 start 路径：先 remove 旧引擎槽位清理残留，再重置行由 dl_pick_startable 启动。
          // 注意 engine remove 会删除 .part（且不触碰已完成最终文件），失败行无有效最终文件，重下干净安全。
          row_new = {
            ..d,
            slot: -1,
            state: "queued",
            err_code: 0,
            http_status: 0,
            start_pending: false,
            want_resume: false,
            resume_tries: 0,
            canceling: false,
            speed: 0.0,
            done_bytes: 0.0,
            done_mb: 0.0,
            sha256_actual: "",
          }
          changed = true
          let old_slot = if !d.simulated && d.slot >= 0 { d.slot } else { -1 }
          if old_slot >= 0 {
            cmd = dlb_remove_slots_cmd([old_slot])
          }
        }
      } else if op == "retry_extract" {
        if d.state == "done" && d.post_kind == "failed" && !d.simulated {
          row_new = { ..d, post_kind: "pending", post_err: "" }
          changed = true
        }
      } else if op == "cancel" {
        if d.state != "done" && d.state != "failed" && d.state != "canceled" && !d.canceling {
          if d.slot < 0 && !d.start_pending {
            row_new = { ..d, state: "canceled", canceling: false, want_resume: false, speed: 0.0 }
          } else if d.start_pending && d.slot < 0 {
            row_new = { ..d, state: "canceled", canceling: false, want_resume: false, speed: 0.0 }
          } else {
            row_new = { ..d, canceling: true, want_resume: false, speed: 0.0 }
            if !d.simulated && d.slot >= 0 {
              let sl = d.slot
              cmd = @cmd.custom_cmd(fn(_sched) { dlc_engine_cancel(g_app_dl_engine, sl) })
            }
          }
          changed = true
        }
      }
      if !changed {
        return (m, @cmd.none)
      }
      let out : Array[DlTask] = []
      for r in m.dls {
        if r.id == id {
          out.push(row_new)
        } else {
          out.push(r)
        }
      }
      let mut m2 : Model = { ..m, dls: out, dl_save_seq: m.dl_save_seq + 1 }
      if op == "retry" {
        // 同一批 cmd 里先 remove 旧槽（cmd 在前），再发出 start（start_cmd 排在 remove_cmd 之后执行）。
        let m_start = dl_pick_startable(m2, g_dl_engine_group_attached.val, 2)
        m2 = m_start
        let start_cmd = dlb_start_pending_cmd(m2, emit)
        cmd = @cmd.batch([cmd, start_cmd])
      } else if op == "resume" && (d.slot < 0 || d.simulated) {
        let m_start = dl_pick_startable(m2, g_dl_engine_group_attached.val, 2)
        m2 = m_start
        cmd = dlb_start_pending_cmd(m2, emit)
      } else if op == "resume" && d.slot >= 0 && !d.simulated {
        let m_start = dl_pick_startable(m2, g_dl_engine_group_attached.val, 2)
        m2 = m_start
        cmd = @cmd.batch([cmd, dlb_start_pending_cmd(m2, emit), dlb_resume_attempt_cmd(m2, emit)])
      }
      (m2, cmd)
    }
  }
}

fn dlb_clear_done_result(m : Model) -> (Model, Array[Int]) {
  let out : Array[DlTask] = []
  let slots : Array[Int] = []
  for d in m.dls {
    if d.state == "done" {
      if !d.simulated && d.slot >= 0 {
        slots.push(d.slot)
      }
    } else {
      out.push(d)
    }
  }
  let m2 : Model = { ..m, dls: out, dl_save_seq: m.dl_save_seq + 1 }
  (m2, slots)
}

fn dl_err_text(d : DlTask) -> String {
  if d.canceling || (d.state == "canceled" && d.err_code == 0) {
    if d.canceling {
      "正在取消并清理 .part…"
    } else {
      "已取消（.part 已清理）"
    }
  } else {
    match d.err_code {
      7 => "SHA-256 校验不匹配，文件已清理"
      3 =>
        if d.http_status > 0 {
          "下载失败（HTTP " + d.http_status.to_string() + "）"
        } else {
          "下载失败（HTTP 状态错误）"
        }
      2 => "连接服务器失败，请检查网络后重试"
      1 => "下载地址无效，请重新选择官方资产"
      4 => "写入文件失败，请检查磁盘空间与目录权限"
      5 => "下载数据流中断，请重试"
      8 => "SHA-256 计算失败，请重试"
      _ =>
        if d.state == "canceled" {
          "已取消（.part 已清理）"
        } else if d.err_code == 0 {
          "下载失败，可点击重试"
        } else {
          "下载失败（错误码 " + d.err_code.to_string() + "），可点击重试"
        }
    }
  }
}

fn dlb_done_hash_label(d : DlTask) -> String {
  if d.sha256_expected != "" && d.sha256_actual.to_lower() == d.sha256_expected.to_lower() {
    "SHA-256 校验通过"
  } else if d.sha256_actual != "" {
    "SHA-256 已计算"
  } else {
    ""
  }
}

fn dlb_limit_label(kbps : Int) -> String {
  if kbps <= 0 {
    "不限速"
  } else if kbps % 1024 == 0 {
    (kbps / 1024).to_string() + " MB/s"
  } else {
    fixed1(kbps.to_double() / 1024.0) + " MB/s"
  }
}

fn dlb_tick(m : Model, now_ms : Int, emit : @cmd.Emit[Msg]) -> (Model, @cmd.Cmd) {
  let snap = if g_dl_engine_group_attached.val {
    dlc_engine_snapshot(g_app_dl_engine)
  } else {
    []
  }
  let m1 = merge_engine_snapshot(m, snap, now_ms)
  let (m2, to) = dlb_advance_resume_tries(m1)
  let m2b = if to {
    push_toast(m2, "部分任务恢复超时，已保持暂停")
  } else {
    m2
  }
  let resume_cmd = dlb_resume_attempt_cmd(m2b, emit)
  let (m3, cfg_cmd) = dlb_config_tick(m2b, @cmd.none)
  let m4 = dl_pick_startable(m3, g_dl_engine_group_attached.val, 2)
  let (m5, rel_cmd) = rel_drain_inbox(m4)
  let start_cmd = dlb_start_pending_cmd(m5, emit)
  (m5, @cmd.batch([resume_cmd, cfg_cmd, rel_cmd, start_cmd]))
}

fn dlb_config_tick(m : Model, cmd_in : @cmd.Cmd) -> (Model, @cmd.Cmd) {
  if m.config_loaded || !g_dl_engine_group_attached.val {
    return (m, cmd_in)
  }
  if g_dlb_cfg_inbox.length() > 0 {
    let res = g_dlb_cfg_inbox[0]
    g_dlb_cfg_inbox.clear()
    let m2 = dlb_apply_loaded_config(m, res)
    let lim = m2.limit_kbps
    let cmd = @cmd.custom_cmd(fn(_sched) {
      dlc_engine_set_limit_kbps(g_app_dl_engine, lim)
      g_dl_persist_enabled.val = true
    })
    return (m2, @cmd.batch([cmd_in, cmd]))
  }
  let ticks = m.dl_cfg_ticks + 1
  if ticks >= 150 {
    let cmd = @cmd.custom_cmd(fn(_sched) { g_dl_persist_enabled.val = true })
    return ({ ..m, config_loaded: true, dl_cfg_ticks: ticks }, @cmd.batch([cmd_in, cmd]))
  }
  ({ ..m, dl_cfg_ticks: ticks }, cmd_in)
}

fn dlb_apply_loaded_config(m : Model, res : DlbCfgResult) -> Model {
  if !res.found {
    return { ..m, config_loaded: true, persist_queue: res.persist_queue }
  }
  let lim = if res.limit_kbps < 0 { 0 } else { res.limit_kbps }
  let saved_dir = res.dl_dir.trim().to_owned()
  let ddir = if saved_dir != "" { saved_dir } else { m.dl_dir }
  let mut seq = m.next_dl_seq
  let ds : Array[DlTask] = []
  for d in m.dls {
    ds.push(d)
  }
  for rt in res.tasks {
    if rt.url == "" {
      continue
    }
    let mut dup = false
    for d in ds {
      if d.url == rt.url {
        dup = true
      }
    }
    if !dup {
      ds.push({ ..rt, id: "d-" + seq.to_string(), slot: -1, state: "queued", start_pending: false, want_resume: false, canceling: false, simulated: false })
      seq += 1
    }
  }
  { ..m, limit_kbps: lim, dl_dir: ddir, dls: ds, next_dl_seq: seq, config_loaded: true, persist_queue: res.persist_queue }
}

// ---- JSON 持久化（纯函数 + 指定目录的异步原子文件读写） ------------------------

fn cs_app_data_dir(local_appdata : String?, home : String?, userprofile : String?) -> String {
  match local_appdata {
    Some(v) if v.trim().to_owned() != "" => v.replace_all(old="\\", new="/").trim_end(chars="/").to_owned() + "/SwitchRecomp"
    _ =>
      match userprofile {
        Some(v) if v.trim().to_owned() != "" => v.replace_all(old="\\", new="/").trim_end(chars="/").to_owned() + "/AppData/Local/SwitchRecomp"
        _ =>
          match home {
            Some(v) if v.trim().to_owned() != "" => v.replace_all(old="\\", new="/").trim_end(chars="/").to_owned() + "/.local/share/switchrecomp"
            _ => "./.switchrecomp-state"
          }
      }
  }
}

fn dlb_state_dir() -> String {
  match @env.get_env_var("SWITCHRECOMP_STATE_DIR") {
    Some(v) if v.trim().to_owned() != "" => v.replace_all(old="\\", new="/").trim_end(chars="/").to_owned()
    _ => cs_app_data_dir(@env.get_env_var("LOCALAPPDATA"), @env.get_env_var("HOME"), @env.get_env_var("USERPROFILE"))
  }
}

fn dlb_state_file_path(dir : String) -> String {
  let norm = dir.replace_all(old="\\", new="/").trim_end(chars="/").to_owned()
  norm + "/queue_state.json"
}

fn dlb_json_quote(s : String) -> String {
  let sb = StringBuilder()
  let digits = "0123456789abcdef".to_array()
  sb.write_char('"')
  for ch in s {
    let code = ch.to_int()
    match ch {
      '"' => sb.write_string("\\\"")
      '\\' => sb.write_string("\\\\")
      '\n' => sb.write_string("\\n")
      '\r' => sb.write_string("\\r")
      '\t' => sb.write_string("\\t")
      _ =>
        if code < 32 {
          sb.write_string("\\u00")
          sb.write_char(digits[(code >> 4) & 15])
          sb.write_char(digits[code & 15])
        } else {
          sb.write_char(ch)
        }
    }
  }
  sb.write_char('"')
  sb.to_string()
}

fn dlb_json_key(sb : StringBuilder, k : String) -> Unit {
  sb.write_char('"')
  sb.write_string(k)
  sb.write_string("\":")
}

fn dlb_queue_to_json(limit_kbps : Int, dl_dir : String, dls : Array[DlTask], persist_queue~ : Bool = true) -> String {
  let sb = StringBuilder()
  sb.write_char('{')
  dlb_json_key(sb, "version")
  sb.write_string("1,")
  dlb_json_key(sb, "limit_kbps")
  sb.write_string((if limit_kbps < 0 { 0 } else { limit_kbps }).to_string())
  sb.write_char(',')
  dlb_json_key(sb, "dl_dir")
  sb.write_string(dlb_json_quote(dl_dir))
  sb.write_char(',')
  dlb_json_key(sb, "persist_queue")
  sb.write_string(if persist_queue { "true," } else { "false," })
  dlb_json_key(sb, "tasks")
  sb.write_char('[')
  let mut first = true
  for d in dls {
    if !persist_queue {
      break
    }
    // 只持久化未完成的非 done/非 canceled 任务（取消与已完成不复活），排除预览夹具行。
    if d.simulated || d.state == "done" || d.state == "canceled" || d.url == "" {
      continue
    }
    if !first {
      sb.write_char(',')
    }
    first = false
    sb.write_char('{')
    dlb_json_key(sb, "slug")
    sb.write_string(dlb_json_quote(d.slug))
    sb.write_char(',')
    dlb_json_key(sb, "url")
    sb.write_string(dlb_json_quote(d.url))
    sb.write_char(',')
    dlb_json_key(sb, "filename")
    sb.write_string(dlb_json_quote(d.asset))
    sb.write_char(',')
    dlb_json_key(sb, "dir")
    sb.write_string(dlb_json_quote(d.dir))
    sb.write_char(',')
    dlb_json_key(sb, "ver")
    sb.write_string(dlb_json_quote(d.ver))
    sb.write_char(',')
    dlb_json_key(sb, "size_bytes")
    sb.write_string(d.total_bytes.to_int64().to_string())
    sb.write_char(',')
    dlb_json_key(sb, "sha256_expected")
    sb.write_string(dlb_json_quote(d.sha256_expected))
    sb.write_char(',')
    dlb_json_key(sb, "prov")
    sb.write_string(dlb_json_quote(d.prov))
    sb.write_char('}')
  }
  sb.write_string("]}")
  sb.to_string()
}

fn dlb_json_parse_opt(text : String) -> @json.Json? {
  try {
    Some(@json.parse(text))
  } catch {
    _ => None
  }
}

fn dlb_field_str(m : Map[String, @json.Json], key : String) -> (Bool, String) {
  match m.get(key) {
    None => (true, "")
    Some(@json.String(s)) => (true, s)
    _ => (false, "")
  }
}

fn dlb_parse_saved_queue(text : String) -> (Bool, Int, String, Array[DlTask]) {
  let bad : (Bool, Int, String, Array[DlTask]) = (false, 0, "", [])
  match dlb_json_parse_opt(text) {
    None => bad
    Some(@json.Object(obj)) => {
      let ver_ok = match obj.get("version") {
        Some(@json.Number(v, ..)) => v == 1.0
        _ => false
      }
      if !ver_ok {
        return bad
      }
      let lim = match obj.get("limit_kbps") {
        Some(@json.Number(n, ..)) => {
          if n < 0.0 || n != n {
            0
          } else {
            n.to_int()
          }
        }
        None => 0
        _ => return bad
      }
      let (dir_ok, root_dir) = dlb_field_str(obj, "dl_dir")
      if !dir_ok {
        return bad
      }
      let persist_q = match obj.get("persist_queue") {
        Some(@json.False) => false
        Some(@json.True) | None => true
        _ => return bad
      }
      let arr = match obj.get("tasks") {
        Some(@json.Array(a)) => a
        _ => return bad
      }
      let tasks : Array[DlTask] = []
      for item in arr {
        match item {
          @json.Object(o) => {
            let req_str = fn(k : String) -> String? {
              match o.get(k) {
                Some(@json.String(s)) if s != "" => Some(s)
                _ => None
              }
            }
            let slug = match req_str("slug") {
              Some(s) => s
              None => return bad
            }
            let url = match req_str("url") {
              Some(s) => s
              None => return bad
            }
            let fname = match req_str("filename") {
              Some(s) => s
              None => return bad
            }
            let (ok_d, it_dir) = dlb_field_str(o, "dir")
            let (ok_v, it_ver) = dlb_field_str(o, "ver")
            let (ok_s, it_sha) = dlb_field_str(o, "sha256_expected")
            let (ok_p, it_prov) = dlb_field_str(o, "prov")
            if !ok_d || !ok_v || !ok_s || !ok_p {
              return bad
            }
            let size_bytes : Int64 = match o.get("size_bytes") {
              Some(@json.Number(n, ..)) => {
                if n < 0.0 || n != n {
                  return bad
                }
                n.to_int64()
              }
              None => 0L
              _ => return bad
            }
            let eff_dir = if it_dir != "" { it_dir } else if root_dir != "" { root_dir } else { cs_default_download_dir() }
            let t0 = dlb_new_task(
              "d-saved-" + tasks.length().to_string(),
              slug,
              fname,
              it_ver,
              url=url,
              dir=eff_dir,
              sha256=it_sha,
              prov=it_prov,
              size_bytes=size_bytes,
              state="queued",
            )
            tasks.push(t0)
          }
          _ => return bad
        }
      }
      (true, lim, root_dir, if persist_q { tasks } else { [] })
    }
    Some(_) => bad
  }
}

fn dlb_saved_persist_queue_flag(text : String) -> Bool {
  match dlb_json_parse_opt(text) {
    Some(@json.Object(obj)) =>
      match obj.get("persist_queue") {
        Some(@json.False) => false
        _ => true
      }
    _ => true
  }
}

async fn dlb_save_queue_to_dir(dir : String, text : String, seq : Int) -> Unit {
  @fs.mkdir(dir, recursive=true, allow_existing=true)
  let target = dlb_state_file_path(dir)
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

async fn dlb_read_saved_queue_file(path : String) -> DlbCfgResult {
  let txt : String? = try {
    Some(@fs.read_text(path))
  } catch {
    e if @async.is_being_cancelled() => raise e
    _ => None
  }
  match txt {
    Some(t) => {
      let (ok, lim, ddir, tasks) = dlb_parse_saved_queue(t)
      let pq = dlb_saved_persist_queue_flag(t)
      if ok {
        { found: true, limit_kbps: lim, dl_dir: ddir, tasks, persist_queue: pq }
      } else {
        { found: false, limit_kbps: 0, dl_dir: "", tasks: [], persist_queue: true }
      }
    }
    None => { found: false, limit_kbps: 0, dl_dir: "", tasks: [], persist_queue: true }
  }
}

fn dlb_save_cmd(m : Model) -> @cmd.Cmd {
  if !g_dl_persist_enabled.val {
    return @cmd.none
  }
  match g_tea_task_group.val {
    None => @cmd.none
    Some(group) => {
      let dir = dlb_state_dir()
      let text = dlb_queue_to_json(m.limit_kbps, m.dl_dir, m.dls, persist_queue=m.persist_queue)
      let seq = m.dl_save_seq
      @cmd.custom_cmd(fn(_sched) {
        group.spawn_bg(
          async fn() -> Unit {
            try {
              dlb_save_queue_to_dir(dir, text, seq)
            } catch {
              e if @async.is_being_cancelled() => raise e
              _ => ()
            }
          },
          no_wait=true,
          allow_failure=true,
        )
      })
    }
  }
}

fn dlb_wrap_save(m_old : Model, m_new : Model, cmd : @cmd.Cmd) -> (Model, @cmd.Cmd) {
  if m_new.dl_save_seq != m_old.dl_save_seq {
    (m_new, @cmd.batch([cmd, dlb_save_cmd(m_new)]))
  } else {
    (m_new, cmd)
  }
}

fn dlb_spawn_config_load(group : @async.TaskGroup) -> Unit {
  let dir = dlb_state_dir()
  let path = dlb_state_file_path(dir)
  group.spawn_bg(
    async fn() -> Unit {
      let res = try {
        dlb_read_saved_queue_file(path)
      } catch {
        e if @async.is_being_cancelled() => raise e
        _ => {
          let empty_cfg : DlbCfgResult = { found: false, limit_kbps: 0, dl_dir: "", tasks: [], persist_queue: true }
          empty_cfg
        }
      }
      dlb_push_cfg_inbox(res)
    },
    no_wait=true,
    allow_failure=true,
  )
}

fn dlb_synth_info(
  slot : Int,
  state : String,
  downloaded : Double,
  total : Double,
  sha256_expected~ : String = "",
  sha256_actual~ : String = "",
  err_code~ : Int = 0,
  http_status~ : Int = 200,
  dir~ : String = "",
  filename~ : String = "",
  url~ : String = "",
) -> DlcTaskInfo {
  let eff_dir = if dir != "" { dir } else { cs_default_download_dir() }
  {
    slot,
    state,
    url,
    dir: eff_dir,
    filename,
    http_status,
    err_code,
    err_detail: 0,
    downloaded,
    total,
    sha256_expected,
    sha256_actual,
    final_path: eff_dir + "/" + filename,
  }
}

fn dlb_preview_tasks() -> Array[DlTask] {
  let sha_a = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
  let sha_b = "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210"
  let mk = fn(id : String, slug : String, asset : String, ver : String, size : Int64, done : Int64, sp : Double, st : String, sha_e : String, sha_a_v : String, prov : String) -> DlTask {
    let base = dlb_new_task(id, slug, asset, ver, size_bytes=size, sha256=sha_e, prov=prov, state=st)
    { ..base, done_bytes: done.to_double(), done_mb: done.to_double() / 1048576.0, speed: sp, sha256_actual: sha_a_v, simulated: true, slot: -2, dir: cs_default_download_dir() }
  }
  [
    mk("d-prev-1", "breath-of-the-wild", "BotW-Recomp-v2.7.0-win64.zip", "v2.7.0", 640L * 1048576L, 268L * 1048576L, 12.5, "downloading", sha_a, "", "界面预览示例 · HarbourMasters/BotwRecomp"),
    mk("d-prev-2", "ocarina-of-time", "ShipOfHarkinian-v1.3.0-win64.zip", "v1.3.0", 180L * 1048576L, 54L * 1048576L, 0.0, "paused", sha_a, "", "界面预览示例 · HarbourMasters/Shipwright"),
    { ..mk("d-prev-3", "super-mario-odyssey", "OdysseyRecomp-v3.1.2-win64.zip", "v3.1.2", 308L * 1048576L, 308L * 1048576L, 0.0, "done", sha_a, sha_a, "界面预览示例 · 官方 Release 已核对"), post_kind: "done" },
    { ..mk("d-prev-4", "mario-kart-64", "MK64-Recomp-v0.9.8-win64.zip", "v0.9.8", 96L * 1048576L, 96L * 1048576L, 0.0, "failed", sha_a, sha_b, "界面预览示例 · SHA-256 不匹配演示"), err_code: 7, http_status: 200 },
    mk("d-prev-5", "tears-of-the-kingdom", "TotK-Recomp-v0.4.0-linux.tar.gz", "v0.4.0", 512L * 1048576L, 0L, 0.0, "queued", "", "", "界面预览示例 · 排队中演示"),
  ]
}
