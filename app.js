/* Yoga flow practice: app logic. Needs data.js loaded first; config.js and supabase-js are optional (without them it runs on this device only). */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=p=>p+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const ICONS={heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z"/>',heartOn:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z" fill="currentColor"/>',plus:'<path d="M12 5v14M5 12h14"/>',play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',next:'<path d="M6 5l9 7-9 7zM18 5v14"/>',prev:'<path d="M18 5l-9 7 9 7zM6 5v14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',home:'<path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',sun:'<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',moon:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3.5"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',flow:'<path d="M3 15c3-8 6-8 9 0s6 8 9 0"/>',routine:'<path d="M5 6h14M5 12h14M5 18h9"/>',history:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',vol:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9c1.3 1.5 1.3 4.5 0 6"/>',mute:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9.5l4 5M20 9.5l-4 5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',copy:'<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 012-2h9"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;
const {POS,AREAS,CATS,mv,BF,BR}=window.YOGA_DATA;  /* built-in content lives in data.js */

const BF_IDS=new Set(BF.map(f=>f.id)),BR_IDS=new Set(BR.map(r=>r.id));

/* ---------- store: saves to the viewer's account when available, else this device ---------- */
const KEYS=['flows','routines','history','prefs'],LS='yoga-flow-practice-v1';
const ST={mode:'local',col:null,dl:null,local:{flows:new Map(),routines:new Map(),history:new Map(),prefs:new Map()},d:null};
ST.d=ST.local;
try{const o=JSON.parse(localStorage.getItem(LS)||'{}');for(const k of KEYS)for(const x of(o[k]||[]))ST.local[k].set(x.id,x)}catch(e){}
const lsSave=()=>{try{const o={};for(const k of KEYS)o[k]=[...ST.local[k].values()];localStorage.setItem(LS,JSON.stringify(o))}catch(e){}};
const clone=o=>JSON.parse(JSON.stringify(o));
const strip=o=>{const c=clone(o);delete c.builtin;delete c.builtinOverride;return c};
async function put(kind,obj){
  const o=strip(obj);o.updatedAt=Date.now();ST.d[kind].set(o.id,o);scheduleRender();
  if(ST.mode==='cloud'){try{await cloudWrite(kind,o)}catch(e){toast('Could not save to your account. Try again.')}}else lsSave();
  scheduleRender();return o;}
async function del(kind,id){
  const builtin=(kind==='flows'?BF_IDS:kind==='routines'?BR_IDS:new Set()).has(id);
  if(builtin)return put(kind,{id,deleted:true});
  ST.d[kind].delete(id);
  if(ST.mode==='cloud'){try{await cloudWrite(kind,null,id)}catch(e){toast('Could not delete from your account.')}}else lsSave();
  scheduleRender();}
const byName=(a,b)=>a.name.localeCompare(b.name);
const flowOrder=(a,b)=>((a.kind==='transition')-(b.kind==='transition'))||((a.category==='Pose')-(b.category==='Pose'))||byName(a,b);
function allFlows(){const m=new Map(BF.map(f=>[f.id,f]));for(const[id,f]of ST.d.flows){if(f.deleted)m.delete(id);else m.set(id,Object.assign({builtin:BF_IDS.has(id)},f))}return[...m.values()].sort(flowOrder)}
function allRoutines(){const m=new Map(BR.map(r=>[r.id,r]));for(const[id,r]of ST.d.routines){if(r.deleted)m.delete(id);else m.set(id,Object.assign({builtin:BR_IDS.has(id)},r))}return[...m.values()].sort(byName)}
const flowById=id=>allFlows().find(f=>f.id===id);
const history=()=>[...ST.d.history.values()].sort((a,b)=>String(b.endedAt).localeCompare(String(a.endedAt)));
const EQUIP=['Block','Strap','Bolster','Blanket','Wall','Chair'];
const PREF_DEF={paused:{s:null},settings:{voice:'name',breath:'off',breathIn:4,breathOut:6,checkin:'both',wake:true,pace:1,palette:''},goals:{sessions:0,minutes:0},favs:{flows:[],routines:[]}};
const getPref=id=>Object.assign({},PREF_DEF[id],ST.d.prefs.get(id)||{});
const setPref=(id,patch)=>put('prefs',Object.assign({},getPref(id),patch,{id}));
const isFav=(k,id)=>(getPref('favs')[k]||[]).includes(id);
function toggleFav(k,id){const a=(getPref('favs')[k]||[]).slice(),i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);setPref('favs',{[k]:a})}
const favBtn=(k,id,name)=>`<button class="favb" type="button" data-act="fav" data-id="${esc(id)}" aria-pressed="${isFav(k,id)}" aria-label="Favourite: ${esc(name)}">${ic(isFav(k,id)?'heartOn':'heart')}</button>`;

/* ---------- helpers ---------- */
const flowSecs=f=>(f.moves||[]).reduce((n,m)=>n+(+m.secs||0)*(m.sides?2:1),0);
const routineFlows=r=>(r.items||[]).map(i=>flowById(i.flowId)).filter(Boolean);
const routineSecs=r=>routineFlows(r).reduce((n,f)=>n+flowSecs(f),0);
const fmtDur=s=>s<60?s+' sec':Math.max(1,Math.round(s/60))+' min';
const clock=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const norm=s=>String(s||'').trim().toLowerCase();
const posHtml=f=>`<span class="pp">${posIcon(f.start)}<b>${esc(f.start||'Any')}</b></span>${ic('arrow')}<span class="pp">${posIcon(f.end)}<b>${esc(f.end||'Any')}</b></span>`;
let toastT;
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3200)}
let rq=0;function scheduleRender(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;renderAll()})}
const dayKey=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- position figures and body map ---------- */
const PF={
  standing:'<circle cx="24" cy="7" r="3.4" fill="currentColor" stroke="none"/><path d="M24 11V24M24 14L17 22M24 14L31 22M24 24L20 36M24 24L28 36"/>',
  seated:'<circle cx="24" cy="10" r="3.4" fill="currentColor" stroke="none"/><path d="M24 14V28M24 17L17 27M24 17L31 27M24 28L12 35H36Z"/>',
  kneeling:'<circle cx="22" cy="8" r="3.4" fill="currentColor" stroke="none"/><path d="M22 12V25L29 35M29 35L15 36M22 15L17 23"/>',
  tabletop:'<circle cx="38" cy="15" r="3.4" fill="currentColor" stroke="none"/><path d="M12 19L33 18M33 18V35M12 19V35M12 35H5"/>',
  child:'<circle cx="33" cy="29" r="3.4" fill="currentColor" stroke="none"/><path d="M11 27L28 30M28 30L43 35M11 27L16 35H7"/>',
  dog:'<circle cx="25" cy="24" r="3.4" fill="currentColor" stroke="none"/><path d="M37 35L28 18L21 8L8 35"/>',
  plank:'<circle cx="38" cy="18" r="3.4" fill="currentColor" stroke="none"/><path d="M6 33L33 20M33 20V35"/>',
  fold:'<circle cx="33" cy="31" r="3.4" fill="currentColor" stroke="none"/><path d="M20 36V17L30 27M30 27L32 36"/>',
  back:'<circle cx="8" cy="31" r="3.4" fill="currentColor" stroke="none"/><path d="M12 34H43M16 34L22 36"/>',
  front:'<circle cx="41" cy="30" r="3.4" fill="currentColor" stroke="none"/><path d="M5 34H37M30 34L24 36"/>'};
const PFMAP={'standing':'standing','mountain':'standing','seated':'seated','cross-legged':'seated','kneeling':'kneeling','tabletop':'tabletop',"child's pose":'child','downward dog':'dog','plank':'plank','forward fold':'fold','lying on back':'back','lying on front':'front'};
const posIcon=p=>{const k=PFMAP[norm(p)];return k?`<svg class="pf" viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 38H46" stroke-width="1" opacity=".35"/>${PF[k]}</svg>`:''};

const BM_NEUTRAL='<circle cx="50" cy="15" r="11"/>';
const BM_SHARED=[
  ['Neck','<rect x="44.5" y="26" width="11" height="10" rx="4"/>'],
  ['Shoulders','<ellipse cx="30" cy="43" rx="10" ry="7"/><ellipse cx="70" cy="43" rx="10" ry="7"/>'],
  ['Arms','<path d="M18 49Q24 45 30 49L28 76L19 76ZM19 78L28 78L26 103L20 103ZM82 49Q76 45 70 49L72 76L81 76ZM81 78L72 78L74 103L80 103Z"/>'],
  ['Wrists','<rect x="19.5" y="104" width="7" height="7" rx="3"/><rect x="73.5" y="104" width="7" height="7" rx="3"/>'],
  ['Hands','<ellipse cx="23" cy="118" rx="4.5" ry="7"/><ellipse cx="77" cy="118" rx="4.5" ry="7"/>'],
  ['Ankles','<rect x="39.5" y="197" width="7" height="7" rx="3"/><rect x="53.5" y="197" width="7" height="7" rx="3"/>'],
  ['Feet','<ellipse cx="41" cy="210" rx="6" ry="4"/><ellipse cx="59" cy="210" rx="6" ry="4"/>']];
const BM_FRONT=[
  ['Chest','<path d="M37 40Q50 35 63 40L62 63Q50 67 38 63Z"/>'],
  ['Core','<path d="M39 65Q50 69 61 65L60 93Q50 97 40 93Z"/>'],
  ['Hips','<path d="M38 95Q50 99 62 95L65 110Q50 116 35 110Z"/>'],
  ['Legs','<path d="M35 112L49 113L48 155L38 155ZM65 112L51 113L52 155L62 155ZM38 158L47 158L46 194L40 194ZM62 158L53 158L54 194L60 194Z"/>']];
const BM_BACK=[
  ['Upper back','<path d="M37 40Q50 36 63 40L61 68Q50 71 39 68Z"/>'],
  ['Spine','<path d="M40 70Q50 73 60 70L61 96Q50 100 39 96Z"/>'],
  ['Glutes','<path d="M37 98Q50 102 63 98L65 118Q50 124 35 118Z"/>'],
  ['Hamstrings','<path d="M36 122L49 122L48 155L38 155ZM64 122L51 122L52 155L62 155Z"/>'],
  ['Calves','<path d="M37 158Q44 156 48 158L46 194L40 194ZM63 158Q56 156 52 158L54 194L60 194Z"/>']];
/* vals: area -> 0..1 intensity (sequential, one hue: surface to accent) */
function bodyMap(vals,labels,hint,none){
  const fb=vals['Full body']||0,lab=labels||{};
  const fill=a=>{const v=Math.min(1,(vals[a]||0)+fb*.4);return v>0?`color-mix(in srgb,var(--accent) ${Math.round(18+82*v)}%,var(--surface2))`:'var(--surface2)'};
  const view=(dx,regs,label)=>`<g transform="translate(${dx} 0)"><g style="fill:var(--surface2)">${BM_NEUTRAL}</g>${[...BM_SHARED,...regs].map(([a,sh])=>`<g class="bmr" data-area="${esc(a)}" style="fill:${fill(a)}"><title>${esc(a)}${lab[a]?': '+esc(lab[a]):''}</title>${sh}</g>`).join('')}<text x="50" y="227" text-anchor="middle" font-size="10" style="fill:var(--ink2);stroke:none">${label}</text></g>`;
  const names=Object.keys(vals).filter(a=>vals[a]>0).join(', ').toLowerCase();
  return `<div class="bmw" data-hint="${esc(hint||'')}" data-none="${esc(none||'')}" data-l="${esc(JSON.stringify(lab))}"><svg class="bm" viewBox="0 0 220 232" role="img" aria-label="Body areas${names?': '+esc(names):''}" style="stroke:var(--bg);stroke-width:1" stroke-linejoin="round">${view(0,BM_FRONT,'Front')}${view(120,BM_BACK,'Back')}</svg><div class="bmcap" aria-live="polite">${esc(hint||'')}</div></div>`}
const minLabels=o=>Object.fromEntries(Object.entries(o).map(([a,sc])=>[a,Math.max(1,Math.round(sc/60))+' min']));
(()=>{const reset=w=>{w.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));w.querySelector('.bmcap').textContent=w.dataset.hint||''};
  const info=g=>{const w=g.closest('.bmw');if(!w)return;w.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));g.classList.add('hl');
    let l={};try{l=JSON.parse(w.dataset.l||'{}')}catch(e){}const a=g.dataset.area,has=Object.keys(l).length;
    w.querySelector('.bmcap').textContent=a+(l[a]?' · '+l[a]:(has&&w.dataset.none?' · '+w.dataset.none:''))};
  document.addEventListener('mouseover',e=>{const g=e.target.closest&&e.target.closest('.bmr');if(g)info(g)});
  document.addEventListener('mouseout',e=>{const w=e.target.closest&&e.target.closest('.bmw');if(!w)return;const r=e.relatedTarget;if(r&&r.closest&&r.closest('.bmr'))return;reset(w)});
  document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.bmr');if(g){info(g);return}const w=e.target.closest&&e.target.closest('.bmw');if(w)reset(w)})})();
const areaVals=list=>{const o={};(list||[]).forEach(a=>{o[a]=1});return o};

/* ---------- views ---------- */
const V={tab:'flows',q:'',kind:'all',cat:'',area:'',eq:'',fav:false,range:7,wk:'min'};
function renderChip(){const c=$('#chip');c.className='store-chip'+(ST.mode==='cloud'?' cloud':'');c.lastElementChild.textContent=ST.mode==='cloud'?'Synced':'This device';c.title=ST.mode==='cloud'?'Saved to your account':'Saved on this device only'}
function fillSelect(sel,first,vals,cur){const sig=first+'|'+vals.join('|');if(sel.dataset.sig===sig)return;sel.dataset.sig=sig;sel.innerHTML=`<option value="">${esc(first)}</option>`+vals.map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')}
function matches(f,q,kind,cat,area,eq,fav){
  if(kind!=='all'&&f.kind!==kind)return false;if(cat&&f.category!==cat)return false;if(area&&!(f.areas||[]).includes(area))return false;
  if(eq==='No props needed'){if((f.equipment||[]).length)return false}else if(eq&&!(f.equipment||[]).includes(eq))return false;
  if(fav&&!isFav('flows',f.id))return false;
  if(!q)return true;const hay=[f.name,f.description,f.category,f.start,f.end,...(f.tags||[]),...(f.areas||[]),...(f.equipment||[]),...(f.moves||[]).map(m=>m.name)].join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).every(w=>hay.includes(w))}
