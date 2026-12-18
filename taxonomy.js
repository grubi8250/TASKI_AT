'use strict';
// Original category labels supplied by the user; no catalog media or parts data.
const CatalogTaxonomy=(()=>{
 const categories=['Einscheibenmaschinen','Sauger','Scheuersaugmaschinen','Teppichreinigungsmaschinen','Kehr & Kehrsaugmaschinen','Geräte'];
 const oldCategory=[2,0,0,4,1,3,2];
 const rootOrders={0:['TASKI ERGODISC FLEXX 43','TASKI ergodisc','TASKI ergodisc 1200','TASKI ergodisc HD','TASKI ergodisc omni','TASKI ergodisc zubehör','TASKI ergodisc 2000_1'],2:['TASKI ULTIMAXX','TASKI swingo','TASKI swingo Enviro','Machine range APAT','TASKI GS Ecobot','TASKI IntelliSpray_1']};
 const nestedOrders={'TASKI ULTIMAXX':['TASKI ULTIMAXX 360','TASKI ULTIMAXX 900','TASKI ULTIMAXX 1900','TASKI ULTIMAXX 2900']};
 const same=(a,b)=>String(a).trim().toLocaleLowerCase('de')===String(b).trim().toLocaleLowerCase('de');
 const base=n=>String(n).trim().replace(/_\d+$/,'');
 function validLabel(x){return typeof x==='string'&&x.trim().length>0&&x.trim().length<=100&&!/[\x00-\x1f<>\\]|https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:token|authorization|cookie|session)\s*[:=/]|[a-f0-9]{32,}/i.test(x);}
 function validate(o){if(!o||!Array.isArray(o.ordner)||o.ordner.length>6)return null;const cat=categories.findIndex(x=>same(x,o.hauptkategorie));if(cat<0||o.ordner.some(x=>!validLabel(x)))return null;return {category:cat,folders:o.ordner.map(x=>x.trim())};}
 function infer(name){let n=base(name),m;
  if((m=n.match(/^(?:TASKI\s+)?ULTIMAXX\s+(.+)$/i)))return {category:2,folders:['TASKI ULTIMAXX','TASKI ULTIMAXX '+m[1]]};
  if((m=n.match(/^(?:TASKI\s+)?swingo\s+Enviro(?:\s+(.*))?$/i)))return {category:2,folders:['TASKI swingo Enviro',...(m[1]?['TASKI swingo Enviro '+m[1]]:[])]};
  if((m=n.match(/^(?:TASKI\s+)?swingo\s+(.+)$/i)))return {category:2,folders:['TASKI swingo','TASKI swingo '+m[1]]};
  if(/^(?:TASKI\s+)?IntelliSpray$/i.test(n))return {category:2,folders:[]};
  if(/^(?:TASKI\s+)?GS Ecobot\b/i.test(n))return {category:2,folders:['TASKI GS Ecobot',...(same(n,'TASKI GS Ecobot')?[]:[n])]};
  if(/^(?:TASKI\s+)?ergodisc\b/i.test(n)){if(/ergodisc\s+2000$/i.test(n))return {category:0,folders:[]};let f='TASKI ergodisc';if(/FLEXX\s+43/i.test(n))f='TASKI ERGODISC FLEXX 43';else if(/1200/i.test(n))f='TASKI ergodisc 1200';else if(/\bHD\b/i.test(n))f='TASKI ergodisc HD';else if(/\bomni\b/i.test(n))f='TASKI ergodisc omni';else if(/zubehör/i.test(n))f='TASKI ergodisc zubehör';return {category:0,folders:[f,...(same(n,f)?[]:[n])]};}
  if(/\bbalimat\b/i.test(n))return {category:4,folders:[n]};
  if(/\b(?:vento|aero|jet)\b/i.test(n))return {category:1,folders:[n]};
  return null;}
 function make(category,folders){return {hauptkategorie:categories[category],ordner:[...folders]};}
 function fromStored(record){const x=validate(record.einordnung)||validate(record.report?.katalogEinordnung);if(x)return x;const p=infer(record.report?.maschine||'');if(p)return p;return {category:oldCategory[record.category]??2,folders:[]};}
 function compare(a,b,category,folders=[]){const order=folders.length?nestedOrders[folders.at(-1)]:rootOrders[category];const rank=v=>{const i=(order||[]).findIndex(x=>same(x,v));return i===-1?999:i;};const d=rank(a)-rank(b);if(d)return d;const ma=String(a).match(/^(.*)_(\d+)$/),mb=String(b).match(/^(.*)_(\d+)$/);if(ma&&mb&&same(ma[1],mb[1]))return Number(mb[2])-Number(ma[2]);return String(a).localeCompare(String(b),'de',{numeric:true,sensitivity:'base'});}
 function starts(f,p){return p.every((v,i)=>same(v,f[i]));}
 function children(list,category,folders=[]){const matching=list.filter(m=>m.category===category&&starts(m.folders||[],folders));const dirs=new Map(),leaves=[];for(const m of matching){const next=m.folders?.[folders.length];if(next){const k=next.toLocaleLowerCase('de'),x=dirs.get(k)||{type:'folder',name:next,count:0};x.count++;dirs.set(k,x);}else leaves.push({type:'machine',name:m.report.maschine,m});}return [...dirs.values(),...leaves].sort((a,b)=>compare(a.name,b.name,category,folders));}
 return {categories,validLabel,validate,infer,make,fromStored,compare,children,starts};
})();
