import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = new URL("../", import.meta.url);
const names = JSON.parse(readFileSync(new URL("qa-suite/references/lane-names.json", root), "utf8"));
const hook = JSON.parse(readFileSync(new URL("hooks/hooks.json", root), "utf8")).hooks.PreToolUse[0];
const dir = fileURLToPath(root);

function runHook(payload, enabled = "1") {
  const { status, stdout, stderr } = spawnSync(hook.hooks[0].command, {
    shell: true,
    cwd: process.env.TMPDIR || dir,
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: dir, QA_SUITE_SPAWN_GUARD: enabled },
    input: typeof payload === "string" ? payload : JSON.stringify(payload),
    encoding: "utf8",
  });
  assert.equal(status, 0, stderr);
  if (!stdout) return undefined;
  const { hookSpecificOutput } = JSON.parse(stdout);
  assert.equal(hookSpecificOutput.hookEventName, "PreToolUse");
  assert.equal(hookSpecificOutput.permissionDecision, "deny");
  return hookSpecificOutput.permissionDecisionReason;
}

const lane = "fresh-user-qa";
const contract = `Read qa-suite/references/agents/${lane}.md`;
const claude = (input) => ({ hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: {
  subagent_type: `qa-suite:${lane}`, description: names[lane], prompt: contract, ...input,
} });
const codex = (input) => ({ hook_event_name: "PreToolUse", tool_name: "collaborationspawn_agent", tool_input: {
  agent_type: lane, task_name: "fresh_user_qa", message: contract, ...input,
} });

test("profiles and wrappers match the persistent lane roster and generated output", () => {
  const ids = Object.keys(names).sort();
  const generated = readdirSync(new URL(".codex/agents/", root)).sort();
  assert.deepEqual(generated, ids.map(id => `${id}.toml`));
  assert.equal(names[lane], "Fresh-User QA");
  const result = spawnSync(process.execPath, ["scripts/generate-lane-agents.mjs", "--check"], { cwd: dir, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  for (const id of ids) {
    const profile = readFileSync(new URL(`.codex/agents/${id}.toml`, root), "utf8");
    assert.ok(profile.includes(`name = "${id}"\n`));
    assert.ok(profile.includes(`nickname_candidates = ["${names[id]}"]`));
    assert.ok(profile.includes(`qa-suite/references/agents/${id}.md`));
  }
});

test("the shipped plugin hook accepts named and correctly labeled generic lanes on both hosts", () => {
  const matcher = new RegExp(hook.matcher);
  for (const name of ["Agent", "spawn_agent", "collaborationspawn_agent"]) assert.ok(matcher.test(name));
  assert.equal(matcher.test("Bash"), false);
  assert.equal(runHook(claude({})), undefined);
  assert.equal(runHook(codex({})), undefined);
  assert.equal(runHook(codex({ task_name: undefined })), undefined);
  assert.equal(runHook(codex({ agent_type: undefined })), undefined);
  assert.equal(runHook(claude({ subagent_type: "general-purpose" })), undefined);
  assert.equal(runHook(claude({ subagent_type: "example-smoke-qa", description: "Smoke QA", prompt: "Read references/agents/smoke-qa.md." })), undefined);
});

test("the guard rejects wrong labels, wrong agents and combined contracts on both hosts", () => {
  assert.match(runHook(claude({ description: "Check settings" })), /Fresh-User QA/);
  assert.match(runHook(codex({ task_name: "check_settings" })), /fresh_user_qa/);
  assert.match(runHook(claude({ subagent_type: "other:smoke-qa" })), /matching agent/);
  assert.match(runHook(codex({ agent_type: "explorer" })), /matching agent/);
  const both = `${contract} and references/agents/api-qa.md`;
  assert.match(runHook(claude({ prompt: both })), /each QA lane/);
  assert.match(runHook(codex({ message: undefined, items: [{ type: "text", text: both }] })), /each QA lane/);
  assert.match(runHook(codex({ message: `QA-Suite lane: api-qa\n${contract}` })), /each QA lane/);
  assert.match(runHook(codex({ agent_type: undefined, message: "QA-Suite lane: fresh-user-qa" })), /contract path/);
});

test("the guard is opt-in, skips other spawns and fails open on unreadable input", () => {
  assert.equal(runHook(codex({ task_name: "wrong" }), ""), undefined);
  assert.equal(runHook(codex({ task_name: "wrong" }), "0"), undefined);
  assert.equal(runHook("malformed JSON"), undefined);
  assert.equal(runHook(claude({ prompt: {} })), undefined);
  assert.equal(runHook({ hook_event_name: "PostToolUse", tool_name: "Agent", tool_input: {} }), undefined);
  assert.equal(runHook(claude({ subagent_type: "Explore", description: "Plan QA work", prompt: "Review smoke-qa and api-qa changes" })), undefined);
  assert.equal(runHook(codex({ agent_type: "worker", task_name: "refactor", message: "Implement the feature" })), undefined);
});
