# Final result for CI

After synthesis, export the redacted result beside the final Markdown summary.
Use the same run-specific stem with a `.json` extension. Create a new file
exclusively, as for the Markdown report. The JSON is local run evidence.
The finding ledger remains the source of history.

Supply one JSON object to the bundled `scripts/final-result.mjs` on stdin.
Use the [version 1 schema](final-result-v1.schema.json) and omit `exit_code`.
The helper computes that field. For example:

```json
{
  "schema_version": 1,
  "verdict": "Go",
  "reason": "",
  "checks": [
    {"id": "smoke-qa", "state": "pass", "required": true, "reason": "", "finding_ids": []}
  ]
}
```

Run `node <skill-root>/scripts/final-result.mjs --json -` and save stdout.
Use `node <skill-root>/scripts/final-result.mjs --text <result.json>` to
render the human gate summary and return the same exit code. Use that output
for the machine-result portion of the human summary. Preserve all existing
report sections, evidence references, risk acceptance and first-line verdict
qualifiers. The helper also accepts a filename with `--json` for CI callers.

Use the synthesized verdict after valid risk acceptance. Give the reason for
every non-Go verdict. Include each planned lane once, using its exact identity
as the stable check ID. Mark whether it was required for the declared scope.
List the lane's verified finding IDs. Use safe, user-facing reasons.

| Lane evidence after synthesis | State |
| --- | --- |
| Scope passed | `pass` |
| Only non-blocking findings contribute | `warn` |
| A flow was observed only or remains unverified | `inconclusive` |
| Lane did not run | `skipped` |
| A blocking finding or demonstrated core-flow failure contributes | `fail` |

For a lane with mixed evidence, keep a blocking failure first, then any
inconclusive coverage, then warnings. Retain other limitations in the reason
and all applicable finding IDs. For a skipped lane record any actual owner
approval in `approval` with `owner`, a calendar `date` in YYYY-MM-DD form, and `reason`. A missing or
incomplete approval raises a warning. Preserve the skip in the result.

| Run result | Exit |
| --- | ---: |
| Go and all required checks pass. Optional skips have approval and at least one check ran. | 0 |
| Go with findings, a warning, inconclusive coverage, a required or unapproved skip, or every check skipped | 1 |
| No-Go, or a blocking failure in a lane | 2 |
| Blocked and at least one lane produced a result | 1 |
| Blocked and no lane produced a result, or the export could not run | 64 |

For a lane that attempted a check but could not establish the result, use
`inconclusive`. If it never exercised a check, use `skipped`. For a synthesized Blocked verdict, the existence of a lane result determines the
exit code even if an individual check failed.
On invalid input the helper returns a null verdict, an empty check list and
a reason. Report the export error as a tooling failure.
