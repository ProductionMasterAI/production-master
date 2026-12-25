# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- **Cursor 3.11 (+2026-12-07 / desktop 3.34.14):** desktop CLI **3.33.23 → 3.34.14** (download API 2026-12-13); `changelog_date` **2026-11-06 → 2026-12-07**; `cli_changelog_date` **2026-11-19 → 2026-12-05**. Feature pin **3.11**. Document **Multiplayer Agents** (team service accounts; no personal secrets/skills on shared surfaces; Team Followups). No adapter / MCP registration change. Cursor-only.
### Fixed

- **README: removed the retention statement from "Data flow".** It listed default
  retention periods for the hosted service, but no default retention policy is
  published yet. The privacy policy linked in that section is the reference.
- **Docs name the console's real token page: Settings, then API Tokens.** The Claude Code token instructions (README, quick start, troubleshooting, `plugin/README.md`, `/production-master:setup` and the plugin's install prompt in `plugin.json`) sent users to "Settings, then Access tokens", but the console's Settings tab is labelled "API Tokens" (and its user menu says "API tokens"). Wording only; no behaviour change.
- **Linux: saving a token to the keychain no longer hangs.** `secret-tool store` reads the secret from stdin, but `linuxStore` used async `execFile` with an `input` option, which async `execFile` ignores (only the `*Sync` variants honour it). `secret-tool` therefore waited forever for a secret that never arrived. `plugin-core`'s keychain now spawns `secret-tool` and writes the secret to its stdin, which still keeps it off argv and out of `ps`. A failed store now rejects with `secret-tool`'s stderr. Tests check that the secret reaches stdin and that the error path rejects.

### Security

- **Major dev-tooling upgrade: `vitest` and `@vitest/coverage-v8` 3.2.7 → 4.1.12.**
  Clears every open development-scope Dependabot alert: `@vitest/mocker`
  (GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8), `vite` 7.3.6 → 8.3.8 (via
  vitest), `source-map-js` 1.2.1 → 1.2.4, and `brace-expansion`, `glob` and
  `minimatch`, which vitest 4's coverage provider no longer pulls in at all.
  The `tinypool` `overrides` entry is removed — vitest 4 doesn't depend on
  it. `npm audit` goes from 9 vulnerabilities (3 high) to 0. Vitest 4's V8
  coverage counts functions differently (AST-aware remapping), which dropped
  measured function coverage to 80.17% for the same code; the floors stay
  where they were (functions 84%) and new unit tests cover the Linux and
  Windows keychain backends, the Node SSE connector, and the Cursor/OpenCode/
  Codex host adapters' UI-event and URL wiring, bringing functions to 84.8%.
  Development tooling only; nothing shipped in the plugin changes.
- **`tinypool` (dev dependency, via `vitest`) 1.1.1 → 2.2.0.** Fixes the
  critical advisories GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr. Every
  `vitest` 3.x release pins `tinypool@^1.1.1`, so the fix is an npm
  `overrides` entry (`"tinypool": "^2.1.2"`) rather than a vitest major
  bump. Development tooling only; nothing shipped in the plugin changes.

### Removed

- **`permissions.blockReadsOutsideWorkingDirectories` is no longer set in
  `.claude/settings.json`.** It made Claude Code ask before every shell
  command whose reads it can't check (`sed -i`, `cd`+`git` chains, `xargs`),
  even in `bypassPermissions` mode, so unattended sessions kept stopping for
  approval. Set it in your user or `.claude/settings.local.json` settings if
  you want the guard for your own sessions.

### Changed

- **CI: the Gemini PR review is skipped when the org variable `PM_GCP_ENABLED` is `false`.**
  GCP billing is off (2026-11-17), so the Vertex AI call can't succeed. Unset means enabled;
  to restore, set `PM_GCP_ENABLED=true` or delete the variable. The review job is non-gating
  and not a required check, so skipping it does not block merges. CI only.
- **Cursor 3.11 (+2026-11-06 / desktop 3.33.23):** desktop CLI **3.32.10 → 3.33.23** (download API 2026-12-06). Feature pin **3.11** / **2026-11-06**; CLI changelog still **2026-11-19**. Document **3.33** Agents Window chat-import skip-on-timeout (IDE notes still through **3.31**) and Cloud Agent week-of-2026-11-09 controls (per-env MCP allowlists, Always create PRs, `network-info`, Slack MCP sign-in). No adapter / MCP registration change. Cursor-only.
- **Cursor 3.11 (+2026-11-06 / desktop 3.32.10):** desktop CLI **3.31.15 → 3.32.10** (download API 2026-11-29); `cli_changelog_date` **2026-11-17 → 2026-11-19**. Feature pin **3.11** / **2026-11-06**. Document IDE + Agents Window notes through **3.31** and CLI 2026-11-19 (keyring, update checksums, rules YAML comments). No adapter / MCP registration change. Cursor-only.
- **Cursor 3.11 (+2026-11-06 / desktop 3.31.15):** desktop CLI **3.30.14 → 3.31.15** (download API 2026-11-22); `cli_changelog_date` **2026-08-26 → 2026-11-17**. Feature pin **3.11** / **2026-11-06**. Document IDE notes through **3.30** and CLI delta (prompt hooks, `privateTmp`, MCP description search). No adapter / MCP registration change. Cursor-only.
- **Claude Code 2.1.318 → 2.1.322:** `.claude-code-version` advances to **2.1.322** (covers 2.1.319, 2.1.321, 2.1.322 — 2.1.320 was never published). Reviewed line by line against this repo's scope boundary; nothing adopted or required — see [Platform support](docs/user/platform-support.md) for the full note.
- **Claude Code 2.1.322 → 2.1.327:** `.claude-code-version` advances to **2.1.327** (covers 2.1.323, 2.1.325, 2.1.326, 2.1.327 — 2.1.324 was never published). Adopts `engines["claude-code"]` in `plugin.json` (see Added, below); everything else in the delta is reviewed and ruled not applicable or already covered automatically — see [Platform support](docs/user/platform-support.md) for the full note.
- **Claude Code 2.1.327 → 2.1.332:** `.claude-code-version` advances to **2.1.332** (covers 2.1.328–2.1.332). No manifest or settings change; documents two behaviors in `docs/user/troubleshooting.md` — the backgrounded-session MCP task tracking fix doesn't cover this plugin's `http` server since it sets an `Authorization` header, and `/mcp` now surfaces the hosted service's own error message on an auth failure — plus a heads-up for admins who add this repo as a managed marketplace about `extraKnownMarketplaces` auto-update defaulting on from 2026-11-30. Everything else in the delta is reviewed and ruled not applicable or already covered automatically — see [Platform support](docs/user/platform-support.md) for the full note.
- **Claude Code 2.1.332 → 2.1.345:** `.claude-code-version` advances to **2.1.345** (covers 2.1.333–2.1.345). No manifest or settings change; documents in `docs/user/troubleshooting.md` that an invalid managed `sandbox` setting now restricts commands or stops Claude Code from starting (2.1.345). `claude plugin validate --strict` passes on the plugin and the marketplace (the plugin has no `bin/` directory). Everything else in the delta is reviewed and ruled not applicable or already covered automatically — see [Platform support](docs/user/platform-support.md) for the full note.
- **CI: the Python SDK tests run on `ubuntu-24.04`.** `ubuntu-latest` moved to Ubuntu 26.04,
  where `actions/setup-python` has no Python 3.9 build, so the `python-sdk (3.9)` leg failed on
  every pull request. Pinning the job to 24.04 keeps testing the SDK's declared floor
  (`requires-python = ">=3.9"`) and the `python-sdk (3.9)` check. CI only.
- **Cursor 3.11 (+2026-11-06 / desktop 3.29.9):** advance pins; document Voice Chat (≠ dictation) and Live Apps as orthogonal to the thin-client IP boundary. Feature pin remains **3.11**. Cursor-only.

### Added

- **Docs: skills served by the hosted service (Claude Code 2.1.332+).** The hosted
  service now publishes a skill over its existing MCP endpoint through the MCP
  Skills extension. In Claude Code 2.1.332 or later it appears in the `/` menu as
  `plugin_production-master_production-master:<skill>` (or `<server>:<skill>` for a
  directly added server). `docs/user/platform-support.md` now covers the naming,
  the supported and unsupported surfaces and plans, the managed
  `disableDirectMcpSkills` setting, and what you see on hosts without the extension.
  The plugin ships no skill files and `plugin.json` is unchanged; the earlier
  "reviewed, not applicable" note for 2.1.332 is replaced.
- **CI: a pin cannot move without the CHANGELOG describing it.**
  `scripts/check-version-pin-docs.mjs` (already run by the `ci` workflow) now also
  requires a bullet under `## [Unreleased]` (or the newest released section) that
  names "Claude Code" and the exact version in `.claude-code-version`, and one that
  names "Cursor" and the exact `desktop_cli` build in `.cursor-version`. A later
  pin-only commit on a PR whose entry still names the earlier version now fails.
  Tests in `tests/check-version-pin-docs.test.ts`. CI only; nothing shipped changes.
- **`plugin.json` declares `engines.claude-code` (Claude Code 2.1.323).**
  Claude Code 2.1.323 added `engines["claude-code"]` to the plugin manifest
  schema: a plugin outside its stated range is not installed, updated, or
  loaded, and install/update pick the newest version that fits. This
  plugin had declared no floor; [`plugin/.claude-plugin/plugin.json`](plugin/.claude-plugin/plugin.json)
  now sets `"engines": {"claude-code": ">=2.1.83"}` — the version that
  added external, keychain-backed prompting for `sensitive: true`
  `userConfig` values, which this plugin's `api_token` setting and its
  `http` MCP server's templated `Authorization` header both depend on.
  `plugin.json` version bumps to **0.2.1**. See [Platform
  support](docs/user/platform-support.md) for the full note.
- **Stricter plugin-folder guard.** `npm run check:plugin` now fails on any
  local code in `plugin/` and on missing directory-readiness metadata, with
  these rule codes: `LOCAL_CODE_BIN`, `LOCAL_CODE_FILE_TYPE`,
  `LOCAL_CODE_TOOL_GRANT`, `LOCAL_CODE_HOOK`, `LOCAL_CODE_LSP`,
  `LOCAL_CODE_MONITOR`, `LOCAL_CODE_WORKFLOW`, `LOCAL_CODE_SETTINGS`,
  `LOCAL_CODE_MCP` (which also refuses an MCP `headersHelper` and `.mcpb`/`.dxt`
  bundles), `USER_CONFIG` and `PRIVACY_URL_MISSING`. It runs only the folder check; the bundle build
  and drift check are gone.
