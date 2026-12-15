import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('home link has visible hover and active feedback', async () => {
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.match(css, /\.wordmark:hover\s*\{[^}]*color:\s*var\(--rose-bright\)/i);
  assert.match(css, /\.wordmark:active\s*\{[^}]*color:\s*#fff/i);
});

test('zoomed narrow viewports can reflow below 320 CSS pixels', async () => {
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /min-width:\s*320px/);
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
});

test('specimen identity and growth replay controls are present and accessible', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.match(html, /id="specimen-number"/);
  assert.match(html, /id="growth-replay"[^>]*aria-label="Replay flower growth"/);
  assert.match(css, /\.motion-toggle, \.growth-replay, \.specimen-step, \.view-in-3d, \.return-button\s*\{[^}]*min-height:\s*44px/s);
  assert.match(css, /button:focus-visible, a:focus-visible, canvas:focus-visible\s*\{/);
});

test('landing page exposes the collection and accessible orbit entry and return controls', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<main[^>]*id="landing-view"/);
  assert.match(html, /<section[^>]*id="hero"/);
  assert.match(html, /<section[^>]*id="collection"/);
  assert.match(html, /<ul[^>]*id="collection-list"/);
  assert.match(html, /<button[^>]*id="view-in-3d"/);
  assert.match(html, /<button[^>]*id="return-to-collection"/);
});

test('mobile hero keeps copy and specimen controls in document flow around its canvas stage', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  const hero = html.slice(html.indexOf('<section class="hero-section"'), html.indexOf('</section>', html.indexOf('<section class="hero-section"')));
  assert.ok(hero.indexOf('class="topbar"') < hero.indexOf('class="hero-copy"'));
  assert.ok(hero.indexOf('class="description"') < hero.indexOf('id="scene-stage"'));
  assert.ok(hero.indexOf('id="scene-stage"') < hero.indexOf('id="featured-viewer"'));
  assert.doesNotMatch(css, /\.hero-copy\s*\{[^}]*top:\s*100vh/s);
  assert.match(css, /\.scene-shell\s*\{[^}]*aspect-ratio:/s);
});

test('mobile header limits its first row to the wordmark and menu trigger', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  const header = html.slice(html.indexOf('<header class="topbar">'), html.indexOf('</header>', html.indexOf('<header class="topbar">')));
  assert.match(header, /class="wordmark"/);
  assert.match(header, /id="mobile-menu-toggle"/);
  assert.match(main, /secondaryControls\.append\(motionToggle, replayButton\)/);
  assert.match(css, /\.topbar\s*\{[^}]*grid-template-columns:\s*1fr auto/s);
  assert.match(css, /\.topbar-note\s*\{[^}]*display:\s*none/s);
});

test('mobile menu owns collection and bouquet navigation while motion controls share a secondary area', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  const header = html.slice(html.indexOf('<header class="topbar">'), html.indexOf('</header>', html.indexOf('<header class="topbar">')));
  const secondary = html.slice(html.indexOf('class="secondary-controls"'), html.indexOf('</div>', html.indexOf('class="secondary-controls"')));
  assert.match(header, /id="mobile-menu-toggle"[^>]*aria-controls="mobile-menu"/);
  assert.match(header, /id="mobile-menu"[^>]*hidden/);
  assert.match(header, /id="mode-toggle"/);
  assert.match(main, /secondaryControls\.append\(motionToggle, replayButton\)/);
  assert.ok(html.indexOf('class="specimen-nav"') < html.indexOf('class="secondary-controls"'));
  assert.match(main, /mobileMenuToggle\.addEventListener\('click'/);
  assert.match(main, /event\.key === 'Escape'[\s\S]*closeMobileMenu\(\{ restoreFocus: true \}\)/);
  assert.match(main, /mobileMenu\.querySelector\('a'\)\.addEventListener\('click'/);
  assert.match(main, /secondaryControls\.append\(motionToggle, replayButton\)/);
  assert.match(main, /motionControlSlot\.append\(motionToggle\)/);
  assert.match(main, /replayControlSlot\.append\(replayButton\)/);
  assert.match(css, /\[hidden\]\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.secondary-controls\s*\{[^}]*grid-template-columns:\s*repeat\(2/s);
  assert.doesNotMatch(css, /\.secondary-controls\s*>\s*button\s*\{[^}]*position:\s*absolute/s);
});

test('orbit mode can focus the canvas without leaving landing controls exposed', async () => {
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.match(css, /body\.orbit-mode\s+\.scene-shell\s*\{[^}]*position:\s*fixed/s);
  assert.match(css, /body\.orbit-mode\s+\.hero-copy[^\{]*\{[^}]*visibility:\s*hidden/s);
  assert.match(css, /\.orbit-toolbar/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('mobile focused viewer fits the active model bounds and derives zoom limits from the fit', async () => {
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.match(main, /fitCameraToObject\(camera,\s*focusedObject\.group/);
  assert.match(main, /width <= 820 \|\| \(width <= 1000 && height <= 500\)/);
  assert.match(main, /minDistance:\s*Math\.max\(2,\s*frame\.distance\s*\*\s*0\.72\)/);
  assert.match(main, /maxDistance:\s*frame\.distance\s*\*\s*2\.4/);
  assert.match(css, /body\.orbit-mode\s+\.scene-shell\s*\{[^}]*height:\s*min\(calc\(100dvh\s*-\s*150px\),\s*128vw\)/s);
  assert.match(css, /@media\s*\(max-height:\s*500px\)\s*and\s*\(max-width:\s*1000px\)/);
});
