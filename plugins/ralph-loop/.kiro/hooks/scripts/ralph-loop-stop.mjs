#!/usr/bin/env node
// Ralph Loop Stop hook for Kiro.
//
// When the agent finishes a turn, decide whether to feed the same prompt back
// for another iteration or let the session end.
//
// Kiro Stop hook contract:
//   stdin:  event JSON (uses `cwd`; `last_assistant_message` is used if present)
//   stdout: {"decision":"block","reason":"<text>"} -> Kiro starts another turn
//   exit 0 with no decision                        -> the turn stays finished
// Exit code 1 would also start another turn, so every failure path exits 0.

import { existsSync, readFileSync, writeFileSync, rmSync, renameSync } from "node:fs";
import { join } from "node:path";

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function parseEvent(raw) {
  try {
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function parseState(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].trim();
  }
  let promise = fields.completion_promise ?? "null";
  if (/^".*"$/.test(promise)) promise = promise.slice(1, -1);
  return {
    iteration: fields.iteration,
    maxIterations: fields.max_iterations,
    promise: promise === "null" ? "" : promise,
    prompt: match[2].trim(),
  };
}

function promiseIn(message, promise) {
  if (!promise || typeof message !== "string") return false;
  const found = message.match(/<promise>([\s\S]*?)<\/promise>/);
  if (!found) return false;
  return found[1].trim().replace(/\s+/g, " ") === promise;
}

function main() {
  const event = parseEvent(readStdin());
  const root = typeof event.cwd === "string" && event.cwd ? event.cwd : process.cwd();
  const dir = join(root, ".kiro", "ralph");
  const stateFile = join(dir, "scratchpad.md");
  const doneFlag = join(dir, "done");

  if (!existsSync(stateFile)) return; // no active loop

  const stop = (why) => {
    process.stderr.write(`Ralph loop: ${why}\n`);
    rmSync(dir, { recursive: true, force: true });
  };

  const state = parseState(readFileSync(stateFile, "utf8"));
  if (!state) return stop("state file has no frontmatter. Stopping.");
  if (!/^\d+$/.test(state.iteration ?? "")) return stop(`state file corrupted (iteration: '${state.iteration}'). Stopping.`);
  if (!/^\d+$/.test(state.maxIterations ?? "")) return stop(`state file corrupted (max_iterations: '${state.maxIterations}'). Stopping.`);

  const iteration = Number(state.iteration);
  const maxIterations = Number(state.maxIterations);

  if (existsSync(doneFlag) || promiseIn(event.last_assistant_message, state.promise)) {
    return stop(`completion promise fulfilled at iteration ${iteration}.`);
  }
  if (maxIterations > 0 && iteration >= maxIterations) {
    return stop(`max iterations (${maxIterations}) reached.`);
  }
  if (!state.prompt) return stop("no prompt text found in state file. Stopping.");

  const next = iteration + 1;
  const updated = readFileSync(stateFile, "utf8").replace(/^iteration:.*$/m, `iteration: ${next}`);
  const tmp = `${stateFile}.tmp.${process.pid}`;
  writeFileSync(tmp, updated, "utf8");
  renameSync(tmp, stateFile);

  const header = state.promise
    ? `[Ralph loop iteration ${next}. To complete: output <promise>${state.promise}</promise> and create the file .kiro/ralph/done ONLY when the statement is genuinely true.]`
    : `[Ralph loop iteration ${next}.]`;

  process.stdout.write(JSON.stringify({ decision: "block", reason: `${header}\n\n${state.prompt}` }));
}

try {
  main();
} catch (error) {
  process.stderr.write(`Ralph loop hook failed: ${error?.message ?? error}\n`);
}
process.exit(0);