function flowCard(f){return `<article class="card fc">${favBtn('flows',f.id,f.name)}<button class="fc-main" data-act="open" data-id="${esc(f.id)}"><div class="fc-top"><span class="kind ${esc(f.kind)}">${f.kind==='transition'?'Transition':'Standalone'}</span>${f.category?`<span class="cat">${esc(f.category)}</span>`:''}${f.builtin?'<span class="cat">Starter</span>':''}</div><h3>${esc(f.name)}</h3><div class="pos">${posHtml(f)}</div>${f.description?`<p class="desc">${esc(f.description)}</p>`:''}<div class="meta">${plural((f.moves||[]).length,'movement')} · ${fmtDur(flowSecs(f))}</div><div class="chips">${(f.areas||[]).slice(0,3).map(a=>`<span class="chip">${esc(a)}</span>`).join('')}${(f.equipment||[]).map(a=>`<span class="chip eq">${esc(a)}</span>`).join('')}</div></button><button class="play" data-act="play" data-id="${esc(f.id)}" aria-label="Practise ${esc(f.name)}">${ic('play')}</button></article>`}
function renderFlows(){
  const fl=allFlows();
  fillSelect($('#fCat'),'All categories',[...new Set(fl.map(f=>f.category).filter(Boolean))].sort(),V.cat);
  fillSelect($('#fArea'),'All body areas',AREAS.filter(a=>fl.some(f=>(f.areas||[]).includes(a))),V.area);
  fillSelect($('#fEq'),'Any equipment',['No props needed',...EQUIP.filter(x=>fl.some(f=>(f.equipment||[]).includes(x)))],V.eq);$('#favOnly').setAttribute('aria-pressed',String(V.fav));
  const list=fl.filter(f=>matches(f,V.q,V.kind,V.cat,V.area,V.eq,V.fav)).sort((a,b)=>isFav('flows',b.id)-isFav('flows',a.id));
  $('#flowList').innerHTML=list.length?list.map(flowCard).join(''):`<div class="empty"><h3>${fl.length?'Nothing matches':'No flows yet'}</h3>${fl.length?'Try a different search or clear a filter.':'Tap New flow to add your first one.'}</div>`}
function renderRoutines(){
  const rs=allRoutines();
  $('#routineList').innerHTML=rs.length?rs.map(r=>{const fs=routineFlows(r),miss=(r.items||[]).length-fs.length;
    return `<article class="card fc">${favBtn('routines',r.id,r.name)}<button class="fc-main" data-act="edit" data-id="${esc(r.id)}"><h3>${esc(r.name)}</h3><div class="meta">${plural((r.items||[]).length,'flow')} · ${fmtDur(routineSecs(r))}${miss?` · ${miss} missing`:''}</div><p class="desc">${esc(fs.map(f=>f.name).join(' → '))}</p>${r.notes?`<div class="meta">${esc(r.notes)}</div>`:''}</button><button class="play" data-act="play" data-id="${esc(r.id)}" aria-label="Play ${esc(r.name)}">${ic('play')}</button></article>`}).join(''):`<div class="empty"><h3>No routines yet</h3>Tap New routine, then add flows and transitions from your library.</div>`}
/* ---------- history charts (hand-drawn SVG, theme tokens only) ---------- */
function niceStep(x){const p=Math.pow(10,Math.floor(Math.log10(x))),f=x/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p}
const shortDate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const tbl=(head,rows)=>`<details class="dt"><summary>View as table</summary><div class="dt-w"><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
const topRound=(x,y,w,h,r)=>{r=Math.min(r,w/2,h);return `M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h}Z`};
function weekChart(hs,mode,goal){
  const m0=monday(new Date()),weeks=[];
  for(let i=7;i>=0;i--){const s=new Date(m0);s.setDate(m0.getDate()-i*7);const e=new Date(s);e.setDate(s.getDate()+7);
    const inW=hs.filter(h=>{const t=new Date(h.endedAt).getTime();return t>=s.getTime()&&t<e.getTime()});
    const mins=Math.round(inW.reduce((n,h)=>n+(h.activeSecs||0),0)/60);
    weeks.push({label:i===0?'This wk':shortDate(s),full:'Week of '+shortDate(s),mins,ses:inW.length,v:mode==='min'?mins:inW.length})}
  const W=340,H=176,L=30,Rr=8,T=18,Bm=26,pw=W-L-Rr,ph=H-T-Bm,vals=weeks.map(w=>w.v),mx0=Math.max(...vals,goal||0,1),st=niceStep(mx0/3),mx=Math.ceil(mx0/st-1e-9)*st;
  const y=v=>T+ph-v/mx*ph,bw=pw/weeks.length,bar=Math.min(24,bw*.62),peak=Math.max(...vals);
  let g='';
  for(let v=0;v<=mx+1e-9;v+=st)g+=`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:${v===0?'var(--axis)':'var(--line)'}" stroke-width="1"/><text x="${L-6}" y="${y(v)+3}" text-anchor="end" font-size="10" style="fill:var(--ink2)">${Math.round(v*10)/10}</text>`;
  weeks.forEach((w,i)=>{const cx=L+i*bw+bw/2,last=i===weeks.length-1,h=w.v/mx*ph;
    if(w.v)g+=`<path d="${topRound(cx-bar/2,y(w.v),bar,Math.max(h,2),4)}" style="fill:var(--accent)" fill-opacity="${last?1:.6}"/>`;
    if(w.v&&(last||w.v===peak))g+=`<text x="${cx}" y="${y(w.v)-5}" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">${w.v}</text>`;
    g+=`<text x="${cx}" y="${H-9}" text-anchor="middle" font-size="9" style="fill:var(--ink2)">${esc(w.label)}</text>`;
    g+=`<rect x="${cx-bw/2}" y="${T}" width="${bw}" height="${ph+Bm-8}" fill="transparent" data-tip="${esc(w.full+': '+w.ses+' '+(w.ses===1?'session':'sessions')+', '+w.mins+' min')}" data-tip-for="tipW"><title>${esc(w.full+': '+w.ses+' sessions, '+w.mins+' min')}</title></rect>`});
  if(goal)g+=`<line x1="${L}" x2="${W-Rr}" y1="${y(goal)}" y2="${y(goal)}" style="stroke:var(--ink2)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W-Rr}" y="${y(goal)-5}" text-anchor="end" font-size="10" style="fill:var(--ink2)">Goal ${goal}</text>`;
  const svg=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${mode==='min'?'Minutes':'Sessions'} per week over the last 8 weeks">${g}</svg>`;
  return svg+`<div class="tip" id="tipW">Tap a bar for details</div>`+tbl(['Week','Sessions','Minutes'],weeks.map(w=>[w.full,w.ses,w.mins]))}
function feelChart(hs){
  const rows=hs.filter(h=>h.post&&(h.post.mood||h.post.energy)).slice(0,20).reverse();
  if(rows.length<2)return null;
  const W=340,H=176,L=22,Rr=48,T=12,Bm=28,pw=W-L-Rr,ph=H-T-Bm,n=rows.length,x=i=>L+i/(n-1)*pw,y=v=>T+ph-(v-1)/4*ph;
  let g='';
  for(let v=1;v<=5;v++)g+=`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:${v===1?'var(--axis)':'var(--line)'}" stroke-width="1"/><text x="${L-6}" y="${y(v)+3}" text-anchor="end" font-size="10" style="fill:var(--ink2)">${v}</text>`;
  const series=[['mood','Mood','var(--s1)',0],['energy','Energy','var(--s2)',1]],ends=[];
  series.forEach(([k,lab,col,sh])=>{
    const pts=rows.map((h,i)=>h.post[k]?[x(i),y(h.post[k])]:null);let seg=[];
    const flush=()=>{if(seg.length>1)g+=`<polyline points="${seg.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" style="stroke:${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;seg=[]};
    pts.forEach(p=>{if(p)seg.push(p);else flush()});flush();
    pts.forEach(p=>{if(!p)return;g+=sh===0?`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" style="fill:${col};stroke:var(--bg)" stroke-width="2"/>`:`<rect x="${(p[0]-3.5).toFixed(1)}" y="${(p[1]-3.5).toFixed(1)}" width="7" height="7" style="fill:${col};stroke:var(--bg)" stroke-width="2" transform="rotate(45 ${p[0].toFixed(1)} ${p[1].toFixed(1)})"/>`});
    const lp=[...pts].reverse().find(Boolean);if(lp)ends.push({lab,y:lp[1]})});
  ends.sort((a,b)=>a.y-b.y);if(ends.length===2&&ends[1].y-ends[0].y<12){const mid=(ends[0].y+ends[1].y)/2;ends[0].y=mid-6;ends[1].y=mid+6}
  ends.forEach(e=>{g+=`<text x="${W-Rr+8}" y="${e.y+3}" font-size="10" font-weight="700" style="fill:var(--ink)">${e.lab}</text>`});
  g+=`<text x="${L}" y="${H-8}" font-size="9" style="fill:var(--ink2)">${esc(shortDate(rows[0].endedAt))}</text><text x="${W-Rr}" y="${H-8}" text-anchor="end" font-size="9" style="fill:var(--ink2)">${esc(shortDate(rows[n-1].endedAt))}</text>`;
  rows.forEach((h,i)=>{const bw=pw/(n-1||1),tip=shortDate(h.endedAt)+': '+(h.post.mood?'mood '+h.post.mood:'')+(h.post.mood&&h.post.energy?', ':'')+(h.post.energy?'energy '+h.post.energy:'');
    g+=`<rect x="${(x(i)-Math.max(bw,16)/2).toFixed(1)}" y="${T}" width="${Math.max(bw,16)}" height="${ph}" fill="transparent" data-tip="${esc(tip)}" data-tip-for="tipF"><title>${esc(tip)}</title></rect>`});
  const legend=`<div class="lg"><span><i class="sw" style="background:var(--s1)"></i>Mood</span><span><i class="sw dia" style="background:var(--s2)"></i>Energy</span></div>`;
  return legend+`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mood and energy ratings after each of your last ${n} sessions, on a 1 to 5 scale">${g}</svg><div class="tip" id="tipF">Tap a session for details</div>`+tbl(['Date','Mood','Energy'],rows.map(h=>[shortDate(h.endedAt),h.post.mood||'-',h.post.energy||'-']))}
function topFlows(hs){
  const flows=new Set(allFlows().filter(f=>f.kind==='standalone').map(f=>f.name)),c={},since=Date.now()-30*864e5;
  hs.filter(h=>new Date(h.endedAt).getTime()>=since).forEach(h=>(h.items||[]).forEach(n=>{if(flows.has(n))c[n]=(c[n]||0)+1}));
  const rows=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,5);if(!rows.length)return '';
  const mx=rows[0][1];
  return rows.map(([n,k])=>`<div class="tf"><div class="t"><span>${esc(n)}</span><span>${k}×</span></div><div class="ab"><i style="width:${Math.max(6,k/mx*100)}%"></i></div></div>`).join('')}
