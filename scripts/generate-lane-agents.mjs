import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const names = JSON.parse(await readFile(new URL("qa-suite/references/lane-names.json", root), "utf8"));
const checkOnly = process.argv[2] === "--check";
if (process.argv.length !== 3 || (!checkOnly && process.argv[2] !== "--write")) {
  throw new Error("Usage: node scripts/generate-lane-agents.mjs --check | --write");
}

const files = await readdir(new URL("qa-suite/references/agents/", root));
const ids = files.filter(file => file.endsWith(".md")).map(file => file.slice(0, -3)).sort();
if (JSON.stringify(ids) !== JSON.stringify(Object.keys(names).sort()) ||
    new Set(Object.values(names)).size !== ids.length) {
  throw new Error("Each persistent lane needs exactly one unique formal title.");
}

for (const id of ids) {
  const path = `qa-suite/references/agents/${id}.md`;
  const contract = await readFile(new URL(path, root), "utf8");
  const metadata = /^---\r?\nname: ([^\r\n]+)\r?\ndescription: ([^\r\n]+)\r?\n---/u.exec(contract);
  if (!metadata || metadata[1] !== id) throw new Error(`Invalid lane frontmatter in ${path}`);
  const title = names[id];
  const description = `${title}. ${metadata[2]}`;
  const instructions = `You are the qa-suite \`${id}\` lane. Your formal title is ${title}.
Start in isolation from the development conversation. Use only project-visible
evidence and the canonical lane contract.

1. Read the installed skill's \`${path}\` as your complete
   instruction set. Follow its hard boundaries, platform and oracle requirements.
2. Read the dispatched qa-context.md and the evidence sources your lane requires.
   Record the platform and applicable platform file in the Environment section.
3. Stay read-only except your report, adjacent sidecar, and evidence in the
   configured report folder. Never edit source, tests, config, or git state.
4. Refuse an orchestrated dispatch unless it supplies the frozen protocol
   version, run ID, execution ID, candidate object, exact report pointer,
   exact adjacent sidecar pointer, and proposal-schema path. Finalize the
   report first, bind its SHA-256, emit every proposal or an explicit empty array,
   and never read or write an inventory, decisions, receipt, or ledger.
`;
  const claude = `---
name: ${id}
description: ${JSON.stringify(description)}
tools: Read, Grep, Glob, Bash, Write
---

${instructions.replace(path, "${CLAUDE_PLUGIN_ROOT}/" + path)}`;
  const codex = `name = ${JSON.stringify(id)}
description = ${JSON.stringify(description)}
nickname_candidates = [${JSON.stringify(title)}]
developer_instructions = '''
${instructions}'''
`;

  for (const [output, content] of [[`.claude/agents/${id}.md`, claude], [`.codex/agents/${id}.toml`, codex]]) {
    const file = new URL(output, root);
    if (checkOnly) {
      if (await readFile(file, "utf8") !== content) throw new Error(`Regenerate ${output}`);
    } else {
      await mkdir(new URL(".", file), { recursive: true });
      await writeFile(file, content);
    }
  }
}
