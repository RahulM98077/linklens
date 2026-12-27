import {loadModel, analyzeUrl} from './engine.js';
import {examples, examplePicker} from './examples.js?v=7';
import {avatar} from './practice-art.js?v=7';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = value => `${(Number(value) * 100).toFixed(2)}%`;
const number = value => Number(value).toLocaleString('en-IN');
const STORE = 'linklens.history.v1';
let model, metrics, mode = 'single', currentResult, batchResults = [], toastTimer;
let history = [];
let sessionScans = 0;
function recordSession(count){sessionScans+=count;$('#session-scans').textContent=sessionScans;}
try {const h = JSON.parse(localStorage.getItem(STORE) || '[]'); if(Array.isArray(h)) history=h.filter(x=>typeof x.normalizedUrl==='string'&&Number.isFinite(x.probability)&&typeof x.id==='string'&&typeof x.time==='string').slice(0,100);} catch {}

function notify(message) {const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3200);}
function riskClass(result) {return result.riskLabel==='High risk'?'high':result.riskLabel==='Needs caution'?'caution':'';}
function badge(result) {return `<span class="pill ${riskClass(result)}">${esc(result.riskLabel)}</span>`;}
function download(name, content, type='application/json') {const blob=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function csvCell(v) {let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
function exportCSV(rows, name) {const fields=['time','url','risk_label','phishing_model_score','model','error'];const out=rows.map(r=>[r.time||'',r.normalizedUrl||r.input,r.riskLabel||'',Number.isFinite(r.probability)?r.probability.toFixed(6):'',r.modelName||'',r.error||'']);download(name,[fields,...out].map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');}
function persist() {try {localStorage.setItem(STORE,JSON.stringify(history));} catch {notify('Browser storage is unavailable; history is kept only for this session.');}renderHistory();}
function remember(results) {if(!$('#remember-scans').checked)return;const additions=results.filter(r=>!r.error).map(r=>({normalizedUrl:r.normalizedUrl,hostname:r.hostname,probability:r.probability,riskLabel:r.riskLabel,modelName:r.modelName,modelId:r.modelId,time:new Date().toISOString(),id:crypto.randomUUID()}));history=[...additions.reverse(),...history].slice(0,100);persist();}

$('.teaser-art').innerHTML = ['bank', 'parcel', 'train'].map(avatar).join('');
for (const art of $$('[data-art]')) art.innerHTML = avatar(art.dataset.art);

const sizeButton = $('#arena-text');
function textSize(large) {
  $('#main').classList.toggle('larger', large);
  $('#arena').classList.toggle('larger', large);
  sizeButton.setAttribute('aria-pressed', String(large));
  sizeButton.lastElementChild.textContent = large ? 'Standard text' : 'Larger text';
}
try { textSize(localStorage.getItem('linklens.largePractice') === 'true'); } catch {}
sizeButton.onclick = () => {
  const large = !$('#main').classList.contains('larger');
  textSize(large);
  try { localStorage.setItem('linklens.largePractice', String(large)); } catch {}
};

// Load practice independently so the scanner never depends on the practice deck.
let practice;
const menu = $('#arena-more');
function setPracticeMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#site-nav').classList.toggle('show-all', open);
}
menu.onclick = () => setPracticeMenu(menu.getAttribute('aria-expanded') !== 'true');
menu.closest('nav').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setPracticeMenu(false);
    menu.focus();
  }
});
function showPractice(active) {
  document.body.classList.toggle('practising', active);
  setPracticeMenu(false);
  window.scrollTo({top: 0, behavior: 'instant'});
  if (!active) return;
  practice ??= import('./arena.js?v=7').then(module => module.initArena()).catch(() => {
    practice = null;
    const content = $('#arena-content');
    content.textContent = 'Practice could not load. Refresh the page to try again.';
    content.removeAttribute('aria-busy');
  });
}
function route() {const id=['scanner','arena','history','research','about'].includes(location.hash.slice(1))?location.hash.slice(1):'scanner';$$('.page').forEach(p=>{p.hidden=p.id!==id;p.classList.toggle('active',p.id===id);});$$('.nav-item').forEach(a=>{const active=a.hash===`#${id}`;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});showPractice(id === 'arena');document.title=`LinkLens | ${ {scanner:'Scanner',arena:'Training arena',history:'Scan log',research:'Research lab',about:'Project guide'}[id]}`;}
addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  route();
});
$('.skip').onclick = event => {
  event.preventDefault();
  $('#main').focus();
};
route();

