window.AppState={lang:localStorage.getItem('wf_lang')||'fr',access:localStorage.getItem('wf_access')==='1',regions:[],names_en:{},aliases:{},learn:null,quiz:null};
const Views={access:document.getElementById('view-access'),home:document.getElementById('view-home'),learn:document.getElementById('view-learn'),quiz:document.getElementById('view-quiz')};
function showView(n){Object.entries(Views).forEach(([k,el])=>el.hidden=k!==n);applyI18n();}
function acceptedAnswersFor(code){const up=code.toUpperCase();const langs=['fr','de','en'];const out=[];for(const lg of langs){const dn=getDisplayNames(lg);if(dn){const name=dn.of(up);if(name) out.push(name);}}if(AppState.names_en[up]) out.push(AppState.names_en[up]);const a=AppState.aliases[up];if(a) Object.keys(a).forEach(lg=>out.push(...a[lg]));return new Set(out.map(normalizeAnswer).filter(Boolean));}
function correctName(code){const up=code.toUpperCase();const dn=getDisplayNames(AppState.lang);return dn?.of(up)||AppState.names_en[up]||up;}
function isCorrect(code,txt){return acceptedAnswersFor(code).has(normalizeAnswer(txt));}

function startLearn(){const all=[...AppState.regions];shuffle(all);AppState.learn={list:all,idx:0,correct:0,done:false};document.getElementById('learn-results').hidden=true;setLearnQ();showView('learn');}
function setLearnQ(){const st=AppState.learn;const code=st.list[st.idx];document.getElementById('learn-progress').textContent=`${st.idx+1}/${st.list.length}`;document.getElementById('learn-flag').src=flagUrl(code);const inp=document.getElementById('learn-input');inp.value='';inp.disabled=false;inp.focus();const fb=document.getElementById('learn-feedback');fb.textContent='';fb.className='feedback';document.getElementById('learn-check').disabled=false;document.getElementById('learn-next').disabled=true;}
function learnCheck(){const st=AppState.learn;const code=st.list[st.idx];const inp=document.getElementById('learn-input');const ok=isCorrect(code,inp.value);const fb=document.getElementById('learn-feedback');if(ok){st.correct++;fb.textContent=t('correct');fb.className='feedback ok';}else{fb.textContent=`${t('wrong')} ${t('answer_was')} ${correctName(code)}`;fb.className='feedback bad';}inp.disabled=true;document.getElementById('learn-check').disabled=true;document.getElementById('learn-next').disabled=false;}
function learnNext(){const st=AppState.learn;st.idx++;if(st.idx>=st.list.length){document.getElementById('learn-results').hidden=false;document.getElementById('learn-score').textContent=t('score_line',st.correct,st.list.length);document.getElementById('learn-next').disabled=true;return;}setLearnQ();}

let timerId=null;
function startQuiz(){const all=[...AppState.regions];shuffle(all);const list=all.slice(0,Math.min(100,all.length));AppState.quiz={list,idx:0,correct:0,done:false,start:performance.now()};document.getElementById('quiz-results').hidden=true;setQuizQ();startTimer();showView('quiz');}
function setQuizQ(){const st=AppState.quiz;const code=st.list[st.idx];document.getElementById('quiz-progress').textContent=`${st.idx+1}/${st.list.length}`;document.getElementById('quiz-flag').src=flagUrl(code);const inp=document.getElementById('quiz-input');inp.value='';inp.disabled=false;inp.focus();const fb=document.getElementById('quiz-feedback');fb.textContent='';fb.className='feedback';document.getElementById('quiz-check').disabled=false;document.getElementById('quiz-next').disabled=true;}
function quizCheck(){const st=AppState.quiz;const code=st.list[st.idx];const inp=document.getElementById('quiz-input');const ok=isCorrect(code,inp.value);const fb=document.getElementById('quiz-feedback');if(ok){st.correct++;fb.textContent=t('correct');fb.className='feedback ok';}else{fb.textContent=`${t('wrong')} ${t('answer_was')} ${correctName(code)}`;fb.className='feedback bad';}inp.disabled=true;document.getElementById('quiz-check').disabled=true;document.getElementById('quiz-next').disabled=false;}
function quizNext(){const st=AppState.quiz;st.idx++;if(st.idx>=st.list.length){endQuiz(false);return;}setQuizQ();}
function startTimer(){if(timerId) clearInterval(timerId);timerId=setInterval(()=>{const st=AppState.quiz;if(!st||st.done) return;const elapsed=Math.floor((performance.now()-st.start)/1000);const rem=Math.max(0,15*60-elapsed);document.getElementById('quiz-timer').textContent=formatTime(rem);if(rem<=0) endQuiz(true);},250);}
function endQuiz(timeUp){const st=AppState.quiz;if(!st||st.done) return;st.done=true;if(timerId){clearInterval(timerId);timerId=null;}document.getElementById('quiz-input').disabled=true;document.getElementById('quiz-check').disabled=true;document.getElementById('quiz-next').disabled=true;document.getElementById('quiz-results').hidden=false;document.getElementById('quiz-score').textContent=(timeUp? t('time_up')+' ':'')+t('score_line',st.correct,st.list.length);}

async function init(){AppState.regions=await loadJSON('regions.json');AppState.names_en=await loadJSON('names_en.json');AppState.aliases=await loadJSON('aliases.json');document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>{AppState.lang=b.dataset.lang;localStorage.setItem('wf_lang',AppState.lang);applyI18n();}));
document.getElementById('btn-enter').addEventListener('click',()=>{AppState.access=true;localStorage.setItem('wf_access','1');showView('home');});
document.getElementById('go-learn').addEventListener('click',startLearn);
document.getElementById('go-quiz').addEventListener('click',startQuiz);
document.getElementById('back-home-1').addEventListener('click',()=>showView('home'));
document.getElementById('back-home-2').addEventListener('click',()=>{if(timerId) clearInterval(timerId);timerId=null;showView('home');});
document.getElementById('learn-check').addEventListener('click',learnCheck);
document.getElementById('learn-next').addEventListener('click',learnNext);
document.getElementById('learn-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!document.getElementById('learn-check').disabled) learnCheck();});
document.getElementById('learn-restart').addEventListener('click',startLearn);
document.getElementById('quiz-check').addEventListener('click',quizCheck);
document.getElementById('quiz-next').addEventListener('click',quizNext);
document.getElementById('quiz-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!document.getElementById('quiz-check').disabled) quizCheck();});
document.getElementById('quiz-restart').addEventListener('click',startQuiz);
applyI18n();showView(AppState.access?'home':'access');}
init().catch(err=>{console.error(err);document.getElementById('app').innerHTML=`<p style=\"color:#ff5c6c;font-weight:700\">Error: ${err.message}</p>`;});
