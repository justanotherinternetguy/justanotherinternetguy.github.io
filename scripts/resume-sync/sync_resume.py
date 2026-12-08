#!/usr/bin/env python3
"""Publish the resume from ~/resume to internetguy.dev/resume.

Source:  ~/resume/Qianheng_Hendry_Xu_Resume.tex   (RESUME_DIR / RESUME_NAME to change)
         ~/resume/Qianheng_Hendry_Xu_Resume.pdf   (compiled by you; this script never runs LaTeX)
Output:  public/resume.pdf                        -> internetguy.dev/resume.pdf
         public/resume.tex                        -> internetguy.dev/resume.tex
         src/data/resume.json                     ("updated" date on the /resume page)

The page itself is src/pages/resume.astro. The script stops without publishing
when the PDF is older than the .tex (you edited it but did not recompile);
--force publishes anyway.

Usage: sync_resume.py [--no-push] [--force]
"""

import json
import os
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC_DIR = Path(os.environ.get("RESUME_DIR", Path.home() / "resume"))
NAME = os.environ.get("RESUME_NAME", "Qianheng_Hendry_Xu_Resume")
TEX = SRC_DIR / f"{NAME}.tex"
PDF = SRC_DIR / f"{NAME}.pdf"

PDF_OUT = REPO / "public/resume.pdf"
TEX_OUT = REPO / "public/resume.tex"
META_OUT = REPO / "src/data/resume.json"
PATHS = ["public/resume.pdf", "public/resume.tex", "src/data/resume.json"]


def log(msg):
    print(msg, flush=True)


def notify(title, body, urgent=False):
    log(f"{title}: {body}")
    try:
        subprocess.run(
            ["notify-send", "-a", "resume-sync", *(["-u", "critical"] if urgent else []), title, body],
            timeout=5, check=False,
        )
    except Exception:
        pass


def git(*args, check=True):
    return subprocess.run(["git", "-C", str(REPO), *args], check=check, text=True, capture_output=True)


def copy_if_changed(src, dst):
    data = src.read_bytes()
    if dst.is_file() and dst.read_bytes() == data:
        return False
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    return True


def main():
    push = "--no-push" not in sys.argv
    force = "--force" in sys.argv

    for f in (TEX, PDF):
        if not f.is_file():
            notify("Resume sync failed", f"{f} not found", urgent=True)
            return 1
    if not PDF.read_bytes().startswith(b"%PDF"):
        notify("Resume sync failed", f"{PDF} is not a PDF", urgent=True)
        return 1
    if PDF.stat().st_mtime < TEX.stat().st_mtime and not force:
        notify("Resume not published",
               f"{PDF.name} is older than {TEX.name}; recompile it first (or pass --force)", urgent=True)
        return 1

    pdf_changed = copy_if_changed(PDF, PDF_OUT)
    tex_changed = copy_if_changed(TEX, TEX_OUT)
    if pdf_changed or tex_changed or not META_OUT.is_file():
        updated = date.fromtimestamp(max(PDF.stat().st_mtime, TEX.stat().st_mtime)).isoformat()
        META_OUT.write_text(json.dumps({"updated": updated}, indent="\t") + "\n")

    git("add", "-A", "--", *PATHS)
    changed = git("diff", "--cached", "--name-status", "--", *PATHS).stdout.strip()
    if not changed:
        unpushed = git("rev-list", "--count", "origin/main..HEAD", check=False).stdout.strip()
        if push and unpushed not in ("", "0"):
            log(f"no changes, retrying push of {unpushed} commit(s)")
            return push_main()
        log("no changes")
        return 0
    log("changes:\n" + changed)

    if not push:
        log("--no-push given, leaving changes staged")
        return 0

    branch = git("branch", "--show-current").stdout.strip()
    if branch != "main":
        notify("Resume not pushed", f"repo is on '{branch or 'detached HEAD'}', not main; changes are staged", urgent=True)
        return 1

    git("commit", "-q", "-m", "Sync resume", "--", *PATHS)
    return push_main()


def push_main():
    pull = git("pull", "-q", "--rebase", "--autostash", "origin", "main", check=False)
    res = git("push", "-q", "origin", "main", check=False) if pull.returncode == 0 else pull
    if res.returncode != 0:
        notify("Resume push failed", "Committed locally; run the script again to retry.\n" + res.stderr.strip(), urgent=True)
        return 1
    notify("Resume published", "internetguy.dev/resume updates once the GitHub Pages deploy finishes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