const singleInput = $('#url-input');
// Allow a long address to wrap on a phone while keeping Enter to scan.
singleInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    $('#scan-form').requestSubmit();
  }
});
function fitLink() {
  if (CSS.supports('field-sizing', 'content') || !singleInput.clientWidth) return;
  singleInput.style.height = 'auto';
  singleInput.style.height = (singleInput.scrollHeight + 4) + 'px';
}
singleInput.addEventListener('input', fitLink);
if (!CSS.supports('field-sizing', 'content') && 'ResizeObserver' in window) {
  new ResizeObserver(fitLink).observe($('#single-panel'));
}

function clearResults() {$('#result').hidden=true;$('#batch-result').hidden=true;currentResult=undefined;}
function setMode(value) {clearResults();mode=value;['single','batch'].forEach(m=>{const active=m===mode;$(`#${m}-tab`).classList.toggle('active',active);$(`#${m}-tab`).setAttribute('aria-selected',String(active));$(`#${m}-tab`).tabIndex=active?0:-1;$(`#${m}-panel`).hidden=!active;});$('#scan-button span').textContent=mode==='single'?'Scan link':'Scan links';$('#scan-error').textContent='';}
$('#url-input').addEventListener('input',clearResults);$('#batch-input').addEventListener('input',clearResults);
$('#single-tab').onclick=()=>setMode('single');$('#batch-tab').onclick=()=>setMode('batch');
$$('.tab').forEach(t=>t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setMode(e.key==='Home'?'single':e.key==='End'?'batch':mode==='single'?'batch':'single');$(`#${mode}-tab`).focus();}}));
for (const button of $$('[data-sample]')) {
  const pick = examplePicker(examples[button.dataset.sample]);
  button.onclick = () => {
    const input = $('#url-input');
    clearResults();
    input.value = pick(input.value.trim());
    fitLink();
    input.scrollTop = 0;
    $('#scan-error').textContent = '';
    $('#sample-status').textContent = 'Loaded ' + input.value;
  };
}
$('#batch-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>100*1024){$('#scan-error').textContent='Choose a text file smaller than 100 KB.';return;}try{const text=await f.text();clearResults();batchResults=[];$('#batch-input').value=text;$('#scan-error').textContent='';}catch{$('#scan-error').textContent='This file could not be read. Choose a plain-text file and try again.';}};

function showResult(panel) {
  requestAnimationFrame(() => {
    if (panel.hidden || $('#scanner').hidden) return;
    panel.tabIndex = -1;
    panel.focus({preventScroll:true});
    const top = panel.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.4) panel.scrollIntoView({block:'start', behavior:'instant'});
  });
}

$('#scan-form').addEventListener('submit', e => {
  e.preventDefault();
  clearResults();
  $('#scan-error').textContent = '';
  if (!model) {
    $('#scan-error').textContent = 'The trained model is not ready. Reload the page to try again.';
    return;
  }
  try {
    if (mode === 'single') {
      currentResult = analyzeUrl(singleInput.value, model);
      renderResult(currentResult);
      remember([currentResult]);
      recordSession(1);
      showResult($('#result'));
    } else {
      const lines = $('#batch-input').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) throw new Error('Enter at least one URL.');
      if (lines.length > 50) throw new Error('Use no more than 50 URLs per batch.');
      batchResults = lines.map(input => {
        try { return {...analyzeUrl(input, model), input}; }
        catch (error) { return {input, error:error.message}; }
      });
      renderBatch();
      remember(batchResults);
      recordSession(batchResults.filter(r => !r.error).length);
      showResult($('#batch-result'));
    }
  } catch (error) { $('#scan-error').textContent = error.message; }
});

