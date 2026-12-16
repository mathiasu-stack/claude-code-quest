---
name: release
description: Ship changes to Claude Code Quest — the checklist before any commit, push or deploy (audits, staging rules, offline package, NAS pull). Use whenever work is ready to commit, push, deploy, "ship it", or "make it live", and before answering "can I push?".
---

# Release checklist

Deployment details live in `CLAUDE.md` ("Deployment", "Deploying from the NAS", "Offline / downloadable
play"); this is the order to follow.

1. **Ask the owner first.** Never commit or push without a clear yes for this specific commit. Show what
   will go in: `git status --short` and a summary of each change. Uncommitted work that isn't part of this
   change (for example someone else's work in progress) is listed separately and asked about.
2. **Run the full audit** and fix FAILs (NOTE rows are non-blocking):
   - Windows PC (Git Bash): `PATH="/c/Program Files/nodejs:$PATH" bash scripts/audit/run-all.sh`
   - NAS: `bash scripts/audit/run-all.sh`
   The **asset-audit** agent runs it and returns only the summary. Exit code = number of failures.
3. **Check the rules the audits enforce**, so they don't surprise you:
   - ES module imports under `play/` carry **no `?v=`** query (audit `layout::4.5`).
   - At most 8 lesson NPCs per room (`layout::4.4`); `data/facts.js` re-verified within 35 days (`data::2.13`).
   - A new top-level file or folder the game serves is in `save_server.py`'s allowlist.
4. **Stage explicitly. Never `git add .` or `git add -A`** (about 280 MB of untracked GLBs would break the
   push past GitHub's 100 MB limit):
   ```
   git add -u                         # modified tracked files
   git add path/to/new_file.glb       # each new file by name
   git status --short                 # nothing unexpected staged, no file near 100 MB
   ```
5. Commit with a message that says what changed and why; end it with the attribution lines the session asks
   for. Push (`git push`; on the NAS `nas-deploy "message"` does stage-commit-push).
6. **Remind the owner: the NAS must `git pull` before the live game changes** (when the commit was made on
   the PC). Whichever side commits, the other pulls before new work.
7. If shipped game files changed: rebuild the offline zip with `bash scripts/build-offline-package.sh` (on
   the NAS; it only packs tracked files and warns about untracked ones).
8. Non-trivial change: update `RESUME.md` (the rolling handoff) in the same commit.