function monday(d){d=new Date(d);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function renderHistory(){
  const hs=history(),now=new Date(),wk=monday(now).getTime();
  const days=new Map();for(const h of hs){const k=dayKey(h.endedAt);days.set(k,(days.get(k)||0)+(h.activeSecs||0))}
  let streak=0;const c=new Date();c.setHours(12,0,0,0);if(!days.has(dayKey(c)))c.setDate(c.getDate()-1);while(days.has(dayKey(c))){streak++;c.setDate(c.getDate()-1)}
  const wkH=hs.filter(h=>new Date(h.endedAt).getTime()>=wk),wkSecs=wkH.reduce((n,h)=>n+(h.activeSecs||0),0),wkMin=Math.round(wkSecs/60);
  const start=monday(now);start.setDate(start.getDate()-28);let cells='';
  for(let i=0;i<35;i++){const d=new Date(start);d.setDate(start.getDate()+i);const m=(days.get(dayKey(d))||0)/60;const l=m>=40?4:m>=20?3:m>=10?2:m>0?1:0;
    cells+=`<i class="${l?'l'+l:''}${d>now&&dayKey(d)!==dayKey(now)?' fut':''}${dayKey(d)===dayKey(now)?' today':''}" title="${esc(d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))}: ${Math.round(m)} min" aria-label="${esc(d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))}, ${Math.round(m)} minutes"></i>`}
  const g=getPref('goals');
  const gbar=(label,val,goal)=>`<div class="g-row"><div class="g-t"><span>${label}</span><span>${val>=goal?'Goal met · ':''}${val} of ${goal}</span></div><div class="gbar"><i style="width:${Math.min(100,val/goal*100)}%"></i></div></div>`;
  const goals=(g.sessions||g.minutes)?`<div class="card gcard"><h3 style="font-size:18px">This week's goals</h3>${g.sessions?gbar('Sessions',wkH.length,g.sessions):''}${g.minutes?gbar('Minutes',wkMin,g.minutes):''}<button type="button" class="btn ghost" id="goalBtn" style="align-self:flex-start">Change goals</button></div>`:`<button type="button" class="btn" id="goalBtn" style="margin-bottom:14px">Set a weekly goal</button>`;
  /* all time */
  const totSecs=hs.reduce((n,x)=>n+(x.activeSecs||0),0),mStart=new Date(now.getFullYear(),now.getMonth(),1),pStart=new Date(now.getFullYear(),now.getMonth()-1,1);
  const monMin=(from,to)=>Math.round(hs.filter(x=>{const t=new Date(x.endedAt);return t>=from&&t<to}).reduce((n,x)=>n+(x.activeSecs||0),0)/60);
  const thisM=monMin(mStart,new Date(8.64e15)),lastM=monMin(pStart,mStart);
  const lifeHtml=hs.length?`<div class="card gcard" style="margin-bottom:14px"><h3 style="font-size:18px">All time</h3><div class="stats" style="margin:0"><div class="stat"><b>${hs.length}</b><span>sessions</span></div><div class="stat"><b>${totSecs>=3600?(totSecs/3600).toFixed(1)+' h':Math.round(totSecs/60)+' min'}</b><span>practised</span></div><div class="stat"><b>${Math.max(1,Math.round(totSecs/hs.length/60))}</b><span>min per session</span></div></div><p class="hint">${now.toLocaleDateString('en-GB',{month:'long'})}: ${thisM} min. Last month: ${lastM} min.</p></div>`:'';
  /* weekly activity */
  const weekHtml=`<h3 class="sec-h" style="margin-top:6px">Weekly activity</h3><div class="seg" style="margin-bottom:8px"><button type="button" data-w="min" class="${V.wk==='min'?'on':''}">Minutes</button><button type="button" data-w="ses" class="${V.wk==='ses'?'on':''}">Sessions</button></div>`+weekChart(hs,V.wk,V.wk==='min'?g.minutes:g.sessions);
  /* body areas */
  const R=V.range,since=Date.now()-R*864e5,inR=hs.filter(h=>new Date(h.endedAt).getTime()>=since);
  const tot={};inR.forEach(h=>Object.entries(h.areas||{}).forEach(([a,s])=>{tot[a]=(tot[a]||0)+(+s||0)}));
  const rows=Object.entries(tot).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),mx=rows.length?rows[0][1]:1,vals={};
  rows.forEach(([a,s])=>{vals[a]=Math.max(.12,s/mx)});
  const missed=AREAS.filter(a=>a!=='Full body'&&!tot[a]);
  const areaHtml=`<h3 class="sec-h" style="margin-top:18px">Body areas</h3><div class="seg" style="margin-bottom:8px"><button type="button" data-r="7" class="${R===7?'on':''}">7 days</button><button type="button" data-r="30" class="${R===30?'on':''}">30 days</button></div>`+
    (rows.length?`${bodyMap(vals,minLabels(tot),'Hover or tap an area','not worked')}<div class="lg" style="justify-content:center"><span>Less time</span><i class="ramp"></i><span>More time</span></div>`+rows.map(([a,s])=>`<div class="ar"><span>${esc(a)}</span><div class="ab"><i style="width:${Math.max(4,s/mx*100)}%"></i></div><span class="am">${Math.max(1,Math.round(s/60))} min</span></div>`).join('')+(missed.length?`<p class="hint">Not worked in this period: ${esc(missed.join(', '))}.</p>`:''):`<p class="hint">Body areas show up here after your next session.</p>`);
  /* mood and energy */
  const fc=feelChart(hs),fb=inR.filter(h=>h.pre&&h.post),avg=k=>{const d=fb.filter(h=>h.pre[k]&&h.post[k]).map(h=>h.post[k]-h.pre[k]);return d.length?d.reduce((a,b)=>a+b,0)/d.length:null};
  const sg=v=>(v>0?'+':'')+v.toFixed(1),dm=avg('mood'),de=avg('energy');
  const change=(dm!==null||de!==null)?`<p style="margin:0 0 8px">${dm!==null?'Mood '+sg(dm):''}${dm!==null&&de!==null?' · ':''}${de!==null?'Energy '+sg(de):''} on average, across ${plural(fb.length,'session')} with a before and after check-in (${R} days).</p>`:'';
  const feelHtml=`<h3 class="sec-h" style="margin-top:18px">Mood and energy after practice</h3>`+(fc||`<p class="hint">Rate how you feel after a few sessions and a trend shows up here.</p>`)+change;
  const tf=topFlows(hs),topHtml=tf?`<h3 class="sec-h" style="margin-top:18px">Most practised, last 30 days</h3>${tf}`:'';
  $('#histTop').innerHTML=`<div class="stats"><div class="stat"><b>${wkH.length}</b><span>sessions this week</span></div><div class="stat"><b>${wkMin}</b><span>minutes this week</span></div><div class="stat"><b>${streak}</b><span>day streak</span></div></div>${lifeHtml}${goals}<div class="hm-days">${'MTWTFSS'.split('').map(x=>`<span>${x}</span>`).join('')}</div><div class="hm" role="img" aria-label="Practice over the last five weeks">${cells}</div>${weekHtml}${areaHtml}${feelHtml}${topHtml}<h3 class="sec-h" style="margin-top:18px">Sessions</h3>`;
  let out='',last='';
  for(const h of hs){const dk=dayKey(h.endedAt);if(dk!==last){last=dk;out+=`<div class="day-h">${esc(new Date(h.endedAt).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}))}</div>`}
    const fe=(k,L)=>{const a=h.pre&&h.pre[k],b=h.post&&h.post[k];return a&&b?`${L} ${a} → ${b}`:b?`${L} ${b}`:a?`${L} ${a}`:''};
    const feel=[fe('mood','Mood'),fe('energy','Energy')].filter(Boolean).join(' · ');
    out+=`<div class="he" data-id="${esc(h.id)}"><div class="body"><div class="nm">${esc(h.name)}</div><div class="sub">${esc(new Date(h.endedAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))} · ${fmtDur(h.activeSecs||0)}${h.completed?'':' · ended early'}</div>${h.items&&h.items.length>1?`<div class="sub">${esc(h.items.join(' → '))}</div>`:''}${feel?`<div class="sub">${esc(feel)}</div>`:''}${h.note?`<div class="note">${esc(h.note)}</div>`:''}</div><button class="del" data-act="hdel" data-id="${esc(h.id)}">Delete</button></div>`}
  $('#histList').innerHTML=out||`<div class="empty"><h3>Nothing logged yet</h3>Finish a flow or routine in practice mode and it appears here.</div>`}
/* ---------- home ---------- */
const H={len:10,tok:0,sug:null};
const greet=()=>{const hr=new Date().getHours();return hr<12?'Good morning':hr<18?'Good afternoon':'Good evening'};
function homeSug(){
  const key=[H.len,H.tok,history().length,allFlows().length,(getPref('favs').flows||[]).length].join('|');
  if(H.sug&&H.sug.key===key)return H.sug;
  const opts={len:H.len,focus:'neglected',areas:[],start:'',end:'__sava'},res=buildRoutine(opts);
  H.sug={key,opts,res,flows:res.items.map(i=>flowById(i.flowId)).filter(Boolean)};return H.sug}
const equipNeeds=fl=>[...new Set(fl.flatMap(f=>f.equipment||[]))];
function coverVals(fl){const raw={};fl.forEach(f=>{const sc=flowSecs(f);(f.areas||[]).forEach(x=>{raw[x]=(raw[x]||0)+sc})});
  const mx=Math.max(1,...Object.values(raw)),vals={};Object.keys(raw).forEach(x=>{vals[x]=Math.max(.15,raw[x]/mx)});return{raw,vals}}
function flowsByNames(names){const all=allFlows(),out=[];for(const n of names||[]){const f=all.find(x=>x.name===n);if(!f)return null;out.push(f)}return out.length?out:null}
const relDay=d=>{const k=dayKey(d),t=new Date(),y=new Date();y.setDate(t.getDate()-1);return k===dayKey(t)?'Today':k===dayKey(y)?'Yesterday':shortDate(d)};
function renderHome(){
  const hs=history(),now=new Date(),sug=homeSug(),fl=sug.flows;
  const days=new Map();for(const x of hs){const k=dayKey(x.endedAt);days.set(k,(days.get(k)||0)+(x.activeSecs||0))}
  let streak=0;const c=new Date();c.setHours(12,0,0,0);if(!days.has(dayKey(c)))c.setDate(c.getDate()-1);while(days.has(dayKey(c))){streak++;c.setDate(c.getDate()-1)}
  const mon=monday(now),wkH=hs.filter(x=>new Date(x.endedAt).getTime()>=mon.getTime()),wkMin=Math.round(wkH.reduce((n,x)=>n+(x.activeSecs||0),0)/60);
  /* suggestion */
  let sugHtml;
  if(fl.length){
    const cv=coverVals(fl),secs=fl.reduce((n,f)=>n+flowSecs(f),0),need=equipNeeds(fl),focus=(sug.res.notes.find(n=>/^Focus areas/.test(n))||'').replace('Focus areas: ','Focus: ');
    sugHtml=`<div class="rmap hsug-m">${bodyMap(cv.vals,minLabels(cv.raw),'','not included')}<div class="rmap-t"><b>${esc(sug.res.name)}</b><span>${plural(fl.length,'flow')} · ${fmtDur(secs)}</span>${focus?`<span>${esc(focus)}</span>`:''}${need.length?`<span>Needs: ${esc(need.join(', ').toLowerCase())}</span>`:''}</div></div><p class="hchain">${esc(fl.map(f=>f.name).join(' → '))}</p><div class="hsug-b"><button class="btn pri" data-h="start">Start</button><button class="btn" data-h="edit">Edit or save</button></div>`}
  else sugHtml=`<p class="hint">Nothing in your library fits that length yet. Try a longer one, or add flows.</p>`;
  const suggestion=`<div class="card hsug"><div class="hsug-h"><h3>Suggested for today</h3><button type="button" class="btn ghost" data-h="shuffle">Another</button></div><div class="seg" role="group" aria-label="How long">${[5,10,15,20,30].map(m=>`<button type="button" data-hlen="${m}" class="${H.len===m?'on':''}">${m} min</button>`).join('')}</div>${sugHtml}</div>`;
  /* week */
  const g=getPref('goals');
  const gbar=(label,val,goal)=>`<div class="g-row"><div class="g-t"><span>${label}</span><span>${val>=goal?'Goal met · ':''}${val} of ${goal}</span></div><div class="gbar"><i style="width:${Math.min(100,val/goal*100)}%"></i></div></div>`;
  let dots='';for(let i=0;i<7;i++){const dd=new Date(mon);dd.setDate(mon.getDate()+i);const k=dayKey(dd),m=Math.round((days.get(k)||0)/60);
    dots+=`<div class="wd${m?' on':''}${k===dayKey(now)?' today':''}" role="img" aria-label="${esc(dd.toLocaleDateString('en-GB',{weekday:'long'}))}: ${m?m+' min':'no practice'}">${'MTWTFSS'[i]}</div>`}
  const wkLine=wkH.length?`${plural(wkH.length,'session')} · ${wkMin} min this week${streak>=2?' · '+streak+' days in a row':''}`:'Nothing logged yet this week. Even five minutes counts.';
  const week=`<h3 class="sec-h">This week</h3><div class="card hweek"><div class="wk7">${dots}</div><p class="hint" style="text-align:center">${wkLine}</p>${g.sessions?gbar('Sessions',wkH.length,g.sessions):''}${g.minutes?gbar('Minutes',wkMin,g.minutes):''}${(g.sessions||g.minutes)?'':'<button type="button" class="btn ghost" data-h="goals" style="align-self:center">Set a weekly goal</button>'}</div>`;
  /* favourites */
  const favs=[...(getPref('favs').routines||[]).map(id=>allRoutines().find(r=>r.id===id)).filter(Boolean).map(r=>({k:'r',id:r.id,name:r.name,meta:'Routine · '+fmtDur(routineSecs(r))})),
    ...(getPref('favs').flows||[]).map(id=>flowById(id)).filter(Boolean).map(f=>({k:'f',id:f.id,name:f.name,meta:'Flow · '+fmtDur(flowSecs(f))}))].slice(0,10);
  const favHtml=favs.length?`<h3 class="sec-h">Favourites</h3><div class="hs">${favs.map(x=>`<button type="button" class="card fv" data-h="fav${x.k}" data-id="${esc(x.id)}"><b>${esc(x.name)}</b><span>${esc(x.meta)}</span><i>${ic('play')}</i></button>`).join('')}</div>`:'';
  /* recent */
  const rec=hs.slice(0,3).map(x=>({x,fl:flowsByNames(x.items)}));
  const recHtml=rec.length?`<h3 class="sec-h">Recent</h3><div class="card hrec">${rec.map(({x,fl:f},i)=>`<div class="hr"><div class="hr-t"><b>${esc(x.name)}</b><span>${relDay(x.endedAt)} · ${fmtDur(x.activeSecs||0)}${x.completed?'':' · ended early'}</span></div>${f?`<button type="button" class="icon-btn" data-h="replay" data-i="${i}" aria-label="Play ${esc(x.name)} again">${ic('play')}</button>`:''}</div>`).join('')}</div>`:'';
  $('#homeBody').innerHTML=`<h2 class="hgreet">${greet()}</h2><p class="hdate">${esc(now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))}</p>${suggestion}${week}${favHtml}${recHtml}<button type="button" class="btn" data-h="build" style="width:100%;margin-top:16px">Build a custom routine</button>`}
$('#v-home').addEventListener('click',e=>{
  const l=e.target.closest('[data-hlen]');if(l){H.len=+l.dataset.hlen;renderHome();return}
  const b=e.target.closest('[data-h]');if(!b)return;const act=b.dataset.h,s=H.sug;
  if(act==='shuffle'){H.tok++;renderHome()}
  else if(act==='start'){if(s&&s.flows.length)startPractice(s.flows,s.res.name,'routine')}
  else if(act==='edit'){if(s&&s.res.items.length)openRoutineEditor(null,{id:rid('r_'),name:s.res.name,notes:'',items:clone(s.res.items)},{opts:s.opts,notes:s.res.notes})}
  else if(act==='favr'){const r=allRoutines().find(x=>x.id===b.dataset.id),fs=r?routineFlows(r):[];fs.length?startPractice(fs,r.name,'routine'):toast('This routine has no flows left')}
  else if(act==='favf'){const f=flowById(b.dataset.id);if(f)startPractice([f],f.name,'flow')}
  else if(act==='replay'){const x=history()[+b.dataset.i],f=x&&flowsByNames(x.items);if(f)startPractice(f,x.name,x.kind||'routine')}
  else if(act==='goals')openSettings('secGoals');
  else if(act==='build')openBuild()});
