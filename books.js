(() => {"use strict";
const KEY="ravensNook.books.v1";
const READING_KEY="ravensNook.reading.records.v1";
const CHALLENGE_KEY="ravensNook.reading.challenges.v1";
const $=s=>document.querySelector(s);const form=$("#book-form");
let books=load(), reading=loadKey(READING_KEY), challenges=loadKey(CHALLENGE_KEY), activeTab="books";
if(!challenges.length){
  challenges=[{id:"kat-reading-challenge-2027",name:"Kat Reading Challenge 2027",type:"Annual",startDate:"2027-01-01",endDate:"2027-12-31",goalType:"books",target:52,description:"Series-focused reading challenge with a balanced mix of genres.",updatedAt:new Date().toISOString()}];
  localStorage.setItem(CHALLENGE_KEY,JSON.stringify(challenges));
}
function loadKey(key){try{const x=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(x)?x:[]}catch{return []}}
function saveReading(){localStorage.setItem(READING_KEY,JSON.stringify(reading));renderReading()}
function saveChallenges(){localStorage.setItem(CHALLENGE_KEY,JSON.stringify(challenges));renderReading()}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x:[]}catch{return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(books));render()}
function id(){return (crypto.randomUUID?crypto.randomUUID():`book-${Date.now()}-${Math.random().toString(16).slice(2)}`)}
function esc(v=""){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function values(){const f=new FormData(form),o={};for(const [k,v] of f.entries())o[k]=typeof v==="string"?v.trim():v;return o}
function openForm(book){form.reset();form.elements.id.value=book?.id||"";if(book)for(const [k,v] of Object.entries(book)){const field=form.elements.namedItem(k);if(field)field.value=v??""}$("#form-heading").textContent=book?"Edit book":"Add a book";form.classList.remove("hidden");form.scrollIntoView({behavior:"smooth",block:"start"});form.elements.title.focus()}
function closeForm(){form.reset();form.classList.add("hidden")}
function renderStats(){$("#stat-total").textContent=books.length;$("#stat-reading").textContent=books.filter(b=>b.status==="Currently Reading").length;$("#stat-finished").textContent=books.filter(b=>b.status==="Finished").length;$("#stat-tbr").textContent=books.filter(b=>!b.status||b.status==="To Read").length}
const BACKUP_KEYS={
  books:KEY,
  readingRecords:READING_KEY,
  readingChallenges:CHALLENGE_KEY,
  events:"ravensNook.calendar.events.v1",
  tasks:"ravensNook.calendar.tasks.v1",
  importantDates:"ravensNook.calendar.importantDates.v1",
  habits:"ravensNook.calendar.habits.v1",
  timeFormat:"ravensNook.calendar.timeFormat.v1",
  writing:"ravensNook.writing.projects.v1",
  characters:"ravensNook.characters.v1",
  lore:"ravensNook.lore.v1"
};
function percent(done,total){return total?Math.round(done/total*100):0}
function renderReadingProgress(){
  const total=books.length,finished=books.filter(b=>b.status==="Finished").length;
  const seriesBooks=books.filter(b=>(b.series||"").trim());
  const seriesFinished=seriesBooks.filter(b=>b.status==="Finished").length;
  const groups=new Map();seriesBooks.forEach(b=>{const key=b.series.trim();if(!groups.has(key))groups.set(key,[]);groups.get(key).push(b)});
  const completedSeries=[...groups.values()].filter(group=>group.length&&group.every(b=>b.status==="Finished")).length;
  const p=percent(finished,total),sp=percent(seriesFinished,seriesBooks.length);
  $("#progress-completed").textContent=`${p}%`;
  $("#progress-completed-detail").textContent=`${finished} of ${total} ${total===1?"book":"books"} finished`;
  $("#progress-completed-bar").style.width=`${p}%`;
  $("#progress-series").textContent=`${sp}%`;
  $("#progress-series-detail").textContent=`${seriesFinished} of ${seriesBooks.length} series ${seriesBooks.length===1?"book":"books"} finished`;
  $("#progress-series-bar").style.width=`${sp}%`;
  $("#progress-series-count").textContent=groups.size;
  $("#progress-series-count-detail").textContent=`${completedSeries} completed ${completedSeries===1?"series":"series"}`;
  const reading=books.filter(b=>b.status==="Currently Reading").length;
  $("#reading-progress-note").textContent=total?`${reading} currently ${reading===1?"reading":"being read"} · ${finished} finished · ${Math.max(0,total-finished-reading)} still waiting on your shelves.`:"Your reading journey will take shape as you add books and mark them finished.";
}
function exportBackup(){
  const data={};
  for(const [name,key] of Object.entries(BACKUP_KEYS)){
    const raw=localStorage.getItem(key);
    if(name==="timeFormat") data[name]=raw||"12";
    else {try{const value=JSON.parse(raw||"[]");data[name]=Array.isArray(value)?value:[]}catch{data[name]=[]}}
  }
  const payload={app:"the-ravens-nook",type:"full-backup",version:1,createdAt:new Date().toISOString(),data};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  const stamp=new Date().toISOString().slice(0,10),filename=`ravens-nook-backup-${stamp}.json`;
  a.href=url;a.download=filename;a.rel="noopener";a.textContent=`Tap here to save ${filename}`;
  a.className="backup-download-link";
  const status=$("#backup-status");status.textContent="Your backup is ready. If Safari did not download it automatically, use this link:";status.appendChild(document.createTextNode(" "));status.appendChild(a);
  document.body.appendChild(a);a.click();
  // Keep the Blob URL alive long enough for iOS Safari to begin the download.
  window.setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},60000);
}
async function restoreBackup(file){
  if(!file)return;
  let payload;
  try{payload=JSON.parse(await file.text())}catch{$("#backup-status").textContent="That file could not be read as JSON. Nothing was changed.";return}
  if(!payload||payload.app!=="the-ravens-nook"||payload.type!=="full-backup"||payload.version!==1||!payload.data||!Array.isArray(payload.data.books)){
    $("#backup-status").textContent="This doesn't look like a supported Raven's Nook backup. Nothing was changed.";return;
  }
  const arrayKeys=["books","readingRecords","readingChallenges","events","tasks","importantDates","habits","writing","characters","lore"];
  if(arrayKeys.some(k=>payload.data[k]!==undefined&&!Array.isArray(payload.data[k]))){$("#backup-status").textContent="The backup contains an invalid data section. Nothing was changed.";return}
  if(!confirm("Restore this full Raven's Nook backup? This will replace the books, calendar events, tasks, important dates, habits, Writing Studio projects, characters, and lore currently saved in this browser."))return;
  try{
    for(const name of arrayKeys)localStorage.setItem(BACKUP_KEYS[name],JSON.stringify(payload.data[name]||[]));
    localStorage.setItem(BACKUP_KEYS.timeFormat,payload.data.timeFormat==="24"?"24":"12");
    books=load();reading=loadKey(READING_KEY);challenges=loadKey(CHALLENGE_KEY);render();
    $("#backup-status").textContent="Backup restored. Your Book Library has been refreshed. Reload the other sections if they are already open.";
  }catch(error){$("#backup-status").textContent="The backup could not be fully restored. Check available browser storage and try again."}
}
function renderBooks(){const q=$("#book-search").value.toLowerCase(),status=$("#filter-status").value,shelf=$("#filter-shelf").value,owned=$("#filter-owned").value,sort=$("#sort-books").value;let list=books.filter(b=>(status==="All"||b.status===status)&&(shelf==="All"||(b.shelf||"Main Library")===shelf)&&(owned==="All"||(b.owned||"No")===owned)&&[b.title,b.author,b.series,b.genre,b.theme].join(" ").toLowerCase().includes(q));list.sort((a,b)=>sort==="match"?(Number(b.match)||0)-(Number(a.match)||0):sort==="rating"?(Number(b.rating)||0)-(Number(a.rating)||0):sort==="author"?(a.author||"").localeCompare(b.author||""):sort==="status"?(a.status||"").localeCompare(b.status||""):(a.title||"").localeCompare(b.title||""));$("#result-count").textContent=`${list.length} ${list.length===1?"book":"books"}`;$("#book-list").innerHTML=list.length?list.map(b=>{const detail=[b.author,b.series?`Series: ${b.series}`:"",b.seriesStatus?`Series ${b.seriesStatus}`:"",b.seriesOrder?`Book #${b.seriesOrder}`:"",b.genre,b.theme,b.match?`Kat Match: ${b.match}%`:"",b.score?`Kat Score: ${b.score}/10`:"",b.rating?`Your rating: ${b.rating}/10`:"",b.owned==="Yes"?`Owned${b.platform?` · ${b.platform}`:""}`:"",b.format,b.romance?`Romance: ${b.romance}`:"",b.spice?`Spice: ${b.spice}/5`:"",b.slowBurn?`Slow burn: ${b.slowBurn}`:"",b.political?`Political intrigue: ${b.political}`:"",b.worldbuilding].filter(Boolean).join(" · ");return `<article class="book-card"><div class="book-card-content"><div class="book-title-line"><h3>${esc(b.title)}</h3><span class="status-pill">${esc(b.status||"To Read")}</span></div><p class="book-detail">${esc(detail)}</p>${b.notes?`<p class="book-notes">${esc(b.notes)}</p>`:""}<div class="book-badges"><span>${esc(b.shelf||"Main Library")}</span>${Number(b.match)>=75?'<span class="gold-badge">Kat Match 75%+</span>':""}</div></div><div class="book-actions"><button type="button" data-track="${esc(b.id)}">${reading.some(r=>r.bookId===b.id)?"Open tracker":"Track reading"}</button><button type="button" data-edit="${esc(b.id)}">Edit</button><button type="button" data-delete="${esc(b.id)}">Delete</button></div></article>`}).join(""):'<p class="empty-state">No books match those filters. Try another shelf or add a story. ✧</p>'}
function renderSeries(){const groups=new Map();books.filter(b=>(b.series||"").trim()).forEach(b=>{const k=b.series.trim();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)});const names=[...groups.keys()].sort((a,b)=>a.localeCompare(b));$("#series-list").innerHTML=names.length?names.map(name=>{const list=groups.get(name).sort((a,b)=>(Number(a.seriesOrder)||9999)-(Number(b.seriesOrder)||9999)||(a.title||"").localeCompare(b.title||""));const state=[...new Set(list.map(x=>x.seriesStatus).filter(Boolean))].join(" · ");return `<article class="series-card"><div class="series-card-head"><div><p class="eyebrow small">SERIES COLLECTION</p><h3>${esc(name)}</h3><p>${list.length} ${list.length===1?"book":"books"}${state?` · ${esc(state)}`:""}</p></div><span class="series-count">${list.length}</span></div><ol>${list.map((b,i)=>`<li><span>${esc(b.seriesOrder||i+1)}</span><div><strong>${esc(b.title)}</strong><small>${esc(b.author||"")} · ${esc(b.status||"To Read")}</small></div><button type="button" data-edit="${esc(b.id)}">Edit</button></li>`).join("")}</ol></article>`}).join(""):'<p class="empty-state">No series yet. Add a series name to a book and it will gather here. ✧</p>'}

