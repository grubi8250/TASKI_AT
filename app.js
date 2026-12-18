'use strict';
const $=id=>document.getElementById(id), E=new TextEncoder(), D=new TextDecoder(), cats=CatalogTaxonomy.categories, DEMO='demo';const test=demoData();let thumbURLs=[],machines=[],db,route={cat:null,folders:[],machine:null,path:null},currentTab='catalog',selection=null,viewer=null,svgState=null,viewMode=null,renderID=0,editUntil=0,activeZip=null,toastTimer;
function readLocal(k,f){try{return JSON.parse(localStorage.getItem(k))??f;}catch{return f;}}let saved=readLocal('sp2-saved',{}),edits=readLocal('sp2-edits',{});const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};function button(t,fn,cls){const b=el('button',cls,t);b.type='button';b.onclick=fn;return b;}function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800);}function persist(){try{localStorage.setItem('sp2-saved',JSON.stringify(saved));localStorage.setItem('sp2-edits',JSON.stringify(edits));}catch{toast('Speicher nicht verfügbar – bitte Sicherung erstellen.');}updateCount();}function updateCount(){$('savedCount').textContent=Object.keys(saved).length;}function key(m,g,p){return JSON.stringify([m,g,p]);}function original(p){return String(p.article??'');}function actual(m,g,p){return edits[key(m,g,p.id)]?.number||original(p);}function rootPath(m){return m?.report.baum.find(n=>!n.parent||n.parent==='')?.path||',0';}
// The machine root is a navigation-only screen. Resolve every assembly by its
// own exact catalogue path, never by a selected row on the parent drawing.
function ownGroup(m,path){
 if(!m||!path||path===rootPath(m))return undefined;
 const g=m.report.gruppen.find(x=>x.path===path);if(!g)return undefined;
 const root=m.report.gruppen.find(x=>x.path===rootPath(m));
 // Older captures can contain the same machine overview on both levels.
 // Do not display that overview as if it were the selected assembly.
 const drawings=(g.zeichnungen||[]).filter(f=>!root?.zeichnungen?.includes(f));
 const models=(g.modelle||[]).filter(f=>!root?.modelle?.includes(f));
 return {...g,zeichnungen:drawings,modelle:models,overviewExcluded:drawings.length!==(g.zeichnungen||[]).length||models.length!==(g.modelle||[]).length};
}
function curr(){const m=machines.find(x=>x.id===route.machine);
 // Root BOM entries can be opened explicitly from search; the normal machine
 // entry remains a list-only overview.
 const g=route.searchRoot&&m&&route.path===rootPath(m)?m.report.gruppen.find(x=>x.path===route.path):ownGroup(m,route.path);
 return {m,g};
}
// Nested groups are navigation, not spare-part rows. Preserve the catalogue's
// original order and let a user jump directly to any descendant.
function descendants(m,path){
 const children=new Map();for(const n of m.report.baum){if(!children.has(n.parent))children.set(n.parent,[]);children.get(n.parent).push(n);}
 const items=[],visited=new Set([path]);
 const walk=(parent,trail)=>{for(const n of children.get(parent)||[]){if(visited.has(n.path))continue;visited.add(n.path);const names=[...trail,n.name];items.push({node:n,trail:names});walk(n.path,names);}};
 walk(path,[]);return items;
}
function subgroupPicker(m,path){
 const entries=descendants(m,path);if(!entries.length)return null;
 const panel=el('details','panel subgroup-picker'),summary=el('summary','subgroup-summary');
 summary.append(el('span','','Unterbaugruppen auswählen'),el('span','subgroup-count',String(entries.length)),el('span','subgroup-chevron','⌄'));
 panel.append(summary);const list=el('div','subgroup-list');
 for(const {node,trail} of entries){const b=button('',()=>navigate({...route,path:node.path}),'group subgroup-option');const name=el('div','subgroup-name',node.name);if(trail.length>1)name.append(el('span','muted subgroup-path',trail.slice(0,-1).join(' › ')));b.append(name,el('span','','›'));if(trail.length>1)b.classList.add('subgroup-deep');list.append(b);}
 panel.append(list);return panel;
}
function groupButton(m,n){const b=button('',()=>navigate({...route,path:n.path}),'group');const img=photo(overviewPhoto('baugruppe',route.cat,route.folders,m,n.path),'group-photo');if(img)b.append(img);b.append(el('span','',n.name),el('span','','›'));return b;}
function previousGroup(m,path){const n=m.report.baum.find(x=>x.path===path);const parent=n?.parent||path.slice(0,path.lastIndexOf(','));return parent===rootPath(m)?null:parent||null;}
function blockPageZoom(){// Safari's gesture events can still zoom despite viewport metadata.
 document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
 document.addEventListener('gesturechange',e=>e.preventDefault(),{passive:false});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&!e.target.closest?.('.view'))e.preventDefault();},{passive:false});
 document.addEventListener('wheel',e=>{if(e.ctrlKey&&!e.target.closest?.('.view'))e.preventDefault();},{passive:false});
}
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open('SpareParts2',1);r.onupgradeneeded=()=>r.result.createObjectStore('machines',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}function tx(mode,fn){return new Promise((ok,no)=>{const t=db.transaction('machines',mode),r=fn(t.objectStore('machines'));let result;r.onsuccess=()=>result=r.result;t.oncomplete=()=>ok(result);t.onerror=()=>no(t.error||r.error);t.onabort=()=>no(t.error||Error('Speicher abgebrochen'));});}
function cleanString(v,max=250){return typeof v==='string'&&!/[\x00-\x1f]|https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:token|authorization|cookie|session)\s*[:=/]/i.test(v)?v.slice(0,max):'';}
function validateReport(r,zip){if(r?.format!=='spareparts-machine-test-2'||!cleanString(r.maschine)||!Array.isArray(r.baum)||!Array.isArray(r.gruppen)||r.baum.length>4000||r.gruppen.length>4000)throw Error('Kein kompatibles Maschinenpaket');const seen=new Set();for(const n of r.baum){if(!/^,\d+(,\d+)*$/.test(n.path)||seen.has(n.path)||!cleanString(n.name))throw Error('Katalogbaum ungültig');seen.add(n.path);}const groupPaths=new Set();for(const g of r.gruppen){if(!seen.has(g.path)||groupPaths.has(g.path)||!Array.isArray(g.positionen)||g.positionen.length>10000)throw Error('Baugruppe ungültig');groupPaths.add(g.path);const ids=new Set();for(const p of g.positionen){if(!/^\d+:\d+$/.test(p.id)||ids.has(p.id)||!cleanString(p.article)||!cleanString(p.name))throw Error('Ersatzteil ungültig');ids.add(p.id);}for(const f of [...(g.zeichnungen||[]),...(g.modelle||[])])if(!zip.items.has(f))throw Error('Gruppendatei fehlt: '+f);for(const v of g.verknuepfungen||[]){if(!['vector','pixel','xvlWeb3d'].includes(v.typ))throw Error('Ansicht ungültig');for(const [id,val]of Object.entries(v.hotspots||{}))if(!/^\d+:\d+$/.test(id)||!cleanString(String(val)))throw Error('Verknüpfung ungültig');}}
 for(const m of r.modelle||[]){if(!zip.items.has(m.datei))throw Error('Modell fehlt');for(const b of m.puffer||[])for(const f of b.kandidaten||[])if(!zip.items.has(f))throw Error('Modellpuffer fehlt');}validatePictures(r,zip,seen);return r;}
