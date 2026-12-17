'use strict';
const main = document.querySelector('main');
const labels = ['아니다','그렇다'];
let order = [], answers = [], step = 0;
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const external = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const formalGuide = `<aside class="formal-guide" aria-labelledby="formal-title">
 <h2 id="formal-title">정식 TCI 검사를 받아 보고 싶다면</h2>
 <div class="formal-columns">
  <div>
   <h3>마음사랑 성인용 TCI</h3>
   <p>140문항에 답하는 데 약 20~25분이 걸려요. <strong>한국 성인 2,021명</strong>의 응답과 비교해 내 기질과 성격에 어떤 특징이 있는지 살펴볼 수 있어요.</p>
  </div>
  <div>
   <h3>혼자서도, 연인과 함께도</h3>
   <p>심리상담센터의 기질·성격검사 프로그램에서 전문가와 함께 결과를 읽어 보세요. 커플 상담에서는 같은 상황에 서로 다르게 반응하는 이유를 이야기해 볼 수 있어요.</p>
  </div>
 </div>
 <div class="formal-links">
  <a href="https://maumsarang.kr/maum/examine/tci_overview.asp" target="_blank" rel="noopener noreferrer">마음사랑 검사 안내 ${external}</a>
  <a href="https://maumsarang.kr/down/pdf/2022/v2/TCI_%EC%84%B1%EC%9D%B8%EC%9A%A9_%EA%B2%B0%EA%B3%BC%EC%A7%80_sample.pdf" target="_blank" rel="noopener noreferrer">성인용 결과지 예시 (PDF) ${external}</a>
 </div>
</aside>`;
const source = `<footer>
 <div class="research">
 <div><h2>질문지의 배경</h2>
 <p>헝가리 TCI-55 연구에서 문항의 구성과 응답 방식을 참고했어요. 한국어 문항과 채점 기준, 해석은 독립적으로 만들었어요. 이 질문지의 신뢰도와 타당도는 검증되지 않았고, 한국인 규준도 없어요.</p></div>
 <div><h2>참고 논문</h2>
 <a href="https://publicatio.bibl.u-szeged.hu/13343/1/Cloninger_TCI_2015_szga_MS.pdf" target="_blank" rel="noopener noreferrer">헝가리 TCI-55의 심리측정 특성 (원문 PDF) ${external}</a>
 <p>Szabó, G., Szántó, Z., Susánszky, É., &amp; Martos, T. (2016). <cite>Psychiatria Hungarica</cite>, 31(4), 348–358.</p>
 <a href="https://publicatio.bibl.u-szeged.hu/13343/" target="_blank" rel="noreferrer">논문 정보 ${external}</a></div>
 </div>
 <div class="privacy">
 <p>답변은 서버나 AI에 보내지 않아요. 이 브라우저에 최근 결과 한 건(검사 일시, 일곱 점수, 모든 답이 같았는지 여부)을 저장해요. 같은 브라우저를 쓰는 사람도 볼 수 있어요. <strong>‘결과 지우고 처음으로’</strong>를 누르면 저장된 결과가 지워져요.</p>
 </div>
 <div class="credits" lang="en">Built by <b>Jaeyeong Yang</b> w/ <b>ChatGPT</b></div>
 </footer>`;
