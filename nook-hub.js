(()=>{'use strict';
const K={fav:'ravensNook.favorites.v1',recent:'ravensNook.recent.v1',rem:'ravensNook.reminders.v1'};
const pages=[['index.html','The Nook','✦'],['calendar.html','Calendar & Life','☾'],['books.html','Book Library','📚'],['writing.html','Writing Studio','✒'],['characters.html','Character Atelier','♙'],['mind.html','Mind, Mood & Journal','☽'],['household.html','Home & Household','⌂'],['witch.html',"The Witch's Corner",'✧'],['college.html','College Planner','🎓'],['familiars.html','Familiar Collection','🐈‍⬛'],['settings.html','Settings & Backup','⚙']];
const page=pages.find(x=>location.pathname.endsWith(x[0]))||pages[0],read=(k,d=[])=>{try{let x=JSON.parse(localStorage.getItem(k)||'null');return Array.isArray(x)?x:d}catch{return d}},write=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),uid=()=>crypto.randomUUID?crypto.randomUUID():'rn'+Date.now()+Math.random().toString(16).slice(2);
function favoriteIdentity(x){
 if(!x||typeof x!=='object')return null;
 if(x.item&&x.key)return 'item:'+String(x.key);
 if(!x.item&&x.url)return 'page:'+String(x.url);
 return null;
}
function normalizeFavorites(list){
 const seen=new Set(),out=[];
 for(const x of (Array.isArray(list)?list:[])){
  const id=favoriteIdentity(x);
  if(!id){out.push(x);continue;}
  if(seen.has(id))continue;
  seen.add(id);out.push(x);
 }
 return out;
}
function normalizeRecent(list){
 const byUrl=new Map();
 for(const x of (Array.isArray(list)?list:[])){
  if(!x||typeof x!=='object'||!x.url)continue;
  const url=String(x.url),prior=byUrl.get(url),time=Date.parse(x.at||x.visitedAt||'')||0,priorTime=prior?(Date.parse(prior.at||prior.visitedAt||'')||0):-1;
  if(!prior||time>=priorTime)byUrl.set(url,x);
 }
 return [...byUrl.values()].sort((a,b)=>(Date.parse(b.at||b.visitedAt||'')||0)-(Date.parse(a.at||a.visitedAt||'')||0)).slice(0,8);
}
let fav=normalizeFavorites(read(K.fav)),recent=read(K.recent),rem=read(K.rem);
try{const raw=localStorage.getItem(K.fav);if(raw!==JSON.stringify(fav))localStorage.setItem(K.fav,JSON.stringify(fav));}catch(err){console.warn('Favorites cleanup could not be saved yet.',err);}
recent=normalizeRecent(recent).filter(x=>x.url!==page[0]);recent.unshift({url:page[0],label:page[1],icon:page[2],at:new Date().toISOString()});recent=normalizeRecent(recent);write(K.recent,recent);
const style=document.createElement('style');style.textContent=`#rn-hub-launch{position:fixed;z-index:9998;right:15px;bottom:calc(16px + env(safe-area-inset-bottom));border:1px solid var(--gold,#b99a65);border-radius:999px;background:rgba(24,34,31,.96);color:var(--parchment,#eee5d2);padding:11px 15px;font:600 13px system-ui;box-shadow:0 6px 24px #0006}#rn-hub{position:fixed;z-index:9999;inset:0;background:#080d0bd9;display:none;align-items:flex-end;justify-content:center;padding:12px}#rn-hub.open{display:flex}#rn-hub .rn-sheet{width:min(100%,620px);max-height:88vh;overflow:auto;background:linear-gradient(145deg,#26372f,#151e1b);border:1px solid #8b7955;border-radius:22px;padding:18px;color:#eee8d8;box-shadow:0 20px 60px #0009;font:14px/1.5 system-ui}#rn-hub h2{font:26px Georgia;margin:3px 0 12px}#rn-hub h3{font:18px Georgia;margin:16px 0 7px}#rn-hub button,#rn-hub input,#rn-hub textarea,#rn-hub select{font:inherit}#rn-hub button{border:1px solid #85734f;background:#293c32;color:#f3ead9;border-radius:10px;padding:8px 11px}#rn-hub .rn-close{float:right}#rn-hub .rn-links{display:grid;grid-template-columns:1fr 1fr;gap:7px}#rn-hub a{display:block;color:#eee8d8;text-decoration:none;background:#ffffff0b;border:1px solid #ffffff18;border-radius:10px;padding:9px}#rn-hub .rn-muted{color:#c0c1b5;font-size:12px}#rn-hub .rn-row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0;padding:8px;background:#ffffff0a;border-radius:9px}#rn-hub form{display:grid;gap:8px}#rn-hub input,#rn-hub textarea,#rn-hub select{width:100%;padding:10px;border-radius:9px;border:1px solid #756d58;background:#17231d;color:#fff}#rn-hub label{display:grid;gap:4px}#rn-hub .rn-actions{display:flex;gap:8px;flex-wrap:wrap}#rn-hub .rn-count{color:#d7bc7e}.rn-item-fav{float:right;border:1px solid #a18a5b!important;background:#17231d!important;color:#f0d58c!important;border-radius:999px!important;padding:4px 9px!important;font-size:12px!important;line-height:1.2}.rn-item-fav.is-fav{background:#5a4828!important;color:#fff1bf!important}`;document.head.append(style);
const launch=document.createElement('button');launch.id='rn-hub-launch';launch.type='button';launch.textContent='✦ Nook menu';document.body.append(launch);
const overlay=document.createElement('div');overlay.id='rn-hub';overlay.innerHTML=`<section class="rn-sheet" role="dialog" aria-modal="true" aria-label="Nook quick access"><button class="rn-close" type="button">Close ✕</button><p class="rn-muted">YOUR LITTLE CORNER</p><h2>Quick access</h2><p class="rn-muted">Favorites, recently opened spaces, and reminders in one place.</p><div class="rn-actions"><button id="rn-page-fav" type="button"></button><button id="rn-new-rem" type="button">＋ Add reminder</button></div><h3>Favorites</h3><div id="rn-favs" class="rn-links"></div><h3>Recently opened</h3><div id="rn-recent" class="rn-links"></div><h3>Reminders <span id="rn-rem-count" class="rn-count"></span></h3><div id="rn-reminders"></div><p class="rn-muted">Reminders are checked when the Nook is open. Browser notifications may appear while the app is active and permission is enabled; iOS/Safari does not guarantee scheduled alerts when the web app is closed.</p><form id="rn-rem-form" hidden><label>Reminder title<input name="title" required maxlength="120" placeholder="What would you like to remember?"></label><label>Date and time<input name="when" type="datetime-local" required></label><label>Notes (optional)<textarea name="notes" rows="2"></textarea></label><div class="rn-actions"><button type="submit">Save reminder</button><button id="rn-cancel-rem" type="button">Cancel</button></div></form></section>`;document.body.append(overlay);
const $=s=>overlay.querySelector(s),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){const exists=fav.some(x=>!x.item&&x.url===page[0]);$('#rn-page-fav').textContent=exists?'★ Remove this page from favorites':'☆ Favorite this page';$('#rn-favs').innerHTML=fav.length?fav.map(x=>`<a href="${safe(x.url)}">${safe(x.icon||'✦')} ${safe(x.label)}${x.item?' <span class="rn-muted">· '+safe(x.kind||'item')+'</span>':''}</a>`).join(''):'<p class="rn-muted">Favorite a page or an individual item to keep it here.</p>';$('#rn-recent').innerHTML=recent.map(x=>`<a href="${safe(x.url)}">${safe(x.icon||'✦')} ${safe(x.label)}</a>`).join('');const active=rem.filter(x=>!x.done).sort((a,b)=>a.when.localeCompare(b.when));$('#rn-rem-count').textContent=active.length?`(${active.length} active)`:'(none)';$('#rn-reminders').innerHTML=active.length?active.map(x=>`<div class="rn-row"><div><strong>${safe(x.title)}</strong><div class="rn-muted">${new Date(x.when).toLocaleString()}${x.notes?' · '+safe(x.notes):''}</div></div><button data-done="${safe(x.id)}">Done</button></div>`).join(''):'<p class="rn-muted">No active reminders.</p>'}
function open(){overlay.classList.add('open');render();}launch.addEventListener('click',open);overlay.querySelector('.rn-close').onclick=()=>overlay.classList.remove('open');overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('open')});
$('#rn-page-fav').onclick=()=>{fav=normalizeFavorites(read(K.fav));const i=fav.findIndex(x=>!x.item&&x.url===page[0]);if(i>=0)fav.splice(i,1);else fav.push({url:page[0],label:page[1],icon:page[2]});fav=normalizeFavorites(fav);write(K.fav,fav);render()};
$('#rn-new-rem').onclick=()=>{$('#rn-rem-form').hidden=false;$('#rn-rem-form').elements.when.value=new Date(Date.now()+3600000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)};
$('#rn-cancel-rem').onclick=()=>$('#rn-rem-form').hidden=true;
$('#rn-rem-form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget;rem.push({id:uid(),title:f.elements.title.value.trim(),when:new Date(f.elements.when.value).toISOString(),notes:f.elements.notes.value.trim(),done:false,createdAt:new Date().toISOString()});write(K.rem,rem);f.reset();f.hidden=true;render();};
$('#rn-reminders').onclick=e=>{const b=e.target.closest('[data-done]');if(!b)return;const x=rem.find(r=>r.id===b.dataset.done);if(x)x.done=true;write(K.rem,rem);render()};
let notified=read('ravensNook.reminders.notified.v1',[]);function check(){const now=Date.now();rem.forEach(r=>{if(r.done||notified.includes(r.id)||new Date(r.when).getTime()>now)return;notified.push(r.id);if('Notification'in window&&Notification.permission==='granted'){try{new Notification("The Raven's Nook",{body:r.title,tag:r.id})}catch{}}});write('ravensNook.reminders.notified.v1',notified);if(overlay.classList.contains('open'))render()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});window.addEventListener('focus',check);setInterval(check,60000);check();
window.ravensNookHub={open,refresh:render};