function validatePictures(r,zip,paths){if(r.uebersichtsbilder===undefined)return;const pics=r.uebersichtsbilder;if(!Array.isArray(pics)||pics.length>500)throw Error('Übersichtsbilder ungültig');const used=new Set(),scopes=new Set(),placement=CatalogTaxonomy.validate(r.katalogEinordnung);if(pics.length&&!placement)throw Error('Bildeinordnung fehlt');for(const p of pics){const q=CatalogTaxonomy.validate(p),type=p.typ,scope=JSON.stringify([type,p.ordner,p.path||'']);if(!q||q.category!==placement.category||!CatalogTaxonomy.starts(placement.folders,q.folders)||!['kategorie','ordner','maschine','baugruppe'].includes(type)||!/^bilder\/[1-9]\d{0,3}\.png$/.test(p.datei)||!zip.items.has(p.datei)||zip.items.get(p.datei).size>6e6||used.has(p.datei)||scopes.has(scope)||![p.width,p.height].every(n=>Number.isInteger(n)&&n>0&&n<=1000)||type==='kategorie'&&q.folders.length!==0||type==='ordner'&&!q.folders.length||['maschine','baugruppe'].includes(type)&&q.folders.length!==placement.folders.length||type==='baugruppe'&&(!paths.has(p.path)||p.path===',0')||type!=='baugruppe'&&p.path!==undefined)throw Error('Übersichtsbild ungültig');used.add(p.datei);scopes.add(scope);}}
function pictureBlob(a,p){if(a.length<33||![137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v)||String.fromCharCode(...a.slice(12,16))!=='IHDR')throw Error('Ungültiges PNG-Übersichtsbild');const d=new DataView(a.buffer,a.byteOffset,a.byteLength);if(d.getUint32(16)!==p.width||d.getUint32(20)!==p.height)throw Error('Bildabmessungen stimmen nicht');return new Blob([a],{type:'image/png'});}
async function loadMachines(){const entries=db?await tx('readonly',s=>s.getAll()):[];machines=entries.map(x=>({id:x.id,...CatalogTaxonomy.fromStored(x),report:x.report,pictures:x.pictures||{}}));if(!readLocal('sp2-no-demo',false))machines.unshift({id:DEMO,category:2,folders:[],report:test.report});}
function clearViewer(){for(const url of thumbURLs)URL.revokeObjectURL(url);thumbURLs=[];renderID++;viewer?.dispose();viewer=null;if(svgState?.url)URL.revokeObjectURL(svgState.url);svgState=null;activeZip=null;}
function tab(t){currentTab=t;for(const x of ['catalog','saved','settings'])$(x).hidden=x!==t;document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(t!=='catalog')clearViewer();if(t==='catalog')renderCatalog();else if(t==='saved')renderSaved();else renderSettings();window.scrollTo(0,0);}document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
let globalQuery='',fromGlobalSearch=false;
function navigate(next,partId=null,fromSearch=false){clearViewer();route={folders:[],...next};const m=machines.find(x=>x.id===route.machine);
 fromGlobalSearch=fromSearch;
 route.searchRoot=!!(fromSearch&&partId&&m&&route.path===rootPath(m));
 if(m&&route.path===rootPath(m)&&!route.searchRoot)route.path=null;
 const {g}=curr();selection=g?.positionen.some(p=>p.id===partId)?partId:null;
 viewMode=null;renderCatalog();window.scrollTo(0,0);
}
function crumbs(){const c=$('crumb');c.replaceChildren();if(route.cat!==null){c.append(button('Katalog',()=>navigate({cat:null,machine:null,path:null})),el('span','','›'),button(cats[route.cat],()=>navigate({cat:route.cat,folders:[],machine:null,path:null})));for(let i=0;i<(route.folders||[]).length;i++){const f=route.folders[i];c.append(el('span','','›'),button(f,()=>navigate({cat:route.cat,folders:route.folders.slice(0,i+1),machine:null,path:null})));}}if(route.machine){const m=machines.find(x=>x.id===route.machine);c.append(el('span','','›'),button(m?.report.maschine||'Maschine',()=>navigate({...route,path:null})));if(route.path){const path=route.path.split(',').filter(Boolean);for(let i=2;i<=path.length;i++){const id=','+path.slice(0,i).join(','),n=m.report.baum.find(x=>x.path===id);if(!n)continue;c.append(el('span','','›'),button(n.name,()=>navigate({...route,path:id})));}}}}
function overviewPhoto(type,category,folders=[],m=null,path=null){const candidates=m?[m]:machines.filter(x=>x.category===category);for(const candidate of candidates)for(const p of candidate.report.uebersichtsbilder||[]){if(p.typ!==type||type==='baugruppe'&&p.path!==path)continue;if(['kategorie','ordner'].includes(type)){const q=CatalogTaxonomy.validate(p);if(!q||q.category!==category||q.folders.length!==folders.length||!CatalogTaxonomy.starts(q.folders,folders))continue;}const blob=candidate.pictures?.[p.datei];if(blob)return blob;}return null;}
function photo(blob,cls){if(!blob)return null;const img=el('img',cls);const u=URL.createObjectURL(blob);thumbURLs.push(u);img.src=u;img.alt='';img.decoding='async';img.onerror=()=>{img.hidden=true;URL.revokeObjectURL(u);};return img;}
function card(title,subtitle,fn,blob){const b=button('',fn,'card');const img=photo(blob,'card-photo');if(img)b.append(img);b.append(el('strong','',title),el('span','muted',subtitle));return b;}
// Search only the locally installed catalogue data. Keep each occurrence
// separate so the same article in different machine versions is discoverable.
function searchNormalize(v){return String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').trim().replace(/\s+/g,' ');}
function searchCatalog(query){
 const q=searchNormalize(query);if(q.length<2)return [];
 const words=q.split(' '),buckets=[[],[],[]];
 for(const m of machines){
  // The fictional demo is never confused with real machine results.
  for(const g of m.report.gruppen){
   for(const p of g.positionen){
    const number=actual(m.id,g.path,p),a=searchNormalize(number),o=searchNormalize(original(p)),n=searchNormalize(p.name);
    const haystack=a+' '+o+' '+n;
    if(!words.every(w=>haystack.includes(w)))continue;
    const rank=a===q||o===q?0:a.startsWith(q)||o.startsWith(q)?1:2;
    buckets[rank].push({m,g,p,number});
   }
  }
 }
 return buckets.flat();
}
function groupTrail(m,path){return m.report.baum.filter(n=>n.path!==rootPath(m)&&(n.path===path||path.startsWith(n.path+','))).map(n=>n.name).join(' › ');}
function openSearchResult({m,g,p}){
 navigate({cat:m.category,folders:m.folders||[],machine:m.id,path:g.path},p.id,true);
}
function globalSearchPanel(home){
 const panel=el('div','panel global-search'),h=el('h2','','Ersatzteilsuche'),bar=el('div','global-search-bar');
 const input=el('input','search'),clear=button('×',()=>{input.value='';update();input.focus();},'global-search-clear');
 input.id='globalSearch';input.type='search';input.placeholder='Artikelnummer oder Bezeichnung';input.value=globalQuery;
 input.setAttribute('aria-label','Ersatzteile in allen Maschinen suchen');input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='search';
 clear.setAttribute('aria-label','Suche leeren');
 const status=el('div','muted global-search-status'),results=el('div','global-search-results'),more=button('Weitere Treffer anzeigen',()=>appendPage());
 status.setAttribute('role','status');more.hidden=true;
 let matches=[],shown=0,timer;
 function appendPage(){
  for(const item of matches.slice(shown,shown+60)){
   const {m,g,p,number}=item,b=button('',()=>openSearchResult(item),'global-hit'),txt=el('div','global-hit-text');
   txt.append(el('div','global-hit-number',number),el('div','global-hit-name',p.name),
    el('div','global-hit-machine',m.report.maschine),el('div','muted global-hit-group',groupTrail(m,g.path)||g.name||'Maschinenebene'));
   if(number!==original(p))txt.append(el('div','muted','Original: '+original(p)));
   b.append(txt,el('span','global-hit-arrow','›'));results.append(b);
  }
  shown=Math.min(shown+60,matches.length);more.hidden=shown>=matches.length;
 }
 function execute(){
  results.replaceChildren();shown=0;matches=searchCatalog(globalQuery);
  status.textContent=matches.length===1?'1 Fundstelle':matches.length+' Fundstellen';
  if(!matches.length)results.append(el('div','empty','Keine passenden Ersatzteile gefunden.'));
  appendPage();
 }
 function update(immediate=false){
  clearTimeout(timer);globalQuery=input.value;const q=searchNormalize(globalQuery);
  clear.hidden=!globalQuery;home.hidden=!!q;results.replaceChildren();more.hidden=true;
  if(!q){status.textContent='Alle importierten Maschinen und Versionen';return;}
  if(q.length<2){status.textContent='Bitte mindestens zwei Zeichen eingeben.';return;}
  status.textContent='Suche …';
  if(immediate)execute();else timer=setTimeout(execute,140);
 }
 input.oninput=()=>update();input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();update(true);input.blur();}};
 bar.append(input,clear);panel.append(h,bar,status,results,more);update(true);return panel;
}
function renderCatalog(){clearViewer();crumbs();const body=$('catalogContent');body.replaceChildren();if(route.cat===null){body.append(el('h1','','Maschinenkatalog'));const grid=el('div','grid');cats.forEach((c,i)=>grid.append(card(c,`${machines.filter(m=>m.category===i&&m.id!==DEMO).length} Maschinen`,()=>navigate({cat:i,machine:null,path:null}),overviewPhoto('kategorie',i))));const home=el('div');home.append(grid,el('p','muted','Privater Prototyp · keine Original-App von TASKI.'),button('Maschine hinzufügen',()=>tab('settings'),'primary'));body.append(globalSearchPanel(home),home);return;}if(!route.machine){const folders=route.folders||[];body.append(el('h1','',folders.at(-1)||cats[route.cat]));const entries=CatalogTaxonomy.children(machines,route.cat,folders);if(!entries.length)body.append(el('div','panel empty','Noch keine Maschinen importiert.'));const grid=el('div','grid');for(const e of entries){if(e.type==='folder')grid.append(card(e.name,`${e.count} Katalogversionen`,()=>navigate({cat:route.cat,folders:[...folders,e.name],machine:null,path:null}),overviewPhoto('ordner',route.cat,[...folders,e.name])));else grid.append(card(e.name,`${e.m.report.gruppen.length} Baugruppen${e.m.id===DEMO?' · fiktive Beispieldaten':''}`,()=>navigate({cat:route.cat,folders,machine:e.m.id,path:null}),overviewPhoto('maschine',route.cat,folders,e.m)));}body.append(grid,button('+ Maschine hinzufügen',()=>tab('settings'),'primary'));return;}const {m,g}=curr();if(!m){navigate({cat:route.cat,folders:route.folders,machine:null,path:null});return;}
 const root=rootPath(m),path=route.path||root;
 if(route.path){const nav=el('div','assembly-nav');if(fromGlobalSearch)nav.append(button('‹ Suchergebnisse',()=>navigate({cat:null,machine:null,path:null})));else nav.append(button('‹ Zurück',()=>navigate({...route,path:previousGroup(m,path)})));body.append(nav);}
 body.append(el('h1','',g?.name||m.report.baum.find(n=>n.path===path)?.name||m.report.maschine));
 // Machine start: only the main assembly list, in the imported order.
 if(!route.path||path===root&&!route.searchRoot){const children=m.report.baum.filter(n=>n.parent===root);
  if(children.length){const panel=el('div','panel');panel.append(el('h2','','Baugruppen'));children.forEach(n=>panel.append(groupButton(m,n)));body.append(panel);}
  else body.append(el('div','panel empty','Keine Baugruppen vorhanden.'));
  return;
 }
 const picker=route.searchRoot?null:subgroupPicker(m,path);
 // Show the actual assembly drawing first, not an overview photo or parent graphic.
 if(g)renderAssembly(body,m,g,picker);
 else {body.append(el('div','panel empty','Für diese Baugruppe wurden keine eigenen Daten importiert.'));if(picker)body.append(picker);}
}

