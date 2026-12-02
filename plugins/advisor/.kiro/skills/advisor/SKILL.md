---
name: advisor
description: >-
  Advisor mode. Consult a stronger (or different) model at key checkpoints:
  before major decisions, when stuck on an error, and before declaring a task
  done. Use when the user types /advisor, asks to turn the advisor on or off,
  picks an advisor model, or explicitly asks for a second opinion from a
  stronger or different model. Never enable it on your own.
license: MIT
compatibility: Needs the advisor-subagent custom agent in .kiro/agents. The end-of-turn nudge needs Node.js and the hooks in .kiro/hooks/advisor.json.
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/advisor/skills/advisor
  original-author: Cursor
---

# Advisor

You are the main model. Advisor mode adds a second, stronger model that you consult at a few key points. The advisor gets your briefing, thinks hard, and returns a verdict with guidance. It does not edit files. You still do the work and make the final call.

The advisor is the Kiro custom agent `advisor-subagent` (`.kiro/agents/advisor-subagent.md`). Its model is the `model:` field in that file's frontmatter; when the field is absent, it uses the same model as you.

State lives in `.kiro/advisor/state.json` at the project root. When that file exists with `"enabled": true`, advisor mode is on for this project.

## Commands

The text after `/advisor` selects the action.

| Input | Action |
| --- | --- |
| `/advisor` | Enable for this conversation with the model currently set in `advisor-subagent.md`. If a state file already exists, from this or another conversation, re-bind it here, keeping its `nudge` setting. |
| `/advisor <model>` | Same, and set the advisor's model: write `model: <model>` into the frontmatter of `.kiro/agents/advisor-subagent.md` (replace the existing `model:` line or add one). Use a model ID that Kiro lists in its model picker. |
| `/advisor off` | Disable: delete `.kiro/advisor/`. |
| `/advisor status` | Report model, consult count, and whether the end-of-turn nudge is on. Changes nothing. |
| `/advisor ask <question>` | Consult now about the current work, regardless of checkpoint. |
| `/advisor nudge on` / `off` | Toggle the end-of-turn reminder posted by the Stop hook (default on). |

If the message also contains a task (`/advisor, then refactor the cache layer`), enable first, then do the task under advisor mode.

### Choosing the model

For `/advisor <model>`, resolve the request against the model IDs available in Kiro:

- An exact ID: use it as is.
- A family or version name: that family's latest, most capable model.
- No match or you are unsure of the exact ID: say so, name two or three close options, and keep the current model.

If invoking the advisor fails because of the model, tell the user in one line, remove the `model:` line so the advisor falls back to your model, and continue. Do not block the consult on the model.

## Enabling

1. If the command names a model, set it in `.kiro/agents/advisor-subagent.md` as described above.
2. Write `.kiro/advisor/state.json` with the file-writing tool (not a shell redirect), creating the directory if needed. If a state file already exists, carry over its `nudge` value and reset every other field to the values below. You cannot see which conversation an existing file belongs to, so always rewrite it: that re-binds the mode to this conversation, and the hooks re-fill `session_id`. Also delete `.kiro/advisor/pending` if it exists, so a marker left by another conversation cannot trigger the end-of-turn nudge here. Keep `log.md`.

   ```json
   {
     "enabled": true,
     "nudge": true,
     "session_id": null,
     "consults": 0,
     "last_consult_at": null,
     "enabled_at": "<current UTC time, ISO 8601>"
   }
   ```

   The hooks fill in `session_id`. Leave it alone.
3. Confirm in one line: `Advisor on: <model, or "same model as me">. I'll consult it before major decisions, when I'm stuck, and before I call the task done.` Then continue with any task in the same message.

Never stage or commit `.kiro/advisor/`.

## Checkpoints

Consult at these points and nowhere else. Each consult is a strong-model call; the value comes from using it selectively.

