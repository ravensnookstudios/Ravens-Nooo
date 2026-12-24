(()=>{'use strict';
const KEY='ravensNook.layout.order.v1',path=location.pathname.split('/').pop()||'index.html';
const configs={
'index.html':[{name:'Home screen sections',selector:'.spaces',items:'.space-card'}],
'college.html':[{name:'College dashboard panels',selector:'#c-dashboard',items:'.c-columns'},{name:'College planner tabs',selector:'.c-tabs',items:'button'}],
'witch.html':[{name:'Witch’s Corner views',selector:'.w-tabs',items:'button'}],
'characters.html':[{name:'Character Atelier sections',selector:'.atelier-shell',items:'#atelier-dashboard,.lore-section'}],
'calendar.html':[{name:'Calendar sections',selector:'.calendar-shell',items:'.dashboard-panel,#calendar-section,#agenda-section,#tasks-section,#habit-section'}],
'household.html':[{name:'Household dashboard cards',selector:'.hh-dash-grid',items:'.hh-dash-card'},{name:'Household areas',selector:'.hh-shell',items:'.hh-panel'}],
'writing.html':[{name:'Writing workspace panels',selector:'#workspace',items:'.workspace-panel'}]
};
function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}}
function save(v){localStorage.setItem(KEY,JSON.stringify(v))}
function children(container,selector){return [...container.querySelectorAll(':scope > '+selector)].filter(x=>!x.classList.contains('layout-controls'))}
function apply(container,selector,order){const nodes=children(container,selector),map=new Map(nodes.map((n,i)=>[n.dataset.layoutId||String(i),n]));order.forEach(id=>{const n=map.get(id);if(n)container.appendChild(n)})}
function setup(){const defs=configs[path]||[];defs.forEach((cfg,ci)=>{const container=document.querySelector(cfg.selector);if(!container)return;let nodes=children(container,cfg.items);if(nodes.length<2)return;nodes.forEach((n,i)=>{n.dataset.layoutId=n.dataset.layoutId||`${ci}-${i}`});const all=read(),key=path+'::'+cfg.name,order=all[key];if(order)apply(container,cfg.items,order);nodes=children(container,cfg.items);
const bar=document.createElement('div');bar.className='layout-controls';bar.innerHTML=`<span>Arrange ${cfg.name.toLowerCase()}</span><button type="button" data-layout-reset="${ci}" title="Restore original order">Reset</button>`;container.parentNode.insertBefore(bar,container);
nodes.forEach((node,i)=>{node.draggable=true;node.classList.add('layout-item');const tools=document.createElement('div');tools.className='layout-item-tools';tools.innerHTML=`<span aria-hidden="true">↕</span><button type="button" aria-label="Move up" data-move="-1">↑</button><button type="button" aria-label="Move down" data-move="1">↓</button>`;node.prepend(tools);tools.querySelectorAll('button').forEach(b=>b.onclick=()=>{const next=i+Number(b.dataset.move);const current=children(container,cfg.items);if(next<0||next>=current.length)return;if(b.dataset.move==='-1')container.insertBefore(node,current[next]);else container.insertBefore(current[next],node);persist()});node.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',node.dataset.layoutId);node.classList.add('layout-dragging')});node.addEventListener('dragend',()=>node.classList.remove('layout-dragging'));node.addEventListener('dragover',e=>e.preventDefault());node.addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain'),drag=nodes.find(n=>n.dataset.layoutId===id);if(drag&&drag!==node){container.insertBefore(drag,node);persist()}})});
function persist(){const v=read();v[key]=children(container,cfg.items).map(n=>n.dataset.layoutId);save(v)}
bar.querySelector('button').onclick=()=>{const v=read();delete v[key];save(v);location.reload()};
});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();