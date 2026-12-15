import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextSpecimenIndex, listCollectionEntries } from '../src/flowers/SpecimenCollection.js';
import { SPECIMENS } from '../src/flowers/Specimens.js';

test('collection entries preserve registry order and identify the selected specimen', () => {
  const entries = listCollectionEntries(SPECIMENS, 'rose');
  assert.deepEqual(entries.map(({ id }) => id), ['camellia', 'peony', 'dahlia', 'rose']);
  assert.deepEqual(entries.map(({ selected }) => selected), [false, false, false, true]);
  assert.ok(entries.every(({ label, description }) => label.length > 0 && description.length > 20));
});

test('collection navigation wraps at both ends of the registry', () => {
  assert.equal(getNextSpecimenIndex(3, 1, 4), 0);
  assert.equal(getNextSpecimenIndex(0, -1, 4), 3);
  assert.equal(getNextSpecimenIndex(1, 1, 4), 2);
});
