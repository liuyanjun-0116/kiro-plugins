---
name: ralph-loop
description: Start a Ralph Loop for iterative self-referential development. Use when the user asks to run a ralph loop, start an iterative loop, or wants repeated autonomous iteration on a task until completion.
license: MIT
compatibility: Requires Node.js on PATH and the ralph-loop Stop hook in .kiro/hooks/ralph-loop.json.
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/ralph-loop/skills/ralph-loop
  original-author: Cursor
---

# Ralph Loop

## Trigger

The user wants to start a Ralph loop. An iterative development loop where the same prompt is fed back after every turn, and the agent sees its own previous work each iteration.

## Workflow

1. Gather the user's task prompt and optional parameters:
   - `max_iterations` (number). If the user does not give one, use **20** and say so. Use `0` (unlimited) only when the user explicitly asks for no limit.
   - `completion_promise` (text, or `null` if not set)

2. Create the directory `.kiro/ralph/` if it doesn't exist, then write the state file at `.kiro/ralph/scratchpad.md` with this exact format. Delete any stale `.kiro/ralph/done` file first.

   ```markdown
   ---
   iteration: 1
   max_iterations: <N or 0>
   completion_promise: "<TEXT>" or null
   ---

   <the user's task prompt goes here>
   ```

   Example:
   ```markdown
   ---
   iteration: 1
   max_iterations: 20
   completion_promise: "COMPLETE"
   ---

   Build a REST API for todos with CRUD operations, input validation, and tests.
   ```

3. Confirm to the user that the Ralph loop is active, then begin working on the task.

4. The Stop hook (`.kiro/hooks/ralph-loop.json`) intercepts each turn end and starts another turn with the same prompt. You will see it prefixed with `[Ralph loop iteration N.]`.

## Completing the loop

When a completion promise is set and the statement is completely and genuinely true:

1. Create the empty file `.kiro/ralph/done`.
2. Output `<promise>TEXT</promise>` in your final message.

The hook ends the loop when it finds the `done` file (or the promise tag, if Kiro passes the last message to the hook), or when `max_iterations` is reached.

## Guardrails

- If a completion promise is set, you may ONLY create the `done` file and output `<promise>TEXT</promise>` when the statement is completely and genuinely true.
- Do not output false promises or create the `done` file to escape the loop.
- Always recommend setting `max_iterations` as a safety net.
- Quote the `completion_promise` value in the YAML frontmatter if it contains special characters.
- If the hook is not installed (no `.kiro/hooks/ralph-loop.json`), tell the user the loop will not repeat automatically.

## Output

Confirm the loop is active (prompt, iteration limit, promise if set), then start working on the task immediately.
