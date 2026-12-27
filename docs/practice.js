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
  // Deal each service once before showing its counterpart. This keeps both
  // versions of the same website out of a single five-link round.
  const pairs = new Map();
  for (const card of cards) {
    if (!pairs.has(card.site)) pairs.set(card.site, {});
    pairs.get(card.site)[card.risky ? 'unsafe' : 'safe'] = card;
  }
  const sites = [...pairs.values()];
  const first = firstVisit ? sites.splice(0, 3) : [];
  const order = [...first, ...shuffle(sites, random)];
  const sets = [], later = [];
  for (let i = 0; i < order.length; i += 5) {
    const group = order.slice(i, i + 5);
    const round = [], reverse = [];
    const intro = firstVisit && i === 0;
    const risks = intro ? [true, false, true, false, random() < 0.5]
      : shuffle([true, true, false, false, random() < 0.5], random);
    group.forEach(({safe, unsafe}, j) => {
      round.push(risks[j] ? unsafe : safe);
      reverse.push(risks[j] ? safe : unsafe);
    });
    sets.push(round);
    later.push(shuffle(reverse, random));
  }
  sets.push(...later);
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