- **Logins refresh themselves and `/logout` revokes them** (service#1691;
  needs service v1.7, edge-api `/oauth/token` refresh grant). The device-code
  login now stores the rotating refresh token the service issues, and
  `PluginRuntime` and `pmctl` refresh the 15-minute access token whenever
  under 5 minutes remain, so a login lasts up to the service's 30-day cap
  instead of 15 minutes. A refresh is single-flight in-process and across
  processes (a lock file shared by the IDE plugin and `pmctl`, which share the
  OS credential store), because the service treats a second use of a refresh
  token as replay and revokes the whole login. A refused refresh
  (`invalid_grant`) wipes the stored session and asks for `/login`. `/logout`
  (and the new `pmctl logout`) calls `POST /v1/oauth/revoke` and wipes the
  local session even when the revoke fails. New plugin-core exports:
  `TokenRefresher`, `FileRefreshLock`, `createRefreshLock`,
  `ReauthRequiredError`.
- **The device-code start honours `429 rate_limited` + `retry-after`**
  (service#1744): it waits the advertised seconds and starts again, up to
  three attempts, and reports the wait when it is over a minute.
  `HttpResponse` gains optional, lower-cased `headers`.

- **Plugin directory readiness — the plugin is now the self-contained
  [`plugin/`](plugin/) folder** (#84, #85, #86, #88). Submit it to the Claude
  plugin directory with **Plugin path = `plugin`**. It carries the manifest,
  the five commands, a 1024×1024 PNG icon, and
  [`plugin/bin/production-master.mjs`](plugin/bin/production-master.mjs) — a
  readable, generated bundle of `adapter-claude-code` + `plugin-core` (~63 KB,
  `node:*` imports only) built by `npm run build:plugin`. New
  `npm run check:plugin` (in CI) fails on bundle drift and on every finding
  that held v0.1.1: a `package.json`/lockfile in the plugin, broad
  `allowed-tools`, credential env reads, download-and-run commands, a missing
  icon, binary or >256 KiB files. Mutation-tested in
  `tests/check-plugin-folder.test.ts`.
- **New `verify` skill, run automatically before each commit (Claude Code
  2.1.286).** 2.1.286 tells Claude to run a project or user skill named
  `verify` right before committing (skipped for docs-only and tests-only
  commits). New
  [`.claude/skills/verify/SKILL.md`](.claude/skills/verify/SKILL.md) runs
  this repo's build/test/lint gate; the existing
  [`run-production-master`](.claude/skills/run-production-master/SKILL.md)
  skill is unchanged and remains the full pre-PR gate (clean install,
  build, test, lint, manifest validation). See [Platform
  support](docs/user/platform-support.md) for the full note.
- **`AGENTS.md` added as this repo's auto-loaded project instructions
  (Claude Code 2.1.277).** This repo has no `CLAUDE.md`. Claude Code
  already auto-loads `.claude/rules/constraints.md`; new root
  [`AGENTS.md`](AGENTS.md) is the 2.1.277 fallback surface and a shared
  convention other agent tools read, so the scope boundary and the other
  hard constraints are visible beyond Claude Code's rules loader, linking
  to `constraints.md` for full detail. See [Platform
  support](docs/user/platform-support.md) for the full note.
- **`syncClaudeAiSkills` / `syncClaudeAiPlugins` set to `false` in
  `.claude/settings.json` (Claude Code 2.1.275).** Claude Code now syncs a
  person's own claude.ai skills/plugins into terminal sessions by default;
  both are now explicitly disabled here so every contributor's session on
  this public, scope-bounded repo sees the same reviewable tool surface
  regardless of what is enabled on their own account. See [Platform
  support](docs/user/platform-support.md) for the full note.
- **Red `main` now escalates to a tracked issue.** New
  `.github/workflows/main-red-escalation.yml`: when `CI` fails on a push to `main`, it opens
  (or comments on) one reused issue titled `main is red: CI`, and closes it on the next green
  run. It acts only on the newest push run on `main`, so overlapping runs finishing out of
  order cannot close a newer failure's issue or open a stale one.
- **README: new "Data flow" section.** States where the plugin and the hosted
  service send data, how long evidence is retained, and links the privacy policy.

### Changed

- **BREAKING for Claude Code users (plugin v0.2.0): the plugin is now a
  remote MCP connection with an access token, and ships no local program.**
  The Claude Code plugin directory refuses local code from organizations that
  are not Verified, so `plugin/` now declares one remote MCP server,
  `production-master`, at `https://api.productionmaster.dev/v1/mcp`, and
  Claude Code asks for a Production Master access token (created in the
  console under Settings, then Access tokens) when you install or enable the
  plugin. The token is stored in your OS credential store. The four commands
  (`/production-master:setup`, `:investigate`, `:connect`, `:update`) are
  prompt-only and pre-approve no tools, so Claude asks before each call.
  The MCP server has no tool that approves or rejects a proposed action, so in
  Claude Code you approve or reject on the investigation's page in the console;
  `/production-master:update` lists what is waiting. No Node.js is needed. The device-code login, keychain session and
  service-URL setting no longer apply to the Claude Code plugin; the Cursor,
  Codex and OpenCode adapters and `pmctl` are unchanged. Needs the service's
  user-scoped MCP endpoint, which is not live yet.

- **The device-code login no longer sends `scope`.** The plugin's
  `read-investigation`/`write-investigation`/`approve-action` are MCP-session
  scopes, not service OAuth scopes, so a login narrowed to them was pinned to
  nothing and refused on identity-only routes (`403 insufficient_scope`). An
  omitted `scope` gives the login the user's own live roles. The vendored
  `edge-api-v1.yaml` is re-synced to the service's v1.7.0 `/oauth/token`,
  `/oauth/revoke` and `OAuthError`.
- **Claude Code plugin layout and permissions** (#84, #88). The marketplace
  entry's `source` is now `./plugin`, so the repo-root `package.json` +
  lockfile, `docs/`, `sdk/` and `scripts/` are no longer part of the plugin
  (Claude Code no longer runs `npm ci` on install). Commands moved to
  `plugin/commands/`; each runs one line,
  `node ${CLAUDE_PLUGIN_ROOT}/bin/production-master.mjs <command>`, and
  pre-approves only that — `allowed-tools: Bash` became
  `Bash(node ${CLAUDE_PLUGIN_ROOT}/bin/production-master.mjs <command>:*)`.
  Plugin manifest version 0.1.2.
- **The Claude Code CLI no longer reads `PM_ACCESS_TOKEN`** (#88). A bearer
  token is accepted only as an explicit `--token`; headless and CI callers use
  `pmctl` or the Python SDK. The public service URL is now the built-in default
  (`--service` / `PM_SERVICE_URL` still override it), and `--help` exits 0.
- **Cursor 3.11 (+2026-10-20 / desktop 3.27.22):** advance `changelog_date` **2026-10-16 → 2026-10-20**; desktop CLI **3.27.12 → 3.27.22**. Document **Agent SDK** GA (orthogonal to thin-client IP boundary). Feature pin remains **3.11**. CLI still **2026-08-26**. Cursor-only.
- **Claude Code currency (2.1.312 → 2.1.318).** `.claude-code-version`
  advances to **2.1.318**, covering 2.1.314, 2.1.316, 2.1.317, and 2.1.318
  (2.1.313 and 2.1.315 were never published as separate entries).
  Registration, sandboxing configuration shape, and command-argument
  handling are unchanged. Nothing in this delta is adopted or closes a real
  gap in this repo's own rules: `permissions.blockWritesOutsideWorkingDirectories`,
  the Agent SDK `onFailure: "block"` hook option, pooled group budgets,
  `CLAUDE_CODE_SUBAGENT_EFFORT`, fast-mode deprecation for Opus 4.8, idle
  compaction, and the email-address network-send check are all host-side
  settings, mod, subagent, or org/gateway-admin surface this repo defines
  none of (constraint #4). The `claude plugin validate` custom-named
  marketplace file fix (2.1.318) doesn't apply either — this repo's
  manifest is already named `marketplace.json`. This run's installed
  `claude` CLI reports `2.1.318`, matching the changelog's newest published
  entry exactly. `claude plugin validate .claude-plugin/marketplace.json`
  and `claude plugin validate plugin/.claude-plugin/plugin.json` were
  re-run on the live CLI: both still pass. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.
- **Claude Code currency (2.1.306 → 2.1.312).** `.claude-code-version`
  advances to **2.1.312**, covering 2.1.307 through 2.1.312 (six releases).
  Registration, sandboxing configuration shape, and command-argument
  handling are unchanged. Nothing in this delta is adopted or closes a real
  gap in this repo's own rules: fork-subagents-launched-together,
  worktree-create's no-on-demand-fetch change, `Monitor` tool provider
  expansion, the `-1m` model-suffix drop, and the subagent
  `autoCompactWindow` lower-bound fix and raised hook-concurrency cap are
  all hook-, mod-, subagent-, or model-call-shaped surface this repo defines
  none of (constraint #4). The HTTP-MCP double-dispatch fix (2.1.307) is not
  applicable here either — this plugin registers via `/plugin install`,
  never an `.mcp.json` server for Claude Code — but is flagged as directly
  relevant to `production-master-mcp`, which runs an HTTP MCP transport.
  Also noted: this run's installed `claude` CLI reports `2.1.316`, ahead of
  the changelog's newest published entry (2.1.312), so the pin tracks the
  changelog rather than the local binary. `claude plugin validate .` and
  `claude plugin validate .claude-plugin/plugin.json` were re-run on the
  live CLI: both still pass. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Codex 0.166.0:** pin-only bump in `.codex-version` (from 0.165.0), tracking Codex's published changelog (2026-10-29); not a live validation run. `codex doctor --network-only` is the preferred native network diagnostic; no adapter or registration change.
- **Codex 0.164.0:** native `/presets`, inline `/model` and `/permissions` arguments, enterprise MCP account-grant/OAuth sign-in and credential masking for remote commands, session compaction/recovery, Windows proxy authentication, and macOS sandbox path protections. Local stdio MCP registration and device-code login unchanged. No plugin code change.
- **Cursor 3.11 (+2026-10-16 / desktop 3.27.12):** bump desktop CLI pin **3.25.9 → 3.27.12** (stable download API 2026-10-23). Feature pin remains **3.11** / **2026-10-16**. Document IDE **3.26** (resumable agents after extension-host crash; sticky Always Run with `permissions.json`) and **3.27** (`parent_agent_id` on subagent hooks; Mermaid preview controls; Reduce Motion; encoding fixes). No plugin code or MCP registration change. Cursor-only; other platform nightlies untouched.
- **Claude Code currency (2.1.300 → 2.1.306).** `.claude-code-version`
  advances to **2.1.306**, covering 2.1.301 through 2.1.306 (2.1.301 and
  2.1.302 shipped together; 2.1.303 published no itemized entries).
  Registration, sandboxing configuration shape, and command-argument handling
  are unchanged. Nothing in this delta is adopted or closes a real gap in
  this repo's own rules: the `.catch`-on-throw-or-timeout mod-hook semantics,
  fork-subagent default-on, `-p`/SDK default-permission-mode change, a mod's
  `tool.check` `decider`/`isReadOnly` fields, the hooks/skill-source caps,
  `sandbox.allowNestedUserNamespaces`, and the narrower `allowedMcpServers`
  filter are all hook-, mod-, or managed-settings-shaped surface this repo
  defines none of (constraint #4) — it registers for Claude Code as five
  plain Bash-only slash commands, nothing deeper. The stdio MCP
  protocol-2026-07-28 "no tools" display fix (2.1.301/2.1.302) is likewise
  not applicable — this plugin defines no `.mcp.json` server for Claude Code.
  Everything else — the `claude -p` cloud-session "Not logged in" fix and the
  MCP-tools-heavy "prompt is too long" fix (2.1.306), and the rest of the
  host-side reliability work — applies automatically with no config change.
  `claude plugin validate .` and `claude plugin validate
  .claude-plugin/plugin.json` were re-run on the live 2.1.306 CLI: both still
  pass. See [Platform support](docs/user/platform-support.md) for the full
  per-item review.

- **Cursor 3.11 (+2026-10-16 / desktop 3.25.9):** advance `changelog_date` **2026-09-23 → 2026-10-16**; desktop CLI **3.24.12 → 3.25.9** (stable download API 2026-10-18). Public feature pin remains **3.11**. Cover date-only changelog: **Remote Control** for local agents (2026-10-06), **Origin App Marketplace** (2026-10-13), and **Cloud Agent canvases + Environments API + 300-repo / 5× faster environments** (2026-10-16). CLI still **2026-08-26**. Cursor-only; other platform nightlies untouched.

- **Cursor desktop pin 3.23.12 → 3.24.12** (feature changelog still 3.11 / 2026-09-23). Document IDE 3.24 hook correlation, auto-review risky-delete approval, cloud-agent OOM recognition, and MCP OAuth hosted callback for thin-client operators.

- **Cursor 3.11 (+2026-09-23 / desktop 3.23.12):** bump desktop pin **3.22.7 → 3.23.12** (stable download API 2026-10-01; public feature changelog still **3.11** / **2026-09-23**). Document desktop **3.23** team/org MCP allowlists, service tokens, Origin MCP endpoint, xAI linking; note removal of applying team marketplace **Required** plugins. Feature pin remains **3.11**. CLI still **2026-08-26**. Cursor-only; other platform nightlies untouched.

- **Cursor 3.11 (+2026-09-23 / desktop 3.22.7):** advance `changelog_date` **2026-09-10 → 2026-09-23**; desktop CLI **3.21.13 → 3.22.7** (stable download API). Document Cursor **Security Review** + **Rollouts** (Teams/Enterprise Automations; `/review-security` pre-push). Feature pin remains **3.11**. CLI still **2026-08-26**. Cursor-only; other platform nightlies untouched.

- **Claude Code currency (2.1.293 → 2.1.300).** `.claude-code-version`
  advances to **2.1.300**, covering 2.1.294, 2.1.295, 2.1.296, 2.1.299, and
  2.1.300 (2.1.297 and 2.1.298 were never published as separate entries).
  Registration, sandboxing configuration shape, and command-argument
  handling are unchanged. Nothing is adoptable as a one-line config change
  this round. Documented: a Bash permission-check bypass via a
  `BASH_ARGV0=...` prefix (2.1.296, closing a further gap in this repo's
  `Bash(git push --force *)`/`Bash(git push -f *)` deny rules); a macOS
  sandbox symlink-real-location read/write bypass (2.1.299, closing a
  further gap in the credentials-file-symlink protection story); a
  skill/command display-name spoofing gap via hidden/direction-changing
  characters (2.1.299, relevant to this public fork-PR-driven repo's
  `commands/` and `.claude/skills/`); and a Windows `claude plugin install`
  fix that retries a bare `owner/repo` source's clone over HTTPS with no
  GitHub SSH key configured (2.1.296, exactly how this plugin is installed)
  — now noted in [Quick Start](docs/user/quick-start.md). `claude plugin
  validate`'s new README-install-line advisory (2.1.295) needs no change —
  [README.md](README.md) already has one. Everything else — the hooks/mods/
  MCP-server/gateway/OTel/Workflow/Cowork/Artifact/self-hosted-runner
  additions across 2.1.294–2.1.300 — is either a managed-org/gateway/model/
  mods surface constraint #4 rules out or applies automatically with no
  config change. See [Platform support](docs/user/platform-support.md) for
  the full per-item review.

- **Claude Code currency (2.1.286 → 2.1.293).** `.claude-code-version`
  advances to **2.1.293**, covering 2.1.287–2.1.293 (all seven published as
  their own entries). Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. Adopted: the `claude plugin
  install --marketplace <source>` CLI flag (2.1.292), now shown in [Quick
  Start](docs/user/quick-start.md) as a terminal alternative to the existing
  in-session one-liner. Documented: the symlink-write-now-prompts fix
  (2.1.287) and the Bash-deny-rule environment-variable-prefix bypass fix
  (2.1.289) — the second closes a real gap in this repo's own `Bash(git push
  --force *)`/`Bash(git push -f *)` deny rules — both in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code).
  `claude plugin validate`'s 2.1.290 additions (gating-hook/`.catch`
  reporting) were re-run on 2.1.293: both manifests still pass, with nothing
  new for them to catch. Everything else — Claude Mods (2.1.287, a real but
  not-yet-adopted new plugin surface; see Future opportunities in the
  tracking PR), Claude Haiku 5.5 and the new default Haiku model, the
  `Agent` tool `effort` parameter, and the rest of the gateway/OTel/mod
  additions — is either a managed-org/gateway/model/mods surface constraint
  #4 rules out or applies automatically with no config change. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.281 → 2.1.286).** `.claude-code-version`
  advances to **2.1.286**, covering 2.1.282–2.1.286 (all five published as
  their own entries). Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. Adopted: the new `verify` skill
  above. Documented: as of 2.1.284, a plugin's `allowed-tools` frontmatter
  (all five of this plugin's `commands/` declare `allowed-tools: Bash`) no
  longer pre-approves that tool under an organization's managed
  `allowManagedPermissionRulesOnly` policy unless the source is official or
  vouched for — noted in
  [Troubleshooting](docs/user/troubleshooting.md#mcp-registration-issues).
  `/doctor prompt-audit` (2.1.283) was attempted and is unavailable in this
  environment (its bundled `claude-api` skill hand-off isn't available
  here); reviewed by hand instead, with nothing to fix. `claude plugin
  validate`'s 2.1.283 checks (plugin/marketplace name validation,
  `outputStyles`/`themes`/`monitors`/`lspServers` path checks, the
  `claude plugin details` MCP-server-count fix) were re-run on 2.1.286: both
  manifests still pass, and this repo declares none of the newly-checked
  optional fields. Everything else — Claude Sonnet 5.5 and the new default
  Sonnet model, `claude plugin configure`/bundled-`.mcpb` config, the Claude
  apps gateway additions, and the rest of the host-side reliability/UI work
  across 2.1.282–2.1.286 — is either a managed-org/gateway/model surface
  constraint #4 rules out or applies automatically with no config change.
  One item is adopted as documentation: 2.1.302's fix for `claude plugin`
  subcommands exiting before a queued settings/config write finished (an
  install that looked successful but lost the registration), and for
  git-sourced plugins showing version "unknown" under git's reftable
  format, is now called out in the quick start and troubleshooting pages.
  See [Platform support](docs/user/platform-support.md) for the full
  per-item review.

- **Claude Code currency (2.1.278 → 2.1.281).** `.claude-code-version`
  advances to **2.1.281**, covering 2.1.280 and 2.1.281 (2.1.279 was never
  published as a separate entry). Registration, sandboxing configuration
  shape, and command-argument handling are unchanged. Nothing here is adopted
  as a config change; two 2.1.280 fixes are documented in [Platform
  support](docs/user/platform-support.md) because they land on this repo's
  own plugin-install and skill surface (an `installed_plugins.json`
  commit-loss bug after `marketplace update` on a GitHub-repo-sourced
  plugin — exactly how this plugin is installed — and a `manifest.json`
  name-collision bug that could wrongly trash an existing skill, relevant to
  this repo's one skill,
  [`run-production-master`](.claude/skills/run-production-master/SKILL.md)).
  2.1.281 was checked against the repo: `claude plugin validate` (now with
  MCP-server and unquoted-`${CLAUDE_PLUGIN_ROOT}` checks) passes on both the
  marketplace and plugin manifests, and `"attribution": false` is
  deliberately not adopted — `.claude/settings.json` keeps the object form
  because the repo wants a commit trailer and older CLIs skip a file holding
  the boolean. Everything else — Opus 5.5 and the new Pro/Team-Standard
  default model, `CLAUDE_CODE_MAX_MCP_DESCRIPTION_LENGTH`, the
  `hook_execution_complete` OTel event, MCP URL-mode elicitation, `--agents`
  file paths, `sandbox.network.allowLocalBinding`, the auto-mode/dangerous-`rm`
  changes, self-hosted-runner system-prompt files, the Claude apps gateway
  keys, the `unpkg.com` Artifact change, and the
  VSCode/Claude-Code-on-the-web/Claude-Tag sections — is either a
  managed-org/gateway/Cowork/Artifact/self-hosted-runner surface constraint
  #4/#5 rules out or host-side work with no hook into this repo's five
  Bash-only commands. See [Platform support](docs/user/platform-support.md)
  for the full per-item review.

- **Claude Code currency (2.1.274 → 2.1.278).** `.claude-code-version`
  advances to **2.1.278**, covering 2.1.275, 2.1.277, and 2.1.278 (2.1.276
  was never published as a separate entry). Registration, sandboxing
  configuration shape, and command-argument handling are unchanged. Three
  items are adopted (the two `Added` entries above, plus a `/plugin install
  --marketplace` one-liner in [Quick Start](docs/user/quick-start.md)); the
  removed `TaskOutput` tool (2.1.277) needed a compatibility check — this
  repo's five commands never referenced it, so no migration was required.
  Everything else — the gateway egress-boundary env var and upstream
  `headers:` map, auto mode's server-side classifier default and
  `CLAUDE_CODE_AUTO_MODE_SERVER=0`, the send-now key, the plugin/marketplace
  secret-leak and `marketplace update` deletion-on-failure fixes, and the
  Grep/Glob/Write/Edit/plugin/sandboxed-Bash reliability fixes — is either a
  managed-org/gateway/Bedrock/Vertex/Foundry/Enterprise surface constraint
  #4 rules out or host-side UI/reliability work with no hook into this
  repo's five Bash-only commands. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Cursor 3.11 (+2026-09-10 / desktop 3.21.13):** bump desktop CLI pin **3.20.17 → 3.21.13** (download line 2026-09-18; feature **3.11** / date **2026-09-10** unchanged). Advance `cli_changelog_date` **2026-08-11 → 2026-08-26** (CLI persistent sessions `agent persist` / `/detach`; hibernated worker wake). No adapter / `.cursor/mcp.json` change required. Cursor-only; other platform nightlies untouched.

- **Claude Code currency (2.1.273 → 2.1.274).** `.claude-code-version`
  advances to **2.1.274**, a single release. Registration, sandboxing
  configuration shape, and command-argument handling are unchanged. Nothing
  in this delta is adopted: the fix for stuck retry loops on `tool_use_id`
  errors is general reliability that benefits automatically, and everything
  else — the MCP HTTP+SSE/Streamable-HTTP-timeout/`listChanged` fixes,
  `CLAUDE_CODE_MCP_STARTUP_WAIT_MS`, the Bedrock/Vertex/Foundry/telemetry-
  disabled MCP-client-v2 default, leaner `/code-review` prompts, the OTel
  `effort`/`managed_settings_resolved` additions, hook-driven `/goal`
  compaction, `claude agents` flag loss after auto-update, and
  subagent/Bedrock/Vertex/Foundry model mismatches — needs an `.mcp.json`
  server, hooks, subagents, or a gateway/Bedrock/Vertex/Foundry session of
  this repo's own, none of which exist here (constraint #4). See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.272 → 2.1.273).** `.claude-code-version`
  advances to **2.1.273**, a single release. Registration, sandboxing
  configuration shape, and command-argument handling are unchanged. One
  2.1.273 fix — a Bash command the permission checker can't fully analyze
  could still skip the `permissions.blockReadsOutsideWorkingDirectories`
  prompt — is now called out in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code),
  widening the same guarantee the 2.1.271 compound-command fix already
  documented there. Most of 2.1.273's published "New Features" list is a
  verbatim republish of 2.1.271's, already reviewed and ruled not
  applicable in the entry below; genuinely new this release — gateway hint
  headers, an MCP-server-disconnect notification, and forking a
  `--remote-control` session — needs a gateway, an `.mcp.json` server, or a
  Remote Control session of this repo's own, none of which exist here
  (constraint #4). The reverted 2.1.268 `Read()`/`Edit()`-deny-on-Bash-line
  change doesn't apply either — this repo sets no `Read()`/`Edit()` deny
  rules. Everything else in 2.1.273 is host-side UI/reliability work, or a
  managed-org/gateway surface, with no hook into this repo's five
  Bash-only commands. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.270 → 2.1.272).** `.claude-code-version`
  advances to **2.1.272**, covering 2.1.271 and 2.1.272. Registration,
  sandboxing configuration shape, and command-argument handling are
  unchanged. No new setting is adopted, but two 2.1.271 fixes land on
  surface this repo already documents and are now called out in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code):
  a stale `.git/config.lock` that could break `git checkout -b`/`git push
  -u`/`git config` for the rest of a session on Linux (this repo's
  allow-listed `git checkout`/`git branch`/`git push origin` commands), and
  a compound-Bash-command (`cd`+`git`, subshell, two directory changes) gap
  in the `permissions.blockReadsOutsideWorkingDirectories` prompt this repo
  already sets in
  [`.claude/settings.json`](.claude/settings.json). Per-command
  `allowed_domains` for auto-mode sandboxed Bash (2.1.271) is documented as
  informational — it narrows the same `api.productionmaster.dev` network
  allowlisting this repo's docs already cover, but needs no
  `.claude/settings.json` change. Everything else — `omitClaudeMd` agent
  frontmatter, Remote fast mode, the `modelPricing` multiplier,
  self-hosted-runner and Cowork/Workflow/Artifact/MCP-as-client changes, and
  2.1.272's undetailed "bug fixes and reliability improvements" — is either
  a managed-org/model-calling/Cowork/Workflow/self-hosted-runner surface
  this repo's constraints rule out or host-side UI/reliability work with no
  hook into this repo's five Bash-only commands. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

### Added

- **`bashEditDiffEnabled` set in `.claude/settings.json` (Claude Code
  2.1.269).** Bash-tool-driven file edits — this repo's
  [`.claude/settings.json`](.claude/settings.json) allow-lists
  `Bash(npx prettier --write *)` — now attach a diff of what changed to the
  Bash tool result, the same visibility an `Edit()` call already gets. See
  [Platform support](docs/user/platform-support.md) for the full note.

### Changed

- **Claude Code currency (2.1.268 → 2.1.270).** `.claude-code-version`
  advances to **2.1.270**, covering 2.1.269 and 2.1.270. Registration,
  sandboxing configuration shape, and command-argument handling are
  unchanged. Besides the `bashEditDiffEnabled` addition above, this closes a
  loop this repo's Bash allow list is directly exposed to: a 2.1.269
  regression made read-only git commands (`git status`/`git diff`/`git
  log` — all allow-listed in
  [`.claude/settings.json`](.claude/settings.json)) unexpectedly re-prompt
  in a long-running session; 2.1.270 fixes it, which is why the pin jumps
  straight to 2.1.270 rather than stopping at 2.1.269. `claude plugin eval`
  is a genuine option for this repo's single plugin worth a follow-up (see
  Future opportunities in the PR that landed this); everything else —
  `/output-style`, `OTEL_METRICS_INCLUDE_REPOSITORY`,
  `CLAUDE_CODE_GATEWAY_MODEL_DISCOVERY_TIMEOUT_MS`,
  `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`, and the remaining fixes — is
  either a managed-org/gateway/OTEL/Workflow surface constraint #4 rules out
  or host-side reliability work with no hook into this repo's five
  Bash-only commands. See [Platform support](docs/user/platform-support.md)
  for the full per-item review.

### Changed

- **Cursor 3.11 (+2026-09-10 / desktop 3.20.17):** advance Cursor coverage through **Projects** (coordinator agent, shared context, subscriptions) and desktop CLI **3.18.9 → 3.20.17**. Feature pin remains **3.11**. Cursor-only; other platform nightlies untouched.

### Fixed

- **Fresh-clone install path 404'd — this repo was never registered as a
  Claude Code plugin marketplace (#59).** The README and
  [Quick Start](docs/user/quick-start.md) told users to run
  `/plugin install production-master`, but no marketplace named
  `production-master` (or any other) ever listed this plugin — there was no
  `.claude-plugin/marketplace.json`, only `.claude-plugin/plugin.json`. A
  plugin-only repo can't be installed by name alone; Claude Code has to be
  told where to look first. Added `.claude-plugin/marketplace.json`
  (self-hosting pattern: `"source": "./"`) so this repo is its own
  marketplace, and updated the README and Quick Start to add it first:
  `/plugin marketplace add ProductionMasterAI/production-master` then
  `/plugin install production-master@production-master`. Verified against a
  genuinely fresh clone with the real `claude plugin marketplace add` /
  `claude plugin install` CLI — the plugin installs and enables at version
  0.1.1 — not just a docs reword.

### Added

- **`bashOutputMaxChars` set in `.claude/settings.json` (Claude Code
  2.1.261).** Raised to `65536` so the combined output of the
  [`run-production-master`](.claude/skills/run-production-master/SKILL.md)
  skill's chained `npm ci` / `npm run build --workspaces` / `npm run test
  --workspaces` / `npm run lint --workspaces` steps stays inline for the
  session — which of the four gates failed and its full stack trace —
  instead of being truncated mid-skill. See [Platform
  support](docs/user/platform-support.md) for the full note.

- **`permissions.blockReadsOutsideWorkingDirectories` set in
  `.claude/settings.json` (Claude Code 2.1.257).** Auto-mode sessions on
  this repo now have out-of-working-directory file reads blocked outright
  instead of only a one-time prompt — a layer complementary to, not a
  replacement for, the existing sandbox `deny`/`mask` protection on a
  `PM_ACCESS_TOKEN` credentials file documented in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code):
  that guards the Bash sandbox, this guards the Read/Grep/Glob tools
  themselves. No effect on interactive (non-auto) sessions, which already
  prompt on every tool use.

- **Pin↔doc guard + changelog structure lint, wired into the required `CI`
  job (dev#726).** `scripts/check-version-pin-docs.mjs` asserts the root pin
  files (`.claude-code-version`, `.codex-version`, `.cursor-version`) and
  `docs/user/platform-support.md` agree pairwise, per pin — a value present
  in the doc but attached to the wrong pin's row now fails instead of
  passing a presence-only check (dev#718's swap failure mode).
  `scripts/check-changelog-structure.mjs` asserts every `## [Unreleased]`
  bullet sits under a Keep a Changelog category header (plugin#37's
  orphaned-bullet regression). Both run as steps in the `CI` job, the sole
  required status context on this repo's `main`.

### Changed

- **Cursor 3.11 (+2026-09-02):** advance `changelog_date` **2026-08-27 → 2026-09-02** (feature **3.11** / desktop **3.18.9** unchanged). Document Cursor **Self-Hosted Machines** / Team Pools / partner sandboxes / computer use on Linux/Mac, and the naming distinction from GitHub Actions self-hosted runners (public repo stays on `ubuntu-latest`). Cursor-only; other platform nightlies untouched.
- **Claude Code currency (2.1.267 → 2.1.268).** `.claude-code-version`
  advances to **2.1.268**, a single release. Registration, sandboxing
  configuration shape, and command-argument handling are unchanged. Nothing
  is adopted — every "Added"/"Changed" item in this release is a
  gateway-pricing/managed-settings, self-hosted-runner, plugin-CLI-JSON,
  Bedrock/Vertex/Foundry, Cowork/Artifact, or model-calling surface this
  repo either doesn't exercise or constraints #4/#5 rule out:
  `claude self-hosted-runner --remove-session-state` (constraint #5, no
  self-hosted runners, ever); `--json` on `claude plugin
  install/uninstall/update/enable/disable` and the new `errorDetails`/
  `noteDetails` fields on `plugin list --json` rows (this repo's one plugin
  is installed by the end user with `/plugin install production-master`,
  never scripted here — see the 2.1.265 `--plugin-dir` note below); the
  Claude-apps-gateway `pricing:`/CIDR-warning/`gatewayInternalNetworks`
  additions (no gateway — see the 2.1.266 note below); the Bedrock/Vertex/
  Foundry system-prompt-as-attachments and tool-list-stability changes (no
  model calls of our own, constraint #4); and the task-tracking-tool
  model-gating (`CLAUDE_CODE_ENABLE_TODO_TOOLS`) and Artifact-tool
  permission-prompt/WebFetch-rule changes (no model calls, and
  [`.claude/settings.json`](.claude/settings.json) sets neither a `WebFetch`
  nor an `Artifact` permission rule for either change to affect). Reviewed
  and confirmed to benefit automatically with no config change: the
  symlinked-directory (`/etc`, `/tmp`, `/var` on macOS; `/bin` on Linux)
  permission-rule-bypass fix, the `/compact`-summary and resumed-session
  ordering fixes, and the Bash-sandbox-prompt-wording fix — general
  reliability/security hardening with no surface in this repo's Bash-only
  allow list or its lack of hooks. Everything else in the release —
  MCP-secret-masking fixes (this repo defines no `.mcp.json`/MCP server
  config of its own for Claude Code; the adapter binary IS the MCP client,
  per [`cli.ts`](packages/adapter-claude-code/src/cli.ts)), the
  plugin/marketplace git-source-URL secret-leak fix (no marketplace catalog
  of this repo's own), the plugin-root-`SKILL.md` fix (this repo's skill
  lives at the standard nested
  [`.claude/skills/run-production-master/SKILL.md`](.claude/skills/run-production-master/SKILL.md)
  path, not a plugin-root file), and the remaining `claude agents`/Remote
  Control/Slack/Chrome/cloud-session/terminal-UI work — is either a
  managed-org/subagent/Cowork/Workflow/self-hosted-runner surface
  constraints #4/#5 rule out or terminal/UI/reliability work with no hook
  into this repo's five Bash-only commands. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.
- **Claude Code currency (2.1.263 → 2.1.267).** `.claude-code-version`
  advances to **2.1.267**, covering 2.1.265, 2.1.266 (a same-day
  `CLAUDE_CODE_USE_GATEWAY` regression fix — this repo authenticates
  [`claude.yml`](.github/workflows/claude.yml) with a plain
  `ANTHROPIC_API_KEY` secret, not the gateway, so neither the regression nor
  its fix is repo-visible), and 2.1.267. Registration, sandboxing
  configuration shape, and command-argument handling are unchanged. Nothing
  is adopted: `--plugin-dir` (this repo ships one plugin, not several),
  `maxEffortLevel` (no effort guardrail here to replace — constraint #4, no
  model calls), and the two backslash symlink-containment SECURITY fixes (no
  plugin/marketplace paths of this repo's own for either to reach) were all
  reviewed and ruled out. The resume-after-crash and prompt-cache-reuse
  reliability fixes apply automatically to any interactive session on this
  repo with no config change. Everything else — gateway telemetry, the 1 GB
  tool-result disk cap, `--system-prompt-snapshot off`, Cowork/Workflow-tool/
  managed-settings/Bedrock-Vertex fixes, and the remaining terminal/UI/
  reliability work — has no surface in this thin client's five Bash-only
  commands (constraint #4) or is ruled out by constraint #5. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.259 → 2.1.263).** `.claude-code-version`
  advances to **2.1.263**, covering 2.1.260, 2.1.261, and 2.1.263 (2.1.262
  was never published separately). Registration, sandboxing configuration
  shape, and command-argument handling are unchanged. Besides the
  `bashOutputMaxChars` addition above, 2.1.260 fixed
  `permissions.blockReadsOutsideWorkingDirectories` hiding a sandboxed
  git's `~/.gitconfig` on macOS (a setting this repo already sets — update
  Claude Code, no config change needed) and reverted the 2.1.259
  `Read()`-deny-rule-on-Bash-args change reviewed as not applicable in the
  entry below; `/skill-doctor` (2.1.261) is a useful diagnostic for the
  `run-production-master` skill with no repo change; and the
  non-interactive-session idle-CPU improvement (2.1.260) benefits
  [`.github/workflows/claude.yml`](.github/workflows/claude.yml)'s
  `claude-code-action` automatically. Everything else — model-calling,
  subagent/agent-team, Remote Control, cloud-session, self-hosted-runner,
  and marketplace-catalog surfaces, plus terminal/UI/reliability work — has
  no surface in this thin client's five Bash-only commands (constraint #4)
  or is ruled out by constraint #5. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.258 → 2.1.259).** `.claude-code-version`
  advances to **2.1.259**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. One item is adopted:
  `--permission-prompts none` gives an unattended headless run (a CI job or
  scheduled trigger running `/investigate`, `/connect`, or `/update` with
  `PM_ACCESS_TOKEN` seeded from a credentials file) a way to deny an
  unexpected permission prompt outright instead of hanging on it or falling
  back to `--permission-mode bypassPermissions`, which also waives the
  sandbox/file-tool protections that credentials file relies on — documented
  in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code)
  alongside the existing headless-token guidance. Everything else in the
  delta — `managedMcpServers`, `glab` MR recognition, `claude plugin
  validate --json`, the Bash `Read()` deny-rule matching fix, and the
  remaining host-side session/UI/telemetry/managed-settings fixes — has no
  surface in this thin client's five Bash-only commands (constraint #4) or
  is ruled out by constraint #5. See [Platform
  support](docs/user/platform-support.md) for the full per-item review.

- **Claude Code currency (2.1.257 → 2.1.258).** `.claude-code-version`
  advances to **2.1.258**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. 2.1.258's published delta is two
  host-side bug fixes — a macOS 12 (Monterey) launch-failure regression fix
  and a remote/scheduled-session "empty content" fix after a re-sent
  permission approval — neither with a surface in this thin client's
  five Bash-only commands (constraint #4: no hooks, no background/scheduled
  sessions). See [Platform support](docs/user/platform-support.md) for the
  full per-item review.

- **Claude Code currency (2.1.252 → 2.1.257).** `.claude-code-version`
  advances to **2.1.257** (2.1.253–2.1.256 were never published as separate
  releases). Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. Reviewed and confirmed clean by
  inspection, not just absence of a hit: 2.1.257's plugin symlink
  component-path fix (no symlink under `commands/` or
  `.claude/skills/run-production-master/SKILL.md`) and the `defaultMode:
  "bypassPermissions"`-now-ignored change (`.claude/settings.json` sets no
  `defaultMode`). The auto-mode Containment Escape rule for cloud
  metadata-credential fetches, egress evasion, and cross-tenant reach is
  reviewed and not applicable — this client's only egress is HTTPS/SSE to
  `PM_SERVICE_URL`, never a metadata endpoint or cross-tenant target. See
  [Platform support](docs/user/platform-support.md) for the full per-item
  review, including the new `/doctor` stale-sandbox-mask-file diagnostic
  worth knowing about alongside this repo's existing mask-entry guidance.

- **Cursor 3.11 (+2026-08-27):** advance `changelog_date` **2026-08-19 → 2026-08-27**; desktop **3.16.29 → 3.18.9**. Document Cloud Agent **Start from scratch** (no SCM required), Origin **Create repo**, **browser port-forward preview**, and optional **Vercel publish**. Cursor-only; other platform nightlies untouched.
- **Cursor 3.11 (+2026-08-19):** document native **CreateGoal** / **UpdateGoal** beside Agent Window `/goal` in platform-support + quick-start. Cursor-only.

- **Claude Code currency (2.1.251 → 2.1.252).** `.claude-code-version`
  advances to **2.1.252**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. 2.1.252's published delta is four
  host-side fixes — a macOS Bash task-output-swap fix, an "always allow"
  persistence fix for projects with no `.claude/settings.local.json` yet
  (this repo already checks in its allow/deny rules in
  `.claude/settings.json`), a Remote Control stall-after-tool fix, and an
  oversized-background-task-output fix — none with a surface in this thin
  client's five Bash-only commands (constraint #4). See
  [Platform support](docs/user/platform-support.md) for the full per-item
  review.

- **Claude Code currency (2.1.247 → 2.1.251).** `.claude-code-version`
  advances to **2.1.251**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged across the whole range; 2.1.250
  shipped only "bug fixes and reliability improvements" with no further
  detail published. Two 2.1.251 fixes are adjacent to existing guidance but
  change nothing here: plugin commands can no longer point outside the
  plugin directory (this repo's `commands/` already resolve strictly under
  `${CLAUDE_PLUGIN_ROOT}`), and file tools plus Grep/Glob now close a
  symlink-based bypass of `Read(...)` deny rules — a different mechanism
  from the sandbox `denyRead`/`denyWrite` entries already tracked here, and
  this repo sets no `Read(...)` deny rules of its own. Everything else —
  `--restricted`, model-switch hooks, spend-limit and prompt-cache UI,
  self-hosted-runner and Remote Control changes — is host-side surface this
  thin client's five Bash-only commands don't touch (constraints #4/#5). See
  [Platform support](docs/user/platform-support.md) for the full per-item
  review.

- **Claude Code currency (2.1.246 → 2.1.247).** `.claude-code-version`
  advances to **2.1.247**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. One item updates existing
  guidance: 2.1.247 fixed the command sandbox deleting a dotfile-managed
  symlink (e.g. a `~/.pm-credentials` credentials file kept under a
  dotfile-manager symlink such as chezmoi or GNU Stow) when the sandbox
  found it repointed outside the writable area, instead of just blocking the
  write — noted alongside the file's existing `deny`/`mask` protection in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code).
  Everything else in 2.1.247 is host-side UI, terminal, and reliability work
  with no client-relevant surface — including the sub-agent 404-fallback and
  hook/background-agent output fixes, neither of which applies since this
  thin client defines no hooks and spawns no subagents (constraint #4), and
  the plugin-marketplace hardening, which doesn't apply since no marketplace
  or catalog lives in this repo (see
  [Platform support](docs/user/platform-support.md) for the full per-item
  review).

- **Claude Code currency (2.1.245 → 2.1.246).** `.claude-code-version`
  advances to **2.1.246**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. One item updates existing
  guidance: 2.1.246 fixed the command sandbox's filesystem configuration not
  respecting `--setting-sources`, which could make the `denyRead`/`denyWrite`/
  masking protection on a `PM_ACCESS_TOKEN` credentials file disagree with
  the setting source `--setting-sources` was told to include or exclude —
  noted in
  [Troubleshooting](docs/user/troubleshooting.md#sandboxed-commands-claude-code).
  Everything else in 2.1.246 is host-side UI, CLI, and reliability work with
  no client-relevant surface (see
  [Platform support](docs/user/platform-support.md) for the full per-item
  review), including the MCP-as-client fixes that don't apply because Claude
  Code registers this plugin via `/plugin install`, not MCP.

- **Claude Code currency (2.1.241 → 2.1.245).** `.claude-code-version`
  advances to **2.1.245**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. 2.1.245 shipped only a
  Linux-glibc-2.44 startup crash fix (host binary, no client-relevant
  surface); 2.1.244, 2.1.242, and 2.1.240 shipped no separately documented
  changes. Reviewed and not applicable from 2.1.243: the `/usage` Loops
  breakdown, `modelPicker`/`promptCacheTtl`/`subagentPromptCacheTtl`/
  `modelPricing` settings, and the `/tasks` model+effort column (this thin
  client makes no model calls and spawns no subagents — constraint #4); the
  keyless Console sign-in, `/web-setup` tip, and the claude.ai `managed`
  connector marker (this plugin is never installed as a claude.ai-synced or
  org-managed connector — see the 2.1.239 `name@synced` note above); the workload-identity-
  federation CI fix for `claude-code-action` (this repo's `.github/workflows/
  claude.yml` authenticates with `anthropic_api_key: ${{ secrets.
  ANTHROPIC_API_KEY }}`, not WIF — `id-token: write` is granted but unused by
  that step); the hook `if`-condition command-substitution fix and the
  `/reload-plugins` LSP-tool fix (this repo defines no hooks and no LSP
  plugin); and the `--agents` JSON-validation fix (no command here launches
  Claude Code with `--agents`). One item refines existing guidance rather than
  requiring a change: 2.1.243 changed the sandboxed Bash tool's prompt to stop
  listing allowed network hosts, so in the default (non-`strictAllowlist`)
  sandbox mode Claude now attempts a request to `api.productionmaster.dev` and
  lets you approve it, instead of assuming an unlisted host is blocked —
  [Troubleshooting](docs/user/troubleshooting.md#investigations-fail-with-connection-errors-only-inside-claude-code)
  now notes this so the `strictAllowlist`-only guidance already there isn't
  misread as covering every sandbox mode. Everything else in the 2.1.242–
  2.1.245 range is host-side UI/perf/reliability work (auto mode, Remote
  Control, `/resume`, cross-session messaging, VS Code) with no surface in
  this thin client.

- **Claude Code currency (2.1.238 → 2.1.241).** `.claude-code-version`
  advances to **2.1.241**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. Reviewed and not applicable:
  2.1.239's `/cost`/status-line/`--max-budget-usd` US-only-inference premium
  and the Bedrock/Vertex/Foundry fullscreen-renderer offer (this thin client
  shows no cost estimate and is not a model-provider console); `/claude-api
  upgrade` for `anthropic` 0.x→1.x Python projects (constraint #4 forbids any
  model-provider SDK import — there is no `anthropic` dependency anywhere in
  this repo to migrate); the `name@synced` naming for plugins synced from
  claude.ai (this plugin installs via `/plugin install
  production-master@<marketplace>` from a marketplace hosted elsewhere, or
  the SHA-256-pinned `archive` source documented in [Quick
  Start](docs/user/quick-start.md#claude-code) — never via a claude.ai sync);
  the Alpine/musl native-addon fix for clipboard/image-paste/audio-capture
  (this CLI ships no native add-ons); and the usage-limit reset-time message
  wording. 2.1.240 and 2.1.241 shipped only "bug fixes and reliability
  improvements," with no further detail published. Everything in the
  2.1.239–2.1.241 range is host-side UI/billing/reliability work with no
  client-relevant surface. See
  [Platform support](docs/user/platform-support.md) for the full delta.

- **Claude Code currency (2.1.236 → 2.1.238).** `.claude-code-version`
  advances to **2.1.238**. Registration, sandboxing configuration shape, and
  command-argument handling are unchanged. Reviewed and not applicable:
  2.1.237's built-in "Concise" output style and its prompt-caching fix for
  gateway/custom-base-URL sessions (this repo ships no output-style file and
  the client never calls a model directly); 2.1.238's plugin-marketplace
  `headersHelper` (no marketplace/catalog entry lives in this repo for one to
  attach to — installs go through `/plugin install` or the SHA-256-pinned
  `archive` source); the new `self-hosted-runner` shutdown/proxy-auth flags
  (this repo's CI is GitHub-hosted `ubuntu-latest` only); the subagent-tool-
  result memory fix and output-style-drift fix (no subagents, no output
  style here); and the stdio-MCP `server/discover`-before-`initialize` fix
  (this client's Claude Code path registers via `/plugin install`, not MCP).
  Everything else in the 2.1.237–2.1.238 range is host-side UI/perf/
  reliability work with no client-relevant surface. See
  [Platform support](docs/user/platform-support.md) for the full delta.

### Fixed

- **An older MCP session request could replace a newer one** (#91). If you
  opened investigation B while A's session was still being minted, whichever
  mint finished last became the active session and the host's MCP server
  registration, even when that was A's older request. The most recent
  `createSession()` now wins: an older one that finishes later is discarded
  without becoming active, without registering with the host and without
  issuing trust grants, and it rejects as superseded. This closes the last
  overlap left after #90, which already discards a stale refresh the same way.
- **Login could never complete against the hosted service** (plugin, pmctl,
  Python SDK). The device-code client sent a camelCase dialect (`clientId`,
  `deviceCode`, `grantType`) the service never accepted, and expected a
  refresh token it never issued. Every test passed because the client was only
  ever tested against its own camelCase mock. The client now speaks the
  service's RFC 8628 wire format (`client_id`, `scope`, `device_code`,
  `grant_type`; `access_token`/`token_type`/`expires_in`). Unknown poll errors
  fail loudly instead of polling until expiry. The never-served
  `refresh()`/`revoke()` calls are gone: a session ends at `expires_in` and
  you log in again (refresh support: production-master-service#1691). New
  `oauth-contract.test.ts` checks request and response bodies against the
  vendored spec, which now carries the `/oauth/*` contract. The service's CI
  holds that vendored subset to its source, replacing an in-repo freshness
  test that always skipped in CI.
- **The Claude Code plugin could not run from a fresh install.** Every command
  executed `packages/adapter-claude-code/dist/cli.js`, which is gitignored and
  was never built at install time. The plugin now ships its runtime prebuilt.
- **macOS logins never persisted.** The keychain probe ran
  `security --version`, an option macOS `security` does not have (exit 2), so
  every session silently fell back to in-memory storage and the next command
  was unauthenticated. The probe is now `security list-keychains`, and a new
  seam test runs it against the real binary.
- **The CLI silently did nothing when its path contained a space or a
  symlink.** Entry-point detection now compares realpath file URLs.
- **`docs/user/platform-support.md` claimed Codex 0.147.0; the pin
  (`.codex-version`) has held 0.148.0 since #35.** The pin-doc guard added
  above caught this live drift on the current tree; the doc now reads
  0.148.0 in the platform table and the narrative paragraph.
- **A read-only login no longer breaks on `/v1/mcp/sessions`, and a session no
  longer dies after five minutes.** Pairs with production-master-service#1705,
  which makes the session mint refuse `mutate` unless the caller holds
  `runs:write` (`403 insufficient_scope` with `requiredScope`) and defaults the
  session to 300 s. This change must merge with or before it.
  - *Mint by what the caller holds.* The client always asked for read, write
    and approve (`['read','mutate']`). When the service answers
    `insufficient_scope` for `runs:write`, the client now retries **once** with
    `['read']`, tells you the login is read-only (the engineer role or above
    grants writes), and refuses mutation tools locally instead of prompting you
    to approve a change the service will refuse. Any other refusal, including
    `runs:read`, is surfaced as-is.
  - *Scope refusals are no longer "not found".* `ServiceClient` mapped every
    403 to `NOT_FOUND`. A 403 `insufficient_scope` is now an
    `InsufficientScopeError` carrying `requiredScope` and naming the role that
    grants it; other 403s keep the no-enumeration rewrite.
  - *Sessions refresh themselves.* The session's expiry (the sooner of the JWT
    `exp` and the returned `ttlSeconds`, never the requested TTL) is tracked;
    the client re-mints shortly before it, or once on a 401, and retries the
    call with the same idempotency key. Trust grants you already approved are
    kept across a refresh. `sessionTtlSeconds` is sent as `ttlSeconds`; the
    service still caps it.
    A refresh or retry is tied to the investigation it started for: if you switch
    investigations while a call is in flight, a late refresh is discarded and a
    call that gets a 401 is not re-sent under the new investigation's session.

### Removed

- **BREAKING for Claude Code users: `/login` and `/logout` are replaced by
  `/production-master:setup`**, which creates, changes or removes the access
  token. The bundled program `plugin/bin/production-master.mjs`, the
  `scripts/build-plugin.mjs` build script and the `build:plugin` npm script
  are removed.

## [0.1.1] - 2026-08-20

### Changed

- **First release cut on the OIDC publish path (dev#725).** `0.1.0` was tagged and
  published **before** the OIDC workflow change below merged, so that green Release run says
  nothing about trusted publishing — it went out on the old token path. npm refuses to
  republish an existing version, so the only way to exercise the new workflow is a
  genuinely new one; that is what this release is for. If OIDC is not configured
  correctly on npmjs.com the publish fails loudly rather than falling back, which is the
  outcome this version exists to establish.
- **Release workflow: publish to npm via OIDC trusted publishing (dev#725).**
  `.github/workflows/release.yml` gains `id-token: write` and a step that upgrades npm to
  the latest release and **asserts** it is >= 11.5.1 (npm's floor for trusted publishing)
  before `npm ci`; `.nvmrc`'s Node 22.15.0 already satisfies the Node floor and is
  unchanged. The publish steps no longer set `NODE_AUTH_TOKEN`: npm prefers OIDC and falls
  back to a token **silently**, so leaving the token wired would make a green publish
  indistinguishable from OIDC never engaging — the migration could never be verified.
  With no token, OIDC either works or the release fails loudly. Requires the trusted
  publisher to be configured on npmjs.com for both packages (owner step, done
  out-of-band); the `NPM_TOKEN` repo secret is deleted once a real tag release has
  published green.
- **Cursor 3.11 (+2026-08-19):** advance `changelog_date` **2026-08-17 → 2026-08-19** (desktop **3.16.29** unchanged). Document cloud-agent **Subscriptions**, **Custom Modes**, **isolated-VM subagents**, Agent Window **`/goal`**, and **non-interruptive steering**. Cursor-only; other platform nightlies untouched.
- **Claude Code currency (2.1.234 → 2.1.236).** `.claude-code-version` advances to
  **2.1.236**. Registration, sandboxing configuration shape, and command-argument
  handling are unchanged; the only client-relevant item is 2.1.236's hardening of
  macOS sandbox wildcard `denyRead` rules (now honored inside allowed read
  regions, covering matched directories' contents, and no longer bypassable by
  renaming the denied file) — closing the same sandboxed-file-protection bypass
  family as the 2.1.224 Linux/macOS trailing-slash fix and the 2.1.234 Windows
  NT-namespace-path fix. macOS users protecting a `PM_ACCESS_TOKEN` credentials
  file with a wildcard sandbox deny entry now get the same guarantee Linux
  already had. Everything else in the 2.1.235–2.1.236 range is host-side
  UI/perf/reliability work with no client-relevant surface. See
  [Platform support](docs/user/platform-support.md) for the full delta.
- **Claude Code currency (2.1.233 → 2.1.234).** `.claude-code-version` advances to
  **2.1.234**. Registration, sandboxing, and command-argument handling are
  unchanged; the only client-relevant item is 2.1.234's hardening against
  Windows NT-namespace path reads, which closes the same sandboxed-file-protection
  bypass family as the 2.1.224 Linux/macOS trailing-slash `denyRead` fix — Windows
  users protecting a `PM_ACCESS_TOKEN` credentials file with a sandbox deny entry
  now get the same guarantee. See [Platform support](docs/user/platform-support.md)
  for the full delta.
- **Cursor desktop 3.16.29 + Origin CLI/integrations:** re-pin desktop/`validated_against` **3.16.17 → 3.16.29** (stable download line 2026-08-18; no separate feature write-up). Document Origin CLI, agent-created Origin repos, and Origin↔Automations/Cloud Agents / apps integrations. Feature/date pins stay **3.11** / **2026-08-17**.
- **Cursor Origin + Builds default (2026-08-17).** Documented [Origin](https://cursor.com/docs/origin) (early-beta Cursor git forge; GitHub remains canonical for this public thin client) and flipped Cloud Agent Builds language to **now default**. Pin bump: `changelog_date` **2026-08-13 → 2026-08-17**; feature **3.11** / desktop **3.16.17** unchanged.

## [0.1.0] - 2026-08-20

First published release. Everything below accumulated pre-release, alongside
the initial scaffold from 2026-07-13 that never actually got tagged — `npm`
and PyPI have returned 404 for these package names until now (dev#642).

### Added

- **npm and PyPI packages published for the first time (dev#642).** `private:
  true` removed from the publishable manifests; `packages/pmctl` now publishes
  unscoped as `production-master` (`npx production-master` runs the `pmctl`
  binary) and `packages/plugin-core` publishes as
  `@production-master/plugin-core`, both at `0.1.0`. `sdk/python` publishes to
  PyPI as `production-master`, also `0.1.0`. The four IDE adapter packages
  stay `private` — they ship through their own editor's install mechanism
  (Claude Code plugin marketplace / archive source, `.cursor/mcp.json`,
  `.codex/config.toml`, `opencode.json`), not via `npm install`.

### Added

- **`pmctl` operator CLI (dev#268).** New `packages/pmctl` workspace package — a
  standalone thin-client binary (`login`, `start`, `status`, `report`, `events`,
  `approve`, `reject`) over the same BFF and `@production-master/plugin-core` as every
  editor adapter, for scripting and CI use outside an IDE. Ported from the archived
  personal prototype, with the entry-point detection fixed to compare realpaths so the
  binary works when invoked through its real npm-installed symlink (the original
  string comparison silently produced a no-op CLI in that case).

### Changed

- **Claude Code currency (2.1.233 → 2.1.234).** `.claude-code-version` advances to
  **2.1.234**. Registration, sandboxing, and command-argument handling are
  unchanged; the only client-relevant item is 2.1.234's hardening against
  Windows NT-namespace path reads, which closes the same sandboxed-file-protection
  bypass family as the 2.1.224 Linux/macOS trailing-slash `denyRead` fix — Windows
  users protecting a `PM_ACCESS_TOKEN` credentials file with a sandbox deny entry
  now get the same guarantee. See [Platform support](docs/user/platform-support.md)
  for the full delta.
- **Cursor desktop 3.16.29 + Origin CLI/integrations:** re-pin desktop/`validated_against` **3.16.17 → 3.16.29** (stable download line 2026-08-18; no separate feature write-up). Document Origin CLI, agent-created Origin repos, and Origin↔Automations/Cloud Agents / apps integrations. Feature/date pins stay **3.11** / **2026-08-17**.
- **Cursor Origin + Builds default (2026-08-17).** Documented [Origin](https://cursor.com/docs/origin) (early-beta Cursor git forge; GitHub remains canonical for this public thin client) and flipped Cloud Agent Builds language to **now default**. Pin bump: `changelog_date` **2026-08-13 → 2026-08-17**; feature **3.11** / desktop **3.16.17** unchanged.
- **Cursor Grok 4.6 + Builds T-1 readiness (2026-08-16).** Platform support + Quick Start document Grok 4.6 for long-running / visual adapter checks and a T-1 Builds checklist before the **2026-08-17** default. Pins stay **3.11** / **2026-08-13** / desktop **3.16.17**.

- **Cursor desktop 3.16.17 + Builds skipped/staleness docs.** Desktop pin **3.15.19 → 3.16.17**; docs cover Builds Skipped checks, 24h staleness default, and install/start/terminals. Feature/date pins stay **3.11** / **2026-08-13**.
- **Cursor Builds Aug-17 readiness + CLI steer/`/goal`.** Platform support + Quick Start deepen Builds adoption (enable now ahead of **2026-08-17** default; team/environment secrets; git-staleness) and note CLI steer + durable `/goal` for local debugging. Pins stay **3.11** / **2026-08-13** / desktop **3.16.17**.
- **Cursor CLI Aug 11 tip.** Platform support notes sticky skills and CLI installed-plugin hooks (debugging only).
- **Cursor currency (changelog through 2026-08-13 — Cloud Agent Builds).** `.cursor-version` keeps feature **3.11** / desktop CLI **3.16.17** and advances `changelog_date` to **2026-08-13**. Platform support + Quick Start document Cloud Agent Builds (warm install snapshots; enable on the environment Builds tab). Also covers Agent Plugins standard support, desktop `workspaceOpen` (`pluginPaths`), and Automations memory-file delete.

### Security

- **Canonical API host is now `api.productionmaster.dev`, not
  `api.productionmaster.ai` (dev#468).** Every editor registration, slash
  command, and doc in this repo defaulted `PM_SERVICE_URL` to
  `https://api.productionmaster.ai` — a hostname whose apex, `productionmaster.ai`,
  is **not registered by us and is available to buy**. Anyone who registered it
  would receive the bearer token of every user who never set `PM_SERVICE_URL`.
  The default now points at a subdomain of `productionmaster.dev`, which we do
  own, so the name cannot be claimed by a third party. A second unregistered
  vanity host, `mcp.productionmaster.ai`, was found in the BFF test fixture and
  moved the same way. The 2.1.219 troubleshooting note that told users to
  allowlist the old hostname was corrected in place rather than left standing,
  since following it would firewall-allow a domain we do not control.
  **Update (dev#642):** `api.productionmaster.dev` now resolves and serves the
  BFF — the "inert until DNS lands" caveat above no longer holds. The Python
  SDK's `DEFAULT_SERVICE_URL` has been moved off the service's raw Vercel
  deployment origin onto this vanity host now that it is live. (Every IDE
  adapter and `pmctl` still carry no baked-in default at all — they require
  `PM_SERVICE_URL`/`--service` explicitly — so there is nothing to bring into
  alignment on that side.)

### Added

- **Python SDK (`sdk/python`) — a pure-stdlib thin client for scripting and CI.**
  `Client.start_investigation` → `stream_events` (SSE with `Last-Event-ID` resume)
  → `get_report`, plus the same RFC 8628 device-code login the editors use.
  Zero runtime dependencies, so `pip install` pulls nothing third-party. It is a
  thin client like every other surface: it marshals requests, attaches a stable
  `Idempotency-Key` on mutations, and maps errors — no analysis logic, no LLM SDK.
  The projection reducer is pinned against the TypeScript one by
  `tests/fixtures/sse/expected-projection.json`, asserted from both languages, so
  the two cannot silently diverge. CI gains a `python-sdk` job (3.9 and 3.13) and
  the `no-llm-sdk` guard — previously scanning only JS/TS file types — now covers
  Python source and Python manifests. Publishing is wired but dormant:
  `.github/workflows/publish-python.yml` fires on a `python-v*` tag and uses PyPI
  Trusted Publishing (OIDC), so no long-lived `PYPI_API_TOKEN` is stored here.
- **`PM_SERVICE_URL` is honoured by the Python SDK**, matching every editor
  registration in this repo: explicit `service_url=` beats the variable, which
  beats the built-in default.

- **`.codex-version` — tracked Codex target release (0.147.0).** New root file
  recording the latest Codex release this repo targets, mirroring
  `.claude-code-version`, so version-support updates are diffable and automatable.
  `docs/user/platform-support.md` mirrors it in the Codex `Latest known` column and
  links to the file. Reviewed the 0.147.0 compatibility delta against the existing
  adapter, `.codex/config.toml`, and MCP registration: no client change is required.
  Codex 0.147.0 adds an opt-in MCP 2026-07-28 protocol, which the stdio server
  intentionally does not adopt yet — advertising the newer protocol string alone
  would be unsafe without paginated discovery, multi-round requests, and
  non-blocking startup. `Validated against` stays `pending`: a compatibility review
  is not an end-to-end host test, and host-version validation remains a separate axis.

### Changed

- **Cursor target pinned to 3.11** (changelog covered through **2026-08-03**) via
  new root [`.cursor-version`](.cursor-version). The 3.11 delta was reviewed against
  the existing adapter and the `.cursor/mcp.json` registration shape and needs no
  client change, so `docs/user/platform-support.md` records 3.11 under
  `Latest known` while Cursor's `Validated against` stays `pending` — that column
  tracks an end-to-end test against a released host, which no platform has cleared.
  The same doc now covers Customize-page MCP management (3.9+), Team MCP
  marketplace distribution (3.10+), and that Google Workspace plugins (2026-08-03)
  are optional and unrelated to this thin client. Quick Start's Cursor section
  points at Customize + the Team MCP path.
- **Cursor working tips** — side chats (3.11) for MCP debugging without interrupting
  an investigation; Cursor Automations (3.8, `/automate`) for **Workflow run
  completed** CI triage; Balance Auto / Cursor Router for routine adapter work;
  Inbox **multi-PR sessions** (2026-07-29) when one chat opens several PRs.
- **Claude Code target bumped to 2.1.233** (from 2.1.232) in `.claude-code-version`
  and `docs/user/platform-support.md`. One 2.1.233 fix reaches this repo's own
  files: every command in `commands/` interpolates `$ARGUMENTS` in both its
  prose and its Bash block, and before 2.1.233 an argument value shaped like a
  template marker could be re-expanded a second time instead of passed through
  literally — troubleshooting gains a **Command arguments (Claude Code)**
  section naming the affected commands and the fix version. Also noted:
  **`claude plugin validate` now checks a bare `.claude/skills` directory**
  and reports unparseable `SKILL.md` frontmatter — this repo's
  `run-production-master` skill already parses cleanly, so no change was
  needed, just a documentation mention. Reviewed and not applicable: GitLab
  merge-request URLs in `--worktree`/`claude agents`, the
  `forward_user_identity` apps-gateway setting, opt-in Bash memory-cgroup
  limits, the WebFetch cache-TTL env var, notification-hook/idle-CPU/Windows
  NT-path/self-hosted-runner fixes, the GitHub-app-setup-tip change for
  GitLab/Bitbucket origins, and todo/task-tracking tools being off by default
  on newer models (`CLAUDE_CODE_ENABLE_TODO_TOOLS=1` restores them) — none of
  this client's commands or docs reference those tools or surfaces.
- **Claude Code target bumped to 2.1.232** (from 2.1.231) in `.claude-code-version`
  and `docs/user/platform-support.md`. The 2.1.232 delta needs no client change;
  two entries improve the install story and are now documented: **`/plugin install
plugin@marketplace` refreshes the marketplace first** — quick-start's reload note
  and troubleshooting's registration section carry the version-scoped behavior
  (refresh-first on 2.1.232+, refresh-and-retry on 2.1.221–2.1.231) — and the fix
  for a **startup race that could silently unregister a plugin marketplace**
  (concurrent `known_marketplaces.json` writes), which troubleshooting now names
  so a vanished marketplace reads as a host-version answer instead of a
  registration mistake. Platform-support also notes the managed-settings aliases
  (`allowedMarketplaces`/`additionalMarketplaces`) and GitLab-hosted marketplaces
  (bare `gitlab.com` repo URLs) for teams distributing this plugin. Reviewed and
  not applicable: the MCP protocol-version-probe hang fix concerns Claude Code's
  own MCP client — this client's Claude Code path registers via `/plugin
install`, not MCP, and the `.cursor/mcp.json`/`.codex/config.toml`/
  `opencode.json` registrations talk to those editors' hosts; GitLab token
  redaction, session `@`-mentions, subagent-forking defaults, Remote Control,
  gateway overlay validation, and sandbox `ripgrep` scoping are host-side and
  touch neither the adapter registration shapes nor the SSE streaming contract
  this client implements against the Production Master service.
- **Claude Code target bumped to 2.1.231** (from 2.1.228) in `.claude-code-version`
  and `docs/user/platform-support.md`. The 2.1.229 + 2.1.231 delta (no 2.1.230 entry
  was published) is fix-heavy from this plugin's perspective, with one adoptable
  capability: **plugin marketplace `command` sources** (2.1.229) — a local command
  prints the plugin directory, re-resolved each session and applied without a
  restart, with `mode: "link"` using the directory in place. Documented in
  `platform-support.md` as the recommended local-dev install for
  `adapter-claude-code` contributors (a linked dev checkout replaces the
  reinstall-after-every-edit loop; the built `dist/cli.js` is still required).
  Reviewed and not applicable: both releases' MCP OAuth fixes (127.0.0.1 redirect
  URIs, pre-registered OAuth clients) concern OAuth-flow MCP servers — this
  client's device-code + bearer design never touches MCP OAuth; the 2.1.231
  `/install-github-app` review-workflow fix does not affect
  `.github/workflows/claude.yml`, which is the mention-gated workflow, not the
  generated review workflow; and the `/commit-push-pr` change (dangerous git/gh
  flags no longer auto-approved) plus SSE keepalives on Vertex/Bedrock gateway
  streaming are host-side. Nothing in the delta touches the adapter registration
  shapes or the SSE streaming contract this client implements against the
  Production Master service.

- **Claude Code target bumped to 2.1.228** (from 2.1.226) in `.claude-code-version`
  and `docs/user/platform-support.md`. The 2.1.227 + 2.1.228 delta is fix-only from
  this plugin's perspective. The one entry naming a surface this repo actually runs —
  2.1.227 fixes every Bash command failing under `claude-code-action` when
  `allowed_non_write_users` is set on GitHub-hosted runners — does not affect
  `.github/workflows/claude.yml`, which runs on GitHub-hosted runners but gates by
  author association and never sets that input, so no workflow change is needed.
  2.1.227's slash-command menu polish (selection highlight, bolded matches,
  emoji/accented names keep their glyphs) is host UI that this plugin's
  `/login`/`/investigate`/`/connect`/`/update`/`/logout` commands simply inherit. The
  rest of the delta (self-hosted-runner and Remote Control fixes, cross-session
  messaging display, Vertex AI credential fail-fast, a Write-tool rule change for
  newer models, compaction-progress UI) is host-side, touches no flow this client
  documents, and needs no client change; the sandbox guidance and adapter
  registration files are unaffected.

- **Claude Code target bumped to 2.1.226** (from 2.1.224) in `.claude-code-version`
  and `docs/user/platform-support.md`. The 2.1.225 + 2.1.226 delta is fix-only from
  this plugin's perspective: 2.1.226 ships only "bug fixes and reliability
  improvements", and 2.1.225's one client-relevant fix — a transient 401 replacing a
  long-lived `CLAUDE_CODE_OAUTH_TOKEN` with a short-lived stored-login token,
  breaking headless sessions until restart — is now covered in troubleshooting's
  headless notes, since in a CI job that triggers investigations it presented as the
  run's auth "going bad" mid-flight and read like a `PM_ACCESS_TOKEN` problem. The
  rest of the 2.1.225 delta (gateway spend-limit warnings, a `claude agents`
  workspace-trust prompt, macOS MCP-OAuth keychain 401 bursts, Remote Control and
  cross-session messaging fixes) is host-side, touches no flow this client
  documents, and needs no client change; the sandbox guidance and adapter
  registration files are unaffected.

- **Claude Code target bumped to 2.1.224** (from 2.1.223) in `.claude-code-version`
  and `docs/user/platform-support.md`. Doc updates for the 2.1.224 delta, all in
  existing sections: troubleshooting's strict-allowlist note records that from
  2.1.224 sandbox violation details appear in Bash tool results (the denied host
  or file is named instead of a bare connection error); the credential-file
  masking bullet notes 2.1.224's structured masking options
  (`extract`/`onExtractNoMatch`, and `decode: "jwt"` with `maskClaims` for JWT
  credentials), which require `network.tlsTerminate` and are honored only from
  user, managed, or `--settings` settings; a new sandbox note records that
  filesystem deny entries written with a trailing slash (e.g. `denyRead:
"~/.pm-credentials/"`) were silently bypassable on Linux/macOS before 2.1.224 (update,
  then keep the entries as written); MCP-registration troubleshooting notes
  2.1.224's fix for plugin install records silently corrupting when the same
  plugin is installed in multiple projects, and its fix for MCP tools that
  connect mid-turn being deferred for tool search without their names announced;
  and the quick-start Claude Code section and README mention the new `archive`
  plugin source (zip over HTTPS, optional SHA-256 pinning) as an install channel
  for environments without git or npm. The rest of the delta (self-hosted
  runners, cross-session `SendMessage`/`ListAgents`,
  `crossSessionInbound`/`dialogExpiry`, the removed 200-subagent-per-session
  cap, Remote Control, Bedrock, and paste/UI changes) is host-side, unreferenced
  in this repo, and needs no client change; this repo's `.claude/settings.json`
  carries no sandbox filesystem deny entries, so the trailing-slash fix requires
  no config change here.

- **Claude Code target bumped to 2.1.223** (from 2.1.222) in `.claude-code-version`
  and `docs/user/platform-support.md`. The 2.1.223 delta is fix-only from this
  plugin's perspective — its permission-hardening (Bash permission bypass,
  invisible-Unicode prompt spoofing) and workflow-sandbox fixes land host-side
  and need no client change; the `/review` → `/code-review` consolidation is
  unreferenced here. One user-facing note added: troubleshooting's sandbox
  section now records that sandboxed commands failing to start on Linux when
  `sandbox.filesystem.denyWrite` covers the working directory is a bug fixed in
  2.1.223 (update, don't loosen the deny rule) — the third failure mode in that
  section with a version answer rather than a configuration answer.

- **Claude Code target bumped to 2.1.222** (from 2.1.220) in `.claude-code-version`
  and `docs/user/platform-support.md`. Docs updated for the 2.1.221 delta:
  troubleshooting notes that TLS errors on large sandboxed uploads through the
  sandbox proxy are fixed (update, don't re-configure), documents `mode: "mask"`
  credential-file masking for headless setups that seed `PM_ACCESS_TOKEN` from a
  file (Linux/WSL), and the quick-start/MCP-registration reload guidance reflects
  that `/plugin install` activates plugins immediately when safe on 2.1.221+.
  The 2.1.222 delta was reviewed and is fix-only from this plugin's perspective
  (worktree/hook/permission hardening, `/usage` MCP attribution); the plugin
  manifest, command frontmatter, and documented flows need no changes, and the
  repo references no removed features (`ultraplan` removal does not affect it).

### Added

- **Troubleshooting: sandboxed-command network failures (Claude Code 2.1.219).**
  New "Sandboxed commands" section in `docs/user/troubleshooting.md`: with
  `sandbox.network.strictAllowlist` enabled, sandboxed Bash commands fail on
  non-allowlisted hosts _without prompting_, which surfaces as bare connection
  errors when the thin client calls the hosted service. Documents allowlisting
  `api.productionmaster.dev` (or the custom `PM_SERVICE_URL` host).
- **`.claude-code-version` — tracked Claude Code target release (2.1.220).** New
  root file recording the latest Claude Code release this repo targets, so
  version-support updates are diffable and automatable. `docs/user/platform-support.md`
  now mirrors it in the Claude Code `Latest known` column and links to the file.
  Reviewed the Claude Code 2.0.0 → 2.1.220 changelog for plugin-facing changes:
  the plugin manifest (`.claude-plugin/plugin.json`) and command frontmatter
  (`allowed-tools`, `argument-hint`) remain valid, and the repo relies on no
  removed or deprecated features. `Validated against` stays `pending` — editor-version
  validation remains a separate axis.

### Changed

- **Docs: adapter status corrected to runnable.** README status badges now read
  `wired` (Claude Code) and `runnable` (Cursor / Codex / OpenCode) instead of the
  stale `pending`, and `docs/user/platform-support.md` states that all four adapters
  ship a runnable `dist/cli.js` today — while keeping the `Validated against`
  columns `pending`, since editor-version validation is a separate, still-pending
  axis. Removed the stale "once packages land" note from the README prerequisites.

### Added

- **CI test-coverage gate.** The suite now runs under vitest v8 coverage
  (`npm run test:coverage`) and the `CI` job fails on a threshold breach. Initial
  rise-only floors sit just below the measured baseline — statements/lines 78%,
  branches 68%, functions 84% — so the gate catches regressions and coverage
  erosion (notably in the thin per-IDE adapters) without a backfill. Type/index
  barrels, fixtures, and test files are excluded from the denominator. Policy is
  documented in [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md).
- **Codex adapter now runnable**: `packages/adapter-codex` ships a `dist/cli.js`
  binary (mirroring `adapter-claude-code`'s CLI) with `bin` wired in `package.json`.
  It supports direct dispatch (`login`/`investigate`/`connect`/`update`/`logout`)
  plus a persistent `mcp` subcommand — a newline-delimited JSON-RPC/stdio MCP tool
  server (`initialize`/`tools/list`/`tools/call`) that forwards every call into the
  same `runtime.update()` path direct dispatch uses. `.codex/config.toml`'s
  `[mcp_servers.production-master]` block is uncommented and points at it.
- **Cursor and OpenCode adapters now runnable**: `packages/adapter-cursor` and
  `packages/adapter-opencode` each ship a `dist/cli.js` binary (mirroring the Codex
  adapter) with `bin` wired in `package.json` — direct dispatch plus the persistent
  `mcp` JSON-RPC/stdio server. Their registration files are populated to spawn it:
  `.cursor/mcp.json`'s `mcpServers.production-master` and `opencode.json`'s `mcp`
  map (a `type: "local"` entry). All four IDE adapters now have a runnable entry point.
- **Claude Code install layer**: `.claude-plugin/plugin.json` manifest and `commands/`
  slash commands (`/login`, `/investigate`, `/connect`, `/update`, `/logout`) that exec
  the built thin-client binary. Cursor/Codex/OpenCode register through their own config
  files (`.cursor/mcp.json`, `.codex/config.toml`, `opencode.json`), which spawn each
  adapter's `mcp` server.
- TypeScript project references so `npm run build` compiles the core before the
  adapters that depend on it.
- Gemini PR reviewer (replaces Copilot reviews): a non-gating
  `.github/workflows/gemini-review.yml` + `scripts/gemini-review.mjs` that posts a
  single automated PR review from Vertex AI Gemini 2.5 Pro, authenticated keylessly
  via Workload Identity Federation (GCP credits — no stored key, no new secret). Any
  auth/API error becomes a workflow warning and exits 0, so it can never fail a PR.
  Public-repo hardened: runs only on `ubuntu-latest` (never self-hosted) and only for
  same-repo PRs, so a fork PR never reaches the WIF token or repo secrets.
- Initial repository scaffold (2026-07-13): README, documentation tree,
  contributing guide, and CI. Documented the thin-client-over-hosted-service
  architecture. Empty npm workspaces layout (`packages/*`) ready to be
  populated.

[Unreleased]: https://github.com/ProductionMasterAI/production-master/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/ProductionMasterAI/production-master/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/ProductionMasterAI/production-master/releases/tag/v0.1.0
