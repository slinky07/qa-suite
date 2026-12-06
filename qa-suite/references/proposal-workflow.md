# Prepare durable issue proposals

12. **Prepare durable issue proposals.** After evidence validation, verified ledger
    reconciliation, and duplicate matching, follow **Governance-aware issue
    proposals** below. Only the orchestrator evaluates the current run's
    eligible findings. Lanes never draft proposals or contact a tracker.

### Governance-aware issue proposals

`references/issue-proposals.md` is the normative proposal contract. Apply it
only after lane evidence is validated, findings are matched, and the finding
ledger is reconciled.

The canonical default evaluates findings that were newly created or materially
changed in the current run, are S1/S2 or P0, and have status `open` or
`regressed`. It also evaluates an `accepted` or `wontfix` finding when current
evidence voids its acceptance under [Risk acceptance](synthesis.md#risk-acceptance). Preserve the human-set
status and reason; proposal eligibility never edits them. Repository-visible
`qa-context.md` configuration may broaden the threshold. It never suppresses
the canonical default. Do not propose unchanged, `fixed`, or currently valid
accepted findings, and do not turn assumptions or ordinary observations into
tracker noise.

Existing project contexts do not require migration. Missing or `N/A` proposal
fields use the canonical threshold and portable Markdown output.

Before formatting a proposal, the orchestrator reads only project-visible
governance: applicable `AGENTS.md` files, `qa-context.md`, README and
contribution guidance, named architecture and contract documents, issue
templates, and already-accessible read-only tracker information. It does not
infer governance from the development conversation, agent memory, private
assumptions, credentials, or unavailable network services.

Use the finding ledger's stable identity and conservative matching contract to
avoid duplicates. A clear match becomes an `Existing tracked item` result,
not another draft. If tracker search is unavailable, disclose that duplicate
checking was not verified.

Put each complete redacted draft in the final synthesis and preserve the same
copyable content in a new immutable
`YYYY-MM-DD-HHMM-issue-proposals-<short-scope>.md` artifact under the
configured report folder. Use exclusive creation and add a numeric suffix on
collision. Never edit a completed lane report to add a proposal.

Preparing a draft does not authorize tracker mutation. The proposal carries
this notice:
`Draft only — no tracker mutation occurred. A separate explicit user request is required.`
Creating, editing, commenting on, labeling, assigning, closing, moving, or
otherwise mutating any tracker is a later, separately authorized workflow.
