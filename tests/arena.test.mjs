import assert from 'node:assert/strict';
import { CARDS } from '../docs/practice-deck.js';
import { avatar } from '../docs/practice-art.js';
import { makeSets, begin, answer, advance, missed, swipeDirection, needsExplanation } from '../docs/practice.js';

assert.equal(CARDS.length, 30);
assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length);
assert.equal(new Set(CARDS.map(c => c.url)).size, CARDS.length);
assert.equal(CARDS.filter(c => c.risky).length, 15);
const homepages = new Set([
  'www.amazon.in', 'www.flipkart.com', 'sbi.bank.in', 'www.indiapost.gov.in',
  'www.uidai.gov.in', 'www.irctc.co.in', 'licindia.in', 'www.airtel.in',
  'www.jio.com', 'www.phonepe.com', 'www.hdfc.bank.in', 'www.digilocker.gov.in',
  'indianrailways.gov.in', 'www.bhimupi.org.in', 'onlinesbi.sbi.bank.in'
]);
assert.deepEqual(new Set(CARDS.filter(c => !c.risky).map(c => c.known)), homepages);
for (const card of CARDS) {
  const link = new URL(card.url);
  assert.equal(link.protocol, 'https:');
  assert.ok(homepages.has(card.known));
  assert.doesNotMatch(card.url, /\.test\b/);
  if (!card.risky) assert.equal(card.url, 'https://' + card.known);
  else assert.match(link.hostname, /^(?:(?:[a-z0-9-]+\.)*example\.(?:net|org|com)|192\.0\.2\.17|198\.51\.100\.8)$/);
  assert.equal(card.risky, link.hostname !== card.known);
  assert.match(avatar(card.type), /^<svg /);
  if (card.risky) {
    assert.ok(card.why && card.clue && link.hostname.includes(card.clue));
    assert.ok(CARDS.some(c => !c.risky && c.known === card.known && c.site === card.site));
  }
  assert.equal(needsExplanation(card, undefined), false);
  for (const choice of ['risk', 'expected']) {
    const response = answer(begin([card]), choice).answers[0];
    assert.equal(needsExplanation(card, response), card.risky && choice === 'expected');
    assert.equal(response.correct, card.risky === (choice === 'risk'));
  }
}

for (const firstVisit of [true, false]) {
  for (const random of [() => 0, () => 0.8, Math.random]) {
    const sets = makeSets(CARDS, firstVisit, random);
    assert.equal(sets.length, 6);
    assert.equal(new Set(sets.flat()).size, CARDS.length, 'no repeats across six sets');
    if (firstVisit) assert.deepEqual(sets[0].slice(0, 3), CARDS.slice(0, 3));
    assert.equal(new Set(sets.slice(0, 3).flat().map(c => c.site)).size, 15);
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
console.log('Passed: 30 practice links, explanations only for unsafe links marked safe, balanced sets, grading, retries and swipe thresholds.');
