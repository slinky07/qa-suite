import { readFileSync } from "node:fs";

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
  const role = claude ? type?.replace(/^qa-suite:/u, "") : type;
  const namedLane = Object.hasOwn(names, role) ? role : undefined;
  const ids = Object.keys(names);
  const labeledLane = ids.find(id => (claude ? names[id] : id.replaceAll("-", "_")) === label);
  const contracts = new Set();
  for (const match of text.replaceAll("\\", "/").matchAll(/\breferences\/agents\/([a-z0-9-]+)\.md\b/gu)) {
    if (Object.hasOwn(names, match[1])) contracts.add(match[1]);
  }
  const declared = new Set(contracts);
  for (const match of text.matchAll(/^QA-Suite lane: ([a-z0-9-]+)[ \t]*$/gmu)) {
    if (Object.hasOwn(names, match[1])) declared.add(match[1]);
  }
  if (declared.size > 1) return "Dispatch each QA lane to its own agent.";
  const [contract] = declared;
  const lane = namedLane ?? contract ?? labeledLane;
  if (!lane) return;
  const generic = type === undefined || type === (claude ? "general-purpose" : "default");
  // Existing project-generated smoke adapters can receive the orchestration envelope.
  const projectSmoke = contract === "smoke-qa" && /^[a-z0-9]+(?:-[a-z0-9]+)*-smoke-qa$/u.test(type);
  if (contract && role !== contract && !generic && !projectSmoke) {
    return `Use the matching agent for the ${contract} contract.`;
  }
  if (generic && !contracts.has(lane)) return `Include the canonical ${lane} contract path in the generic dispatch.`;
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
