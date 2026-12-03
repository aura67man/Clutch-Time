// Clutch Time level verifier.
// Runs the core simulation (extracted from index.html) headless in node:vm, drives every level with
// the built-in autopilot, checks it, and prints the star thresholds.
//
//   node tools/verify.mjs           verify every level (exit code 1 on any failure)
//   node tools/verify.mjs --write   also write the computed thresholds into index.html
//   node tools/verify.mjs 3 7       only these level numbers (1-based)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = join(root, 'index.html');
const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const only = args.filter((a) => /^\d+$/.test(a)).map(Number);

function loadCore(html) {
  const m = html.match(/<script id="core">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('No <script id="core"> block found in index.html');
  const ctx = vm.createContext({}); // no window, document, canvas or localStorage in here
  vm.runInContext(m[1], ctx, { filename: 'core.js' });
  if (!ctx.Core) throw new Error('Core global not defined by the core script');
  return { Core: ctx.Core, src: m[1] };
}

let html = readFileSync(htmlPath, 'utf8');
let { Core, src } = loadCore(html);
const failures = [];
const fail = (lvl, msg) => failures.push(`Level ${lvl}: ${msg}`);

// ---- static checks on the core script ----
for (const [re, what] of [[/Math\.random/, 'Math.random'], [/\bdocument\./, 'document'], [/\bwindow\./, 'window'],
  [/localStorage/, 'localStorage'], [/getContext/, 'canvas'], [/requestAnimationFrame/, 'requestAnimationFrame']]) {
  if (re.test(src)) failures.push(`Core script uses ${what}; it must stay pure and deterministic.`);
}

const { CAR, DT } = Core;
const levels = Core.levels;
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);

// Non-adjacent parts of the main road must not share a corridor (no accidental shortcuts / thin walls).
function layoutCheck(i) {
  const T = Core.buildTrack(i), M = T.main, N = M.N, issues = [];
  for (let a = 0; a < N; a += 2) {
    for (let b = a + 2; b < N; b += 2) {
      let arc = (b - a) * M.ds;
      if (M.closed) arc = Math.min(arc, M.L - arc);
      const lim = M.wall[a] + M.wall[b];
      if (arc < 3 * lim) continue;
      const d = Math.hypot(M.x[a] - M.x[b], M.y[a] - M.y[b]);
      if (d < lim + 30) { issues.push(`corridors overlap near (${M.x[a] | 0},${M.y[a] | 0}) and (${M.x[b] | 0},${M.y[b] | 0}): gap ${(d - lim) | 0}`); break; }
    }
    if (issues.length > 2) break;
  }
  return issues;
}

// Fire the car at the walls at boosted top speed from many points; it must never leave the corridor.
function tunnelCheck(i) {
  const T = Core.buildTrack(i), M = T.main;
  let worst = -1e9;
  for (let k = 0; k < M.N; k += 25) {
    for (const side of [-1, 1]) {
      for (const ang of [Math.PI / 2, Math.PI / 4]) {
        const r = Core.newRace(i, { noLimit: true, ghost: false });
        const base = Math.atan2(M.ty[k], M.tx[k]);
        r.x = M.x[k]; r.y = M.y[k]; r.si = k; r.ps = k * M.ds;
        r.a = base + side * ang; r.boostT = 5;
        const v = CAR.vmax * CAR.boostMul;
        r.vx = Math.cos(r.a) * v; r.vy = Math.sin(r.a) * v;
        for (let n = 0; n < 60; n++) {
          r.boostT = 5;
          Core.step(r, { gas: true });
          if (r.state !== 'run') break;
          const q = Core.query(T, r.x, r.y);
          if (q.seg < 0) { worst = 1e9; break; }
          worst = Math.max(worst, q.m + CAR.r);
        }
      }
    }
  }
  return worst;
}

