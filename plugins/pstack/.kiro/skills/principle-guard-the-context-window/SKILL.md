---
name: principle-guard-the-context-window
description: "Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to subagents; keep summaries in the main thread, not raw payloads. Only run when the user explicitly invokes /principle-guard-the-context-window or asks for it by name."
license: MIT
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-guard-the-context-window
  original-author: Lauren Tan
---

# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Size phases and cap scope.** Limit files per phase, set turn budgets, account for mechanism costs.
