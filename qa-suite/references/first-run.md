## First-run setup (no qa-context.md found)

Do not run any agent against an unconfirmed context, and do not silently
invent one. Offer the user two paths:

1. **"I already have a config"** — ask for the file location, verify it has
   the template's required fields (platform, run policy, commands, core
   flows, threat model), and flag any that are missing rather than
   guessing. Also verify that it declares a finding-ledger path,
   `repo_visibility`, and named components. Treat missing ledger fields as a
   configuration migration; complete and confirm them before lane dispatch.
2. **"Set it up for me"** — guided setup:
   - Copy `assets/qa-context-template.md` to the repo root as
     `qa-context.md`.
   - **Auto-discover before asking.** Read the README and build files
     (package.json, Makefile, Gradle config, compose files, etc.) and
     prefill every field they answer: platform, start commands, test
     commands, URL, dependency audit tool, and repository visibility when
     local repository metadata makes it available. Also prefill the strongest
     candidate identity check the project exposes, such as a version endpoint,
     `--version` output, deployment ID, image digest, or source revision plus
     worktree state. Never ask the user for something the repo already answers.
   - **Discover oracle inputs before asking.** Check conventional
     architecture and intent paths such as `docs/adr`, `docs/adrs`,
     `docs/architecture*`, `docs/design*`, `docs/api*`, `openapi*`,
     `swagger*`, `api/**`, `spec/**`, `design-system/**`, `tokens*`, design
     review or design spec docs, and issue or acceptance-criteria docs.
     Prefill a design review as an approved design review only when its
     status is `Approved` or `Approved with fixes`. Prefill paths that
     exist; ask only for missing oracle inputs the repo does not reveal.
   - Treat Architecture & intent inputs as source-of-truth decisions,
     contracts, and acceptance criteria, not implementation summaries.
   - **Discover issue governance before asking.** Inspect applicable
     `AGENTS.md`, README and contribution guidance, issue templates, and
     repository-visible tracker configuration. Prefill the `Issue proposal
     governance` fields only from those sources. Never derive tracker rules
     from the implementation conversation, agent memory, or private
     assumptions.
   - **Interview for the rest** — short, concrete questions, presenting
     discovered guesses as defaults to confirm rather than asking cold:
     intended audience (default to "general end user" only when the repo
     does not identify one, and record that contract-defined fallback);
     disposable test
     target for mutation-dependent flows (command, URL, seeded profile, or
     fresh-instance strategy; record `N/A` when none exists);
     candidate identity check when it was not discoverable (record `N/A` when
     the project exposes no stronger runtime or artifact identity);
     default run policy (dev vs. deployment path for routine QA); core
     user-facing flows (offer a guessed list to edit); stable named
     components derived from those flows; repository visibility when it
     was not discoverable; issue tracker, proposal-threshold additions,
     issue conventions, and read-only duplicate lookup when they were not
     discoverable; deployment model and threat model (who can
     reach this, over what network); expected realistic concurrency;
     out-of-scope infrastructure agents must never touch; any destructive
     API endpoints needing confirmation.
   - Default the ledger path to `findings.jsonl`. Resolve it from the
     repository root, reject absolute paths and `..` escapes, and run
     `git check-ignore --no-index -- <ledger-path>`. Exit status 0 means
     the path is ignored: fail loudly and choose a committed path before
     continuing. It must not resolve inside the report folder.
   - Create the ledger as an empty file when it does not exist. Never seed
     a fake finding or a comment/header row. Use
     `scripts/finding-ledger.mjs init` so canonical path, regular-file, report
     folder, and ignore rules are enforced.
   - Keep `Temporary specialist registry` at `N/A` unless the project needs a
     material question unowned by the ten persistent lanes. Existing contexts
     that omit this optional field remain valid. When the field is used, set
     its tracked repository-relative path and create the empty document with
     `scripts/specialist-registry.mjs init`; never invent an entry during setup.
   - Write the completed context, show it and the ledger for confirmation,
     and remind the user to commit both files (they are shared team state;
     the `QA/` reports and evidence folder stays gitignored). The
     orchestrator must not make the commit.

### Generate repo-local host agents (default)

After `qa-context.md` is confirmed (either path above), generate a
dedicated, repo-local smoke QA agent for each supported host format as part
of the same first-run setup — by default, not as an optional
post-confirmation step. Create both files below unless the host or project
clearly does not support that agent format (skip only the unsupported
format and say so in the setup summary), or the user explicitly declines.
The orchestration workflow still works without them, so a declined or
unsupported format is never a setup failure.

- **Claude Code** (project subagent, Markdown + YAML frontmatter): copy
  `assets/project-agent-smoke-qa.claude.md` to
  `.claude/agents/<project>-smoke-qa.md` in the target repo.
- **Codex** (custom agent, TOML): copy
  `assets/project-agent-smoke-qa.codex.toml` to
  `.codex/agents/<project>-smoke-qa.toml` in the target repo.

In both files replace every placeholder: `{{PROJECT_NAME}}` with the
kebab-cased project name from qa-context.md, `{{QA_CONTEXT_PATH}}` with the
repo-relative path to qa-context.md, and `{{REPORT_FOLDER}}` with the
configured report folder (default `QA/`). Create the `.claude/agents/` or
`.codex/agents/` directory if needed, tell the user these files are meant to
be committed alongside qa-context.md, and do not modify anything else in
those directories.

Generated agents are deliberately narrow: smoke QA only, qa-context.md
first, default run policy respected, timestamped reports/evidence only
under the configured report folder, no source/test/config/git/issue/PR
edits, non-destructive shutdown of anything they started, and disposable
local test data for any mutating action. Do not generate agents for other
lanes unless the user explicitly asks; deeper lanes should keep flowing
through the orchestrator.

### Plugin-shipped agents vs generated repo-local agents

Do not confuse the two mechanisms; they are host-specific:

- **Claude Code.** The qa-suite plugin ships ten fixed persistent-lane
  wrappers plus one generic temporary-specialist adapter in
  `.claude/agents/` (eleven adapters total, at lowest lookup priority). The
  generic adapter is not an eleventh lane and refuses invocation without the
  canonical exact-identity envelope.
  A generated `.claude/agents/<project>-smoke-qa.md` is a **project
  subagent** (higher priority, committed to the repo) that is pre-bound to
  this project's qa-context. Names never collide (`smoke-qa` vs
  `<project>-smoke-qa`), so both can coexist.
- **Codex.** qa-suite itself is a plugin **skill** (prompt instructions the
  main task follows); Codex **custom agents** are standalone TOML files
  under `.codex/agents/` (project) or `~/.codex/agents/` (personal). The
  skill's subagent orchestration does not require custom-agent files; a
  generated `.codex/agents/<project>-smoke-qa.toml` simply adds a
  directly-invokable, project-scoped smoke lane.

Use the **plugin-shipped agents** whenever the orchestrator is driving a
qa-suite run — fixed wrappers and the constrained generic adapter stay current
with the installed plugin and receive their project binding from the dispatch
prompt. Use the
**generated repo-local agents** when someone wants to invoke the smoke lane
directly without the orchestrator ("use the <project>-smoke-qa agent"),
wants the project's QA entry point versioned with the repo for the whole
team, or works in a host session where the qa-suite plugin may not be
installed. When both exist and the orchestrator is running, the repo-local
smoke agent is an acceptable dispatch target for the smoke lane when the
formal naming guard is off. With the guard enabled, use the plugin's named
smoke agent or a fresh generic child with the formal smoke routing header.
All other persistent lanes follow the usual host dispatch rules.

Setup happens once per project. Every later run finds the file and skips
straight to the workflow.
