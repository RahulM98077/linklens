// Each five-link set includes both kinds of example. Deal every card before
// repeating any, except when the learner explicitly asks to revisit a mistake.
function shuffle(cards, random) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeSets(cards, firstVisit = false, random = Math.random) {
  const intro = firstVisit ? cards.slice(0, 2) : [];
  const pool = cards.slice(intro.length);
  const risky = shuffle(pool.filter(card => card.risky), random);
  const expected = shuffle(pool.filter(card => !card.risky), random);
  let extraRisk = random() < 0.5;
  const sets = [];
  while (risky.length || expected.length) {
    const leading = sets.length ? [] : intro;
    const count = (extraRisk ? 3 : 2) - leading.length / 2;
    const rest = [...risky.splice(0, count), ...expected.splice(0, 5 - count - leading.length)];
    sets.push([...leading, ...shuffle(rest, random)]);
    extraRisk = !extraRisk;
  }
  return sets;
}

export function begin(cards, retry = false) {
  return {cards, retry, index: 0, answers: [], complete: false};
}

export function answer(state, choice) {
  if (state.complete || state.answers.length !== state.index ||
      !['risk', 'expected'].includes(choice)) return state;
  const correct = state.cards[state.index].risky === (choice === 'risk');
  return {...state, answers: [...state.answers, {choice, correct}]};
}

export function advance(state) {
  if (state.complete || !state.answers[state.index]) return state;
  const index = state.index + 1;
  return {...state, index, complete: index === state.cards.length};
}

export function missed(state) {
  return state.cards.filter((_, i) => state.answers[i]?.correct === false);
}

export function swipeDirection(dx, dy, width) {
  const threshold = Math.max(46, Math.min(width * 0.20, 100));
  if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.4) return null;
  return dx < 0 ? 'risk' : 'expected';
}

// Only a false sense of safety needs the detailed explanation.
export function needsExplanation(card, response) {
  return card?.risky === true && response?.choice === 'expected';
}
