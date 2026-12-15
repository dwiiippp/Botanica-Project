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

test('orbit mode can focus the canvas without leaving landing controls exposed', async () => {
  const css = await readFile(new URL('../src/styles/main.css', import.meta.url), 'utf8');
  assert.match(css, /body\.orbit-mode\s+\.scene-shell\s*\{[^}]*position:\s*fixed/s);
  assert.match(css, /body\.orbit-mode\s+\.hero-copy[^\{]*\{[^}]*visibility:\s*hidden/s);
  assert.match(css, /\.orbit-toolbar/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