function itemKey(url,id){return `item:${url}:${id}`}
function cardIdentity(card){
 const action=card.querySelector('[data-open],[data-edit],[data-edit-project],[data-open-book],[data-id]');
 if(!action)return null;
 const id=action.dataset.open||action.dataset.edit||action.dataset.editProject||action.dataset.openBook||action.dataset.id;
 const heading=card.querySelector('h2,h3,h4');
 const label=(heading?.textContent||card.querySelector('.w-entry-meta,.c-meta,.book-detail')?.textContent||'Saved item').trim();
 if(!id||!label)return null;
 return {id:String(id),label:label.slice(0,120)};
}
function decorateCards(){
 document.querySelectorAll('article').forEach(card=>{
  if(card.dataset.rnFavReady)return;
  const info=cardIdentity(card);if(!info)return;
  card.dataset.rnFavReady='1';
  const key=itemKey(page[0],info.id),is=fav.some(x=>x.key===key);
  const b=document.createElement('button');b.type='button';b.className='rn-item-fav'+(is?' is-fav':'');b.textContent=is?'★ Saved':'☆ Favorite';b.setAttribute('aria-label',is?'Remove item from favorites':'Add item to favorites');
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fav=normalizeFavorites(read(K.fav));const i=fav.findIndex(x=>x.item&&x.key===key);if(i>=0)fav.splice(i,1);else fav.push({key,item:true,url:page[0],label:info.label,icon:page[2],kind:page[1],itemId:info.id});fav=normalizeFavorites(fav);write(K.fav,fav);b.classList.toggle('is-fav',i<0);b.textContent=i<0?'★ Saved':'☆ Favorite';b.setAttribute('aria-label',i<0?'Remove item from favorites':'Add item to favorites');if(overlay.classList.contains('open'))render();});
  card.insertBefore(b,card.firstChild);
 });
}
decorateCards();
const observer=new MutationObserver(()=>decorateCards());
observer.observe(document.body,{childList:true,subtree:true});
})();