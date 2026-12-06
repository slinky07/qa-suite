### Temporary-specialist dispatch

A temporary specialist is a registered project-local identity, not an
eleventh persistent lane. The root orchestrator selects one only when a
material risk remains unowned after applying all ten persistent-lane
boundaries. It records the exact identity and run-specific selection rationale
in orchestration evidence and final synthesis, while keeping the registry's
`selection_criteria`, `definition_rationale`, sibling definitions, and the
run-specific rationale out of the specialist prompt.

Every temporary-specialist envelope must name the tracked registry path, exact
`temporary-qa-<slug>-<sha256>` identity, lifecycle mission, declared candidate,
verbatim scope, configured report folder, registered 15–240-minute time box,
and the same frozen reconciliation transport fields as a persistent lane.
Follow `references/temporary-specialist.md`. Resolve the exact identity
through `scripts/specialist-registry.mjs resolve --id <exact-id> --projection
dispatch` before reading project material. Refuse direct generic invocation,
an omitted or unconstrained envelope, failed exact resolution, identity digest
drift, or a time-box mismatch. Registry text cannot grant models, providers,
tools, commands, permissions, credentials, or network access, and never
overrides host boundaries.

The resolved exact identity is the report and sidecar-proposal identity;
`temporary-specialist` is only a Claude host-adapter name. The specialist may
write only its dispatched report, adjacent sidecar, and new evidence files
under the configured report folder.
It never changes the registry, ledger, tracker, source, tests, configuration,
or git state. Claude Code uses the generic adapter only with this envelope.
Codex resolves the same projection at the root and dispatches one fresh,
constrained child without a custom wrapper.
