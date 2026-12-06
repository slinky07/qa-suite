import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { validateJsonDocument } from "../qa-suite/scripts/lib/json-contract.mjs";

const cli = fileURLToPath(new URL("../qa-suite/scripts/final-result.mjs", import.meta.url));
const schema = JSON.parse(readFileSync(new URL("../qa-suite/references/final-result-v1.schema.json", import.meta.url)));
const pass = { id: "smoke-qa", state: "pass", required: true, reason: "", finding_ids: [] };
const skipped = { ...pass, id: "api-qa", state: "skipped", reason: "The API target was offline." };
const approval = { owner: "release owner", date: "2026-11-29", reason: "The API is outside this release." };

function run(format, document) {
  return spawnSync(process.execPath, [cli, format, "-"], {
    input: typeof document === "string" ? document : JSON.stringify(document),
    encoding: "utf8",
  });
}

function gate(verdict, checks, expected) {
  const input = { schema_version: 1, verdict, reason: verdict === "Go" ? "" : "See the lane results.", checks };
  const result = run("--json", input);
  const json = JSON.parse(result.stdout);
  assert.equal(result.status, expected, result.stdout);
  assert.equal(json.verdict, verdict);
  assert.deepEqual(json.checks, checks);
  assert.equal(json.exit_code, expected);
  validateJsonDocument(json, schema, "exported result");
  const text = run("--text", json);
  assert.equal(text.status, expected, text.stdout);
  assert.equal(text.stdout.split("\n")[0], verdict);
  return text.stdout;
}

test("maps canonical verdicts and effective lane severity after risk acceptance", () => {
  gate("Go", [pass], 0);
  const finding = { ...pass, state: "warn", reason: "The labels overlap.", finding_ids: ["F-003"] };
  assert.match(gate("Go with findings", [finding], 1), /F-003/);
  const failure = { ...finding, state: "fail", reason: "Users cannot complete checkout." };
  gate("Go with findings", [failure], 2);
  gate("No-Go", [failure], 2);
  gate("Blocked", [skipped], 64);
  gate("Blocked", [], 64);
  gate("Blocked", [pass, skipped], 1);
  gate("Blocked", [failure, skipped], 1);
});

test("incomplete coverage and required, optional and unapproved skips retain their reasons", () => {
  gate("Go", [{ ...pass, state: "inconclusive", reason: "The mutation was observed only." }], 1);
  gate("Go", [pass, { ...skipped, approval }], 1);
  const optional = { ...skipped, required: false };
  gate("Go", [pass, { ...optional, approval }], 0);
  assert.match(gate("Go", [pass, optional], 1), /Owner approval is incomplete/);
  gate("Go", [pass, { ...optional, approval: { ...approval, owner: " " } }], 1);
  gate("Go", [pass, { ...optional, approval: { ...approval, date: "not recorded" } }], 1);
  gate("Go", [pass, { ...optional, approval: { ...approval, date: "2026-02-31" } }], 1);
  gate("Go", [{ ...optional, approval }], 1);
});

test("input and usage errors return a schema-valid no-result document and exit 64", () => {
  const valid = { schema_version: 1, verdict: "Go", reason: "", checks: [pass] };
  const errors = [
    ["--json", "{"], ["--unknown", valid], ["--json", { ...valid, checks: [] }],
    ["--json", { ...valid, checks: [pass, pass] }], ["--json", { ...valid, exit_code: 2 }],
    ["--json", { ...valid, checks: [{ ...pass, state: "warn", reason: "  " }] }],
  ];
  for (const [format, input] of errors) {
    const result = run(format, input);
    const output = JSON.parse(result.stdout);
    assert.equal(result.status, 64);
    assert.equal(output.exit_code, 64);
    assert.equal(output.verdict, null);
    assert.deepEqual(output.checks, []);
    validateJsonDocument(output, schema, "no result");
  }
  const missing = spawnSync(process.execPath, [cli, "--json", "/missing-qa-result-file"], { encoding: "utf8" });
  assert.equal(missing.status, 64);
  assert.equal(JSON.parse(missing.stdout).verdict, null);
});
