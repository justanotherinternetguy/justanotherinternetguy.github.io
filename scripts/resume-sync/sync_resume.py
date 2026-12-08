#!/usr/bin/env python3
"""Publish the resume PDF to internetguy.dev/resume.

Copies ~/resume/Qianheng_Hendry_Xu_Resume.pdf to public/resume.pdf, commits it
and pushes main. internetguy.dev/resume redirects to /resume.pdf (see
`redirects` in astro.config.mjs). Compile the PDF yourself first; this script
never runs LaTeX. RESUME_PDF overrides the source path.

Usage: sync_resume.py [--no-push]
"""

import os
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PDF = Path(os.environ.get("RESUME_PDF", Path.home() / "resume/Qianheng_Hendry_Xu_Resume.pdf"))
OUT = "public/resume.pdf"


def git(*args, check=True):
    return subprocess.run(["git", "-C", str(REPO), *args], check=check, text=True, capture_output=True)


def main():
    push = "--no-push" not in sys.argv
    data = PDF.read_bytes() if PDF.is_file() else b""
    if not data.startswith(b"%PDF"):
        print(f"{PDF} is missing or not a PDF", file=sys.stderr)
        return 1

    out = REPO / OUT
    if not out.is_file() or out.read_bytes() != data:
        out.write_bytes(data)
    git("add", "--", OUT)
    if not git("diff", "--cached", "--name-only", "--", OUT).stdout.strip():
        print("resume unchanged")
        return 0
    if not push:
        print("resume staged (--no-push)")
        return 0
    if git("branch", "--show-current").stdout.strip() != "main":
        print("not on main; resume left staged", file=sys.stderr)
        return 1

    git("commit", "-q", "-m", "Sync resume", "--", OUT)
    pull = git("pull", "-q", "--rebase", "--autostash", "origin", "main", check=False)
    res = git("push", "-q", "origin", "main", check=False) if pull.returncode == 0 else pull
    if res.returncode != 0:
        print("push failed; committed locally, run again to retry\n" + res.stderr.strip(), file=sys.stderr)
        return 1
    print("resume pushed; live once the GitHub Pages deploy finishes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