function renderAssembly(body,m,g,picker=null){const work=el('div','workspace'),left=el('div'),right=el('div','panel'),p=el('div','panel'),heading=el('div','panelhead');const modes=el('div','buttons');const b2=button('2D',()=>switchMode('2d')),b3=button('3D',()=>switchMode('3d'));b2.disabled=!g.zeichnungen?.length;b3.disabled=!g.modelle?.length;heading.append(el('h2','','Ansicht'),modes);modes.append(b2,b3);const v=el('div','view');v.id='view';const tools=el('div','toolbar'),note=el('p','view-status');note.hidden=true;const detail=el('div','panel');detail.id='detail';p.append(heading,v,tools,note);left.append(p);if(picker)left.append(picker);left.append(detail);const h=el('div','panelhead'),search=el('input','search');search.type='search';search.placeholder='Artikelnummer oder Bezeichnung';search.id='partSearch';h.append(el('h2','','Ersatzteilliste'),el('span','muted',`${g.positionen.length} Positionen`));const list=el('div','parts');list.id='parts';right.append(h,search,list);work.append(left,right);body.append(work);search.oninput=renderParts;renderParts();renderDetail();const first=preferredMode(g,viewMode);if(first)switchMode(first);else v.replaceChildren(el('div','empty',g.overviewExcluded?'Keine eigene Zeichnung vorhanden – Maschinenübersicht wird nicht angezeigt.':'Keine Zeichnung vorhanden.'));
 function preferredMode(g,requested){return requested==='2d'&&g.zeichnungen?.length?'2d':requested==='3d'&&g.modelle?.length?'3d':g.modelle?.length?'3d':g.zeichnungen?.length?'2d':null;}
 async function switchMode(mode,fallback=false){viewMode=mode;if(!fallback){note.hidden=true;note.textContent='';}const seq=++renderID;viewer?.dispose();viewer=null;if(svgState?.url)URL.revokeObjectURL(svgState.url);svgState=null;v.onpointerdown=v.onpointermove=v.onpointerup=v.onpointercancel=v.onwheel=null;v.replaceChildren(el('div','empty','Lade Ansicht …'));tools.replaceChildren();b2.classList.toggle('active',mode==='2d');b3.classList.toggle('active',mode==='3d');try{if(mode==='2d'){await open2D(m,g,v,seq);if(seq!==renderID)return;tools.append(button('−',()=>svgZoom(.8)),button('+',()=>svgZoom(1.25)),button('Einpassen',()=>svgReset()),button('Gesamtansicht',()=>svgFull()));}else{await open3D(m,g,v,seq);if(seq!==renderID)return;tools.append(button('−',()=>viewer?.scale(.8)),button('+',()=>viewer?.scale(1.25)),button('Einpassen',()=>viewer?.reset()),button('Teil ausblenden',()=>{if(!selection){toast('Zuerst ein Bauteil auswählen');return;}viewer?.hide(selection);renderDetail();}),button('Alle anzeigen',()=>viewer?.showAll()));}highlight();}catch(e){if(seq!==renderID)return;if(mode==='3d'&&g.zeichnungen?.length){note.hidden=false;note.textContent='3D konnte nicht geladen werden – 2D wird angezeigt.'+(e?.message?' ('+cleanString(String(e.message),150)+')':'');await switchMode('2d',true);}else v.replaceChildren(el('div','empty',e.message||'Ansicht nicht verfügbar'));}}
}
async function bytes(m,f){if(m.id===DEMO){if(!test.files[f])throw Error('Datei fehlt');return test.files[f];}if(!activeZip||activeZip.id!==m.id){const record=await tx('readonly',s=>s.get(m.id));if(!record?.blob)throw Error('Maschinenpaket fehlt');activeZip={id:m.id,zip:await new MachineZip(record.blob).read()};}return activeZip.zip.get(f);}
function links(g,type){return Object.assign({},...(g.verknuepfungen||[]).filter(v=>v.typ===type).map(v=>v.hotspots||{}));}
const SVG_NS='http://www.w3.org/2000/svg';function importSvg(raw){const doc=new DOMParser().parseFromString(raw,'image/svg+xml');if(doc.documentElement.localName!=='svg'||doc.querySelector('parsererror'))throw Error('Ungültige SVG-Zeichnung');const root=doc.documentElement;for(const e of [...root.querySelectorAll('script,foreignObject,iframe,object,embed,image,animate,animateTransform,set,discard,filter')])e.remove();for(const e of [root,...root.querySelectorAll('*')]){for(const a of [...e.attributes]){if(/^on/i.test(a.localName)||(/href$/i.test(a.localName)&&!/^#[\w.:-]+$/.test(a.value))||/javascript:|data:|https?:|@import|expression\s*\(/i.test(a.value)&&!a.name.startsWith('xmlns')||/url\s*\(/i.test(a.value)&&!/^url\(\s*#[\w.:-]+\s*\)$/.test(a.value.trim())&&a.localName!=='style')e.removeAttributeNode(a);if(a.localName==='style'&&/url\s*\((?!\s*#)/i.test(a.value))e.removeAttributeNode(a);}if(e.localName==='style'&&/@import|javascript:|https?:|data:|url\s*\((?!\s*#)/i.test(e.textContent))e.remove();}for(const st of root.querySelectorAll('style')){const rules=Array.from(st.textContent.matchAll(/([.#\w\s,:>+~-]+)\{([^{}]*)\}/g));st.textContent=rules.map(m=>m[1].split(',').map(x=>'#sp-drawing '+x.trim()).join(',')+'{'+m[2]+'}').join('\n');}root.id='sp-drawing';return document.importNode(root,true);}
// Crop only unused SVG page margins; geometry and all hotspot coordinates stay
// in the original coordinate system. Never stretch or upscale the browser UI.
function fitBounds(original,boxes){
 const [x,y,w,h]=original;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const b of boxes){if(!b||b.length!==4||!b.every(Number.isFinite)||b[2]<0||b[3]<0)continue;
  const [a,c,bw,bh]=b;if(!bw&&!bh)continue;
  if(a+bw<x||a>x+w||c+bh<y||c>y+h)continue;
  x0=Math.min(x0,Math.max(x,a));y0=Math.min(y0,Math.max(y,c));
  x1=Math.max(x1,Math.min(x+w,a+bw));y1=Math.max(y1,Math.min(y+h,c+bh));
 }
 if(![x0,y0,x1,y1].every(Number.isFinite)||x1<=x0||y1<=y0)return original;
 const bw=x1-x0,bh=y1-y0;if(bw>=w*.92&&bh>=h*.92)return original;
 const pad=Math.max(bw,bh)*.055;
 return [Math.max(x,x0-pad),Math.max(y,y0-pad),Math.min(x+w,x1+pad)-Math.max(x,x0-pad),Math.min(y+h,y1+pad)-Math.max(y,y0-pad)];
}
function fittedSvgBounds(svg,original){
 try{
  const elements=svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text,use,image');
  if(!elements.length)return original;
  if(elements.length>8000){const box=svg.getBBox();return fitBounds(original,[[box.x,box.y,box.width,box.height]]);}
  const inverse=svg.getCTM()?.inverse();if(!inverse)return original;
  const [x,y,w,h]=original,boxes=[];
  for(const node of elements){
   if(node.closest('defs,clipPath,mask,marker,pattern,symbol'))continue;
   let box,matrix;try{box=node.getBBox();matrix=node.getCTM();}catch{continue;}if(!matrix)continue;
   const rel=inverse.multiply(matrix),corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].map(([a,b])=>[rel.a*a+rel.c*b+rel.e,rel.b*a+rel.d*b+rel.f]);
   const ax=Math.min(...corners.map(p=>p[0])),ay=Math.min(...corners.map(p=>p[1])),aw=Math.max(...corners.map(p=>p[0]))-ax,ah=Math.max(...corners.map(p=>p[1]))-ay;
   // Ignore only a full-page white fill with no visible stroke. All other
   // shapes, callouts and labels count toward the drawing's fitted extent.
   if(['rect','path'].includes(node.localName)&&ax<=x+w*.03&&ay<=y+h*.03&&aw>=w*.94&&ah>=h*.94){
    const c=getComputedStyle(node);if((c.fill==='rgb(255, 255, 255)'||c.fill==='white')&&(c.stroke==='none'||c.stroke==='rgb(255, 255, 255)'||Number(c.strokeWidth)===0))continue;
   }
   boxes.push([ax,ay,aw,ah]);
  }
  return fitBounds(original,boxes);
 }catch{return original;}
}
function inkBounds(pixels,w,h){
 let x0=w,y0=h,x1=-1,y1=-1,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
  if(pixels[i+3]<40||Math.min(pixels[i],pixels[i+1],pixels[i+2])>239)continue;
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;
 }
 return count>=12&&x1>x0&&y1>y0?[x0,y0,x1-x0+1,y1-y0+1]:null;
}
async function rasterFit(svg,original,sourceUrl=null){
 let url=null;
 try{
  const [x,y,w,h]=original,scale=768/Math.max(w,h),cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
  const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return original;
  if(!sourceUrl){const clone=svg.cloneNode(true);clone.setAttribute('xmlns',SVG_NS);clone.setAttribute('width',cw);clone.setAttribute('height',ch);clone.setAttribute('viewBox',original.join(' '));clone.style.width=cw+'px';clone.style.height=ch+'px';clone.style.position='static';url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));}
  const img=new Image();await new Promise((ok,no)=>{const timeout=setTimeout(()=>no(Error('Bildzeitlimit')),1800);img.onload=()=>{clearTimeout(timeout);ok();};img.onerror=()=>{clearTimeout(timeout);no(Error('Bild nicht lesbar'));};img.src=sourceUrl||url;});
  // Match SVG's aspect-ratio meet behavior for raster images.
  const k=Math.min(cw/img.naturalWidth,ch/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;ctx.drawImage(img,(cw-iw)/2,(ch-ih)/2,iw,ih);
  const box=inkBounds(ctx.getImageData(0,0,cw,ch).data,cw,ch);if(!box)return original;
  const [a,b,bw,bh]=box;
  if(bw/cw>.82&&bh/ch>.82)return original;
  // Include all hotspot coordinates, even if an article is very light in colour.
  const boxes=[[x+a*w/cw,y+b*h/ch,bw*w/cw,bh*h/ch]];
  const inv=svg.getCTM()?.inverse();if(inv)for(const e of svg.querySelectorAll('[data-row]')){try{const b=e.getBBox(),m=inv.multiply(e.getCTM());const pts=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([u,v])=>[m.a*u+m.c*v+m.e,m.b*u+m.d*v+m.f]);const xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);boxes.push([Math.min(...xx),Math.min(...yy),Math.max(...xx)-Math.min(...xx),Math.max(...yy)-Math.min(...yy)]);}catch{}}
  return fitBounds(original,boxes);
 }catch{return original;}finally{if(url)URL.revokeObjectURL(url);}
}
async function open2D(m,g,v,seq){const f=g.zeichnungen?.find(x=>x.endsWith('.svg'))||g.zeichnungen?.[0];if(!f)throw Error('Keine 2D-Zeichnung vorhanden');const a=await bytes(m,f);if(seq!==renderID)return;let svg,url=null;if(!f.endsWith('.svg')){const cfg=(g.verknuepfungen||[]).find(c=>c.typ==='pixel'),meta=m.report.zeichnungen?.find(x=>x.datei===f),size=cfg?.imageSizes?.[0],w=Number(size?.width||size?.[0]||meta?.width),h=Number(size?.height||size?.[1]||meta?.height);if(!w||!h)throw Error('Bildabmessungen fehlen');svg=document.createElementNS(SVG_NS,'svg');svg.setAttribute('viewBox',`0 0 ${w} ${h}`);url=URL.createObjectURL(new Blob([a],{type:'image/png'}));const image=document.createElementNS(SVG_NS,'image');image.setAttribute('href',url);image.setAttribute('width',w);image.setAttribute('height',h);svg.append(image);const reverse=new Map(Object.entries(cfg?.hotspots||{}).map(([row,id])=>[String(id),row]));for(const layer of cfg?.fileHotspots||[])for(const arr of Object.values(layer||{}))for(const r of arr||[]){const row=reverse.get(String(r.id))||reverse.get(String(r.value));if(!row||![r.x,r.y,r.width,r.height].every(Number.isFinite))continue;const rect=document.createElementNS(SVG_NS,'rect');rect.setAttribute('x',r.x);rect.setAttribute('y',r.y);rect.setAttribute('width',r.width);rect.setAttribute('height',r.height);if(r.angle)rect.setAttribute('transform',`rotate(${Number(r.angle)} ${r.x+r.width/2} ${r.y+r.height/2})`);rect.classList.add('sp-marker');rect.dataset.row=row;svg.append(rect);}}else svg=importSvg(D.decode(a));v.replaceChildren(svg);svg.addEventListener('click',e=>e.preventDefault());let vb=svg.getAttribute('viewBox')?.trim().split(/[ ,]+/).map(Number);if(!vb||vb.length!==4||!vb.every(Number.isFinite)||vb[2]<=0||vb[3]<=0)throw Error('Zeichnung ohne gültigen Bildbereich');svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.style.width='100%';svg.style.height='100%';svg.setAttribute('preserveAspectRatio','xMidYMid meet');const fullVB=[...vb];if(f.endsWith('.svg')){vb=fittedSvgBounds(svg,vb);svg.setAttribute('viewBox',vb.join(' '));}const l=links(g,'vector'),reverse=new Map();for(const [row,id]of Object.entries(l)){const a=reverse.get(String(id))||[];a.push(row);reverse.set(String(id),a);}const markers=[];for(const n of svg.querySelectorAll('text')){const row=reverse.get(n.id)||reverse.get(n.textContent.trim());if(!row?.length)continue;n.dataset.row=row[0];n.classList.add('sp-hot');try{const box=n.getBBox(),matrix=n.getCTM(),rootMatrix=svg.getCTM();if(!matrix||!rootMatrix)continue;const rel=rootMatrix.inverse().multiply(matrix),r=document.createElementNS(SVG_NS,'rect'),pad=Math.max(box.height*.35,vb[2]*.004);r.setAttribute('x',box.x-pad);r.setAttribute('y',box.y-pad);r.setAttribute('width',box.width+2*pad);r.setAttribute('height',box.height+2*pad);r.setAttribute('transform',`matrix(${rel.a} ${rel.b} ${rel.c} ${rel.d} ${rel.e} ${rel.f})`);r.classList.add('sp-marker');r.dataset.row=row[0];svg.append(r);markers.push(r);}catch{}}if(vb[2]>=fullVB[2]*.85&&vb[3]>=fullVB[3]*.85){const cropped=await rasterFit(svg,fullVB,url);if(seq!==renderID){if(url)URL.revokeObjectURL(url);return;}vb=cropped;svg.setAttribute('viewBox',vb.join(' '));}
 svgState={svg,original:vb,fitted:[...vb],full:fullVB,view:[...vb],zoom:1,pointers:new Map(),url};v.onpointerdown=e=>{if(!svgState||e.pointerType==='mouse'&&e.button!==0)return;v.setPointerCapture(e.pointerId);svgState.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,row:e.target.closest('[data-row]')?.dataset.row,m:false});};v.onpointermove=e=>{const s=svgState,p=s?.pointers.get(e.pointerId);if(!p)return;let dist=0;if(s.pointers.size===2){const [a,b]=[...s.pointers.values()];dist=Math.hypot(a.x-b.x,a.y-b.y);}const old=svgPoint(p.x,p.y);p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>5)p.m=true;if(s.pointers.size===2){const [a,b]=[...s.pointers.values()];a.m=b.m=true;if(dist>3)svgZoom(Math.hypot(a.x-b.x,a.y-b.y)/dist,(a.x+b.x)/2,(a.y+b.y)/2);}else if(p.m&&s.zoom>1){const next=svgPoint(p.x,p.y);s.view[0]+=old.x-next.x;s.view[1]+=old.y-next.y;applySvg();}};v.onpointerup=v.onpointercancel=e=>{const s=svgState,p=s?.pointers.get(e.pointerId);if(!p)return;if(e.type==='pointerup'&&!p.m&&s.pointers.size===1&&p.row)select(p.row,true);s.pointers.delete(e.pointerId);};v.onwheel=e=>{if(svgState){e.preventDefault();svgZoom(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);}};}