function renderResult(r){const el=$('#result');el.hidden=false;const color=r.riskLabel==='High risk'?'#b2392b':r.riskLabel==='Needs caution'?'#b16b0d':'#0a826a';const active=r.features.filter(f=>Math.abs(f.contribution)>1e-9);const top=[...active].sort((a,b)=>Math.abs(b.contribution)-Math.abs(a.contribution)).slice(0,5);const max=Math.max(...top.map(f=>Math.abs(f.contribution)),1);const shownScore=(r.probability*100).toFixed(1);const signals=[...(r.observations||[]),...(r.warnings||[])];el.innerHTML=`<div class="section-header"><h2>Your analysis</h2><div class="toolbar"><span class="results-meta">${r.elapsedMs.toFixed(2)} ms in this browser</span><button id="download-analysis" class="secondary">Export analysis</button></div></div><div class="result-card"><div class="result-top"><div class="score-ring" style="--score-color:${color};--score-angle:${r.probability*360}deg"><div><strong>${shownScore}</strong><span>risk score / 100</span></div></div><div class="result-domain">${badge(r)}<h2>${esc(r.hostname)}</h2><p class="url-text">${esc(r.normalizedUrl)}</p></div></div><div class="result-body"><div><h3>What to notice</h3><ul class="signal-list">${signals.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div><div><h3>What influenced the model</h3>${top.map(f=>`<div class="contribution"><header><span>${esc(f.label)}</span><span>${f.contribution>=0?'+':''}${f.contribution.toFixed(2)}</span></header><div class="bar-track"><div class="bar-fill ${f.contribution>0?'up':''}" style="width:${Math.abs(f.contribution)/max*100}%"></div></div></div>`).join('')}<p class="footnote">Positive values raise the score. Negative values lower it. These numbers show changes in log-odds.</p><p class="footnote">${esc(r.modelName)}. The score is an estimate. It does not tell you the actual probability of a scam.</p></div></div><details class="result-details"><summary>View all extracted features and calculation</summary><p class="footnote">Intercept ${r.intercept.toFixed(4)} + feature contributions = ${r.logOdds.toFixed(4)} log-odds. The sigmoid function converts this to the displayed score. Features with zero weight are excluded from the reduced model.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table"><thead><tr><th>Feature</th><th>Observed value</th><th>Model contribution</th></tr></thead><tbody>${r.features.map(f=>`<tr><td>${esc(f.label)}</td><td>${Number.isInteger(f.value)?f.value:f.value.toFixed(4)}</td><td>${f.contribution>=0?'+':''}${f.contribution.toFixed(4)}</td></tr>`).join('')}</tbody></table></div></details></div>`;$('#download-analysis').onclick=()=>download('linklens-analysis.json',JSON.stringify({createdAt:new Date().toISOString(),...r,interpretation:'Uncalibrated URL-only research score; not a safety guarantee.'},null,2));}

function renderBatch(){const el=$('#batch-result');el.hidden=false;const valid=batchResults.filter(x=>!x.error);el.innerHTML=`<div class="result-card"><div class="batch-intro"><div><h2>Batch results</h2><span class="results-meta">${valid.length} analysed · ${batchResults.length-valid.length} invalid</span></div><button class="secondary" id="export-batch">Export CSV</button></div><div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table scan-table"><thead><tr><th>URL</th><th>Result</th><th>Score</th><th>Details</th></tr></thead><tbody>${batchResults.map((r,i)=>`<tr><td class="url-cell">${esc(r.normalizedUrl||r.input)}</td><td>${r.error?`<span class="status-error">${esc(r.error)}</span>`:badge(r)}</td><td>${r.error?'—':(r.probability*100).toFixed(1)+'/100'}</td><td>${r.error?'':`<button class="text-button" data-batch-index="${i}">Inspect</button>`}</td></tr>`).join('')}</tbody></table></div></div>`;$('#export-batch').onclick=()=>exportCSV(batchResults,'linklens-batch.csv');$$('[data-batch-index]').forEach(b=>b.onclick=()=>{currentResult=batchResults[Number(b.dataset.batchIndex)];renderResult(currentResult);showResult($('#result'));});}

function renderHistory(){$('#history-count').textContent=history.length;$('#export-history').disabled=!history.length;$('#clear-history').disabled=!history.length;const el=$('#history-content');if(!history.length){el.innerHTML='<div class="empty"><h2>No saved scans yet</h2><p>Choose “Save in this browser” when you scan a link.</p><a class="secondary" href="#scanner">Check your first link</a></div>';return;}el.innerHTML=`<div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table scan-table"><thead><tr><th>URL</th><th>Result</th><th>Score</th><th>Checked</th><th></th></tr></thead><tbody>${history.map(r=>`<tr><td class="url-cell">${esc(r.normalizedUrl)}</td><td>${badge(r)}</td><td>${(r.probability*100).toFixed(1)}/100</td><td>${esc(new Date(r.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))}</td><td><button class="text-button" data-history-id="${esc(r.id)}">Recheck</button></td></tr>`).join('')}</tbody></table></div>`;$$('[data-history-id]').forEach(b=>b.onclick=()=>{const r=history.find(x=>x.id===b.dataset.historyId);if(!r)return;location.hash='scanner';setMode('single');$('#url-input').value=r.normalizedUrl;fitLink();$('#scan-form').requestSubmit();});}
$('#export-history').onclick=()=>exportCSV(history,'linklens-history.csv');$('#clear-history').onclick=()=>{if(confirm('Delete all saved scans from this browser?')){history=[];persist();notify('Scan history cleared.');}};renderHistory();

