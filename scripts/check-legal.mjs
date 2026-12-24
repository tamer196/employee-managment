// NFR-LEGAL-2 / ADR-019: the tree holds no premium template code, and the UI uses only permissively licensed libraries.
//  1. No template identifiers anywhere in the tracked tree (the word is assembled so this file does not match itself).
//  2. Runtime dependencies are on an allow-list. Adding one means editing this list, which is the licence review.
//  3. Every package in the production dependency tree carries a permissive licence (read from package-lock.json).
//  4. The README names each runtime dependency with its licence.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const errors = [];

// 1 ------------------------------------------------------------------------------------------------------------
const TEMPLATE_NAME = ['pose', 'idon'].join('');
const FORBIDDEN_PACKAGES = ['primeng', 'primeflex', 'primeicons', '@angular/material', 'chart.js', 'quill', 'prismjs'];
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: new URL('..', import.meta.url),
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean)
  .filter((f) => f !== 'package-lock.json' && !/\.(woff2?|png|ico|jpe?g|gif)$/i.test(f));
for (const f of files) {
  let text;
  try {
    text = read(f);
  } catch {
    continue; // deleted in the working tree, not yet staged
  }
  if (text.toLowerCase().includes(TEMPLATE_NAME) || f.toLowerCase().includes(TEMPLATE_NAME)) {
    errors.push(`${f}: mentions the removed template`);
  }
}

// 2 ------------------------------------------------------------------------------------------------------------
const RUNTIME_ALLOW_LIST = new Set([
  '@angular/aria',
  '@angular/cdk',
  '@angular/common',
  '@angular/compiler',
  '@angular/core',
  '@angular/forms',
  '@angular/platform-browser',
  '@angular/router',
  'rxjs',
  'tslib',
]);
const pkg = JSON.parse(read('package.json'));
const runtime = Object.keys(pkg.dependencies ?? {});
for (const name of runtime) {
  if (FORBIDDEN_PACKAGES.includes(name)) errors.push(`package.json: "${name}" is not allowed (ADR-019)`);
  else if (!RUNTIME_ALLOW_LIST.has(name)) errors.push(`package.json: "${name}" is not on the runtime allow-list in scripts/check-legal.mjs (licence review, ADR-019)`);
}

// 3 ------------------------------------------------------------------------------------------------------------
const PERMISSIVE = /^(MIT|ISC|0BSD|BSD-2-Clause|BSD-3-Clause|Apache-2\.0|BlueOak-1\.0\.0|CC0-1\.0|Unlicense|Python-2\.0)$/;
const lock = JSON.parse(read('package-lock.json')).packages;
const licences = new Map();
for (const [path, info] of Object.entries(lock)) {
  if (!path || info.dev || info.devOptional || info.optional) continue;
  const name = path.replace(/^.*node_modules\//, '');
  const licence = String(info.license ?? 'UNKNOWN');
  licences.set(name, licence);
  const parts = licence.replace(/[()]/g, '').split(/\s+(?:OR|AND)\s+/);
  if (!parts.every((p) => PERMISSIVE.test(p))) errors.push(`production dependency ${name}: licence "${licence}" is not on the permissive list`);
}

// 4 ------------------------------------------------------------------------------------------------------------
const readme = read('README.md');
for (const name of runtime) {
  const row = readme.split('\n').find((l) => l.startsWith('|') && l.includes(`\`${name}\``));
  if (!row) errors.push(`README.md: runtime dependency "${name}" is not listed`);
  else if (!row.includes(licences.get(name) ?? '?')) errors.push(`README.md: the row for "${name}" does not state its licence (${licences.get(name)})`);
}

if (errors.length) {
  console.error(`check-legal: ${errors.length} problem(s)\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
console.log(`check-legal: OK (${files.length} files, ${runtime.length} runtime dependencies, ${licences.size} production packages)`);
