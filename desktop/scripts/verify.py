#!/usr/bin/env python3
"""Run SwitchRecomp desktop self-test suites, damage check, and scenario screenshots.

Usage (from desktop/ or any cwd):
  python -B scripts/verify.py [--debug] [--no-build] [--keep-shots DIR] [--no-live-ipc]

Runs the executable from a temporary working directory outside the repo so cover
resolution does not accidentally depend on cwd being desktop/.

Besides the 9 headless self-test suites and 7 scenario PNGs, by default it also runs
a real `--live` single-instance IPC/focus regression check (isolated temp
SWITCHRECOMP_STATE_DIR and random 127.0.0.1 port; never touches registry or real
user config). Pass --no-live-ipc on machines without a desktop session.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proc_utils import configure_stdio, find_moon_exe, run_guarded  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# kind == "text": expect substring in combined output; kind == "regex": match and
# require capture group 1 >= min_pass, with fail=0 enforced by pattern.
SUITES = [
    ("interact", ["--interact"], "text", r"pass=15 fail=0", 0),
    ("interact_native", ["--interact", "--native-input"], "text", r"pass=16 fail=0", 0),
    ("ux_test", ["--ux-test"], "text", r"pass=42 fail=0", 0),
    ("engine_test", ["--engine-test"], "regex", r"ENGINE SELFTEST SUMMARY pass=(\d+) fail=0", 40),
    ("gh_meta_test", ["--gh-meta-test"], "regex", r"GH META SELFTEST SUMMARY pass=(\d+) fail=0", 12),
    ("tea_dl_test", ["--tea-dl-test"], "regex", r"TEA DL SELFTEST SUMMARY pass=(\d+) fail=0", 20),
    ("ze_test", ["--ze-test"], "regex", r"ZE SELFTEST SUMMARY pass=(\d+) fail=0", 90),
    ("lib_test", ["--lib-test"], "regex", r"LIB SELFTEST SUMMARY pass=(\d+) fail=0", 20),
    ("proto_test", ["--proto-test"], "regex", r"PROTO SELFTEST SUMMARY pass=(\d+) fail=0", 100),
]

SCENARIOS = [
    ("discover_default", None),
    ("discover_list", "discover_list"),
    ("discover_search", "discover_search"),
    ("detail_botw", "detail_botw"),
    ("downloads", "downloads"),
    ("settings", "settings"),
    ("modal_install", "modal_install"),
]


def live_ipc_check(exe: str, tmp: str) -> int:
    """Real `--live` window single-instance regression:
    - bind-first IPC listener comes up promptly;
    - minimized primary restores without any synthetic keyboard/mouse nudge after secondary `focus`;
    - a stalled client socket that never sends data does not block subsequent links (concurrent accept);
    - WM_CLOSE exits 0 promptly, no damage missed.
    """
    fails = 0
    state_dir = os.path.join(tmp, "live_ipc_state")
    os.makedirs(state_dir, exist_ok=True)
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    env = dict(os.environ, BUI_CHECK_DAMAGE="1", SWITCHRECOMP_STATE_DIR=state_dir, SWITCHRECOMP_IPC_PORT=str(port))
    log_path = os.path.join(tmp, "live_ipc_primary.log")
    stall = None
    p = None
    hwnd = None

    if os.name == "nt":
        import ctypes
        from ctypes import wintypes

        user32 = ctypes.WinDLL("user32", use_last_error=True)
        wndenum = ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)

        def find_hwnd(pid: int):
            hits = []

            def cb(h, _l):
                wp = wintypes.DWORD(0)
                user32.GetWindowThreadProcessId(h, ctypes.byref(wp))
                if wp.value == pid and user32.GetWindowTextLengthW(h) > 0:
                    hits.append(h)
                return True

            user32.EnumWindows(wndenum(cb), 0)
            return hits[0] if hits else None
    else:
        user32 = None
        find_hwnd = lambda _pid: None

    try:
        t_launch = time.perf_counter()
        with open(log_path, "wb") as lf:
            p = subprocess.Popen(
                [exe, "--live", "--size", "1280x800", "--ipc-port", str(port)],
                cwd=tmp, env=env, stdout=lf, stderr=lf,
            )
            ipc_ready_ms = -1.0
            vis_ms = -1.0
            deadline = time.perf_counter() + 10.0
            while time.perf_counter() < deadline:
                if p.poll() is not None:
                    break
                if hwnd is None and os.name == "nt":
                    h = find_hwnd(p.pid)
                    if h is not None and user32.IsWindowVisible(h):
                        hwnd = h
                        vis_ms = (time.perf_counter() - t_launch) * 1000.0
                elif hwnd is None:
                    hwnd = -1
                    vis_ms = (time.perf_counter() - t_launch) * 1000.0
                if ipc_ready_ms < 0:
                    try:
                        with socket.create_connection(("127.0.0.1", port), timeout=0.05):
                            ipc_ready_ms = (time.perf_counter() - t_launch) * 1000.0
                    except OSError:
                        pass
                if ipc_ready_ms >= 0 and vis_ms >= 0:
                    break
                time.sleep(0.01)
            ok_boot = ipc_ready_ms >= 0 and vis_ms >= 0 and p.poll() is None
            print(f"[live_ipc] boot ok={ok_boot} visible_ms={vis_ms:.0f} ipc_ready_ms={ipc_ready_ms:.0f}", flush=True)
            if not ok_boot:
                fails += 1

            was_iconic = False
            if ok_boot and os.name == "nt":
                user32.ShowWindow(hwnd, 6)  # SW_MINIMIZE
                time.sleep(0.25)
                was_iconic = bool(user32.IsIconic(hwnd))

            # Stall connection: connects and sends nothing while secondary focuses.
            stall_created = False
            try:
                stall = socket.create_connection(("127.0.0.1", port), timeout=2.0)
                stall_created = True
            except OSError:
                stall = None
            time.sleep(0.1)

            t0 = time.perf_counter()
            r1 = subprocess.run(
                [exe, "--live", "--ipc-port", str(port), "switchrecomp://focus"],
                cwd=tmp, env=env, capture_output=True, timeout=25,
            )
            sec1_ms = (time.perf_counter() - t0) * 1000.0
            sec1_log = (r1.stdout or b"").decode("utf-8", "replace") + (r1.stderr or b"").decode("utf-8", "replace")
            unmin_ms = -1.0
            if os.name == "nt" and was_iconic:
                t_un = time.perf_counter()
                while time.perf_counter() - t_un < 3.0:
                    if not user32.IsIconic(hwnd):
                        unmin_ms = (time.perf_counter() - t_un) * 1000.0
                        break
                    time.sleep(0.02)
            elif os.name != "nt":
                unmin_ms = 0.0

            if stall is not None:
                stall.close()
                stall = None

            # Second focus round without stalling to check repeated forwarding stability.
            r2 = subprocess.run(
                [exe, "--live", "--ipc-port", str(port), "switchrecomp://focus"],
                cwd=tmp, env=env, capture_output=True, timeout=25,
            )
            sec2_log = (r2.stdout or b"").decode("utf-8", "replace") + (r2.stderr or b"").decode("utf-8", "replace")

            ok_focus = (
                r1.returncode == 0
                and r2.returncode == 0
                and stall_created
                and unmin_ms >= 0
                and p.poll() is None
                and "damage missed" not in sec1_log
                and "damage missed" not in sec2_log
            )
            print(
                f"[live_ipc] focus forward ok={ok_focus} was_iconic={was_iconic} "
                f"sec1_exit_ms={sec1_ms:.0f} unminimize_after_sec1_ms={unmin_ms:.0f} "
                f"stall_conn_created={stall_created} sec_rcs={[r1.returncode, r2.returncode]}",
                flush=True,
            )
            if not ok_focus:
                fails += 1
                print("secondary1 out/err:", sec1_log[-1500:], flush=True)
                print("secondary2 out/err:", sec2_log[-1500:], flush=True)

            # Close primary with WM_CLOSE and verify prompt clean exit while IPC listener is active.
            tc = time.perf_counter()
            if os.name == "nt":
                user32.PostMessageW(hwnd, 0x0010, 0, 0)
            else:
                p.terminate()
            close_ms = -1.0
            try:
                p.wait(timeout=12.0)
                close_ms = (time.perf_counter() - tc) * 1000.0
            except subprocess.TimeoutExpired:
                pass
            time.sleep(0.2)
            with open(log_path, "rb") as rf:
                plog = rf.read().decode("utf-8", "replace")
            dm = plog.count("damage missed") + sec1_log.count("damage missed") + sec2_log.count("damage missed")
            ok_close = p.poll() == 0 and close_ms >= 0 and close_ms < 8000 and dm == 0
            print(f"[live_ipc] close ok={ok_close} close_ms={close_ms:.0f} rc={p.poll()} damage_missed={dm}", flush=True)
            if not ok_close:
                fails += 1
                print("primary log tail:", plog[-1500:], flush=True)
    except Exception as e:
        print(f"[live_ipc] EXCEPTION: {e}", flush=True)
        fails += 1
    finally:
        if stall is not None:
            try:
                stall.close()
            except OSError:
                pass
        if p is not None and p.poll() is None:
            p.kill()
            try:
                p.wait(timeout=5.0)
            except Exception:
                pass
    return fails


def main() -> int:
    configure_stdio()
    ap = argparse.ArgumentParser()
    ap.add_argument("--debug", action="store_true", help="build/run debug instead of release")
    ap.add_argument("--no-build", action="store_true", help="use existing built executable")
    ap.add_argument("--keep-shots", default="", help="also copy scenario PNGs into this directory")
    ap.add_argument("--no-live-ipc", action="store_true", help="skip real-window single-instance IPC/focus check")
    args = ap.parse_args()

    release = not args.debug
    if not args.no_build:
        cmd = ["moon", "build", ".", "--target", "native"]
        if release:
            cmd.append("--release")
        print("building:", " ".join(cmd), flush=True)
        r = run_guarded(cmd, cwd=ROOT, timeout=1200)
        if r.returncode != 0:
            sys.stdout.write(r.stdout or "")
            sys.stderr.write(r.stderr or "")
            print("build failed", file=sys.stderr)
            return r.returncode

    exe = find_moon_exe("desktop", release=release)
    if not exe:
        print("desktop executable not found under _build/native", file=sys.stderr)
        return 1
    print("using executable:", exe, flush=True)

    tmp = tempfile.mkdtemp(prefix="switchrecomp_desktop_verify_")
    failures = 0
    try:
        env = dict(os.environ, BUI_CHECK_DAMAGE="1")
        for name, extra, kind, expect, min_pass in SUITES:
            r = run_guarded([exe, *extra], cwd=tmp, env=env, timeout=240)
            txt = (r.stdout or "") + (r.stderr or "")
            dm = txt.count("damage missed")
            summaries = [l for l in txt.splitlines() if "SUMMARY" in l]
            if kind == "text":
                ok = r.returncode == 0 and expect in txt and dm == 0
            else:
                m = re.search(expect, txt)
                ok = r.returncode == 0 and dm == 0 and m is not None and int(m.group(1)) >= min_pass
            print(
                f"[{name}] ok={ok} rc={r.returncode} damage_missed={dm} summaries={summaries}",
                flush=True,
            )
            if not ok:
                failures += 1
                sys.stdout.write(txt[-5000:])
                sys.stderr.write((r.stderr or "")[-3000:])

        for name, state in SCENARIOS:
            out_png = os.path.join(tmp, name + ".png")
            cmd = [exe, "--out", out_png]
            if state is not None:
                cmd += ["--state", state]
            r = run_guarded(cmd, cwd=tmp, timeout=180)
            sz = os.path.getsize(out_png) if os.path.isfile(out_png) else 0
            ok = r.returncode == 0 and "ok=true" in (r.stdout or "") and sz > 30000
            print(f"[shot {name}] ok={ok} bytes={sz}", flush=True)
            if not ok:
                failures += 1
                sys.stdout.write(((r.stdout or "") + (r.stderr or ""))[-3000:])
        if args.keep_shots:
            kd = os.path.abspath(args.keep_shots)
            os.makedirs(kd, exist_ok=True)
            for name, _state in SCENARIOS:
                shutil.copyfile(
                    os.path.join(tmp, name + ".png"),
                    os.path.join(kd, name + ".png"),
                )
            print("scenario PNGs copied to:", kd)
        if not args.no_live_ipc:
            failures += live_ipc_check(exe, tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    if failures:
        print(f"VERIFY FAILED ({failures} checks failed)", file=sys.stderr)
        return 1
    print(
        "SWITCHRECOMP DESKTOP VERIFY: ALL PASSED "
        f"({len(SUITES)} self-test suites incl. 73 UI interaction/UX checks, damage-missed=0, {len(SCENARIOS)} scenario PNGs"
        + (", live-ipc=skipped)" if args.no_live_ipc else ", live-ipc-ok)")
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
