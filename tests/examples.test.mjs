import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { examples, examplePicker } from '../docs/examples.js';
import { analyzeUrl } from '../docs/engine.js';
import { CARDS } from '../docs/practice-deck.js';

const model = JSON.parse(await readFile(new URL('../docs/model/model.json', import.meta.url)));
assert.deepEqual(new Set(examples.simple), new Set(CARDS.filter(c => !c.risky).map(c => c.url)));
for (const url of examples.fictional) {
  assert.match(new URL(url).hostname, /\.example\.(com|org|net)$/);
}
for (const urls of Object.values(examples)) {
  assert.equal(new Set(urls).size, 15);
  for (const url of urls) assert.ok(Number.isFinite(analyzeUrl(url, model).probability));
  const edited = examplePicker(urls, () => 0);
  for (let i = 0; i < urls.length - 1; i++) edited();
  assert.notEqual(edited(urls.at(-1)), urls.at(-1));
  for (const random of [() => 0, () => 0.9999, Math.random]) {
    const pick = examplePicker(urls, random);
    let previous = urls[0];
    for (let round = 0; round < 4; round++) {
      const seen = new Set();
      for (let i = 0; i < urls.length; i++) {
        const next = pick(previous);
        assert.notEqual(next, previous);
        seen.add(next);
        previous = next;
      }
      assert.deepEqual(seen, new Set(urls));
    }
  }
}
console.log('Passed: both scanner example lists, complete cycles, no consecutive repeats and valid scores.');
