// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/portfolio-md/scripts/portfolio-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'portfolio-md.mjs');
const ENGINE = path.join(root, 'skills', 'portfolio-md', 'scripts', 'portfolio-md.mjs');
const example = path.join(root, 'examples', 'alder-rowe.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp, env: { ...process.env, PLAYWRIGHT_PATH: '/nonexistent' } });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = { person: { name: 'Studio' }, projects: [{ title: 'One' }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--out-dir/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { person: {}, projects: [{ title: '', images: [{ src: 'x.png' }] }], theme: 'neon' })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /problems/);
  assert.match(bad.stderr, /"name" is required/);
  assert.match(bad.stderr, /"theme" is "neon"/);
  const broken = run(['validate', write('broken.json', '{ "person": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small))]);
  assert.equal(bom.status, 0, bom.stderr);
  const gone = run(['validate', write('gone.json', { person: { name: 'S' }, projects: [{ title: 'T', images: [{ src: 'nope.png', alt: 'x' }] }] })]);
  assert.equal(gone.status, 1);
  assert.match(gone.stderr, /cannot find nope\.png/);
});

test('render, site and sheet write HTML; flags apply', () => {
  const deck = path.join(tmp, 'out', 'deck.html');
  const r = run(['render', example, '--theme', 'designer', '--paper', 'letter', '--out', deck]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme designer, US Letter landscape/);
  const html = fs.readFileSync(deck, 'utf8');
  assert.match(html, /theme-designer cover/);
  assert.match(html, /@page\{size:279\.4mm 215\.9mm/);
  assert.match(html, /data:image\/svg\+xml;base64,/, 'local images are embedded');
  const site = path.join(tmp, 'out', 'site.html');
  assert.equal(run(['site', example, '--theme', 'photographer', '--out', site]).status, 0);
  assert.match(fs.readFileSync(site, 'utf8'), /<dialog class="lb"/);
  const sheet = path.join(tmp, 'out', 'sheet.html');
  assert.equal(run(['sheet', example, '--out', sheet]).status, 0);
  assert.match(fs.readFileSync(sheet, 'utf8'), /sh-cell/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', small);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.equal(run(['site', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note-site.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('build writes the three HTML files into --out-dir (and says so when no PDF engine is present)', () => {
  const dir = path.join(tmp, 'built');
  const r = run(['build', example, '--out-dir', dir]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['portfolio.html', 'site.html', 'contact-sheet.html']) assert.ok(fs.existsSync(path.join(dir, f)), f);
  assert.match(r.stdout, /Playwright is not installed|\.pdf/);
});

test('preview and layouts', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'architect,designer', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv-col"/g) || []).length, 2);
  const three = run(['preview', example, '--out', out]);
  assert.match(three.stdout, /3 theme previews/);
  const l = run(['layouts', example]);
  assert.equal(l.status, 0);
  assert.match(l.stdout, /Tidewater House: grid\(3\)/);
  assert.match(l.stdout, /Kiln Street Library: hero\(1\)/);
  assert.match(l.stdout, /Lantern Court: grid\(6\) \+ two-up\(2\)/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'architect,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