const rows = [];
const newStars = [];
for (let i = 0; i < levels.length; i++) {
  const L = levels[i], num = i + 1;
  if (only.length && !only.includes(num)) { newStars.push(L.stars); continue; }
  const issues = layoutCheck(i);
  issues.forEach((m) => fail(num, m));
  const res = Core.simulate(i, {});
  const res2 = Core.simulate(i, {});
  if (res.time !== res2.time || res.raw !== res2.raw) fail(num, `non-deterministic (${res.time} vs ${res2.time})`);
  if (!res.finished) fail(num, `autopilot did not finish (reached gate ${res.gates}/${res.total} in ${res.raw.toFixed(1)} s)`);
  if (!res.order) fail(num, 'checkpoints not crossed in order');
  if (res.falls > 0) fail(num, `autopilot fell ${res.falls}x`);
  if (res.maxStuck > 2) fail(num, `autopilot stuck for ${res.maxStuck.toFixed(2)} s`);
  if (res.maxPen > 0.5) fail(num, `car left the corridor by ${res.maxPen.toFixed(1)} units`);
  if (res.finished && (res.time < 20 || res.time > 60)) fail(num, `autopilot time ${res.time.toFixed(2)} s is outside 20-60 s`);
  const tun = tunnelCheck(i);
  if (tun > 0.5) fail(num, `wall tunnelling: car got ${tun.toFixed(1)} units past a wall at boosted top speed`);
  const th = res.finished ? Core.thresholds(res.time) : L.stars;
  newStars.push(th);
  const same = th.every((v, k) => Math.abs(v - L.stars[k]) < 1e-9);
  if (!same && !WRITE) fail(num, `thresholds out of date: data has [${L.stars.join(', ')}], autopilot gives [${th.join(', ')}] (run with --write)`);
  const stars = res.finished ? (res.time <= th[0] ? 3 : 0) : 0;
  if (res.finished && stars !== 3) fail(num, 'autopilot does not earn 3 stars');
  rows.push({ num, name: L.name, time: res.time, th, gates: `${res.gates}/${res.total}`, drift: res.bonus, pen: res.pen, stuck: res.maxStuck, tun });
}

console.log('');
console.log(`${pad('#', 3)} ${pad('Level', 15)} ${lpad('Autopilot', 9)} ${lpad('3-star', 7)} ${lpad('2-star', 7)} ${lpad('Limit', 7)}  ${pad('Gates', 6)} ${lpad('Drift', 6)} ${lpad('Pen', 5)} ${lpad('Wall', 6)}`);
console.log('-'.repeat(84));
for (const r of rows) {
  console.log(`${pad(r.num, 3)} ${pad(r.name, 15)} ${lpad(r.time == null ? 'DNF' : r.time.toFixed(2) + 's', 9)} ${lpad(r.th[0].toFixed(1) + 's', 7)} ${lpad(r.th[1].toFixed(1) + 's', 7)} ${lpad(r.th[2].toFixed(1) + 's', 7)}  ${pad(r.gates, 6)} ${lpad('-' + r.drift.toFixed(1), 6)} ${lpad('+' + r.pen.toFixed(1), 5)} ${lpad(r.tun.toFixed(1), 6)}`);
}
console.log('');

if (WRITE) {
  let k = 0;
  const out = html.replace(/stars: \[[^\]]*\]/g, () => {
    const t = newStars[k++];
    return `stars: [${t.map((v) => v.toFixed(1)).join(', ')}]`;
  });
  if (k !== levels.length) failures.push(`expected ${levels.length} stars arrays in index.html, found ${k}`);
  else if (out !== html) { writeFileSync(htmlPath, out); console.log('Wrote updated thresholds into index.html. Re-run without --write to confirm.'); }
  else console.log('Thresholds already up to date.');
}

if (failures.length) {
  console.log('FAILED:');
  failures.forEach((f) => console.log('  - ' + f));
  process.exitCode = 1;
} else {
  console.log(`All ${rows.length} level(s) passed: every checkpoint in order, no falls, never stuck, 20-60 s, deterministic, no wall tunnelling, 3 stars for the autopilot.`);
}
