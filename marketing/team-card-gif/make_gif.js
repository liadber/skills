#!/usr/bin/env node
/*
 * team-card-gif: TAG About-page team card video. Fixed recipe, one input: the employee's name.
 *
 *   node make_gif.js "Full Name"        -> output/<name>-team-card.mp4 + .gif
 *   node make_gif.js --list             -> names on the page, and who has a quote
 *
 * Every number below is part of the recipe. Do not change them: the point of
 * this script is that every employee gets exactly the same video.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

const URL = 'https://www.tagvs.com/about';
const ALLOWED_HOSTS = ['www.tagvs.com', 'tagvs.com', 'cdn.prod.website-files.com', 'd3e54v103j8qbb.cloudfront.net'];
const VIEW = 1080;          // square viewport, CSS px (site shows 5 columns here)
const DSF = 2;              // capture at 2x so the 2x zoom stays sharp
const FPS = 30;
const NAV_OFFSET = 96;      // card top sits this far below the top of the frame
const COLS = 5;
// timeline, in frames at 30 fps
const T = { flash: 18, hero: 15, scroll: 30, toRest: 15, restHold: 24, zoom: 30, zoomHold: 21,
            toHover: 14, fade: 6, quote: 195, leave: 18, endHold: 30, noQuoteHold: 75 };
const ZOOM = 2;

function die(msg, code = 1) { console.error('\nERROR: ' + msg + '\n'); process.exit(code); }
const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const easeInOut = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function findFfmpeg() {
  const cands = [process.env.FFMPEG_PATH, 'ffmpeg'];
  try { cands.push(require('ffmpeg-static')); } catch (e) {}
  for (const c of cands) {
    if (!c) continue;
    const r = spawnSync(c, ['-version'], { encoding: 'utf8' });
    if (r.status === 0) return c;
  }
  die('ffmpeg was not found. Fix: run "npm install ffmpeg-static" in this folder, then run the same command again.');
}

async function launchBrowser() {
  const { chromium } = require('playwright-core');
  const args = process.platform === 'linux' ? ['--no-sandbox'] : [];
  const tries = [];
  if (process.env.CHROME_PATH) tries.push({ executablePath: process.env.CHROME_PATH });
  tries.push({ channel: 'chrome' }, { channel: 'msedge' });
  for (const p of ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'])
    if (fs.existsSync(p)) tries.push({ executablePath: p });
  tries.push({});
  for (const t of tries) {
    try { return await chromium.launch({ ...t, args, headless: true }); } catch (e) {}
  }
  die('No Chrome, Edge or Chromium browser was found. Fix: run "npx -y playwright@1.66.0 install chromium" in this folder, then run the same command again.');
}

(async () => {
  const argv = process.argv.slice(2);
  const listOnly = argv.includes('--list');
  const wanted = argv.filter(a => !a.startsWith('--')).join(' ').trim();
  if (!listOnly && !wanted) die('Give the employee name exactly as it appears on ' + URL + ', for example: node make_gif.js "Liad Bercovitch"');

  const ffmpeg = listOnly ? null : findFfmpeg();
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: VIEW, height: VIEW }, deviceScaleFactor: DSF });
  // Only the site and its own asset hosts load. Cookie banners, chat widgets and
  // trackers are blocked so the page looks the same on every machine.
  await ctx.route('**/*', route => {
    let host = '';
    try { host = new globalThis.URL(route.request().url()).hostname; } catch (e) {}
    const u = route.request().url();
    if (u.startsWith('data:') || u.startsWith('blob:') || ALLOWED_HOSTS.includes(host)) return route.continue();
    return route.abort();
  });
  const page = await ctx.newPage();
  const resp = await page.goto(URL, { waitUntil: 'networkidle', timeout: 90000 }).catch(e => null);
  if (!resp || !resp.ok()) {
    await browser.close();
    die('Could not open ' + URL + '. This computer or Claude environment must be allowed to reach: ' + ALLOWED_HOSTS.join(', '));
  }

  const people = await page.evaluate(() => [...document.querySelectorAll('.meet_item')].map((it, i) => {
    const h = it.querySelector('.heading-style-h6');
    const img = it.querySelector('img');
    const q = it.querySelector('.meet_quote');
    return { i, name: ((h && h.innerText) || (img && img.alt) || '').trim(), quote: !!(q && q.innerText.trim()) };
  }));
  if (!people.length) { await browser.close(); die('The team grid was not found on the page. The site structure has changed, so this recipe needs an update.'); }

  if (listOnly) {
    for (const p of people) console.log((p.quote ? 'quote    ' : 'no quote ') + p.name);
    await browser.close();
    return;
  }

  let hits = people.filter(p => norm(p.name) === norm(wanted));
  if (!hits.length) hits = people.filter(p => norm(p.name).includes(norm(wanted)));
  if (hits.length !== 1) {
    await browser.close();
    const near = hits.length ? hits : people;
    die((hits.length ? 'More than one person matches "' : 'Nobody on the page matches "') + wanted + '". Names on the page:\n  ' + near.map(p => p.name).join('\n  '), 2);
  }
  const person = hits[0];
  console.log('Employee: ' + person.name + (person.quote ? ' (has a quote: full sequence)' : ' (no quote: zoom only)'));

  // Load every image, then move this person's card to the first column of its own row.
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => (i.loading = 'eager')));
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(({ idx, COLS }) => {
    const items = [...document.querySelectorAll('.meet_item')];
    const it = items[idx];
    it.id = 'tqg-item';
    const par = it.parentElement;
    const sib = [...par.children];
    const i = sib.indexOf(it);
    par.insertBefore(it, sib[i - (i % COLS)]);
    const q = it.querySelector('.meet_quote-wrap');
    if (q) { q.id = 'tqg-quote'; q.style.transition = 'none'; }
    const c = document.createElement('div');
    c.id = 'tqg-cursor';
    c.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#000" stroke="#fff" stroke-width="1.5"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0px', top: '0px', zIndex: 2147483647, pointerEvents: 'none', width: '28px', height: '28px' });
    document.body.appendChild(c);
  }, { idx: person.i, COLS });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(VIEW - 2, VIEW - 2);

  const targetY = await page.evaluate(NAV => {
    const img = document.querySelector('#tqg-item img');
    return Math.round(window.scrollY + img.getBoundingClientRect().top - NAV);
  }, NAV_OFFSET);
  // Visit the target once so scroll-triggered animations have already played.
  await page.evaluate(y => window.scrollTo(0, y), targetY);
  await page.waitForTimeout(2000);
  const box = await page.evaluate(() => { const r = document.querySelector('#tqg-item img').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  if (box.x > 120 || Math.abs(box.y - NAV_OFFSET) > 3 || box.w < 120 || box.w > 260) {
    await browser.close();
    die('The page layout is not the expected 5-column grid (card at x=' + Math.round(box.x) + ', y=' + Math.round(box.y) + ', width=' + Math.round(box.w) + '). The site has changed, so this recipe needs an update.');
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);

  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'tqg-'));
  const shotsDir = path.join(work, 'shots'); const framesDir = path.join(work, 'frames');
  fs.mkdirSync(shotsDir); fs.mkdirSync(framesDir);
  let shotN = 0; const seq = [];   // seq: one shot path per output frame
  async function shot(state, wait) {
    await page.evaluate(s => {
      window.scrollTo(0, s.y);
      const c = document.getElementById('tqg-cursor'); c.style.left = s.cx + 'px'; c.style.top = s.cy + 'px';
      const q = document.getElementById('tqg-quote'); if (q) q.style.opacity = String(s.q);
    }, state);
    await page.waitForTimeout(wait);
    const f = path.join(shotsDir, 's' + String(shotN++).padStart(4, '0') + '.png');
    await page.screenshot({ path: f });
    return f;
  }
  const push = (f, n) => { for (let i = 0; i < n; i++) seq.push(f); };

  const start = { cx: 3, cy: Math.round(VIEW * 0.6) };
  const rest = { cx: box.x + box.w + 14, cy: box.y + box.h * 0.85 };
  const hover = { cx: box.x + box.w * 0.85, cy: box.y + box.h * 0.9 };
  const lerp = (a, b, k) => ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k });

  console.log('Capturing frames...');
  const body = [];
  const bpush = (f, n) => { for (let i = 0; i < n; i++) body.push(f); };
  bpush(await shot({ y: 0, ...start, q: 0 }, 400), T.hero);
  for (let i = 1; i <= T.scroll; i++) bpush(await shot({ y: Math.round(targetY * easeInOut(i / T.scroll)), ...start, q: 0 }, i === T.scroll ? 1500 : 120), 1);
  for (let i = 1; i <= T.toRest; i++) bpush(await shot({ y: targetY, ...lerp(start, rest, easeInOut(i / T.toRest)), q: 0 }, 40), 1);
  const restShot = await shot({ y: targetY, ...rest, q: 0 }, 40);
  const zoomStart = T.flash + body.length + T.restHold;       // output frame where the zoom begins
  bpush(restShot, T.restHold + T.zoom);
  if (person.quote) {
    bpush(restShot, T.zoomHold);
    for (let i = 1; i <= T.toHover; i++) bpush(await shot({ y: targetY, ...lerp(rest, hover, easeInOut(i / T.toHover)), q: 0 }, 40), 1);
    for (let i = 1; i <= T.fade; i++) bpush(await shot({ y: targetY, ...hover, q: easeInOut(i / T.fade) }, 40), 1);
    bpush(await shot({ y: targetY, ...hover, q: 1 }, 40), T.quote);
    for (let i = 1; i <= T.leave; i++) bpush(await shot({ y: targetY, ...lerp(hover, rest, easeInOut(i / T.leave)), q: i >= T.fade ? 0 : 1 - easeInOut(i / T.fade) }, 40), 1);
    bpush(restShot, T.endHold);
  } else {
    bpush(restShot, T.noQuoteHold);
  }
  push(restShot, T.flash);          // opening flash = the closing frame, so the preview shows the face
  for (const f of body) seq.push(f);
  await browser.close();

  seq.forEach((f, i) => {
    const dst = path.join(framesDir, String(i).padStart(5, '0') + '.png');
    try { fs.linkSync(f, dst); } catch (e) { fs.copyFileSync(f, dst); }
  });

  const outDir = path.resolve(process.cwd(), 'output'); fs.mkdirSync(outDir, { recursive: true });
  const base = path.join(outDir, slug(person.name) + '-team-card');
  const e = `(1-cos(PI*clip((on-${zoomStart})/${T.zoom},0,1)))/2`;
  const z = `if(lt(on,${T.flash}),${ZOOM},1+${ZOOM - 1}*${e})`;
  const run = (args, what) => {
    const r = spawnSync(ffmpeg, ['-v', 'error', '-y', ...args], { encoding: 'utf8' });
    if (r.status !== 0) die(what + ' failed:\n' + (r.stderr || r.error));
  };
  console.log('Encoding MP4...');
  run(['-framerate', String(FPS), '-i', path.join(framesDir, '%05d.png'),
       '-vf', `zoompan=z='${z}':x=0:y=0:d=1:s=${VIEW}x${VIEW}:fps=${FPS},format=yuv420p`,
       '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', base + '.mp4'], 'MP4 encode');
  console.log('Encoding GIF...');
  run(['-i', base + '.mp4', '-vf', 'fps=15,scale=900:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
       '-loop', '0', base + '.gif'], 'GIF encode');
  fs.rmSync(work, { recursive: true, force: true });
  console.log('\nDONE\n' + base + '.mp4\n' + base + '.gif\nFrames: ' + seq.length + ' (' + (seq.length / FPS).toFixed(2) + ' s)');
})().catch(e => die(e && e.stack || String(e)));
