# Troubleshooting

If something isn't working, find your symptom below. Most issues fall into one of four buckets: **auth**, **service URL**, **MCP registration**, or **sandboxed commands**.

## Auth failures

> **Claude Code uses an access token, not a device-code login.** The Claude Code plugin has no `/login` or `/logout`. It asks for a Production Master access token when you install or enable it, and `/production-master:setup` walks you through creating, changing or removing it. The sections below about device codes and `/login` apply to Cursor, Codex, OpenCode and `pmctl`; for Claude Code see [The plugin's access token](#claude-code-the-plugins-access-token).

### The device code is rejected or expired

Device codes are short-lived. If you waited too long before approving in the browser, run `/login` again to get a fresh code, and approve it promptly.

### "Not authenticated" when starting a run

Your stored login is missing or has ended. A login refreshes itself silently for up to 30 days; it ends sooner if you ran `/logout`, if it was revoked, or if the service refused a refresh (for example after a refresh token was replayed). Re-run `/login`. If it keeps happening after a successful login, your editor may not be able to persist the token — check that the client has permission to write to its token store (OS keychain or config directory) and that a security tool isn't clearing it.

### Login succeeds but investigations return 401/403

The token is valid but your account may lack access to the service, or you approved the session against a different service URL than the one the client is calling. Confirm your account has access, then verify the [service URL](#service-url) matches.

### "Read-only" notice, or an action is refused as read-only

If the client prints that your account is read-only, your login does not hold the `runs:write` permission, so the session was opened for reading only. You can still open investigations, stream progress and read reports; actions that would change an investigation (adding evidence, re-running a phase, resuming) are declined up front, before any approval prompt. The `engineer` role or above grants write access — ask an org admin to change your role. The change applies to the next session the client opens, which is within about five minutes; you do not need to log in again.

If instead the client reports that your account is missing `runs:read`, it cannot open investigations at all; ask an org admin for the `viewer` role or above.

### A session expires mid-run

Investigation sessions are short-lived (five minutes by default) and renew themselves: the client opens a fresh session shortly before the old one expires, or once if the service rejects an expired one, and retries the call. You do not need to do anything. If a command still fails with a message to run `/login` after that retry, your login itself has ended (see "Not authenticated" above) — run `/login` again. Setting a longer `sessionTtlSeconds` only asks for a longer session; the service decides the limit.

## Service URL

By default the client talks to the standard hosted service. If your organization runs the service at a custom URL, point the client at it before logging in.

Set it via environment variable in your editor's client configuration (Cursor,
Codex, and OpenCode register the client as an MCP server pointing at your local
build — see [Quick Start](quick-start.md#1-install-the-client-in-your-editor)
for how to build it):

```jsonc
{
  "mcpServers": {
    "production-master": {
      "command": "node",
      "args": ["/absolute/path/to/production-master/packages/adapter-cursor/dist/cli.js", "mcp"],
      "env": {
        "PM_SERVICE_URL": "https://<your-service-host>"
      }
    }
  }
}
```

Then reload the editor and run `/login` again so the device-code session is created against the correct service. (The Claude Code plugin always talks to the hosted service and has no service-URL setting.)

Common mistakes:

- Trailing slash or a path segment on the URL — use the bare origin (`https://host`), no trailing `/`.
- `http://` instead of `https://` — the service requires TLS.
- Logging in *before* setting the URL — the token is bound to the service you authenticated against; set the URL first.

## Sandboxed commands (Claude Code)

> **Not for the Claude Code plugin since v0.2.0.** The plugin's slash commands no
> longer run anything through the Bash tool: they call the plugin's remote MCP
> server, and Claude Code makes that connection itself, outside the command
> sandbox. If the plugin cannot reach the service, see
> [Claude Code: the plugin's access token](#claude-code-the-plugins-access-token)
> and check the server's status with `/mcp`. The rest of this section applies only
> when you run the `pmctl` CLI through Claude Code's Bash tool.

### Investigations fail with connection errors only inside Claude Code

When you run `pmctl` through the Bash tool, it is subject
to Claude Code's command sandbox and its network egress rules. Since Claude Code
2.1.219, the `sandbox.network.strictAllowlist` setting makes sandboxed commands
**fail on non-allowlisted hosts without ever prompting** — so under a strict
allowlist the client can't reach the service and you see plain connection
errors/timeouts with no permission dialog. On Claude Code 2.1.224+ this is
easier to diagnose: sandbox violation details now appear in the Bash tool
result, so the denied host is named instead of surfacing as a bare connection
error — older versions show only the bare error.

Fix: add the service host to your sandbox network allowlist in Claude Code
settings — `api.productionmaster.dev` by default, or the host from your custom
`PM_SERVICE_URL` if your organization runs the service elsewhere. The device-code
login flow opens a browser out-of-band and is not affected; only the CLI's HTTPS
calls (trigger, stream, approve/reject) need the allowlist entry.

**This is specific to `sandbox.network.strictAllowlist`.** As of Claude Code
2.1.243, outside strict-allowlist mode the sandboxed Bash tool's prompt no
longer lists which hosts are allowed — Claude just attempts the request to
`api.productionmaster.dev` (or your custom `PM_SERVICE_URL` host) and you
approve or deny it, rather than the client assuming an unlisted host is
blocked. The hard, no-prompt failure described above only happens under
`strictAllowlist`; if you aren't using that setting and a call to the
service still silently fails, look at the approval prompt rather than
assuming the host needs allowlisting.

**Claude Code won't start, or commands are restricted, after an update.** As of
Claude Code 2.1.345, a managed `sandbox` setting with an invalid value is no
longer ignored: it can restrict commands or stop Claude Code from starting.
This plugin sets no sandbox values. If you manage Claude Code settings for
your organization, correct the `sandbox` entry rather than removing the plugin.

Related notes for recent Claude Code versions:

- **TLS errors on large sandboxed uploads are fixed in 2.1.221.** If attaching a
  large context bundle to a run failed with TLS errors through the sandbox proxy
  (rather than the connection errors above), update Claude Code before changing
  any allowlist settings — that failure mode was a sandbox-proxy bug, not a
  configuration problem.
- **Headless/CI token files can be masked instead of denied.** The client's
  interactive login stores tokens in the OS keychain, but headless setups that
  seed `PM_ACCESS_TOKEN` from a credentials file can use 2.1.221's
  `mode: "mask"` for sandbox credential files (Linux/WSL): sandboxed commands
  read a sentinel copy while the sandbox proxy substitutes the real value on
  egress, so the token never appears in command output or the transcript. On
  macOS, file masking falls back to `deny`. Claude Code 2.1.224 extends
  masking with options for structured values — `extract` (with
  `onExtractNoMatch`) for structured env values, and `decode: "jwt"` with
  `maskClaims` for JWT-aware masking, useful when the seeded credential is a
  JWT rather than an opaque token. These options need `network.tlsTerminate`
  and are honored only from user, managed, or `--settings` settings — not
  from a project's checked-in settings.
- **Headless sessions no longer lose their long-lived login to a transient 401
  (fixed in 2.1.225).** Before 2.1.225, a transient 401 during a headless run
  could replace a long-lived `CLAUDE_CODE_OAUTH_TOKEN` with a stored login's
  short-lived token, after which every request failed until the session was
  restarted. In a CI job that triggers investigations, this looked like the
  whole run's auth "going bad" mid-flight. Updating Claude Code rules this bug
  out, but **it does not rule out the Production Master credential**, which
  produces the same shape: a token supplied via `--token` (or, for `pmctl` and
  the Python SDK, `PM_ACCESS_TOKEN` — the Claude Code plugin reads no token from
  the environment) is seeded with no refresh token and a far-future local expiry, so the client never
  refreshes it and a genuinely expired or revoked token first surfaces as a
  service-side 401 part-way through the run. Distinguish by what fails: if
  non-Production-Master requests are also 401ing, it is the host bug (update); if
  only calls to the service fail, re-issue the token and re-seed it.
- **Trailing-slash sandbox deny entries were bypassable before 2.1.224.** If
  you protect the credentials file that seeds `PM_ACCESS_TOKEN` (or any other
  secret) with a sandbox filesystem deny entry written with a trailing slash
  (e.g. `denyRead: "~/.pm-credentials/"`), that entry was silently bypassable
  on Linux and macOS before 2.1.224. Update Claude Code and keep the deny
  entries as written — no rewrite of the entries is required.
- **macOS wildcard sandbox deny entries are hardened as of 2.1.236.** If you
  protect the directory holding your `PM_ACCESS_TOKEN` credentials file with a
  wildcard `denyRead` pattern on macOS (e.g. `~/.pm-credentials/**`), that
  pattern now takes precedence inside allowed read regions, covers the
  matched directory's contents, and can't be sidestepped by renaming the
  file — closing the last gap in the deny-entry hardening that started with
  the 2.1.224 trailing-slash fix above. Credential masking (`mode: "mask"`,
  see above) still falls back to plain `deny` on macOS, so a wildcard deny
  entry is currently the strongest protection macOS users have for that file;
  update Claude Code to get the fix.
- **Sandboxed commands failing to start at all on Linux are fixed in 2.1.223.**
  If every sandboxed command errored immediately (never reaching the network)
  and your sandbox settings have `sandbox.filesystem.denyWrite` covering the
  working directory, that was a Claude Code bug fixed in 2.1.223 — update
  rather than loosening the deny rule.
- **The sandbox filesystem config now respects `--setting-sources` as of
  2.1.246.** The `mode: "mask"` / `extract` / `decode: "jwt"` protections for
  a credentials file seeding `PM_ACCESS_TOKEN` (above) are honored only from
  user, managed, or `--settings` settings, never from a project's checked-in
  settings. Before 2.1.246, a session launched with `--setting-sources`
  narrowed to include or exclude one of those sources could still apply
  sandbox filesystem `denyRead`/`denyWrite`/masking rules from a source it
  was told to exclude, or fail to apply rules from a source it was told to
  include — so the effective protection on the credentials file could
  silently disagree with what `--setting-sources` asked for. If you launch
  Claude Code with `--setting-sources` and rely on it to control which
  source's sandbox filesystem rules apply, update to 2.1.246+; no rewrite of
  the deny/mask entries themselves is needed.
- **The sandbox no longer deletes dotfile-managed symlinks, as of 2.1.247.**
  If you manage your `PM_ACCESS_TOKEN` credentials file with a dotfile
  manager (chezmoi, GNU Stow, and similar tools all place a symlink at the
  real path and keep the actual file elsewhere), a sandboxed command that
  found that symlink repointed outside its writable area could, before
  2.1.247, have the sandbox delete the symlink itself instead of simply
  blocking the write — breaking the dotfile manager's link, not just the
  command that triggered it. Update to 2.1.247+; the credentials file's
  location, its symlink, and its existing `deny`/`mask` sandbox entry (above)
  need no change.
- **Unattended headless runs can deny instead of hang, as of 2.1.259.** The
  `PM_ACCESS_TOKEN`-seeded headless setups described above have no
  interactive session to answer a permission prompt. Before 2.1.259, if a
  headless run needed something outside
  [`.claude/settings.json`](../../.claude/settings.json)'s allow list, the
  run either stalled waiting on a prompt or had to launch with
  `--permission-mode bypassPermissions`, which also waives the sandbox and
  file-tool protections this section relies on for the credentials file. Add
  `--permission-prompts none` to a headless invocation of `/investigate`,
  `/connect`, or `/update` (a CI job or scheduled trigger) instead: the
  active permission mode still decides what the allow list auto-approves,
  but anything that would otherwise prompt is denied outright, so an
  unexpected prompt fails the run cleanly rather than hanging it.
- **Read-only git commands could unexpectedly re-prompt in long-running
  2.1.269 sessions; fixed in 2.1.270.** If a session running for a while
  suddenly asked to approve `git status`, `git diff`, or `git log` even
  though [`.claude/settings.json`](../../.claude/settings.json) already
  allow-lists them, that was a Claude Code 2.1.269 regression, not a
  misconfigured allow rule. Update to 2.1.270+; no change to the allow list
  is needed.
- **A stale `.git/config.lock` could break every later `git checkout -b`,
  `git push -u`, or `git config` in the same session — fixed in 2.1.271
  (Linux).** If a sandboxed command failed to start partway through a
  session and left `.git/config.lock` behind, this repo's allow-listed
  `Bash(git checkout *)`, `Bash(git branch *)`, and
  `Bash(git push origin *)` commands (used throughout
  [CONTRIBUTING.md](../CONTRIBUTING.md)'s fork-and-branch workflow) could
  keep failing for the rest of that session even though the working tree
  itself was fine. Update to 2.1.271+; deleting the stale lock file by hand
  was the only workaround on older versions.
- **Per-command `allowed_domains` (2.1.271) is a narrower alternative to the
  allowlist above, not a replacement for it.** In auto mode with sandboxing,
  Claude Code can now scope a single Bash invocation to only the hosts that
  one command needs, reviewed and opened for it alone, instead of the
  session-wide `sandbox.network.strictAllowlist` entry described above. This
  repo's `/investigate`, `/connect`, and `/update` commands each run one
  Bash invocation of the adapter CLI against `api.productionmaster.dev` (or
  a custom `PM_SERVICE_URL` host), so an auto-mode session can now grant
  network access to just that one call rather than the host's Bash tool
  more broadly — worth knowing if you run this plugin unattended, but it
  needs no change to `.claude/settings.json` or the allowlist guidance
  above, which still applies outside auto mode.
- **A Bash command the permission checker can't fully analyze could still
  skip the `permissions.blockReadsOutsideWorkingDirectories` prompt, and a
  subshell could hide a dangerous `rm` in bypass mode — fixed in 2.1.273.**
  This closes a further gap in the same guarantee the compound-command fix
  above (2.1.271) narrowed, this time for the broader class of command
  shapes the checker can't fully parse rather than just two-`cd`/subshell/
  `cd`+`git` chains. This repo no longer sets
  `blockReadsOutsideWorkingDirectories` in
  [`.claude/settings.json`](../../.claude/settings.json): it made Claude Code
  ask before every shell command whose reads it can't check, such as
  `sed -i` or a `cd`+`git` chain, even in `bypassPermissions` mode. To keep
  that guard for your own sessions, set it in your user or
  `.claude/settings.local.json` settings instead.
- **A shell write through a repo-committed symlink onto a sensitive file now
  prompts, instead of writing through it silently — fixed in 2.1.287.** If a
  sandboxed Bash command resolved a tracked symlink to a path outside its
  writable area and modified the symlink's target with no permission dialog,
  that was this gap. On this public, fork-PR-driven repo a malicious
  contribution could commit a symlink inside the checkout pointing at a path
  meant to stay protected — the same class of file the 2.1.247 fix above
  guards, such as a `PM_ACCESS_TOKEN` credentials file living outside the
  checkout. Update to 2.1.287+; no change to the credentials file's location
  or any existing deny/mask entry is needed.
- **Sandboxed Bash deny/ask rules could miss a command prefixed with an
  environment-variable assignment under auto-mode's sandbox auto-allow —
  fixed in 2.1.289.** Before 2.1.289, a command shaped like `FOO=bar git push
  --force origin main` could evade a deny rule written as `Bash(git push
  --force *)` — exactly one of this repo's two
  [`.claude/settings.json`](../../.claude/settings.json) deny entries
  (`Bash(git push --force *)`, `Bash(git push -f *)`), there so an auto-mode
  session can never force-push to `main` ([constraint
  #2](../../.claude/rules/constraints.md)). Update to 2.1.289+; the deny
  entries themselves need no change.

## Claude Code: the plugin's access token

### An auth error from the Production Master MCP server

The access token is missing, expired or revoked. Run `/production-master:setup`: create a new token in the Production Master console under Settings, then API Tokens, and enter it via `/plugin` → Installed → Configure (or `claude plugin configure production-master`). Run `/mcp` to see the status of the `production-master` server; it should show as connected once the token is accepted. If the server shows as unavailable rather than unauthorized, check your network and try again later.

> **Claude Code 2.1.329+:** the server's page in `/mcp` now has a "Server
> message" row that shows the JSON-RPC error text the `production-master`
> server itself sent back when it refused the connection — for example its
> own wording for an expired or revoked token — rather than only Claude
> Code's generic "unauthorized." Check that row first on an auth failure.

### I don't see the Production Master skill in `/`

The hosted service serves a skill through the MCP Skills extension; it is not part
of the plugin files. It needs Claude Code 2.1.332 or later on a supported surface,
and appears as `plugin_production-master_production-master:<skill>`. On Team and
Enterprise plans an administrator must first turn MCP skills on (managed setting
`disableDirectMcpSkills`). The tools and the plugin's commands work either way.
See [Skills served by the hosted service](platform-support.md#skills-served-by-the-hosted-service-mcp-skills-extension)
for the full list of supported surfaces and requirements.

### An in-progress investigation shows as stopped after backgrounding the session

Claude Code 2.1.330 lets a backgrounded session keep following a running MCP
task, but the fix explicitly does not cover an MCP server that uses stdio or
sets headers — and the `production-master` server is an `http` server that
sets an `Authorization` header on every request (required by the hosted
service; it cannot be removed). So moving a session to the background while
`/production-master:investigate` or `/production-master:update` is still
running can show the task as stopped even though it is still running on the
hosted service. This is a known limitation, not a sign that the investigation
failed — reopen the session (or wait and check back) rather than re-running
the command.

### Claude asks before every tool call

This is expected. The plugin's commands pre-approve nothing, so Claude Code asks before each Production Master tool call; approve them as usual, or add your own allow rules in your Claude Code permission settings. Because nothing is pre-approved, an organization's managed permission policy does not change this behavior.

## Command arguments (Claude Code)

### A description or payload with `$`-looking text behaves oddly

Every command in `plugin/commands/` (`/setup`, `/investigate`, `/connect`,
`/update`) is prompt-only Markdown that interpolates the argument text as
`$ARGUMENTS` into its instructions to Claude. Before Claude Code 2.1.233, an
argument value that itself contained something shaped like a template marker
— for instance an incident description pasted from another prompt — could be
re-expanded a second time instead of passed through as literal text. Fixed
in 2.1.233: argument values are no longer re-expanded. On older versions, if
`/investigate` or `/update` behaves unexpectedly on a particular input, try
rephrasing the argument to avoid `$`-prefixed tokens or update Claude Code.

## MCP registration issues

### The editor doesn't show the client's commands

The client didn't register. Check, in order:

1. **Config file location** — the manifest must be where the editor looks: `.cursor/mcp.json` (Cursor), `.codex/config.toml` (Codex), `opencode.json` (OpenCode). Claude Code registers via `/plugin install`, not a file.
2. **Valid syntax** — a JSON/TOML syntax error silently drops the entry. Validate the file.
3. **Reload** — most editors read MCP config at startup; fully reload or restart after editing. (Claude Code 2.1.221+ activates plugins installed with `/plugin install` immediately when safe — no reload step.)
4. **`npx` reachable** — the client launches via `npx`; make sure Node.js 22 is installed and `npx` is on `PATH`.

Related Claude Code notes:

- **Install looked successful but the plugin is missing (fixed in 2.1.302).**
  Before 2.1.302, `claude plugin install` and other `claude plugin` subcommands
  could exit before a queued settings or config write finished, losing the
  registration or leaving a `.tmp` file beside the settings file. 2.1.302 also
  fixes git-sourced plugins showing version "unknown" (and marketplaces
  re-cloning on every refresh) when git defaults to the reftable ref format.
  Upgrade to 2.1.302 or newer and re-run the install.
- **Plugin installed in more than one project?** Before 2.1.224, installing the
  same plugin in multiple projects could silently corrupt its install records.
  If this client's slash commands disappeared after you installed the plugin in
  a second project, update to Claude Code 2.1.224+ and reinstall once — the fix
  stops the corruption at the source.
- **MCP tools connecting mid-turn.** If you register the client as an MCP
  server in Claude Code (rather than via `/plugin install`) and it connects
  mid-conversation, versions before 2.1.224 could defer its tools for tool
  search without announcing their names — the agent wouldn't see or use the
  tools for the rest of that turn. Fixed in 2.1.224; on older versions, sending
  the next message makes the tools visible.
- **Marketplace vanished, or a just-published version won't install.** Before
  2.1.232, a startup race between concurrent `known_marketplaces.json` writes
  could silently unregister a plugin marketplace — re-add it with
  `/plugin marketplace add ProductionMasterAI/production-master`. And since 2.1.232,
  `/plugin install production-master@<marketplace>` refreshes the marketplace
  first, so a freshly published plugin version installs without a manual
  `/plugin marketplace update` (2.1.221–2.1.231 refresh a stale catalog and
  retry only after a failed lookup).
- **Recorded commit missing after `/plugin marketplace update`.** Before
  2.1.280, updating a GitHub-repo-sourced plugin — this plugin's install path
  — could drop its recorded commit from `installed_plugins.json`, even though
  the plugin itself stayed installed and working. Update Claude Code; no
  reinstall needed, and no change to
  [`.claude-plugin/marketplace.json`](../../.claude-plugin/marketplace.json)
  is required.
- **Approval prompts for each command.** The plugin's commands declare no
  `allowed-tools` and pre-approve nothing, so Claude asks before each tool
  call regardless of your organization's managed permission policy. See
  [Claude asks before every tool call](#claude-asks-before-every-tool-call).
