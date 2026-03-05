function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function normalizeAnswer(s){return (s||'').toString().trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’`]/g,'').replace(/[^a-z0-9\s-]/g,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();}
function formatTime(sec){const m=Math.floor(sec/60),s=sec%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
async function loadJSON(path){const r=await fetch(path,{cache:'no-store'});if(!r.ok) throw new Error('Failed to load '+path);return await r.json();}
function flagUrl(alpha2){return `https://flagcdn.com/w640/${alpha2.toLowerCase()}.png`;}
function getDisplayNames(lang){try{if(Intl?.DisplayNames) return new Intl.DisplayNames([lang],{type:'region'});}catch(e){}return null;}
