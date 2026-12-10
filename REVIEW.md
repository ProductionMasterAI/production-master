# Review guidance

`/code-review` (Claude Code 2.1.333+) reads this file from the default branch. The full policy is [AGENTS.md](AGENTS.md); these are the checks that matter most in review.

- **Public-repo scope boundary.** This is the thin client only. Flag any pipeline or agent logic, and any import of an LLM or model-provider SDK.
- **No secrets.** Config comes from the environment at runtime; flag committed tokens, keys or `.env` files, and credentials echoed into logs or docs.
- **Workflows.** Flag any `.github/workflows/` edit that is not called out in the PR description, and any `self-hosted` runner label.
- **Host-neutral core.** Editor-specific behaviour belongs in `packages/adapter-*`, not in core packages.
- **Claude Code adapter.** The plugin defines no hooks and ships no skill files (the hosted service serves its skill over MCP); flag additions to `plugin/` that run local code or add skill text.
- **Docs that pin a version.** A change to `.claude-code-version` must move the matching row in `docs/user/platform-support.md` and be described by a CHANGELOG bullet naming that exact version (also `.cursor-version`'s `desktop_cli`; checked by `scripts/check-version-pin-docs.mjs`).
