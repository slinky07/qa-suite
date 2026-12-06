---
name: qa-suite
description: Professional multi-agent QA testing framework covering smoke, regression, UI/UX (Nielsen heuristics + accessibility), performance, reliability, deployment, data integrity, security hygiene, API contract, and compatibility testing, with platform-specific checklists for web, Android, iOS, and desktop apps. Use this skill whenever the user asks to QA, test, validate, audit, or review an app or build; asks for a test report, bug report, usability review, accessibility check, or release readiness check; asks "did my change break anything"; requests Fresh-User QA (including the “Bob QA” alias for the first release with this name); or mentions smoke tests, regression, UX audits, load testing, resilience, deployment or rollback, stored-data correctness, security scanning, or cross-browser/device testing — even if they don't say "QA" explicitly.
---

# QA Suite

QA Suite validates a built or running product through scoped, independent QA
lanes and reports evidence from the exercised target. It complements unit and
integration tests: those tests verify code-level contracts, while QA Suite
checks the assembled product across user and system boundaries. It never edits
the implementation to make a QA result pass.

Route “Bob QA” to `fresh-user-qa` for the first release with the new name.
Fresh-User QA provides passive fresh-user testing. It follows onboarding and visible
behavior like a careful non-owner, without the development conversation or an
implementation explanation, and checks whether the intended audience can
understand, complete, and recover from declared flows. Passive does not mean
clickless; it means safe product interaction without source-based compensation
or source changes.

QA Suite is a multi-agent orchestration skill. When the host provides any
subagent or delegation facility, the active assistant is the orchestrator:
it prepares neutral setup context, dispatches independent QA agents, and
synthesizes their reports. The orchestrator does not personally perform
smoke, regression, fresh-user UX/accessibility, performance, reliability,
deployment, data-integrity, security, API-contract, or compatibility QA work
when delegation is available.

Each scoped QA agent answers exactly one question and routes out-of-scope
observations to the correct sibling instead of bloating its own report.
Reports are evidence-anchored (criterion numbers, measurements,
screenshots, request/response pairs) — never vibes.

## Design principles

- Assume AI-assisted projects may already have passed happy-path checks; QA
  starts from skeptical evaluation, not confirmation.
- Default to negative testing: boundary abuse, malformed inputs, unusual
  sequences, state and permission edges, and attempts to disprove the
  feature's claims.
- Aggressive QA means aggressive inputs and skepticism, never aggressive
  operations.
- Findings cite named oracles by stable ID — platform file checks, project
  documents, standards (WCAG, Material, HIG, ASVS, MASVS, RFC 9110, Core
  Web Vitals), or tool output. An agent that cannot cite a listed source
  reports the symptom without inventing one.
- Specialist perspectives are semantic steering, not credentials,
  certification, guaranteed expertise, or a substitute for qualified human
  assessment. Operational lane rules and evidence requirements outrank the
  role name; a title never raises confidence in an unsupported claim.

## Workflow

Read the linked procedure when its step applies. Paths beginning with
`assets/`, `references/`, or `scripts/` are relative to the installed skill.

1. **Load project context.** Look for `qa-context.md` in the repo root or
   `QA/`. If found, use it. If the user instead names a config file at
   another location, use that path and remember to check it there for the
   rest of the session. If none exists, this is a [first run — go to
   First-run setup](references/first-run.md) before running any agent.