function recordFor(bookId){return reading.find(r=>r.bookId===bookId)}
function beginTracking(book){
  if(!book)return;
  let r=recordFor(book.id);
  if(!r){
    const status=book.status==="Finished"?"Finished":book.status==="Currently Reading"?"Currently Reading":"Up Next";
    r={id:id(),bookId:book.id,status,currentPage:0,totalPages:0,currentChapter:"",startedAt:status==="Up Next"?"":new Date().toISOString().slice(0,10),finishedAt:status==="Finished"?new Date().toISOString().slice(0,10):"",journal:{firstImpressions:"",thoughts:"",quotes:"",characters:"",moments:"",theories:"",screams:"",finalReview:"",rating:""},updatedAt:new Date().toISOString()};
    reading.unshift(r);localStorage.setItem(READING_KEY,JSON.stringify(reading));
  }
  switchTab("reading");renderReading();
}
function switchTab(tab){
  activeTab=tab;
  document.querySelectorAll("[data-library-tab]").forEach(x=>x.classList.toggle("active",x.dataset.libraryTab===tab));
  $("#books-view").classList.toggle("hidden",tab!=="books");
  $("#reading-view").classList.toggle("hidden",tab!=="reading");
  $("#series-view").classList.toggle("hidden",tab!=="series");
  if(tab==="series")renderSeries();if(tab==="reading")renderReading();
}
function dateLabel(value){if(!value)return "Not set";const d=new Date(value+"T12:00:00");return isNaN(d)?value:d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function readingProgress(r){const total=Number(r.totalPages)||0,current=Number(r.currentPage)||0;return total?Math.max(0,Math.min(100,Math.round(current/total*100))):0}
function renderReading(){
  if(!$("#reading-view"))return;
  const tracked=reading.map(r=>({r,b:books.find(b=>b.id===r.bookId)})).filter(x=>x.b);
  const finished=tracked.filter(x=>x.r.status==="Finished").length;
  const current=tracked.filter(x=>x.r.status==="Currently Reading").length;
  const pages=tracked.filter(x=>x.r.status!=="DNF").reduce((n,x)=>n+(Number(x.r.currentPage)||0),0);
  const year=new Date().getFullYear();
  const annual=challenges.find(c=>c.type==="Annual"&&(!c.startDate||c.startDate.slice(0,4)===String(year)))||null;
  $("#rn-stat-reading").textContent=current;$("#rn-stat-finished").textContent=finished;
  $("#rn-stat-pages").textContent=pages.toLocaleString();
  $("#rn-stat-goal").textContent=annual?`${finished} / ${Number(annual.target)||52}`:`${finished} / 52`;
  const filter=$("#rn-shelf-filter").value;
  const shown=tracked.filter(x=>filter==="all"||x.r.status===filter);
  $("#rn-reading-list").innerHTML=shown.length?shown.map(({r,b})=>{
    const p=readingProgress(r),j=r.journal||{};
    return `<article class="rn-reading-card" data-reading-card="${esc(r.id)}">
      <div class="rn-reading-card-head"><div><h4>${esc(b.title)}</h4><p class="rn-reading-author">${esc(b.author||"Author not specified")} · ${esc(r.status)}</p></div>
      <div class="rn-reading-actions"><button type="button" data-reading-edit="${esc(r.id)}">Update progress</button><button type="button" data-journal-toggle="${esc(r.id)}">Book journal</button></div></div>
      ${r.status!=="DNF"?`<div class="rn-reading-progress"><div class="progress-track"><span style="width:${p}%"></span></div><small>${r.totalPages?`${p}% · ${Number(r.currentPage)||0}/${Number(r.totalPages)} pages`:(r.currentChapter?`Chapter ${esc(r.currentChapter)}`:"Progress not entered")}</small></div>`:""}
      <p class="rn-reading-meta">${r.startedAt?`Started ${dateLabel(r.startedAt)}`:"Not started"}${r.finishedAt?` · Finished ${dateLabel(r.finishedAt)}`:""}${r.status==="DNF"&&r.dnfReason?` · ${esc(r.dnfReason)}`:""}</p>
      <form class="rn-edit-form hidden" data-progress-form="${esc(r.id)}">
        <div class="rn-form-grid">
          <label>Reading status<select name="status">${["Up Next","Currently Reading","Paused","Finished","DNF"].map(s=>`<option${r.status===s?" selected":""}>${s}</option>`).join("")}</select></label>
          <label>Date started<input name="startedAt" type="date" value="${esc(r.startedAt||"")}"></label>
          <label>Current page<input name="currentPage" type="number" min="0" step="1" value="${Number(r.currentPage)||0}"></label>
          <label>Total pages<input name="totalPages" type="number" min="0" step="1" value="${Number(r.totalPages)||0}"></label>
          <label>Current chapter (optional)<input name="currentChapter" maxlength="80" value="${esc(r.currentChapter||"")}"></label>
          <label>Date finished<input name="finishedAt" type="date" value="${esc(r.finishedAt||"")}"></label>
          <label class="rn-wide">DNF reason / progress note<textarea name="dnfReason" rows="2">${esc(r.dnfReason||"")}</textarea></label>
        </div><div class="form-actions"><button type="button" class="subtle-button" data-progress-cancel="${esc(r.id)}">Cancel</button><button type="submit" class="gold-button">Save progress</button></div>
      </form>
      <form class="rn-edit-form rn-journal hidden" data-journal-form="${esc(r.id)}">
        <h5>✧ A few thoughts between the pages</h5>
        <div class="rn-journal-fields">
          <label>First impressions<textarea name="firstImpressions">${esc(j.firstImpressions||"")}</textarea></label>
          <label>Reading thoughts<textarea name="thoughts">${esc(j.thoughts||"")}</textarea></label>
          <label>Favorite quotes<textarea name="quotes">${esc(j.quotes||"")}</textarea></label>
          <label>Characters<textarea name="characters">${esc(j.characters||"")}</textarea></label>
          <label>Favorite moments<textarea name="moments">${esc(j.moments||"")}</textarea></label>
          <label>Predictions & theories<textarea name="theories">${esc(j.theories||"")}</textarea></label>
          <label class="wide">Things I need to scream about<textarea name="screams">${esc(j.screams||"")}</textarea></label>
          <label class="wide">Final review<textarea name="finalReview">${esc(j.finalReview||"")}</textarea></label>
          <label>Personal rating (1–10)<input name="rating" type="number" min="1" max="10" step="0.1" value="${esc(j.rating||"")}"></label>
        </div><div class="form-actions"><button type="button" class="subtle-button" data-journal-cancel="${esc(r.id)}">Close</button><button type="submit" class="gold-button">Save journal</button></div>
      </form>
    </article>`;
  }).join(""):'<p class="rn-empty">No books on this shelf yet. Choose “Track reading” from a book in your Book Library to bring it here.</p>';
  $("#rn-challenges").innerHTML=challenges.length?challenges.map(c=>{
    const target=Math.max(1,Number(c.target)||1),count=c.goalType==="pages"?pages:finished,p=Math.min(100,Math.round(count/target*100));
    return `<article class="rn-challenge-card"><div class="rn-reading-card-head"><div><p class="eyebrow small">${esc(c.type||"CUSTOM CHALLENGE")}</p><h4>${esc(c.name)}</h4></div><strong>${count}/${target}</strong></div><div class="rn-reading-progress"><div class="progress-track"><span style="width:${p}%"></span></div><small>${p}%</small></div>${c.description?`<p>${esc(c.description)}</p>`:""}<p class="rn-small-note">${dateLabel(c.startDate)} – ${dateLabel(c.endDate)} · ${c.goalType==="pages"?"Pages read":"Books finished"}</p><div class="rn-challenge-actions"><button type="button" data-challenge-edit="${esc(c.id)}">Edit</button><button type="button" data-challenge-delete="${esc(c.id)}">Delete</button></div></article>`;
  }).join(""):'<p class="rn-empty">Your challenges will live here. Add an annual goal, a genre challenge, or something entirely your own.</p>';
}
function openChallenge(c){
  const f=$("#rn-challenge-form");f.reset();f.elements.id.value=c?.id||"";
  if(c)for(const [k,v] of Object.entries(c)){if(f.elements.namedItem(k))f.elements.namedItem(k).value=v??""}
  $("#rn-add-challenge").classList.add("hidden");f.classList.remove("hidden");f.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function closeChallenge(){$("#rn-challenge-form").reset();$("#rn-challenge-form").classList.add("hidden");$("#rn-add-challenge").classList.remove("hidden")}
function render(){renderStats();renderReadingProgress();renderBooks();if(activeTab==="series")renderSeries();if(activeTab==="reading")renderReading()}
$("#add-book-button").addEventListener("click",()=>openForm());$("#cancel-book").addEventListener("click",closeForm);
form.addEventListener("submit",e=>{e.preventDefault();const v=values();if(!v.title)return;const index=books.findIndex(b=>b.id===v.id);if(index>=0)books[index]={...books[index],...v};else books.unshift({...v,id:id()});closeForm();save()});
$("#book-list").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const b=books.find(x=>x.id===edit.dataset.edit);if(b)openForm(b)}if(del){const b=books.find(x=>x.id===del.dataset.delete);if(b&&confirm(`Delete “${b.title}” from your library?`)){books=books.filter(x=>x.id!==b.id);save()}}});
$("#series-list").addEventListener("click",e=>{const b=e.target.closest("[data-edit]");if(b){const book=books.find(x=>x.id===b.dataset.edit);if(book)openForm(book)}});
["book-search","filter-status","filter-shelf","filter-owned","sort-books"].forEach(id=>$("#"+id).addEventListener(id==="book-search"?"input":"change",renderBooks));
document.querySelectorAll("[data-library-tab]").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.libraryTab)));
$("#export-backup").addEventListener("click",exportBackup);
$("#restore-backup").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];restoreBackup(file);e.target.value=""});

