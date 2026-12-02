#!/usr/bin/env node
// Continual Learning Stop hook for Kiro.
//
// Counts finished agent turns. When at least MIN_TURNS turns have passed and at
// least MIN_MINUTES have elapsed since the last run, starts one more turn asking
// the agent to run the continual-learning skill.
//
// State: <workspace>/.kiro/hooks/state/continual-learning.json
// Env overrides: CONTINUAL_LEARNING_MIN_TURNS (default 10),
//                CONTINUAL_LEARNING_MIN_MINUTES (default 120)
//
// Every path exits 0: for Stop hooks, exit code 1 would start another turn.

import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";

const DEFAULT_MIN_TURNS = 10;
const DEFAULT_MIN_MINUTES = 120;

const FOLLOWUP =
  "[Continual Learning] Run the `continual-learning` skill now: list durable user preferences and workspace facts " +
  "from this conversation, then have the `agents-memory-updater` subagent merge them into AGENTS.md. " +
  "Exclude one-off or transient details and secrets. If nothing qualifies, respond exactly: No high-signal memory updates.";

function positiveInt(value, fallback) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readEvent() {
  try {
    const raw = readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadState(file) {
  const fallback = { version: 1, lastRunAtMs: 0, turnsSinceLastRun: 0 };
  if (!existsSync(file)) return fallback;
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (parsed?.version !== 1) return fallback;
    return {
      version: 1,
      lastRunAtMs: Number.isFinite(parsed.lastRunAtMs) ? parsed.lastRunAtMs : 0,
      turnsSinceLastRun:
        Number.isFinite(parsed.turnsSinceLastRun) && parsed.turnsSinceLastRun >= 0 ? parsed.turnsSinceLastRun : 0,
    };
  } catch {
    return fallback;
  }
}

function saveState(file, state) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp.${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  renameSync(tmp, file);
}

function main() {
  const event = readEvent();
  const root = typeof event.cwd === "string" && event.cwd ? event.cwd : process.cwd();
  const stateFile = join(root, ".kiro", "hooks", "state", "continual-learning.json");

  const minTurns = positiveInt(process.env.CONTINUAL_LEARNING_MIN_TURNS, DEFAULT_MIN_TURNS);
  const minMinutes = positiveInt(process.env.CONTINUAL_LEARNING_MIN_MINUTES, DEFAULT_MIN_MINUTES);

  const state = loadState(stateFile);
  const now = Date.now();
  const turns = state.turnsSinceLastRun + 1;
  const minutesSinceLastRun =
    state.lastRunAtMs > 0 ? Math.floor((now - state.lastRunAtMs) / 60000) : Number.POSITIVE_INFINITY;

  if (turns >= minTurns && minutesSinceLastRun >= minMinutes) {
    saveState(stateFile, { version: 1, lastRunAtMs: now, turnsSinceLastRun: 0 });
    process.stdout.write(JSON.stringify({ decision: "block", reason: FOLLOWUP }));
    return;
  }
  saveState(stateFile, { ...state, turnsSinceLastRun: turns });
}

try {
  main();
} catch (error) {
  process.stderr.write(`continual-learning hook failed: ${error?.message ?? error}\n`);
}
process.exit(0);
