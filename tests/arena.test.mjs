import assert from 'node:assert/strict';
import { CHECKS } from '../docs/lesson-questions.js';
import { CLUES, splitClue } from '../docs/lesson-clues.js';
import { CARDS } from '../docs/practice-deck.js';
import { avatar } from '../docs/practice-art.js';
import { makeSets, begin, answer, advance, missed, swipeDirection } from '../docs/practice.js';

assert.equal(CARDS.length, 30);
assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length);
assert.equal(new Set(CARDS.map(c => c.url)).size, CARDS.length);
assert.equal(CARDS.filter(c => c.risky).length, 15);
const ids = CARDS.map(card => card.id).sort();
assert.deepEqual(Object.keys(CLUES).sort(), ids);
assert.deepEqual(Object.keys(CHECKS).sort(), ids);
for (const card of CARDS) {
  const clues = CLUES[card.id];
  assert.ok(clues.method && clues.context && (clues.message || clues.url));
  for (const key of ['sender', 'message', 'url', 'context']) {
    const parts = splitClue(card, key);
    assert.equal(parts.join(''), card[key], 'Preserve the original text');
    assert.equal(parts[1], clues[key] || '', 'Missing highlight on ' + card.id + ' ' + key);
  }
  const {question, right, wrong, tip} = CHECKS[card.id];
  assert.ok(question && right && wrong && tip, 'Incomplete lesson ' + card.id);
  assert.notEqual(right, wrong);
  assert.doesNotMatch([question, right, wrong, tip].join(' '), /https?:|<a\s/i);
  for (const field of ['sender', 'message', 'context', 'url', 'action', 'clue', 'why']) {
    assert.ok(card[field].trim(), card.id + ' missing ' + field);
  }
  assert.match(card.url, /^[a-z.-]+\.test\/[a-z0-9-]+$/);
  assert.match(avatar(card.type), /^<svg /);
  if (!card.risky) {
    assert.ok(card.context.includes(card.url.split('/')[0]), 'Missing independent evidence on ' + card.id);
  }
}

for (const firstVisit of [true, false]) {
  for (const random of [() => 0, () => 0.8, Math.random]) {
    const sets = makeSets(CARDS, firstVisit, random);
    assert.equal(sets.length, 6);
    assert.equal(new Set(sets.flat()).size, CARDS.length, 'no repeats across six sets');
    if (firstVisit) assert.deepEqual(sets[0].slice(0, 2), CARDS.slice(0, 2));
    for (const set of sets) {
      assert.equal(set.length, 5);
      assert.ok([2,3].includes(set.filter(c => c.risky).length));
      let state = begin(set);
      assert.equal(advance(state), state, 'cannot skip');
      assert.equal(answer(state, 'unknown'), state);
      for (let i = 0; i < set.length; i++) {
        const correct = i % 2 === 0;
        state = answer(state, set[i].risky === correct ? 'risk' : 'expected');
        assert.equal(state.answers[i].correct, correct);
        assert.equal(answer(state, 'expected'), state, 'cannot answer twice');
        state = advance(state);
      }
      assert.ok(state.complete);
      assert.equal(advance(state), state);
      assert.equal(answer(state, 'risk'), state);
      assert.deepEqual(missed(state), [set[1], set[3]]);
      let retry = begin(missed(state), true);
      for (const card of retry.cards) retry = advance(answer(retry, card.risky ? 'risk' : 'expected'));
      assert.ok(retry.complete);
      assert.deepEqual(missed(retry), []);
    }
  }
}
assert.equal(swipeDirection(8,1,350),null);
assert.equal(swipeDirection(120,170,350),null);
assert.equal(swipeDirection(-100,8,350),'risk');
assert.equal(swipeDirection(125,5,720),'expected');
console.log('Passed: 30 fictional messages and matching lessons, balanced sets, grading, retries and swipe thresholds.');
