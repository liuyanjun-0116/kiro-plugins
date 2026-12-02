---
name: continual-learning
description: Keep AGENTS.md current with durable user preferences and workspace facts learned in this conversation, delegating the merge to the agents-memory-updater subagent. Only run when the user invokes /continual-learning, asks to update AGENTS.md memory, or a "[Continual Learning]" hook message asks for it.
license: MIT
metadata:
  upstream: https://github.com/cursor/plugins/tree/main/continual-learning/skills/continual-learning
  original-author: Eric Zakariasson
---

# Continual Learning

Keep `AGENTS.md` current by extracting candidates from this conversation and delegating the merge to one subagent. Kiro loads `AGENTS.md` at the workspace root into every session, so learned items take effect in later chats.

## Trigger

Use when the user asks to maintain `AGENTS.md`, to remember preferences from this chat, or to run the continual-learning loop, or when a Stop-hook message starting with `[Continual Learning]` asks for it.

## Workflow

1. Review this conversation and list candidate items, at most 12 per section:
   - **User preferences:** recurring corrections or explicit preferences about how the user wants work done.
   - **Workspace facts:** stable facts about this project (layout, commands, conventions, environment) that a future session would otherwise have to rediscover.
   Leave out one-off instructions, transient state, guesses, secrets, and private data.
2. If there are no candidates, respond exactly: `No high-signal memory updates.` and stop.
3. Otherwise invoke the `agents-memory-updater` subagent. Its prompt must contain the two candidate lists under the headings `### Candidate user preferences` and `### Candidate workspace facts`; the subagent cannot see this conversation.
4. Return the updater result.

## Guardrails

- Keep the parent skill to extracting candidates and orchestrating. Do not edit `AGENTS.md` in the parent flow.
- Do not bypass the subagent. If it is not installed (no `.kiro/agents/agents-memory-updater.md`), tell the user and stop.
