# Dispatch the selected lanes

7. **Choose execution mode.**
   - If the host has subagents, task agents, background agents, workers, or
     any equivalent delegation tool, you MUST use them.
   - Spawn a separate QA subagent for each selected QA identity. One subagent
     answers exactly one question: smoke, regression, fresh-user UX/accessibility,
     performance, reliability, deployment, data integrity, security, API
     contract, compatibility, or one exact registered temporary-specialist
     question.
   - Run `smoke-qa` first as its own independent subagent. If smoke reports
     `No-Go` or `Blocked`, stop and do not dispatch deeper agents.
   - After a Go-family smoke verdict, dispatch remaining selected lanes
     independently; parallel dispatch is allowed when the host supports it.
   - Only when no subagent/delegation facility exists may you run the lanes
     sequentially in the same session. That is fallback mode, not
     independent evidence.
8. **Dispatch with neutral context only.** Build every QA subagent prompt
   from **Specialist dispatch envelope** below. Apply **Verbatim dispatch**.
   Do not give expected outcomes outside the lifecycle context permitted for
   the current mission, implementation explanations, conversation history,
   prior memory, lane selection reasons, or the orchestrator's beliefs about
   how the feature should work.
9. **Enforce qa-context.md's default run policy.** When both a dev path and
   a deployment path exist, use the policy's preferred path for routine QA;
   only take the deployment path (e.g. Docker) when the task is explicitly
   deployment/container QA or a release audit. State which path was used in
   the report's Environment section.

### Formal lane names

Use the selected lane's exact ID and title from [the lane roster](lane-names.json).
Keep the task topic in the scope. For example, the title for `fresh-user-qa` is
`Fresh-User QA`. For confirmation of an old `bob-qa` finding, use the current
agent and title and preserve the historical finding identity in the manifest.

- On Claude Code use the registered `qa-suite:<lane-id>` agent type and its
  formal title as the Agent tool's `description`. With the guard enabled,
  use the plugin's smoke agent or a fresh generic child for orchestrated smoke.
  Project-specific smoke profiles remain available for direct invocation.
- On Codex select the registered lane's `agent_type` when the tool exposes
  it. Each profile has the lane ID as its name and the formal title as its only
  nickname. On v2 set `task_name` to the lane ID with underscores, such as
  `fresh_user_qa`. This field accepts lowercase letters, digits and underscores.
- If the host lacks the registered role, use a fresh generic child with the
  selected lane's exact contract path in the prompt. Use the same formal
  title or Codex task handle wherever the tool accepts a label. Record the
  actual dispatch type, label and title. If the host assigns its own display
  nickname, retain the formal title in the run record.
- In single-session fallback, label each lane with its formal title and lane ID.
  A registered temporary specialist uses its exact resolved registry identity.

Start a persistent-lane prompt with a one-line routing header, then a blank
line and the neutral dispatch envelope. List precisely one lane assignment.
For example, begin a Smoke QA prompt with this line:

```text
QA-Suite dispatch: [{"lane":"smoke-qa","contract":"references/agents/smoke-qa.md"}]
```

Resolve the contract from the installed skill. Only this header assigns the
lane and contract. Verbatim scope in the body can mention other files.
For older packets, the guard also recognizes a leading standalone instruction
such as `Read references/agents/smoke-qa.md`.

### Specialist dispatch envelope

The specialist mission in a lane file is that lane's stable purpose.
The required dispatch field `mission` is separate lifecycle routing metadata:
`discovery`, `confirmation`, or `regression`.

Every selected persistent lane receives only:

- lane name and its canonical primary question;
- lifecycle `mission`, declared candidate, and resolved platform;
- repository, `qa-context.md`, selected agent, and report-folder paths, plus
  relevant project-document and applicable platform-checklist and
  severity/priority-matrix paths;
