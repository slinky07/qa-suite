import { readFileSync } from "node:fs";
import { parseJsonStrict, validateJsonDocument } from "./lib/json-contract.mjs";

function hasSkipApproval(check) {
  const approval = check.approval;
  if (!approval?.owner?.trim() || !approval.reason?.trim()) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(approval.date ?? "")) return false;
  const parsed = new Date(approval.date + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === approval.date;
}

function exitCode({ verdict, checks }) {
  if (verdict === null) return 64;
  const noLaneResult = checks.every((check) => check.state === "skipped");
  if (verdict === "Blocked") return noLaneResult ? 64 : 1;
  if (verdict === "No-Go" || checks.some((check) => check.state === "fail")) return 2;
  if (verdict !== "Go" || noLaneResult) return 1;
  const incomplete = checks.some((check) => {
    if (check.state === "skipped") return check.required || !hasSkipApproval(check);
    return check.state !== "pass";
  });
  return incomplete ? 1 : 0;
}

function buildResult(input) {
  const schemaUrl = new URL("../references/final-result-v1.schema.json", import.meta.url);
  const schema = JSON.parse(readFileSync(schemaUrl, "utf8"));
  // The orchestrator supplies the synthesis. The CLI alone computes the exit code.
  const result = { exit_code: 64, ...input };
  validateJsonDocument(result, schema, "final result");
  const ids = result.checks.map((check) => check.id);
  if (new Set(ids).size !== ids.length) throw new Error("Each lane must appear exactly once.");
  if (result.checks.length === 0 && result.verdict !== null && result.verdict !== "Blocked") {
    throw new Error("No lanes were recorded for the reported verdict.");
  }
  const code = exitCode(result);
  if (Object.hasOwn(input, "exit_code") && input.exit_code !== code) {
    throw new Error("The recorded exit code disagrees with the lane results.");
  }
  return { ...result, exit_code: code };
}

function printText(result) {
  console.log(result.verdict ?? "Could not run");
  if (result.reason) console.log(result.reason);
  for (const check of result.checks) {
    const detail = [check.reason, ...check.finding_ids].filter(Boolean);
    if (check.state === "skipped" && !hasSkipApproval(check)) detail.push("Owner approval is incomplete.");
    console.log([check.id, check.state, ...detail].join(" | "));
  }
  console.log(`Exit ${result.exit_code}`);
}

const args = process.argv.slice(2);
const [format, source] = args;
let result;
let failureReason = "Usage: node final-result.mjs (--json | --text) (FILE | -)";
try {
  if (args.length !== 2 || !["--json", "--text"].includes(format)) throw new Error();
  failureReason = "The result input could not be read.";
  const data = readFileSync(source === "-" ? 0 : source, "utf8");
  failureReason = "The result input is invalid. Check the version 1 schema, lane IDs and exit code.";
  result = buildResult(parseJsonStrict(data, "final result"));
} catch {
  // Parse and filesystem errors can include private input or paths.
  result = { schema_version: 1, verdict: null, reason: failureReason, checks: [], exit_code: 64 };
}
if (format === "--text") printText(result);
else console.log(JSON.stringify(result, null, 2));
process.exitCode = result.exit_code;
