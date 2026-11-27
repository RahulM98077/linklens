import assert from 'node:assert/strict';
import {ROUNDS,createQuiz,answerQuiz,advanceQuiz} from '../docs/arena.js';
let state=createQuiz();
assert.equal(advanceQuiz(state),state,'cannot skip an unanswered round');
assert.equal(answerQuiz(state,7),state,'reject invalid choices');
for(const round of ROUNDS){
  assert.ok(new URL(round.url).hostname.endsWith('.test'),'scenario remains fictional');
  state=answerQuiz(state,round.answer);
  const answered=state;
  assert.equal(answerQuiz(state,round.answer),answered,'repeated click cannot earn extra XP');
  state=advanceQuiz(state);
}
assert.equal(state.xp,100);assert.equal(state.answers.length,5);assert.equal(state.complete,true);
assert.equal(answerQuiz(state,0),state,'completed quiz cannot gain XP');
let wrong=createQuiz();
for(const round of ROUNDS){wrong=advanceQuiz(answerQuiz(wrong,1-round.answer));}
assert.equal(wrong.xp,0);assert.equal(wrong.complete,true);
const restarted=createQuiz();assert.equal(restarted.xp,0);assert.equal(restarted.answers.length,0);
console.log('Arena tests passed: scoring, repeat-click guard, progression, fictional domains, restart.');
