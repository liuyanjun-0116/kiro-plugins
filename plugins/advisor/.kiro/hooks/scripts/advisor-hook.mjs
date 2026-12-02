#!/usr/bin/env node
// Advisor hooks for Kiro. Usage: node advisor-hook.mjs <mark-pending|stop>
//
// mark-pending (PostToolUse on write tools): remember that files changed since
//   the last advisor consult.
// stop (Stop): if files changed since the last consult, start one more turn
//   asking the agent to run the pre-completion consult. Fires once per batch of
//   edits because the marker is removed before nudging.
//
// State lives in <workspace>/.kiro/advisor/ (written by the advisor skill):
//   state.json   { enabled, nudge, session_id, consults, ... }
//   pending      marker: files were edited since the last consult
//
// Every path exits 0: for Stop hooks, exit code 1 would start another turn.

import { existsSync, readFileSync, writeFileSync, rmSync, renameSync } from "node:fs";
import { join, resolve, sep } from "node:path";

function readEvent() {
  try {
    const raw = readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadState(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function saveState(file, state) {
  const tmp = `${file}.tmp.${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  renameSync(tmp, file);
}

// Bind the state to the first session that touches it. Returns false when the
// event belongs to a different session, so other chats are left alone.
function bindSession(stateFile, state, event) {
  const session = typeof event.session_id === "string" ? event.session_id : "";
  if (!session) return true;
  if (!state.session_id) {
    saveState(stateFile, { ...state, session_id: session });
    return true;
  }
  return state.session_id === session;
}

function editedPath(event) {
  const input = event.tool_input ?? {};
  return input.path ?? input.file_path ?? input.target_file ?? "";
}

function main() {
  const mode = process.argv[2];
  const event = readEvent();
  const root = typeof event.cwd === "string" && event.cwd ? event.cwd : process.cwd();
  const dir = join(root, ".kiro", "advisor");
  const stateFile = join(dir, "state.json");
  const pendingFile = join(dir, "pending");

  const state = loadState(stateFile);
  if (!state || state.enabled !== true) return;
  if (!bindSession(stateFile, state, event)) return;

  if (mode === "mark-pending") {
    const edited = editedPath(event);
    if (edited && resolve(root, edited).startsWith(resolve(dir) + sep)) return; // advisor's own state
    writeFileSync(pendingFile, "", "utf8");
    return;
  }

  if (mode === "stop") {
    if (state.nudge === false || !existsSync(pendingFile)) return;
    rmSync(pendingFile, { force: true });
    const reason =
      "[Advisor] Files changed since the last advisor consult and the turn ended without one. " +
      "If this work is done, or you were about to declare it done, run the pre-completion consult now per the advisor skill: " +
      "build the briefing, invoke the `advisor-subagent` subagent, act on the verdict, and report it in one line. " +
      "If the change was trivial, or you are waiting on the user, say so in one line and stop.";
    process.stdout.write(JSON.stringify({ decision: "block", reason }));
  }
}

try {
  main();
} catch (error) {
  process.stderr.write(`Advisor hook failed: ${error?.message ?? error}\n`);
}
process.exit(0);
