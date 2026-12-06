## Post-fix lifecycle

This protocol is inert unless the ledger contains unresolved `open` or
`regressed` findings and the current request validates fixes. Routine runs
remain discovery missions.

### Mission modes

`mission` is neutral dispatch metadata with three values:

- **`discovery` (default)** — use the existing isolated lane context. Inject
  no finding manifest and no graduated regression corpus.
- **`confirmation`** — inject only the unresolved finding manifest selected
  for the originating lane. The mission assigns one disposition to each
  selected finding on one frozen candidate.
- **`regression`** — inject fixed findings with committed sanitized defect
  records as graduated regression testware. Select regression lanes by the
  fix's auditable impact analysis.

Visibility means not injected, not unreadable. The ledger remains
repo-visible. Mission mode, not lane identity, controls injected lifecycle
context.

### Candidate identity and freeze

Before a post-fix dispatch:

1. freeze one revision or artifact;
2. rebuild or restart the target from that frozen candidate;
3. run the optional `Candidate identity check` from qa-context.md; and
4. record the strongest available identifier: artifact or image digest,
   deployment ID mapped to source, full commit SHA plus worktree state, or
   another immutable build identity.

Source identity alone is sufficient only when the tested object is the source
tree. If the running target cannot be tied to the declared candidate, every
requested confirmation disposition is `Blocked`. Confirmation against a
moved `HEAD`, a rebuilt artifact with a different digest, or an unverified
stale process is invalid.

Every lane report has an `Environment` section that states the declared
candidate, the identity check and result, and any source, worktree, artifact,
image, deployment, or runtime identifier available. A candidate change
supersedes earlier certification evidence for synthesis. Reports remain
immutable historical evidence for their original candidate.

### Confirmation missions

Dispatch one fresh instance of each finding's originating lane. Do not create
a confirmation lane. Follow [Verbatim dispatch](lane-dispatch.md#verbatim-dispatch) for these manifest fields:

- finding ID;
- current frozen candidate;
- recorded environment;
- recorded reproduction steps;
- original expected result;
- original actual result; and
- recorded evidence reference.

For a historical `bob-qa` finding, dispatch the current `fresh-user-qa`
agent with its current contract. Freeze `bob-qa` as the confirmation
execution's lane. Keep that exact identity in the report pointer, sidecar,
and provenance. Match the existing ledger ID. A separately discovered
finding gets the current owning identity, `fresh-user-qa`. If that requires
migrating a version-1 ledger, use the explicit migration procedure and
start a new reconciliation run against the migrated ledger.

When the originating identity is temporary, resolve that exact historical ID
before dispatch. If it is missing, record `Blocked — missing temporary
specialist <exact-id>`, leave lifecycle state unchanged, and never substitute
another definition with the same slug.

The current candidate is neutral routing metadata. Copy all recorded values
verbatim from the selected row. Do not pass the development conversation, fix
explanation, fix diff, an expected verdict, or steering language.

Each mission asks only: `What is the present disposition of finding X on
candidate C?` A confirmation run may report a separate newly discovered
defect, but the orchestrator creates a new ledger entry for it. It never folds
new behavior into the selected finding's disposition.

### Confirmation dispositions

Dispositions are per-finding report states, not verdicts:

- **`Fixed`** — equivalent reproduction ran, the expected result occurred,
  and the original failure was absent.
- **`Still present`** — equivalent reproduction produced the original
  failure.
- **`Partial`** — part of the failure remains or the acceptance result is
  incomplete.
- **`Blocked`** — equivalent confirmation was impossible because the
  environment, data, candidate identity, or test basis was unavailable.

There is no `Cannot reproduce` disposition. Missing equivalence is `Blocked`,
never optimistically `Fixed`. An intermittent finding's manifest includes its
recorded repetition procedure; any recurrence is not `Fixed`. The
mutation-dependent safety cap remains canonical in [Hard boundaries](../SKILL.md#hard-boundaries-all-agents-all-platforms):
without a Disposable test target, equivalent mutating confirmation is
`Blocked`, not `Fixed`.

Reconciliation sets a row to `fixed` only from a `Fixed` disposition.
`Still present` and `Partial` remain unresolved. `Blocked` does not change the
finding's lifecycle status. A recurrence of a fixed regression check enters
the ledger as `regressed` under the matching rules. Human-controlled
`accepted` and `wontfix` statuses never change mechanically.

### Disposition synthesis

Apply the canonical verdict vocabulary; dispositions never create another
verdict system:

- any S1/S2 finding `Still present` or `Partial` → `No-Go`;
- only `Blocked` S1/S2 findings remain, with none `Still present` or
  `Partial` → `Blocked`;
- only S3/S4 findings are not `Fixed` → `Go with findings`; and
- every in-scope finding is `Fixed` → `Go`.

Exclude currently valid `accepted` and `wontfix` findings as defined by
[Risk acceptance](synthesis.md#risk-acceptance), but always list them under `Known accepted risks`.

### Supersession and impact scope

Never combine evidence from different candidate identifiers as current
certification. Mark older candidate evidence `Superseded` before synthesis
and state which evidence replaces it.

The default post-fix sequence is:

1. freeze and rebuild or restart the candidate;
2. run smoke, always;
3. run one confirmation mission per unresolved finding through its
   originating lane; and
4. run regression lanes selected by an auditable change-impact analysis.

Synthesis lists every lane that ran, every lane that was skipped, and the
impact reason. An unjustifiably narrow blast radius is a tunnel-vision risk.
Full recertification happens only for an explicit release-audit request.

The per-cycle report includes:

`Finding | Candidate | Disposition | Evidence`

`Finding` contains the ledger finding ID. `Evidence` contains a safe
lane-report or evidence reference; it does not repeat the lane evidence.
A `Fixed` finding gets one row and no added narrative.
Detailed prose is reserved for `Still present`, `Partial`, `Blocked`, or a
material limitation.
