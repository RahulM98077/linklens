// Educational URL-clue quiz. Scores come from these authored answers, never the ML model.
export const ROUNDS = Object.freeze([
  {topic:'READ THE HOSTNAME',url:'https://bank.test.security-check.test/login',question:'Which domain controls this fictional destination?',options:['bank.test','security-check.test'],answer:1,explanation:'Read the hostname from the right. Here, security-check.test is the destination domain. “bank.test” is only part of its subdomain. A familiar name at the start does not establish ownership.'},
  {topic:'UNDERSTAND HTTPS',url:'https://secure-account.test/verify',question:'What does HTTPS tell you about this link?',options:['The connection uses encryption; the site could still be untrustworthy.','The website has been verified as safe.'],answer:0,explanation:'HTTPS protects data in transit. It does not prove who operates the site or whether its content is trustworthy. Phishing sites can use HTTPS too.'},
  {topic:'SPOT QUERY PARAMETERS',url:'https://shop.test/search?q=shoes&sort=price',question:'How many query parameters appear after the question mark?',options:['One parameter','Two parameters'],answer:1,explanation:'There are two: q=shoes and sort=price, separated by an ampersand. LinkLens counts query parameters as a feature. Parameters are common on legitimate sites and are not proof of phishing.'},
  {topic:'RECOGNISE ENCODING',url:'https://library.test/files/chapter%20one.pdf',question:'What does %20 represent in this path?',options:['An encoded space','A verified sign of malicious code'],answer:0,explanation:'%20 is percent-encoding for a space. Encoding lets URLs represent certain characters. LinkLens counts percent signs, but encoding alone does not prove harmful intent.'},
  {topic:'INTERPRET THE MODEL',url:'https://portal.test/signin',question:'Suppose the scanner gives a low model score. What can you conclude?',options:['It is safe to enter a password.','The URL text looks lower-risk to this model; the website is still unverified.'],answer:1,explanation:'The model only reads the URL string. It cannot inspect the login page, detect a compromised site or verify reputation. A low score is not a safety guarantee.'}
]);
export function createQuiz(){return {round:0,answers:[],xp:0,complete:false};}
export function answerQuiz(state,choice){
  if(state.complete||state.answers.length>state.round||!Number.isInteger(choice)||choice<0||choice>=ROUNDS[state.round].options.length)return state;
  const correct=choice===ROUNDS[state.round].answer;
  return {...state,answers:[...state.answers,{choice,correct}],xp:state.xp+(correct?20:0)};
}
export function advanceQuiz(state){
  if(state.complete||state.answers.length<=state.round)return state;
  return state.round===ROUNDS.length-1?{...state,complete:true}:{...state,round:state.round+1};
}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function initArena(){
  let state=createQuiz();
  const content=document.querySelector('#arena-content'),roundLabel=document.querySelector('#arena-round'),xp=document.querySelector('#arena-xp'),progress=document.querySelector('.arena-progress'),fill=document.querySelector('#arena-progress-fill');
  function render(focus=false){
    xp.textContent=state.xp;roundLabel.textContent=state.complete?'TRAINING COMPLETE':`ROUND ${state.round+1} / ${ROUNDS.length}`;
    progress.setAttribute('aria-valuenow',state.answers.length);fill.style.width=`${state.answers.length/ROUNDS.length*100}%`;
    if(state.complete){content.innerHTML=`<div class="arena-finish"><div class="arena-emblem" aria-hidden="true">✦</div><p class="round-topic">MISSION COMPLETE</p><h2 id="arena-question-title" tabindex="-1">You looked closer.</h2><div class="final-score">${state.xp}<small> / 100 XP</small></div><p>${state.answers.filter(a=>a.correct).length} of ${ROUNDS.length} URL-clue questions answered correctly.</p><button class="primary" id="arena-restart">Play again</button><p class="footnote">Quiz results reflect these five practice questions only. They do not measure the safety of a website or validate the ML model.</p></div>`;document.querySelector('#arena-restart').onclick=()=>{state=createQuiz();render(true);};}
    else{
      const r=ROUNDS[state.round],response=state.answers[state.round];
      content.innerHTML=`<div class="arena-question"><p class="round-topic">${esc(r.topic)}</p><code class="arena-url">${esc(r.url)}</code><h2 id="arena-question-title" tabindex="-1">${esc(r.question)}</h2><div class="arena-options" role="group" aria-labelledby="arena-question-title">${r.options.map((option,i)=>`<button type="button" class="arena-option ${response?(i===r.answer?'correct':i===response.choice?'incorrect':''):''}" data-answer="${i}" ${response?'disabled':''}><span class="option-key" aria-hidden="true">${response&&i===r.answer?'✓':response&&i===response.choice?'×':String.fromCharCode(65+i)}</span><span>${esc(option)}${response&&i===r.answer?' <span class="sr-only">(Correct answer)</span>':''}</span></button>`).join('')}</div>${response?`<div class="arena-feedback ${response.correct?'':'incorrect'}" role="status"><strong>${response.correct?'Correct. +20 XP':'Good clue to remember.'}</strong><p>${esc(r.explanation)}</p></div><button class="primary arena-next" id="arena-next">${state.round===ROUNDS.length-1?'See your score':'Next round'}</button>`:''}</div>`;
      content.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{state=answerQuiz(state,Number(button.dataset.answer));render();document.querySelector('#arena-next').focus();});
      const next=document.querySelector('#arena-next');if(next)next.onclick=()=>{state=advanceQuiz(state);render(true);};
    }
    if(focus)document.querySelector('#arena-question-title').focus({preventScroll:true});
  }
  render();
}
