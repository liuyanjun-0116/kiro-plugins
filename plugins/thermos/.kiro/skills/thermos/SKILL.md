---
name: thermos
description: "Launch both thermo-nuclear review subagents in parallel, then synthesize their findings. Use for thermos, double thermo review, or combined bug/security and code-quality branch audits. Only run when the user explicitly invokes /thermos or asks for it by name."
license: MIT
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/thermos/skills/thermos
  original-author: Cursor
---

# Thermos

Run the two thermo review passes as parallel subagents, then synthesize their results.

## Workflow

1. Determine the review scope from the user request, PR, current branch, or relevant changed files. Default base branch: `main`.
2. Gather the diff and any file/context excerpts needed for reviewers to evaluate the change without guessing. Typically: `git diff <base>...HEAD`, plus the full contents of changed files.
3. Invoke both subagents (Kiro custom agents) **in the same turn** so they run in parallel:
   - `thermo-nuclear-review-subagent` for bugs, breakages, security, devex regressions, feature-flag leaks, and other branch-audit risks.
   - `thermo-nuclear-code-quality-review-subagent` for maintainability, structure, file-size growth, spaghetti, abstractions, and codebase-health risks.
4. Pass each subagent the same scoped diff/file context, under the headings `### Git / diff output` and `### Changed file contents`, and ask it to return prioritized findings with file references and evidence. Subagents start with a fresh context, so the prompt must contain everything they need.
5. After both finish, synthesize the results with findings first, deduplicated across reviewers. Weight overlapping findings more heavily, resolve disagreements with your own judgment, and keep summaries brief.

If the subagents are not installed (no `.kiro/agents/thermo-nuclear-*.md`), run the `thermo-nuclear-review` and `thermo-nuclear-code-quality-review` skills yourself, one after the other, and say so.

If individual subagent summaries are already visible to the user, do not restate them wholesale. Surface the unified verdict, the highest-signal findings, and any remaining uncertainty.
