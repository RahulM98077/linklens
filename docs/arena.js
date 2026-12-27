import { CARDS } from './practice-deck.js?v=6';
import { avatar } from './practice-art.js';
import { makeSets, begin, answer, advance, missed, swipeDirection, needsExplanation } from './practice.js?v=6';

const paths = {
  audio: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 4a11 11 0 0 1 0 16"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17h.01"/>',
  idea: '<path d="M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z"/>',
  left: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  shield: '<path d="m12 2 8 3v6q0 7-8 11-8-4-8-11V5Z"/><path d="m8 11 3 3 5-5"/>',
  repeat: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  info: '<circle cx="12" cy="12" r="9.4"/><path d="M12 11v6m0-10v.1"/>',
};
const icon = type => `<svg class="practice-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</svg>`;
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function listenButton() {
  return canSpeak ? `<button class="listen" id="arena-read" type="button" aria-pressed="false">${icon('audio')}Read aloud</button>` : '';
}

function bindSwipe(card, choose) {
  let start;
  function clear() {
    start = null;
    card.classList.remove('dragging');
    card.style.removeProperty('transform');
    delete card.dataset.direction;
  }
  card.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
    start = {x: e.clientX, y: e.clientY, id: e.pointerId};
    card.setPointerCapture(e.pointerId);
  };
  card.onpointermove = e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) return clear();
    if (Math.abs(dx) < 5 && !card.classList.contains('dragging')) return;
    card.classList.add('dragging');
    card.dataset.direction = swipeDirection(dx, dy, card.offsetWidth) || '';
    const x = Math.min(150, Math.max(dx, -150));
    card.style.transform = `translateX(${x}px) rotate(${x / 36}deg)`;
  };
  card.onpointerup = e => {
    if (!start || start.id !== e.pointerId) return;
    const side = swipeDirection(e.clientX - start.x, e.clientY - start.y, card.offsetWidth);
    clear();
    if (side) choose(side);
  };
  card.onpointercancel = card.onlostpointercapture = clear;
}

// Keep the entire practice URL visible, inert and unmodified by wrapping.
function displayURL(card, teach) {
  const host = new URL(card.url).hostname;
  const path = card.url.slice('https://'.length + host.length);
  const wrap = text => esc(text).replaceAll('.', '.<wbr>');
  let name = wrap(host);
  if (teach) {
    const start = host.indexOf(card.clue);
    const end = start + card.clue.length;
    name = wrap(host.slice(0, start)) + '<mark>' + esc(card.clue) + '</mark>' + wrap(host.slice(end));
  }
  return `https://<wbr><span class="link-host">${name}</span><wbr>${esc(path)}`;
}

function cardView(card, response) {
  const teach = needsExplanation(card, response);
  return `<article id="practice-card" class="${response ? 'answered' : ''}" aria-labelledby="practice-site">
    <div class="link-face">
      <div class="portrait">${avatar(card.type)}</div>
      <h2 id="practice-site">${esc(card.site)}</h2>
      <bdi id="practice-url" dir="ltr">${displayURL(card, teach)}</bdi>
      ${listenButton()}
    </div>
    ${response ? '' : `<span class="choice-stamp stamp-left" aria-hidden="true">${icon('cross')} Unsafe</span>
      <span class="choice-stamp stamp-right" aria-hidden="true">${icon('check')} Safe</span>`}
  </article>`;
}

function choices() {
  return `<div class="decisions" role="group" aria-labelledby="arena-title">
    <button type="button" data-choice="risk" aria-label="Unsafe" aria-keyshortcuts="ArrowLeft">
      <span class="decision-symbol">${icon('cross')}</span><span>Unsafe<small>${icon('left')} Swipe left</small></span>
    </button>
    <button type="button" data-choice="expected" aria-label="Safe" aria-keyshortcuts="ArrowRight">
      <span class="decision-symbol">${icon('check')}</span><span>Safe<small>Swipe right ${icon('right')}</small></span>
    </button>
  </div>
  <p class="safe-note">${icon('shield')} Fictional practice links. Nothing opens.</p>`;
}

