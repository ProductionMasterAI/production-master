# Platform support

The editor and agent platforms this client is validated against.

| Platform | Validated against | Latest known |
|---|---|---|
| Claude Code | pending | 2.1.358 |
| Cursor | pending | 3.11 (+ changelog 2026-11-06) |
| Codex | pending | 0.169.1 |
| OpenCode | pending | pending |

All four adapter packages now ship a runnable `dist/cli.js`, so each client is
usable today. The Codex release this repo targets is **0.169.1** and the Cursor
release is **3.11** (changelog covered through 2026-11-06; desktop CLI observed at **3.33.23**): for each, the
compatibility delta was reviewed against the existing adapter and its registration
shape (`.codex/config.toml` for Codex, `.cursor/mcp.json` for Cursor), and nothing
in either requires a client change. That is a documentation review, not a host
test — `Validated against` stays `pending` for both, as it does for every platform,
because running the adapter end-to-end against a released host is a separate axis
that no target has cleared yet. 


## Skills served by the hosted service (MCP Skills extension)

The hosted Production Master service can publish a **skill** alongside its tools
through the MCP [Skills extension](https://modelcontextprotocol.io/extensions/skills/overview).
The first one is `triage-investigation`: it walks an investigation's status and
report and proposes the next decision. The plugin ships **no skill files** — the
skill is delivered over the same `production-master` MCP connection the plugin
already makes, so it updates with the hosted service rather than with a plugin
release. The plugin's four slash commands (`setup`, `investigate`, `connect`,
`update`) are unchanged and stay local.

**Claude Code 2.1.332 or later.** MCP skills are in public beta. The Claude Code
docs set the floor at 2.1.331; 2.1.332 is the release that adds them to the `/`
menu, and on 2.1.331 a server's `/mcp` page can show a **Protocol** row with no
**View skills** option, so treat 2.1.332 as the minimum. Type `/` (or run
`/skills` in the terminal or VS Code) to find the skill, then ask Claude to use
it or type its name as a command. The name depends on how the server was added:

| How the server is connected | Skill name in `/` |
|---|---|
| This plugin (plugin-provided server `production-master`) | `plugin_production-master_production-master:triage-investigation` |
| The same endpoint added directly, e.g. as `production-master` | `production-master:triage-investigation` |

A plugin-provided server's skills are prefixed `plugin_<plugin>_<server>:<skill>`;
a directly added server's are `<server>:<skill>`, where `<server>` is the name you
gave it. Spaces and punctuation other than `-` in a server name become `_`.

**Where it appears.** Per the Claude Code docs, MCP skills work in an interactive
terminal (including JetBrains IDEs) and in local sessions started in the Desktop
app's Code tab; the VS Code extension is rolling out. They need Claude Opus 4.8,
Sonnet 5, Haiku 5.5 or later, a direct connection to Anthropic, and feature flag
fetching on (a **Features** row in `/status` naming a variable such as
`DISABLE_TELEMETRY` means it is off).

**Where it does not appear.** Cloud sessions, `claude -p`, `claude remote-control`
server mode, GitHub Actions and the Agent SDK; servers configured in the Desktop
app itself (connectors, Desktop extensions, `claude_desktop_config.json`);
cloud-provider, custom `ANTHROPIC_BASE_URL`, `apiKeyHelper` and
`ANTHROPIC_AUTH_TOKEN` connections; and organizations under HIPAA or zero data
retention settings. API-key and Console logins are still rolling out. On a
Claude Code older than 2.1.332 (this plugin itself needs only 2.1.83) the skill
is simply absent from `/`. In every one of these cases the skill is an
addition, not a dependency: the Production Master tools and the plugin's commands
work exactly as before.