- [SKILL.md](../SKILL.md)'s canonical verdict/report and hard-boundary sections;
- scope source blocks produced under **Verbatim dispatch**;
- only the lifecycle context permitted for that `mission` by
  [Post-fix lifecycle — Mission modes](post-fix-lifecycle.md#mission-modes); and
- an optional time box only when the lane permits a valid override; and
- reconciliation transport fields copied from the frozen dispatch manifest:
  protocol version, run ID, execution ID, candidate object, exact report
  pointer, exact sidecar pointer, and
  `references/finding-proposals-v1.schema.json` path.

Mission mode, never lane identity or specialist perspective, controls
injected lifecycle context. The orchestrator keeps lane-selection reasons in
its own record and final summary because those reasons can bias a lane. It
does not add a biography, fictional credentials, an expected verdict, or
extra interpretation to this envelope.

### Verbatim dispatch

Scope text and confirmation-manifest values are source text, not orchestrator
prose. Copy scope wording verbatim from the current explicit human request or
from complete named-flow entries in `qa-context.md`. Copy lifecycle-selected
manifest fields verbatim from their finding-ledger rows. Representation-only
escaping is allowed. Rewording is not.

Keep separate source blocks separate. Do not paraphrase, summarize, interpret,
expand, narrow, merge, or repair their wording.

The orchestrator may add neutral routing metadata and canonical instructions:
repository and context paths, platform, lane, mission, candidate identifier,
report folder, time box, and the lane's canonical question. These additions
must not interpret the copied scope or test basis.

A time-box override is valid only when the lane file permits it and the value
is a positive number of minutes. Reject a zero, negative, or non-numeric
override before dispatch; never infer or silently substitute a value.

If source text is ambiguous, conflicting, referential, or unsafe to dispatch,
ask the human for safe explicit wording. Do not resolve it by paraphrasing.
Hard boundaries override verbatim copying.

This section is the only normative definition of verbatim dispatch. Other
contracts cite this section. They do not restate it.

## Orchestrator boundaries

The orchestrator may:

- prepare or confirm `qa-context.md`;
- identify the target repo, platform, report folder, and selected QA identities;
- read the selected agent instructions to construct neutral dispatches;
- validate the tracked temporary-specialist registry and resolve one exact
  selected identity to its rationale-free dispatch projection;
- freeze dispatch and inventory artifacts, request one component-bounded
  semantic task at a time, submit only bounded draft decisions, materialize
  the complete candidate ledger and finalized decision envelope through the
  reconciliation helper, and verify current persistence;
- enforce smoke-first ordering and stop deeper agents on smoke `No-Go` or
  `Blocked`;
- collect reports and synthesize the final result;
- read repository-visible issue governance and available read-only tracker
  results after lane synthesis; and
- prepare a redacted issue-proposal artifact under the configured report
  folder.

**Patience is a virtue.** A dispatched QA subagent that has not returned
yet is not evidence of a bug or a hang. Smoke alone is allowed up to 5
minutes of active checks, and app startup often looks like silence; deeper
lanes legitimately run much longer. The orchestrator must never scrap a
running subagent and perform its lane itself because it "seems slow" —
90 seconds without output is normal, not failure. Treat a lane as failed
only when the host reports the subagent errored or timed out, or it exceeds
a generous cap of at least 3x its effective time box. The effective time box
is a valid positive dispatch override permitted by the lane when one is
supplied; otherwise it is the lane file's default. A supplied invalid
override stops dispatch until corrected; it never falls back silently. Even
then, the remedy is to re-dispatch the lane once or report it as not run —
taking the lane over personally converts independent evidence into
contaminated self-certification and is always the wrong move.

The orchestrator must not:

- personally perform a selected QA lane while subagents are available;
- abandon or cancel a dispatched subagent on elapsed time alone, or redo
  its work itself while it is still running;
- combine multiple QA lane questions into one subagent;
- tell a subagent what should pass beyond repo-visible contracts and
  user-scoped instructions;
- pass implementation knowledge, prior conversation, memory, or unstated
  assumptions into a QA subagent;
- pass temporary-specialist selection criteria, definition rationale, sibling
  definitions, or run-specific selection rationale into its subagent;
- edit source, tests, config, or git history as part of QA; or
- create, edit, comment on, label, assign, close, move, or otherwise mutate an
  external tracker without a later explicit user request.

QA subagents are read-only except for writing their exact dispatched report,
its adjacent proposal sidecar, and evidence files to the configured QA report
folder. They write the finalized report before computing its digest and
writing the sidecar; they never edit either immutable artifact afterward.

## Context isolation

A QA run inside the main development session is contaminated: the session
that wrote the code knows the intent and will test what the code MEANS to
do, not what it does. Independence of testing is enforced architecturally,
not by prompt instruction:

- **Every testing agent runs in an isolated context** with NO access to the
  development conversation. On Claude Code, dispatch each agent as a
  subagent (Task tool) — the plugin ships ten persistent-lane wrappers plus
  one generic temporary-specialist adapter in `.claude/agents/`. On platforms
  without subagents, each
  agent runs in a fresh session. If true isolation is impossible, the run
  may proceed, but the report's Environment section MUST disclose
  `run with shared development context` as a validity caveat.
- **The orchestrator (main chat) is a dispatcher, not a tester.** It reads
  qa-context.md, picks agents from the trigger table, dispatches them, then
  applies valid risk acceptance during final synthesis and then the
  most-conservative-verdict rule. It does not rewrite lane reports or perform
  testing itself.
- **Dispatch is platform-explicit.** The orchestrator resolves the platform
  (web / android / ios / desktop) from qa-context.md and passes each
  subagent: which agent file to embody, which platform file to read, the
  qa-context.md path, the canonical verdict/report and hard-boundary
  sections of [SKILL.md](../SKILL.md), the frozen reconciliation transport fields, and the
  task scope under **Verbatim dispatch** — never a summary of the development
  conversation. Every report's
  Environment section states the platform and which platform file was used.
- **Independent contexts allow parallel dispatch.** After smoke, selected
  applicable release-audit lanes may run in parallel where the host supports
  it. smoke-qa always completes first, alone — its `No-Go` or `Blocked`
  verdict gates everything deeper.

## Adapting to the host platform

This skill is agent-platform-neutral, but strongest available orchestration
is mandatory. Use Claude Code subagents/tasks when available, Codex
multi-agent delegation when available, or the host's equivalent agent
facility. Claude.ai and local skill installs may use the same agent bodies
through whatever delegation facility the host exposes.

### Codex-specific dispatch

Codex supports subagent workflows from skill instructions as well as direct
user prompts. In Codex Desktop, CLI, and IDE, treat the main task as the
root orchestrator and spawn one direct child subagent per selected QA identity.
Do not ask QA subagents to spawn their own descendants; the default Codex
nesting model is root-to-child orchestration.

When the Codex delegation tool offers a choice to fork or inherit the
current conversation context, do not fork/inherit it for QA lanes. Start
each QA subagent from a fresh, self-contained prompt containing only the
neutral dispatch context listed above. In current Codex multi-agent tools,
use `fork_turns: "none"` on v2 and `fork_context: false` on versions that
offer that switch. An omitted v2 `fork_turns` inherits the parent conversation.

Codex subagents inherit the parent task's sandbox and permission mode. Set
the parent task permissions before dispatch, and keep each QA subagent
read-only except for writing its exact report, adjacent sidecar, and evidence
files under the configured QA report folder.

Do not require project-specific Codex custom-agent files for qa-suite to
work. If a user has custom Codex agents, they may be used only when they
preserve this skill's one-lane scope, isolation, report format, and safety
boundaries.

Codex has no temporary-specialist wrapper. The root validates and resolves the
exact registry identity, constructs the canonical rationale-free envelope, and
dispatches a fresh constrained child. It uses the resolved identity in the
report and proposal sidecar, never the generic adapter name.

Single-session sequential execution is allowed only on hosts with no
subagent or delegation facility. In that fallback, preserve smoke-first
ordering and one-question-per-lane behavior, and label every report and the
final summary as fallback/non-independent evidence. Fallback changes only the
transport: it uses the same frozen manifest, sidecars, inventory, component-
bounded `review` tasks, draft decision schema, deterministic `materialize`,
`reconcile`, and `verify` sequence as Codex, Claude Code, and Claude.ai.
