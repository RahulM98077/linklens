import { CLUES, splitClue } from './lesson-clues.js';
import { CHECKS } from './lesson-questions.js';
import { CARDS } from './practice-deck.js';
import { avatar } from './practice-art.js';
import { makeSets, begin, answer, advance, missed, swipeDirection } from './practice.js';

const paths = {
  audio: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 4a11 11 0 0 1 0 16"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2M12 17h.01"/>',
  idea: '<path d="M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z"/>',
  left: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  link: '<path d="m9 15 6-6M7 12l-2 2a4.24 4.24 0 0 0 6 6l3-3M10 7l3-3a4.24 4.24 0 0 1 6 6l-2 2"/>',
  shield: '<path d="m12 2 8 3v6q0 7-8 11-8-4-8-11V5Z"/><path d="m8 11 3 3 5-5"/>',
  repeat: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  info: '<circle cx="12" cy="12" r="9.4"/><path d="M12 11v6m0-10v.1"/>',
};
const icon = type => `<svg class="practice-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</svg>`;
const hints = {
  parcel: 'Were you waiting for a delivery? Check what the sender wants you to do.',
  bank: 'Is anyone asking for private information or trying to rush you? Check any address against your bank papers.',
  family: 'A familiar name can be copied. Did you agree on this with them? What are they asking for?',
  library: 'Check the address against your library card. Did you expect this reminder?',
  clinic: 'Compare the spelling of the web address with the one on your clinic paperwork.',
  travel: 'Does this match your travel plans? Check for requests for money or a PIN.',
  shop: 'Think about your recent orders. Did you ask for what is being offered?',
  pension: 'Check the address against your paperwork. Is someone asking for money or a code?',
  utility: 'Compare this with your bill. Is anyone pushing you to pay or install something?',
  community: 'Have you heard about this event or collection from someone you know?',
};
const labels = {risk:'Looks risky', expected:'Looks genuine'};
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function listenButton(id = 'arena-read', label = 'Read aloud') {
  return canSpeak ? `<button class="listen" id="${id}" data-label="${label}" type="button" aria-pressed="false">${icon('audio')}${label}</button>` : '';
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

function cardView(card, answered) {
  return `<article id="practice-card" class="${answered ? 'answered' : ''}" aria-labelledby="practice-sender">
    <div class="sender-row">
      <div class="portrait">${avatar(card.type)}</div>
      <div class="sender"><h2 id="practice-sender">${esc(card.sender)}</h2><span>Text message</span></div>
      ${answered ? '' : listenButton()}
    </div>
    <div class="message-scene">
      <div class="chat-bubble">
        <p>${esc(card.message)}</p>
        <div class="practice-address">${icon('link')}<bdi id="practice-url" dir="ltr">${esc(card.url)}</bdi></div>
      </div>
    </div>
    <div class="situation">${icon('info')}<p><strong>Your situation</strong> <span>${esc(card.context)}</span></p></div>
    <span class="choice-stamp stamp-left" aria-hidden="true">${icon('cross')} Looks risky</span>
    <span class="choice-stamp stamp-right" aria-hidden="true">${icon('check')} Looks genuine</span>
  </article>`;
}

function choices(card) {
  return `<div class="decisions" role="group" aria-labelledby="arena-title">
    <button type="button" data-choice="risk" aria-keyshortcuts="ArrowLeft">
      <span class="decision-symbol">${icon('cross')}</span><span>Looks risky<small>${icon('left')} Swipe left</small></span>
    </button>
    <button type="button" data-choice="expected" aria-keyshortcuts="ArrowRight">
      <span class="decision-symbol">${icon('check')}</span><span>Looks genuine<small>Swipe right ${icon('right')}</small></span>
    </button>
  </div>
  <div class="hint-line"><button type="button" id="arena-hint" aria-controls="hint-text" aria-expanded="false">${icon('idea')}<span>Show a hint</span></button></div>
  <p id="hint-text" role="status" hidden>${esc(hints[card.type])}</p>
  <p class="safe-note">${icon('shield')} Practice links are fictional and never open.</p>`;
}

function markedField(card, field) {
  const [before, clue, after] = splitClue(card, field);
  const html = clue ? `${esc(before)}<mark>${esc(clue)}</mark>${esc(after)}` : esc(before);
  // Break long sample addresses at the path instead of splitting a word.
  return field === 'url' ? html.replace(/\/(?!mark>)/, '/<wbr>') : html;
}

function lessonView(card, choice) {
  const check = CHECKS[card.id];
  const options = Math.random() < 0.5 ? ['right', 'wrong'] : ['wrong', 'right'];
  return `<div class="lesson-top">
      <div>
        <h2 id="verdict" tabindex="-1">${icon('idea')}${card.risky ? 'This looks risky.' : 'This looks genuine.'}</h2>
        <p class="chose">You chose “${labels[choice]}”.</p>
      </div>
      ${listenButton()}
    </div>
    <h3 class="lesson-method">${esc(CLUES[card.id].method)}</h3>
    <article class="answered evidence" id="practice-card" aria-labelledby="practice-sender">
      <div class="evidence-sender">
        <span class="portrait">${avatar(card.type)}</span>
        <strong id="practice-sender">${markedField(card, 'sender')}</strong>
      </div>
      <p>${markedField(card, 'message')}</p>
      <div class="practice-address">${icon('link')}<bdi id="practice-url" dir="ltr">${markedField(card, 'url')}</bdi></div>
      <p class="lesson-context"><strong>Your situation</strong> ${markedField(card, 'context')}</p>
    </article>
    <p class="lesson-why">${esc(card.why)}</p>
    <p class="lesson-action">${icon('shield')}<span>${esc(card.action)}</span></p>
    <section id="lesson-check" aria-labelledby="lesson-question">
      <div class="lesson-caption"><span>Try another example <small>Optional</small></span>
        ${listenButton('lesson-read', 'Read question')}
      </div>
      <h3 id="lesson-question">${esc(check.question)}</h3>
      <div class="lesson-options" role="group" aria-labelledby="lesson-question">
        ${options.map((key, idx) => `<button type="button" data-lesson-choice="${key}">
          <span class="lesson-letter" aria-hidden="true">${idx === 0 ? 'A' : 'B'}</span>
          <span>${esc(check[key])}</span>
        </button>`).join('')}
      </div>
      <div id="lesson-result" tabindex="-1" role="status" aria-live="polite" aria-atomic="true" hidden></div>
    </section>`;
}

// Practice on a second example never changes the learner's original answer.
function bindLesson(card, stopSpeech) {
  const check = CHECKS[card.id];
  const controls = document.querySelectorAll('[data-lesson-choice]');
  const result = document.querySelector('#lesson-result');
  controls.forEach(button => {
    button.onclick = () => {
      if (result.dataset.correct === 'true') return;
      stopSpeech();
      const correct = button.dataset.lessonChoice === 'right';
      result.dataset.correct = String(correct);
      result.hidden = false;
      result.innerHTML = `<strong>${correct ? 'You spotted the clue.' : 'Try the other answer.'}</strong> ${esc(check.tip)}`;
      const listen = document.querySelector('#lesson-read');
      if (listen) {
        listen.dataset.label = 'Read tip';
        listen.innerHTML = icon('audio') + 'Read tip';
      }
      button.dataset.picked = String(correct);
      button.querySelector('.lesson-letter').innerHTML = icon(correct ? 'check' : 'cross');
      for (const control of controls) control.disabled = correct || control === button;
      if (correct) result.focus({preventScroll:true});
      else document.querySelector('[data-lesson-choice="right"]').focus({preventScroll:true});
      const panel = document.querySelector('#lesson-check');
      if (panel.getBoundingClientRect().height < innerHeight - 36) {
        panel.scrollIntoView({block:'nearest', behavior:'instant'});
      } else result.scrollIntoView({block:'nearest', behavior:'instant'});
    };
  });
}

function feedback(card, response, last) {
  const title = card.risky ? 'This looks risky.' : 'This looks genuine.';
  const correctView = `<h2 id="verdict" tabindex="-1">${icon('check')}That’s right. ${title}</h2>
    <p><strong>${esc(card.clue)}.</strong> ${esc(card.why)}</p>
    <p class="next-step"><strong>What to do</strong> <span>${esc(card.action)}</span></p>`;
  return `<section id="arena-feedback" data-correct="${response.correct}" aria-labelledby="verdict">
    ${response.correct ? correctView : lessonView(card, response.choice)}
    <div class="feedback-controls">
      ${response.correct ? listenButton() : ''}
      <button class="practice-primary" id="arena-next">${last ? 'See my results' : 'Next message'}${icon('right')}</button>
    </div>
  </section>`;
}

function resultView(state) {
  const wrong = missed(state).length;
  const total = state.cards.length;
  return `<div id="arena-result">
    <div class="result-mark">${icon('shield')}</div>
    <h2 id="result-heading" tabindex="-1">You recognised ${total - wrong} of ${total} ${total === 1 ? 'message' : 'messages'}.</h2>
    <p>Before following a link, pause. If you’re unsure, check with the person or organisation another way.</p>
    <div class="practice-actions">
      ${wrong ? `<button id="arena-retry" class="practice-secondary">${icon('repeat')}Retry ${wrong} missed</button>` : ''}
      <button id="arena-restart" class="practice-primary">Try 5 more${icon('right')}</button>
    </div>
    <h3>What to remember</h3>
    ${state.cards.map((card, i) => `<details class="review">
      <summary><span class="portrait">${avatar(card.type)}</span><span>${esc(card.sender)}<small>${card.risky ? 'Looks risky' : 'Looks genuine'} · ${state.answers[i].correct ? 'Correct' : 'Review'}</small></span></summary>
      <p><strong>${esc(CLUES[card.id].method)}</strong></p>
      <p>${markedField(card, 'context')}</p><p class="quoted">${markedField(card, 'message')} <bdi>${markedField(card, 'url')}</bdi></p>
      <p><strong>You chose “${labels[state.answers[i].choice]}”.</strong> ${esc(card.why)}</p><p>${esc(card.action)}</p>
    </details>`).join('')}
    <a class="scanner-return" href="#scanner">Back to the scanner</a>
  </div>`;
}

export function initArena() {
  const $ = selector => document.querySelector(selector);
  const root = $('#arena'), content = $('#arena-content'), help = $('#arena-help');
  const sizeButton = $('#arena-text'), speechStatus = $('#speech-status');
  // Only the first visit starts with the two introductory examples.
  let firstVisit = true;
  try { firstVisit = localStorage.getItem('linklens.practised') !== 'yes'; } catch {}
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
      button.innerHTML = icon('audio') + button.dataset.label;
      button.setAttribute('aria-pressed', 'false');
    });
    speechStatus.textContent = '';
  }

  function speak(card, response, button) {
    const stopping = button.getAttribute('aria-pressed') === 'true';
    stopSpeech();
    if (stopping) return;
    const text = response ? [] : [card.sender, card.message, 'Link', card.url, 'Your situation', card.context];
    if (button.id === 'lesson-read') {
      const check = CHECKS[card.id];
      const result = $('#lesson-result');
      if (!result.hidden) text.push(result.textContent);
      else {
        text.push(check.question);
        content.querySelectorAll('[data-lesson-choice]').forEach((option, i) => {
          text.push(i === 0 ? 'Option A' : 'Option B', check[option.dataset.lessonChoice]);
        });
      }
    } else if (response && !response.correct) {
      text.push($('#verdict').textContent, CLUES[card.id].method, 'From', card.sender, card.message,
        'Link', card.url, 'Your situation', card.context, card.why, 'What to do', card.action);
    } else if (response) text.push($('#arena-feedback h2').textContent, card.clue, card.why, 'What to do', card.action);
    else {
      if (!$('#hint-text').hidden) text.push(hints[card.type]);
      text.push('Left for looks risky. Right for looks genuine.');
    }
    const words = text.join('. ').replace(/₹(\d+)/g, '$1 rupees').replace(/\.(?=[a-z])/gi, ' dot ').replaceAll('/', ' slash ');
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
      try { localStorage.setItem('linklens.practised', 'yes'); } catch {}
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
    const teaching = response && !response.correct;
    $('#arena-title').textContent = complete ? 'Practice complete'
      : teaching ? 'How to spot the clues' : 'Would you trust this link?';
    $('#arena-instructions').textContent = state.retry ? 'Take another look at the messages you missed.' : 'Swipe the message or tap a button to decide.';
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
      const label = `Message ${index + 1} of ${cards.length}`;
      content.innerHTML = `<div class="round-line">
        <strong tabindex="-1" id="practice-progress">${label}</strong>
        <div class="segments" aria-hidden="true">${cards.map((_, i) => `<i class="${i <= index ? 'filled' : ''}"></i>`).join('')}</div>
        <button id="arena-how">${icon('help')}How to play</button>
      </div>
      ${teaching ? '' : `<div class="stack ${response ? 'flat' : ''}">${cardView(card, response)}</div>`}
      ${response ? feedback(card, response, index === cards.length - 1) : choices(card)}`;
      $('#arena-how').onclick = () => { stopSpeech(); help.showModal(); };
      content.querySelectorAll('.listen').forEach(button => {
        button.onclick = () => speak(card, response, button);
      });
      if (teaching) bindLesson(card, stopSpeech);
      if (response) {
        $('#arena-next').onclick = () => { state = advance(state); render(true); };
      } else {
        bindSwipe($('#practice-card'), choose);
        content.querySelectorAll('[data-choice]').forEach(button => {
          button.onclick = () => choose(button.dataset.choice);
        });
        $('#arena-hint').onclick = e => {
          const tip = $('#hint-text'), button = e.currentTarget;
          tip.hidden = !tip.hidden;
          button.setAttribute('aria-expanded', String(!tip.hidden));
          button.querySelector('span').textContent = tip.hidden ? 'Show a hint' : 'Hide hint';
          if (!tip.hidden) tip.scrollIntoView({block:'nearest', behavior:'instant'});
        };
      }
    }
    content.removeAttribute('aria-busy');
    if (!focus) return;
    const target = $(complete ? '#result-heading' : response ? '#verdict' : '#practice-progress');
    target.focus({preventScroll:true});
    if (teaching) {
      const lesson = $('#arena-feedback');
      if (lesson.getBoundingClientRect().bottom > innerHeight - 10 || lesson.getBoundingClientRect().top < 0) {
        lesson.scrollIntoView({block:'start', behavior:'instant'});
      } else window.scrollTo({top:0, behavior:'instant'});
    } else if (response) {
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
