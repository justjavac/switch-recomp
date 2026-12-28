#!/usr/bin/env python3
"""Run SwitchRecomp desktop self-test suites, damage check, and scenario screenshots.

Usage (from desktop/ or any cwd):
  python -B scripts/verify.py [--debug] [--no-build] [--keep-shots DIR]

Runs the executable from a temporary working directory outside the repo so cover
resolution does not accidentally depend on cwd being desktop/.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import sys
import tempfile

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


def main() -> int:
    configure_stdio()
    ap = argparse.ArgumentParser()
    ap.add_argument("--debug", action="store_true", help="build/run debug instead of release")
    ap.add_argument("--no-build", action="store_true", help="use existing built executable")
    ap.add_argument("--keep-shots", default="", help="also copy scenario PNGs into this directory")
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
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    if failures:
        print(f"VERIFY FAILED ({failures} checks failed)", file=sys.stderr)
        return 1
    print(
        "SWITCHRECOMP DESKTOP VERIFY: ALL PASSED "
        f"({len(SUITES)} self-test suites incl. 73 UI interaction/UX checks, damage-missed=0, {len(SCENARIOS)} scenario PNGs)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