function renderAll(){renderChip();renderResume();{const sp=getPref('settings').palette;if(sp&&sp!==curPalette())applyPalette(sp)}if(V.tab==='home')renderHome();else if(V.tab==='flows')renderFlows();else if(V.tab==='routines')renderRoutines();else renderHistory();if(!$('#pick').hidden&&!$('#ovRoutine').hidden)renderPicker()}
function setTab(t){V.tab=t;for(const k of['home','flows','routines','history'])$('#v-'+k).hidden=k!==t;
  $$('.tabs button').forEach(b=>b.getAttribute('data-t')===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#title').textContent={home:'Home',flows:'Flows',routines:'Routines',history:'History'}[t];
  $('#fab').hidden=t==='history'||t==='home';$('#fabLabel').textContent=t==='flows'?'New flow':'New routine';renderAll();window.scrollTo(0,0)}

/* ---------- overlays, drag-to-reorder, two-tap confirm ---------- */
const show=id=>{$('#'+id).hidden=false;document.body.style.overflow='hidden'};
const hide=id=>{$('#'+id).hidden=true;if(!$$('.ov').some(o=>!o.hidden))document.body.style.overflow=''};
const arrMove=(a,f,t)=>{const[x]=a.splice(f,1);a.splice(t,0,x)};
function twoStep(btn,fn){
  if(btn.dataset.arm){clearTimeout(+btn.dataset.arm);delete btn.dataset.arm;btn.innerHTML=btn._h;fn();return}
  btn._h=btn.innerHTML;btn.textContent='Tap again to confirm';
  btn.dataset.arm=setTimeout(()=>{delete btn.dataset.arm;btn.innerHTML=btn._h},3000)}
function sortable(box,onMove){
  box.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.grip');if(!h||!box.contains(h))return;
    const rows=[...box.children].filter(x=>x.matches('[data-i]')),row=h.closest('[data-i]'),from=rows.indexOf(row);if(from<0)return;
    e.preventDefault();h.setPointerCapture(e.pointerId);
    const rects=rows.map(r=>r.getBoundingClientRect()),y0=e.clientY;let to=from;
    const gap=rows.length>1?Math.abs(rects[1].top-rects[0].bottom):0,shift=rects[from].height+gap;
    row.classList.add('dragging');
    const mvf=ev=>{const dy=ev.clientY-y0;row.style.transform='translateY('+dy+'px)';
      const cy=rects[from].top+rects[from].height/2+dy;to=0;rects.forEach((r,i)=>{if(i!==from&&r.top+r.height/2<cy)to++});
      rows.forEach((r,i)=>{if(i===from)return;let s=0;if(from<to&&i>from&&i<=to)s=-shift;if(from>to&&i>=to&&i<from)s=shift;r.style.transform=s?'translateY('+s+'px)':''})};
    const up=ev=>{h.removeEventListener('pointermove',mvf);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);
      rows.forEach(r=>{r.style.transform='';r.classList.remove('dragging')});if(ev.type==='pointerup'&&to!==from)onMove(from,to)};
    h.addEventListener('pointermove',mvf);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});
  box.addEventListener('keydown',e=>{const h=e.target.closest('.grip');if(!h||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
    const rows=[...box.children].filter(x=>x.matches('[data-i]')),i=rows.indexOf(h.closest('[data-i]')),j=i+(e.key==='ArrowUp'?-1:1);
    if(j<0||j>=rows.length)return;e.preventDefault();onMove(i,j);setTimeout(()=>{const g=box.querySelectorAll('.grip')[j];g&&g.focus()},0)})}

/* ---------- flow detail ---------- */
let D=null;
function openDetail(id){const f=flowById(id);if(!f)return;D=id;$('#dName').textContent=f.name;
  $('#dBody').innerHTML=`<button class="btn" type="button" id="dFav" aria-pressed="${isFav('flows',f.id)}" style="align-self:flex-start">${isFav('flows',f.id)?'In favourites':'Add to favourites'}</button><div class="pos">${posHtml(f)}</div>${f.description?`<p style="margin:0">${esc(f.description)}</p>`:''}<div class="chips"><span class="chip on">${f.kind==='transition'?'Transition':'Standalone'}</span>${f.category?`<span class="chip">${esc(f.category)}</span>`:''}${(f.areas||[]).map(a=>`<span class="chip">${esc(a)}</span>`).join('')}${(f.equipment||[]).map(a=>`<span class="chip eq">Needs ${esc(a)}</span>`).join('')}${(f.tags||[]).map(t=>`<span class="chip">#${esc(t)}</span>`).join('')}</div><div class="meta">${plural((f.moves||[]).length,'movement')} · ${fmtDur(flowSecs(f))}</div>${(f.areas||[]).length?bodyMap(areaVals(f.areas),Object.fromEntries((f.areas||[]).map(a=>[a,'targeted'])),'Hover or tap an area','not targeted'):''}<div>${(f.moves||[]).map((m,i)=>`<div class="det-step"><span class="n">${i+1}</span><div><h4>${esc(m.name)}</h4><p>${esc(m.text)}</p><div class="t">${m.secs} sec${m.sides?' each side':''}</div></div></div>`).join('')}</div>`;
  show('ovDetail')}

/* ---------- flow editor ---------- */
let E=null;
function fillLists(){const fl=allFlows(),ps=[...new Set([...POS,...fl.flatMap(f=>[f.start,f.end]).filter(Boolean)])],cs=[...new Set([...CATS,...fl.map(f=>f.category).filter(Boolean)])];
  $('#dlPos').innerHTML=ps.map(p=>`<option value="${esc(p)}">`).join('');$('#dlCat').innerHTML=cs.map(p=>`<option value="${esc(p)}">`).join('')}
function renderAreas(){const all=[...new Set([...AREAS,...E.f.areas])];$('#fAreas').innerHTML=all.map(a=>`<button type="button" class="chip${E.f.areas.includes(a)?' on':''}" data-a="${esc(a)}" aria-pressed="${E.f.areas.includes(a)}">${esc(a)}</button>`).join('')}
function renderMoves(){$('#fMoves').innerHTML=E.f.moves.map((m,i)=>`<div class="mv" data-i="${i}"><div class="mv-head"><button type="button" class="grip" aria-label="Drag to reorder. Arrow keys also work.">${ic('grip')}</button><input type="text" class="m-name" value="${esc(m.name)}" placeholder="Movement ${i+1}" aria-label="Movement name"><button type="button" class="icon-btn m-del" aria-label="Remove movement">${ic('x')}</button></div><textarea class="m-text" rows="2" placeholder="Instructions" aria-label="Instructions">${esc(m.text)}</textarea><div class="mv-opts"><label>Seconds<input type="number" class="m-secs" min="5" step="5" inputmode="numeric" value="${+m.secs||30}"></label><label><input type="checkbox" class="m-sides"${m.sides?' checked':''}>Each side</label></div></div>`).join('')}
function openFlowEditor(id){
  const src=id&&flowById(id);
  const f=src?clone(strip(src)):{id:rid('f_'),name:'',description:'',kind:'standalone',start:'',end:'',category:'',areas:[],tags:[],moves:[mv('','',30)]};
  f.areas=f.areas||[];f.tags=f.tags||[];f.equipment=f.equipment||[];f.moves=f.moves&&f.moves.length?f.moves:[mv('','',30)];
  E={f,isNew:!src};fillLists();
  $('#fName').value=f.name;$('#fDesc').value=f.description||'';$('#fStart').value=f.start||'';$('#fEnd').value=f.end||'';$('#fCat2').value=f.category||'';$('#fTags').value=f.tags.join(', ');
  $$('#fKind button').forEach(b=>b.classList.toggle('on',b.dataset.k===f.kind));
  $('#feTitle').textContent=src?'Edit flow':'New flow';$('#fExtra').hidden=!src;$('#fErr').textContent='';
  renderAreas();renderEquip();renderMoves();show('ovFlow')}
$('#fKind').onclick=e=>{const b=e.target.closest('button');if(!b)return;E.f.kind=b.dataset.k;$$('#fKind button').forEach(x=>x.classList.toggle('on',x===b))};
$('#fAreas').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=E.f.areas.indexOf(a);i<0?E.f.areas.push(a):E.f.areas.splice(i,1);renderAreas()};
function renderEquip(){const all=[...new Set([...EQUIP,...E.f.equipment])];$('#fEquip').innerHTML=all.map(a=>`<button type="button" class="chip${E.f.equipment.includes(a)?' on':''}" data-a="${esc(a)}" aria-pressed="${E.f.equipment.includes(a)}">${esc(a)}</button>`).join('')}
$('#fEquip').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=E.f.equipment.indexOf(a);i<0?E.f.equipment.push(a):E.f.equipment.splice(i,1);renderEquip()};
const mvBox=$('#fMoves');
mvBox.addEventListener('input',e=>{const row=e.target.closest('[data-i]');if(!row)return;const m=E.f.moves[+row.dataset.i];
  if(e.target.matches('.m-name'))m.name=e.target.value;else if(e.target.matches('.m-text'))m.text=e.target.value;else if(e.target.matches('.m-secs'))m.secs=+e.target.value||0;else if(e.target.matches('.m-sides'))m.sides=e.target.checked});
mvBox.addEventListener('click',e=>{const d=e.target.closest('.m-del');if(!d)return;E.f.moves.splice(+d.closest('[data-i]').dataset.i,1);if(!E.f.moves.length)E.f.moves.push(mv('','',30));renderMoves()});
sortable(mvBox,(f,t)=>{arrMove(E.f.moves,f,t);renderMoves()});
$('#fAdd').onclick=()=>{E.f.moves.push(mv('','',30));renderMoves();const n=mvBox.querySelectorAll('.m-name');n[n.length-1].focus()};
$('#feCancel').onclick=()=>{E=null;hide('ovFlow')};
$('#feSave').onclick=async()=>{
  const f=E.f;f.name=$('#fName').value.trim();f.description=$('#fDesc').value.trim();f.start=$('#fStart').value.trim();f.end=$('#fEnd').value.trim();f.category=$('#fCat2').value.trim();
  f.tags=$('#fTags').value.split(',').map(s=>s.trim().replace(/^#/,'')).filter(Boolean);
  f.moves=f.moves.filter(m=>(m.name||'').trim()).map(m=>({name:m.name.trim(),text:(m.text||'').trim(),secs:Math.max(5,Math.round(+m.secs||30)),sides:!!m.sides}));
  if(!f.name){$('#fErr').textContent='Give the flow a name.';$('#fName').focus();return}
  if(!f.moves.length){$('#fErr').textContent='Add at least one movement with a name.';return}
  await put('flows',f);E=null;hide('ovFlow');toast('Flow saved')};
$('#fDup').onclick=async()=>{const c=clone(E.f);c.id=rid('f_');c.name=($('#fName').value.trim()||c.name)+' (copy)';await put('flows',c);E=null;hide('ovFlow');toast('Duplicated')};
$('#fDel').onclick=e=>twoStep(e.currentTarget,async()=>{await del('flows',E.f.id);E=null;hide('ovFlow');toast('Flow deleted')});

/* ---------- routine editor with picker ---------- */
let R=null;const PK={q:'',kind:'all'},fine=matchMedia('(pointer:fine)').matches;
function linkHtml(a,b,uid){
  if(!a||!b)return '<div class="r-link"></div>';
  const ea=norm(a.end),sb=norm(b.start);
  if(!ea||!sb)return '<div class="r-link"></div>';
  if(ea===sb)return `<div class="r-link">${ic('check')}<span>Continues from ${esc(a.end)}</span></div>`;
  const sg=allFlows().filter(t=>t.kind==='transition'&&norm(t.start)===ea&&norm(t.end)===sb).slice(0,2);
  return `<div class="r-link warn"><span>Ends ${esc(a.end)}, next starts ${esc(b.start)}${sg.length?'':'. No matching transition in your library.'}</span>${sg.map(t=>`<button type="button" class="sug" data-uid="${uid}" data-id="${esc(t.id)}">Insert: ${esc(t.name)}</button>`).join('')}</div>`}
function renderRItems(){
  const items=R.r.items,fl=items.map(i=>({i,f:flowById(i.flowId)}));
  {const need=equipNeeds(fl.map(x=>x.f).filter(Boolean));$('#rSum').textContent=items.length?plural(items.length,'flow')+' · '+fmtDur(fl.reduce((n,x)=>n+(x.f?flowSecs(x.f):0),0))+(need.length?' · Needs: '+need.join(', ').toLowerCase():''):''}
  {const av={};fl.forEach(x=>{if(!x.f)return;const sc=flowSecs(x.f);(x.f.areas||[]).forEach(a=>{av[a]=(av[a]||0)+sc})});const raw=Object.assign({},av),keys=Object.keys(av),mxv=Math.max(1,...Object.values(av));keys.forEach(a=>{av[a]=Math.max(.15,av[a]/mxv)});
   $('#rMap').innerHTML=keys.length?`<div class="rmap">${bodyMap(av,minLabels(raw),'','not included')}<div class="rmap-t"><b>Body areas covered</b><span>${esc(keys.filter(a=>a!=='Full body').sort((a,b)=>av[b]-av[a]).slice(0,7).join(', ').toLowerCase())}</span></div></div>`:''}
  $('#rItems').innerHTML=items.length?fl.map((x,n)=>{const f=x.f;
    const card=`<div class="r-card"><button type="button" class="grip" aria-label="Drag to reorder. Arrow keys also work.">${ic('grip')}</button><span class="idx">${n+1}</span><div class="body">${f?`<span class="nm">${esc(f.name)}</span><div class="pos">${posHtml(f)}</div><div class="meta">${fmtDur(flowSecs(f))}</div>${x.i.why?`<div class="why">${esc(x.i.why)}</div>`:''}`:`<span class="nm">Missing flow</span><div class="meta">This flow was deleted. Remove it from the routine.</div>`}</div><button type="button" class="icon-btn r-del" data-uid="${x.i.uid}" aria-label="Remove from routine">${ic('x')}</button></div>`;
    return `<div class="r-row" data-i="${n}">${card}${n<fl.length-1?linkHtml(f,fl[n+1].f,x.i.uid):'<div class="r-last"></div>'}</div>`}).join(''):`<div class="empty">Empty so far. Add flows and transitions in the order you want to practise them.</div>`}
function renderPicker(){
  if(!R)return;const cnt={};R.r.items.forEach(i=>cnt[i.flowId]=(cnt[i.flowId]||0)+1);
  const list=allFlows().filter(f=>matches(f,PK.q,PK.kind,'','')).sort((a,b)=>isFav('flows',b.id)-isFav('flows',a.id));
  $('#pList').innerHTML=list.map(f=>`<div class="pk" data-id="${esc(f.id)}"${fine?' draggable="true"':''}><div class="body"><div class="nm">${esc(f.name)}</div><div class="pos">${posHtml(f)}</div><div class="meta">${f.kind==='transition'?'Transition · ':''}${fmtDur(flowSecs(f))}${cnt[f.id]?` · <span class="n">in routine ×${cnt[f.id]}</span>`:''}</div></div><button type="button" class="add" data-id="${esc(f.id)}" aria-label="Add ${esc(f.name)}">${ic('plus')}</button></div>`).join('')||'<div class="empty">No flows match.</div>'}
const openPick=()=>{$('#pick').classList.add('open');$('#pkBg').classList.add('open')},closePick=()=>{$('#pick').classList.remove('open');$('#pkBg').classList.remove('open')};
function openRoutineEditor(id,draft,meta){
  const src=id&&allRoutines().find(x=>x.id===id);
  const r=src?clone(strip(src)):(draft||{id:rid('r_'),name:'',notes:'',items:[]});
  r.items=(r.items||[]).map(i=>({uid:i.uid||rid('u'),flowId:i.flowId,why:i.why||''}));
  R={r,isNew:!src,meta:meta||null};PK.q='';PK.kind='all';$('#pQ').value='';$$('#pKind button').forEach(b=>b.classList.toggle('on',b.dataset.k==='all'));
  $('#rName').value=r.name;$('#rNotes').value=r.notes||'';$('#reTitle').textContent=src?'Edit routine':'New routine';$('#rExtra').hidden=!src;$('#rErr').textContent='';
  $('#rShuffle').hidden=!(meta&&meta.opts);$('#rNote').textContent=((meta&&meta.notes)||[]).join(' ');$('#rCalBox').hidden=!src||!ST.dl;renderCalDays();
  renderRItems();renderPicker();closePick();show('ovRoutine')}
function closeRoutine(){R=null;closePick();hide('ovRoutine')}
sortable($('#rItems'),(f,t)=>{arrMove(R.r.items,f,t);renderRItems()});
$('#rItems').addEventListener('click',e=>{
  const d=e.target.closest('.r-del');if(d){R.r.items=R.r.items.filter(i=>i.uid!==d.dataset.uid);renderRItems();renderPicker();return}
  const s=e.target.closest('.sug');if(s){const i=R.r.items.findIndex(x=>x.uid===s.dataset.uid);R.r.items.splice(i+1,0,{uid:rid('u'),flowId:s.dataset.id});renderRItems();renderPicker()}});
$('#pList').addEventListener('click',e=>{const a=e.target.closest('.add');if(!a)return;R.r.items.push({uid:rid('u'),flowId:a.dataset.id});renderRItems();renderPicker();const f=flowById(a.dataset.id);toast('Added: '+(f?f.name:'flow'))});
$('#pList').addEventListener('dragstart',e=>{const p=e.target.closest('.pk');if(p){e.dataTransfer.setData('text/plain',p.dataset.id);e.dataTransfer.effectAllowed='copy'}});
$('#rItems').addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'});
$('#rItems').addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(!id||!flowById(id))return;
  const rows=[...$('#rItems').querySelectorAll('.r-row')];let at=rows.length;
  for(let i=0;i<rows.length;i++){const r=rows[i].getBoundingClientRect();if(e.clientY<r.top+r.height/2){at=i;break}}
  R.r.items.splice(at,0,{uid:rid('u'),flowId:id});renderRItems();renderPicker()});