function feedback(card, response, last) {
  const teach = needsExplanation(card, response);
  const verdict = teach ? 'Why this link is unsafe'
    : response.correct ? 'Correct! This link is ' + (card.risky ? 'unsafe.' : 'safe.')
    : 'This link was safe.';
  return `<section id="arena-feedback" data-correct="${response.correct}" aria-labelledby="verdict">
    <h2 id="verdict" tabindex="-1">${icon(teach ? 'idea' : response.correct ? 'check' : 'info')}${verdict}</h2>
    ${teach ? `<div id="unsafe-lesson">
      <p>${esc(card.why)}</p>
      <p class="known-site">${icon('shield')}<span>${esc(card.site)} uses <bdi dir="ltr">${esc(card.known)}</bdi></span></p>
    </div>` : ''}
    <button class="practice-primary" id="arena-next">${last ? 'See my results' : 'Next link'}${icon('right')}</button>
  </section>`;
}

function resultView(state) {
  const wrong = missed(state).length;
  const total = state.cards.length;
  return `<div id="arena-result">
    <div class="result-mark">${icon('shield')}</div>
    <h2 id="result-heading" tabindex="-1">${total - wrong} of ${total} correct</h2>
    <div class="practice-actions">
      ${wrong ? `<button id="arena-retry" class="practice-secondary">${icon('repeat')}Retry ${wrong} missed</button>` : ''}
      <button id="arena-restart" class="practice-primary">Try 5 more${icon('right')}</button>
    </div>
    <a class="scanner-return" href="#scanner">Back to the scanner</a>
  </div>`;
}

