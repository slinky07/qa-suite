# Prepare the run

2. **Load the finding ledger and choose the mission.** Read the ledger path,
   `repo_visibility`, and named components from qa-context.md, then read
   `references/finding-ledger.md`. The ledger must exist at a repo-relative,
   non-ignored path and every non-empty line must be a supported, unique
   finding row. Version 2 is canonical; a non-empty version-1 ledger remains
   valid for its original seven lane identities. Fail loudly before lane dispatch when the path is missing,
   ignored, escapes the repository, or contains an invalid row. Select only
   the rows visible to the current lifecycle mode; never inject the complete
   ledger into a lane. Enforce these checks and build the manifest with the
   dependency-free `scripts/finding-ledger.mjs` helper; do not substitute an
   ad hoc parser. Mission is `discovery` by default. Use the [post-fix
   protocol](post-fix-lifecycle.md) only for a post-fix request with unresolved `open` or `regressed`
   findings.
3. **Determine the platform** (web / android / ios / desktop) from
   qa-context.md, and read the matching file in `references/platforms/`
   **before** running fresh-user-qa, smoke-qa, performance-qa, security-qa, or
   compatibility-qa — those five have platform-specific checklists that live
   there, not in the agent files.
4. **Pick which agents to run** from the [trigger table](../SKILL.md#when-to-run-what) (or the user's
   explicit ask). A lane's existence never implies its execution. Select a
   lane only when the request, change, or project exposes its primary risk.
   Read only the selected persistent-lane files from `references/agents/`.
   Select a temporary specialist only for a material risk that none of the ten
   persistent lanes owns, and follow
   [Temporary-specialist dispatch](temporary-dispatch.md),
   `references/temporary-specialist-registry.md` and
   `references/temporary-specialist.md`. Record the exact temporary identity
   and a run-specific selection rationale, but never put that rationale, the
   registry's definition rationale, or its selection criteria in the
   specialist prompt.
   Record the affected risk or explicit request that selected each lane, and
   why an otherwise expected lane was skipped, in the orchestration record and final
   summary. Do not inject those reasons into the lane dispatch. Before any
   dispatch, run the finding-ledger helper's `preflight` for each exact
   selected identity. If a non-empty version-1 ledger cannot accept it, stop
   and print the helper's exact migration command; never migrate implicitly.
5. **Read `references/severity-priority-matrix.md`** before writing any
   finding. Every finding gets both a Severity and a Priority. Never
   redefine these scales.
6. **Freeze the selected run before smoke.** Assign one portable run ID and
   one stable execution ID, exact report pointer, and exact adjacent
   `.proposals.json` sidecar pointer to every selected execution. Freeze the
   complete candidate-bound manifest with
   `scripts/finding-reconciliation.mjs dispatch`; never add deeper lanes after
   smoke. A smoke gate changes those selected executions to explicit
   `unexecuted` records instead of making them disappear.

## Finding ledger

The finding ledger is the durable current-state model. Its matching, lifecycle
visibility, redaction, compatibility, migration, and write procedure are
defined in `references/finding-ledger.md`. The frozen version-1 schema accepts
the original seven lanes; canonical `references/finding-ledger.schema.json` is
version 2 and accepts the ten persistent lanes plus exact registry-resolved
temporary identities. Empty ledgers start at version 2. A non-empty version-1
ledger remains writable by its original lanes, but selecting a new persistent
or temporary identity stops before dispatch and prints the helper's exact
compare-and-swap migration command. Never change schema version or owning
identity through an ordinary write.

The three evidence tiers never blur:

- raw evidence is sensitive, prunable, and ignored;
- run reports are ignored, disposable narratives that are immutable once
  written;
- finding rows are committed, self-sufficient facts with stable IDs and a
  lifecycle.

The versioned reconciliation helper owns proposal inventory, completeness,
candidate validation, ledger publication, the durable receipt, and persistence
reporting. The AI orchestrator owns only component-bounded semantic decisions.
Lane agents emit one report and one adjacent proposal sidecar, and never read a
manifest outside their dispatched lifecycle scope, sibling reports, an
inventory, decisions, a receipt, or the ledger. Git history provides the audit
trail only after the human reviews and commits the exact ledger, dispatch
manifest, inventory, and receipt files.