$('#pQ').oninput=e=>{PK.q=e.target.value;renderPicker()};
$('#pKind').onclick=e=>{const b=e.target.closest('button');if(!b)return;PK.kind=b.dataset.k;$$('#pKind button').forEach(x=>x.classList.toggle('on',x===b));renderPicker()};
$('#rAddBtn').onclick=openPick;$('#pkDone').onclick=closePick;$('#pkBg').onclick=closePick;
$('#reCancel').onclick=closeRoutine;
$('#reSave').onclick=async()=>{const r=R.r;r.name=$('#rName').value.trim();r.notes=$('#rNotes').value.trim();
  if(!r.name){$('#rErr').textContent='Give the routine a name.';$('#rName').focus();return}
  if(!r.items.length){$('#rErr').textContent='Add at least one flow.';return}
  r.items=r.items.map(i=>({uid:i.uid,flowId:i.flowId}));await put('routines',r);closeRoutine();toast('Routine saved')};
$('#rDel').onclick=e=>twoStep(e.currentTarget,async()=>{const id=R.r.id;closeRoutine();await del('routines',id);toast('Routine deleted')});
$('#rPlay').onclick=()=>{const fs=routineFlows(R.r);if(!fs.length){toast('Add a flow first');return}startPractice(fs,$('#rName').value.trim()||R.r.name||'Routine','routine')};

/* ---------- practice mode ---------- */
let P=null,wake=null,actx=null,soundOn=true,raf=0;const CIRC=2*Math.PI*45;
const synth=window.speechSynthesis||null;
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
function stopSay(){try{synth&&synth.cancel()}catch(e){}}
function say(t){if(!synth||!soundOn||!t)return;try{synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.95;synth.speak(u)}catch(e){}}
function speakStep(){
  const mode=getPref('settings').voice;if(mode==='off'||!P||P.paused||P.stage!=='run')return;
  const s=P.steps[P.i],first=P.i===0||P.steps[P.i-1].fi!==s.fi;
  let t=first?(P.i===0?'Starting ':'Next flow: ')+s.flowName+'. ':'';
  t+=s.name+(s.side?', '+s.side.toLowerCase():'')+'.';
  if(mode==='full'&&s.text)t+=' '+s.text;
  say(t)}
function buildSteps(flows){const out=[];flows.forEach((f,fi)=>{const ms=f.moves||[];ms.forEach((m,mi)=>{(m.sides?['Left side','Right side']:[null]).forEach(side=>out.push({flowName:f.name,fi,mi,mc:ms.length,name:m.name,text:m.text,secs:Math.max(5,Math.round((+m.secs||30)*(+getPref('settings').pace||1))),side}))})});return out}
/* Keep the screen on. The Wake Lock API is used where it works. On an iPhone home-screen app it is unreliable on older iOS, so a tiny silent looping video is played as well. */
const WAKE_VID='data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAM2bW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAmB0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAHYbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAKABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABg21pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAUNzdGJsAAAAt3N0c2QAAAAAAAAAAQAAAKdhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAQABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALWF2Y0MBQsAK/+EAFmdCwAraEJsBEAAAAwAQAAADAKDxImoBAARozjyAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAFiAAABYgAAAAGHN0dHMAAAAAAAAAAQAAAAUAAAgAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAUAAAABAAAAKHN0c3oAAAAAAAAAAAAAAAUAAAKcAAAACgAAAAoAAAAKAAAACgAAABRzdGNvAAAAAAAAAAEAAANmAAAAYnVkdGEAAABabWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAtaWxzdAAAACWpdG9vAAAAHWRhdGEAAAABAAAAAExhdmY2MC4xNi4xMDAAAAAIZnJlZQAAAsxtZGF0AAACegYF//923EXpvebZSLeWLNgg2SPu73gyNjQgLSBjb3JlIDE2NCByMzEwOCAzMWUxOWY5IC0gSC4yNjQvTVBFRy00IEFWQyBjb2RlYyAtIENvcHlsZWZ0IDIwMDMtMjAyMyAtIGh0dHA6Ly93d3cudmlkZW9sYW4ub3JnL3gyNjQuaHRtbCAtIG9wdGlvbnM6IGNhYmFjPTAgcmVmPTEgZGVibG9jaz0xOjA6MCBhbmFseXNlPTB4MToweDEgbWU9aGV4IHN1Ym1lPTIgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MCBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTAgOHg4ZGN0PTAgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9MCB0aHJlYWRzPTIgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIHN0aXRjaGFibGU9MSBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MCB3ZWlnaHRwPTAga2V5aW50PTI1MCBrZXlpbnRfbWluPTUgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD0xMCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAaZYiEBT///w9FAAEqvycnJ1111111111114AAAAAGQZogFPCMAAAABkGaQBTwjAAAAAZBmmAT8IwAAAAGQZqAEvCM';
function wakeVideo(){let v=$('#wakeV');if(!v){v=document.createElement('video');v.id='wakeV';v.setAttribute('playsinline','');v.setAttribute('muted','');v.muted=true;v.loop=true;v.setAttribute('aria-hidden','true');v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';v.src=WAKE_VID;document.body.appendChild(v)}return v}
async function requestWake(){
  if(getPref('settings').wake===false)return;
  try{if(navigator.wakeLock)wake=await navigator.wakeLock.request('screen')}catch(e){}
  if(!navigator.wakeLock||navigator.standalone){try{await wakeVideo().play()}catch(e){}}}
function releaseWake(){try{wake&&wake.release&&wake.release().catch(()=>{})}catch(e){}wake=null;try{const v=$('#wakeV');v&&v.pause()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&P&&!P.done&&P.stage==='run')requestWake()});
function chime(){if(!soundOn||!actx)return;try{const t=actx.currentTime;[660,880].forEach((fr,k)=>{const o=actx.createOscillator(),g=actx.createGain(),s=t+k*.18;o.type='sine';o.frequency.value=fr;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.18,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.9);o.connect(g);g.connect(actx.destination);o.start(s);o.stop(s+1)})}catch(e){}}
const BREATH={'4-6':[4,6],'5-5':[5,5],'6-8':[6,8]};
function breathCfg(){const s=getPref('settings');if(s.breath==='off')return null;if(s.breath==='custom')return[Math.max(1,+s.breathIn||4),Math.max(1,+s.breathOut||6)];return BREATH[s.breath]||null}
function breathLoop(ts){
  if(!P||P.done){raf=0;return}
  const c=P.breath,orb=$('#pOrb');
  if(c&&orb){const dt=Math.min(100,ts-(P.bLast||ts));P.bLast=ts;if(!P.paused&&P.stage==='run')P.bt+=dt/1000;
    const cyc=c[0]+c[1],t=P.bt%cyc;let k,lbl;if(t<c[0]){k=t/c[0];lbl='Breathe in'}else{k=1-(t-c[0])/c[1];lbl='Breathe out'}
    const e=.5-.5*Math.cos(Math.PI*k);if(!reduceMotion)orb.style.transform='scale('+(.5+.5*e)+')';else orb.style.transform='scale('+(k>.5?1:.6)+')';
    const l=$('#pBl');if(l&&l.textContent!==lbl)l.textContent=lbl}
  raf=requestAnimationFrame(breathLoop)}
function startPractice(flows,name,kind){
  const fl=flows.filter(Boolean),steps=buildSteps(fl);if(!steps.length){toast('Nothing to play yet');return}
  try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}
  try{if(synth){const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}}catch(e){}
  if(P&&P.timer)clearInterval(P.timer);
  P={steps,flows:fl,name,kind,items:fl.map(f=>f.name),stage:'run',i:0,paused:false,confirming:false,done:false,saved:null,startedAt:new Date().toISOString(),activeMs:0,last:Date.now(),endAt:0,remMs:0,planned:steps.reduce((n,s)=>n+s.secs,0),pre:{},post:{},breath:breathCfg(),bt:0,bLast:0};
  P.timer=setInterval(tick,250);if(!raf)raf=requestAnimationFrame(breathLoop);show('ovPrac');
  if(getPref('settings').checkin==='both'){P.stage='pre';P.paused=true;drawPre()}else beginSteps()}
function beginSteps(){P.stage='run';P.paused=false;P.last=Date.now();loadStep(0);drawPractice();requestWake()}
function loadStep(i){P.i=i;const s=P.steps[i];P.remMs=s.secs*1000;P.endAt=Date.now()+P.remMs;if(!P.paused)P.last=Date.now();if($('#pName'))updStep();speakStep()}
function remaining(){return P.paused?P.remMs:Math.max(0,P.endAt-Date.now())}
function pausePrac(){if(P.paused)return;P.activeMs+=Date.now()-P.last;P.remMs=Math.max(0,P.endAt-Date.now());P.paused=true}
function resumePrac(){if(!P.paused)return;P.paused=false;P.last=Date.now();P.endAt=Date.now()+P.remMs}
function tick(){if(!P||P.done||P.paused)return;const now=Date.now();P.activeMs+=now-P.last;P.last=now;const r=remaining();updTime(r);if(r<=0)advance(true)}
function advance(auto){if(P.i>=P.steps.length-1){finishPrac();return}if(auto)chime();loadStep(P.i+1)}
function prevStep(){const s=P.steps[P.i],el=s.secs*1000-remaining();loadStep(el>3000||P.i===0?P.i:P.i-1)}
function updTime(rem){
  const s=P.steps[P.i],tot=s.secs*1000,frac=Math.min(1,rem/tot);
  $('#pTime').textContent=clock(Math.ceil(rem/1000));$('#pPg').style.strokeDashoffset=String(CIRC*(1-frac));
  const before=P.steps.slice(0,P.i).reduce((n,x)=>n+x.secs,0),pct=Math.min(100,(before+(s.secs-rem/1000))/P.planned*100);
  $('#pBar').firstElementChild.style.width=pct+'%'}
function updStep(){
  const s=P.steps[P.i],n=P.steps[P.i+1];
  $('#pLbl').textContent=s.flowName;$('#pOf').textContent='Movement '+(s.mi+1)+' of '+s.mc;$('#pName').textContent=s.name;
  const sd=$('#pSide');sd.hidden=!s.side;sd.textContent=s.side||'';$('#pIns').textContent=s.text||'';
  $('#pNext').textContent=n?(n.flowName!==s.flowName?'Next flow: '+n.flowName:'Next: '+n.name+(n.side?' ('+n.side.toLowerCase()+')':'')):'Last movement';
  $('#pGo').innerHTML=ic(P.paused?'play':'pause');$('#pGo').setAttribute('aria-label',P.paused?'Resume':'Pause');
  $('#pRing').classList.toggle('breathe',!P.paused&&!P.breath);updTime(remaining())}