function renderResearch(m){const chosen=m.models.find(x=>x.name===m.deployed_model)||m.models.at(-1);const result=chosen.test;const cm=result.confusion_matrix;$('#research-content').innerHTML=`<div class="metric-grid"><div class="metric-card"><span>Deployed model F1</span><strong>${pct(result.f1)}</strong><small>Phishing class · internal test</small></div><div class="metric-card"><span>Phishing recall</span><strong>${pct(result.recall)}</strong><small>Missed phishing cases: ${number(cm[1][0])}</small></div><div class="metric-card"><span>Test URLs</span><strong>${number(m.split.test.rows)}</strong><small>Zero domain overlap across splits</small></div><div class="metric-card"><span>Active features</span><strong>${m.feature_count}</strong><small>Reduced Logistic Regression</small></div></div><section class="surface"><h2>Model comparison</h2><p class="muted">${esc(m.deployed_model)} powers the demo. These are exploratory measurements on one historical dataset, not independent real-world validation.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table"><thead><tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>False alarms</th></tr></thead><tbody>${m.models.map(x=>`<tr><td>${esc(x.name)}${x.name===m.deployed_model?' <span class="pill">Deployed</span>':''}</td><td>${pct(x.test.accuracy)}</td><td>${pct(x.test.precision)}</td><td>${pct(x.test.recall)}</td><td>${pct(x.test.f1)}</td><td>${pct(x.test.false_positive_rate)}</td></tr>`).join('')}</tbody></table></div><p class="footnote">Positive class: phishing. Threshold: ${m.binary_threshold}. False alarms = legitimate URLs classified as phishing. ${esc(m.split.model_selection)}</p><button class="secondary" id="download-metrics">Download full experiment results</button></section><div class="research-columns"><section class="surface"><h2>Data and experiment design</h2><p><a href="${esc(m.dataset.source)}" target="_blank" rel="noopener noreferrer">${esc(m.dataset.name)}</a></p><p class="footnote">${esc(m.dataset.authors)} · ${esc(m.dataset.license)}. Raw rows: ${number(m.dataset.raw_rows)}. Retained: ${number(m.dataset.retained_rows)}.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table"><thead><tr><th>Split</th><th>URLs</th><th>Phishing URLs</th></tr></thead><tbody>${['train','validation','test'].map(k=>`<tr><td>${k.charAt(0).toUpperCase()+k.slice(1)}</td><td>${number(m.split[k].rows)}</td><td>${number(m.split[k].phishing)}</td></tr>`).join('')}</tbody></table></div><p class="footnote">${esc(m.split.method)} ${esc(m.split.preprocessing)}</p></section><section class="surface"><h2>Known limitations</h2><ul class="objectives">${m.limitations.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></section></div><section class="surface"><h2>Why we reduced the feature set</h2><p>The larger model relied heavily on URL shape. Ordinary-looking paths could trigger very high scores. The reduced model removes URL length, path length, query length and path depth. It sacrifices some benchmark performance while reducing these direct shortcuts.</p><p class="footnote">This change does not eliminate dataset bias. HTTPS, account words and query structure can still distort a score. A separate dataset and broader error analysis are the next research steps.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Scrollable data table"><table class="data-table"><thead><tr><th>Illustrative URL string</th><th>Deployed model score</th></tr></thead><tbody>${m.stress_probes.map(x=>`<tr><td class="url-cell">${esc(x.url)}</td><td>${(x.score*100).toFixed(1)}/100</td></tr>`).join('')}</tbody></table></div><p class="footnote">${esc(m.stress_note)}</p></section>`;$('#download-metrics').onclick=()=>download('linklens-experiment-results.json',JSON.stringify(m,null,2));}

async function init(){try{model=await loadModel();$('#model-status').textContent='Links are checked on this device. We never open them.';$('#model-status').classList.add('ready');$('#scan-button').disabled=false;}catch(e){$('#model-status').textContent='Scanner unavailable';$('#model-status').classList.add('status-error');$('#scan-error').textContent=e.message;}try{const r=await fetch('./model/metrics.json');if(!r.ok)throw new Error();metrics=await r.json();renderResearch(metrics);}catch{$('#research-content').innerHTML='<p class="error">Experiment results could not be loaded. Reload to try again.</p>';}try{const r=await fetch('./model/research.json');if(!r.ok)throw new Error();const research=await r.json();$('#paper-list').innerHTML=research.papers.map(p=>`<article class="paper"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">[${p.id}] ${esc(p.title)}</a><small>${esc(p.authors.join(', '))} · ${p.year} · ${esc(p.venue)}</small><p>${esc(p.method)}</p><p>${esc(p.finding)}</p><p><strong>Review notes.</strong> ${esc(p.limitations)}</p><small>${esc(p.limitation_basis)} ${esc(p.evidence_status)}</small></article>`).join('');}catch{$('#paper-list').textContent='Literature references are included in the review report.';}}
init();
