import { readFileSync } from "node:fs";

// Older dispatches used a leading instruction such as "Read references/agents/smoke-qa.md".
// Accept dedicated assignment lines only. A path inside the verbatim scope is data.
function legacyAssignments(text, names) {
  const lanes = new Set();
  for (const line of text.trimStart().split(/\r?\n/u)) {
    const instruction = /^(?:read(?: and (?:follow|embody))?|follow|embody)\s+(.+)$/iu.exec(line.trim());
    if (!instruction) break;
    const paths = /(?:qa-suite\/)?references\/agents\/([a-z0-9-]+)\.md/gu;
    const targets = instruction[1].replaceAll("\\", "/");
    const matches = [...targets.matchAll(paths)];
    const remainder = targets.replace(paths, "").replace(/\band\b/giu, "");
    if (!matches.length || /[^\s`.,;]/u.test(remainder)) break;
    for (const [, lane] of matches) {
      if (Object.hasOwn(names, lane)) lanes.add(lane);
    }
  }
  return [...lanes].map(lane => ({ lane, contract: `references/agents/${lane}.md` }));
}

function checkSpawn(event, names) {
  if (event?.hook_event_name !== "PreToolUse") return;
  const claude = event.tool_name === "Agent";
  if (!claude && !/^((collaboration|multi_agent)[.]?)?spawn_agent$/u.test(event.tool_name)) return;
  const input = event.tool_input;
  if (!input || typeof input !== "object" || Array.isArray(input)) return;
  const text = claude ? input.prompt : input.message ??
    input.items?.filter(item => item?.type === "text").map(item => item.text).join("\n");
  if (typeof text !== "string") return;
  const type = claude ? input.subagent_type : input.agent_type;
  const label = claude ? input.description : input.task_name;
  if ((type !== undefined && typeof type !== "string") ||
      (label !== undefined && typeof label !== "string")) return;
  const role = claude ? /^qa-suite:(.+)$/u.exec(type)?.[1] : type;
  const namedLane = Object.hasOwn(names, role) ? role : undefined;
  const ids = Object.keys(names);
  const labeledLane = ids.find(id => (claude ? names[id] : id.replaceAll("-", "_")) === label);
  const prefix = "QA-Suite dispatch: ";
  let assignments;
  if (text.startsWith(prefix)) {
    // Only the routing header assigns contracts. Body text may quote any path or header.
    const [header, delimiter] = text.split(/\r?\n/u, 2);
    if (delimiter !== "") return "Separate the dispatch header from its body with a blank line.";
    assignments = JSON.parse(header.slice(prefix.length));
  } else {
    assignments = legacyAssignments(text, names);
    if (!assignments.length) {
      if (namedLane || labeledLane) return "Supply the QA-Suite dispatch header for this lane.";
      return;
    }
  }
  if (!Array.isArray(assignments) || assignments.length !== 1) {
    return "Dispatch each QA lane to its own agent.";
  }
  const assignment = assignments[0];
  if (!assignment || typeof assignment.lane !== "string" || !Object.hasOwn(names, assignment.lane)) {
    return "Supply one recognized persistent QA lane in the dispatch header.";
  }
  const lane = assignment.lane;
  if (assignment.contract !== `references/agents/${lane}.md`) {
    return `Use the canonical ${lane} contract path in the dispatch header.`;
  }
  const generic = type === undefined || type === (claude ? "general-purpose" : "default");
  if (!generic && role !== lane) return `Use the matching agent for the ${lane} contract.`;
  const expected = claude ? names[lane] : lane.replaceAll("-", "_");
  // Codex v1 supplies the registered profile's nickname without a task_name field.
  if (!claude && label === undefined && namedLane) return;
  if (label !== expected) return `Label this dispatch ${expected} (${names[lane]}).`;
}

if (process.env.QA_SUITE_SPAWN_GUARD === "1") {
  try {
    const event = JSON.parse(readFileSync(0, "utf8"));
    const names = JSON.parse(readFileSync(new URL("../qa-suite/references/lane-names.json", import.meta.url), "utf8"));
    const reason = checkSpawn(event, names);
    if (reason) {
      console.log(JSON.stringify({ hookSpecificOutput: {
        hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason,
      } }));
    }
  } catch {
    console.error("QA-Suite could not read the spawn event or lane roster; allowing the call.");
  }
}