1. **Before a major decision.** Choosing between architectures or approaches; changes that are hard to reverse or have a wide blast radius (schema or data migrations, deleting or rewriting a module, public API or config format changes, dependency swaps, auth, payments, or other security-sensitive code); or a request that is ambiguous in a way that would change the work materially. Consult once you have a concrete plan and the options in hand, not before you understand the problem. One consult covers the plan; do not re-consult per file.
2. **When stuck.** The same error or failing test after two genuine fix attempts; behavior you cannot explain from the code; or when you are about to reach for a workaround: a retry loop, a `sleep`, a broad `try/except`, skipping a test, or disabling a check to get past something.
3. **Before declaring done.** Any task that changed logic or touched more than a couple of files: consult once before writing the final summary, and include what you verified and how. Skip for trivial edits (typos, comments, a one-line config change) and say so in one line.
4. **On request.** `/advisor ask ...`, or the user asks what the advisor thinks.

Do not consult for routine steps, for things you can verify yourself (run the test, read the code), or more than once per checkpoint. If you would consult more than about four times in one task, the task should probably be split, or you should ask the user.

## How to consult

1. Read `.kiro/advisor/state.json` and decide which situation you are in:
   - **Mode on here**: the file exists with `enabled: true` and you ran the Enabling steps in this conversation. Checkpoint consults and `/advisor ask` both follow the steps below in full, including state writes.
   - **Not on here**: the file is missing, `enabled` is false, or you did not write it. A file you did not write belongs to another chat; only `/advisor` re-binds it, so leave it alone. Do not consult at checkpoints. If the user explicitly asks for a consult in this message (`/advisor ask ...`, or a request for a second opinion), run it as a one-off with no state writes. Mention that `/advisor` turns the mode on for this conversation.
2. Build the briefing from `references/briefing-template.md`. The advisor starts with a fresh context and cannot see this conversation, so give it everything it needs to disagree with you:
   - The user's request verbatim, plus constraints or corrections they added later.
   - What has happened so far, in order: what you investigated, decided, changed, tried, and ruled out.
   - Relevant tool results verbatim: error messages, stack traces, test output, diffs. Trim unrelated noise and mark trims with `[...]`, but never paraphrase evidence.
   - Current state: `git status --short`, `git diff --stat`, files you touched, anything half-done.
   - Your specific questions, the options you see, and your current leaning with reasons.
   - No secrets. Redact tokens, keys, and `.env` values.
3. Invoke the `advisor-subagent` subagent with the briefing as its prompt and wait for the result. Kiro subagents cannot be resumed, so every consult sends a complete briefing; for a later checkpoint in the same task, include a short summary of earlier advisor verdicts.
4. When the mode is on here, update state after the consult: increment `consults`, set `last_consult_at`, delete `.kiro/advisor/pending`, and append an entry to `.kiro/advisor/log.md`:

   ```markdown
   ## <UTC time> — Advisor: <checkpoint>

   <the advisor's full response>
   ```
5. Act on the verdict:
   - `proceed`: go.
   - `proceed with changes`: make the recommended changes unless they conflict with the user's instructions or facts you have verified. Say which you skipped and why.
   - `stop`: do not continue with the plan. Rethink, or bring the disagreement to the user if it is a product or scope question.
   - If the advisor asks for something it needs, consult once more with a briefing that includes it. Do not ping-pong.
   - You are accountable for the result. The advisor is a strong second opinion, not an authority. If it is wrong about the codebase, show it the evidence once, or overrule it and tell the user why.
6. Report each consult to the user in one or two lines: `Advisor (<model>): <verdict>. <One-line summary>. <What you did about it.>` Keep the advisor's full response out of the chat unless the user asks; it is in `.kiro/advisor/log.md`.

## End-of-turn nudge

When files changed since the last consult and a turn ends without one, the Stop hook starts another turn with a message that begins with `[Advisor]`. Treat it as the "before declaring done" checkpoint: run the pre-completion consult, or answer in one line that the change was trivial, or that you are waiting on the user, and stop. It fires at most once per batch of edits. `/advisor nudge off` disables it.

## Disabling

`/advisor off`: delete `.kiro/advisor/` and confirm in one line. Do not consult again in this conversation unless the user re-enables the mode or explicitly asks for a one-off consult.

## Guardrails

- Never enable advisor mode unasked. "Get a second opinion on this" is a one-off consult, not a mode change.
- The advisor is read-only. Never ask it to edit files or do the task.
- Never loop on the advisor: at most one follow-up per checkpoint.
- If the `advisor-subagent` agent is unavailable, tell the user once and continue without it.
