import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

test('mode toggle button is present in topbar with accessible label', async () => {
  const html = await fs.readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="mode-toggle"/);
  assert.match(html, /VIEW BOUQUET|VIEW INDIVIDUAL/);
});