export function initArena() {
  const $ = selector => document.querySelector(selector);
  const root = $('#arena'), content = $('#arena-content'), help = $('#arena-help');
  const sizeButton = $('#arena-text'), speechStatus = $('#speech-status');
  // Only the first visit starts with the two introductory examples.
  let firstVisit = true;
  try { firstVisit = localStorage.getItem('linklens.linkPractice') !== 'yes'; } catch {}
  let sets = makeSets(CARDS, firstVisit);
  let state = begin(sets.shift());
  let speaking, speechTimer;

  function textSize(large) {
    root.classList.toggle('larger', large);
    sizeButton.setAttribute('aria-pressed', String(large));
    sizeButton.lastElementChild.textContent = large ? 'Standard text' : 'Larger text';
  }
  try { textSize(localStorage.getItem('linklens.largePractice') === 'true'); } catch {}
  sizeButton.onclick = () => {
    const large = !root.classList.contains('larger');
    textSize(large);
    try { localStorage.setItem('linklens.largePractice', String(large)); } catch {}
  };

  function stopSpeech() {
    const old = speaking;
    speaking = null;
    clearTimeout(speechTimer);
    if (old) window.speechSynthesis.cancel();
    content.querySelectorAll('.listen[aria-pressed="true"]').forEach(button => {
      button.innerHTML = icon('audio') + 'Read aloud';
      button.setAttribute('aria-pressed', 'false');
    });
    speechStatus.textContent = '';
  }

  function speak(card, response, button) {
    const stopping = button.getAttribute('aria-pressed') === 'true';
    stopSpeech();
    if (stopping) return;
    const text = [card.site, card.url];
    if (response) text.push($('#verdict').textContent);
    if (needsExplanation(card, response)) text.push(card.why, card.site + ' uses ' + card.known);
    if (!response) text.push('Left for unsafe. Right for safe.');
    const words = text.join('. ').replaceAll('https://', 'H T T P S, colon, slash slash, ')
      .replace(/\.(?=[a-z])/gi, ' dot ').replaceAll('/', ' slash ').replaceAll('-', ' dash ').replaceAll('0', ' zero ');
    const utterance = new SpeechSynthesisUtterance(words);
    utterance.lang = 'en-IN';
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices().filter(v => /^en\b/i.test(v.lang) && v.localService);
    const voice = voices.find(v => v.lang === 'en-IN') || voices[0];
    if (voice) utterance.voice = voice;
    function failed() {
      if (speaking !== utterance) return;
      stopSpeech();
      speechStatus.textContent = 'Read aloud is unavailable on this device. You can use Larger text instead.';
      button.parentElement.after(speechStatus);
      speechStatus.scrollIntoView({block:'nearest', behavior:'instant'});
    }
    speaking = utterance;
    button.innerHTML = icon('stop') + 'Stop';
    button.setAttribute('aria-pressed', 'true');
    utterance.onstart = () => { if (speaking === utterance) clearTimeout(speechTimer); };
    utterance.onend = () => { if (speaking === utterance) stopSpeech(); };
    utterance.onerror = failed;
    speechTimer = setTimeout(failed, 5000);
    try { window.speechSynthesis.speak(utterance); } catch { failed(); }
  }

  function choose(choice) {
    if (root.hidden || help.open) return;
    const next = answer(state, choice);
    if (next === state) return;
    state = next;
    if (firstVisit) {
      try { localStorage.setItem('linklens.linkPractice', 'yes'); } catch {}
      firstVisit = false;
    }
    render(true);
    // Avoid a double tap on a choice also activating the newly placed Next button.
    const nextButton = $('#arena-next');
    const readyAt = performance.now() + 380;
    nextButton.addEventListener('click', e => {
      if (performance.now() < readyAt && e.detail > 1) e.stopImmediatePropagation();
    }, {capture:true});
  }

  function render(focus = false) {
    stopSpeech();
    root.append(speechStatus);
    const {index, cards, complete, answers} = state;
    const response = answers[index];
    $('#arena-title').textContent = complete ? 'Practice complete' : 'Is this link safe?';
    $('#arena-instructions').textContent = 'Check whether the web address matches the name.';
    $('#arena-instructions').hidden = complete || !!response;
    if (complete) {
      content.innerHTML = resultView(state);
      $('#arena-restart').onclick = () => {
        if (!sets.length) sets = makeSets(CARDS);
        state = begin(sets.shift());
        render(true);
      };
      if ($('#arena-retry')) $('#arena-retry').onclick = () => {
        state = begin(missed(state), true);
        render(true);
      };
    } else {
      const card = cards[index];
      const label = `Link ${index + 1} of ${cards.length}`;
      content.innerHTML = `<div class="round-line">
        <strong tabindex="-1" id="practice-progress">${label}</strong>
        <div class="segments" aria-hidden="true">${cards.map((_, i) => `<i class="${i <= index ? 'filled' : ''}"></i>`).join('')}</div>
        <button id="arena-how">${icon('help')}How to play</button>
      </div>
      <div class="stack ${response ? 'flat' : ''}">${cardView(card, response)}</div>
      ${response ? feedback(card, response, index === cards.length - 1) : choices()}`;
      $('#arena-how').onclick = () => { stopSpeech(); help.showModal(); };
      content.querySelectorAll('.listen').forEach(button => {
        button.onclick = () => speak(card, response, button);
      });
      if (response) {
        $('#arena-next').onclick = () => { state = advance(state); render(true); };
      } else {
        bindSwipe($('#practice-card'), choose);
        content.querySelectorAll('[data-choice]').forEach(button => {
          button.onclick = () => choose(button.dataset.choice);
        });
      }
    }
    content.removeAttribute('aria-busy');
    if (!focus) return;
    const target = $(complete ? '#result-heading' : response ? '#verdict' : '#practice-progress');
    target.focus({preventScroll:true});
    if (response) {
      const rect = $('#arena-feedback').getBoundingClientRect();
      if (rect.bottom > innerHeight - 12 || rect.top < 0) {
        $('#arena-feedback').scrollIntoView({block: rect.height > innerHeight - 30 ? 'start' : 'nearest', behavior:'instant'});
      }
    } else window.scrollTo({top:0, behavior:'instant'});
  }
  document.addEventListener('keydown', e => {
    if (root.hidden || help.open || e.repeat || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey ||
        e.defaultPrevented || !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
        !(root.contains(e.target) || e.target === document.body || e.target.matches('a[href="#arena"]'))) return;
    if (!state.complete && !state.answers[state.index]) {
      e.preventDefault();
      choose(e.key === 'ArrowLeft' ? 'risk' : 'expected');
    }
  });
  window.addEventListener('hashchange', () => {
    if (root.hidden) { stopSpeech(); help.close(); }
  });
  window.addEventListener('pagehide', stopSpeech);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeech(); });
  render();
}
