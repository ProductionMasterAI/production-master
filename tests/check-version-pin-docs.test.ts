import { describe, it, expect, afterEach } from 'vitest';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Tests for scripts/check-version-pin-docs.mjs's CHANGELOG rule: a pinned
// Claude Code version / Cursor desktop build must be described by a CHANGELOG
// bullet. Each case runs the real script against a temp copy of the real pin
// files + doc + CHANGELOG, mutated one way, so the check is proven able to
// fail (positive control), not just to pass on a clean tree.
const ROOT = join(__dirname, '..');
const SCRIPT = join(ROOT, 'scripts/check-version-pin-docs.mjs');
const FILES = [
  '.claude-code-version',
  '.codex-version',
  '.cursor-version',
  'docs/user/platform-support.md',
  'CHANGELOG.md',
];

const temps: string[] = [];
function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), 'pm-pin-check-'));
  temps.push(dir);
  mkdirSync(join(dir, 'docs/user'), { recursive: true });
  for (const f of FILES) copyFileSync(join(ROOT, f), join(dir, f));
  return dir;
}
function edit(dir: string, rel: string, fn: (s: string) => string): void {
  const f = join(dir, rel);
  writeFileSync(f, fn(readFileSync(f, 'utf8')));
}
function run(dir: string): { code: number | null; out: string } {
  const r = spawnSync(process.execPath, [SCRIPT, dir], { encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}
/** Move the Claude Code pin AND its doc row to `v`, leaving CHANGELOG untouched. */
function bumpClaude(dir: string, v: string): void {
  const old = readFileSync(join(dir, '.claude-code-version'), 'utf8').trim();
  edit(dir, '.claude-code-version', () => `${v}\n`);
  edit(dir, 'docs/user/platform-support.md', (s) => s.split(old).join(v));
}
/** Move the Cursor desktop_cli pin AND its doc claims to `v`, leaving CHANGELOG untouched. */
function bumpCursorCli(dir: string, v: string): void {
  const old = /desktop_cli:\s*(\S+)/.exec(readFileSync(join(dir, '.cursor-version'), 'utf8'))![1];
  edit(dir, '.cursor-version', (s) => s.replace(old, v));
  edit(dir, 'docs/user/platform-support.md', (s) => s.split(old).join(v));
}
function addUnreleasedBullet(dir: string, bullet: string): void {
  edit(dir, 'CHANGELOG.md', (s) => s.replace(/(## \[Unreleased\]\n\n### \w+\n\n)/, `$1${bullet}\n`));
}

afterEach(() => {
  while (temps.length) rmSync(temps.pop()!, { recursive: true, force: true });
});

describe('check-version-pin-docs: CHANGELOG must describe the pinned version', () => {
  it('passes on the repo as committed', () => {
    const r = run(ROOT);
    expect(r.out).toContain('agree with their docs and CHANGELOG');
    expect(r.code).toBe(0);
  });

  it('FAILS when the Claude Code pin moved but the CHANGELOG still names the old version', () => {
    const dir = fixture();
    bumpClaude(dir, '2.1.399');
    const r = run(dir);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/CHANGELOG: \.claude-code-version pins Claude Code version "2\.1\.399"/);
  });

  it('PASSES once a Claude Code bullet names the new pin', () => {
    const dir = fixture();
    bumpClaude(dir, '2.1.399');
    addUnreleasedBullet(dir, '- **Claude Code 2.1.332 → 2.1.399:** `.claude-code-version` advances to **2.1.399**.');
    const r = run(dir);
    expect(r.out).toContain('agree with their docs and CHANGELOG');
    expect(r.code).toBe(0);
  });

  it('FAILS when the version is mentioned but not alongside the product name', () => {
    const dir = fixture();
    bumpClaude(dir, '2.1.399');
    addUnreleasedBullet(dir, '- Unrelated entry that happens to say 2.1.399.');
    expect(run(dir).code).toBe(1);
  });

  it('FAILS on a prefix collision (pin 2.1.39 must not be satisfied by 2.1.399)', () => {
    const dir = fixture();
    bumpClaude(dir, '2.1.39');
    addUnreleasedBullet(dir, '- **Claude Code 2.1.332 → 2.1.399:** advances to **2.1.399**.');
    expect(run(dir).code).toBe(1);
  });

  it('FAILS when the version appears only in an older released section', () => {
    const dir = fixture();
    bumpClaude(dir, '2.1.399');
    edit(dir, 'CHANGELOG.md', (s) => s.replace('## [0.1.0] - 2026-08-20', '## [0.1.0] - 2026-08-20\n\n- Claude Code 2.1.399 note.'));
    expect(run(dir).code).toBe(1);
  });

  it('FAILS when the Cursor desktop_cli pin moved without a CHANGELOG entry, and PASSES with one', () => {
    const dir = fixture();
    bumpCursorCli(dir, '3.99.1');
    const bad = run(dir);
    expect(bad.code).toBe(1);
    expect(bad.out).toMatch(/CHANGELOG: \.cursor-version pins Cursor desktop_cli "3\.99\.1"/);
    addUnreleasedBullet(dir, '- **Cursor 3.11 (desktop 3.99.1):** desktop CLI **3.33.23 → 3.99.1**.');
    const good = run(dir);
    expect(good.out).toContain('agree with their docs and CHANGELOG');
    expect(good.code).toBe(0);
  });

  it('FAILS loudly (STRUCTURE) when CHANGELOG.md is missing', () => {
    const dir = fixture();
    rmSync(join(dir, 'CHANGELOG.md'));
    const r = run(dir);
    expect(r.code).toBe(1);
    expect(r.out).toContain('STRUCTURE');
  });
});
