# Reconcile and summarize the run

10. **Inventory and reconcile programmatically.** Every completed lane must
    finalize its immutable report and then its schema-valid sidecar, including
    an explicit empty `proposals` array when it found none. After smoke gating
    and every permitted dispatch, freeze the proposal inventory with the
    helper's `inventory` command and explicit `unexecuted` records. For each
    component represented in the inventory, call `review` and give the AI only
    that host-neutral task: the component's safe proposals and exact-component
    stable candidates. Resolve the whole component task together so new IDs
    can participate in same-run matching. Each decision names the task's
    canonical candidate IDs plus every new ID created for that component,
    excluding only its own new ID on a `created` decision. The AI supplies only
    a versioned draft decision envelope with `candidate_ledger: null`; it never
    reads, copies, or authors the full ledger. Call `materialize` to construct
    the complete ignored candidate ledger and finalized decision envelope
    deterministically. Call `reconcile`, then `verify`. The AI does not
    calculate completeness, ledger evolution, receipt totals, publication, or
    persistence. A
    concurrent or drifted input fails loudly. Lanes never read sibling reports
    or write inventories, decisions, receipts, or the ledger. The orchestrator
    never stages, commits, or otherwise changes git state.
11. **Synthesize, don't retest.** The orchestrator reads the completed
   reports, follows **Specialist synthesis** below, applies valid risk
   acceptance and then the most conservative verdict, names skipped lanes,
   and summarizes evidence. It does not fill gaps by performing lane QA
   itself.

### Specialist synthesis

During final synthesis, the orchestrator:

1. uses only the frozen inventory and one `review` projection at a time for
   semantic match, split, reject, or block judgment; it never injects the full
   report corpus or full ledger into that task;
2. submits only the exact version-1 draft decision envelope with
   `candidate_ledger: null`; the helper's `materialize` command copies and
   evolves the complete ledger, emits the ignored candidate ledger and
   finalized decision envelope, and those finalized artifacts alone go to
   `reconcile`; then derives completeness, finding groups, prominent risks,
   counts, publication, and persistence only from the verified receipt and
   `verify` result;
3. treats a confirmation disposition for its selected existing finding as
   lifecycle evidence, not as a second new finding, while recording separately
   evidenced different behavior as a genuinely new finding;
4. lists conflicting factual conclusions or recommendations with their
   safe, redacted supporting evidence references instead of averaging,
   silently resolving, or copying sensitive raw evidence;
5. applies valid risk acceptance and the most conservative verdict;
6. reports `durable-committed`, `pending-human-commit`, or
   `blocked-recovery-required` exactly as returned by `verify`. Until the four
   reconciliation artifacts are in one reachable commit, it states exactly
   `Ledger reconciled; persistence pending human commit` and names the ledger,
   dispatch manifest, inventory, and receipt paths and digests; schema version;
   before/after ledger digests and row counts; disposition and unresolved
   counts; prominent S1/S2 or P0 decisions; tracked and HEAD-diff state; and
   the exact files the human must review and commit; and
7. writes the final verdict on line one, presents each completed lane once in
   a compact lane-results table with its verdict, report reference, and any
   material limitation without copying lane evidence, and then writes the
   orchestrator-owned `Final assessment` (or `Final release assessment` for
   a release audit) with only material impact, limitation, or necessary
   action. It does not repeat the final verdict, lane verdicts, or evidence;
   and
8. evaluates the current run's verified findings under [Governance-aware issue
   proposals](proposal-workflow.md), then appends the resulting copyable drafts or existing-item
   references under `Issue proposals`.

Assumptions never count as findings and never affect a verdict unless the
same run supplies the lane-required evidence to confirm them. Write
`Assumptions: None` when a report has none.

Contract-defined defaults that a lane explicitly authorizes are declared test
inputs, not assumptions. Record the applied fallback where that lane requires;
do not hide it under `Assumptions` or treat it as unsupported.

### Risk acceptance

`accepted` and `wontfix` are finding statuses, not verdicts. They do not
change Severity or Priority. Both have the same effect on final verdict
computation.

A human is the only decision authority for these statuses. The human must
identify the finding, choose the status, and provide a non-empty
`status_reason` that is safe to repeat in the committed ledger and final
summary. An orchestrator may record a complete, explicit human decision only
as a mechanical transcription. It must not infer, generate, recommend,
auto-apply, renew, or clear the status or reason. A recurrence count and `P3`
never imply acceptance. The orchestrator may state neutrally that human
acceptance is available, but not present it as a way to obtain a preferred
verdict.

Apply risk acceptance during final synthesis. Do not rewrite lane reports or
hide lane findings. Exclude each currently valid `accepted` or `wontfix`
finding from the findings and Severity counts that contribute to the final
verdict. Preserve all coverage states, then apply the conservative verdict
order to what remains. Do not inject accepted status into discovery lanes.

Every final summary contains a `Known accepted risks` section. List every
in-scope `accepted` or `wontfix` finding by finding ID, status, recorded
Severity, `status_reason`, and current disposition. Mark findings that were
not exercised in the current cycle. Write `None` when none applies. A
matching `Still present` disposition is expected and does not contribute to
the verdict.

Acceptance covers only the finding as recorded. It remains valid for the
same finding at the same or lower Severity and the same or narrower affected
scope. A higher Severity voids acceptance only when current evidence
demonstrates greater impact; relabeling unchanged evidence does not. A wider
scope under the finding-ledger match rules also voids it. Uncertainty never
extends acceptance.

If current evidence describes a distinct finding under the ledger match
rules, create a separate finding and retain the original acceptance only for
its original record. If a disposition was assigned to the accepted finding
but equivalence to its recorded test basis cannot be established, acceptance
is void for that synthesis.

Voiding ends verdict exclusion. It does not authorize an agent to change the
human-set status. The finding re-enters verdict computation at its current
Severity. Keep it under `Known accepted risks`, mark it
`Acceptance void — human review required`, and state the cause. Only a human
may renew acceptance or choose another status.