function svgPoint(x,y){const s=svgState,pt=s.svg.createSVGPoint();pt.x=x;pt.y=y;return pt.matrixTransform(s.svg.getScreenCTM().inverse());}function applySvg(){const s=svgState;if(!s)return;const [x,y,w,h]=s.original;s.view[0]=Math.max(x,Math.min(x+w-s.view[2],s.view[0]));s.view[1]=Math.max(y,Math.min(y+h-s.view[3],s.view[1]));s.svg.setAttribute('viewBox',s.view.join(' '));}function svgZoom(f,x,y){const s=svgState;if(!s)return;const rect=s.svg.getBoundingClientRect(),p=svgPoint(x??rect.left+rect.width/2,y??rect.top+rect.height/2),z=Math.min(8,Math.max(1,s.zoom*f)),w=s.original[2]/z,h=s.original[3]/z;s.view=[p.x-(p.x-s.view[0])*w/s.view[2],p.y-(p.y-s.view[1])*h/s.view[3],w,h];s.zoom=z;applySvg();}function svgReset(){if(svgState){svgState.original=[...svgState.fitted];svgState.view=[...svgState.original];svgState.zoom=1;applySvg();}}function svgFull(){if(svgState){svgState.original=[...svgState.full];svgState.view=[...svgState.full];svgState.zoom=1;applySvg();}}
async function open3D(m,g,v,seq){v.onpointerdown=v.onpointermove=v.onpointerup=v.onpointercancel=v.onwheel=null;const f=g.modelle?.[0],entry=m.report.modelle?.find(x=>x.datei===f);if(!entry)throw Error('3D-Modell fehlt');const model=JSON.parse(D.decode(await bytes(m,f))),buffers={};for(const [k,b]of Object.entries(model.buffers)){const p=entry.puffer?.find(x=>x.name===b.uri||x.name===k);if(!p||p.kandidaten.length!==1)throw Error('3D-Modellpuffer nicht eindeutig');const a=await bytes(m,p.kandidaten[0]);if(a.length!==b.byteLength)throw Error('3D-Modellpuffer unvollständig');buffers[k]=a;}if(seq!==renderID)return;const canvas=el('canvas');canvas.setAttribute('aria-label','Interaktive 3D-Ansicht');v.replaceChildren(canvas);viewer=new Viewer3D(canvas,model,buffers,links(g,'xvlWeb3d'),id=>select(id,true));}
function renderParts(){const {m,g}=curr(),list=$('parts');if(!g||!list)return;const q=($('partSearch')?.value||'').toLowerCase();list.replaceChildren();for(const p of g.positionen){const num=actual(m.id,g.path,p);if(q&&!(num+' '+original(p)+' '+p.name).toLowerCase().includes(q))continue;const row=el('div','part'+(p.id===selection?' selected':''));row.dataset.row=p.id;const a=el('div');a.append(el('div','num',num),el('div','name',p.name),el('div','muted',`${p.quantity||''} ${p.unit||''}${num!==original(p)?' · Original: '+original(p):''}`));row.onclick=()=>select(p.id,false);row.tabIndex=0;row.setAttribute('role','button');row.onkeydown=e=>{if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(p.id,false);}};const b=button(saved[key(m.id,g.path,p.id)]?'✓':'+',e=>{e.stopPropagation();add(m,g,p);});b.setAttribute('aria-label','Zur Merkliste hinzufügen');row.append(a,b);list.append(row);}if(!list.children.length)list.append(el('div','empty','Keine Ersatzteile gefunden.'));}
function select(id,fromView){const {m,g}=curr();if(!g?.positionen.some(p=>p.id===id))return;selection=id;if(fromView&&$('partSearch'))$('partSearch').value='';renderParts();renderDetail();highlight();if(fromView){const row=[...$('parts').children].find(x=>x.dataset.row===id);if(row&&window.innerWidth>730)row.scrollIntoView({block:'nearest'});}if(window.innerWidth<=730&&fromView)$('detail')?.scrollIntoView({block:'nearest',behavior:'smooth'});}
function highlight(){svgState?.svg.querySelectorAll('[data-row]').forEach(x=>x.classList.toggle('selected',x.dataset.row===selection));viewer?.select(selection);}
// Quantity is taken from the imported BOM row, not from the saved list.
function installedQuantity(p){
 const amount=String(p.quantity??'').trim(),unit=String(p.unit??'').trim();
 if(!amount)return 'nicht angegeben';
 const displayUnit=({PC:'Stück',M:'m'})[unit.toUpperCase()]||unit;
 return [amount,displayUnit].filter(Boolean).join(' ');
}
function renderDetail(){const {m,g}=curr(),d=$('detail');if(!d)return;d.replaceChildren();const p=g?.positionen.find(p=>p.id===selection);if(!p){d.append(el('div','muted','Ausgewähltes Ersatzteil'),el('div','detail-name','Bauteil antippen'));return;}const num=actual(m.id,g.path,p);d.append(el('div','muted','Ausgewähltes Ersatzteil'),el('div','detail-num',num),el('div','detail-name',p.name),el('div','detail-quantity','Verbaute Menge (laut Katalog): '+installedQuantity(p)));if(num!==original(p))d.append(el('div','muted','Original: '+original(p)));const a=el('div','buttons');a.append(button('+ Merkliste',()=>add(m,g,p),'primary'),button('Kopieren',()=>copy(num)));if(Date.now()<editUntil)a.append(button('Artikelnummer ändern',()=>editPart(m,g,p)));d.append(a);}
function editPart(m,g,p){if(Date.now()>=editUntil)return toast('Bearbeitungsmodus ist gesperrt.');const old=actual(m.id,g.path,p),n=prompt('Neue Artikelnummer (Original: '+original(p)+')',old);if(n===null)return;const number=n.trim();if(!/^[\w .+\/-]{1,60}$/.test(number))return toast('Artikelnummer ungültig');if(!confirm(old+' → '+number+' speichern?'))return;const k=key(m.id,g.path,p.id);if(number===original(p))delete edits[k];else edits[k]={number,original:original(p),changed:new Date().toISOString()};if(saved[k])saved[k].article=number;persist();renderParts();renderDetail();toast('Artikelnummer gespeichert.');}
function add(m,g,p){const k=key(m.id,g.path,p.id),o=saved[k];saved[k]={machine:m.report.maschine,group:g.name,article:actual(m.id,g.path,p),name:p.name,quantity:Math.min(999,(o?.quantity||0)+1),original:original(p)};persist();renderParts();renderDetail();toast('Zur Merkliste hinzugefügt');}
function renderSaved(){const b=$('savedContent');b.replaceChildren();const entries=Object.entries(saved);if(!entries.length){b.append(el('div','panel empty','Noch keine Ersatzteile gespeichert.'));return;}const panel=el('div','panel');for(const [k,p]of entries){const row=el('div','savedrow'),text=el('div','saved-text');text.append(el('strong','saved-article',p.article),el('div','',p.name),el('div','muted',p.machine+' / '+p.group));const qty=el('div','qty');qty.append(button('−',()=>{if(--p.quantity<=0)delete saved[k];persist();renderSaved();}),el('strong','',String(p.quantity)),button('+',()=>{p.quantity=Math.min(999,p.quantity+1);persist();renderSaved();}),button('×',()=>{delete saved[k];persist();renderSaved();},'danger'));const actions=el('div','saved-actions'),cp=button('Nr. kopieren',()=>copy(String(p.article)),'saved-copy');cp.setAttribute('aria-label','Artikelnummer '+p.article+' kopieren');actions.append(cp,qty);row.append(text,actions);panel.append(row);}const a=el('div','buttons');a.append(button('PDF erstellen',exportPDF,'primary'),button('Liste kopieren',()=>copy(entries.map(([,p])=>`${p.article} | ${p.name} | ${p.quantity} PC`).join('\n'))),button('Liste leeren',()=>{if(confirm('Merkliste wirklich leeren?')){saved={};persist();renderSaved();}},'danger'));b.append(panel,a);}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Kopiert');}catch{const a=el('textarea');a.value=t;document.body.append(a);a.select();try{if(!document.execCommand('copy'))throw Error('copy');toast('Kopiert');}catch{toast('Kopieren nicht verfügbar');}a.remove();}}
function saveFile(blob,name){const u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function pdfText(s){return String(s).replace(/[\u2013\u2014]/g,'-').replace(/[^\x20-\x7e\xa0-\xff]/g,'?').split('').map(c=>{const n=c.charCodeAt(0);return n>127?'\\'+n.toString(8).padStart(3,'0'):/[()\\]/.test(c)?'\\'+c:c;}).join('');}
function makePDF(rows){const lines=[];for(const r of rows){lines.push(`${r.quantity}x  ${r.article}  ${r.name}`);lines.push('    '+r.machine+' / '+r.group);}const pages=[];for(let i=0;i<lines.length;i+=40)pages.push(lines.slice(i,i+40));if(!pages.length)pages.push([]);const objs=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];const kids=[];for(const page of pages){const pn=objs.length+1,cn=pn+1;kids.push(pn+' 0 R');const content='BT /F1 19 Tf 45 795 Td (SpareParts - Merkliste) Tj /F1 10 Tf 0 -29 Td '+page.map(s=>'('+pdfText(s.slice(0,100))+') Tj 0 -17 Td').join('\n')+' ET';objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${cn} 0 R >>`,`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);}objs[1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(' ')}] >>`;let s='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(s.length);s+=`${i+1} 0 obj\n${o}\nendobj\n`;});const x=s.length;s+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;return new Blob([s],{type:'application/pdf'});}
async function exportPDF(){const blob=makePDF(Object.values(saved)),name='SpareParts_Merkliste.pdf',f=new File([blob],name,{type:'application/pdf'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'SpareParts Merkliste'});return;}catch(e){if(e.name==='AbortError')return;}}saveFile(blob,name);}
function askPlacement(name,suggested){const initial=suggested||{category:route.cat??2,folders:route.folders||[]};const answer=prompt(name+' — Hauptkategorie (1–6):\n'+cats.map((c,i)=>`${i+1} · ${c}`).join('\n'),String(initial.category+1));if(answer===null)return null;const category=Number(answer)-1;if(!Number.isInteger(category)||category<0||category>=cats.length)throw Error('Kategorie ungültig');const folder=prompt('Unterordner, mit / getrennt (leer = direkt in Hauptkategorie):',initial.category===category?initial.folders.join(' / '):'');if(folder===null)return null;const folders=folder.trim()?folder.split('/').map(x=>x.trim()):[];const value={category,folders};if(!CatalogTaxonomy.validate(CatalogTaxonomy.make(category,folders)))throw Error('Ungültiger Ordnername');return value;}
function renderSettings(){const c=$('installed');c.replaceChildren();for(const m of machines){const row=el('div','savedrow'),description=el('div');description.append(el('strong','',m.report.maschine),el('div','muted',[cats[m.category],...(m.folders||[])].join(' › ')));const actions=el('div','buttons');if(m.id!==DEMO)actions.append(button('Einordnung ändern',async()=>{try{const p=askPlacement(m.report.maschine,m);if(!p)return;const record=await tx('readonly',s=>s.get(m.id));record.einordnung=CatalogTaxonomy.make(p.category,p.folders);await tx('readwrite',s=>s.put(record));await loadMachines();route={cat:null,folders:[],machine:null,path:null};renderSettings();toast('Einordnung gespeichert');}catch(e){toast(e.message);}}));actions.append(button('Entfernen',async()=>{if(!confirm('Maschine lokal entfernen?'))return;if(m.id===DEMO)localStorage.setItem('sp2-no-demo','true');else await tx('readwrite',s=>s.delete(m.id));await loadMachines();if(route.machine===m.id)route={cat:null,folders:[],machine:null,path:null};renderSettings();},'danger'));row.append(description,actions);c.append(row);}$('editStatus').textContent=Date.now()<editUntil?'Bearbeitungsmodus aktiv (max. 10 Minuten)':'Bearbeitungsmodus gesperrt';$('editUnlock').textContent=Date.now()<editUntil?'Bearbeitungsmodus sperren':'Bearbeitungsmodus freigeben';storageEstimate();}
async function storageEstimate(){try{const x=await navigator.storage?.estimate?.();$('storageInfo').textContent=x?'Lokale Nutzung: '+Math.round(x.usage/1048576)+' MB · verfügbares Kontingent: '+Math.round(x.quota/1048576)+' MB':'Speichergröße nicht verfügbar';}catch{}}
let importing=false;$('permit').onchange=()=>{$('import').disabled=!$('permit').checked||!db||importing;};$('import').onclick=()=>$('file').click();
async function importOne(f,stat,index,total){stat.textContent=`Paket ${index}/${total}: ${f.name} wird geprüft …`;const z=await new MachineZip(f).read(),r=validateReport(await z.json('Maschinenkatalog.json'),z);const id='machine:'+r.maschine;const current=machines.find(m=>m.id===id);if(current&&!confirm(r.maschine+' ist bereits installiert. Nur diese Version ersetzen? Merkliste und Nummernänderungen bleiben erhalten.'))return 'übersprungen';let placement=current?{category:current.category,folders:current.folders}:CatalogTaxonomy.validate(r.katalogEinordnung)||CatalogTaxonomy.infer(r.maschine);if(!placement)placement=askPlacement(r.maschine,null);if(!placement)return 'übersprungen';let count=0;const pictures={},photoMeta=new Map((r.uebersichtsbilder||[]).map(p=>[p.datei,p]));for(const path of z.items.keys()){const a=await z.get(path);if(photoMeta.has(path))pictures[path]=pictureBlob(a,photoMeta.get(path));if(++count%5===0)stat.textContent=`Paket ${index}/${total}: Dateiprüfung ${count}/${z.items.size} …`;}stat.textContent=`Paket ${index}/${total}: Speichere ${r.maschine} …`;await tx('readwrite',s=>s.put({id,category:placement.category,einordnung:CatalogTaxonomy.make(placement.category,placement.folders),report:r,blob:f,pictures}));await loadMachines();return 'importiert';}
$('file').onchange=async()=>{const files=Array.from($('file').files||[]);$('file').value='';if(!files.length||!$('permit').checked||!db||importing)return;const stat=$('importStatus'),lines=[];importing=true;$('import').disabled=true;try{for(let i=0;i<files.length;i++){const f=files[i];try{const result=await importOne(f,stat,i+1,files.length);lines.push(f.name+': '+result);}catch(e){lines.push(f.name+': Fehler – '+e.message);}}}finally{stat.textContent=lines.join('\n');importing=false;$('import').disabled=!$('permit').checked||!db;renderSettings();toast('Import abgeschlossen');}};
$('demo').onclick=async()=>{localStorage.removeItem('sp2-no-demo');await loadMachines();renderSettings();toast('Testmaschine verfügbar');};$('editUnlock').onclick=()=>{if(Date.now()<editUntil){editUntil=0;}else if(prompt('Zum Schutz vor versehentlichen Änderungen bitte ÄNDERN eingeben.')==='ÄNDERN'){editUntil=Date.now()+600000;toast('Bearbeitung für 10 Minuten freigegeben.');}renderSettings();};$('backup').onclick=()=>saveFile(new Blob([JSON.stringify({format:'spareparts-user-backup-1',saved,edits},null,2)],{type:'application/json'}),'SpareParts_Sicherung.json');$('restore').onclick=()=>$('restoreFile').click();$('restoreFile').onchange=async()=>{const f=$('restoreFile').files[0];$('restoreFile').value='';if(!f)return;try{if(f.size>2e6)throw Error('Sicherung zu groß');const x=JSON.parse(await f.text());if(x.format!=='spareparts-user-backup-1'||!x.saved||!x.edits)throw Error('Ungültige Sicherung');if(!confirm('Merkliste und Änderungen ersetzen?'))return;const safeSaved={},safeEdits={};for(const[k,v]of Object.entries(x.saved))if(v&&cleanString(v.article)&&cleanString(v.name)&&Number.isInteger(v.quantity)&&v.quantity>0&&v.quantity<=999)safeSaved[k]={article:cleanString(v.article),name:cleanString(v.name),machine:cleanString(v.machine),group:cleanString(v.group),original:cleanString(v.original),quantity:v.quantity};for(const[k,v]of Object.entries(x.edits))if(v&&/^[\w .+\/-]{1,60}$/.test(v.number))safeEdits[k]={number:v.number,original:cleanString(v.original),changed:cleanString(v.changed)};saved=safeSaved;edits=safeEdits;persist();toast('Sicherung wiederhergestellt');}catch(e){toast(e.message);}};$('persist').onclick=async()=>{try{toast(await navigator.storage?.persist?.()?'Dauerhafter Speicher gewährt.':'Browser konnte dauerhaften Speicher nicht garantieren.');}catch{toast('Nicht verfügbar.');}storageEstimate();};
(async()=>{blockPageZoom();updateCount();try{db=await openDB();await loadMachines();}catch{machines=[{id:DEMO,category:2,folders:[],report:test.report}];toast('Lokaler Maschinenimport nicht verfügbar.');}tab('catalog');if('serviceWorker'in navigator&&location.protocol!=='file:'){try{const hadController=!!navigator.serviceWorker.controller;let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloading&&!importing){reloading=true;location.reload();}});const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;$('status').textContent='Offline bereit';registration.update().catch(()=>{});}catch{$('status').textContent='Offline nicht bereit';}}})();