function warnOnExit(event){
 event.preventDefault();
 event.returnValue=true;
}
function screen(markup) {
 clearTimeout(advanceTimer);
 window.removeEventListener('beforeunload',warnOnExit);
 main.innerHTML=markup;
 window.scrollTo(0,0);
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 configureShare();
 const title=main.querySelector('h1');
 title.tabIndex=-1;
 title.focus({preventScroll:true});
}
function completionLabel(timestamp){
 if(!Number.isSafeInteger(timestamp)||timestamp<=0||timestamp>8640000000000000)return '검사 일시 정보 없음';
 const date=new Date(timestamp);
 const label=date.toLocaleString('ko-KR',{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
 return `<time datetime="${date.toISOString()}">${label}</time>`;
}
function home(){
 document.title=homeTitle;
 const previousResult=resultStore.read();
 renderedRecord=JSON.stringify(previousResult);
 order=[];answers=[];step=0;
 screen(`<section class="cover"><div class="art" aria-hidden="true"></div><div>
 <h1>나의 기질과 성격을<br>천천히 들여다봐요</h1>
 <p class="lead">낯선 골목을 만나면 끝까지 가 보고 싶나요?<br>돌아오는 길부터 살피고 싶나요?</p>
 <p class="intro">두 마음이 함께 들 수도 있어요. 이 질문지는 <strong>TCI의 55문항 단축판</strong>을 다룬 헝가리 연구를 참고해 한국어로 새로 만들었어요.</p>
 <p class="note purpose"><strong>자기 이해를 위한 비공식 질문지예요.</strong> 정식 TCI 검사나 번역판이 아니며, 검사로서의 신뢰도와 타당도는 검증되지 않았어요.</p>
 <button id="start" class="primary">55문항 시작하기 ${arrow}</button>
 ${previousResult?`<div class="saved-entry"><div><button id="previous">저장된 내 결과 보기</button><span>${completionLabel(previousResult.completedAt)}</span></div><p>새 검사를 마치면 이전 결과가 바뀌어요.</p></div>`:''}
 <p class="answer-privacy"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg><strong>개별 답변은 채점 후 지우고, 결과는 이 브라우저에 저장해요.</strong></p>

 </div></section>
 <section class="guide">
 <h2>같은 ENFP라도 다른 이유</h2>
 <p>MBTI는 네 쌍의 선호를 조합해 16가지 유형으로 표현해요. 같은 유형이라도 새로움에 끌리는 정도와 낯선 상황을 걱정하는 정도는 다를 수 있어요. TCI는 이런 차이를 일곱 가지 성향으로 나눠 살펴봐요.</p>
 <div class="facets">
 <div class="facet temperament"><div class="art bike" aria-hidden="true"></div>
 <div><h3>기질은 저절로 드는 첫 반응이에요</h3>
 <p>새로운 길이 궁금해서 들어가고 싶으면서도 길을 잃을까 봐 지도를 켜는 마음을 떠올려 보세요.</p>
 <strong><span>자극추구 · 위험회피</span> · <span>사회적 민감성 · 인내력</span></strong></div></div>
 <div class="facet character"><div class="art clay" aria-hidden="true"></div>
 <div><h3>성격에는 내가 소중히 여기는 가치가 담겨요</h3>
 <p>도예를 배우기로 하고 매주 시간을 내거나, 함께 쓰는 작업대에서 서로의 속도를 배려하는 모습처럼요.</p>
 <strong>자율성 · 연대감 · 자기초월</strong></div></div>
 </div>
 <p class="terms" lang="en">MBTI · Myers-Briggs Type Indicator<br>TCI · Temperament and Character Inventory</p>
 <div class="result-guide"><div>
 <h2>결과는 이렇게 읽어 주세요</h2>
 <p>일곱 가지 성향별로 응답 비율과 일상 속 예시를 볼 수 있어요. 진단이나 채용 등 다른 사람을 평가하는 데 사용하지 마세요.</p>
 </div><button class="primary" id="begin">55문항 시작하기 ${arrow}</button></div></section>${formalGuide}${source}`);
 const previous=document.querySelector('#previous');
 if(previous)previous.onclick=()=>{
  history.pushState({view:resultKey},'',url);
  openLocation();
 };
 document.querySelector('#start').onclick=start;
 document.querySelector('#begin').onclick=start;
}
let advanceTimer;
function start(){
 order=items.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 question();
}
function question(){
 document.title='55문항 질문지 · 기질과 성격 탐색';
 const id=order[step], n=order.length;
 screen(`<section class="quiz">
 <div class="row"><strong>${step+1} / ${n}</strong><small>${step===n-1?'마지막 문항이에요':'선택하면 자동으로 넘어가요'}</small></div>
 <div class="track"><div></div></div>
 <h1 aria-label="${step+1}번. ${items[id][2]}">${items[id][2]}</h1>
 <div class="choices">
  ${[1,0].map(v=>`<button class="choice" data-v="${v}" aria-pressed="${answers[id]===v}">${labels[v]}<span></span></button>`).join('')}
 </div>
 <div class="actions"><button id="back" ${!step?'disabled':''}>${arrow} 이전</button>
 <button class="primary" id="next" ${step<n-1&&answers[id]===undefined?'hidden':''} ${answers[id]===undefined?'disabled':''}>${step===n-1?'결과 보기':'다음'} ${arrow}</button></div>
 </section>`);
 main.querySelector('.track div').style.width=(step+1)*100/n+'%';
 if(answers.length)window.addEventListener('beforeunload',warnOnExit);
 const next=main.querySelector('#next');
 for(const btn of main.querySelectorAll('.choice')){
  btn.onclick=()=>{
   clearTimeout(advanceTimer);
   window.addEventListener('beforeunload',warnOnExit);
   answers[id]=Number(btn.dataset.v);
   for(const b of main.querySelectorAll('.choice'))b.setAttribute('aria-pressed',String(btn===b));
   next.disabled=false;
   if(step<n-1)advanceTimer=setTimeout(()=>next.click(),380);
  };
 }
 main.querySelector('#back').onclick=()=>{step--;question()};
 next.onclick=()=>{if(++step===n)finish();else question()};
}
const keys=['NS','HA','RD','P','S','C','ST'];
const totals=keys.map(key=>items.filter(([facet])=>facet.replace(/\d+$/,'')===key).length);
function tally(){
 const scores=Object.fromEntries(keys.map(key=>[key,0]));
 items.forEach(([facet,direction],i)=>{
  if(answers[i]===direction)scores[facet.replace(/\d+$/,'')]++;
 });
 return keys.map(key=>scores[key]);
}
function bar(score,total){
 return `<span class="bar" aria-hidden="true"><i data-width="${100*score/total}"></i></span>`;
}
function overviewRow({key,name,score,total}){
 const [left,right]=poles[key];
 return `<button class="scale" data-key="${key}" aria-label="${name}, ${left}에서 ${right} 방향으로 ${total}개 중 ${score}개. 해석 보기">
 <span>${name}</span>${bar(score,total)}<span class="fraction"><b>${score}</b> / ${total}</span><svg aria-hidden="true" viewBox="0 0 12 20"><path d="m3 4 6 6-6 6"/></svg>
 <span class="poles"><span>${left}</span><span>${right}</span></span></button>`;
}
function reading({key,name,score,total}){
 return `<article class="reading" tabindex="-1" id="detail-${key}">
 <h3>${name}<small>총 ${total}문항</small></h3>
 <div class="distribution">
 <span>${poles[key][0]} <b>${total-score}개</b></span>
 <span>${poles[key][1]} <b>${score}개</b></span>
 ${bar(score,total)}
 </div>
 <p>${describeScale(key,score,total)}</p>${key==='P'?`<p class="note">${persistenceNote}</p>`:''}
 <p class="prompt">${groups[key][2]}</p></article>`;
}
function profile(axes,plot){
 const line=plot==='line';
 const point=(i,r=1)=>{
  if(line)return [67+i*45,265-r*226];
  const angle=i*2*Math.PI/7;
  return [190+126*r*Math.sin(angle),168-126*r*Math.cos(angle)];
 };
 const shape=radius=>axes.map((v,i)=>point(i,radius(v)).join(',')).join(' ');
 const grid=line?[0,.25,.5,.75,1].map(r=>{
  const y=point(0,r)[1];
  return `<path d="M47 ${y}H357"/><text x="41" y="${y+4}" class="tick" fill="var(--muted)">${100*r}%</text>`;
 }).join(''):[.25,.5,.75,1].map(r=>`<polygon points="${shape(()=>r)}"/>`).join('');
 const spokes=line?'':axes.map((_,i)=>`<path d="M190 168 L${point(i)}"/>`).join('');
 const labels=[[190,21],[325,73],[349,207],[260,314],[120,314],[32,207],[54,73]];
 const names=axes.map(({name},i)=>{
  const [x,y]=line?[point(i)[0],292]:labels[i];
  const lines=line?(name.length===4?[name.slice(0,2),name.slice(2)]:name.split(' ')):name.split(' ');
  return `<text class="${line?'category':'radial'}" x="${x}" y="${line?y:y-(lines.length-1)*9}" fill="var(--${i<4?'orange':'indigo'})">${lines.map((line,j)=>`<tspan x="${x}" dy="${j*18}">${line}</tspan>`).join('')}</text>`;
 }).join('');
 const series=['self','peer'].map(key=>{
  const radius=v=>v[key]/v.total;
  const dots=axes.map((v,i)=>{
   const [x,y]=point(i,radius(v));
   return key==='self'?`<circle cx="${x}" cy="${y}" r="4.3"/>`:`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2"/>`;
  }).join('');
  const tag=line?'polyline':'polygon';
  return {path:`<g class="${key}"><${tag} points="${shape(radius)}"/></g>`,dots:`<g class="${key}">${dots}</g>`};
 });
 return `<svg viewBox="0 0 380 334" aria-hidden="true"><g stroke="#c6d1cb" stroke-width="1.3">${grid}${spokes}</g>${series.map(s=>s.path).join('')}${series[1].dots}${series[0].dots}${names}</svg>`;
}
function comparisonRow({name,total,self:a,peer:b}){
   return `<div class="duo" role="img" aria-label="${name}, ${total}개 중 나 ${a}개, 상대 ${b}개"><b>${name}</b><span class="self"><i>나</i>${a}<small>/${total}</small></span><span class="peer"><i>상대</i>${b}<small>/${total}</small></span>
    <div class="rail" aria-hidden="true">${'<u></u>'.repeat(total+1)}<em></em><strong class="peer"></strong><strong class="self"></strong></div></div>`;
}
function setupComparison(axes){
 const card=main.querySelector('#comparison .profile');
 main.querySelectorAll('.rail').forEach((rail,i)=>{
   const {self:a,peer:b,total}=axes[i];
   const pct=n=>(100*n/total)+'%';
   rail.querySelector('.self').style.left=pct(a);
   rail.querySelector('.peer').style.left=pct(b);
   rail.querySelector('em').style.left=pct(Math.min(a,b));
   rail.querySelector('em').style.width=pct(Math.abs(a-b));
 });
 let plot='radar';
 const choices=card.querySelectorAll('[data-plot]');
 function draw(){
  for(const choice of choices)choice.setAttribute('aria-pressed',String(choice.dataset.plot===plot));
  card.querySelector('svg')?.remove();
  card.insertAdjacentHTML('beforeend',profile(axes,plot));
 }
 for(const choice of choices)choice.onclick=()=>{
  plot=choice.dataset.plot;
  draw();
 };
 draw();
}
const resultKey='tci55.personal.v1';
function validScores(scores){
 return Array.isArray(scores)&&scores.length===keys.length&&scores.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=totals[i]);
}
const resultStore=(()=>{
 // This flag carries no scores. Old tabs must not re-import a deleted result.
 const migratedKey=resultKey+'.migrated';
 function decode(raw){
  const record=JSON.parse(raw);
  const scores=Array.isArray(record)?record:record?.scores;
  if(!validScores(scores))return null;
  return {scores,uniform:record.uniform===true,completedAt:record.completedAt};
 }
 function read(){
  try{return decode(localStorage.getItem(resultKey))}catch{return null}
 }
 function save(record){
  try{
   localStorage.setItem(resultKey,JSON.stringify(record));
   return true;
  }catch{return false}
 }
 function migrate(){
  try{
   const raw=sessionStorage.getItem(resultKey);
   if(!raw)return;
   if(!localStorage.getItem(migratedKey)&&!read()){
    const legacy=decode(raw);
    if(legacy&&!save(legacy))return;
   }
   sessionStorage.removeItem(resultKey);
  }catch{/* Legacy data is optional. */}
 }
 function remove(expected){
  try{
   if(JSON.stringify(read())!==expected)return false;
   localStorage.setItem(migratedKey,'1');
   localStorage.removeItem(resultKey);
   return true;
  }catch{return false}
 }
 return {read,save,migrate,remove};
})();
let renderedRecord;
function finish(){
 const scores=tally();
 const uniform=answers.every(v=>v===answers[0]);
 const saved=resultStore.save({scores,uniform,completedAt:Date.now()});
 if(saved)history.replaceState({view:resultKey},'',location.pathname);
 results(scores,{uniform,saved,completed:true});
}
function returnHome(){
 history.replaceState(null,'',url);
 home();
}
function clearResult(){
 if(!resultStore.remove(renderedRecord)){
  alert('저장된 결과가 바뀌었거나 삭제할 수 없어요. 새로고침 후 확인해 주세요.');
  return;
 }
 returnHome();
}
const restorePrompt=`<div class="share-result invitation">
 <p class="note">공유받은 결과가 본인의 것이라면 이 브라우저에 저장해 다시 볼 수 있어요. 원래 검사 일시는 링크에 포함되지 않아요.</p>
 <button class="primary" id="restore" aria-haspopup="dialog">내 기록으로 저장</button></div>
 <dialog id="restore-options" aria-labelledby="restore-heading" aria-describedby="restore-detail">
  <form method="dialog">
   <h2 id="restore-heading">공유받은 결과를 내 기록으로 저장할까요?</h2>
   <p class="note" id="restore-detail" aria-live="polite"></p>
   <button type="button" class="primary" id="restore-confirm">내 기록으로 저장</button>
   <button autofocus>취소</button>
  </form>
 </dialog>`;
function resultActions({paused,restore,personal,shared,saved,sameScores}){
 if(paused)return '';
 if(restore&&!sameScores)return restorePrompt;
 if(personal)return `<div class="share-result invitation">
 <p class="note">${sameScores?'일곱 점수가 저장된 내 결과와 같아요. 기존 기록을 그대로 유지해요.':'내 결과는 이 브라우저에만 저장돼요. 비교해도 상대에게 내 점수가 전송되지 않아요.'}</p>
 <button class="primary" id="mine">내 결과 보기 ${arrow}</button></div>`;
 if(shared)return `<div class="share-result invitation">
 <div><h2>내 기질과 성격도 궁금하다면</h2>
 <p class="note">같은 55문항에 답해 보세요. 내 결과는 상대방에게 자동으로 공유되지 않아요.</p></div>
 <button class="primary" id="mine">나도 시작하기 ${arrow}</button></div>`;
 return `<div class="share-result">
 <p class="note"><strong>링크를 가진 누구나 일곱 점수와 해석을 볼 수 있어요.</strong> 내 결과를 지워도 이미 보낸 링크는 계속 열려요. 링크는 메시지나 방문 기록에 남을 수 있어요. 개별 답변은 담지 않지만 0점이나 만점이면 답을 짐작할 수 있어요.</p>
 <div><button class="primary" id="send">내 결과 공유하기 ${external}</button>
 <button id="blank">결과 없이 시작 링크만 공유하기</button></div></div>
 <button id="again">${saved?'결과 지우고 처음으로':'저장하지 않고 처음으로'}</button>`;
}
function setupRestore(scores,personal){
 const dialog=main.querySelector('#restore-options');
 const trigger=main.querySelector('#restore');
 const detail=dialog.querySelector('#restore-detail');
 const submit=dialog.querySelector('#restore-confirm');
 const expected=JSON.stringify(personal);

 // Check against the record shown on this page, even before the dialog opened.
 function needsRefresh(){
  if(JSON.stringify(resultStore.read())===expected)return false;
  dialog.close();
  checkStoredResult();
  main.querySelector('#record-change button')?.focus();
  return true;
 }
 trigger.onclick=()=>{
  if(needsRefresh())return;
  detail.textContent='본인의 결과인 경우에만 저장해 주세요.'+
   (personal?' 기존 기록을 덮어쓰면 이전 결과와 검사 일시는 복구할 수 없어요.':'');
  submit.textContent=personal?'기존 기록 덮어쓰기':'내 기록으로 저장';
  dialog.showModal();
 };
 submit.onclick=()=>{
  if(needsRefresh())return;
  // Links contain neither a completion date nor the original answer pattern.
  if(!resultStore.save({scores})){
   detail.textContent='결과를 저장하지 못했어요. 브라우저의 저장 공간과 사이트 설정을 확인해 주세요.';
   return;
  }
  dialog.close();
  history.replaceState({view:resultKey},'',url);
  results(scores);
  main.querySelector('h1').insertAdjacentHTML('afterend','<p class="note" role="status">이 브라우저에 내 기록으로 저장했어요. 원래 검사 일시는 알 수 없어요.</p>');
 };
}
function results(scores=tally(),{shared=false,restore=false,uniform=false,saved=true,completed=false,personal=shared?resultStore.read():null}={}){
 renderedRecord=saved?JSON.stringify(shared?personal:resultStore.read()):undefined;
 const summaryTitle=shared?resultTitle:'내 검사 결과 · 기질과 성격 탐색';
 document.title=summaryTitle;
 const rows=keys.map((key,i)=>({key,name:groups[key][0],domain:i<4?"temperament":"character",score:scores[i],self:personal?.scores[i],peer:scores[i],total:totals[i]}));
 // A same-document Back can show the shared link during a quiz.
 // Keep its shuffled order and answers in memory only, until completion.
 const paused=shared&&order.length>0;
 const sameScores=restore&&personal&&scores.every((score,i)=>score===personal.scores[i]);
 if(!shared){answers=[];order=[];step=0}
 const temperament=rows.filter(row=>row.domain==="temperament");
 const character=rows.filter(row=>row.domain==="character");
 const sections=render=>`<section class="temperament"><h2>기질 <small>자연스러운 반응</small></h2>${temperament.map(render).join('')}</section>
 <section class="character"><h2>성격 <small>경험으로 기르는 태도</small></h2>${character.map(render).join('')}</section>`;
 screen(`<section class="results${completed?' completed':''}">
 <h1>${shared?'함께 보는 일곱 가지 성향':'나의 일곱 가지 성향'}</h1>
 ${uniform?'<p class="feedback" role="status">55문항에 모두 같은 답을 선택했어요. 이번 결과만으로는 성향의 차이를 파악하기 어려울 수 있어요.</p>':''}
 ${saved?'':'<p class="feedback" role="status">이번 결과를 저장하지 못했어요. 기존 기록은 바뀌지 않았어요. 이 화면을 떠나면 이번 결과는 사라져요.</p>'}
 ${paused?`<button class="primary resume" id="mine">내 검사 이어서 하기 · ${step+1} / ${order.length} ${arrow}</button>`:''}
 <div class="switch" role="group" aria-label="결과 보기 방식">
 <button aria-pressed="true" aria-controls="summary">한눈에 보기</button>
 <button aria-pressed="false" aria-controls="analysis">척도별 해석</button>
 ${personal?'<button aria-pressed="false" aria-controls="comparison">나와 비교</button>':''}</div>
 <div id="summary">
 <div class="chart">${sections(overviewRow)}</div>
 <p class="note shared-note">TCI-55 연구를 참고한 비공식 질문지예요. 한국인 규준이 없어 평균보다 높은지 낮은지는 알 수 없어요.</p>
 <p class="note">막대는 오른쪽 설명에 해당하는 답의 비율이에요. 문항에 따라 ‘아니다’도 포함돼요. <strong>길수록 더 좋은 성격이라는 뜻은 아니에요.</strong></p>
 <p class="note">인내력은 두 문항으로만 살펴봐요. 각 행을 누르면 자세한 해석을 볼 수 있어요.</p>

 </div>
 <div id="analysis" hidden>${shared?'<p class="note shared-note">TCI-55 연구를 참고한 비공식 질문지로, 한국인 규준은 없어요.</p>':''}<p class="note">양쪽 숫자는 각 설명에 해당하는 응답 수예요. 두 설명은 문항의 방향을 쉽게 풀어 쓴 예시예요. 한두 문항으로도 설명이 달라질 수 있어요.</p>
 <div class="details-grid">${sections(reading)}</div></div>
 ${personal?`<div id="comparison" hidden><div class="profile"><div class="plot-choice" role="group" aria-label="차트 종류"><button data-plot="radar">레이더</button><button data-plot="line">꺾은선</button></div><div class="duo-key"><span class="self">나</span><span class="peer">상대</span></div></div><div class="chart">${sections(comparisonRow)}</div></div>`:''}
 ${resultActions({paused,restore,personal,shared,saved,sameScores})}
 </section>${formalGuide}${source}`);
 main.querySelectorAll('.bar i').forEach(el=>el.style.width=el.dataset.width+'%');
 if(personal)setupComparison(rows);
 const tabs=main.querySelectorAll('.switch button');
 let origin=null;
 function show(panel,key){
  document.title=panel==='comparison'?'두 사람의 기질과 성격 비교':
   panel==='analysis'?'척도별 해석 · '+summaryTitle:summaryTitle;
  if(personal){
   const comparing=panel==='comparison';
   if(restore&&!paused)main.querySelector('.invitation').hidden=comparing;
   shareButton.hidden=comparing||location.protocol==='file:';
   main.querySelector('h1').textContent=comparing?'두 사람의 응답 비교':'함께 보는 일곱 가지 성향';
  }
  if(key)origin={key,y:window.scrollY};
  main.querySelector('.reading.selected')?.classList.remove('selected');
  for(const tab of tabs){
   const id=tab.getAttribute('aria-controls');
   tab.setAttribute('aria-pressed',String(id===panel));
   document.getElementById(id).hidden=id!==panel;
  }
  if(key){
   const target=document.getElementById('detail-'+key);
   target.classList.add('selected');
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
  }else if(panel==='summary'&&origin){
   main.querySelector(`[data-key="${origin.key}"]`).focus({preventScroll:true});
   window.scrollTo(0,origin.y);
   origin=null;
  }else window.scrollTo(0,0);
 }
 tabs.forEach(tab=>tab.onclick=()=>show(tab.getAttribute('aria-controls')));
 main.querySelectorAll('.scale').forEach(btn=>btn.onclick=()=>show('analysis',btn.dataset.key));
 const resultLink=url+'result.html#result=v1.'+scores.join('.');
 configureShare(resultLink,shared);
 if(shared){
  if(restore&&!paused&&!sameScores){setupRestore(scores,personal);return}
  if(paused&&answers.length)window.addEventListener('beforeunload',warnOnExit);
  document.querySelector('#mine').onclick=()=>{
   if(personal&&!paused){
    history.pushState({view:resultKey},'',url);
    openLocation();
    return;
   }
   history.pushState(null,'',url);
   if(paused)question();else home();
  };
  return;
 }
 const send=document.querySelector('#send');
 if(location.protocol==='file:')send.parentElement.hidden=true;
 document.querySelector('#blank').onclick=()=>share(url,'시작');
 send.onclick=()=>share(resultLink,'결과');
 document.querySelector('#again').onclick=()=>{
  if(!saved||document.querySelector('#record-change'))return returnHome();
  if(confirm('이 브라우저에 저장한 결과를 지울까요? 이미 보낸 링크는 계속 열려요.'))clearResult();
 };
}
const url=new URL('./',location.href).href;
const {homeTitle,resultTitle}=document.body.dataset;
document.querySelector('#home-link').onclick=event=>{
 if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 if(answers.length&&!confirm('처음으로 돌아가면 지금까지 작성한 답변이 사라져요. 돌아갈까요?'))return;
 if(location.hash||history.state?.view===resultKey)history.pushState(null,'',url);
 else if(location.href!==url)history.replaceState(null,'',url);
 home();
};
const shareButton=document.querySelector('#share');
const optionsDialog=document.querySelector('#share-options');
const currentButton=document.querySelector('#share-current');
for(const action of document.querySelectorAll('.site-actions > *')){
 for(const event of ['pointerenter','focus'])action.addEventListener(event,()=>action.classList.remove('dismissed'));
 action.addEventListener('click',()=>action.classList.add('dismissed'));
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape')document.querySelectorAll('.site-actions > *').forEach(el=>el.classList.add('dismissed'));
});
document.querySelector('#share-empty').onclick=()=>{
 optionsDialog.close();
 share(url,'질문지');
};
function configureShare(resultLink=null,shared=false){
 shareButton.hidden=location.protocol==='file:'||!!main.querySelector('.quiz');
 currentButton.onclick=null;
 if(!resultLink){
  shareButton.setAttribute('aria-label','질문지 링크 공유');
  shareButton.removeAttribute('aria-haspopup');
  shareButton.onclick=()=>share(url,'질문지');
  return;
 }
 const label=shared?'받은 결과 다시 공유':'내 결과 공유';
 shareButton.setAttribute('aria-label',label);
 shareButton.setAttribute('aria-haspopup','dialog');
 shareButton.onclick=()=>{
  document.querySelector('#share-heading').textContent=shared?'받은 결과를 다시 공유할까요?':'내 결과를 공유할까요?';
  document.querySelector('#share-detail').textContent=shared
   ?'상대방의 일곱 점수와 해석이 포함돼요. 결과를 보내 준 사람의 동의를 먼저 확인해 주세요.'
   :'링크를 가진 누구나 일곱 점수와 해석을 볼 수 있어요. 내 결과를 지워도 이미 보낸 링크는 계속 열려요.';
  currentButton.textContent=label;
  optionsDialog.showModal();
 };
 currentButton.onclick=()=>{
  optionsDialog.close();
  share(resultLink,'결과');
 };
}
async function share(link,kind){
 try{
  if(navigator.share){await navigator.share({title:kind==='결과'?resultTitle:homeTitle,url:link});return}
  await navigator.clipboard.writeText(link);
  const note=document.querySelector('#notice');
  note.textContent=kind+' 링크를 복사했어요.';
  setTimeout(()=>note.textContent='',2600);
 }catch(err){
  if(err.name==='AbortError')return;
  document.querySelector('#linkbox').showModal();
  const field=document.querySelector('#url');field.value=link;field.select();
 }
};
function openLocation(){
 const match=location.hash.match(/^#result=v1((?:\.(?:0|[1-9]\d?)){7})(&restore)?$/);
 if(match){
  const scores=match[1].slice(1).split('.').map(Number);
  if(validScores(scores)){
   results(scores,{shared:true,restore:!!match[2]});return;
  }
 }
 if(order.length){question();return}
 if(!location.hash&&history.state?.view===resultKey){
  const saved=resultStore.read();
  if(saved){results(saved.scores,{uniform:saved.uniform});return}
 }
 home();
 if(location.hash||location.pathname.endsWith('/result.html')){
  main.insertAdjacentHTML('afterbegin','<p role="alert">결과 주소가 올바르지 않아요. 링크 전체를 다시 확인해 주세요.</p>');
 }
}
function checkStoredResult(){
 // Do not interrupt a quiz or discard an unsaved result.
 if(order.length||renderedRecord===undefined)return;
 const current=resultStore.read();
 if(JSON.stringify(current)===renderedRecord){
  if(document.querySelector('#record-change')){
   document.querySelector('#record-change').remove();
   const reset=document.querySelector('#again');
   if(reset)reset.textContent='결과 지우고 처음으로';
  }
  return;
 }
 // Remove deleted scores from view immediately. New scores require a deliberate refresh.
 if(!current)openLocation();
 if(!main.querySelector('.results')&&current){
  const top=window.scrollY;
  openLocation();
  window.scrollTo(0,top);
  return;
 }
 document.querySelector('#record-change')?.remove();
 const notice=document.createElement('div');
 notice.id='record-change';
 notice.className='feedback';
 notice.setAttribute('role','status');
 notice.textContent=current?'다른 탭에서 새 결과를 저장했어요. ':'다른 탭에서 저장된 결과를 지웠어요.';
 if(current){
  const refresh=document.createElement('button');
  refresh.textContent='새 결과 반영하기';
  refresh.onclick=openLocation;
  notice.append(refresh);
  const reset=document.querySelector('#again');
  if(reset){
   reset.textContent='처음으로';
  }
 }
 (main.querySelector('.results h1')||main.querySelector('h1')).after(notice);
}
resultStore.migrate();
window.addEventListener('storage',event=>{
 if(event.key===resultKey||event.key===null)checkStoredResult();
});
window.addEventListener('pageshow',event=>{
 if(event.persisted)checkStoredResult();
});
window.addEventListener('popstate',openLocation);
openLocation();
