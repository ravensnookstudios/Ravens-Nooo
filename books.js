(() => {"use strict";
const KEY="ravensNook.books.v1";const $=s=>document.querySelector(s);const form=$("#book-form");let books=load();let activeTab="books";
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
  readingRecords:"ravensNook.reading.records.v1",
  readingChallenges:"ravensNook.reading.challenges.v1",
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
    books=load();render();
    $("#backup-status").textContent="Backup restored. Your Book Library has been refreshed. Reload the other sections if they are already open.";
  }catch(error){$("#backup-status").textContent="The backup could not be fully restored. Check available browser storage and try again."}
}
function renderBooks(){const q=$("#book-search").value.toLowerCase(),status=$("#filter-status").value,shelf=$("#filter-shelf").value,owned=$("#filter-owned").value,sort=$("#sort-books").value;let list=books.filter(b=>(status==="All"||b.status===status)&&(shelf==="All"||(b.shelf||"Main Library")===shelf)&&(owned==="All"||(b.owned||"No")===owned)&&[b.title,b.author,b.series,b.genre,b.theme].join(" ").toLowerCase().includes(q));list.sort((a,b)=>sort==="match"?(Number(b.match)||0)-(Number(a.match)||0):sort==="rating"?(Number(b.rating)||0)-(Number(a.rating)||0):sort==="author"?(a.author||"").localeCompare(b.author||""):sort==="status"?(a.status||"").localeCompare(b.status||""):(a.title||"").localeCompare(b.title||""));$("#result-count").textContent=`${list.length} ${list.length===1?"book":"books"}`;$("#book-list").innerHTML=list.length?list.map(b=>{const detail=[b.author,b.series?`Series: ${b.series}`:"",b.seriesStatus?`Series ${b.seriesStatus}`:"",b.seriesOrder?`Book #${b.seriesOrder}`:"",b.genre,b.theme,b.match?`Kat Match: ${b.match}%`:"",b.score?`Kat Score: ${b.score}/10`:"",b.rating?`Your rating: ${b.rating}/10`:"",b.owned==="Yes"?`Owned${b.platform?` · ${b.platform}`:""}`:"",b.format,b.romance?`Romance: ${b.romance}`:"",b.spice?`Spice: ${b.spice}/5`:"",b.slowBurn?`Slow burn: ${b.slowBurn}`:"",b.political?`Political intrigue: ${b.political}`:"",b.worldbuilding].filter(Boolean).join(" · ");return `<article class="book-card"><div class="book-card-content"><div class="book-title-line"><h3>${esc(b.title)}</h3><span class="status-pill">${esc(b.status||"To Read")}</span></div><p class="book-detail">${esc(detail)}</p>${b.notes?`<p class="book-notes">${esc(b.notes)}</p>`:""}<div class="book-badges"><span>${esc(b.shelf||"Main Library")}</span>${Number(b.match)>=75?'<span class="gold-badge">Kat Match 75%+</span>':""}</div></div><div class="book-actions"><button type="button" data-track="${esc(b.id)}">Track reading</button><button type="button" data-edit="${esc(b.id)}">Edit</button><button type="button" data-delete="${esc(b.id)}">Delete</button></div></article>`}).join(""):'<p class="empty-state">No books match those filters. Try another shelf or add a story. ✧</p>'}
function renderSeries(){const groups=new Map();books.filter(b=>(b.series||"").trim()).forEach(b=>{const k=b.series.trim();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)});const names=[...groups.keys()].sort((a,b)=>a.localeCompare(b));$("#series-list").innerHTML=names.length?names.map(name=>{const list=groups.get(name).sort((a,b)=>(Number(a.seriesOrder)||9999)-(Number(b.seriesOrder)||9999)||(a.title||"").localeCompare(b.title||""));const state=[...new Set(list.map(x=>x.seriesStatus).filter(Boolean))].join(" · ");return `<article class="series-card"><div class="series-card-head"><div><p class="eyebrow small">SERIES COLLECTION</p><h3>${esc(name)}</h3><p>${list.length} ${list.length===1?"book":"books"}${state?` · ${esc(state)}`:""}</p></div><span class="series-count">${list.length}</span></div><ol>${list.map((b,i)=>`<li><span>${esc(b.seriesOrder||i+1)}</span><div><strong>${esc(b.title)}</strong><small>${esc(b.author||"")} · ${esc(b.status||"To Read")}</small></div><button type="button" data-edit="${esc(b.id)}">Edit</button></li>`).join("")}</ol></article>`}).join(""):'<p class="empty-state">No series yet. Add a series name to a book and it will gather here. ✧</p>'}
function render(){renderStats();renderReadingProgress();renderBooks();if(activeTab==="series")renderSeries()}
$("#add-book-button").addEventListener("click",()=>openForm());$("#cancel-book").addEventListener("click",closeForm);
form.addEventListener("submit",e=>{e.preventDefault();const v=values();if(!v.title)return;const index=books.findIndex(b=>b.id===v.id);if(index>=0)books[index]={...books[index],...v};else books.unshift({...v,id:id()});closeForm();save()});
$("#book-list").addEventListener("click",e=>{
const track=e.target.closest("[data-track]");
if(track){const b=books.find(x=>x.id===track.dataset.track);if(b){let r;try{r=JSON.parse(localStorage.getItem("ravensNook.reading.records.v1")||"[]")}catch{r=[]}if(!Array.isArray(r))r=[];if(!r.some(x=>x.bookId===b.id)){const status=b.status==="Finished"?"Finished":b.status==="Currently Reading"?"Currently Reading":"Up Next";r.unshift({id:id(),bookId:b.id,status,currentPage:0,totalPages:0,currentChapter:"",startedAt:status==="Up Next"?"":new Date().toISOString().slice(0,10),finishedAt:status==="Finished"?new Date().toISOString().slice(0,10):"",journal:{},updatedAt:new Date().toISOString()});localStorage.setItem("ravensNook.reading.records.v1",JSON.stringify(r));}location.href="reading-nook.html";}return;}
const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const b=books.find(x=>x.id===edit.dataset.edit);if(b)openForm(b)}if(del){const b=books.find(x=>x.id===del.dataset.delete);if(b&&confirm(`Delete “${b.title}” from your library?`)){books=books.filter(x=>x.id!==b.id);save()}}});
$("#series-list").addEventListener("click",e=>{const b=e.target.closest("[data-edit]");if(b){const book=books.find(x=>x.id===b.dataset.edit);if(book)openForm(book)}});
["book-search","filter-status","filter-shelf","filter-owned","sort-books"].forEach(id=>$("#"+id).addEventListener(id==="book-search"?"input":"change",renderBooks));
document.querySelectorAll("[data-library-tab]").forEach(btn=>btn.addEventListener("click",()=>{activeTab=btn.dataset.libraryTab;document.querySelectorAll("[data-library-tab]").forEach(x=>x.classList.toggle("active",x===btn));$("#books-view").classList.toggle("hidden",activeTab!=="books");$("#series-view").classList.toggle("hidden",activeTab!=="series");if(activeTab==="series")renderSeries()}));
$("#export-backup").addEventListener("click",exportBackup);
$("#restore-backup").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];restoreBackup(file);e.target.value=""});
render();
})();