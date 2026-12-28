#!/usr/bin/env python3
"""Fetch BUI from mooncakes, build its C static libraries, and sync relative link flags.

Safe to run repeatedly from any working directory:
  python -B scripts/setup.py
"""

from __future__ import annotations

import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proc_utils import configure_stdio, run_guarded  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_utf8(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def write_utf8_if_changed(path: str, text: str) -> bool:
    if os.path.isfile(path) and read_utf8(path) == text:
        return False
    tmp = path + ".tmp_setup"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    os.replace(tmp, path)
    return True


def main() -> int:
    configure_stdio()
    moon_mod_path = os.path.join(ROOT, "moon.mod")
    moon_mod = read_utf8(moon_mod_path)
    m = re.search(r'"justjavac/bui@([0-9]+\.[0-9]+\.[0-9]+)"', moon_mod)
    if not m:
        raise SystemExit('moon.mod must pin "justjavac/bui@X.Y.Z" for reproducible setup')
    pinned = m.group(1)
    print(f"[1/4] moon update (bui pinned {pinned}) ...", flush=True)
    r = run_guarded(["moon", "update"], cwd=ROOT, timeout=300)
    if r.returncode != 0:
        sys.stdout.write(r.stdout or "")
        sys.stderr.write(r.stderr or "")
        return r.returncode

    print("[2/4] moon check --target native (downloads mooncakes sources) ...", flush=True)
    r = run_guarded(["moon", "check", "--target", "native"], cwd=ROOT, timeout=1200)
    if r.returncode != 0:
        sys.stdout.write(r.stdout or "")
        sys.stderr.write(r.stderr or "")
        print("moon check failed; fix compile errors before building C libraries", file=sys.stderr)
        return r.returncode

    bui_pkg = os.path.join(ROOT, ".mooncakes", "justjavac", "bui")
    pkg_mod = os.path.join(bui_pkg, "moon.mod")
    if not os.path.isfile(pkg_mod) or f'version = "{pinned}"' not in read_utf8(pkg_mod):
        raise SystemExit(f"downloaded bui package not found or wrong version under {bui_pkg}")

    print("[3/4] building BUI C static libraries (bui_kit bui_api bui_gpu bui_core) ...", flush=True)
    build_kit = os.path.join(bui_pkg, "scripts", "build_kit.py")
    r = run_guarded(
        [
            sys.executable,
            "-B",
            build_kit,
            "--profile",
            "default",
            "--target",
            "bui_kit",
            "bui_api",
            "bui_gpu",
            "bui_core",
        ],
        cwd=ROOT,
        timeout=3600,
    )
    if r.returncode != 0:
        sys.stdout.write(r.stdout or "")
        sys.stderr.write(r.stderr or "")
        return r.returncode

    print("[4/4] syncing machine-independent relative cc-link-flags ...", flush=True)
    gen_link = os.path.join(bui_pkg, "scripts", "gen_link_config.py")
    r = run_guarded([sys.executable, "-B", gen_link, "--print-flags"], cwd=ROOT, timeout=60)
    if r.returncode != 0:
        sys.stdout.write(r.stdout or "")
        sys.stderr.write(r.stderr or "")
        return r.returncode
    flags = (r.stdout or "").strip().splitlines()[-1].strip()
    bui_prefix = bui_pkg.replace("\\", "/").rstrip("/") + "/"
    flags_rel = flags.replace("\\", "/").replace(bui_prefix, ".mooncakes/justjavac/bui/")
    for lib in ("bui_kit", "bui_api", "bui_gpu", "bui_core"):
        if lib not in flags_rel:
            raise SystemExit(f"expected library {lib} missing from link flags: {flags_rel}")
    for tok in flags_rel.split():
        if bui_pkg.replace("\\", "/").lower() in tok.lower() or re.match(r"^[A-Za-z]:/", tok):
            raise SystemExit(f"non-portable absolute path left in link flags token: {tok}")

    pkg_path = os.path.join(ROOT, "moon.pkg")
    pkg_text = read_utf8(pkg_path)
    block = (
        "// BEGIN gen-link-config\n"
        "options(\n"
        '  "allow-experimental-packages": [ "moonbitlang/core/archive/zip" ],\n'
        '  "native-stub": [ "perf_stub.c" ],\n'
        '  link: {\n'
        '    "native": {\n'
        f'      "cc-link-flags": "{flags_rel}",\n'
        "    },\n"
        "  },\n"
        ")\n"
        "// END gen-link-config"
    )
    new_pkg, n = re.subn(
        r"// BEGIN gen-link-config.*?// END gen-link-config",
        lambda _m: block,
        pkg_text,
        count=1,
        flags=re.S,
    )
    if n != 1:
        raise SystemExit("gen-link-config markers not found in moon.pkg")
    changed = write_utf8_if_changed(pkg_path, new_pkg)
    print(f"setup complete (moon.pkg {'updated' if changed else 'already up to date'}).")
    print("Next:")
    print("  moon run . --target native --release -- --live")
    print("  python -B scripts/verify.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
