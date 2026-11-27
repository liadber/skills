// Renders a visual-brief page and packs the results into it.
//
//   node render.mjs <page.html> [width]
//
// Next to the page it writes <name>.png (the whole page at double density, for looking at it),
// <name>.pdf (one page as tall as the content) and <name>.artifact.html (the page carrying the PDF,
// for its save button).
// It prints a short JSON summary. The exit code is 1 when the page reported problems, 2 when nothing ran.

import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

const OPEN = '<!-- brief-pdf:start -->';
const CLOSE = '<!-- brief-pdf:end -->';

const [pageFile, widthArg] = process.argv.slice(2);
const width = Number(widthArg) || 800;
if (!pageFile) stop('Give the page to render: node render.mjs <page.html> [width]');

const written = await fs.readFile(pageFile, 'utf8').catch(() => stop(`Cannot read ${pageFile}`));
const packedFrom = written.indexOf(OPEN), packedTo = written.indexOf(CLOSE);
const page = packedFrom < 0 || packedTo < packedFrom ? written : written.slice(0, packedFrom + OPEN.length) + written.slice(packedTo);
const base = pageFile.replace(/\.html?$/i, '');
const out = {image: base + '.png', pdf: base + '.pdf', artifact: base + '.artifact.html'};

// A brief is page content only; the browser needs a document around it.
const shell = /<html[\s>]/i.test(page) ? page
    : `<!doctype html><meta charset="utf-8"><style>@page{margin:0}body{margin:0}[hidden]{display:none!important}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}</style>${page}`;

const chromium = findPlaywright();
const browser = await chromium.launch().catch(() => chromium.launch({channel: 'chrome'}));
const problems = [];
let height = 0, fontsLoaded = 0;
try {
    const context = await browser.newContext({viewport: {width, height: 800}, deviceScaleFactor: 2, colorScheme: 'light'});
    const tab = await context.newPage();
    tab.on('pageerror', (failure) => problems.push(failure.message));
    await tab.setContent(shell, {waitUntil: 'networkidle'});
    await tab.waitForFunction(() => document.fonts.status === 'loaded');
    fontsLoaded = await tab.evaluate(() => Array.from(document.fonts).filter((font) => font.status === 'loaded').length);
    if (!fontsLoaded) problems.push('No web font loaded: the files use a fallback font.');
    height = await tab.evaluate(() => document.body.scrollHeight);
    await tab.screenshot({fullPage: true, path: out.image});
    await tab.pdf({path: out.pdf, width: `${width}px`, height: `${height + 1}px`, printBackground: true});
} finally {
    await browser.close();
}

// The PDF travels inside the page, as text. A raw "<" would end the script element early.
const pdf = {name: path.basename(out.pdf), data: (await fs.readFile(out.pdf)).toString('base64')};
const carried = `<script type="application/json" id="brief-pdf">${JSON.stringify(pdf).replaceAll('<', '\\u003c')}</script>`;
const slot = page.indexOf(OPEN + CLOSE);
await fs.writeFile(out.artifact, slot < 0 ? `${page}\n${OPEN}${carried}${CLOSE}\n` : page.slice(0, slot) + OPEN + carried + CLOSE + page.slice(slot + OPEN.length + CLOSE.length));

process.stdout.write(JSON.stringify({...out, width, height, fontsLoaded, problems}, null, 2) + '\n');
process.exitCode = problems.length ? 1 : 0;

function stop(message) {
    process.stderr.write(message + '\n');
    process.exit(2);
}

// Playwright is looked for in the project the command runs in, then beside this script.
function findPlaywright() {
    for (const from of [path.join(process.cwd(), 'index.js'), import.meta.url]) {
        try { return createRequire(from)('playwright').chromium; } catch { /* look in the next place */ }
    }
    stop('Playwright is missing. Install it with: npm i -D playwright && npx playwright install chromium');
}