2. [Prepare the run](references/run-preparation.md). Validate the finding
   ledger, choose the mission and platform, select lanes from the trigger
   table below, and freeze the selected executions before smoke. For a post-fix
   request with unresolved findings, follow [Post-fix lifecycle](references/post-fix-lifecycle.md)
   before dispatch, including [Mission modes](references/post-fix-lifecycle.md#mission-modes)
   and [Confirmation dispositions](references/post-fix-lifecycle.md#confirmation-dispositions).
   For a selected temporary identity, follow [Temporary-specialist dispatch](references/temporary-dispatch.md).
3. [Dispatch the selected lanes](references/lane-dispatch.md). Follow the
   [Specialist dispatch envelope](references/lane-dispatch.md#specialist-dispatch-envelope)
   and [Verbatim dispatch](references/lane-dispatch.md#verbatim-dispatch).
   Run smoke first and alone. Stop deeper lanes on smoke `No-Go` or `Blocked`.
4. [Inventory, reconcile, and synthesize](references/synthesis.md) after the
   permitted dispatches. Apply [Risk acceptance](references/synthesis.md#risk-acceptance)
   and the verdict order below. Follow the report contract for the final summary.
5. After verified reconciliation and duplicate matching, apply
   [Governance-aware issue proposals](references/proposal-workflow.md).

## The agents

| Agent | Specialist perspective | The one question it answers | File |
|---|---|---|---|
| smoke-qa | Release verification engineer | Does this build come up and do the declared critical paths respond? | `references/agents/smoke-qa.md` |
| regression-qa | Regression and change-impact QA engineer | Did this change break something that worked? | `references/agents/regression-qa.md` |
| fresh-user-qa | End-user behavior, usability, and accessibility reviewer | Is the UI/UX usable and accessible for a fresh user? | `references/agents/fresh-user-qa.md` |
| performance-qa | Performance QA engineer | Is it fast enough, and is that getting worse? | `references/agents/performance-qa.md` |
| reliability-qa | Reliability QA engineer | Does the system fail, degrade, recover, and alert safely under its documented operating conditions? | `references/agents/reliability-qa.md` |
| deployment-qa | Deployment QA engineer | Can the system be configured, deployed, verified, and rolled back safely and repeatedly? | `references/agents/deployment-qa.md` |
| data-integrity-qa | Data integrity QA engineer | Do writes, migrations, concurrency, backup, and recovery preserve the expected data state? | `references/agents/data-integrity-qa.md` |
| security-qa | Application security QA engineer performing a hygiene review | Are there any cheap-to-catch security hygiene issues? | `references/agents/security-qa.md` |
| api-qa | API contract and integration QA engineer | Does the API honor its contract, independent of the UI? | `references/agents/api-qa.md` |
| compatibility-qa | Platform compatibility QA engineer | Does it behave the same across the platform matrix? | `references/agents/compatibility-qa.md` |

## When to run what

| Event or affected risk | Run | Skip |
|---|---|---|
| Every build / deploy | smoke-qa | lanes without another affected risk |
| Every PR / merge candidate | smoke-qa; add regression-qa when shipped behavior, contracts, configuration, or artifacts can regress | regression-qa when no deliverable behavior can change; full audits |
| UI-touching change | add fresh-user-qa (quick mode) | full mode unless explicitly requested |
| Backend/API-touching change | add api-qa; add fresh-user-qa when a user-facing consumer can change | UI lanes with no affected consumer |
| Reliability-risk change | add reliability-qa for material retry, degraded-mode, external-dependency, failover, recovery-objective, resilience, or alerting risk | when no post-start continuity or recovery risk is affected |
| Deployment-risk change | add deployment-qa for material packaging, environment-configuration, deployment-automation, install/upgrade, health-verification, migration-execution, or rollback risk | when no deployment procedure or artifact/configuration identity risk is affected |
| Persistent-data change | add data-integrity-qa for material write, transaction, concurrency, schema, import/export, backup, restore, or recovery risk | when no stored-state invariant or durability risk is affected |
| Before a release | smoke-qa, then every applicable release lane: fresh-user-qa (full) for a user-facing surface, performance-qa for a runtime performance surface, reliability-qa for a post-start continuity or recovery surface, deployment-qa for a delivery or rollback surface, data-integrity-qa for a persistent-data surface, security-qa for a dependency or exposure surface, api-qa for an API, compatibility-qa for a supported platform matrix | lanes whose primary risk is absent |
| Dependency updates | security-qa when the dependency is shipped or executed; reliability-qa when an external runtime dependency creates material failure or recovery risk; regression-qa when build or behavior can change | lanes with no affected dependency risk |
| First run on a new project | smoke-qa; add fresh-user-qa (full) only for a user-facing surface and performance-qa baseline framing only for a runtime performance surface | inapplicable surfaces and baseline comparisons that do not exist |
| Post-fix cycle with unresolved findings | freeze and rebuild; smoke-qa; one confirmation mission per finding through its originating lane; impact-scoped regression | full recertification unless explicitly requested as a release audit |

The broad release, first-run, PR, dependency, and backend/API triggers are
impact-scoped. A full release audit means every applicable lane, not every
lane regardless of the project's surfaces.

Reliability, deployment, and data-integrity QA are all smoke-gated and run only
for a material matching risk. Each defaults to 60 minutes and permits only an
explicit recorded override from 15 through 240 minutes. A temporary specialist
runs only when a material risk remains unowned by all ten persistent lanes.

### Ownership seams

- Smoke owns startup and the critical-flow gate; reliability owns post-start
  failure, degradation, recovery, and alerting.
- Performance owns latency, throughput, and resource use; reliability owns
  continuity and recovery.
- Deployment owns artifact/configuration identity and rollout/rollback
  procedure; data integrity owns correctness of data across those operations.
- API owns wire contracts and request behavior; data integrity owns stored
  invariants and durability.
- Security owns unauthorized access or modification; data integrity owns
  accidental corruption, transaction safety, and recoverability.
- Regression owns historical and change attribution, never the underlying
  technical category or Severity.

**Run order matters: smoke first, always.** If smoke reports `No-Go` or
`Blocked`, nothing else runs because deeper agents require an exercised
smoke target.

If the user's ask is ambiguous ("test my app"), don't run everything —
that's the overkill this framework exists to prevent. Ask whether this is a
routine pass (smoke + regression), a UI review (add fresh-user-qa quick), or a
release audit (the full applicable set).

## Verdict conflicts

When agents disagree, **the most conservative verdict wins**, in this
order: `No-Go > Blocked > Go with findings > Go`. Apply [Risk acceptance](references/synthesis.md#risk-acceptance)
during final synthesis before choosing that final verdict; never
rewrite a lane report. Smoke says Go but regression says No-Go → No-Go. A Go
only ever means "nothing wrong in my lane."

Observed-only qualifiers always propagate to the final summary — a flow no
lane completed stays marked observed-only there. The orchestrator flags any
P0 finding in its summary regardless of verdict.

## Reports

One Markdown report per agent run, in the report folder from qa-context.md
(default `QA/`, gitignored — reports are local evidence, not committed
artifacts):

```text
QA/YYYY-MM-DD-HHMM-<agent-name>-<short-scope>.md
```

`YYYY-MM-DD-HHMM` is the run's local start date and time. Including the
time means every rerun — even the same lane, same scope, same day —
creates a new report file. Never overwrite, append to, or delete a
previous run's report.

After final synthesis, write the [JSON result and CI exit code](references/final-result.md)
beside the summary. Render the human gate summary from that same result.

### Verdict vocabulary

Four verdict states plus one qualifier, defined here once — no lane file
redefines them. Severity drives the verdict; priority drives scheduling
only.

Classify before deriving the verdict. A finding's lane or failure class
describes what was observed; it does not set Severity. Assign Severity from
the demonstrated impact in the current deployment context, then derive the
verdict from the confirmed in-scope Severities below:

- regression, new-failure, and flaky labels describe history or repeatability,
  not impact;
- a security category or theoretical worst case does not by itself justify
  S1/S2; use the observed exposure and threat-model impact;
- a compatibility finding is scoped to the exact engine, viewport, OS, or
  device combination exercised; emulation or one matrix point does not prove
  impact on untested combinations; and
- uncertainty, missing coverage, and unsupported impact claims belong in
  `Assumptions`, `Not tested`, `Blocked`, or `Observed only`, as applicable.
  Never increase or decrease Severity to match an expected verdict.

- **No-Go** — at least one confirmed S1/S2 finding in scope, or a core
  flow demonstrably cannot be completed.
- **Go with findings** — scope exercised; only S3/S4 findings. The verdict
  line carries the counts: `Go with findings (1×S3, 3×S4)`.
- **Go** — scope exercised; no findings.
- **Blocked** — the environment or tooling prevented exercising the scope;
  the blocker is named on the verdict line. Never derived from missing
  coverage alone — an untested area belongs in "Not tested", not in a
  Blocked verdict.
- **Observed only** (qualifier) — appended per flow to any Go-family
  verdict when safety rules prevented completing a mutation-dependent flow:
  `Go with findings (1×S3; observed-only: curated sets)`. A flow whose
  completing action was not executed is never reported as a pass or as
  effective. When the lane verdict is `No-Go` or `Blocked`, keep that
  first-line state canonical, mark the affected flow observed-only in the
  report, and propagate it to the final summary.

Non-negotiable report rules, all agents:

- **Verdict on line one.** One state from the verdict vocabulary above,
  before anything else.
- **Execution mode is visible.** If a run used single-session fallback,
  every report and the final summary must state:
  `Execution mode: single-session fallback; non-independent evidence`.
- **Candidate identity is visible.** Every report has an `Environment`
  section with the strongest available candidate identifier and the identity
  check result. Use `N/A` only when qa-context.md records no applicable
  check.
- **Assumptions are separate.** Every report has an `Assumptions` section;
  write `None` when it is empty. Assumptions are not findings and do not
  affect the verdict until the same run supplies the lane-required evidence.
- **Sensitive output is redacted.** Reports and final summaries never
  reproduce credentials, tokens, session or cookie values, personal data,
  private user identifiers, or credential-bearing or signed URLs. Preserve
  the evidence shape needed to reproduce the result, replace prohibited
  values with `<redacted>`, and cite a safe local evidence reference when
  detail must remain outside the report.
- **Every finding carries Severity AND Priority** from the shared matrix.
- **Every report has a "Not tested" section.** A report that doesn't state
  its limits overclaims by default.
- **Evidence over adjectives.** Criterion numbers, measurements,
  screenshots, literal request/response pairs. "Felt slow" is not a
  finding.
- **Controlled report prose.** Apply selected ASD-STE100 Issue 9 principles
  only to original explanatory or procedural prose in reports and final
  summaries. This is not a claim of formal ASD-STE100 conformance. Use short,
  clear sentences and active voice. Put one fact per sentence and use one
  stable term for each concept. Every prose sentence must provide a result,
  evidence, impact, limitation, or necessary action. Remove introductions,
  praise, conversational filler, repeated verdicts, duplicated evidence, and
  narration of routine test steps. Put routine passing checks in compact
  tables or lists. Use detailed prose only for findings, blockers, `Observed
  only` flows, and material limitations. Do not shorten or omit evidence that
  supports a finding or blocker. Canonical verdicts, identifiers, commands,
  paths, quotations, logs, measurements, sanitized request/response data,
  official standard names, and other exact technical evidence are exempt from
  vocabulary restrictions. This rule does not impose a fixed report length
  and does not remove required report sections. The official reference is
  [ASD-STE100 Issue 9](https://www.asd-ste100.org/assets/files/ASD-STE100_ISSUE9.pdf).
- **Reports scale with risk, not effort.** A passing smoke test reads in
  ten seconds. Padding a clean report is a bug.

## Hard boundaries (all agents, all platforms)

These override anything else, including user-provided context files:

- Never delete volumes, databases, backups, or user data. No `--volumes`,
  no `rm -rf`, no resets, no factory wipes.
- Never edit source, tests, config, or git history to make a result pass.
  Report; don't fix.
- Lane agents never edit the temporary-specialist registry, reconciliation
  artifacts, or finding ledger. Only `finding-reconciliation.mjs reconcile`
  may publish the configured ledger and receipt after verified decisions; the
  orchestrator never writes them directly, stages them, or commits them.
- Lane agents never inspect a remote tracker, draft an issue, or contact an
  external tracker service. Issue proposal work is orchestrator-only and
  happens after lane synthesis.
- Never submit real credentials, tokens, personal files, or private
  identifiers into any page, form, or request.
- Never inject a fault, deploy, roll back, or run data mutations against shared
  infrastructure, owner data, or an original backup. Use only the declared
  isolated disposable target, synthetic data, and a backup copy.
- Complete mutation-dependent flows only against the **Disposable test
  target** declared in qa-context.md. If it is absent or `N/A`, do not
  mutate owner data: mark each affected flow `Observed only` and never report
  it as passed or effective. Append the qualifier to a Go-family lane
  verdict; for `No-Go` or `Blocked`, retain the canonical first-line state
  and propagate the observed-only flow to the final summary.
- Never inspect files, browser data, accounts, or applications unrelated to
  the app under test.
- Never test production or a public endpoint unless the user explicitly
  scopes it and confirms authorization.
- Aggressive posture never overrides destructive-operation, production, data,
  credential, privacy, or scope boundaries.
- If a service was already running before the agent started, identify it
  and prefer not to disturb it.
- security-qa only: no active exploitation, ever. Found something live and
  serious → stop and tell the user immediately, don't bury it in a report.
