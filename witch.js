(() => {
'use strict';
const KEY='ravensNook.witch.entries.v1', PRACTICE='ravensNook.witch.practice.v1';
const $=id=>document.getElementById(id);
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch{return[]}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let entries=read(KEY), practices=read(PRACTICE), current='grimoire';
const configs={
 grimoire:{title:'Grimoire & Book of Shadows',kicker:'YOUR GRIMOIRE',desc:'Your personal magical knowledge, practices, rituals, correspondences, and research.',filter:['Ritual','Spell / working','Correspondence','Protection','Divination','Research','Personal practice','Other']},
 runes:{title:'Rune Library',kicker:'NORTHERN SYMBOLS & WISDOM',desc:'Meanings, symbolism, historical context, and your own interpretations.',filter:['Elder Futhark','Younger Futhark','Anglo-Saxon Futhorc','Rune casting','Research','Other']},
 tarot:{title:'Tarot Library',kicker:'THE LANGUAGE OF THE CARDS',desc:'Card meanings, upright and reversed interpretations, spreads, and reading notes.',filter:['Major Arcana','Cups','Wands','Swords','Pentacles','Spreads','Reading notes','Other']},
 mythology:{title:'Mythology Library',kicker:'OLD STORIES & LIVING SYMBOLS',desc:'Explore Norse and Greek mythology, dragon lore, beings, stories, and traditions.',filter:['Norse','Greek','Dragon mythology','Deities','Creatures','Stories & sources','Other']},
 herbs:{title:'Herb, Stone & Crystal Encyclopedia',kicker:'EARTHLY CORRESPONDENCES',desc:'Build a reference for herbs, plants, stones, crystals, and their traditional associations.',filter:['Herb','Plant','Stone','Crystal','Tree','Resin','Other']},
 deities:{title:'Deity Library',kicker:'DIVINE NAMES & TRADITIONS',desc:'Individual profiles for mythology, symbols, epithets, correspondences, and devotional research.',filter:['Norse','Greek','Other pantheon','Research','Devotional notes']},
 folklore:{title:'Folklore & Bestiary',kicker:'THE HIDDEN, THE OLD & THE UNEXPLAINED',desc:'Explore fae traditions, cryptids, legendary creatures, spirits, regional folklore, and the stories passed between generations.',filter:['Fae & Fair Folk','Cryptids','Mythical Creatures','Spirits & Entities','Regional Folklore','Legends & Tales','Other']}
};
function id(){return 'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function safe(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function dateLabel(v){try{return new Date(v+'T12:00:00').toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}catch{return v||''}}
function show(view){
 current=view; document.querySelectorAll('.w-tabs button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.view===view)));
 $('w-overview').classList.toggle('w-hidden',view!=='overview');$('w-practice').classList.toggle('w-hidden',view!=='practice');$('w-library').classList.toggle('w-hidden',!configs[view]);
 if(configs[view]){const c=configs[view];$('w-title').textContent=c.title;$('w-kicker').textContent=c.kicker;$('w-description').textContent=c.desc;$('w-filter').innerHTML='<option value="">All entries</option>'+c.filter.map(x=>`<option>${safe(x)}</option>`).join('');$('w-search').value='';renderEntries()}
}
function renderEntries(){
 const q=$('w-search').value.toLowerCase(),f=$('w-filter').value;
 const list=entries.filter(e=>e.section===current&&(!f||e.subtype===f)&&(!q||[e.name,e.subtype,e.summary,e.details,(e.tags||[]).join(' ')].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b.updated||'').localeCompare(a.updated||''));
 $('w-entries').innerHTML=list.length?list.map(e=>`<article class="w-entry"><div class="w-entry-meta">${safe(e.subtype||'PERSONAL ENTRY')}${e.origin?' · '+safe(e.origin):''}${e.evidence?' · '+safe(e.evidence):''} · ${safe(dateLabel((e.updated||'').slice(0,10)))}</div><h3>${safe(e.name)}</h3>${e.summary?`<p>${safe(e.summary)}</p>`:''}${e.details?`<p>${safe(e.details)}</p>`:''}${e.sources?`<p><strong>Sources:</strong> ${safe(e.sources)}</p>`:''}<div>${(e.tags||[]).map(t=>`<span class="w-tag">${safe(t)}</span> `).join('')}</div><div class="w-entry-actions"><button data-edit="${e.id}">Edit</button><button data-delete="${e.id}">Delete</button></div></article>`).join(''):'<p class="w-muted">No entries match this view yet. Add your first one whenever you are ready.</p>';
}
function openEntry(e){
 $('w-form').reset();$('w-id').value=e?.id||'';$('w-name').value=e?.name||'';$('w-subtype').value=e?.subtype||$('w-filter').value||'';$('w-summary').value=e?.summary||'';$('w-details').value=e?.details||'';$('w-tags').value=(e?.tags||[]).join(', ');$('w-folklore-fields').classList.toggle('w-hidden',current!=='folklore');$('w-origin').value=e?.origin||'';$('w-evidence').value=e?.evidence||'Traditional folklore';$('w-sources').value=e?.sources||'';$('w-dialog-title').textContent=e?'Edit entry':'New entry';$('w-dialog').showModal();
}
function renderPractice(){
 const q=$('p-search').value.toLowerCase(),list=practices.filter(p=>[p.name,p.kind,p.notes,p.date].join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 $('p-entries').innerHTML=list.length?list.map(p=>`<article class="w-entry"><div class="w-entry-meta">${safe(p.kind)} · ${safe(dateLabel(p.date))}</div><h3>${safe(p.name)}</h3><p>${safe(p.notes||'No reflection added.')}</p><div class="w-entry-actions"><button data-pedit="${p.id}">Edit</button><button data-pdelete="${p.id}">Delete</button></div></article>`).join(''):'<p class="w-muted">No practice records yet.</p>';
}
function updateHome(){
 const total=Object.keys(configs).map(k=>[k,entries.filter(e=>e.section===k).length]);
 $('w-counts').innerHTML=total.map(([k,n])=>`<span>${safe(configs[k].title.split(' ')[0])}: ${n}</span>`).join('')+`<span>Practice records: ${practices.length}</span>`;
 const recent=entries.slice().sort((a,b)=>(b.updated||'').localeCompare(a.updated||'')).slice(0,4);
 $('w-recent').innerHTML=recent.length?recent.map(e=>`<article class="w-entry"><div class="w-entry-meta">${safe(configs[e.section]?.title||'Library')}</div><h3>${safe(e.name)}</h3><p>${safe(e.summary||e.details||'')}</p></article>`).join(''):'<p class="w-muted">Your entries will appear here as you build your library.</p>';
}
function moon(){
 const syn=29.530588853,ref=Date.UTC(2000,0,6,18,14),age=((Date.now()-ref)/86400000%syn+syn)%syn,illum=(1-Math.cos(2*Math.PI*age/syn))/2;
 const phases=[['New Moon','🌑'],['Waxing Crescent','🌒'],['First Quarter','🌓'],['Waxing Gibbous','🌔'],['Full Moon','🌕'],['Waning Gibbous','🌖'],['Last Quarter','🌗'],['Waning Crescent','🌘']];
 const idx=Math.round(age/syn*8)%8,[name,icon]=phases[idx];$('moon-name').textContent=name;$('moon-icon').textContent=icon;$('moon-detail').textContent=`Approximately ${Math.round(illum*100)}% illuminated · A general lunar phase estimate.`;
}
document.querySelectorAll('.w-tabs button').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
$('w-add').addEventListener('click',()=>openEntry());$('w-search').addEventListener('input',renderEntries);$('w-filter').addEventListener('change',renderEntries);
$('w-close').onclick=$('w-cancel').onclick=()=>$('w-dialog').close();
$('w-form').addEventListener('submit',ev=>{ev.preventDefault();const old=entries.find(e=>e.id===$('w-id').value);const e={id:old?.id||id(),section:current,name:$('w-name').value.trim(),subtype:$('w-subtype').value.trim(),summary:$('w-summary').value.trim(),details:$('w-details').value.trim(),tags:$('w-tags').value.split(',').map(x=>x.trim()).filter(Boolean),origin:current==='folklore'?$('w-origin').value.trim():'',evidence:current==='folklore'?$('w-evidence').value:'',sources:current==='folklore'?$('w-sources').value.trim():'',updated:new Date().toISOString()};entries=old?entries.map(x=>x.id===old.id?e:x):[e,...entries];write(KEY,entries);$('w-dialog').close();renderEntries();updateHome()});
$('w-entries').addEventListener('click',ev=>{const edit=ev.target.dataset.edit,del=ev.target.dataset.delete;if(edit)openEntry(entries.find(e=>e.id===edit));if(del&&confirm('Delete this entry?')){entries=entries.filter(e=>e.id!==del);write(KEY,entries);renderEntries();updateHome()}});
function openPractice(p){$('p-form').reset();$('p-id').value=p?.id||'';$('p-date').value=p?.date||new Date().toISOString().slice(0,10);$('p-kind').value=p?.kind||'Ritual';$('p-name').value=p?.name||'';$('p-notes').value=p?.notes||'';$('p-dialog').showModal()}
$('p-add').onclick=()=>openPractice();$('p-search').oninput=renderPractice;$('p-close').onclick=$('p-cancel').onclick=()=>$('p-dialog').close();
$('p-form').addEventListener('submit',ev=>{ev.preventDefault();const old=practices.find(p=>p.id===$('p-id').value),p={id:old?.id||id(),date:$('p-date').value,kind:$('p-kind').value,name:$('p-name').value.trim(),notes:$('p-notes').value.trim()};practices=old?practices.map(x=>x.id===old.id?p:x):[p,...practices];write(PRACTICE,practices);$('p-dialog').close();renderPractice();updateHome()});
$('p-entries').addEventListener('click',ev=>{const edit=ev.target.dataset.pedit,del=ev.target.dataset.pdelete;if(edit)openPractice(practices.find(p=>p.id===edit));if(del&&confirm('Delete this practice record?')){practices=practices.filter(p=>p.id!==del);write(PRACTICE,practices);renderPractice();updateHome()}});
moon();updateHome();show('overview');renderPractice();
})();