**Team and Enterprise plans.** With `/login` on those plans, MCP skills are off
until an administrator turns them on. For servers other than claude.ai
connectors — which includes this plugin's server — that is the managed setting
`disableDirectMcpSkills`: set it to `false` to allow these skills, or to `true` to
keep them off on devices where people can also sign in with a personal plan or
API key. It is a managed-settings key. See the Claude Code
[settings reference](https://code.claude.com/docs/en/settings-reference#disabledirectmcpskills).

**Approval.** In Manual or `acceptEdits` permission mode, Claude Code asks before
loading an MCP skill; **Allow this version** lasts until the hosted service
changes the skill's files. In auto mode, the default, there is no prompt.

**Needs MCP revision 2026-07-28.** Claude Code negotiates it with the hosted
service automatically. If the server's `/mcp` page has no **Protocol** row, the
connection is not on that revision and you get the tools only.

**Cursor, Codex and OpenCode.** This repo has not validated Skills over MCP on
these hosts (consistent with `Validated against: pending` above). A host that
does not implement the extension sees exactly the tools it saw before.

Sources (checked 2026-12-10): Claude Code docs, [Use skills from MCP servers](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers);
[`disableDirectMcpSkills`](https://code.claude.com/docs/en/settings-reference#disabledirectmcpskills);
the [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md) entry for 2.1.332.

## Host release notes

**Voice Chat with Agents (2026-11-06).** Realtime two-way voice with agents (IDE / Agents Window / web / iOS); separate from dictation (Cmd+Shift+Space). Optional for operator steer of local adapter sessions — no MCP registration change ([changelog](https://cursor.com/changelog)).

**Build Live Apps (2026-11-05).** Cloud Agents can publish Cursor-hosted live apps. Orthogonal to this thin-client plugin; do not move product console hosting off the canonical Vercel projects ([changelog](https://cursor.com/changelog)).

**Desktop 3.33.23 (stable download API 2026-12-06).** Stable download line **3.32.10 → 3.33.23** while the public feature write-up remains **3.11** / **2026-11-06**. Official IDE + Agents Window notes still publish through **3.31** (no 3.32/3.33 sections yet). Staff-confirmed **3.33**: Agents Window chat import skips timed-out chats and continues. Cloud Agent week-of-2026-11-09: per-environment MCP allowlists; Always create PRs by default; `network-info`; Slack MCP sign-in cards. Prior **3.32.10** covered IDE notes through **3.31** (malformed MCP args, Voice toggle, mcp.json file+line, pending-diff reopen safety).

**Agent SDK (2026-10-20).** Cursor's Agent SDK (`@grok/agent-sdk`) lets teams ship versioned PR-review / triage bots with evals ([docs](https://cursor.com/docs/agent-sdk), [changelog](https://cursor.com/changelog)). Optional and **orthogonal** to this thin-client plugin: bots may call the hosted public API / MCP only — never reimplement investigation pipeline logic here (public-repo IP boundary).

**Cloud Agent canvases + Environments API (2026-10-16).** Cloud agents can publish shareable interactive canvases; Environments API (beta) manages environments programmatically; environments support up to 300 repos and load ~5× faster ([changelog](https://cursor.com/changelog/cloud-agent-canvases-and-environments)). Optional for this thin-client plugin — no MCP registration change.

**Origin App Marketplace (2026-10-13).** Origin apps for deploy/CI/review/security ([changelog](https://cursor.com/changelog/origin-app-marketplace)). Distinct from this plugin's marketplace install path; GitHub stays install/CI source of truth.

**Remote Control (2026-10-06).** iOS can steer local Cursor agents on a paired computer ([changelog](https://cursor.com/changelog/remote-control-local-agents)). Optional operator convenience; Cloud Automations remain the unattended path.

**Security Review + Rollouts (2026-09-23).** Teams/Enterprise bots from [Automations](https://cursor.com/automations) ([docs](https://cursor.com/docs/security-agents)). Security Review comments exploitable bugs on ready PRs (drafts skipped; Bugbot keeps style/quality); use `/review-security` before push. Rollouts watches deploy health per environment — optional for this public thin-client (no product deploy surface here). [Changelog](https://cursor.com/changelog/rollouts-and-security-reviewer).

**Desktop 3.33.23 (see above).** Prior pin **3.32.10** superseded; feature write-up **3.11** / **2026-11-06**. IDE notes cover **3.26**–**3.31** (Resume-after-crash, sticky Always Run, `parent_agent_id`, Mermaid, Reduce Motion). **3.26:** resumable agents after extension-host crash; sticky Always Run when `~/.cursor/permissions.json` manages terminal allowlists. **3.27:** `parent_agent_id` on `subagentStart`/`subagentStop`; Mermaid expand/zoom/copy in markdown preview; Reduce Motion; faster first-window startup; non-UTF-8 agent I/O fixes. Retains 3.24–3.25 hook **`tool_use_id`** / **`transcript_path`** / auto-review / OOM / MCP OAuth hosted callback and 3.23 MCP allowlists / service tokens / Origin MCP. For this thin client: prefer Resume on crashed local adapter sessions; prefer service tokens over personal PATs for Cloud Agent CI triage; confirm org MCP allowlists still permit any Team MCP registration after upgrade.

**Cursor currency (desktop 3.33.23 / CLI 2026-11-19).** Feature write-up remains **3.11** (changelog through **2026-11-06** Voice Chat). The desktop download line is **3.33.23** (2026-12-06). CLI changelog through **2026-11-19**: Linux keyring login, update SHA-256 checks, rules frontmatter YAML comments, self-hosted worker hook run details; retains **2026-11-17** dashboard prompt hooks / `privateTmp` / `CURSOR_LOGIN_SHELL=0` / MCP description search / `--mint-scm-token`. Persistent sessions (`agent persist` / `/detach`) from 2026-08-26 remain useful for long local adapter smoke runs — optional; no MCP registration change. Hibernated self-hosted worker wake on follow-up is irrelevant to this thin-client plugin (constraint #4 / no self-hosted Cursor workers declared here).

The tracked pins live at the repo root:
[`.claude-code-version`](../../.claude-code-version),
[`.codex-version`](../../.codex-version), and
[`.cursor-version`](../../.cursor-version).

Codex 0.156.0 through 0.159.2 were reviewed cumulatively against this adapter. Native
worktree/task lifecycle, usage reporting, background-server recovery, stronger proxy and
network-policy enforcement, MCP OAuth/client-secret handling, opt-in instant interruption,
thread-history improvements, and GPT-6.1 Sol becoming the bundled default do not change this
repo's `.codex/config.toml` registration or thin-client command contract. The removals of
`tui.prompt_suggestions` and the bundled `plugin-creator` skill are also host-side for this
adapter. Prefer these native Codex capabilities over custom wrappers when future Codex-specific
orchestration needs them. The 0.159.2 Windows background-console fix is consumed upstream; no
repository-specific workaround is carried here.

Codex 0.160.0 through 0.164.0 were reviewed for compatibility and useful low-risk adoption. Native projectless sessions, managed worktrees, `/mcp login`, custom provider capability overrides, default instant steering and Code Mode cancellation, parallel read-only tools, `/config`, `/keymap`, `/daemon` restart, and restored thread/network permissions do not change this thin client's stdio MCP registration or command contract. Codex 0.163.0 removes the bundled patched `zsh` and retired shell flags; this repo uses `node` as its MCP command and does not set those flags. Stronger proxy checks, Windows remote MCP environment fixes and background-server recovery are consumed upstream. Prefer native Codex capabilities to custom wrappers; no speculative host configuration or MCP protocol claim is added. Direct host validation remains pending.

Codex 0.164.0 adds native `/presets`, inline `/model` and `/permissions` arguments, enterprise MCP account-grant/OAuth sign-in and credential masking for remote commands. It improves session compaction/recovery, Windows proxy authentication and macOS sandbox path protections. This adapter's local stdio MCP registration and device-code login do not require a migration; no new configuration or wrapper is introduced. Prefer native Codex authentication and session recovery if a future Codex-only integration needs them. This is a changelog review, not direct CLI validation.

Codex 0.167.0 (2026-11-06) adds `codex doctor --network-only` and `codex queue --resume`; the first is the preferred native network/WebSocket diagnostic and the second is a host-native unloaded-thread recovery path. Keyboard transcript selection, Markdown in async questions, Terra catalog expansion and safer follow-up prompts are host-only. Approval/permission persistence across resume/fork, app-server lifecycle, reasoning-token accounting and reconnection fixes require no change to this adapter's local stdio MCP registration. No new config keys, SDK/protocol claims or cross-platform changes were introduced. Direct validation remains pending.

**Codex 0.168.0–0.169.0 (2026-11-13).** Native provider discovery/configuration and custom gateway onboarding now cover more terminal and app-server workflows. Codex 0.168.0 warns about legacy `features.multi_agent` configuration and points to `agents.enabled` to disable subagents; this thin MCP client does not configure either. Codex 0.169.0 keeps project configuration and MCP servers disabled in untrusted directories even under `codex exec --sandbox workspace-write`; use explicit `--trust` only for repositories that are actually trusted. The local stdio MCP registration and Node CLI contract remain unchanged. Native provider selection and gateway authentication should be preferred over custom wrappers. No direct Codex 0.169.0 host test has been run.

Codex 0.165.0 (2026-10-27) adds built-in Google Cloud Vertex AI provider support, GPT-6.1 Terra catalog entries, session repository filtering and agent directory grouping, in-conversation reasoning-effort changes, and memory v2 defaults for new profiles. Experimental app-server attached thread forks are not used by this thin client. Dropped remote MCP requests now cancel, queued agent messages no longer restart work after interruption or Plan-mode switching, provider model-not-found errors stop retrying, default approval-reviewer behavior is corrected, and marketplace URL validation is tightened. These changes are host-side: this adapter's existing local stdio MCP registration, Node CLI command and device-code login remain unchanged. Prefer native provider/session/MCP handling instead of custom wrappers. No speculative config or protocol migration is needed; direct Codex CLI validation is still pending.

Codex 0.150.0 adds native task references, improved task naming/copy ergonomics, and an
`Interrupt` hook that can invoke commands or MCP handlers when a top-level turn is
interrupted. Codex 0.150.1 is a remote-compaction budgeting fix. Codex 0.151.0 adds a
configurable discovery grace for optional MCP servers, lets extensions inspect or replace
MCP tool results before they reach the model, improves per-repository plugin catalog
configuration and invalid-marketplace isolation, and further hardens restored permission
profiles and remote sandbox path semantics. None changes this adapter's `.codex/config.toml`
registration or MCP tool contract, so no compatibility migration is required here; the host
reliability fixes apply automatically.

Codex 0.152.0 allows package-style MCP server names containing `:`, `@`, `/`, and `.`, adds
per-tool `output_token_limit`, and lets app-server clients configure long
`thread/shellCommand` timeouts. It also makes the planning tool opt-in via
`tools.update_plan.enabled = true`. This adapter does not depend on `update_plan` and its
current MCP server names/tool outputs require no new limits, so no migration is required;
prefer these native controls over custom name-normalizing or output-truncation wrappers if a
future Codex-specific integration needs them. Codex 0.152.1 is a Guardian policy-correctness
fix with no client-side change.

Codex 0.147.0 adds an opt-in MCP 2026-07-28 protocol. Production Master's current
stdio server intentionally continues to advertise its older supported MCP
protocol; changing only the protocol string would be unsafe. A future SDK-backed
upgrade should adopt the newer protocol when paginated discovery, multi-round
requests, and non-blocking startup can be implemented and tested together.

**Claude Code notes (2.1.345 → 2.1.358).** `.claude-code-version` advances to
**2.1.358**, covering 2.1.346 through 2.1.358 (2.1.350, 2.1.351 and
2.1.355–2.1.357 list only reliability fixes; 2.1.358 changes only how auto mode
checks `rm` in Git Bash on Windows). No manifest, settings or command change.

- **Reviewed, not applicable: stricter `claude plugin validate` (2.1.349,
  2.1.353).** It now reports marketplace entries whose `hooks` is a path or
  array, and `--strict` fails on `commands`, `outputStyles` or `workflows` files
  that never load. This repo's manifests set none of those fields. `claude plugin
  validate --strict plugin` and `claude plugin validate --strict .` both pass on
  the installed 2.1.358 CLI.
- **Reviewed, not applicable: command arguments (2.1.347).** `$N` in a command is
  now a single digit. The plugin's commands use only `$ARGUMENTS`.
- **Reviewed, not applicable: hooks and models (2.1.348, 2.1.352–2.1.354).** The
  `attachments` field, `mcp_tool` hook changes and the Opus and Sonnet 5.6
  defaults do not reach this plugin, which defines no hooks and sets no `model:`.
- **Reviewed, benefits automatically: remote MCP servers (2.1.348, 2.1.349,
  2.1.353).** Claude Code keeps an HTTP server's tools after a short network
  loss, reconnects after a server restart, and no longer fails a tool call when
  only the notification stream dropped. This plugin's one server is HTTP, so
  upgrading Claude Code is the only action.

**Claude Code notes (2.1.332 → 2.1.345).** `.claude-code-version` advances to
**2.1.345**, covering 2.1.333 through 2.1.345. Registration, sandboxing
configuration shape, and command-argument handling are unchanged.

- **Adopted (docs only): invalid managed `sandbox` settings are no longer
  ignored (2.1.345).** A managed `sandbox` setting holding an invalid value
  can now restrict commands or stop Claude Code from starting. This plugin
  ships no sandbox settings, so nothing here changes; the symptom is
  noted in
  [`docs/user/troubleshooting.md`](../../docs/user/troubleshooting.md) for
  organizations that manage Claude Code settings.
- **Reviewed, not applicable: validation of `bin/` files in plugins (2.1.336).**
  `claude plugin validate` warns on files in a plugin's `bin/` directory and
  `--strict` fails on them. The plugin directory
  ([`plugin/`](../../plugin)) has no `bin/` directory. `claude plugin
  validate --strict plugin` and `claude plugin validate --strict .` both
  pass on the installed CLI (2.1.346, one patch release past the pin).
- **Reviewed, not applicable: frontmatter limits and skill frontmatter
  (2.1.337, 2.1.340).** Skill, command and agent frontmatter over 64 KB no
  longer loads, and skills accept `background: false`. The plugin's four
  commands are small prompt-only files and it ships no skill files.
- **Reviewed, not applicable: hook changes (2.1.335, 2.1.345).** The new
  `Interrupt` hook event, auto mode ignoring approvals from hooks defined in
  skills, commands and agents, and `model` / `context_window` fields in
  tool, permission and Stop hook input all concern hooks. The plugin defines
  no hooks, and `check-plugin-folder.mjs` rejects any that run local code.
- **Reviewed, not applicable: headless and permission behavior (2.1.337,
  2.1.340, 2.1.345).** `claude -p` exits 1 with `is_error: true` when auto
  mode cannot check an action, `acceptEdits` asks before every `mv`, and
  sandboxed Bash is checked like any other command in auto mode. The plugin's
  commands run no Bash, and this repo's own CI workflow
  (`.github/workflows/claude.yml`) uses `claude-code-action`, which does not
  rely on any of these.
- **Reviewed, benefits automatically / no action: plugin and MCP fixes
  (2.1.341, 2.1.345).** Plugins are no longer uninstalled after a
  marketplace rename when the marketplace cannot be read; `claude plugin
  install` for official plugins works on a never-opened machine;
  background-hook failures are shown; remote MCP servers no longer force a
  repeat sign-in when several sessions use them at once; and sandboxed
  commands no longer read saved SSH and cloud logins by default. Upgrading
  Claude Code is the only action.
- **Reviewed, optional: `/plugin install <git address>` (2.1.337).** An
  additional way to install a plugin from a git address. The documented
  install path (adding this repo as a marketplace) is unchanged.
- **Version-check note:** this run's installed `claude` CLI reports
  `2.1.346 (Claude Code)`, one patch release newer than the pin; the pin
  follows the newest release reviewed, 2.1.345.

**Claude Code notes (2.1.327 → 2.1.332).** `.claude-code-version` advances to
**2.1.332**, covering 2.1.328 through 2.1.332. Registration, sandboxing
configuration shape, and command-argument handling are unchanged.

- **Adopted: documented the one-sided MCP background-task fix for servers
  that set headers (2.1.330).** 2.1.330 lets a backgrounded session keep
  following a running MCP task after you move it behind — "but not if its
  server uses stdio or sets headers." This plugin's one `mcpServers` entry
  is `type: "http"` with a templated `headers.Authorization`, so it does
  not get the improved tracking: an investigation started with
  `/production-master:investigate` and then backgrounded can still show as
  stopped even though it is still running on the hosted service. Documented
  as a known limitation in
  [`docs/user/troubleshooting.md`](../../docs/user/troubleshooting.md)
  under "Claude Code: the plugin's access token," where users already look
  for this server's connection behavior. No manifest change fixes this —
  the `Authorization` header is required by the hosted service, not
  optional.
- **Adopted: documented the new `/mcp` "Server message" row for remote HTTP
  MCP servers (2.1.329).** `/mcp` now shows a "Server message" row with the
  JSON-RPC error text a remote HTTP MCP server sends back when it refuses
  the connection. For this plugin's `production-master` server, that
  surfaces the hosted service's own wording for an expired or revoked
  token directly in `/mcp`, instead of only Claude Code's generic
  "unauthorized." Added a pointer to this in
  [`docs/user/troubleshooting.md`](../../docs/user/troubleshooting.md)'s
  auth-error entry.
- **Reviewed, flag for future action: managed `extraKnownMarketplaces`
  auto-update defaulting to on, effective on or after November 30, 2026
  (2.1.331).** This repo is its own marketplace
  ([`.claude-plugin/marketplace.json`](../../.claude-plugin/marketplace.json));
  an organization that adds it via managed settings'
  `extraKnownMarketplaces` will start auto-updating by default once that
  change ships, unless the admin sets `"autoUpdate": false` on the entry.
  This is an admin-side managed-settings choice, not something this repo's
  manifest controls — no action here, but worth surfacing if a team that
  pins this marketplace by commit for review purposes is ever identified.
- **Version-check note:** this run's installed `claude` CLI reports `claude
  --version` → `2.1.332 (Claude Code)`, matching the newest entry published
  on the official changelog.
- **Reviewed, not applicable: `optionalDependencies` for plugin manifests
  (2.1.331).**
  [`plugin/.claude-plugin/plugin.json`](../../plugin/.claude-plugin/plugin.json)
  declares no `dependencies` of any kind for Claude Code to mark optional —
  this plugin's one MCP server is declared inline, not installed as a
  dependency.
- **Adopted (docs only): skills from MCP servers shown as `server:skill` in
  the `/` menu (2.1.332), and a new `PreSkillShellCommand` hook event.** The
  hosted service now serves a skill over its existing MCP endpoint, so this
  plugin's `production-master` server is a source Claude Code lists skills
  from; it appears as
  `plugin_production-master_production-master:<skill>` — see
  [Skills served by the hosted service](#skills-served-by-the-hosted-service-mcp-skills-extension).
  The plugin still ships no skill files and no hooks — [constraint
  #4](../../.claude/rules/constraints.md) and the `LOCAL_CODE_HOOK` guard in
  [`check-plugin-folder.mjs`](../../scripts/check-plugin-folder.mjs) — so
  `PreSkillShellCommand` has nothing to act on here, and `plugin.json` is
  unchanged. `claude plugin validate plugin/.claude-plugin/plugin.json`'s
  "Provides" listing still shows only the one `mcpServers` entry and four
  prompt-only commands, because served skills are not part of the manifest.
- **Reviewed, not applicable: fixes scoped to local, stdio, WebSocket, or
  SSE MCP servers (2.1.328–2.1.332), and to Claude Code's own `claude mcp
  login`/OAuth device-code MCP sign-in (2.1.329–2.1.330).** This plugin's
  one server is a remote `http` endpoint authenticated with a static
  bearer token templated from `userConfig.api_token`, not Claude Code's own
  OAuth MCP login flow, and it is registered inline in `plugin.json`, not
  run as a local or stdio process.
- **Reviewed, not applicable: self-hosted-runner-specific fixes and
  additions across 2.1.328–2.1.330.** [Constraint
  #5](../../.claude/rules/constraints.md) keeps this repo on GitHub-hosted
  `ubuntu-latest` runners only; none of this plugin's own CI or docs
  reference the self-hosted runner.
- **Reviewed, benefits automatically / no action: HTTP MCP servers
  reconnecting by themselves after a slow or stalled reconnect (2.1.329);
  Claude being told when a connected server's tools fail to load instead
  of assuming it has none (2.1.329); the "JSON schema is invalid" failure
  fixed for sessions with many MCP tools (2.1.330); `/mcp` now listing
  plugin-registered servers under "Plugin MCPs" rather than alongside
  built-ins (2.1.330); a server's `/mcp` page staying open with the
  failure cause in view on Reconnect (2.1.330); and freezes/runaway memory
  fixed for long permission-rule and hook-output checks (2.1.331).** All
  six describe the client-side MCP connection and permission-rule
  machinery this plugin relies on (one `http` server, a sizeable
  [`.claude/settings.json`](../../.claude/settings.json) allow/deny list)
  without needing any manifest, settings, or docs change beyond the two
  items adopted above — upgrading Claude Code is the only action.
- This repo's own `claude plugin validate .` and `claude plugin validate
  plugin/.claude-plugin/plugin.json` were re-run on the installed 2.1.332
  CLI: both still pass with no findings. `npm run check:plugin` stays
  clean (8 files, no directory findings). `npm run build`, `npm test` (460
  passed, 1 pre-existing skip), and `npm run lint` all ran clean on this
  pass.

**Claude Code notes (2.1.322 → 2.1.327).** `.claude-code-version` advances to
**2.1.327**, covering 2.1.323, 2.1.325, 2.1.326, and 2.1.327 (2.1.324 was
never published as a separate entry). Registration, sandboxing
configuration shape, and command-argument handling are unchanged.

- **Adopted: `engines["claude-code"]` in `plugin.json` (added 2.1.323).**
  Claude Code now refuses to install, update, or load a plugin outside the
  Claude Code version range its manifest states, and picks the newest
  version that fits on install/update. This plugin had declared no floor at
  all, so [`plugin/.claude-plugin/plugin.json`](../../plugin/.claude-plugin/plugin.json)
  now sets `"engines": {"claude-code": ">=2.1.83"}`. That floor is not
  arbitrary: this plugin's manifest depends on `userConfig` with external,
  keychain-backed `sensitive: true` storage (`api_token`) and on an `http`
  MCP server entry whose `headers.Authorization` is templated from
  `${user_config.api_token}` — both of which this repo's own
  [`check-plugin-folder.mjs`](../../scripts/check-plugin-folder.mjs) guard
  (`USER_CONFIG`, `LOCAL_CODE_MCP`) requires. `userConfig` with external
  prompting and keychain/credential-file storage for `sensitive: true`
  values shipped in 2.1.83 (confirmed against the official
  `anthropics/claude-code` `CHANGELOG.md`, not guessed); the `http` MCP
  transport this plugin's one server uses has been supported since 1.0.27
  and is not the binding constraint. `plugin.json` version bumps to
  **0.2.1** for this manifest change. `claude plugin validate .` and `claude
  plugin validate plugin/.claude-plugin/plugin.json` both still pass with
  the new field present, and `npm run check:plugin` is unaffected (it does
  not inspect `engines`).
- **Version-check note:** this run's installed `claude` CLI reports `claude
  --version` → `2.1.327 (Claude Code)`, matching the newest entry published
  on the official changelog.
- **Reviewed, not applicable: Code Mode, an experimental opt-in where
  Claude writes JavaScript to call its tools (2.1.323).** Code Mode is a
  session/host opt-in, not something a plugin manifest declares or needs to
  support; this repo's plugin remains a manifest, prompt-only commands, and
  one remote MCP server (constraint #4 — no pipeline/agent logic of this
  repo's own either way).
- **Reviewed, not applicable: type checking of a plugin's TypeScript hooks
  module in `claude plugin validate`, and the `$` nouns a mod's
  `engine.create` hook adds, shown in `claude plugin validate` (2.1.323).**
  This plugin declares no hooks and is not a mod — [constraint
  #4](../../.claude/rules/constraints.md) (no hooks of this repo's own) and
  the directory's own `LOCAL_CODE_HOOK` guard in
  [`check-plugin-folder.mjs`](../../scripts/check-plugin-folder.mjs).
- **Reviewed, not applicable: a startup warning when a plugin's language
  server can't start (2.1.323), and plugin MCP bundles (`.mcpb`, `.dxt`)
  unpacking under the plugins directory instead of `.mcpb-cache` (2.1.325).**
  This plugin declares no `lspServers` and ships no MCP bundle — its one
  server is a remote `http` endpoint declared inline in `plugin.json`
  (`LOCAL_CODE_LSP` / `LOCAL_CODE_MCP` guards, same constraint).
- **Reviewed, not applicable: `claude plugin install` and `/plugin` warning
  instead of reporting success when a plugin's install command writes to
  stderr (2.1.323).** This plugin has no install command — it is a remote
  MCP registration plus prompt-only commands; Claude Code needs no Node.js
  to use it (see the Quick Start section of the [README](../../README.md)).
- **Reviewed, not applicable: `CLAUDE_CODE_AUTO_MODE_MODEL` support for
  Claude Desktop sessions on third-party providers (2.1.323); a managed
  `strictPluginOnlyCustomization` lock on agents and skills taking effect in
  already-running sessions (2.1.325); and marketplace `ref` accepting the
  full commit ID of any branch or tag commit (2.1.325).** The first two are
  session/organization settings this repo's own `.claude/settings.json` and
  manifests declare no opinion on; the third is a marketplace-pinning
  feature this repo's
  [`marketplace.json`](../../.claude-plugin/marketplace.json) does not use
  (its one entry pins no `ref` at all).
- **Reviewed, benefits automatically / no action: plugins with a malformed
  `plugin.json` display field (such as `author` or `homepage`) now load,
  with their hooks and MCP servers, instead of being refused (2.1.325); a
  note in `/plugin` and `claude plugin list` when such a field is ignored
  (2.1.326); and a sandboxed `git checkout`/`stash`/autostash pull now
  warning Claude when it cannot update protected files such as those in
  `.claude` (2.1.325).** Checked this plugin's `author` and `homepage`
  fields against the schema — both are well-formed, so the first two are
  defensive fixes for a case this repo doesn't hit. The sandbox note
  benefits any contributor session running a sandboxed git pull/checkout
  against this repo's own `.claude/` with no config change needed here.
- This repo's own `claude plugin validate .` and `claude plugin validate
  plugin/.claude-plugin/plugin.json` were re-run on the installed 2.1.327
  CLI after adding `engines`: both still pass with no findings.
  `npm run check:plugin` stays clean (8 files, no directory findings).
  `npm run build`, `npm test` (440 passed, 1 pre-existing skip), and `npm
  run lint` all ran clean on this pass.

**Claude Code notes (2.1.318 → 2.1.322).** `.claude-code-version` advances to
**2.1.322**, covering 2.1.319, 2.1.321, and 2.1.322 (2.1.320 was never
published as a separate entry). Registration, sandboxing configuration
shape, and command-argument handling are unchanged. Nothing in this delta is
adopted or closes a real gap in this repo's own rules; every item is
reviewed line by line and ruled not applicable by [constraint
#4](../../.claude/rules/constraints.md) (no pipeline/agent logic, no hooks,
mods, subagents, or MCP server of this repo's own for Claude Code) or
[constraint #5](../../.claude/rules/constraints.md) (no self-hosted
runner):

- **Version-check note:** this run's installed `claude` CLI reports `claude
  --version` → `2.1.322 (Claude Code)`, matching the newest entry published
  on the official changelog.
- **Reviewed, not applicable: the MCP OAuth redirect secret-leak fix and
  the Bash sandbox-escape-on-worktree-create fix (2.1.321).** This repo's
  `production-master` MCP server authenticates with a plain `Authorization:
  Bearer ${user_config.api_token}` header declared in
  [`plugin/.claude-plugin/plugin.json`](../../plugin/.claude-plugin/plugin.json)
  — never Claude Code's own `claude mcp login` OAuth flow — so there is no
  OAuth redirect of this repo's own for the fix to touch; and this repo's
  contributor workflow is fork-and-branch per
  [CONTRIBUTING.md](../CONTRIBUTING.md), never `claude agents`
  teleport/worktrees (same reasoning as the 2.1.309 worktree note above).
- **Reviewed, not applicable: Claude Fable 5.2 becoming the default Fable
  model, and fast mode on Vertex (2.1.321, 2.1.322).** Both are model-call
  surface this repo defines none of — constraint #4, no LLM/model-provider
  SDK import of any kind.
- **Reviewed, not applicable: MCP tasks in the terminal,
  `permissions.denyInsteadOfPrompting`, and `--settings <file>` for `claude
  remote-control` (2.1.319, 2.1.321).** MCP task backgrounding is something
  an MCP *server* opts into; the hosted Production Master service owns that
  surface, not this thin client (constraint #4). The other two are
  session/host settings this repo declares no opinion on in
  [`.claude/settings.json`](../../.claude/settings.json).
- **Reviewed, benefits automatically / no action: slash commands typed
  after a leading space, tab, or newline now run instead of being sent as
  text, and `/context`'s token-usage estimate no longer overcounts tool
  definitions (2.1.319, 2.1.322).** General CLI correctness fixes; this
  repo's four commands and one MCP server benefit with no config change.
- **Reviewed, not applicable: plugin dependency installs on `claude plugin
  update`/"Update now", and `${CLAUDE_PLUGIN_ROOT}` substitution in a
  plugin's `subagentStatusLine` (2.1.319).** This repo's
  [`marketplace.json`](../../.claude-plugin/marketplace.json) ships exactly
  one plugin with no declared dependencies, and defines no
  `subagentStatusLine` (constraint #4, no subagents).
- This repo's own `claude plugin validate .` and `claude plugin validate
  plugin/.claude-plugin/plugin.json` were re-run on the installed 2.1.322
  CLI: both still pass (the one pre-existing, unrelated `ICON_MISSING`
  directory warning is unchanged from prior passes). `npm run build`,
  `npm test`, and `npm run lint` all ran clean on this pass.

**Claude Code notes (2.1.312 → 2.1.318).** `.claude-code-version` advances to
**2.1.318**, covering 2.1.314, 2.1.316, 2.1.317, and 2.1.318 (2.1.313 and
2.1.315 were never published as separate entries). Registration, sandboxing
configuration shape, and command-argument handling are unchanged. Nothing in
this delta is adopted or closes a real gap in this repo's own rules; every
item is reviewed line by line and ruled not applicable by [constraint
#4](../../.claude/rules/constraints.md) (no pipeline/agent logic, no hooks,
mods, subagents, or MCP server of this repo's own for Claude Code) or
[constraint #5](../../.claude/rules/constraints.md) (no self-hosted runner):

- **Version-check note:** this run's installed `claude` CLI reports `claude
  --version` → `2.1.318 (Claude Code)`, matching the newest entry published
  on the official changelog — the first pass in a while where the local
  binary and the changelog's newest published entry agree exactly.
- **Reviewed, not applicable: `permissions.blockWritesOutsideWorkingDirectories`
  and the Agent SDK `onFailure: "block"` hook option (2.1.314, 2.1.317).**
  Both are host-side settings/mod surfaces for sessions and hooks this repo
  defines none of — it registers for Claude Code as four plain
  prompt-only slash commands plus a remote MCP server, nothing deeper.
- **Reviewed, not applicable: the `claude plugin validate` custom-named
  marketplace file fix (2.1.318).** This repo's marketplace manifest is
  already named `marketplace.json` — the standard name the fix was about
  accepting as a *non-standard* name — so there is nothing to change.
  `claude plugin validate .claude-plugin/marketplace.json` and `claude
  plugin validate plugin/.claude-plugin/plugin.json` were re-run on the live
  2.1.318 CLI: both still pass.
- **Reviewed, not applicable: pooled group budgets, `CLAUDE_CODE_SUBAGENT_EFFORT`,
  fast-mode deprecation for Opus 4.8, idle compaction, and the email-address
  network-send check (2.1.314, 2.1.316, 2.1.317).** All are
  organization/gateway admin, subagent, or model-call surface this repo
  defines none of (constraint #4). Everything else across 2.1.314–2.1.318 —
  VS Code, Remote Control, Cloud sessions, Claude Tag, and Code Review
  product changes, plus host-side CLI reliability fixes — applies
  automatically with no config change.

**Claude Code notes (2.1.306 → 2.1.312).** `.claude-code-version` advances to
**2.1.312**, covering 2.1.307 through 2.1.312 (six releases, the first time
this repo's pin has advanced since the prior pass). Registration, sandboxing
configuration shape, and command-argument handling are unchanged. Nothing in
this delta is adopted or closes a real gap in this repo's own rules; one
item is flagged as relevant to a sibling repo rather than this one, and
everything else is reviewed line by line and ruled not applicable by
[constraint #4](../../.claude/rules/constraints.md) (no pipeline/agent
logic, no hooks, mods, subagents, or MCP server of this repo's own for
Claude Code) or [constraint #5](../../.claude/rules/constraints.md) (no
self-hosted runner):

- **Version-check note:** this run's installed `claude` CLI reports `claude
  --version` → `2.1.316 (Claude Code)`, newer than the newest entry actually
  published on the official changelog (2.1.312, dated 2026-10-27). The pin
  advances to 2.1.312 — the changelog's newest published entry, and this
  task's defined compatibility target — rather than to the ahead-of-changelog
  local binary version, so a future pass should re-review 2.1.313–2.1.316 once
  those are documented on the changelog.
- **Reviewed, flagged for a sibling repo, not applicable here: the HTTP-MCP
  double-dispatch fix (tool calls sent twice when the connection closed
  mid-call, 2.1.307).** As the 2.1.268 MCP-secret-masking note and the
  2.1.274 MCP-client-v2 note above already established, this repo's Claude
  Code path registers via `/plugin install` and execs a binary from
  [`commands/`](../../commands), never an `.mcp.json` server — so there is
  no registered Claude Code MCP connection of this repo's own for the fix to
  touch. `production-master-mcp` runs an HTTP MCP transport and is the repo
  this fix actually matters for.
- **Reviewed, not applicable: `/claude-api api-version`, the
  `claude_code.safety_event` OpenTelemetry event, and `@claude review
  stop`/`off`/`pause` for Code Review subscriptions (2.1.307).** As the
  2.1.278 note below already established, this repo is used from a terminal
  or from [`claude.yml`](../../.github/workflows/claude.yml)'s
  comment-triggered `anthropics/claude-code-action@v1` job, never the
  separate auto-PR "Code Review" product those controls govern; this repo
  configures no OpenTelemetry exporter or Claude-apps-gateway of its own
  (constraint #4).
- **Reviewed, not applicable: VSCode-extension TLS/certificate handling, a
  WebSearch-budget notice wording tweak, an `axScreenReader` settings-tier
  restriction, and self-hosted-runner changes (2.1.307).** This repo is
  never used from the VS Code extension (same reasoning as the 2.1.278
  note), makes no model calls of its own, and runs CI on GitHub-hosted
  `ubuntu-latest` runners only — constraint #4 and constraint #5.
- **Reviewed, not applicable: fork subagents launched together now each
  know which launch is their own (2.1.307).** This repo's five commands
  spawn no subagents of their own (constraint #4) — there is no "launched
  together" case here.
- **Reviewed, not applicable: a worktree-create change that no longer
  fetches on demand (2.1.309).** This repo's contributor workflow is
  fork-and-branch, per [CONTRIBUTING.md](../CONTRIBUTING.md), never `claude
  agents` teleport/worktrees (same reasoning as the 2.1.274 note below).
- **Reviewed, not applicable: `Monitor` tool provider expansion (2.1.310).**
  This repo uses no `Monitor` watch or `Workflow` tool script of its own
  (constraint #4), the same reasoning as the 2.1.269
  `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS` note below.
- **Reviewed, benefits automatically / no action: a one-way `/compact`-disable
  setting (2.1.311).** Session-level behavior with no
  [`.claude/settings.json`](../../.claude/settings.json) field for this repo
  to set.
- **Reviewed, not applicable: dropping the `-1m` model-name-suffix
  convention (2.1.311).** This repo makes no model calls of its own
  (constraint #4) — no model name of this repo's own to rename.
- **Reviewed, benefits automatically / no action: output-format
  control-character escaping (2.1.311).** General correctness fix to
  `--output-format json`/`stream-json`; this repo scripts no parsing of the
  `claude` CLI's own output (its five commands exec the thin-client binary
  over `Bash`, and [`claude.yml`](../../.github/workflows/claude.yml) runs
  `anthropics/claude-code-action@v1` interactively, not via scripted output
  parsing) — nothing here to break or to fix.
- **Reviewed, not applicable: a lower-bound fix to subagent
  `autoCompactWindow` (2.1.312).** This repo defines no subagents of its own
  (constraint #4).
- **Reviewed, not applicable: the per-event hook-concurrency cap raised from
  12 to 24 (2.1.312).** This repo defines no hooks under `.claude/`
  (constraint #4) — same reasoning as the 2.1.301–2.1.306 12-concurrent-hook
  note below, just a higher number to not apply to.
- This repo's own `claude plugin validate .` and `claude plugin validate
  .claude-plugin/plugin.json` were re-run on the installed 2.1.316 CLI: both
  still pass (one pre-existing, unrelated `ICON_MISSING` directory warning,
  unchanged from prior passes and out of scope for a Claude-Code-version
  review). `npm run build`, `npm test` (292/292 passing), and `npm run lint`
  all ran clean on this pass.

**Claude Code notes (2.1.300 → 2.1.306).** `.claude-code-version` advances to
**2.1.306**, covering 2.1.301 through 2.1.306 (2.1.301 and 2.1.302 shipped
together; 2.1.303 published no itemized entries beyond bug fixes and
reliability improvements). Registration, sandboxing configuration shape, and
command-argument handling are unchanged. Nothing here is adoptable as a
one-line config change, and — unlike the 2.1.296/2.1.299 round above — nothing
closes a real gap in this repo's own rules; reviewed line by line regardless:

- **Reviewed, not applicable: everything mod-, hook-, MCP-server-, gateway-,
  and managed-settings-shaped across 2.1.301–2.1.306** — `.catch` on a mod
  hook now running only on throw or timeout, `$.env.set` resolving `{}`/
  `{ deny }`, the 12-concurrent-hook-per-event cap, fork subagents defaulting
  on and subagents always backgrounding in Desktop/VS Code, `-p`/SDK sessions
  starting in `default` permission mode on third-party integrations or with
  telemetry off, a mod's `tool.check` event gaining `decider: "person"`/
  `e.isReadOnly`, the 1,024-hooks/16,384-character skill-source cap,
  `sandbox.allowNestedUserNamespaces`, and the narrower `allowedMcpServers`
  filter for a `managed-mcp.json` stdio server — this repo defines no hooks,
  mods, subagents, or managed settings of its own
  [constraint #4](../../.claude/rules/constraints.md); for Claude Code it
  registers only as four plain prompt-only slash commands under
  [`commands/`](../../commands), nothing deeper.
- **Reviewed, not applicable: the stdio MCP protocol-2026-07-28 "no tools"
  display fix (2.1.301/2.1.302).** Same reasoning — this plugin defines no
  `.mcp.json` server for Claude Code at all, unlike the Cursor/Codex adapters'
  own MCP registrations reviewed separately above.
- **Adopted as documentation: the 2.1.302 plugin install and config-write
  fixes.** Before 2.1.302, `claude plugin install` (and other `claude plugin`
  subcommands) could exit before a queued settings or config write finished,
  so an install could look successful while the registration was lost or a
  `.tmp` file was left behind. 2.1.302 also fixes git-sourced plugins showing
  version "unknown" and marketplaces re-cloning on every refresh when git
  defaults to the reftable ref format, which affects this repo's own
  `owner/repo` marketplace source. Neither needs a config change here, but
  both change what a user on an older CLI sees after the install path in the
  [quick start](quick-start.md), so that page now says so and the
  [troubleshooting](troubleshooting.md) registration notes point at the
  2.1.302 floor.
- **Reviewed, benefits automatically / no action: the rest of 2.1.301–
  2.1.306.** The `claude -p` cloud-session "Not logged in" false-error fix and
  the MCP-tools-heavy "prompt is too long" false-error fix (2.1.306), `Input`'s
  new `rows` option and hook `ask` prompts now naming the plugin that raised
  them (2.1.301/2.1.302), `/auto-mode-setup` and `/claude-api
  managed-agents-secure` (2.1.304), tool search on by default behind a custom
  `ANTHROPIC_BASE_URL` (2.1.304), `CLAUDE_CODE_RETRY_WATCHDOG_USAGE_LIMIT_RECHECK_MS`
  (2.1.305), and the `/artifacts` delete-confirmation keybinding change
  (2.1.305) apply to any session on this repo the next time it pulls a newer
  Claude Code, with no config change needed. 2.1.303 shipped bug fixes and
  reliability improvements only, with no itemized entries.

This repo's own `claude plugin validate .` and `claude plugin validate
.claude-plugin/plugin.json` were re-run on the live 2.1.306 CLI: both still
pass, with nothing new for either manifest check to flag.

**Claude Code notes (2.1.293 → 2.1.300).** `.claude-code-version` advances to
**2.1.300**, covering 2.1.294, 2.1.295, 2.1.296, 2.1.299, and 2.1.300 (2.1.297
and 2.1.298 were never published as separate changelog entries). Registration,
sandboxing configuration shape, and command-argument handling are unchanged.
Nothing here is adoptable as a one-line config change; two items close real
gaps in protections this repo already relies on, one closes a display/
spoofing gap relevant to a public fork-PR-driven repo, one is a reliability
fix directly relevant to how this plugin is installed, one is a required
`claude plugin validate`/README re-check, and everything else is either a
managed-org/gateway/model/mods/hooks/OTel/Workflow/self-hosted-runner/Cowork/
Artifact/Claude-Tag surface [constraint #4](../../.claude/rules/constraints.md)
(or [constraint #5](../../.claude/rules/constraints.md)) rules out, or
host-side UI/reliability work with no hook into this repo's four prompt-only
commands:

- **Documented: Bash permission checks could auto-approve a command prefixed
  with a `BASH_ARGV0=...` shell-variable assignment that then used that
  variable, bypassing a deny rule written for the plain command (2.1.296).**
  This is the same class of gap the 2.1.289 `FOO=bar git push --force origin
  main` fix closed for this repo's two
  [`.claude/settings.json`](../../.claude/settings.json) deny entries
  (`Bash(git push --force *)`, `Bash(git push -f *)`), there specifically so
  an auto-mode session can never force-push to `main`
  ([constraint #2](../../.claude/rules/constraints.md)) — this time via
  `BASH_ARGV0` rather than a plain prefix assignment. Update Claude Code; the
  deny entries themselves need no change.
- **Documented: a sandboxed command on macOS could read or write a denied
  path by its real location when the denied path passes through a symlink
  (2.1.299).** Closes a further gap in the same credentials-file-symlink
  protection story as the 2.1.236 wildcard-`denyRead`-hardening and 2.1.247
  symlink-deletion fixes above, and the 2.1.287 symlink-write-now-prompts fix
  below — relevant to anyone protecting a `PM_ACCESS_TOKEN` credentials file
  living outside the checkout with a sandbox `denyRead`/`denyWrite` entry on
  macOS. Update Claude Code; no change to the credentials file's location or
  any existing deny entry is needed.
- **Documented: a skill or command whose file/folder name contains hidden,
  direction-changing, or blank-like characters, or `<`/`>`, is no longer
  offered until renamed — such a `name:` is now ignored (2.1.299).** On this
  public, fork-PR-driven repo, a malicious contribution could previously add
  a file under [`commands/`](../../commands) or
  [`.claude/skills/`](../../.claude/skills) whose display name used one of
  these characters to visually spoof one of this plugin's four genuine slash
  commands (`/investigate`, `/connect`, `/update`, `/setup`) or
  its two skills. Update Claude Code; none of this repo's own file or folder
  names use any of the now-rejected characters, so nothing here needs
  renaming — the fix only closes the door on a future malicious addition.
- **Documented: `claude plugin install`/`enable`/`disable`/`marketplace add`
  retries a GitHub `owner/repo` plugin source's clone over HTTPS when no
  GitHub SSH key is configured, on Windows (2.1.296).** This is exactly how
  this plugin is installed —
  [Quick Start](quick-start.md#1-install-the-client-in-your-editor)'s
  `claude plugin install production-master --marketplace
  ProductionMasterAI/production-master` (or the two-step
  `/plugin marketplace add`/`/plugin install` form) names a bare
  `ProductionMasterAI/production-master` GitHub source — so a Windows
  contributor with no SSH key configured for GitHub previously saw the
  install fail outright instead of falling back to HTTPS. Update Claude
  Code; no change to the install instructions themselves is needed. Noted in
  [Quick Start](quick-start.md#1-install-the-client-in-your-editor) as a
  Windows-specific reliability note.
- **Reviewed, no change needed: `claude plugin validate`'s new advice when a
  plugin's README has no install line (2.1.295).** It only ever prints the
  line to paste and never changes the exit code, even with `--strict`.
  [README.md](../../README.md) already has one (the `/plugin marketplace
  add`/`/plugin install` block quick-start also shows), so there is nothing
  for the advisory to flag.
- **Reviewed, a refinement to an already-tracked, not-yet-adopted option:
  `claude plugin eval`'s new `--disallow-tools`/`disallowed_tools` case field
  (2.1.299).** Lets an eval case keep specific built-in tools (such as
  `Agent`) out of a run. This narrows, but does not resolve, the open
  question already tracked for this repo's single plugin having no automated
  eval/smoke-test suite — see Future opportunities in the tracking PR.
- **Reviewed, not applicable: everything hook-, mod-, MCP-server-, gateway-,
  OTel-, Workflow-, Cowork-, Artifact-, and self-hosted-runner-shaped across
  2.1.294–2.1.300** — `onFailure: "block"` for command/HTTP hooks and the
  change making a blocked action refuse rather than let through on hook
  failure (2.1.295/2.1.299), `UserPromptSubmit` running before skill/command
  expansion and the skill-frontmatter-hook ordering change (2.1.299), the
  `agent.spawn`/`turn.start`/`prompt.change`/`prompt.submit`-adjacent mod
  hooks and every `$.ui.*`/`$.session.*`/`$.prompt.*` mod API addition
  (2.1.295–2.1.300), the MCP allow-rule exact-server-name-match change and
  the MCP-tool-description/instruction length changes (2.1.295/2.1.296/
  2.1.299), Claude Haiku 5.5/Sonnet-cache-price/model-availability items, the
  Claude apps gateway additions (the `code` managed-policy key, `desktop`
  policy handling, `forceLoginMethod: "gateway"`, `CLAUDE_CODE_ATTRIBUTION_
  HEADER`, `timeouts.upstream_ttfb_ms`, per-upstream `models` lists), the
  OpenTelemetry GenAI semantic-convention attributes and new `api_request`
  cache-token fields, `/advisor` on AWS, the `Workflow`-tool and subagent
  additions (`autoCompactWindow`, `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL`,
  32-skill subagent preload cap), Cowork cloud-session and self-hosted-runner
  orchestrator changes (`--shutdown-drain-sec` and the rest), and the
  Artifact-tool publish/watch-limit changes — is either a managed-org/
  gateway/model/mods/hooks/OTel/Workflow/Cowork/Artifact surface
  [constraint #4](../../.claude/rules/constraints.md) rules out, a
  self-hosted-runner surface [constraint #5](../../.claude/rules/constraints.md)
  rules out, or this repo defines/runs none of (no hooks, no mods, no
  `.mcp.json` server, no subagents, no `Workflow` tool script). This repo
  makes no model calls of its own either way.
- **Reviewed, benefits automatically / no action: the rest of
  2.1.294–2.1.300.** General session reliability and correctness fixes
  (idle terminal compaction, the exit-force-kills-background-commands
  change, the WSL2 `bwrap` sandboxed-command-startup fix, Bash permission
  check accuracy for for-loops over glob patterns, the Grep `-l`/`-c`/`-r`
  flag-handling fix, the HTTP MCP connection memory leak noted in the
  2.1.293 entry below, and the large volume of terminal/VSCode/Claude-Tag/
  Code-Review/Remote-Control UI and Windows-specific fixes) apply to any
  session on this repo the next time it pulls a newer Claude Code, with no
  config change needed. Nothing here changes registration, sandboxing
  shape, or command-argument handling beyond the items documented above.

**Claude Code notes (2.1.286 → 2.1.293).** `.claude-code-version` advances to
**2.1.293**, covering 2.1.287 through 2.1.293 — all seven published as their
own entries, no gap. Registration, sandboxing configuration shape, and
command-argument handling are unchanged. One item is adopted, two are
documented because they close real gaps in protections this repo already
relies on, one is a required `claude plugin validate` re-check, one is a
genuinely new surface not yet adoptable, and everything else is either a
managed-org/gateway/model/mods/self-hosted-runner surface
[constraint #4](../../.claude/rules/constraints.md) rules out or host-side
UI/reliability work with no hook into this repo's four prompt-only commands:

- **Adopted: the `claude plugin install <plugin> --marketplace <source>`
  CLI flag, now shown in [Quick Start](quick-start.md) (2.1.292).** This is a
  new flag on the `claude` binary itself, distinct from the already-adopted
  2.1.275 `/plugin install <plugin> --marketplace <source>` *slash command*
  run inside a session. `claude plugin install production-master
  --marketplace ProductionMasterAI/production-master` adds the marketplace
  and installs the plugin from a plain shell before a Claude Code session
  even starts — useful for scripting a contributor's environment setup.
  [Quick Start](quick-start.md#1-install-the-client-in-your-editor) now shows
  it as a terminal alternative alongside the existing in-session one-liner
  and the archive-source note.
- **Documented: a shell write through a repo-committed symlink onto a
  sensitive file now prompts instead of writing through it silently
  (2.1.287).** Before 2.1.287, a sandboxed session whose Bash tool wrote
  through a tracked symlink resolving outside the expected write area could
  modify the symlink's target with no permission prompt. On a public,
  fork-PR-driven repo this matters: a malicious contribution could commit a
  symlink inside the checkout pointing at a path meant to stay protected —
  the same class of file the 2.1.247 symlink-deletion fix and
  `blockReadsOutsideWorkingDirectories` (below) already guard, such as a
  `PM_ACCESS_TOKEN` credentials file living outside the checkout. Update
  Claude Code; [`.claude/settings.json`](../../.claude/settings.json)'s
  existing rules need no change — this closes a gap in enforcement, not a
  rule to rewrite. Noted in
  [Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code).
- **Documented: sandboxed Bash deny/ask rules could miss a command prefixed
  with an environment-variable assignment under auto-mode's sandbox
  auto-allow (2.1.289).** Before 2.1.289, a command shaped like `FOO=bar git
  push --force origin main` could evade a deny rule written as `Bash(git
  push --force *)` — exactly one of this repo's two
  [`.claude/settings.json`](../../.claude/settings.json) deny entries
  (`Bash(git push --force *)`, `Bash(git push -f *)`), there specifically so
  an auto-mode session can never force-push to `main` per
  [constraint #2](../../.claude/rules/constraints.md). Fixed in 2.1.289;
  update Claude Code, the deny entries themselves need no change. Noted in
  [Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code).
- **Reviewed, re-verified: `claude plugin validate`'s 2.1.290 additions
  (reporting of gating hooks and `.catch` presence under `--json`, as
  `gatingHooks`).** Re-ran `claude plugin validate .` and `claude plugin
  validate .claude-plugin/plugin.json` on 2.1.293 itself: both still pass.
  This repo's manifests define no hooks of their own, so there is nothing for
  the new check to report on.
- **Reviewed, a genuinely new surface but not adoptable yet: Claude Mods
  (2.1.287, extended through 2.1.292).** Plugins can now modify deeper Claude
  Code behavior — a new `$.tool.register`/`$.ui.*`/`$.model.complete` hook
  surface for a plugin's own live panes, status lines, toasts, and tool
  schemas. This repo's single plugin is intentionally four prompt-only slash
  commands with no hooks or deeper behavior today; a mod could, say, surface
  this repo's own build/verify status in a status line, but that is a new
  plugin component with its own design and review surface, not a one-line
  config change — tracked in Future opportunities rather than added here.
- **Reviewed, not applicable: Claude Haiku 5.5 and the new default Haiku
  model, `agentType`/`isDeferred` mod fields, the `Agent` tool `effort`
  parameter, `agent.spawn` workflow-agent support, prompt caching in
  `$.model.complete`, and the Claude apps gateway/OTel additions across
  2.1.287–2.1.293 (local-stdio MCP protocol-negotiation default,
  `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`/
  `CLAUDE_CODE_OVERLOADED_RETRY_BASE_DELAY_MS`, the `WebSearch` refill rate,
  the `at_mention` OTel event cap, `managed-agents-onboard`).** This repo
  makes no model calls, defines no subagents, hooks, or mods, registers no
  MCP server or gateway, and sets no OpenTelemetry exporter of its own
  (constraint #4) — none of these has a hook here.
- **Reviewed, benefits automatically / no action: the rest of 2.1.287–
  2.1.293.** General session reliability and correctness fixes (the
  `NO_PROXY`/`HTTPS_PROXY` precedence fix, the HTTP MCP connection memory
  leak, the `CLAUDE_CODE_USER_DIALOG_TIMEOUT_MS` unit-parsing fix, the
  MCP-tool-name length-limit fix, sandbox read-deny hardening, the UNC
  network-path approval-bypass security fix, and the reverted 2.1.281
  auto-mode denial-message change and 2.1.290 cloud-session-wakeup fix) and
  terminal/plugin-CLI/agents-view UI work (the `--marketplace` CLI flag
  aside, already adopted above) apply to any session on this repo the next
  time it pulls a newer Claude Code, with no config change needed.

**Claude Code notes (2.1.281 → 2.1.286).** `.claude-code-version` advances to
**2.1.286**, covering 2.1.282, 2.1.283, 2.1.284, 2.1.285, and 2.1.286 — all
five were published as their own entries, no gap this time. Registration,
sandboxing configuration shape, and command-argument handling are unchanged.
One item is adopted, one is documented because it changes real behavior for
this repo's own commands, two are reviewed with no repo change needed, and
everything else is either a
managed-org/gateway/Bedrock/Vertex/Foundry/Cowork/Artifact/self-hosted-runner
surface [constraint #4](../../.claude/rules/constraints.md) rules out (or
[constraint #5](../../.claude/rules/constraints.md)), or host-side UI/
reliability work with no hook into this repo's four prompt-only commands:

- **Adopted: a dedicated `verify` skill, so Claude Code's own commit
  guidance runs it automatically (2.1.286).** 2.1.286 changed Claude's
  commit guidance: "when your project or user skills include one named
  `verify`, Claude is now told to run it right before committing, except
  for docs-only and tests-only commits." New
  [`.claude/skills/verify/SKILL.md`](../../.claude/skills/verify/SKILL.md)
  runs this repo's build/test/lint gate (the same three commands
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
  already scripted as steps 2–4 of its five). `run-production-master`
  keeps its own name and stays the complete pre-PR gate — clean `npm ci`
  plus install-manifest validation on top of build/test/lint — and is
  unchanged; `verify` is additive, not a rename, so every existing link to
  `run-production-master` in this repo's history and docs still resolves.
  The practical win: a contributor no longer has to remember to ask for the
  gate, or rely on [AGENTS.md](../../AGENTS.md) being read and followed —
  Claude Code 2.1.286+ invokes `verify` itself before committing anything
  that touches code.
- **Documented, no longer applicable: plugin `allowed-tools` pre-approval
  under managed `allowManagedPermissionRulesOnly` (2.1.284).** As of 2.1.284,
  a plugin's own `allowed-tools` pre-approval only applies under an
  organization's `allowManagedPermissionRulesOnly` policy for a plugin from
  an official Anthropic source or one the organization's managed settings
  explicitly vouch for. This plugin's commands now declare no
  `allowed-tools` at all and pre-approve nothing — Claude asks before each
  tool call — so the policy changes nothing for them. Noted in
  [Troubleshooting](troubleshooting.md#mcp-registration-issues).
- **Reviewed, attempted but unavailable here: `/doctor prompt-audit`
  (2.1.283).** New in 2.1.283, it audits CLAUDE.md-equivalents, skills,
  agents, and commands for prompting patterns written for older models —
  exactly the surface this repo's [AGENTS.md](../../AGENTS.md),
  [`commands/`](../../commands), and
  [`.claude/skills/`](../../.claude/skills) occupy. Running it in this
  session refused: it hands off to the bundled `claude-api` skill, which
  isn't available here (disabled, or bundled skills are off entirely). Done
  by hand instead: AGENTS.md, all five command files' frontmatter and
  prose, and both skills' SKILL.md were read looking for stale
  chain-of-thought prompting, threat/bribe framing, or other patterns the
  audit flags — none of that is present; the existing prose is already
  plain, imperative, and short. Worth re-running for real once `claude-api`
  is available in a session that has it, as a periodic check rather than a
  one-time gate.
- **Reviewed, no change needed: `claude plugin validate`'s 2.1.283
  additions (plugin/marketplace names Claude Code can't install now fail
  validation; missing or out-of-directory `outputStyles`/`themes`/
  `monitors`/`lspServers` paths now fail; `claude plugin details` no longer
  undercounts declared MCP servers).** Re-ran `claude plugin validate .`
  and `claude plugin validate .claude-plugin/plugin.json` on 2.1.286 (this
  PR bundles the new `verify` skill): both still pass. None of the new
  checks has anything to catch here — the manifests declare no
  `outputStyles`, `themes`, `monitors`, or `lspServers`, and no `mcpServers`
  entry (this plugin registers via `/plugin install`, never as an MCP
  server of its own), so `claude plugin details`'s server count was never
  wrong for it in the first place.
- **Reviewed, not applicable: Claude Sonnet 5.5 and the new default Sonnet
  model, `claude plugin configure`/`--config` for bundled `.mcpb` MCP
  servers, `allowedProviders`, and the Claude apps gateway additions across
  2.1.282–2.1.285 (`store.readiness_grace_seconds`, `load_test_mode`,
  `mantle` upstream, `x-claude-code-prompt-id`, `availableModelsMatch`,
  `deniedModels`, `auth: { google: {} }`, certificate client auth).** This
  repo makes no model calls and runs no MCP server or gateway of its own
  (constraint #4) — none of these has a hook here.
- **Reviewed, benefits automatically / no action: the rest of
  2.1.282–2.1.286.** General session reliability and correctness fixes
  (resume/retry handling, credential-redaction hardening, plugin
  cache-miss/record-loss recovery, `claude plugin marketplace`/`uninstall`
  bookkeeping, Windows Bash `PATH` de-duplication with many plugins
  enabled, SSH program selection for plugin/marketplace git operations) and
  terminal/VSCode/Cloud-session/Claude-Tag/Code-Review UI work apply to any
  session on this repo the next time it pulls a newer Claude Code, with no
  config change needed.

**Claude Code notes (2.1.278 → 2.1.281).** `.claude-code-version` advances to
**2.1.281**, covering 2.1.280 and 2.1.281 (2.1.279 was never published as a
separate entry). Registration, sandboxing configuration shape, and
command-argument handling are unchanged. Two 2.1.280 fixes and three 2.1.281
items touch this repo's own plugin/skill/settings surface directly enough to
document, and everything else is either a
managed-org/gateway/Bedrock/Vertex/Foundry/Cowork/Artifact/self-hosted-runner
surface [constraint #4](../../.claude/rules/constraints.md) rules out (or
[constraint #5](../../.claude/rules/constraints.md), for the self-hosted-runner
item), or host-side UI/reliability work with no hook into this repo's five
Bash-only commands:

- **Documented: `installed_plugins.json` could lose its recorded commit after
  a GitHub-repo-sourced plugin's `marketplace update` (2.1.280).** This
  repo is installed exactly this way —
  [Quick Start](quick-start.md#1-install-the-client-in-your-editor)'s
  `/plugin marketplace add ProductionMasterAI/production-master` +
  `/plugin install production-master@production-master` (or the 2.1.275+
  one-liner) — so a contributor running `/plugin marketplace update` on an
  existing install before 2.1.280 could see the plugin still installed but
  its pinned commit gone from `installed_plugins.json`, which matters for
  `--accept-command <sha256>` and for diagnosing "which build am I actually
  running" reports. Update Claude Code; no change to
  [`.claude-plugin/marketplace.json`](../../.claude-plugin/marketplace.json)
  or [`plugin.json`](../../.claude-plugin/plugin.json) is needed — this was a
  host-side bookkeeping bug, not a manifest problem.
- **Documented: a `manifest.json` name collision could get a skill wrongly
  trashed (2.1.280).** This repo ships exactly one skill,
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md).
  Before 2.1.280, installing or syncing a second skill whose generated
  manifest entry collided by name with an existing one could delete the
  existing skill's files instead of just failing the install — worth knowing
  if `run-production-master` ever disappeared from a session unexpectedly
  after installing another plugin or syncing skills from elsewhere. Update
  Claude Code; the skill's own path and frontmatter need no change, and
  `syncClaudeAiSkills: false` in
  [`.claude/settings.json`](../../.claude/settings.json) (adopted in the
  2.1.278 note below) already keeps this repo's sessions from pulling in
  outside skills that could collide with it in the first place.
- **Reviewed, not applicable: Opus 5.5 and the Pro/Team-Standard default-model
  change to Opus (2.1.280).** This repo makes no model calls of its own
  (constraint #4) — model defaults and availability are an interactive
  contributor-session concern, not something this thin client configures or
  depends on.
- **Reviewed, not applicable: `CLAUDE_CODE_MAX_MCP_DESCRIPTION_LENGTH`
  (2.1.280).** Bounds how long a Claude Code MCP tool description can be
  before Claude Code's own MCP client truncates it. As
  [`cli.ts`](../../packages/adapter-claude-code/src/cli.ts) notes, this
  binary registers with Claude Code via `/plugin install`, never as an
  `.mcp.json` MCP server of its own — there is no Claude Code MCP tool
  description here for the new limit to bound.
- **Reviewed, not applicable: the `hook_execution_complete` OTel event's new
  output-size stats (2.1.280).** This repo defines no hooks under `.claude/`
  (constraint #4) and configures no OpenTelemetry exporter of Claude Code's
  own.
- **Reviewed, not applicable: background-subagent MCP tool messages no
  longer silently lost in headless/SDK sessions, and background-subagent LSP
  tool access (2.1.280).** This repo's five commands spawn no subagents
  (constraint #4).
- **Reviewed, not applicable: benign non-zero exits from background shell
  tasks no longer misreported as failures (2.1.280).** This repo defines no
  hooks or background Bash tasks under `.claude/` (constraint #4); its five
  commands each run a single foreground Bash invocation.
- **Reviewed, benefits automatically: the auto-mode safety-check
  retry-loop backoff, the symlink-write-path permission-rule fix, the `Write`
  tool alt-param-name validation fix, and the model-switch prompt-cache-miss
  fix (2.1.280).** General session reliability and correctness fixes with no
  repo-specific failure mode to reproduce — apply to any interactive session
  on this repo the next time it pulls a newer Claude Code, with no config
  change needed.
- **Reviewed, not applicable: cloud/self-hosted-runner reliability fixes
  (2.1.280).** Ruled out by [constraint #5](../../.claude/rules/constraints.md)
  — this repo's CI runs on GitHub-hosted `ubuntu-latest` runners only, never a
  self-hosted or cloud runner of its own.

- **Reviewed, no change: `claude plugin validate` now checks MCP servers,
  warns on unquoted `${CLAUDE_PLUGIN_ROOT}` in shell-form hooks, and stops
  flagging `privacyPolicyUrl`/`supportUrl` (2.1.281).** Ran
  `claude plugin validate .` and `claude plugin validate
  .claude-plugin/plugin.json` on 2.1.281: both pass. None of the new checks
  has anything to flag here — the plugin ships no `.mcp.json` (it registers
  via `/plugin install`, never as an MCP server of its own), no hooks, and
  the only `${CLAUDE_PLUGIN_ROOT}` uses are inside the five
  [`commands/`](../../commands) markdown bash blocks, which are not
  shell-form hooks and already use the `"${CLAUDE_PLUGIN_ROOT:-$(pwd)}"`
  quoted form. The command is still a useful local pre-flight for a
  manifest change; it is not wired into CI (that would be the
  `claude plugin eval` follow-up flagged in the PR).
- **Reviewed, kept the object form: `"attribution": false` in `settings.json`
  (2.1.281).** [`.claude/settings.json`](../../.claude/settings.json) keeps
  `"attribution": { "commit": "Co-Authored-By: Claude <noreply@anthropic.com>" }`
  deliberately: the repo *wants* a commit trailer, and 2.1.281 notes older
  CLI versions skip a settings file holding the boolean form, so the object
  form is also the safe one for a file shared across contributors' versions.
- **Reviewed, not applicable: `--agents` JSON file path (2.1.281),
  `sandbox.network.allowLocalBinding` (2.1.281), `mcp_tool` hooks on blocking
  events waiting for MCP connect (2.1.281), MCP URL-mode elicitation
  (2.1.281).** This repo spawns no subagents, sets no `sandbox` block, defines
  no hooks, and registers no MCP server (constraint #4).
- **Reviewed, benefits automatically / no action: the auto-mode changes
  (2.1.281).** The dangerous-`rm` prompt now times out after 2 minutes and
  denies with a rewrite hint in auto/`--dangerously-skip-permissions` mode
  (`CLAUDE_CODE_DISABLE_DANGEROUS_RM_TIMEOUT=1` turns it off), a recursive
  `rm` of command-substitution output now prompts, and
  `CLAUDE_CODE_AUTO_MODE_SERVER` now also applies on a direct Anthropic API
  connection. These are contributor-session behaviors: no `.claude/settings.json`
  permission rule here allows `rm`, so nothing needs to change.
- **Reviewed, not applicable: self-hosted-runner system prompts as private
  files (2.1.281).** Wrappers appending `--system-prompt` must switch to
  `--system-prompt-file`. [Constraint #5](../../.claude/rules/constraints.md)
  rules out self-hosted runners; [`claude.yml`](../../.github/workflows/claude.yml)
  runs `anthropics/claude-code-action@v1` on GitHub-hosted runners.
- **Reviewed, not applicable: Claude apps gateway (`assume_role`, `guardrail`,
  `telemetry.resource_attributes`, `desktop` policy keys, `envHelper` path
  refusal), Artifact tool loading scripts from `unpkg.com`, and the
  VSCode / Claude Code on the web / Claude Tag / Code Review sections
  (2.1.281).** Managed-org/gateway/Artifact/host surfaces
  constraint #4 rules out. The remaining 2.1.281 fixes (session resume,
  proxy-stream handling, plugin CLI scope resolution, `/plugin`, vim mode,
  and TUI polish) are host-side reliability work that reaches this repo
  through a newer Claude Code with no config change.

Everything else in 2.1.280 — the Artifact-tool policy-load/republish-DB-rules
fixes (constraint #4, no Artifact usage), and the VSCode, Claude Code on the
web, and Claude Tag (Slack) sections — is either a managed-org/Cowork/Artifact
surface constraint #4 rules out or a host surface this repo's Claude Code path
never uses: as the 2.1.273 note below already established, this repo is used
from a terminal or from
[`claude.yml`](../../.github/workflows/claude.yml)'s comment-triggered
`anthropics/claude-code-action@v1` job, never the VS Code extension, Claude
Code on the web, or Claude in Slack. Nothing here changes registration,
sandboxing shape, or command-argument handling beyond the two documented
fixes above.

**Claude Code notes (2.1.274 → 2.1.278).** `.claude-code-version` advances to
**2.1.278**, covering 2.1.275, 2.1.277, and 2.1.278 (2.1.276 was never
published as a separate entry). Registration, sandboxing configuration
shape, and command-argument handling are unchanged. Three items are
adopted, one is a required compatibility check, and everything else is
either a managed-org/gateway/Bedrock/Vertex/Foundry/Enterprise surface
[constraint #4](../../.claude/rules/constraints.md) rules out or host-side
UI/reliability work with no hook into this repo's four prompt-only commands:

- **Adopted: `AGENTS.md` as this repo's auto-loaded project instructions
  (2.1.277).** Claude Code now reads `AGENTS.md` for project instructions in
  any project with no `CLAUDE.md` — and this repo has neither. The hard
  constraints in
  [`.claude/rules/constraints.md`](../../.claude/rules/constraints.md)
  were already auto-loaded in Claude Code sessions: Markdown under
  `.claude/rules/` is project instruction even without a `CLAUDE.md`, so a
  session never had to be told to go read them. New root
  [`AGENTS.md`](../../AGENTS.md) is the 2.1.277 fallback surface and a
  shared convention other agent tools read, so the scope boundary, the
  no-force-push/no-unreviewed-workflow-edits rules, and the host-neutral-core
  seam are visible to every tool that looks for `AGENTS.md`, not only to
  Claude Code's rules loader. `constraints.md` remains the source of
  truest detail and is linked from it. This is a documentation-visibility
  and interoperability win, not a behavior change: nothing about
  registration or the five commands moves.
- **Adopted: `syncClaudeAiSkills: false` / `syncClaudeAiPlugins: false` in
  `.claude/settings.json` (2.1.275).** Claude Code now syncs the skills and
  plugins enabled on a person's own claude.ai account into their terminal
  sessions by default. For most repos that's a convenience; for this
  public, scope-bounded thin client — whose CI already runs an `ip-guard`
  and a no-LLM-SDK-import check specifically because arbitrary code can land
  in a PR — an unreviewed, per-contributor set of personal skills/plugins
  silently entering the tool surface of every session on this repo is exactly
  the kind of drift constraint #4 exists to prevent. Both settings are now
  explicitly `false` in
  [`.claude/settings.json`](../../.claude/settings.json), so every
  contributor's session sees the same allow-listed, reviewable tool surface
  regardless of what is enabled on their own account.
- **Adopted: the one-line `/plugin install <plugin> --marketplace <source>`
  form in Quick Start (2.1.275).** The two-step
  `/plugin marketplace add …` + `/plugin install …@…` sequence still works and
  remains the primary documented path, but
  [Quick Start](quick-start.md) now also shows the 2.1.275+ one-liner
  (`/plugin install production-master --marketplace
  ProductionMasterAI/production-master`) as a faster alternative for anyone
  already on 2.1.275+. No adapter or registration change — install ergonomics
  only.
- **Reviewed, compatibility-required: the removed `TaskOutput` tool
  (2.1.277).** Searched `commands/`, `packages/`, and `.claude/` for any
  reference — none exists. This repo's four slash commands
  ([`commands/`](../../commands)) are prompt-only, run no local commands,
  and never call `TaskOutput` (or any Task-family tool) directly, so the removal
  needs no migration here.
- **Reviewed, not applicable: `CLAUDE_GATEWAY_PROXY_IS_EGRESS_BOUNDARY=1` and
  the gateway upstream `headers:` map (2.1.277).** No Claude apps gateway of
  this repo's own (constraint #4) — this binary talks to the hosted
  service's own MCP gateway over its own HTTP transport, not Claude Code's
  gateway feature.
- **Reviewed, not applicable: auto mode's server-side classifier default and
  `CLAUDE_CODE_AUTO_MODE_SERVER=0` (2.1.278).** Only changes billing/behavior
  for API/Enterprise/Bedrock/Vertex/Foundry/gateway auto-mode sessions, none
  of which this repo configures (constraint #4); the new "Auto mode server"
  `/status` row is informational only.
- **Reviewed, not applicable: the send-now key, and the plugin/marketplace
  secret-in-URL and `marketplace update` deletion-on-fetch-failure fixes
  (2.1.275).** Host-side terminal UI and marketplace-client reliability with
  no repo-specific config to change — the fixes apply automatically the next
  time a session pulls a newer Claude Code.
- **Reviewed, not applicable: reliability fixes to Grep/Glob/Write/Edit,
  plugin install/reload, and sandboxed Bash (2.1.277).** General session
  reliability with no repo-specific failure mode to reproduce — applies
  automatically, no config change needed.

Everything else in 2.1.275–2.1.278 is either a managed-org/gateway/Bedrock/
Vertex/Foundry/Enterprise surface constraint #4 rules out or host-side UI/
reliability work with no hook into this repo's four prompt-only commands or its
[`.claude/settings.json`](../../.claude/settings.json). Nothing here changes
registration, sandboxing shape, or command-argument handling beyond the two
settings adopted above.

**Claude Code notes (2.1.273 → 2.1.274).** `.claude-code-version` advances to
**2.1.274**, a single release. Registration, sandboxing configuration shape,
and command-argument handling are unchanged. Nothing in this delta is
adopted — one bug fix is general reliability that benefits automatically,
and everything else is either a managed-org/gateway/MCP-as-client/
subagent/hook surface [constraint #4](../../.claude/rules/constraints.md)
rules out or this repo doesn't exercise, or host-side UI/telemetry work
with no hook into this repo's four prompt-only commands:

- **Reviewed, benefits automatically: the fix for stuck retry loops on
  `tool_use_id` errors (2.1.274).** General session reliability with no
  repo-specific failure mode to reproduce — applies to any session on this
  repo the next time it pulls a newer Claude Code, with no config change
  needed.
- **Reviewed, not applicable: the MCP HTTP+SSE 4xx-handling, ~5-minute
  Streamable-HTTP tool-call timeout, and `listChanged`-dependent
  resources/prompts-refresh fixes (2.1.274).** As in the 2.1.268 MCP-secret-
  masking note above, this repo defines no `.mcp.json`/MCP server
  registration of its own for Claude Code —
  [`cli.ts`](../../packages/adapter-claude-code/src/cli.ts) notes this
  binary *is* the MCP client (plugin-core's `HttpMcpToolTransport`) calling
  the hosted service's own MCP gateway, a separate transport from Claude
  Code's own built-in MCP client that these three fixes change — so none of
  them has a registered server here to fix.
- **Reviewed, not applicable: `CLAUDE_CODE_MCP_STARTUP_WAIT_MS` (2.1.274).**
  Bounds how long a non-interactive first turn waits on MCP server startup.
  Same reasoning as above — no `.mcp.json` server of this repo's own for
  Claude Code to wait on.
- **Reviewed, not applicable: MCP client v2 as the default transport for
  Bedrock/Vertex/Foundry and telemetry-disabled sessions
  (`MCP_SDK_GENERATION=v1` / `MCP_PROTOCOL_NEGOTIATION=legacy` to opt out,
  2.1.274).** No Bedrock, Vertex, or Foundry usage here (constraint #4), and
  the default only matters to a session with a registered MCP server —
  which this repo has none of for Claude Code, independent of whether
  telemetry happens to be disabled.
- **Reviewed, not applicable: leaner inline `/code-review` prompts
  replacing subagent fan-out, for every model (2.1.274).** This repo defines
  no `/code-review` workflow of its own, as already noted in the 2.1.272 and
  2.1.273 entries below.
- **Reviewed, not applicable: the OTel `effort` span attribute and the
  `claude_code.managed_settings_resolved` event (2.1.274).** This repo
  configures no OpenTelemetry exporter of Claude Code's own (constraint #4)
  and no managed settings, so neither addition has a repo-specific signal to
  carry.
- **Reviewed, not applicable: hook-driven sessions like `/goal` hitting
  "prompt too long" instead of compacting (2.1.274).** This repo defines no
  hooks under `.claude/` (constraint #4).
- **Reviewed, not applicable: `claude agents` losing `--model`/`--effort`/
  `--permission-mode` after an auto-update, and subagent model mismatches on
  Bedrock/Vertex/Foundry (2.1.274).** This repo's contributor workflow is
  fork-and-branch, per [CONTRIBUTING.md](../CONTRIBUTING.md), never `claude
  agents` teleport/worktrees, and its five commands spawn no subagents
  (constraint #4); no Bedrock/Vertex/Foundry usage either.
- **Reviewed, not applicable: the visible low-memory warning with recovery
  steps (2.1.274).** Host-side terminal UI with no
  [`.claude/settings.json`](../../.claude/settings.json) field or command
  surface for this repo to hook into.

Everything else in 2.1.274 is either a managed-org/gateway/MCP-as-client/
subagent/hook surface constraint #4 rules out or this repo doesn't
exercise, or host-side UI/reliability work with no hook into this repo's
four prompt-only commands or its
[`.claude/settings.json`](../../.claude/settings.json). Nothing here
changes registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.272 → 2.1.273).** `.claude-code-version` advances to
**2.1.273**, a single release. Registration, sandboxing configuration shape,
and command-argument handling are unchanged. One 2.1.273 fix widens a gap in
the same guarantee the 2.1.271 compound-command fix already documented below
(now called out in
[Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code) above);
most of 2.1.273's published "New Features" list is a verbatim republish of
2.1.271's — already reviewed and ruled not applicable in the note below —
and everything genuinely new this release is either a gateway/MCP-server/
Remote-Control surface constraint #4 rules out or host-side UI/reliability
work with no hook into this repo's four prompt-only commands:

- **Documented: a Bash command the permission checker can't fully analyze
  could still skip the `permissions.blockReadsOutsideWorkingDirectories`
  prompt, and a subshell could hide a dangerous `rm` in bypass mode
  (2.1.273).** This narrows the same gap the 2.1.271 note below closed for
  two-`cd`/subshell/`cd`+`git` command shapes specifically: 2.1.273 covers
  the broader class of commands the checker can't fully parse. This repo
  sets `blockReadsOutsideWorkingDirectories: true` in
  [`.claude/settings.json`](../../.claude/settings.json) precisely so a
  stray read can't reach a `PM_ACCESS_TOKEN` credentials file living
  outside the checkout; update Claude Code, the setting itself needs no
  change.
- **Reviewed, not applicable: gateway hint headers
  (`x-claude-code-request-class` and friends, 2.1.273), the MCP-server-
  disconnect `/mcp` notification (2.1.273), and forking a `--remote-control`
  session (2.1.273) — the three items new in 2.1.273's feature list.**
  Gateway hint headers need a Claude-apps-gateway session of this repo's
  own; [`claude.yml`](../../.github/workflows/claude.yml) authenticates
  `anthropics/claude-code-action@v1` with a plain `ANTHROPIC_API_KEY`, no
  gateway (constraint #4, as in every earlier gateway note above). The MCP
  notification needs an `.mcp.json` server registered for Claude Code,
  which this repo has none of — its Claude Code path execs a binary from
  `commands/`, never MCP (see the 2.1.229 note below). Forking needs a
  Remote Control session, which this repo runs none of (same as the
  2.1.271 Remote-fast-mode note below).
- **Reviewed, not applicable: the reverted 2.1.268 `Read()`/`Edit()`-deny-
  on-unanalyzable-Bash-line check (2.1.273).** 2.1.273 reverts a 2.1.268
  change that applied `Read()`/`Edit()` deny rules to Bash lines the
  checker can't fully parse (`eval`, `env -C`); such commands prompt again
  instead of being silently denied. [`.claude/settings.json`](../../.claude/settings.json)
  sets no `Read()`/`Edit()` deny rules of its own — only the two
  `Bash(git push --force *)`/`Bash(git push -f *)` Bash deny entries — so
  neither the original 2.1.268 behavior nor this revert changes anything
  this repo's allow/deny list produces.
- **Reviewed, republished verbatim from 2.1.271, already ruled not
  applicable: Remote fast mode, `/config` mouse support,
  `self-hosted-runner --drain-marker-file`, per-command `allowed_domains`,
  `omitClaudeMd`, `--accept-command <sha256>`, and the `modelPricing`
  multiplier above 1.** See the individual entries under the 2.1.271 note
  below — nothing changed for this repo's review of any of them between
  2.1.271 and 2.1.273.
- 2.1.272 shipped only "bug fixes and reliability improvements," with no
  further detail published — nothing to review there, as already noted
  below.
- Everything else in 2.1.273 — the Bug Fixes list (the claude.ai-synced-
  skills-off cleanup, no synced skill here — see the 2.1.270 note below;
  the `allowManagedMcpServersOnly`/`deniedMcpServers`/
  `disableClaudeAiConnectors` managed-settings fix, no managed settings
  here; Bedrock/Vertex/Foundry 401/403 messaging, no gateway; the
  scheduled-task-wrong-session, agent-team/`/tui`, and background-subagent
  stream-json fixes, no scheduled tasks, agent teams, or subagents here;
  and the remaining terminal/spinner/`.git/info/exclude`/macOS-screenshot
  cosmetics), the Improvements list (Artifact-tool, `/autofix-pr`, and
  `/web-setup` error-message polish — constraint #4, no Artifact usage and
  neither command used here), the Changes list (the Bedrock/Vertex/Foundry
  auto-mode classifier default, `OTEL_LOG_TOOL_DETAILS` agent/skill/plugin
  naming, claude.ai-plugin sign-in scope, and `/bug`/`/feedback`
  report-field trimming — no gateway, no OTEL exporter, no plugin-access
  sign-in flow of this repo's own to affect), and the Platform-Specific
  VSCode/Windows/Claude-Code-on-the-web/Claude-Tag(Slack)/Code-Review
  sections (this repo is used from a terminal or from
  [`claude.yml`](../../.github/workflows/claude.yml)'s comment-triggered
  `anthropics/claude-code-action@v1` job, never the VS Code extension,
  Claude Code on the web, Claude in Slack, or the separate auto-PR "Code
  Review" product those sections describe) — is either a managed-org/
  gateway/model-calling surface constraint #4 rules out or host-side UI/
  reliability work with no hook into this repo's four prompt-only commands or
  its [`.claude/settings.json`](../../.claude/settings.json). Nothing here
  changes registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.270 → 2.1.272).** `.claude-code-version` advances to
**2.1.272**, covering 2.1.271 and 2.1.272. Registration, sandboxing
configuration shape, and command-argument handling are unchanged. Two 2.1.271
fixes touch this repo's own surface directly enough to document (both added
to [Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code)
above); one 2.1.271 feature is informational only; everything else is either
a managed-org/gateway/Remote-Control/Workflow/Artifact/MCP-as-client surface
[constraint #4](../../.claude/rules/constraints.md) rules out, a
self-hosted-runner surface [constraint #5](../../.claude/rules/constraints.md)
rules out, or host-side terminal/UI/reliability work with no hook into this
repo's four prompt-only commands:

- **Documented: a stale `.git/config.lock` breaking `git checkout -b`,
  `git push -u`, and `git config` for the rest of a session after a
  sandboxed command failed to start (2.1.271, Linux).** This repo's
  allow-listed `Bash(git checkout *)`, `Bash(git branch *)`, and
  `Bash(git push origin *)` entries in
  [`.claude/settings.json`](../../.claude/settings.json) are exactly the
  commands this bug could break for the rest of an affected session. Update
  Claude Code; no allow-list change needed.
- **Documented: `Bash` commands with two directory changes, a subshell, or a
  `cd`+`git` chain could skip the `permissions.blockReadsOutsideWorkingDirectories`
  prompt in bypass and auto mode (2.1.271).** This repo sets
  `blockReadsOutsideWorkingDirectories: true` in
  [`.claude/settings.json`](../../.claude/settings.json) (adopted in the
  2.1.257 note below) specifically so a stray auto-mode read can't reach a
  `PM_ACCESS_TOKEN` credentials file living outside the checkout; this fix
  closes a bypass of that same guarantee reachable through a compound Bash
  command rather than a single one. Update Claude Code; the setting itself
  needs no change.
- **Reviewed, informational only: per-command `allowed_domains` for `Bash`
  in auto mode with sandboxing (2.1.271).** Lets a single sandboxed Bash
  invocation be scoped to only the network hosts that one command needs,
  reviewed and opened for it alone, narrower than the session-wide
  `sandbox.network.strictAllowlist` entry this repo's docs already recommend
  for `api.productionmaster.dev` (or a custom `PM_SERVICE_URL` host — see
  [Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code)).
  Each of this repo's five commands makes exactly one such Bash call, so an
  auto-mode session can now grant that call network access without a
  broader Bash network allowlist. This is host-side, per-invocation
  behavior — no `.claude/settings.json` field to set — so it is documented
  in Troubleshooting rather than adopted as a config change here.
- **Reviewed, not applicable: `omitClaudeMd` agent frontmatter and
  `--agents` JSON (2.1.271).** Lets a custom or plugin subagent run without
  inheriting CLAUDE.md files. This repo defines no subagents of its own —
  constraint #4, no pipeline/agent logic — so there is no agent frontmatter
  for the new field to appear in.
- **Reviewed, not applicable: `--accept-command <sha256>` on `claude plugin
  install`/`update` (2.1.271).** As with the 2.1.268 `--json` note above,
  this repo's single plugin is installed by the end user with `/plugin
  install production-master`; no script in this repo shells out to `claude
  plugin install`/`update` for there to be a displayed command to accept.
- **Reviewed, not applicable: the Claude apps gateway `modelPricing`
  `multiplier` (2.1.271) and the Bedrock/Vertex/Foundry desktop-app spinner
  tip (2.1.271).** This repo makes no model calls of its own (constraint
  #4) — no gateway pricing to mark up, no Bedrock/Vertex/Foundry session of
  this repo's own for the tip to appear in.
- **Reviewed, not applicable: Claude Code Remote fast mode (2.1.271) and the
  `Workflow` tool's fixed watch deadline (2.1.271).** This repo runs no
  Remote sessions and uses no `Workflow` tool script or `Monitor` watch of
  its own — constraint #4, no pipeline/agent logic.
- **Reviewed, benefits automatically: the settings-file-change polling
  fallback on saturated macOS systems (2.1.271); the Bash permission-check
  hardening for wildcard-expanded file arguments and shell-variable
  declaration flags (2.1.271); and terminal-rendering/startup-time
  improvements (2.1.271).**
  [`.claude/settings.json`](../../.claude/settings.json) is watched for
  external changes like any other project settings file, and this repo's
  Bash allow list is exercised by contributors and by
  [`.github/workflows/claude.yml`](../../.github/workflows/claude.yml) — none
  of these had a repo-specific failure mode to reproduce, but the general
  reliability and performance work applies to any session on this repo with
  no config change.
- **2.1.272 shipped only "bug fixes and reliability improvements," with no
  further detail published — nothing to review there.**
- Everything else in the 2.1.271/2.1.272 delta — the `/config` panel mouse
  support, `claude self-hosted-runner --drain-marker-file` (constraint #5,
  GitHub-hosted `ubuntu-latest` runners only), the cached-org-policy and
  tool-list-refresh fixes (no managed settings here), the `managed-mcp.json`
  exclusive-control fix and the `ANTHROPIC_UNIX_SOCKET` org-policy fix (no
  managed MCP config or custom local proxy in this repo's path), the cloud
  subagent-tool-call schema-validation fix (no subagents), `/fast off` and
  the `CLAUDE_CODE_RETRY_WATCHDOG` fast-mode fixes (no fast-mode
  configuration of this repo's own), the resumed `claude -p`
  MCP-only-tools fix and the MCP `list_changed`/OAuth/tool-search fixes (no
  `.mcp.json` of this repo's own for Claude Code, per the 2.1.268 MCP note
  below), cross-session-message delivery notices, background-command
  double-start-after-compaction, `/model`/`/reload-skills`/`/resume`/
  `/teleport`/`--resume` UI and state fixes (this repo's contributor
  workflow is fork-and-branch, never `--worktree`/`claude agents` teleport),
  Artifact-publish/watch fixes (no Artifact usage — constraint #4), the
  virtual-drive-inode-0 component-loading fix (this repo's `commands/` and
  `.claude/` load from a normal checkout, not an encrypted vault), the
  synced-skill-cleanup-after-sign-out fix (the
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
  skill is project-local, checked into this repo, never claude.ai-synced),
  and the remaining terminal-input/UI cosmetics and Foundry/Remote-Control/
  Cowork/dynamic-workflow items — is either a managed-org/model-calling/
  Cowork/Workflow/self-hosted-runner surface constraints #4/#5 rule out or
  this repo doesn't exercise, or host-side UI/reliability work with no hook
  into this repo's four prompt-only commands or its
  [`.claude/settings.json`](../../.claude/settings.json). Nothing here
  changes registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.268 → 2.1.270).** `.claude-code-version` advances to
**2.1.270**, covering 2.1.269 and 2.1.270. Registration, sandboxing
configuration shape, and command-argument handling are unchanged. One item is
adopted, one closes a loop directly relevant to this repo's read-only-git
Bash allow rules, one is called out as a genuine (but not yet taken) option
for this repo's single plugin, and everything else is either a managed-org/
gateway/OTEL/Workflow/Cowork surface constraint #4 rules out or host-side
reliability work with no hook into this repo's four prompt-only commands:

- **Adopted: `bashEditDiffEnabled` (2.1.269).** When the Bash tool itself
  edits a file, Claude Code can now attach a diff of what changed to the
  Bash tool result instead of only the command's stdout/stderr. This repo's
  [`.claude/settings.json`](../../.claude/settings.json) allow-lists
  `Bash(npx prettier --write *)` — a Bash-tool-driven file edit, not an
  `Edit()`/`Write()` call — so before 2.1.269 a reformat run this way showed
  no diff at all in the transcript, only the (silent, on success) prettier
  exit. Set `bashEditDiffEnabled: true` in
  [`.claude/settings.json`](../../.claude/settings.json) so that reformat
  shows what it actually changed, the same visibility an `Edit()` call
  already gets. It is not limited to that one command: the allow list also
  carries `Bash(git checkout *)` and `Bash(git switch *)`, both of which can
  replace tracked working-tree files, so a Bash-driven checkout will now
  attach a diff too. The remaining Bash-only entries (`npm`, `make`,
  `node scripts/*`, and the read-only `git status`/`diff`/`log` probes) do not
  write files, and are unaffected.
- **Reviewed, notable but not newly adopted: the read-only-git
  permission-prompt regression (2.1.269) and its fix (2.1.270).** 2.1.269
  introduced a regression where read-only Bash git commands could
  unexpectedly ask for permission again after a session had been running for
  a while; 2.1.270 fixes it. This repo's
  [`.claude/settings.json`](../../.claude/settings.json) allow-lists exactly
  the commands this regression affects — `Bash(git status)`,
  `Bash(git diff *)`, and `Bash(git log *)` — used throughout the contributor
  workflow in [CONTRIBUTING.md](../CONTRIBUTING.md) and by the
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
  skill's verification steps. Nothing to change in the allow list itself —
  the rules were always correct — but this is why the version pin advances
  straight from 2.1.268 to 2.1.270 rather than stopping at 2.1.269: taking
  2.1.269 alone would have reintroduced spurious prompts on exactly the
  Bash commands this repo relies on running unattended in a long session.
- **Reviewed, a real option not taken yet: `claude plugin eval` (2.1.269).**
  Runs a plugin's eval suite against Claude Code and produces scored,
  reproducible JSON/HTML results. This repo's single plugin
  ([`.claude-plugin/plugin.json`](../../.claude-plugin/plugin.json) +
  [`commands/`](../../commands/)) has no automated eval or smoke-test suite
  today. CI runs the adapter's unit tests with coverage, the version-pin and
  changelog-structure guards, `secret-scan` and `ip-guard` — but nothing in CI
  or in the test suite reads `.claude-plugin/plugin.json` or the `commands/`
  manifests at all, so a malformed manifest passes CI today, and nothing
  exercises the four slash commands as Claude Code itself would invoke them. Not adopted here because an eval suite worth committing to
  needs deciding what a fixture-backed `PM_SERVICE_URL` for
  `/setup`/`/investigate`/`/connect`/`/update` looks like and what
  "correct" scores as, which is a design decision, not a config flip — see
  Future opportunities in the tracking PR for a concrete starting shape.
- **Reviewed, not applicable: `/output-style` (2.1.269).** Lets an
  interactive, Remote Control, or cloud/headless session list and switch
  output styles. This repo ships no output-style file of its own (per the
  2.1.238 note below) and defines no output-style guidance for any of its
  five commands — there is nothing here for `/output-style` to switch
  between beyond Claude Code's own built-ins.
- **Reviewed, not applicable: `OTEL_METRICS_INCLUDE_REPOSITORY` (2.1.269).**
  Tags a Claude Code session's own OpenTelemetry metrics/events with
  `vcs.*` repository attributes. This repo configures no OpenTelemetry
  exporter of Claude Code's own — constraint #4, no model-provider or
  telemetry surface of this repo's own to tag. (Unrelated to this thin
  client's own product terminology: `PM_MCP_GATEWAY_URL`/`--gateway` name a
  Production-Master-service concept, not a Claude Code OTEL/gateway
  setting.)
- **Reviewed, not applicable:
  `CLAUDE_CODE_GATEWAY_MODEL_DISCOVERY_TIMEOUT_MS` (2.1.269).** Extends the
  Claude-apps-gateway's `/v1/models` discovery timeout. As with the 2.1.266
  and 2.1.268 gateway notes above,
  [`claude.yml`](../../.github/workflows/claude.yml) authenticates
  `anthropics/claude-code-action@v1` with a plain `ANTHROPIC_API_KEY`
  secret — no Claude-apps gateway sits in front of it, so there is no
  model-discovery timeout of this kind to extend.
- **Reviewed, not applicable: `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`
  (2.1.269).** Raises the `Workflow` tool's per-run concurrent-agent limit.
  This repo uses no `Workflow` tool script of its own (constraint #4).
- **Reviewed, benefits automatically, and worth naming for this repo's own
  attribution setting: the attribution-reminder-override fix (2.1.269,
  SECURITY-adjacent).** Before 2.1.269, a session-level attribution reminder
  could override a repo's own CLAUDE.md/memory rule against commit/PR
  attribution. This repo's
  [`.claude/settings.json`](../../.claude/settings.json) does the opposite —
  it explicitly *sets* `attribution.commit` rather than disabling it — so
  the bug's failure direction (an unwanted override winning) was never
  visible here, but the fix confirms this repo's own explicit setting is now
  the one that wins over any external attribution reminder, short of a
  managed-settings override.
- Everything else in the 2.1.269/2.1.270 delta — the `claude plugin eval`
  and `/output-style` availability over Remote Control/cloud sessions
  themselves (constraint #4, no model calls of this repo's own); prompt-cache
  partial-invalidation and terminal-keybinding fixes (general reliability,
  benefits automatically); the remote/headless "waiting for your input"
  background-agent fix and its `CLAUDE_CODE_BG_TASKS_REPORT_RUNNING` revert
  flag (this repo's five commands spawn no background agents — constraint
  #4); `git status` after compaction now current (general reliability); the
  synced-plugin-MCP-servers-not-reconnecting fix (this repo's Claude Code
  path registers via `/plugin install` and execs a binary from `commands/`,
  never MCP — see the 2.1.229 note below); the SECURITY plugin-archive
  extraction permissions/world-writable/stale-file fixes (host-side plugin
  cache hardening, no repo-specific plugin archive of this repo's own beyond
  the one it ships); the SECURITY `Edit()`-deny/write-path and
  `Bash(tee:*)`-allow-rule fixes (this repo's
  [`.claude/settings.json`](../../.claude/settings.json) sets no `tee`
  allow rule and no `Edit()` deny rules of its own); organization plugins
  via managed settings not loading in headless sessions (no managed
  settings here); `/ultrareview --post` no longer spinning up a second
  cloud session (this repo uses no `/ultrareview` workflow); the Artifact
  database scratchpad-read approval change (constraint #4, no Artifact
  usage); and `anthropic-skills:<name>`-prefixed cloud-synced skills (the
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
  skill is project-local, checked into this repo, never claude.ai-synced) —
  is either a managed-org/model-calling/Cowork/Workflow surface constraint
  #4 rules out or this repo doesn't exercise, or host-side reliability/UI
  work with no hook into this repo's four prompt-only commands or its
  [`.claude/settings.json`](../../.claude/settings.json). Nothing here
  changes registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.267 → 2.1.268).** `.claude-code-version` advances to
**2.1.268**, a single release. Registration, sandboxing configuration shape,
and command-argument handling are unchanged. Nothing in this delta is
adopted:

- **Reviewed, not applicable: `--json` on `claude plugin
  install/uninstall/update/enable/disable`, plus `errorDetails`/
  `noteDetails` on `plugin list --json` rows (2.1.268).** This repo's single
  plugin — [`.claude-plugin/plugin.json`](../../.claude-plugin/plugin.json)
  — is installed by the end user with `/plugin install production-master`;
  no script or CI step in this repo shells out to `claude plugin` at all, so
  there is no output to reparse against the new JSON shape. Revisit only if
  a script here ever needs to script plugin lifecycle management itself.
- **Reviewed, not applicable: `claude self-hosted-runner
  --remove-session-state` (2.1.268).** Ruled out outright by constraint #5:
  this repo's CI runs on GitHub-hosted `ubuntu-latest` runners only, never a
  self-hosted runner, so there is no `_sessions/` state of this repo's own
  for the flag to clean up.
- **Reviewed, not applicable: the Claude-apps-gateway `pricing:` setting,
  its CIDR-allowlist startup warnings, and the `gatewayInternalNetworks`
  managed setting (2.1.268).** As with the 2.1.266
  `CLAUDE_CODE_USE_GATEWAY` note above,
  [`claude.yml`](../../.github/workflows/claude.yml) authenticates
  `anthropics/claude-code-action@v1` with a plain `ANTHROPIC_API_KEY`
  secret — no gateway sits in front of it, so gateway pricing, CIDR
  allowlisting, and gateway login all have no repo surface.
- **Reviewed, not applicable: task-tracking-tool model gating
  (`CLAUDE_CODE_ENABLE_TODO_TOOLS`) and the Artifact-tool permission-prompt/
  `WebFetch`-rule changes (2.1.268).** This repo makes no model calls of its
  own (constraint #4), and
  [`.claude/settings.json`](../../.claude/settings.json) sets neither a
  `WebFetch` nor an `Artifact` permission rule for the changed default
  scoping to affect.
- **Reviewed, not applicable: Bedrock/Vertex/Foundry system-prompt-as-
  attachments and tool-list-stability changes (2.1.268).** No Bedrock,
  Vertex, or Foundry usage here — constraint #4, no model-provider surface
  of this repo's own.
- **Reviewed, not applicable: MCP-secret-masking fixes across `/mcp`,
  `/plugin`, `claude mcp list`/`get`, MCP login errors, and the
  plugin/marketplace git-source-URL leak fix (2.1.268).** This repo defines
  no `.mcp.json`/MCP server configuration of its own for Claude Code and
  ships no marketplace catalog: as
  [`cli.ts`](../../packages/adapter-claude-code/src/cli.ts) notes, this
  binary *is* the MCP client (plugin-core's `HttpMcpToolTransport`) calling
  the hosted service's own MCP gateway — there is no separate host-side MCP
  server registration or marketplace entry of this repo's own for either
  fix to touch.
- **Reviewed, not applicable: the plugin-root-`SKILL.md`-silently-skipped
  fix (2.1.268).** This repo's skill lives at the standard nested
  [`.claude/skills/run-production-master/SKILL.md`](../../.claude/skills/run-production-master/SKILL.md)
  path, not a plugin-root `SKILL.md`, so the bug this fixes never applied
  here.
- **Reviewed, benefits automatically: the symlinked-directory (`/etc`,
  `/tmp`, `/var` on macOS; `/bin` on Linux) permission-rule-bypass fix, the
  `/compact`-summary and resumed-session note-ordering fixes, and the
  Bash-sandbox-prompt-wording fix (2.1.268).**
  [`.claude/settings.json`](../../.claude/settings.json) sets no deny/ask
  rules on those symlinked paths and no hooks, so none of these had a
  repo-specific failure mode — but general Claude Code
  reliability/security hardening improves for any interactive session on
  this repo with no config change needed, same pattern as prior currency
  bumps.
- Everything else in the 2.1.268 delta — `claude auth status --json`'s new
  `configDirectory` field, published-artifact browser-tab icons, the
  WebFetch timeout/`CLAUDE_CODE_WEBFETCH_DEADLINE_MS` addition, the
  in-process-teammate untrusted-agent-file fix, the idle-session CPU fix,
  the "message came through empty" post-MCP-tool-call fix (no `.mcp.json`
  of this repo's own for Claude Code, per the MCP-secret-masking note
  above), the SDK/`excludeDynamicSections` prompt-cache fix, stale
  model-access-denial and long-context-429 fixes (constraint #4, no model
  calls), the workload-identity-federation `jti reused` fix (`claude.yml`
  uses a plain `ANTHROPIC_API_KEY` secret, not a WIF profile), the MCP
  OAuth-redirect-port fix, `claude agents`/Remote Control/Slack/Chrome/
  `/resume`/cloud-session-command UI and messaging fixes, and the remaining
  terminal/UI cosmetics — is either a managed-org/subagent/Cowork/Workflow/
  self-hosted-runner surface constraints #4/#5 rule out or this repo doesn't
  exercise, or terminal/UI/reliability work with no hook into this repo's
  four prompt-only commands or its
  [`.claude/settings.json`](../../.claude/settings.json). Nothing here
  changes registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.263 → 2.1.267).** `.claude-code-version` advances to
**2.1.267**, covering 2.1.265, 2.1.266 (a same-day regression fix for
2.1.265's `CLAUDE_CODE_USE_GATEWAY` breaking API-key/custom-auth setups —
[`claude.yml`](../../.github/workflows/claude.yml) authenticates
`anthropics/claude-code-action@v1` with a plain `ANTHROPIC_API_KEY` secret,
not the gateway, so both the regression and its fix pass through with no
repo-visible effect), and 2.1.267. Registration, sandboxing configuration
shape, and command-argument handling are unchanged. Nothing in this delta is
adopted — the closest candidates are reviewed below and ruled out by
constraint #4 or by this repo's existing single-plugin/no-`.mcp.json` shape,
not adopted with a config change:

- **Reviewed, not applicable: `--plugin-dir` pointing at a folder of
  plugins (2.1.265).** This repo ships exactly one Claude Code plugin —
  [`.claude-plugin/plugin.json`](../../.claude-plugin/plugin.json), installed
  with `/plugin install production-master` — not several local plugins a
  contributor loads together, so there is no folder of sibling plugin
  directories for the new flag to point at. Revisit only if a second,
  separate plugin is ever added to this repo.
- **Reviewed, not applicable: `maxEffortLevel` (2.1.267).** An org/user
  ceiling on `/effort`. This repo makes no model calls of its own (constraint
  #4) and [`.claude/settings.json`](../../.claude/settings.json) sets no
  effort-related guardrail for `maxEffortLevel` to replace or simplify —
  there is nothing here in that category to begin with.
- **Reviewed, not applicable: plugin-path and marketplace-entry backslash
  symlink-containment fixes (2.1.265, 2.1.267, both SECURITY).** Host-side
  hardening against a plugin or marketplace-catalog path crafted with a
  backslash to escape its containment check. This repo ships a single
  plugin manifest directly (no marketplace catalog of its own, per the
  2.1.259→2.1.263 note below) and defines no plugin paths of its own for
  either bypass to reach.
- **Reviewed, benefits automatically: resume-after-crash prompt/tool-state
  fixes; the many prompt-cache stability fixes (2.1.265, 2.1.267).** Fixing
  resumed sessions rewriting the last prompt or mis-marking an interrupted
  tool, and a long list of prompt-cache-reuse regressions tied to
  subagent/MCP-tool-set churn on resume. This repo's five commands spawn no
  subagents and register no `.mcp.json` of their own (constraint #4), so the
  specific regressions never had a surface here — but the general
  resume/crash-recovery reliability improves for any interactive session on
  this repo regardless, with no config change needed.
- **Reviewed, not applicable: Cowork scheduled-task sandboxing startup fix;
  `Workflow` tool `agent()` large-output-schema fix (both 2.1.267).** This
  repo uses neither Cowork nor the `Workflow` tool.
- Everything else in the 2.1.265/2.1.267 delta — the `user.email`/
  `user.groups` gateway telemetry addition, the 1 GB tool-result disk cap,
  `--system-prompt-snapshot off`, the AWS/GCP credential-retry fix (no
  Bedrock/Vertex here — constraint #4), the managed
  `allowedHttpHookUrls`/`httpHookAllowedEnvVars`/`allowedChannelPlugins`
  fix (no managed settings), the `effort:` frontmatter fix (the
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
  skill's frontmatter sets no `effort:` field), VS Code/SDK re-login,
  background-session retirement, the advisor-tool and Artifact-tool fixes,
  `/add-dir` subdirectory, forked-skill streaming, legacy-SSE-only MCP
  fallback, `--worktree` startup, `/workflows` agent detail, slash-command
  matching, and the plugin-display-metadata (marketplace-over-`plugin.json`)
  change — is either a managed-org/subagent/Cowork/Workflow/self-hosted-runner
  surface constraints #4/#5 rule out or this repo doesn't exercise, or
  terminal/UI/reliability work with no hook into this repo's four prompt-only
  commands or its [`.claude/settings.json`](../../.claude/settings.json).
  Nothing here changes registration, sandboxing shape, or command-argument
  handling.

**Claude Code notes (2.1.259 → 2.1.263).** `.claude-code-version` advances to
**2.1.263**, covering 2.1.260, 2.1.261, and 2.1.263 (2.1.262 was never
published as a separate release). Registration, sandboxing configuration
shape, and command-argument handling are unchanged. Two fixes touch a
setting this repo already sets, one closes a loop opened by the 2.1.259 note
below, and one new setting is adopted; everything else is either a
managed-org/model-calling/subagent/self-hosted-runner surface constraints
#4/#5 rule out, or host session/UI/telemetry/Remote-Control work with no
client-relevant hit:

- **Fixed: `permissions.blockReadsOutsideWorkingDirectories` hiding the
  user's git config from sandboxed git on macOS (2.1.260).** This repo sets
  `blockReadsOutsideWorkingDirectories: true` in
  [`.claude/settings.json`](../../.claude/settings.json) (adopted in the
  2.1.257 note below). Before 2.1.260, the same setting could also block a
  sandboxed `git` invocation from reading `~/.gitconfig` on macOS — separate
  from this repo's own credentials, but worth knowing if a contributor's
  sandboxed `git status`/`git diff` (allowed in this repo's Bash allow list)
  behaved as if git had no user config on macOS. Update Claude Code; no
  change to `.claude/settings.json` needed. The fix's other half — a
  worktree-isolated sub-agent's own checkout no longer hidden from itself —
  doesn't apply here: this repo's contributor workflow is fork-and-branch,
  never `--worktree`, and its five commands spawn no sub-agents (constraint
  #4).
- **Closed loop: the 2.1.259 `Read()`-deny-rule-on-Bash-args change is
  reverted (2.1.260).** The 2.1.259 note below reviewed that change as not
  applicable because [`.claude/settings.json`](../../.claude/settings.json)
  sets no `Read()` deny rules of its own. 2.1.260 reverted it host-side
  after it denied plain commands like `npm run build` under an unrelated
  `Read()` rule in every mode. Still nothing to change here — recorded only
  so this repo's per-release history doesn't carry a live cross-reference to
  a behavior that no longer exists.
- **Adopted: `bashOutputMaxChars` in `.claude/settings.json` (2.1.261).**
  The [`run-production-master`
  skill](../../.claude/skills/run-production-master/SKILL.md) chains
  `npm ci`, `npm run build --workspaces`, `npm run test --workspaces`, and
  `npm run lint --workspaces` across this repo's workspaces in one sitting —
  combined output that can exceed the inline budget a Claude Code session
  gives a single Bash result before the rest is saved to a file and
  summarized instead of shown. Set to `65536` (2.1.261 raises the settable
  ceiling to 128K) so a full local verification run — in particular which
  of the four gates failed and its full stack trace — stays inline for the
  session instead of being truncated mid-skill. `taskOutputMaxChars` is not
  set: this repo defines no hooks or background Bash tasks under `.claude/`
  (constraint #4), so there is no background-task output for it to raise.
- **Reviewed, no repo change: `/skill-doctor` (2.1.261).** Lists loaded
  skills that go unused and what they cost in context — useful when
  iterating on
  [`run-production-master`](../../.claude/skills/run-production-master/SKILL.md),
  in the same no-op-until-you-ask-for-it category as `/doctor`'s
  stale-sandbox-mask-file warning noted in the 2.1.257 entry below. No
  frontmatter or trigger-phrase change needed.
- **Reviewed, benefits automatically: improved idle CPU usage of
  non-interactive (`-p`/SDK) sessions (2.1.260).**
  [`.github/workflows/claude.yml`](../../.github/workflows/claude.yml) runs
  `anthropics/claude-code-action@v1` on GitHub-hosted `ubuntu-latest`
  runners only (constraint #5) — a non-interactive session by construction.
  No workflow change; the improvement applies the next time the action pulls
  a newer Claude Code.
- Everything else in the 2.1.260/2.1.261/2.1.263 delta is either a
  managed-org, model-calling (`/model`, Fable 5.1, auto-compact, `/effort`,
  gateway/Bedrock/Vertex), subagent/agent-team, Remote Control, cloud-session,
  self-hosted-runner, or marketplace-catalog surface constraints #4/#5 rule
  out or this repo doesn't exercise (no managed settings, no `.mcp.json`, no
  hooks, no marketplace catalog of its own); or terminal/UI/reliability work
  (the diff panel, text-form `/advisor`, streaming performance, the `rm -rf`
  safety-prompt coverage, word-editing keybindings, `/context` token
  counting, `/reload-plugins` in headless sessions, and the full VS Code
  list) with no hook into this repo's four prompt-only commands or its
  [`.claude/settings.json`](../../.claude/settings.json). 2.1.263 itself
  shipped only "bug fixes and reliability improvements," with no further
  detail published. Nothing else here changes registration, sandboxing
  shape, or command-argument handling.

**Claude Code notes (2.1.258 → 2.1.259).** `.claude-code-version` advances to
**2.1.259**. Registration, sandboxing configuration shape, and
command-argument handling are unchanged. One item is adopted as a
documentation improvement for an already-supported use case; everything else
in the delta is either a managed-org/host-session surface this repo's
constraints rule out, or a fix with no client-relevant hit:

- **Adopted: `--permission-prompts none` for unattended headless runs.**
  [Troubleshooting → Sandboxed commands](troubleshooting.md#sandboxed-commands-claude-code)
  already documents seeding `PM_ACCESS_TOKEN` from a credentials file for
  headless setups (CI jobs, scheduled triggers) that run one of this
  plugin's five commands with no interactive session to answer a prompt.
  Before 2.1.259, anything outside
  [`.claude/settings.json`](../../.claude/settings.json)'s allow list that
  needed approval in such a run either stalled waiting on a prompt nothing
  could answer, or required `--permission-mode bypassPermissions` — which
  also waives the sandbox and file-tool protections that credentials file
  relies on. `--permission-prompts none` is a safer third option: the active
  permission mode keeps deciding what this repo's allow list auto-approves,
  but anything that would otherwise prompt is denied outright instead of
  hanging. Documented alongside the existing headless-token guidance in
  Troubleshooting so an unattended `/investigate`, `/connect`, or `/update`
  run fails cleanly on an unexpected prompt rather than hanging the job; no
  change to `.claude/settings.json` itself, since its allow list already
  covers this repo's four prompt-only commands.
- **Reviewed, not applicable: `managedMcpServers`, `managed
  forceRemoteSettingsRefresh`, and the "managed settings refuses to start
  when unparseable" hardening.** `managedMcpServers` lets an organization
  push HTTP/SSE MCP servers to every user via managed settings; this repo
  configures no managed settings and (per the 2.1.229/2.1.246 notes below)
  Claude Code registers this plugin via `/plugin install`, never as this
  client's MCP client — there is no `.mcp.json` or managed-MCP surface here
  for any of the three to apply to.
- **Reviewed, not applicable: `glab mr create/merge/close/reopen/note/update`
  recognition** in the collapsed tool summary and MR footer badge. This
  repo's five commands never shell out to `glab`; the Cursor Origin notes
  above discuss GitLab as a git-hosting option for *Cursor*, not as
  something Claude Code drives here.
- **Reviewed, not applicable: `claude plugin validate --json`.** This
  repo's own `check-version-pin-docs.mjs` and `check-changelog-structure.mjs`
  scripts — not `claude plugin validate` — are the CI gates on
  [`.claude-plugin/plugin.json`](../../.claude-plugin/plugin.json) and this
  repo's docs; adding a `claude plugin validate --json` CI step would mean
  installing the Claude Code CLI itself into `ci.yml` purely to validate a
  seven-field manifest, a new CI dependency this repo doesn't currently
  carry. Worth a look if the CLI's install footprint in CI ever needs
  justifying for another reason; not adopted on its own here.
- **Reviewed, not applicable: the Bash `Read()` deny-rule matching fix**
  (option-value paths, git diff/grep file operands, `cd && cat` compounds).
  Same family as the 2.1.251 symlink-bypass fix noted below —
  [`.claude/settings.json`](../../.claude/settings.json) sets no `Read()`
  deny rules of its own, so the matching gap this closes never had a rule to
  miss here.
- Everything else — the `~/.claude.json` concurrent-write, thinking-rejection,
  prompt-cache/OAuth-refresh, fullscreen-render, auto-mode/frontmatter-model,
  `CLAUDE_CODE_MAX_CONTEXT_TOKENS`, `--resume`-attachment, OpenTelemetry-
  attribute, repository-detection, and Stop-hook/workflow-resume fixes; the
  background GitHub-connection check and Artifact-publish error fixes; the
  file-edit-dialog and MCP-tool-listing display fixes; the worktree-isolation
  and Bash-loop/xargs fixes (this repo's contributor workflow is
  fork-and-branch, per [CONTRIBUTING.md](../CONTRIBUTING.md), never
  `--worktree`); the terminal-resize, `/workflows`, headless/SDK-start-latency,
  `/install-github-app`, nested-subagent-transcript, `allowedMcpServers`, and
  VS Code session-list fixes — is host session, UI, telemetry, or
  managed-settings machinery this repo's four prompt-only commands never
  exercise (constraint #4), or (the self-hosted-runner and worktree items)
  ruled out by constraints #4/#5 directly. Nothing else here changes
  registration, sandboxing shape, or command-argument handling.

**Claude Code notes (2.1.257 → 2.1.258).** `.claude-code-version` advances to
**2.1.258**. Registration, sandboxing configuration shape, and
command-argument handling are unchanged. 2.1.258's published delta is two
host-side bug fixes, neither with a client-relevant surface: a fix for
Claude Code failing to launch on macOS 12 (Monterey) — a regression from
2.1.255 in the host binary's own startup path, nothing this plugin's
`commands/` or `.claude/` config can affect — and a fix for remote and
scheduled sessions failing with "user messages must have non-empty content"
after a re-sent permission approval couldn't be applied, which is Remote
Control / scheduled-session machinery this repo's four prompt-only commands
never exercise (no hooks, no background sessions, no scheduled triggers
defined under `.claude/` — [constraint #4](../../.claude/rules/constraints.md)).
Nothing to adopt or change.

**Claude Code notes (2.1.252 → 2.1.257).** `.claude-code-version` advances to
**2.1.257** — 2.1.253 through 2.1.256 were never published as separate
releases, so this is a single-jump delta against one changelog entry.
Registration, sandboxing configuration shape, and command-argument handling
are unchanged. One item is adopted, one closes a related surface this repo
already tracks, and one is worth naming as a new diagnostic aid even though
it needs no repo change:

- **Adopted: `permissions.blockReadsOutsideWorkingDirectories`.** 2.1.257
  lets auto mode block a file read outside the working directory outright,
  instead of only a one-time prompt. This repo's whole reason for existing
  is keeping `PM_ACCESS_TOKEN` and other host credentials off the wire and
  out of the transcript — [Troubleshooting → Sandboxed
  commands](troubleshooting.md#sandboxed-commands-claude-code) already
  documents `deny`/`mask` sandbox entries for exactly that credentials file.
  `blockReadsOutsideWorkingDirectories` is a different, complementary layer:
  it constrains the Read/Grep/Glob tools themselves (auto mode specifically),
  not the Bash sandbox, so a stray auto-mode read of `~/.ssh`, `~/.aws`, or a
  dotfile-managed `PM_ACCESS_TOKEN` credentials file living outside the
  checkout is refused rather than merely prompted once. Set in
  [`.claude/settings.json`](../../.claude/settings.json) alongside the
  existing allow/deny rules. **Removed again on 2026-11-09:** the setting also
  made Claude Code ask before every shell command whose reads it can't check
  (`sed -i`, `cd`+`git` chains), even in `bypassPermissions` mode, so the
  maintainer's unattended sessions kept stopping for approval. The later
  notes below that say "this repo sets" it describe the repo as it was then. The setting is scoped to auto mode, so it changes
  nothing for interactive (non-auto) sessions — which are not thereby
  protected: this repo's own allow list already covers `Read(*)`, `Edit(*)`,
  `Write(*)`, `Glob(*)`, `Grep(*)` and a set of Bash commands, and a matching
  call runs without a prompt in any mode.
- **Reviewed: the plugin symlink component-path fix.** 2.1.257 rejects a
  declared command, agent, skill, or hook path that is a symlink pointing
  outside the component's own directory. This is the same protection family
  as 2.1.251's "plugin commands can't point outside the plugin directory"
  fix already tracked below, extended from path traversal to symlink
  indirection. Verified by inspection, not just absence of an obvious hit:
  none of the five files under [`commands/`](../../commands/) or
  [`.claude/skills/run-production-master/SKILL.md`](../../.claude/skills/run-production-master/SKILL.md)
  is a symlink (`find commands .claude .claude-plugin -type l` returns
  nothing in this checkout), so this hardening changes nothing here.
- **New diagnostic, no repo change needed: `/doctor` now warns about stale
  sandbox mask files left by a killed session.** Relevant context for anyone
  following the `mode: "mask"`/`extract`/`decode: "jwt"` credential-masking
  guidance in
  [Troubleshooting](troubleshooting.md#sandboxed-commands-claude-code) for a
  headless `PM_ACCESS_TOKEN` seed file — if a masked sandboxed command is
  killed mid-run, `/doctor` now surfaces the leftover mask file instead of
  leaving it to be discovered as an unexplained sandbox-proxy quirk later.

Everything else in the 2.1.257 delta is either host-side surface with no
client-relevant hook, or a feature this thin client's constraints
(constraint #4: no model calls, no subagents, no pipeline/agent logic;
constraint #5: GitHub-hosted runners only — see
[constraints](../../.claude/rules/constraints.md)) rule out by design:
**Claude Fable 5.1** and the gateway-model-discovery `description` field
(this client makes no model calls of its own); `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`
and every subagent-transcript/monitor/continuation fix (no subagents —
constraint #4); the session-only `/effort s` and `--effort` hold change (no
model calls); `timeFormat`/`timeZone` and the VS Code panel/session-list
entries (host UI, no client surface); the **auto-mode Containment Escape
rule** for cloud metadata-credential fetches, egress evasion, and
cross-tenant reach — reviewed and not applicable, though not for the reason
"only one host": in the default configuration the client's egress is HTTPS/SSE
to `PM_SERVICE_URL` (default `api.productionmaster.dev`), but a split-host
deployment has a second one — with `PM_MCP_GATEWAY_URL` (or `--gateway`) set,
`createPluginRuntime` resolves that as the gateway base URL and builds an
`HttpMcpToolTransport` against it, posting tool calls to that separate host
with the bearer token. Both destinations are operator-configured product
endpoints, never a cloud instance-metadata endpoint or a cross-tenant target,
which is what puts this outside the rule; the
`.claude/` folder hot-pickup fix (this repo's `.claude/` ships at checkout,
it is never created mid-session); `keybindings.json` and `claude agents`
Ctrl+G/Ctrl+S/Ctrl+T rebinding (no keybindings file here); `defaultMode:
"bypassPermissions"` now being ignored in project settings — reviewed and
confirmed not applicable, since
[`.claude/settings.json`](../../.claude/settings.json) sets no `defaultMode`
at all; the `--add-dir`/`additionalDirectories` network-path refusal (this
repo declares no `additionalDirectories`); the GitLab `/code-review
--comment` improvement (this repo's Cursor-side Origin notes above mention
GitLab as a git host, but no `/code-review` workflow or GitLab MR integration
exists in this repo's own Claude Code surface); the Bash `Read()`/`Edit()`
deny-rule redirect/reader-command fix and the zsh `[[ ]]`-conditional
permission-check fix (this repo's `.claude/settings.json` sets no
`Read()`/`Edit()` deny rules and its five commands run a plain `set -euo
pipefail` script with POSIX `[ -f ... ]` tests, no `[[ ]]` conditionals);
worktree-isolated-session Bash-loop and linked-worktree `.git`-write fixes
(this repo's contributor workflow in
[CONTRIBUTING.md](../CONTRIBUTING.md) is fork-and-branch, not
`--worktree`/`claude agents` worktrees); `claude self-hosted-runner
--configure-git` push-negotiation (constraint #5 — this repo's CI is
GitHub-hosted `ubuntu-latest` only, never `self-hosted`); and every other
listed background-session, Remote Control, MCP-as-client, terminal-rendering,
managed-settings, Bedrock/Vertex/Foundry/Bedrock-Mantle, and VS Code fix —
host session/UI/billing machinery this repo's four prompt-only commands never
exercise. Nothing else here changes registration, sandboxing shape, or
command-argument handling.

**Claude Code notes (2.1.251 → 2.1.252).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged. 2.1.252's
published delta is four host-side fixes, none with a surface in this thin
client: a macOS Bash "task output swap refused" fix, a fix for "always
allow" not persisting in a project with no `.claude/settings.local.json`
yet (this repo's [`.claude/settings.json`](../../.claude/settings.json)
already checks in its allow/deny rules explicitly, so no interactive
"always allow" write is needed here), a Remote Control stall-after-tool
fix for Claude Desktop/VS Code hosts, and a fix for oversized background-task
failure output overflowing the request size limit (this repo defines no
hooks or background tasks under `.claude/` — constraint #4). Nothing to
adopt or change.

**Claude Code notes (2.1.247 → 2.1.251).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged across the
whole range. 2.1.250 shipped only "bug fixes and reliability improvements,"
with no further detail published — nothing to review there.

Reviewed and not applicable from 2.1.248: `--restricted` /
`CLAUDE_CODE_RESTRICTED` (every command in [`commands/`](../../commands/)
is prompt-only and calls the hosted service's remote MCP server, so it runs
no local commands for a restricted session to strip; see Future
opportunities below); `experimental.cacheTtl` agent frontmatter and
`self-hosted-runner --client-label` (no agents, no self-hosted runners — see
[constraints #4/#5](../../.claude/rules/constraints.md)); server-managed-
settings load diagnostics, the `/web-setup` GitHub-token-scope warning,
`/usage-credits` for AWS-Marketplace/self-serve Enterprise, and cross-session
messaging on Bedrock/Vertex/Foundry (host session/billing surface, no model
calls here); and every listed background-session, Remote Control, `claude
agents`, MCP-as-client, and terminal fix — all host session machinery this
repo's four prompt-only commands never exercise.

Reviewed and not applicable from 2.1.251: the new `PreModelSwitch`/
`PostModelSwitch` hooks and `SessionStart` staleness fields, foreground-
subagent Remote Control streaming, the `/usage` spend-limit bar and `/cost`
prompt-cache line, and `claude --help attach/logs/stop/respawn/rm` (no
hooks, no subagents, no model calls, no background-session management from
this repo's commands — constraint #4); `CLAUDE_CODE_SUBAGENT_MODEL`'s
changed precedence and the default-commit-trailer change for unrecognized
models (this repo's [`.claude/settings.json`](../../.claude/settings.json)
already pins `attribution.commit` explicitly, so neither change alters it);
and the `env` change dropping `CLAUDE_CONFIG_DIR`/`CLAUDE_CODE_TMPDIR`/
`TMPDIR` support from project settings (this repo's `.claude/settings.json`
sets no `env` block to begin with). Two 2.1.251 fixes are worth naming
individually because they're adjacent to, but distinct from, guidance
already in this repo's docs:

- **Plugin commands pointing outside the plugin directory are now
  rejected.** Every command in [`commands/`](../../commands/) already
  resolves its binary strictly inside the plugin root
  (`${CLAUDE_PLUGIN_ROOT}/packages/adapter-claude-code/dist/cli.js`, falling
  back to `${CLAUDE_PLUGIN_ROOT}/dist/cli.js` — never a path that escapes
  `CLAUDE_PLUGIN_ROOT`), so this hardening changes nothing here; confirmed
  by inspection of all five command files, not just by absence of an
  obvious hit.
- **File tools (Read/Write/Edit) no longer follow a symlink swapped in
  after the permission check, and Grep/Glob now apply `Read(...)` deny
  rules through a symlinked search path.** This is a different protection
  layer from the sandbox `denyRead`/`denyWrite`/masking entries this repo's
  docs already track for a `PM_ACCESS_TOKEN` credentials file
  ([Troubleshooting → Sandboxed
  commands](troubleshooting.md#sandboxed-commands-claude-code)) — those
  guard the *Bash tool's* sandbox, while this fix guards the *file tools'*
  own permission checks. This repo's
  [`.claude/settings.json`](../../.claude/settings.json) sets no
  `Read(...)`/`Grep(...)`/`Glob(...)` deny rules of its own, so nothing here
  changes, but a user layering file-tool-level `deny` rules on top of (or
  instead of) the sandbox entries now gets the same TOCTOU-symlink
  hardening the sandbox side already had.

Everything else in 2.1.248–2.1.251 — spend-limit and prompt-cache/usage UI,
self-hosted-runner and Remote Control changes, terminal/keyboard fixes,
managed-settings and gateway sign-in changes, and the VS Code Remote Control
footer pill — is host-side UI, billing, or session-management work with no
surface in this thin client.

**Claude Code notes (2.1.246 → 2.1.247).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged. One
2.1.247 fix touches guidance already in this repo's docs: the command
**sandbox no longer deletes a dotfile-managed symlink** it finds repointed
outside the writable area — it now just blocks the write, as it already
does for any other out-of-bounds path.
[Troubleshooting → Sandboxed commands](troubleshooting.md#sandboxed-commands-claude-code)
already covers protecting a `PM_ACCESS_TOKEN` credentials file with a
sandbox `deny`/`mask` entry; a common way to manage that same file is a
dotfile-manager symlink (chezmoi, GNU Stow, and similar tools all work this
way), and before 2.1.247 a sandboxed command that repointed such a symlink
outside its writable area could have the sandbox delete the symlink itself
rather than merely refuse the write — silently breaking the dotfile
manager's link, not just the sandboxed command. Update Claude Code; no
change to the deny/mask entries or how the credentials file is managed is
needed once the host stops deleting the link.

The rest of the delta is host-side UI, CLI, and reliability work with no
surface in this thin client: the new `SendFeedback` tool and
`feedbackDrafts` setting; the enhanced `spinnerTipsOverride` shape and the
Bash-permission-prompt auto-mode tip; `/claude-api cost-optimize` and the
`/claude-api` skill's Admin API coverage (constraint #4 — no model calls,
no Admin API usage here); arrow-key/history-search, kitty-protocol
Ctrl-shortcut, and split-escape mouse-report terminal fixes; the
`/terminal-setup` Zed-keymap-merge fix; the `/rename`, `/compact`, and
background-session-"opening" fixes; the sub-agent first-call-404 fallback
chain and the hook/background-agent "Prompt is too long" and memory-growth
fixes (this client defines no hooks under `.claude/` and its commands spawn
no subagents — constraint #4); the `/install-github-app` SSH messaging fix;
background-session shell-command logging; the version-less
marketplace-plugin-cache-directory fix (this plugin's
[`plugin.json`](../../.claude-plugin/plugin.json) carries an explicit
`version` and this repo defines no marketplace catalog of its own); Remote
Control working-tree-diff reporting; the self-hosted-runner status-reporting
fix (this repo's CI is GitHub-hosted `ubuntu-latest` only — [constraint
#5](../../.claude/rules/constraints.md)); the managed-gateway first-run and
organization-sign-in fixes (no managed gateway configured here); cloud
session permission-mode and container-restart fixes; the plugin-marketplace
hardening against control/invisible characters (no marketplace lives in
this repo); the Bedrock/Vertex/Foundry MCP-connection-failure notice (no
`.mcp.json` here — see the 2.1.229 note below); Sonnet 5's larger
auto-compact window, collapsed cross-session peer messages, plain-text
terminal hyperlink hardening, the PR-badge refocus-check skip, and the
Claude-apps gateway sign-in User-Agent change (host session/UI ergonomics,
no client surface).

**Claude Code notes (2.1.245 → 2.1.246).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged. One
2.1.246 fix touches guidance already in this repo's docs: the command
sandbox's **filesystem configuration now respects `--setting-sources`**.
[Troubleshooting → Sandboxed commands](troubleshooting.md#sandboxed-commands-claude-code)
already notes that the `mode: "mask"`/`extract`/`decode: "jwt"` credential-file
protections for a seeded `PM_ACCESS_TOKEN` are honored only from user,
managed, or `--settings` settings, not from a project's checked-in settings
— before 2.1.246, a session launched with `--setting-sources` narrowed to
exclude one of those sources could still pick up sandbox filesystem
`denyRead`/`denyWrite`/masking rules from a source it was told to exclude
(or fail to pick up rules from a source it was told to include), so the
effective protection on that credentials file didn't match what
`--setting-sources` asked for. Update Claude Code and keep the deny/mask
entries as written — no rewrite needed once the host respects the flag
correctly.

The rest of the delta is host-side UI, CLI, and reliability work with no
surface in this thin client: the `/permissions` Auto mode tab and turn-duration
line; fullscreen/transcript rendering and memory fixes; the 45-second
background-session-open fix; MCP-as-client fixes (interrupted-call reporting,
empty-schema argument typing, `requiresUserInteraction` tools) — this client's
Claude Code path registers via `/plugin install` and execs a binary from
`commands/`, so Claude Code is never this thin client's MCP client (see the
2.1.229 note below); the `←`/`/background` subagent-restart confirmation and
the subagent partial-result hint (no dynamic workflows or subagents here —
constraint #4); the plugin-cache duplicate-directory, `claude plugin update
<name>`, `plugin.json` BOM, and `/reload-plugins` skills-count fixes (this
plugin's `plugin.json` has no BOM and declares no `skills/` directory — the
[`run-production-master`](../../.claude/skills/run-production-master/SKILL.md)
skill is a project-local, contributor-facing skill under `.claude/skills/`,
not part of the published plugin bundle); the hook-error-message and
`keybindings.json` fixes (no hooks, no keybindings file here); the
Write-tool large-file-overwrite fix, the corrupted-`known_marketplaces.json`
install fix, and the resumed-session 400 fix for third-party API proxies
(no proxy in this client's path); the `Notification` hook timing fix (no
hooks); the malformed-Bash-command approval fix (this repo's
[`.claude/settings.json`](../../.claude/settings.json) allow rules end in a
trailing `*`, if at all, never a wildcard before a fixed subcommand token,
and none are malformed); `--strict-mcp-config` and telemetry-credential
scoping (no `.mcp.json` here, no third-party gateway configured by this
repo); the auto-continue for non-interactive/SDK/cloud sessions (this
repo's [`.github/workflows/claude.yml`](../../.github/workflows/claude.yml)
runs `anthropics/claude-code-action@v1`, which benefits automatically with
no workflow change); `/code-review` auto-start, the `/goal` check-in cap,
and the deferred managed-settings consent prompt (none of these commands
or settings are used here); and the improved `/cd` settings/hooks/skills
reload and Bash-tool latency (host session ergonomics, no client surface).

**Claude Code notes (2.1.241 → 2.1.245).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged.
2.1.245 shipped only a Linux-glibc-2.44 startup crash fix — a host binary
issue with no client-relevant surface. 2.1.244, 2.1.242, and 2.1.240
shipped no separately documented changes. Reviewed and not applicable from
2.1.243: the `/usage` Loops breakdown, `modelPicker`, `promptCacheTtl`/
`subagentPromptCacheTtl`, and `modelPricing` settings, and the model+effort
column added to `/tasks` (this client makes no model calls and spawns no
subagents — see [constraint #4](../../.claude/rules/constraints.md)); the
keyless Console sign-in, the `/web-setup` GitHub-connection tip and
`/status` line, and the `managed` marker for claude.ai-managed connectors
(this plugin is never installed as a claude.ai-synced or org-managed
connector — see the 2.1.239 `name@synced` note above); the workload-identity-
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
[Troubleshooting](troubleshooting.md#investigations-fail-with-connection-errors-only-inside-claude-code)
now notes this so the `strictAllowlist`-only guidance already there isn't
misread as covering every sandbox mode. Everything else in the 2.1.242–
2.1.245 range is host-side UI/perf/reliability work (auto mode, Remote
Control, `/resume`, cross-session messaging, VS Code) with no surface in
this thin client.

**Claude Code notes (2.1.238 → 2.1.241).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged.
2.1.240 and 2.1.241 shipped only "bug fixes and reliability improvements,"
with no further detail published — nothing to review there. Reviewed and
not applicable from 2.1.239: the **`/cost`/status-line/`--max-budget-usd`
1.1x US-only-inference premium** for data-residency workspaces and the
**Bedrock/Vertex/Foundry fullscreen-renderer offer** (this thin client
displays no cost estimate and is not itself a model-provider console —
see [constraint #4](../../.claude/rules/constraints.md)); **`/claude-api
upgrade`** for Python projects on `anthropic` 0.x→1.x (constraint #4 bars
any model-provider SDK import, so there is no `anthropic` dependency
anywhere in this repo — [`sdk/python`](../../sdk/python) talks to the
Production Master service over plain HTTP/SSE, not the Claude API); cloud
sessions showing claude.ai-synced plugins as **`name@synced`** (this
plugin installs via `/plugin install production-master@<marketplace>`
from a marketplace hosted elsewhere, or the SHA-256-pinned `archive`
source in [Quick Start](quick-start.md#claude-code) — never through a
claude.ai sync, so the name is always plain `production-master`, never
`production-master@synced`); the **Alpine/musl native-addon fix**
(clipboard, image-paste, audio-capture) — this CLI ships no native
add-ons of its own; and the usage-limit reset-time message wording.
Everything else in the 2.1.239–2.1.241 range is host-side UI/billing/
reliability work with no client-relevant surface.

**Claude Code notes (2.1.236 → 2.1.238).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged across
2.1.237 and 2.1.238. Reviewed and not applicable: 2.1.237's built-in
**"Concise" output style** (opt-in under `/config`) and its prompt-caching
fix for gateway/custom-base-URL sessions — this repo ships no output-style
file, and the client never calls a model directly (see [constraint
#4](../../.claude/rules/constraints.md)), so neither surface exists here.
2.1.238's plugin-marketplace **`headersHelper`** (mints auth headers for
catalog/archive fetches on install/update) is also not applicable: this
repo's Claude Code install path is `/plugin install` from a marketplace
hosted elsewhere, or the SHA-256-pinned `archive` source documented in
[Quick Start](quick-start.md#claude-code) — no marketplace or catalog entry
lives in this repo for a `headersHelper` to attach to. Also reviewed and not
applicable: the new `self-hosted-runner --defer-shutdown-max-min` /
`--proxy-authorization-command`/`--proxy-authorization-file` flags — this
repo's CI runs GitHub-hosted `ubuntu-latest` only, never `self-hosted` (see
[constraint #5](../../.claude/rules/constraints.md)); the subagent-tool-result
memory-growth fix and the custom/project/plugin output-style-drift fix — this
client's commands run no subagents and define no output style; and the fix
for stdio MCP servers receiving `server/discover` before `initialize` — this
client's Claude Code path registers via `/plugin install`, not MCP, so Claude
Code is never this thin client's MCP client (the `.cursor/mcp.json`/
`.codex/config.toml`/`opencode.json` registrations talk to Cursor/Codex/
OpenCode's own MCP clients, not Claude Code's). Everything else in the
2.1.237–2.1.238 range is host-side UI/perf/reliability work — Remote Control
and cross-session-messaging fixes, the `keybindingFlavor` readline setting,
permission-prompt and MCP-elicitation-dialog rendering, startup
responsiveness — with no client-relevant surface.

**Claude Code notes (2.1.234 → 2.1.236).** Registration, sandboxing
configuration shape, and command-argument handling are unchanged. The one
2.1.236 item that touches this client directly: **macOS sandbox wildcard
`denyRead` rules are now hardened** — they take precedence inside allowed
read regions, cover a matched directory's contents, and can no longer be
bypassed by renaming the denied file. This closes the same
sandboxed-file-protection bypass family as the Linux/macOS trailing-slash
`denyRead` fix in 2.1.224 and the Windows NT-namespace-path fix in 2.1.234
(see
[Troubleshooting → Sandboxed commands](troubleshooting.md#sandboxed-commands-claude-code)):
macOS users protecting a `PM_ACCESS_TOKEN` credentials file with a wildcard
sandbox deny entry now get the same guarantee Linux already had, and — since
credential masking falls back to plain `deny` on macOS anyway — this is now
the strongest protection macOS users have for that file. Everything else in
2.1.235 and 2.1.236 is host-side UI/perf/reliability work with no
client-relevant surface: the optional prompt `spellcheck` setting,
`/ultrareview`/`/autofix-pr` background memory/CPU improvements, permission-
dialog consistency and embedded-`grep` hardening, `SendMessage` size limits
and the new `notify_when_idle` option, the `ANTHROPIC_DEFAULT_MODEL`
environment variable, and auto-mode classifier parity on Bedrock/Vertex/
Foundry — none of it touches this client's registration, commands, or
manifests.

**Claude Code notes (2.1.233 → 2.1.234).** Registration, sandboxing, and
command argument handling are unchanged. This release's hardening against
Windows NT-namespace path reads closes another instance of the same
sandboxed-file-protection bypass family as the Linux/macOS trailing-slash
`denyRead` bypass fixed in 2.1.224 (see
[Troubleshooting → Sandboxed commands](troubleshooting.md#sandboxed-commands-claude-code)):
Windows users who protect a credentials file seeding `PM_ACCESS_TOKEN` with a
sandbox filesystem deny entry now get the same guarantee Linux/macOS already
had. The rest of the delta is host-side session/UI work with no client
change: auto-continue on usage-limit reset, GitLab MR badges in the
footer/statusline, account-email-only identification, Remote Control
cross-session/org-switch sync, `/permissions` and `/add-dir` usable while
Claude is working, `/goal` improvements, and transcript-rendering fixes —
none of it touches this client's registration, commands, or manifests.

**Claude Code notes (2.1.232 → 2.1.233).** Registration is unchanged. One
2.1.233 fix touches this client directly: **skill/command argument
substitution no longer re-expands argument values as template markers.**
Every command in `commands/` (`login.md`, `investigate.md`, `connect.md`,
`update.md`) interpolates `$ARGUMENTS` both in its prose and in the Bash
block that execs the CLI; before 2.1.233, an argument value that itself
looked like a template marker (for example an incident description or JSON
payload copied from another prompt) could be re-expanded a second time
instead of passed through literally. Fixed host-side — no command-file
change needed, but see
[Troubleshooting → Command arguments](troubleshooting.md#command-arguments-claude-code)
for the versions affected. Also relevant to this repo:
**`claude plugin validate` now checks a bare `.claude/skills` directory**
and reports any `SKILL.md` whose frontmatter fails to parse — a free extra
check on this repo's [`run-production-master`
skill](../../.claude/skills/run-production-master/SKILL.md), which already
parses cleanly. The rest of the delta is host-side and needs no client
change: GitLab merge-request URLs in `--worktree`/`claude agents`, the
`forward_user_identity` apps-gateway setting, opt-in Bash memory-cgroup
limits and the WebFetch cache-TTL env var, notification-hook and idle-CPU
fixes, the Windows NT-path and self-hosted-runner fixes, and the todo/task
tracking tools being off by default on newer models (`CLAUDE_CODE_ENABLE_TODO_TOOLS=1`
restores them) — this client's commands never invoke those tools.

**Claude Code notes (2.1.231 → 2.1.232).** Registration is unchanged. Two
2.1.232 entries improve this plugin's install story with no client change:
`/plugin install production-master@<marketplace>` now **refreshes the
marketplace first**, so a just-published plugin version installs without a
manual `marketplace update` (quick-start and troubleshooting note the
version-scoped behavior), and a startup race that could silently unregister a
plugin marketplace (concurrent `known_marketplaces.json` writes) is fixed — a
"marketplace disappeared" symptom on older versions is a host bug, not a
registration mistake. For managed environments, `allowedMarketplaces` /
`additionalMarketplaces` are accepted as friendlier aliases for
`strictKnownMarketplaces` / `extraKnownMarketplaces`, and marketplaces can now
be hosted on GitLab (bare `gitlab.com` repo URLs). The rest of the delta is
host-side and needs no client change: session `@`-mentions and subagent
forking defaults, GitLab token redaction, Remote Control and gateway fixes,
and the MCP protocol-version-probe fix (this client's Claude Code path
registers via `/plugin install`, not MCP; the other editors' MCP registrations
talk to their own hosts, not Claude Code's MCP client).

**Claude Code notes (2.1.229 → 2.1.231).** Registration remains
`.claude-plugin/plugin.json` + `commands/` (see the table below). Since Claude
Code 2.1.229, plugin marketplaces also support **`command` sources**: a local
command prints the plugin directory, the result is re-resolved each session and
applied without a restart, and `mode: "link"` uses the directory in place. For
contributors hacking on `adapter-claude-code`, that is the cleanest local-dev
install — register the dev checkout through a command-source marketplace entry
and each new session picks up the checkout as it stands (the slash commands
still exec the built `dist/cli.js`, so run `npm run build` after edits). The
rest of the 2.1.229 + 2.1.231 delta is host-side and needs no client change:
both releases' MCP OAuth fixes concern OAuth-flow MCP servers, while this
client's device-code + bearer design never touches MCP OAuth.

**Cursor notes (3.11 → 2026-10-20).** Registration remains `.cursor/mcp.json` →
`mcpServers.production-master` (see [Quick Start](quick-start.md)). Cursor 3.9+'s
Customize page is the preferred place to manage that MCP entry alongside plugins,
skills, and hooks. Team admins on 3.10+ can also distribute an approved MCP via
**Team MCPs in team marketplaces** (Dashboard → Integrations & MCP) so members
install the same server without hand-editing JSON. Optional Google Workspace
marketplace plugins (2026-08-03) are unrelated to this thin client and are not
required for investigations. **Origin (2026-08-17, early beta):** Cursor's git
forge ([docs](https://cursor.com/docs/origin)) can host or **mirror this public
GitHub repo** for browse/PR review inside Cursor; use the [Origin CLI](https://cursor.com/docs/origin/cli) for clone/push/pull; agents can [create Origin repos](https://cursor.com/docs/origin/create-repository); connect [Automations / Cloud Agents](https://cursor.com/docs/origin/integrations) and apps (Vercel / Depot / Buildkite) from repo settings. GitHub remains the source of
truth for installs and CI (`ubuntu-latest` only — public repo). Do not treat
Origin-only hosting as a replacement for the GitHub remote users clone. **Cloud
Agent Builds (2026-08-13; default as of 2026-08-17):** when validating adapters
in Cloud Agents, Builds is now the default — confirm a recent successful Build,
`Update stale builds` on (Staleness threshold default 24h), and install
credentials as team/environment secrets. Sessions boot from a warm install
snapshot (~hourly refresh). Put durable deps in `install` and fresh services in
`start`; use **team/environment secrets** for private-registry install
credentials (user secrets are not available during Builds). Recurring Builds
**Skip** when nothing changed since the last completed Build (no new
default-branch commits / config / secret changes) — a Skipped stream is healthy.
Enable **Update stale builds** and set the **Staleness threshold** (default
**24 hours**; `0` = always pull latest default-branch at agent start). Phase
split: durable work in `install` (Build-time), fresh services in `start`, shared
app processes in `terminals` (both at agent start). Desktop download line
**3.33.23** (stable download API **2026-12-06**; IDE notes through 3.31; desktop 3.23 added MCP allowlists / service tokens; public feature changelog through 2026-11-06).
([announcement](https://cursor.com/blog/builds) · [Builds docs](https://cursor.com/docs/cloud-agent/builds)).

**Cursor working tips.** **Desktop 3.23.12:** confirm Team MCP allowlists; prefer service tokens for Automations. **Security Review + Rollouts (2026-09-23):** enable from Automations when on Teams/Enterprise; `/review-security` for local pre-push. **Projects (2026-09-10):** use Cursor **Projects** (left nav) for multi-week / multi-agent work — a **coordinator** plans and delegates (does not write code); **shared context** syncs across cloud and local agents; **subscriptions** can watch Slack, schedules, or all PRs. Keep one-shot adapter fixes in ordinary Agent / Cloud Agent chats. Desktop CLI observed **3.23.12** (feature changelog still **3.11**). **Self-Hosted Machines (2026-09-02):** Cursor can run Cloud Agent tool execution on **My Machines**, **Team Pools** (dynamic scale + hibernation), or partner sandboxes (AWS Lambda, Coder, Cloudflare, Daytona, Modal, Namespace, Vercel, E2B), with **computer use** on Linux/Mac ([docs](https://cursor.com/docs/cloud-agent/self-hosted)). This is **not** GitHub Actions `runs-on: [self-hosted]` — this **public** thin-client repo stays on `ubuntu-latest` only (Hard rule 4 / fork-PR RCE). Prefer Cursor-managed Cloud Agents for day-to-day plugin work; use self-hosted only for private-network or custom-hardware constraints. **Start from scratch / Origin without SCM (2026-08-27):** Cloud Agents no longer need a connected GitHub (or other SCM) to begin — pick **Start from scratch**, prompt immediately, then **Create repo** to save into an Origin repo (private/internal). Live **browser port-forward preview** (incl. design mode) and optional **Vercel publish** for a live URL are available from the agent session. GitHub remains canonical for this public thin client's installs/CI. **Subscriptions / Custom Modes / isolated-VM subagents / `/goal` (+ CreateGoal/UpdateGoal) + steering (2026-08-19):** Cloud Agents can wake on PR/Slack/schedule and auto-subscribe to PRs they open; pin any skill as a Custom Mode via ⌥⏎ / Alt+Enter from `/`; cloud subagents can run on their own VMs; use `/goal` or native **CreateGoal** / **UpdateGoal**; follow-ups wait for the next tool call. Cursor CLI **Aug 11** adds sticky skills (Option+Enter),
steer-while-running (Enter queues guidance; Enter again interrupts), optional
durable `/goal` (gated), and runs hooks from installed plugins once a Cursor-native
hooks bundle exists — irrelevant to this thin-client adapter beyond local CLI
debugging.  Desktop CLI may report **3.16.29** while the public feature
changelog stays on **3.11** — this repo pins the feature/date in `.cursor-version`
and records `desktop_cli` separately. Newest covered changelog date is **2026-11-06** (Voice Chat; prior Live Apps **2026-11-05**, Agent SDK GA **2026-10-20**, Cloud Agent canvases **2026-10-16**, Origin App Marketplace **2026-10-13**, Remote Control **2026-10-06**, Security Review + Rollouts **2026-09-23**, Projects **2026-09-10**). Desktop CLI **3.33.23**. Cursor also loads the open
[Agent Plugins](https://agent-plugins.org) standard alongside `.cursor-plugin`
manifests. The desktop/CLI `workspaceOpen` hook can return `pluginPaths` for
workspace-specific plugins (not available on Cloud Agents). Use a **side chat**
(`/side`, `/btw`, 3.11) to debug MCP registration or compare adapter shapes without
interrupting an in-flight investigation. **Cursor Automations** (3.8, `/automate`)
can **delete memory files** from the UI (or when prompted) and can watch **Workflow run completed** on this repo's CI and open a fix PR; enable
computer use when you want a demo artifact attached. Prefer **Balance** Auto /
Cursor Router mode for routine adapter work. **Grok 4.6 (2026-08-14):** prefer for long-running adapter validation and visual/interactive demos ([announcement](https://cursor.com/blog/grok-4-6)); Router Balance remains the default for routine work. **Inbox multi-PR sessions
(2026-07-29):** when one chat opens several adapter/docs PRs, open every PR from
the session — not only the last.

**Runnable status (all four adapters).** Each adapter ships direct dispatch
(`login`/`investigate`/`connect`/`update`/`logout`, the same CLI shape across
adapters) and a persistent `mcp` subcommand — a JSON-RPC/stdio MCP tool server —
wired into that editor's native registration:

| Adapter | Registration file | `mcp` entry point |
|---|---|---|
| `adapter-claude-code` | `.claude-plugin/plugin.json` + `commands/` | wired end-to-end (slash commands) |
| `adapter-cursor` | `.cursor/mcp.json` → `mcpServers.production-master` | `dist/cli.js mcp` |
| `adapter-codex` | `.codex/config.toml` → `[mcp_servers.production-master]` | `dist/cli.js mcp` |
| `adapter-opencode` | `opencode.json` → `mcp.production-master` | `dist/cli.js mcp` |


Codex 0.167.0 (2026-11-06) adds `codex agents --no-daemon`, backend switching in the session picker, local image previews, optional OS proxy settings, and a Vertex AI setup wizard. Managed `[permissions.network]` and fresh-approval `prompt-user` rules, improved MCP session leases, cancellation, token-refresh recovery, provider switching and context compaction are host-side. No adapter configuration migration is needed. Prefer native Codex functionality; optional proxy and GCP setup remain opt-in. This is changelog review only, not direct CLI validation.

Codex 0.169.0 (2026-11-10) is a patch release with no separately enumerated feature or migration notes in the official GitHub release entry. This adapter's local stdio MCP registration remains unchanged. The 0.169.0 pin is reviewed against the upstream release; direct CLI validation is still pending.

**Codex 0.169.1 (2026-11-17).** Official release notes list no verified feature or breaking-change highlights. The thin-client MCP registration is unchanged; this is a changelog review only, not host validation.