function ratingRows(w){
  const cur=P[w]||{};
  const row=(k,label,lo,hi)=>`<div class="rate-row"><div class="rate-h"><b>${label}</b><span>${lo} to ${hi}</span></div><div class="rate" role="group" aria-label="${label}">${[1,2,3,4,5].map(v=>`<button type="button" data-p="rate" data-w="${w}" data-k="${k}" data-v="${v}" class="${cur[k]===v?'on':''}" aria-pressed="${cur[k]===v}">${v}</button>`).join('')}</div></div>`;
  return row('mood','Mood','low','great')+row('energy','Energy','drained','energised')}
const footBtns=h=>`<div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:560px;padding:0 20px calc(20px + env(safe-area-inset-bottom,0px))">${h}</div>`;
function drawPre(){
  $('#ovPrac').innerHTML=`<div class="prac-top"><button class="icon-btn" data-p="precancel" aria-label="Cancel">${ic('x')}</button><div class="lbl">${esc(P.name)}</div><span style="width:44px"></span></div><div class="prac-main" style="justify-content:center"><h2 style="font-size:30px">How are you feeling?</h2><p class="ins" style="color:var(--ink2)">Optional. Tap a number for each, or skip it.</p>${ratingRows('pre')}</div>${footBtns('<button class="btn pri" data-p="begin" id="pBegin">Skip and start</button><button class="btn ghost" data-p="nocheck">Skip and do not ask again</button>')}`}
function drawPractice(){
  P.confirming=false;
  $('#ovPrac').innerHTML=`<div class="prac-top"><button class="icon-btn" data-p="x" aria-label="End session">${ic('x')}</button><div class="lbl" id="pLbl"></div><button class="icon-btn" data-p="snd" id="pSnd" aria-label="Sound and voice on or off">${ic(soundOn?'vol':'mute')}</button></div><div class="bar" id="pBar"><i></i></div><div class="prac-main"><div class="of" id="pOf"></div><div class="ring${P.breath?'':' breathe'}" id="pRing"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="45"/><circle class="pg" id="pPg" cx="50" cy="50" r="45" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg><div class="dig"><span id="pTime" aria-live="off"></span></div></div>${P.breath?'<div class="breath"><div class="orbwrap"><div class="orb" id="pOrb"></div></div><span id="pBl">Breathe in</span></div>':''}<h2 class="mvname" id="pName"></h2><span class="side" id="pSide" hidden></span><p class="ins" id="pIns"></p><div class="next" id="pNext"></div></div><div class="prac-sub"><button class="btn ghost" data-p="plus">+15 sec</button><button class="btn ghost" data-p="skipflow">Skip flow</button></div><div class="prac-ctl"><button class="icon-btn" data-p="prev" aria-label="Previous">${ic('prev')}</button><button class="go" data-p="go" id="pGo"></button><button class="icon-btn" data-p="next" aria-label="Next">${ic('next')}</button></div>`;
  updStep()}
function drawEnd(){
  const secs=Math.round((P.activeMs+(P.paused?0:Date.now()-P.last))/1000);
  $('#ovPrac').innerHTML=`<div class="prac-top"><span style="width:44px"></span><div class="lbl">Paused</div><span style="width:44px"></span></div><div class="prac-main" style="justify-content:center"><h2 style="font-size:30px">End this session?</h2><p class="ins" style="color:var(--ink2)">${esc(P.name)} · ${fmtDur(secs)} so far</p></div>${footBtns('<button class="btn pri" data-p="keep">Keep going</button><button class="btn" data-p="later">Save and continue later</button><button class="btn" data-p="endsave">End and save to history</button><button class="btn danger" data-p="discard">End without saving</button>')}`}
function areaSecsNow(){
  const out={};for(let j=0;j<=P.i;j++){const s=P.steps[j],secs=j<P.i?s.secs:Math.max(0,s.secs-remaining()/1000),f=P.flows[s.fi];
    ((f&&f.areas)||[]).forEach(a=>{out[a]=(out[a]||0)+secs})}
  Object.keys(out).forEach(k=>out[k]=Math.round(out[k]));return out}
async function saveHistory(completed){
  const secs=Math.round(P.activeMs/1000);
  const h={id:rid('h_'),kind:P.kind,name:P.name,items:P.items,startedAt:P.startedAt,endedAt:new Date().toISOString(),plannedSecs:P.planned,activeSecs:secs,completed,note:'',areas:areaSecsNow()};
  if(P.pre.mood||P.pre.energy)h.pre=Object.assign({},P.pre);
  P.saved=h;await put('history',h)}
const pausedSess=()=>{const v=getPref('paused').s;return v&&Array.isArray(v.flows)&&v.flows.length?v:null};
const clearPaused=()=>{if(P&&P.resumed&&pausedSess())setPref('paused',{s:null})};
let rsArm=false;
function renderResume(){
  const el=$('#resumeBar');if(!el)return;const v=pausedSess();
  if(!v||P){el.hidden=true;return}
  const steps=buildSteps(v.flows),st=steps[Math.min(v.i|0,steps.length-1)];
  el.hidden=false;
  el.innerHTML=`<div class="t"><b>${esc(v.name)} is paused</b><small>${st?'Movement '+(st.mi+1)+' of '+st.mc+' in '+esc(st.flowName)+' · ':''}${fmtDur(Math.round((v.activeMs||0)/1000))} done · saved ${shortDate(v.savedAt)}</small></div><button class="btn pri" data-rs="go">Resume</button><button class="btn ghost" data-rs="drop">${rsArm?'Tap again to discard':'Discard'}</button>`}
function resumeSaved(){
  const v=pausedSess();if(!v)return;const fl=v.flows,steps=buildSteps(fl);
  if(!steps.length){toast('That session cannot be resumed');return}
  try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}
  try{if(synth){const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}}catch(e){}
  if(P&&P.timer)clearInterval(P.timer);
  const i=Math.min(Math.max(0,v.i|0),steps.length-1);
  P={steps,flows:fl,name:v.name,kind:v.kind,items:fl.map(f=>f.name),stage:'run',i:0,paused:true,confirming:false,done:false,saved:null,resumed:true,startedAt:v.startedAt,activeMs:+v.activeMs||0,last:Date.now(),endAt:0,remMs:0,planned:steps.reduce((n,x)=>n+x.secs,0),pre:v.pre||{},post:{},breath:breathCfg(),bt:0,bLast:0};
  P.timer=setInterval(tick,250);if(!raf)raf=requestAnimationFrame(breathLoop);show('ovPrac');
  loadStep(i);P.remMs=Math.min(steps[i].secs*1000,Math.max(1000,+v.remMs||steps[i].secs*1000));drawPractice();requestWake();renderResume()}
$('#resumeBar').addEventListener('click',e=>{
  const b=e.target.closest('[data-rs]');if(!b)return;
  if(b.dataset.rs==='go')resumeSaved();
  else if(rsArm){rsArm=false;setPref('paused',{s:null})}
  else{rsArm=true;renderResume();setTimeout(()=>{rsArm=false;renderResume()},3000)}});
function closePrac(){if(P&&P.timer)clearInterval(P.timer);P=null;stopSay();releaseWake();hide('ovPrac')}
async function finishPrac(){
  pausePrac();clearPaused();P.done=true;clearInterval(P.timer);chime();stopSay();if(getPref('settings').voice!=='off')say('Session complete.');releaseWake();await saveHistory(true);
  const ask=getPref('settings').checkin!=='off';
  $('#ovPrac').innerHTML=`<div class="prac-top"><span style="width:44px"></span><div class="lbl">Session complete</div><span style="width:44px"></span></div><div class="prac-main" style="justify-content:center"><h2 style="font-size:40px">Done</h2><p class="ins">${esc(P.name)} · ${fmtDur(P.saved.activeSecs)}</p>${ask?'<p class="ins" style="color:var(--ink2);font-size:16px">How do you feel now? Optional.</p>'+ratingRows('post'):''}<label class="f" style="width:100%;text-align:left">Note (optional)<textarea id="pNote" rows="3" placeholder="How did it feel?"></textarea></label></div>${footBtns('<button class="btn pri" data-p="savenote">Save and close</button>')}`}