$("#book-list").addEventListener("click",e=>{
  const track=e.target.closest("[data-track]");
  if(track){beginTracking(books.find(b=>b.id===track.dataset.track));return;}
});
$("#rn-shelf-filter").addEventListener("change",renderReading);
$("#rn-add-challenge").addEventListener("click",()=>openChallenge());
$("#rn-cancel-challenge").addEventListener("click",closeChallenge);
$("#rn-challenge-form").addEventListener("submit",e=>{
  e.preventDefault();const f=e.currentTarget,fd=new FormData(f),v=Object.fromEntries(fd.entries());
  const entry={...v,target:Math.max(1,Number(v.target)||1),updatedAt:new Date().toISOString()};
  if(entry.id){const i=challenges.findIndex(c=>c.id===entry.id);if(i>=0)challenges[i]={...challenges[i],...entry};}
  else{entry.id=id();challenges.unshift(entry);}
  closeChallenge();saveChallenges();
});
$("#rn-challenges").addEventListener("click",e=>{
  const edit=e.target.closest("[data-challenge-edit]"),del=e.target.closest("[data-challenge-delete]");
  if(edit){openChallenge(challenges.find(c=>c.id===edit.dataset.challengeEdit));return;}
  if(del){const c=challenges.find(x=>x.id===del.dataset.challengeDelete);if(c&&confirm(`Delete the challenge “${c.name}”?`)){challenges=challenges.filter(x=>x.id!==c.id);saveChallenges();}}
});
$("#rn-reading-list").addEventListener("click",e=>{
  const edit=e.target.closest("[data-reading-edit]"),cancel=e.target.closest("[data-progress-cancel]"),jt=e.target.closest("[data-journal-toggle]"),jc=e.target.closest("[data-journal-cancel]");
  if(edit){const f=$(`[data-progress-form="${CSS.escape(edit.dataset.readingEdit)}"]`);if(f)f.classList.toggle("hidden");return;}
  if(cancel){const f=$(`[data-progress-form="${CSS.escape(cancel.dataset.progressCancel)}"]`);if(f)f.classList.add("hidden");return;}
  if(jt){const f=$(`[data-journal-form="${CSS.escape(jt.dataset.journalToggle)}"]`);if(f)f.classList.toggle("hidden");return;}
  if(jc){const f=$(`[data-journal-form="${CSS.escape(jc.dataset.journalCancel)}"]`);if(f)f.classList.add("hidden");}
});
$("#rn-reading-list").addEventListener("submit",e=>{
  const pf=e.target.closest("[data-progress-form]"),jf=e.target.closest("[data-journal-form]");
  if(pf){
    e.preventDefault();const r=reading.find(x=>x.id===pf.dataset.progressForm);if(!r)return;
    const fd=new FormData(pf);for(const k of ["status","startedAt","finishedAt","currentChapter","dnfReason"])r[k]=String(fd.get(k)||"").trim();
    r.currentPage=Math.max(0,Number(fd.get("currentPage"))||0);r.totalPages=Math.max(0,Number(fd.get("totalPages"))||0);
    if(r.status==="Finished"&&!r.finishedAt)r.finishedAt=new Date().toISOString().slice(0,10);
    if(r.status!=="Finished")r.finishedAt="";
    r.updatedAt=new Date().toISOString();
    const b=books.find(x=>x.id===r.bookId);
    if(b&&(r.status==="Finished"||r.status==="Currently Reading"||r.status==="Up Next")){b.status=r.status==="Up Next"?"To Read":r.status;localStorage.setItem(KEY,JSON.stringify(books));}
    saveReading();
  } else if(jf){
    e.preventDefault();const r=reading.find(x=>x.id===jf.dataset.journalForm);if(!r)return;
    const fd=new FormData(jf);r.journal=r.journal||{};
    for(const [k,v] of fd.entries())r.journal[k]=String(v||"").trim();
    r.updatedAt=new Date().toISOString();saveReading();
  }
});

render();
})();