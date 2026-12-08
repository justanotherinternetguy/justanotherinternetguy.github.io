#!/usr/bin/env python3
"""Publish the resume PDF to internetguy.dev/resume.

Copies ~/resume/Qianheng_Hendry_Xu_Resume.pdf to public/resume.pdf, commits it
and pushes main. internetguy.dev/resume redirects to /resume.pdf (see
`redirects` in astro.config.mjs). Compile the PDF yourself first; this script
never runs LaTeX. RESUME_PDF overrides the source path.

resume-sync.path runs this whenever the PDF changes; install it with
  ln -s $PWD/scripts/resume-sync/resume-sync.{path,service} ~/.config/systemd/user/
  systemctl --user daemon-reload && systemctl --user enable --now resume-sync.path

Usage: sync_resume.py [--no-push]
"""

import os
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PDF = Path(os.environ.get("RESUME_PDF", Path.home() / "resume/Qianheng_Hendry_Xu_Resume.pdf"))
OUT = "public/resume.pdf"


def notify(title, body, urgent=False):
    print(f"{title}: {body}", flush=True)
    try:
        subprocess.run(["notify-send", "-a", "resume-sync", *(["-u", "critical"] if urgent else []), title, body],
                       timeout=5, check=False)
    except Exception:
        pass


def git(*args, check=True):
    return subprocess.run(["git", "-C", str(REPO), *args], check=check, text=True, capture_output=True)


def push():
    pull = git("pull", "-q", "--rebase", "--autostash", "origin", "main", check=False)
    res = git("push", "-q", "origin", "main", check=False) if pull.returncode == 0 else pull
    if res.returncode != 0:
        notify("Resume push failed", "Committed locally; retried on the next sync.\n" + res.stderr.strip(), urgent=True)
        return 1
    notify("Resume published", "internetguy.dev/resume updates once the GitHub Pages deploy finishes")
    return 0


def main():
    no_push = "--no-push" in sys.argv
    data = PDF.read_bytes() if PDF.is_file() else b""
    if not data.startswith(b"%PDF"):
        notify("Resume not published", f"{PDF} is missing or not a PDF", urgent=True)
        return 1

    out = REPO / OUT
    if not out.is_file() or out.read_bytes() != data:
        out.write_bytes(data)
    git("add", "--", OUT)
    if not git("diff", "--cached", "--name-only", "--", OUT).stdout.strip():
        unpushed = git("rev-list", "--count", "origin/main..HEAD", check=False).stdout.strip()
        if not no_push and unpushed not in ("", "0"):
            return push()  # an earlier push failed
        print("resume unchanged")
        return 0
    if no_push:
        print("resume staged (--no-push)")
        return 0
    if git("branch", "--show-current").stdout.strip() != "main":
        notify("Resume not published", "the site repo is not on main; the PDF is staged", urgent=True)
        return 1

    git("commit", "-q", "-m", "Sync resume", "--", OUT)
    return push()


if __name__ == "__main__":
    try:
        sys.exit(main())
    except subprocess.CalledProcessError as e:
        notify("Resume sync failed", f"{' '.join(e.cmd[3:])}: {(e.stderr or '').strip()}", urgent=True)
        sys.exit(1)