$('#ovPrac').addEventListener('click',async e=>{
  const b=e.target.closest('[data-p]');if(!b||!P)return;const a=b.dataset.p;
  if(a==='x'){pausePrac();stopSay();P.confirming=true;drawEnd()}
  else if(a==='precancel')closePrac();
  else if(a==='begin')beginSteps();
  else if(a==='nocheck'){setPref('settings',{checkin:'off'});toast('Check-ins are off. Turn them back on in Settings.');beginSteps()}
  else if(a==='rate'){const w=b.dataset.w,k=b.dataset.k,v=+b.dataset.v;P[w]=P[w]||{};if(P[w][k]===v)delete P[w][k];else P[w][k]=v;
    b.parentElement.querySelectorAll('button').forEach(x=>{const on=P[w][k]===+x.dataset.v;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
    const pb=$('#pBegin');if(pb&&w==='pre')pb.textContent=(P.pre.mood||P.pre.energy)?'Start':'Skip and start'}
  else if(a==='keep'){resumePrac();drawPractice()}
  else if(a==='later'){pausePrac();const sv={name:P.name,kind:P.kind,flows:clone(P.flows),i:P.i,remMs:P.remMs,activeMs:P.activeMs,startedAt:P.startedAt,pre:P.pre,savedAt:Date.now()};closePrac();await setPref('paused',{s:sv});toast('Saved. Resume it from the top of the app.')}
  else if(a==='endsave'){pausePrac();clearPaused();if(P.activeMs>=10000){await saveHistory(false);toast('Saved to history')}else toast('Too short to log');closePrac()}
  else if(a==='discard'){clearPaused();closePrac()}
  else if(a==='snd'){soundOn=!soundOn;if(!soundOn)stopSay();$('#pSnd').innerHTML=ic(soundOn?'vol':'mute')}
  else if(a==='go'){if(P.paused)resumePrac();else{pausePrac();stopSay()}updStep()}
  else if(a==='prev'){prevStep()}
  else if(a==='skipflow'){const cur=P.steps[P.i].fi;let j=P.i+1;while(j<P.steps.length&&P.steps[j].fi===cur)j++;if(j>=P.steps.length)toast('This is the last flow');else loadStep(j)}
  else if(a==='next'){advance(false)}
  else if(a==='plus'){if(P.paused)P.remMs+=15000;else P.endAt+=15000;updTime(remaining())}
  else if(a==='savenote'){const n=($('#pNote').value||'').trim(),post=(P.post.mood||P.post.energy)?Object.assign({},P.post):null;
    if(P.saved&&(n||post)){if(n)P.saved.note=n;if(post)P.saved.post=post;await put('history',P.saved)}closePrac();toast('Session logged')}});

/* ---------- settings, backup and restore ---------- */
function exportObj(){const o={app:'yoga-flow-practice',version:1,exportedAt:new Date().toISOString()};for(const k of KEYS)o[k]=[...ST.d[k].values()];return o}
async function importData(o){
  let n=0;const okId=x=>x&&typeof x.id==='string'&&/^[A-Za-z0-9_.~:@+-]{1,120}$/.test(x.id);
  for(const k of KEYS)for(const x of(Array.isArray(o[k])?o[k]:[])){
    if(!okId(x))continue;
    if(k==='flows'&&!x.deleted&&!(typeof x.name==='string'&&Array.isArray(x.moves)))continue;
    if(k==='routines'&&!x.deleted&&!(typeof x.name==='string'&&Array.isArray(x.items)))continue;
    if(k==='history'&&typeof x.endedAt!=='string')continue;
    await put(k,x);n++}
  return n}
const localCount=()=>KEYS.reduce((n,k)=>n+ST.local[k].size,0);
function openSettings(sec){
  renderSettings();show('ovSet');
  if(!sec){const bd=$('#ovSet .ov-body');if(bd)bd.scrollTop=0}
  if(sec)requestAnimationFrame(()=>{const el=$('#'+sec);if(!el)return;el.scrollIntoView({block:'start'});const i=el.querySelector('input');if(i)i.focus({preventScroll:true})})}
function renderSettings(){
  const cloud=ST.mode==='cloud',s=getPref('settings'),g=getPref('goals');
  const opt=(v,l,cur)=>`<option value="${v}"${v===cur?' selected':''}>${l}</option>`;
  $('#setBody').innerHTML=`<div class="set-sec"><h3>Appearance</h3>
  <div class="pal" role="group" aria-label="Colour theme">${PALETTES.map(p=>`<button type="button" data-pal="${p.id}" aria-pressed="${curPalette()===p.id}"><span class="sw2" aria-hidden="true"><i style="background:${p.a}"></i><i style="background:${p.b}"></i></span>${p.name}</button>`).join('')}</div>
  <label class="f">Light or dark<select id="sMode">${opt('auto','Match my phone',themeMode())}${opt('light','Light',themeMode())}${opt('dark','Dark',themeMode())}</select></label></div>
  <div class="set-sec"><h3>Practice</h3>
  <label class="f">Spoken cues<select id="sVoice">${opt('off','Off',s.voice)}${opt('name','Movement names',s.voice)}${opt('full','Names and instructions',s.voice)}</select></label>
  <label class="f">Breath guide<select id="sBreath">${opt('off','Off',s.breath)}${opt('4-6','Calm: in 4, out 6',s.breath)}${opt('5-5','Even: in 5, out 5',s.breath)}${opt('6-8','Slow: in 6, out 8',s.breath)}${opt('custom','Custom',s.breath)}</select></label>
  ${s.breath==='custom'?`<div class="row2"><label class="f">Breathe in (sec)<input id="sIn" type="number" min="1" max="15" inputmode="numeric" value="${+s.breathIn||4}"></label><label class="f">Breathe out (sec)<input id="sOut" type="number" min="1" max="15" inputmode="numeric" value="${+s.breathOut||6}"></label></div>`:''}
  <label class="f">Keep the screen on during practice<select id="sWake">${opt('on','On',s.wake===false?'off':'on')}${opt('off','Off',s.wake===false?'off':'on')}</select></label>
  <label class="f">Pace<select id="sPace">${opt('1.25','Slower (timings 25% longer)',String(+s.pace||1))}${opt('1','Normal',String(+s.pace||1))}${opt('0.8','Faster (timings 20% shorter)',String(+s.pace||1))}</select></label>
  <label class="f">Mood and energy check-in<select id="sCheck">${opt('both','Before and after',s.checkin)}${opt('after','After only',s.checkin)}${opt('off','Off',s.checkin)}</select></label>
  <p class="hint">Spoken cues use your phone's voice and follow the sound button in practice mode. An iPhone may mute web sound when the silent switch is on. Pace changes the time given to each movement in practice mode.</p></div>
  <div class="set-sec" id="secGoals"><h3>Weekly goals</h3><p>Set a number to track it on the History tab, or 0 to turn it off.</p><div class="row2"><label class="f">Sessions<input id="gSess" type="number" min="0" max="50" inputmode="numeric" value="${+g.sessions||0}"></label><label class="f">Minutes<input id="gMin" type="number" min="0" max="2000" step="5" inputmode="numeric" value="${+g.minutes||0}"></label></div></div>
  <div class="set-sec"><h3>Where your data lives</h3><p>${cloud?'Your flows, routines and history save to your '+(ST.sb?'own database':'Claude account')+', so they stay put and show up on any device where you open this app signed in.':'Your flows, routines and history save in this browser on this device only. Clearing website data in Safari would erase them, so make a backup now and then.'}</p></div>
  <div class="set-sec"><h3>Backup</h3><p>${plural(ST.d.flows.size,'saved flow')}, ${plural(ST.d.routines.size,'saved routine')} and ${plural(ST.d.history.size,'logged session')}. Starter flows are built in and are not part of the backup unless you edited them. Favourites, goals and settings are included.</p><div class="row2">${ST.dl?'<button class="btn" data-s="save">Save backup file</button>':''}<button class="btn" data-s="copy">Copy backup text</button></div><textarea id="bk" rows="4" readonly hidden aria-label="Backup text"></textarea></div>
  <div class="set-sec"><h3>Restore</h3><p>Choose a backup file or paste backup text. Items with the same id are replaced, everything else is kept.</p><input type="file" id="bkFile" accept=".json,application/json"><textarea id="bkIn" rows="4" placeholder="Or paste backup text here" aria-label="Paste backup text"></textarea><button class="btn" data-s="restore">Restore</button></div>
  ${cloud&&localCount()?`<div class="set-sec"><h3>Earlier data on this device</h3><p>This device has ${plural(localCount(),'item')} saved from before you were signed in. Copy them to your account to keep them.</p><button class="btn pri" data-s="migrate">Copy to my account</button></div>`:''}`;
  if(ST.sb)$('#setBody').insertAdjacentHTML('beforeend',`<div class="set-sec"><h3>Account</h3><p>Signed in as ${esc(ST.email)}.</p><button class="btn" data-s="signout">Sign out</button></div>`)}
$('#setBody').addEventListener('change',e=>{
  const t=e.target,n=(v,lo,hi,d)=>Math.min(hi,Math.max(lo,Math.round(+v)||d));
  if(t.id==='sVoice')setPref('settings',{voice:t.value});
  else if(t.id==='sBreath'){setPref('settings',{breath:t.value});renderSettings()}
  else if(t.id==='sCheck')setPref('settings',{checkin:t.value});
  else if(t.id==='sWake')setPref('settings',{wake:t.value!=='off'});
  else if(t.id==='sPace')setPref('settings',{pace:+t.value||1});
  else if(t.id==='sMode')setMode(t.value);
  else if(t.id==='sIn')setPref('settings',{breathIn:n(t.value,1,15,4)});
  else if(t.id==='sOut')setPref('settings',{breathOut:n(t.value,1,15,6)});
  else if(t.id==='gSess')setPref('goals',{sessions:n(t.value,0,50,0)});
  else if(t.id==='gMin')setPref('goals',{minutes:n(t.value,0,2000,0)})});
$('#setBody').addEventListener('click',async e=>{
  const pb=e.target.closest('[data-pal]');if(pb){applyPalette(pb.dataset.pal);setPref('settings',{palette:pb.dataset.pal});renderSettings();return}
  const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
  if(a==='save'){try{await ST.dl.save({filename:'yoga-backup-'+dayKey(new Date())+'.json',data:JSON.stringify(exportObj(),null,1)});toast('Backup saved')}catch(err){if(!err||err.code!=='declined')toast('Could not save the file. Use Copy backup text instead.')}}
  else if(a==='copy'){const t=JSON.stringify(exportObj()),ta=$('#bk');ta.value=t;try{await navigator.clipboard.writeText(t);toast('Backup copied')}catch(err){ta.hidden=false;ta.focus();ta.select();toast('Select and copy the text shown')}}
  else if(a==='restore'){let txt=$('#bkIn').value.trim();const f=$('#bkFile').files[0];if(f&&!txt){try{txt=await f.text()}catch(err){}}
    try{const o=JSON.parse(txt);const n=await importData(o);toast(n?'Restored '+plural(n,'item'):'Nothing to restore in that backup');renderSettings()}catch(err){toast('That does not look like a backup from this app')}}
  else if(a==='signout'){try{await ST.sb.auth.signOut()}catch(err){toast('Could not sign out. Try again.')}}
  else if(a==='migrate'){const o={};for(const k of KEYS)o[k]=[...ST.local[k].values()];const n=await importData(o);toast('Copied '+plural(n,'item')+' to your account');renderSettings()}});

/* ---------- wiring ---------- */
$$('[data-ic]').forEach(el=>{el.outerHTML=ic(el.dataset.ic)});
$$('.tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
$('#fab').onclick=()=>V.tab==='flows'?openFlowEditor():openRoutineEditor();
$('#q').oninput=e=>{V.q=e.target.value.trim();renderFlows()};
$('#kindSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;V.kind=b.dataset.k;$$('#kindSeg button').forEach(x=>x.classList.toggle('on',x===b));renderFlows()};
$('#fCat').onchange=e=>{V.cat=e.target.value;renderFlows()};
$('#fEq').onchange=e=>{V.eq=e.target.value;renderFlows()};$('#favOnly').onclick=()=>{V.fav=!V.fav;renderFlows()};
$('#dBody').onclick=e=>{const b=e.target.closest('#dFav');if(!b)return;toggleFav('flows',D);const on=isFav('flows',D);b.setAttribute('aria-pressed',String(on));b.textContent=on?'In favourites':'Add to favourites'};
$('#histTop').onclick=e=>{
  const t=e.target.closest('[data-tip]');if(t){const el=$('#'+t.dataset.tipFor);if(el)el.textContent=t.dataset.tip;return}
  const r=e.target.closest('[data-r]');if(r){V.range=+r.dataset.r;renderHistory();return}
  const w=e.target.closest('[data-w]');if(w){V.wk=w.dataset.w;renderHistory();return}
  if(e.target.closest('#goalBtn')){openSettings('secGoals')}};$('#fArea').onchange=e=>{V.area=e.target.value;renderFlows()};
$('#flowList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='fav'){toggleFav('flows',b.dataset.id);return}const f=flowById(b.dataset.id);if(!f)return;b.dataset.act==='open'?openDetail(f.id):startPractice([f],f.name,'flow')};
$('#routineList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='fav'){toggleFav('routines',b.dataset.id);return}const r=allRoutines().find(x=>x.id===b.dataset.id);if(!r)return;
  if(b.dataset.act==='edit')openRoutineEditor(r.id);else{const fs=routineFlows(r);fs.length?startPractice(fs,r.name,'routine'):toast('This routine has no flows left')}};
$('#histList').onclick=e=>{const b=e.target.closest('[data-act="hdel"]');if(!b)return;twoStep(b,()=>del('history',b.dataset.id))};
/* theme: a colour palette (Lavender, Sage, Sea, Clay), each with a light and a dark version. Light/dark follows the phone until you choose. */
const PALETTES=[{id:'lav',name:'Lavender',a:'#6B54B0',b:'#B7A4F0'},{id:'sage',name:'Sage',a:'#3C7A4E',b:'#8DD39C'},{id:'sea',name:'Sea',a:'#2D7185',b:'#7CC8DC'},{id:'clay',name:'Clay',a:'#B25A3C',b:'#E8A58B'}];
const sysDark=()=>!!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);
const curTheme=()=>document.documentElement.getAttribute('data-theme')||(sysDark()?'dark':'light');
const themeMode=()=>document.documentElement.getAttribute('data-theme')||'auto';
const curPalette=()=>document.documentElement.getAttribute('data-palette')||'lav';
function paintTheme(){const t=curTheme(),b=$('#bTheme');b.innerHTML=ic(t==='dark'?'sun':'moon');b.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme');
  requestAnimationFrame(()=>{const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(bg)$$('meta[name="theme-color"]').forEach(m=>{m.content=bg})})}
function applyPalette(id){if(!PALETTES.some(p=>p.id===id))id='lav';document.documentElement.setAttribute('data-palette',id);try{localStorage.setItem('yoga-palette',id)}catch(e){}paintTheme()}
function setMode(m){if(m==='auto'){document.documentElement.removeAttribute('data-theme');try{localStorage.removeItem('yoga-theme')}catch(e){}}else{document.documentElement.setAttribute('data-theme',m);try{localStorage.setItem('yoga-theme',m)}catch(e){}}paintTheme()}
$('#bTheme').onclick=()=>setMode(curTheme()==='dark'?'light':'dark');
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',paintTheme)}catch(e){}
paintTheme();
$('#bSettings').onclick=()=>openSettings();
$$('[data-close]').forEach(b=>b.onclick=()=>hide(b.dataset.close));
$('#dEdit').onclick=()=>{hide('ovDetail');openFlowEditor(D)};
$('#dPlay').onclick=()=>{const f=flowById(D);if(!f)return;hide('ovDetail');startPractice([f],f.name,'flow')};

/* ---------- routine builder ---------- */
const POSRANK={'seated':0,'cross-legged':0,'kneeling':1,'tabletop':1,"child's pose":1,'downward dog':2,'plank':2,'standing':3,'forward fold':3,'lying on front':4,'lying on back':5};
const rank=p=>{const k=norm(p);return k in POSRANK?POSRANK[k]:2.5};
const lc=a=>a.map(x=>x.toLowerCase());
function posPath(from,to,trans,max){
  const a=norm(from),b=norm(to);if(!a||!b||a===b)return[];
  const q=[[a,[]]],seen=new Set([a]);
  while(q.length){const[cur,path]=q.shift();if(path.length>=max)continue;
    for(const t of trans){if(norm(t.start)!==cur)continue;const n=norm(t.end);if(seen.has(n))continue;const np=path.concat(t);if(n===b)return np;seen.add(n);q.push([n,np])}}
  return null}
function buildRoutine(o){
  const all=allFlows(),trans=all.filter(f=>f.kind==='transition'),notes=[],target=o.len*60;
  const sava=all.find(f=>f.kind==='standalone'&&/savasana/i.test(f.name));
  const hs=history(),since=Date.now()-14*864e5,done={};
  hs.filter(h=>new Date(h.endedAt).getTime()>=since).forEach(h=>Object.entries(h.areas||{}).forEach(([a,s])=>{done[a]=(done[a]||0)+(+s||0)}));
  const real=AREAS.filter(a=>a!=='Full body');let mode=o.focus,focus=[];
  if(mode==='areas')focus=o.areas.slice();
  else if(mode==='neglected'){
    if(Object.keys(done).length)focus=real.map(a=>[a,(done[a]||0)+Math.random()]).sort((x,y)=>x[1]-y[1]).slice(0,4).map(x=>x[0]);
    else{mode='balanced';notes.push('No practice history yet, so this is a balanced draft.')}}
  if(mode==='neglected')notes.push('Focus areas: '+lc(focus).join(', ')+'.');
  const want=new Set(mode==='balanced'?real:focus),recent=new Set(hs.slice(0,3).flatMap(h=>h.items||[]));
  const endFlow=o.end==='__sava'?sava:null;
  if(o.end==='__sava'&&!sava)notes.push('There is no Savasana flow in your library, so the routine has no final rest.');
  const pool=all.filter(f=>f.kind==='standalone'&&f!==endFlow);
  const info=new Map(),cov={},chosen=[];let used=endFlow?flowSecs(endFlow):0;
  const score=f=>{let s=0;const hit=[];for(const a of f.areas||[]){if(a==='Full body'){s+=.25;continue}if(want.has(a)){s+=1/(1+(cov[a]||0));hit.push(a)}}
    if(isFav('flows',f.id))s+=.4;if(recent.has(f.name))s-=.5;return{s:s+Math.random()*1.2,hit}};
  const addOne=zero=>{let best=null;
    for(const f of pool){if(chosen.includes(f))continue;const secs=flowSecs(f);if(used+secs>target)continue;const sc=score(f);if(!sc.hit.length&&!zero)continue;
      const v=sc.s*Math.min(1,(secs+30)/180);if(!best||v>best.v)best={f,v,sc,secs}}
    if(!best)return false;chosen.push(best.f);info.set(best.f,best.sc);best.sc.hit.forEach(a=>{cov[a]=(cov[a]||0)+1});used+=best.secs+30;return true};
  while(chosen.length<12&&addOne(false)){}
  if(!chosen.length){while(chosen.length<4&&addOne(true)){}if(chosen.length)notes.push('Few flows matched, so I used general ones.')}
  const build=list=>{
    const j=new Map(list.map(f=>[f,Math.random()])),key=f=>(o.start&&norm(f.start)===norm(o.start))?-1:rank(f.start);
    const hops=(a,b)=>{if(!a||!b||norm(a)===norm(b))return 0;const p=posPath(a,b,trans,3);return p===null?9:p.length};
    const byRank=list.slice().sort((a,b)=>key(a)-key(b)||rank(a.end)-rank(b.end)||j.get(a)-j.get(b));
    const nn=()=>{const rest=list.slice(),out=[];let cur=o.start||'';
      if(!cur){const first=rest.slice().sort((a,b)=>rank(a.start)-rank(b.start)||j.get(a)-j.get(b))[0];cur=first?first.start:''}
      while(rest.length){let bi=0,bc=null;
        rest.forEach((f,i)=>{const c=[hops(cur,f.start),rank(f.start),j.get(f)];if(!bc||c[0]<bc[0]||(c[0]===bc[0]&&(c[1]<bc[1]||(c[1]===bc[1]&&c[2]<bc[2])))){bc=c;bi=i}});
        const f=rest.splice(bi,1)[0];out.push(f);cur=f.end||cur}
      return out};
    const assemble=sorted=>{
      const seq=[],gaps=[];let cur=o.start||'';
      const link=(from,to)=>{if(!from||!to)return;const p=posPath(from,to,trans,3);if(p===null){gaps.push(from+' to '+to);return}p.forEach(t=>seq.push({f:t,why:'Connects '+t.start.toLowerCase()+' to '+t.end.toLowerCase()}))};
      sorted.forEach(f=>{link(cur,f.start);seq.push({f});cur=f.end||cur});
      if(endFlow){link(cur,endFlow.start);seq.push({f:endFlow,fin:true})}else if(o.end)link(cur,o.end);
      return{seq,gaps}};
    const A=assemble(byRank),Bq=assemble(nn()),cost=r=>r.seq.length+r.gaps.length*5;
    return cost(Bq)<cost(A)?Bq:A};
  const tot=r=>r.seq.reduce((n,x)=>n+flowSecs(x.f),0);
  let list=chosen.slice(),res=build(list);
  while(tot(res)>target*1.12&&list.length>1){let w=list[0];list.forEach(f=>{if(info.get(f).s<info.get(w).s)w=f});list=list.filter(f=>f!==w);res=build(list)}
  const nm=a=>lc(a).join(', ');
  const items=res.seq.map(x=>{let why=x.why;
    if(!why){if(x.fin)why='Finishes with rest';else{const h=(info.get(x.f)||{}).hit||[];why=h.length?(mode==='neglected'?'Covers '+nm(h.slice(0,3))+', which you have not worked lately':'Covers '+nm(h.slice(0,3))):'Whole-body movement';if(isFav('flows',x.f.id))why+=' · favourite'}}
    return{uid:rid('u'),flowId:x.f.id,why}});
  [...new Set(res.gaps)].forEach(g=>notes.push('No transition in your library from '+g.toLowerCase()+'.'));
  const t=tot(res);if(chosen.length&&t<target*.7)notes.push('Your library only had about '+Math.max(1,Math.round(t/60))+' minutes of matching flows. Add more flows to fill the time.');
  const label=mode==='balanced'?'balanced':mode==='neglected'?'neglected areas':nm(focus.slice(0,3));
  return{items:t?items:[],notes,name:o.len+' min '+label}}
const B={len:15,focus:'balanced',areas:[]};
function renderBuild(){
  $$('#bLen button').forEach(b=>b.classList.toggle('on',+b.dataset.m===B.len));
  $$('#bFocus button').forEach(b=>b.classList.toggle('on',b.dataset.f===B.focus));
  $('#bAreas').hidden=B.focus!=='areas';
  $('#bAreas').innerHTML=AREAS.filter(a=>a!=='Full body').map(a=>`<button type="button" class="chip${B.areas.includes(a)?' on':''}" data-a="${esc(a)}" aria-pressed="${B.areas.includes(a)}">${esc(a)}</button>`).join('');
  $('#bHint').textContent={balanced:'A mix across the whole body.',neglected:'Targets the areas you have worked least in the last 14 days.',areas:'Choose one or more areas to focus on.'}[B.focus]}
function openBuild(){
  const ps=[...new Set([...POS,...allFlows().flatMap(f=>[f.start,f.end]).filter(Boolean)])],o=ps.map(p=>`<option>${esc(p)}</option>`).join('');
  $('#bStart').innerHTML='<option value="">Anywhere</option>'+o;$('#bEnd').innerHTML='<option value="__sava">Savasana (rest)</option><option value="">Anywhere</option>'+o;
  $('#bErr').textContent='';renderBuild();show('ovBuild')}
$('#buildBtn').onclick=openBuild;
$('#bLen').onclick=e=>{const b=e.target.closest('button');if(!b)return;B.len=+b.dataset.m;renderBuild()};
$('#bFocus').onclick=e=>{const b=e.target.closest('button');if(!b)return;B.focus=b.dataset.f;renderBuild()};
$('#bAreas').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=B.areas.indexOf(a);i<0?B.areas.push(a):B.areas.splice(i,1);renderBuild()};
$('#bGo').onclick=()=>{
  if(B.focus==='areas'&&!B.areas.length){$('#bErr').textContent='Pick at least one body area.';return}
  const opts={len:B.len,focus:B.focus,areas:B.areas.slice(),start:$('#bStart').value,end:$('#bEnd').value},res=buildRoutine(opts);
  if(!res.items.length){$('#bErr').textContent='Nothing in your library matches. Try other areas or add more flows.';return}
  hide('ovBuild');openRoutineEditor(null,{id:rid('r_'),name:res.name,notes:'',items:res.items},{opts,notes:res.notes})};
$('#rShuffle').onclick=()=>{
  if(!R||!R.meta||!R.meta.opts)return;const res=buildRoutine(R.meta.opts);
  if(!res.items.length){toast('Could not build another draft');return}
  R.r.items=res.items;R.meta.notes=res.notes;$('#rNote').textContent=res.notes.join(' ');renderRItems();renderPicker()};

/* ---------- quick exercise ---------- */
const Q={areas:[]};
function renderQAreas(){$('#qAreas').innerHTML=AREAS.filter(a=>a!=='Full body').map(a=>`<button type="button" class="chip${Q.areas.includes(a)?' on':''}" data-a="${esc(a)}" aria-pressed="${Q.areas.includes(a)}">${esc(a)}</button>`).join('')}
$('#qAreas').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=Q.areas.indexOf(a);i<0?Q.areas.push(a):Q.areas.splice(i,1);renderQAreas()};
$('#rQuick').onclick=()=>{
  if(!R)return;fillLists();const li=R.r.items[R.r.items.length-1],last=li?flowById(li.flowId):null;
  $('#qName').value='';$('#qText').value='';$('#qSecs').value=30;$('#qSides').checked=false;$('#qPos').value=(last&&last.end)||'Seated';
  Q.areas=[];$('#qErr').textContent='';renderQAreas();show('ovQuick');setTimeout(()=>$('#qName').focus(),50)};
$('#qGo').onclick=async()=>{
  const name=$('#qName').value.trim();if(!name){$('#qErr').textContent='Give the exercise a name.';$('#qName').focus();return}
  const pos=$('#qPos').value.trim(),f={id:rid('f_'),name,description:'',kind:'standalone',start:pos,end:pos,category:'Quick',areas:Q.areas.slice(),tags:['quick'],equipment:[],moves:[{name,text:$('#qText').value.trim(),secs:Math.max(5,Math.round(+$('#qSecs').value||30)),sides:$('#qSides').checked}]};
  await put('flows',f);if(!R)return;R.r.items.push({uid:rid('u'),flowId:f.id,why:'Quick exercise'});
  hide('ovQuick');renderRItems();renderPicker();toast('Added, and saved to your library')};

/* ---------- calendar reminder (.ics file) ---------- */
const DAYS=[['MO','Mo','Monday'],['TU','Tu','Tuesday'],['WE','We','Wednesday'],['TH','Th','Thursday'],['FR','Fr','Friday'],['SA','Sa','Saturday'],['SU','Su','Sunday']];
const CAL={days:new Set(['MO','TU','WE','TH','FR'])};
function renderCalDays(){$('#cDays').innerHTML=DAYS.map(([k,l,n])=>`<button type="button" class="chip${CAL.days.has(k)?' on':''}" data-d="${k}" aria-pressed="${CAL.days.has(k)}" aria-label="${n}" style="min-width:48px;min-height:44px">${l}</button>`).join('')}
$('#cDays').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.dataset.d;CAL.days.has(k)?CAL.days.delete(k):CAL.days.add(k);renderCalDays()};
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const icsFold=l=>{const out=[];let s=l;while(s.length>73){out.push(s.slice(0,73));s=' '+s.slice(73)}out.push(s);return out.join('\r\n')};
const p2=n=>String(n).padStart(2,'0');
const icsLocal=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(d.getHours())+p2(d.getMinutes())+'00';
const icsUtc=d=>d.getUTCFullYear()+p2(d.getUTCMonth()+1)+p2(d.getUTCDate())+'T'+p2(d.getUTCHours())+p2(d.getUTCMinutes())+p2(d.getUTCSeconds())+'Z';
function buildIcs(r,time,days){
  const[hh,mm]=time.split(':').map(Number),now=new Date(),idx=['SU','MO','TU','WE','TH','FR','SA'];let start=null;
  for(let i=0;i<8&&!start;i++){const d=new Date(now);d.setDate(now.getDate()+i);d.setHours(hh,mm,0,0);if(days.has(idx[d.getDay()])&&d>now)start=d}
  const mins=Math.max(10,Math.round(routineSecs(r)/60)),end=new Date(start.getTime()+mins*60000),fl=routineFlows(r).map(f=>f.name).join(', ');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yoga flow practice//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+r.id+'@yoga-flow-practice','DTSTAMP:'+icsUtc(now),'DTSTART:'+icsLocal(start),'DTEND:'+icsLocal(end),'RRULE:FREQ=WEEKLY;BYDAY='+[...days].join(','),'SUMMARY:'+icsEsc('Yoga: '+r.name),'DESCRIPTION:'+icsEsc(mins+' min. '+fl+'. Open your yoga app to play it.'),'BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:'+icsEsc('Yoga: '+r.name),'END:VALARM','END:VEVENT','END:VCALENDAR'];
  return L.map(icsFold).join('\r\n')+'\r\n'}
$('#cGo').onclick=async()=>{
  if(!CAL.days.size){toast('Pick at least one day');return}
  const r=R&&allRoutines().find(x=>x.id===R.r.id);if(!r){toast('Save the routine first');return}
  const slug=r.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'routine';
  try{await ST.dl.save({filename:'yoga-'+slug+'.ics',data:buildIcs(r,$('#cTime').value||'07:00',CAL.days)});toast('Calendar file ready. Open it to add the event.')}
  catch(err){if(!err||err.code!=='declined')toast('Could not save the calendar file.')}};

/* ---------- connect to the viewer's account (page works without it) ---------- */
const blobDl={save:async({filename,data})=>{const type=/\.ics$/.test(filename)?'text/calendar':'application/json';const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}};
const emptyD=()=>Object.fromEntries(KEYS.map(k=>[k,new Map()]));
async function cloudWrite(kind,o,delId){
  ST.pend=(ST.pend||0)+1;
  try{
    if(ST.sb){const r=delId?await ST.sb.from('docs').delete().eq('kind',kind).eq('id',delId):await ST.sb.from('docs').upsert({user_id:ST.uid,kind,id:o.id,data:o,updated_at:new Date().toISOString()});if(r.error)throw r.error}
    else if(delId)await ST.col[kind].doc(delId).delete();else await ST.col[kind].doc(o.id).set(o)
  }finally{ST.pend--}}
async function pullAll(){
  const d=emptyD();
  for(let from=0;;from+=1000){
    const r=await ST.sb.from('docs').select('kind,id,data').order('kind').order('id').range(from,from+999);
    if(r.error)throw r.error;
    r.data.forEach(x=>{if(d[x.kind])d[x.kind].set(x.id,Object.assign({},x.data,{id:x.id}))});
    if(r.data.length<1000)break}
  ST.d=d;scheduleRender()}
function toLogin(){
  ST.mode='local';ST.uid=null;ST.d=emptyD();if(P)closePrac();
  $$('.ov').forEach(o=>{o.hidden=true});show('ovLogin');scheduleRender();setTimeout(()=>{try{$('#lEmail').focus()}catch(e){}},50)}
async function enterCloud(sess){
  ST.uid=sess.user.id;ST.email=sess.user.email||'';
  try{await pullAll();ST.mode='cloud';hide('ovLogin');scheduleRender();if(localCount())toast('Earlier data on this device can be copied to your account from Settings.')}
  catch(e){const er=$('#lErr');console.error(e);er.textContent='Signed in, but your data could not be loaded. Check the database setup and try again.'+(e&&(e.code||e.message)?' ('+(e.code?e.code+': ':'')+(e.message||'')+')':'');er.hidden=false;try{await ST.sb.auth.signOut()}catch(x){}}}
async function connectSupabase(cfg){
  ST.dl=blobDl;ST.sb=window.supabase.createClient(cfg.url,cfg.anonKey);ST.d=emptyD();scheduleRender();
  ST.sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')toLogin()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ST.mode==='cloud'&&!ST.pend)pullAll().catch(()=>{})});
  const r=await ST.sb.auth.getSession();
  if(r.data&&r.data.session)await enterCloud(r.data.session);else toLogin()}
$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!ST.sb)return;const b=$('#lGo'),er=$('#lErr');er.hidden=true;b.disabled=true;b.textContent='Signing in...';
  try{const r=await ST.sb.auth.signInWithPassword({email:$('#lEmail').value.trim(),password:$('#lPass').value});
    if(r.error||!r.data.session){er.textContent='That email and password did not work.';er.hidden=false}
    else{$('#lPass').value='';await enterCloud(r.data.session)}}
  catch(x){er.textContent='Could not reach the server. Try again.';er.hidden=false}
  b.disabled=false;b.textContent='Sign in'});
async function connectCloud(){
  const cfg=window.YOGA_CONFIG;
  if(cfg&&cfg.url&&cfg.anonKey&&!/YOUR_/.test(cfg.url+cfg.anonKey)&&window.supabase&&window.supabase.createClient)return connectSupabase(cfg);
  try{
    if(!window.claude||!window.claude.use){ST.dl=blobDl;return}
    window.claude.use('downloads').then(d=>{ST.dl=d}).catch(()=>{});
    const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user)return;const uid=await user.id();if(!uid)return;
    const prof=db.doc('data/users/'+uid+'/profile');ST.col={};for(const k of KEYS)ST.col[k]=prof.collection(k);
    ST.d=Object.fromEntries(KEYS.map(k=>[k,new Map()]));ST.mode='cloud';
    for(const k of KEYS)ST.col[k].onSnapshot(snap=>{const m=new Map();snap.docs.forEach(d=>{const v=d.data();if(v)m.set(d.id,Object.assign({},v,{id:d.id}))});ST.d[k]=m;scheduleRender()},()=>toast('Lost the connection to your account.'));
    scheduleRender();if(localCount())toast('Now saving to your account. Copy older device data from Settings.')
  }catch(e){}}
fillLists();setTab('home');connectCloud();
})();
