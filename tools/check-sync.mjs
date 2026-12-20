// Does what this site says about fireflies match the package, and do the package's own docs?
//
//   node tools/check-sync.mjs [--package DIR] [--ref GITREF]
//
// Facts are read from fireflies-r (DESCRIPTION, NAMESPACE, CITATION.cff, R/cli.R, R/stats.R,
// tags). Every page that states one of them is checked against it. --ref reads the package at
// a git ref (origin/main before a deploy) instead of its working copy. Exit 1 on a mismatch.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const SITE = fileURLToPath(new URL('..', import.meta.url));
const PKG = resolve(arg('--package') ?? join(SITE, '..', 'fireflies-r'));
const REF = arg('--ref');
const git = (...a) => execFileSync('git', ['-C', PKG, ...a], { encoding: 'utf8' });
const pkg = f => REF ? git('show', `${REF}:${f}`) : readFileSync(join(PKG, f), 'utf8');
const site = f => readFileSync(join(SITE, f), 'utf8');

// Plain text: tags and markdown code marks removed, line breaks folded.
const plain = t => t.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '')
  .replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, '&').replace(/`/g, '').replace(/\s+/g, ' ');

const problems = [];
let n = 0;
const check = (ok, msg) => { n++; if (!ok) problems.push(msg); };
const need = (m, what) => { if (!m) throw new Error(`cannot read ${what} from fireflies-r; update tools/check-sync.mjs`); return m[1]; };

// ---- facts ----
const desc = pkg('DESCRIPTION'), cff = pkg('CITATION.cff'), cli = pkg('R/cli.R');
const version = need(desc.match(/^Version:\s*(\S+)/m), 'the version');
const rmin = need(desc.match(/^Depends:.*R \(>= ([\d.]+)\)/m), 'the R version');
const base = ['utils', 'stats', 'grid', 'graphics', 'grDevices', 'methods', 'tools'];
const imports = need(desc.match(/^Imports:([\s\S]*?)(?=^\S|$(?![\s\S]))/m), 'the imports')
  .split(',').map(s => s.trim().split(/[\s(]/)[0]).filter(p => p && !base.includes(p));
const exported = [...pkg('NAMESPACE').matchAll(/^export\((\w+)\)/gm)].map(m => m[1]);
const doi = need(cff.match(/^doi:\s*(\S+)/m), 'the DOI');
const released = need(cff.match(/^version:\s*(\S+)/m), 'the cited version');
const commands = need(cli.match(/if \(!cmd %in% c\(([^)]*)\)\)/), 'the commands').match(/"[^"]+"/g).map(s => s.slice(1, -1));
const random = need(pkg('R/stats.R').match(/^\s*random = "([^"]+)"/m), 'the default random effects');

// ---- pages ----
const pages = {
  'site/index.html': site('site/index.html'),
  'site/agents/index.html': site('site/agents/index.html'),
  'site/llms.txt': site('site/llms.txt'),
  'fireflies-r/README.md': pkg('README.md'),
  'fireflies-r/AGENTS.md': pkg('AGENTS.md'),
};
const text = Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, plain(v)]));
const installs = ['site/agents/index.html', 'site/llms.txt', 'fireflies-r/README.md', 'fireflies-r/AGENTS.md'];
const cites = ['site/index.html', 'site/agents/index.html', 'site/llms.txt', 'fireflies-r/README.md'];
const isDev = /\.9\d{3}$/.test(version);

for (const f of installs) {
  const line = text[f].match(/also installs ([^.]*)\./i)?.[1] ?? '';
  const listed = line.split(/,| and /).map(s => s.trim()).filter(Boolean);
  check(imports.every(p => listed.includes(p)) && listed.every(p => imports.includes(p)),
    `${f}: dependencies are "${line || 'not stated'}"; DESCRIPTION has ${imports.join(', ')}`);
  check(text[f].includes(`R ${rmin}`), `${f}: does not say R ${rmin} or later`);
}
for (const [f, t] of Object.entries(text)) {
  check(!/only on base R/i.test(t), `${f}: says it depends only on base R`);
  check(!/every level (of nested data )?on one figure|every level together/i.test(t), `${f}: says every level is drawn; the top level is not`);
  check(!/runners in age groups/i.test(t), `${f}: uses runners in age groups, which recur at every event and so are not nested`);
  for (const fn of ['plot_before_after', 'plot_levels', 'fit_nested', 'posthoc'])
    check(exported.includes(fn) === t.includes(`${fn}()`), `${f}: ${fn}() is ${exported.includes(fn) ? 'exported but not mentioned' : 'mentioned but not exported'}`);
  for (const d of t.match(/10\.5281\/zenodo\.\d+/g) ?? [])
    check(d === doi, `${f}: DOI ${d}; CITATION.cff has ${doi}`);
  if (isDev) check(/not in a release/.test(t), `${f}: does not say the figures and models are unreleased (package is ${version})`);
  else check(!/not in a release|no release or DOI yet|development version/.test(t), `${f}: still describes a development version (package is ${version})`);
}
for (const f of cites) {
  check(text[f].includes(doi), `${f}: the DOI ${doi} is missing`);
  check(new RegExp(`version ${released.replaceAll('.', '\\.')}\\.`, 'i').test(text[f]), `${f}: does not cite version ${released}`);
}
check(text['site/llms.txt'].includes(version), `site/llms.txt: does not name the package version ${version}`);
for (const f of ['site/agents/index.html', 'site/llms.txt', 'fireflies-r/README.md', 'fireflies-r/AGENTS.md'])
  for (const c of ['plot', 'stats'])
    check(commands.includes(c) !== /commands? (fireflies )?plot|planned as commands/i.test(text[f]), `${f}: the ${c} command is ${commands.includes(c) ? 'available but called planned' : 'not available, and the page does not say so'}`);
check(random === '(1 | top) + (1 + condition | middle) + (1 | bottom)', `fit_nested() now defaults to random = "${random}": rewrite the default-model sentence in site/index.html and README.md, then this check`);
for (const f of ['site/index.html', 'fireflies-r/README.md'])
  check(/random intercept for every unit at each level/.test(text[f]) && /condition effect for each middle-level unit/.test(text[f]) && !/not the package's default/.test(text[f]), `${f}: the default-model sentence is missing or changed`);

const num = v => v.split('.').map(Number);
const newer = (a, b) => { const [x, y] = [num(a), num(b)]; for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false; };
const tags = git('tag', '--list', 'v*').split('\n').filter(t => /^v\d+(\.\d+)*$/.test(t)).map(t => t.slice(1));
check(tags.includes(released), `CITATION.cff cites ${released}, but fireflies-r has no tag v${released} here (git fetch --tags)`);
for (const t of tags) check(!newer(t, released), `release v${t} is tagged, but the docs still cite ${released}`);

const where = REF ? `${REF} of ${PKG}` : PKG;
if (problems.length) {
  console.error(`${problems.length} of ${n} checks failed against ${where}:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`site and package agree: ${n} checks against ${where} (version ${version}, cites ${released})`);
