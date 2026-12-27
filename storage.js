/* LinkBoda 2.0 safe preview / Firestore migration adapter.
   The existing Firebase browser configuration is retained only for explicit read-only inspection.
   No credential check or Firebase Authentication belongs in this module. */
(function (root) {
'use strict';
const FIREBASE_CONFIG = {
            apiKey: "AIzaSyD53FikQjDPnf8cVAgzXViNttYuF6qtNmU",
            authDomain: "link-bod.firebaseapp.com",
            projectId: "link-bod",
            storageBucket: "link-bod.firebasestorage.app",
            messagingSenderId: "563207613619",
            appId: "1:563207613619:web:e52436e5778cd43cf2d4c6",
            measurementId: "G-F4Z7LKV327"
        };
const LOCAL_KEY='linkboda-v2-preview-v1';
const SCHEMA='LINKBODA_V2';
const MAX_COUNT=20000;
const MAX_BACKUP_BYTES=24*1024*1024;
const PROD_WRITE_APPROVED=false; // Must remain false until separate review + explicit permission.
const ALL_STATUS=new Set(['Terbit','Draf','Arsip']);
const DEFAULT_CATEGORIES=['Sekolah','OSIS','Kuliner','Perhotelan','Busana','Perlu tinjau'];
const ICONS=new Set(['Fish','TreePine','CakeSlice','FlagTriangleRight','Footprints','Music2','BookOpen','BookMarked','Flag','Camera','ChefHat','Shirt','BedDouble','Backpack','ClipboardList','Sparkles','GraduationCap','Music','Trophy','Users','HeartHandshake','BookCheck','MessageCircle','Globe','Video','Link2','Images','FolderOpen','CalendarDays','NotebookPen','MonitorPlay','MapPin','Film','Image','CircleCheck','School','BellRing','FilePenLine','Utensils','Notebook','Coffee','Mic','Award','BriefcaseBusiness','Library','NotebookTabs','Package','Building2','MessageSquare','Smartphone','PenTool','Play','Heart','Flower2','BookText','Activity','UtensilsCrossed','CameraIcon','Clapperboard','Graduation','Laptop','UserRound','HandHeart','FileText','Calendar','Medal','HeartPulse']);
const SHORTCUTS=[
 {key:'whatsapp',title:'WhatsApp',icon:'MessageCircle',style:'--base:#10744f;--soft:#dff6e9',hosts:['wa.me','api.whatsapp.com','whatsapp.com','www.whatsapp.com']},
 {key:'pijar',title:'Portal Pijar',icon:'BookOpen',style:'--base:#2557b2;--soft:#e6efff',hosts:['portal.pijarsekolah.id']},
 {key:'school',title:'Web sekolah',icon:'Globe',style:'--base:#96461e;--soft:#ffeddd',hosts:['smkbopkri2yogya.sch.id','www.smkbopkri2yogya.sch.id']},
 {key:'tiktok',title:'TikTok',icon:'Video',style:'--base:#3a4250;--soft:#ecedf1',hosts:['www.tiktok.com','tiktok.com','vm.tiktok.com']}
];
const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9_.:-]{1,240}$/.test(id);
const text=(x,max=1000)=>typeof x==='string'?x.slice(0,max):'';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const dateOK=x=>{
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;
 const y=+x.slice(0,4);if(y<1900||y>2199)return false;
 const d=new Date(x+'T00:00:00Z');return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===x;
};
function hash(s){
 // Deterministic FNV-1a (two salts) used for stable display IDs, never credentials.
 let a=2166136261,b=3339675911;
 for(const c of String(s)){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b^c.charCodeAt(0),1597334677)}
 return (a>>>0).toString(36)+(b>>>0).toString(36);
}
function safeUrl(address,drive=false){
 try{
  if(typeof address!=='string'||!address||address!==address.trim()||address.length>4096)return false;
  const u=new URL(address);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(!drive||(u.hostname==='drive.google.com'&&/^\/drive\/(?:u\/\d+\/)?folders\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)));
 }catch{return false}
}
function driveKey(address){
 if(!safeUrl(address,true))return '';
 return new URL(address).pathname.replace(/\/$/,'').split('/').at(-1);
}
function jsonClone(x) {
 const serial=JSON.stringify(x);
 if(typeof serial!=='string'||serial.length>MAX_BACKUP_BYTES)throw new Error('Data tidak dapat disalin atau melebihi batas cadangan.');
 return JSON.parse(serial);
}
function requireArray(x,label){
 if(!Array.isArray(x)||x.length>MAX_COUNT)throw new Error(label+' tidak valid atau terlalu besar.');
}
function requireText(x,label,max=1000,blank=false){
 if(typeof x!=='string'||x.length>max||(!blank&&!x.trim()))throw new Error(label+' tidak valid.');
 return x;
}
function checkedId(x,label){
 if(!idOK(x)||['__proto__','constructor','prototype'].includes(x))throw new Error(label+' tidak valid.');
 return x;
}
function countAdd(set,id,label){if(set.has(id))throw new Error(label+' ganda.');set.add(id)}
function styleForIcon(icon){return SHORTCUTS.find(s=>s.icon===icon)?.style||SHORTCUTS[1].style}
function checkedStyle(style,icon){
 // Only two fixed named custom properties with hex values, never arbitrary CSS.
 const t=String(style||'');return /^--base:#[0-9a-f]{6};--soft:#[0-9a-f]{6}$/i.test(t)?t:styleForIcon(icon);
}
function checkAnalytics(a){
 if(a===null||a===undefined)return null;
 if(!object(a))throw new Error('Statistik tidak valid.');
 const v=jsonClone(a);
 for(const k of ['totalViews','totalClicks'])if(v[k]!==undefined&&v[k]!==null&&(!Number.isSafeInteger(v[k])||v[k]<0))throw new Error('Statistik '+k+' tidak valid.');
 if(v.linkClicks!==undefined&&v.linkClicks!==null){
  if(!object(v.linkClicks)||Object.keys(v.linkClicks).length>MAX_COUNT)throw new Error('Statistik klik tidak valid.');
  for(const n of Object.values(v.linkClicks))if(!Number.isSafeInteger(n)||n<0)throw new Error('Hitungan klik tidak valid.');
 }
 return v;
}
function validateSnapshot(input){
 if(!object(input))throw new Error('Format data LinkBoda tidak valid.');
 const state=jsonClone(input);
 requireArray(state.albums,'Album');requireArray(state.short,'Pintasan');requireArray(state.history,'Riwayat');
 requireText(state.school,'Nama sekolah',150);requireText(state.heading,'Judul galeri',100);
 const aids=new Set(),fids=new Set(),sids=new Set();
 state.albums=state.albums.map((a,ai)=>{
  if(!object(a))throw new Error('Album tidak valid.');
  checkedId(a.id,'ID album');countAdd(aids,a.id,'ID album');requireText(a.title,'Judul album',500);
  requireText(a.cat,'Kategori',120);if(!ALL_STATUS.has(a.status))throw new Error('Status album tidak valid.');
  a.icon=ICONS.has(a.icon)?a.icon:'Camera';
  if(!Number.isSafeInteger(a.idx)||a.idx<0)a.idx=ai%12;
  a.idx%=120000;
  requireArray(a.folders,'Folder');
  const urls=new Set();
  a.folders=a.folders.map((f,i)=>{
   if(!object(f))throw new Error('Folder tidak valid.');
   f.id=f.id||'f-'+hash(a.id+'|'+i+'|'+String(f.legacyId||f.link||''));
   checkedId(f.id,'ID folder');countAdd(fids,f.id,'ID folder');
   requireText(f.d??'','Tanggal folder',10,true);
   f.d=f.d??'';if(f.d&&!dateOK(f.d))throw new Error('Tanggal folder tidak valid.');
   f.sub=requireText(f.sub??'','Nama folder',1000,true);f.alt=requireText(f.alt??'','Kata kunci',2000,true);
   f.link=requireText(f.link??'','Tautan folder',4096,true);
   if(f.link&&!safeUrl(f.link,true))throw new Error('URL Google Drive tidak valid.');
   const key=driveKey(f.link);if(key){if(urls.has(key))throw new Error('Folder Drive ganda dalam album.');urls.add(key)}
   if(f.legacyId!==undefined)requireText(f.legacyId,'ID lama',1500);
   return f;
  });
  if(a.status==='Terbit'&&!a.folders.some(f=>safeUrl(f.link,true)))throw new Error('Album terbit harus memiliki folder Google Drive valid.');
  if(a.status==='Terbit'&&a.folders.some(f=>!f.link))throw new Error('Folder kosong hanya diizinkan pada draf atau arsip.');
  return a;
 });
 state.short=state.short.map(a=>{
  if(!object(a))throw new Error('Pintasan tidak valid.');
  checkedId(a.id,'ID pintasan');countAdd(sids,a.id,'ID pintasan');
  requireText(a.title,'Judul pintasan',500);if(!safeUrl(a.url))throw new Error('URL pintasan tidak valid.');
  if(typeof a.on!=='boolean')throw new Error('Status pintasan tidak valid.');
  a.icon=ICONS.has(a.icon)?a.icon:'Link2';a.style=checkedStyle(a.style,a.icon);
  return a;
 });
 for(const h of state.history){if(!object(h))throw new Error('Riwayat tidak valid.');requireText(h.label,'Catatan riwayat',2000);requireText(h.when,'Waktu riwayat',200)}
 if(state.review!==undefined)requireArray(state.review,'Daftar peninjauan');
 if(state.analytics!==undefined)state.analytics=checkAnalytics(state.analytics);
 if(state.source!==undefined&&!['preview-local','legacy-readonly','sample'].includes(state.source))throw new Error('Sumber data tidak dikenali.');
 return state;
}
function loadLocal(seed,storage=root.localStorage){
 if(!storage||typeof storage.getItem!=='function')throw new Error('Penyimpanan lokal tidak tersedia.');
 const raw=storage.getItem(LOCAL_KEY);
 if(raw===null)return validateSnapshot(seed);
 try{return validateSnapshot(JSON.parse(raw))}catch{throw new Error('Cadangan lokal tidak valid. Data lama tidak ditimpa.')}
}
function saveLocal(state,storage=root.localStorage){
 const clean=validateSnapshot(state);if(!storage||typeof storage.setItem!=='function')throw new Error('Penyimpanan lokal tidak tersedia.');
 storage.setItem(LOCAL_KEY,JSON.stringify(clean)); // Failures intentionally propagate.
 return clean;
}
function makeBackup(state){
 return JSON.stringify({schema:SCHEMA,version:2,exportedAt:new Date().toISOString(),state:validateSnapshot(state)},null,2);
}
function restoreBackup(raw){
 if(typeof raw!=='string'||raw.length>MAX_BACKUP_BYTES)throw new Error('Cadangan tidak valid atau terlalu besar.');
 let obj;try{obj=JSON.parse(raw)}catch{throw new Error('Cadangan bukan JSON yang valid.')}
 if(!object(obj)||obj.schema!==SCHEMA||obj.version!==2)throw new Error('Versi cadangan tidak didukung.');
 return validateSnapshot(obj.state); // restore requires separate confirmed save; no writes here.
}
function parseTitle(title){
 const t=typeof title==='string'?title:'';
 const m=t.match(/^\s*(\d{8})(?!\d)\s*(?:[-–—:|]\s*)?(.*)$/s);
 if(!m)return{title:t.trim()||'Tanpa judul',d:'',review:'tanggal_tidak_tersedia'};
 let d=m[1].slice(0,4)+'-'+m[1].slice(4,6)+'-'+m[1].slice(6,8);
 if(!dateOK(d))return{title:t.trim()||'Tanpa judul',d:'',review:'tanggal_tidak_valid'};
 return{title:m[2].trim()||t.trim(),d,review:!m[2].trim()?'judul_tidak_tersedia':''};
}
const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
function explicitEvent(parts){
 // Narrow rule based on the accepted prototype: exact named MPLS July event pattern;
 // OSIS MPLS, unrelated matches or a mismatching explicit year stay separate.
 if(!parts.d||parts.d.slice(5,7)!=='07')return null;
 const y=parts.d.slice(0,4),t=parts.title.trim();
 const exact=[
  {re:/^MPLS\s+((?:19|20|21)\d{2})$/i,label:()=> 'MPLS '+y},
  {re:/^(BTS\s+)?Pra[-\s]+MPLS\s*((?:19|20|21)\d{2})?$/i,label:m=>(m[1]?'BTS ':'')+'Pra-MPLS',year:m=>m[2]},
  {re:/^MPLS\s+DAY[-\s]*([1-9]\d?)$/i,label:m=>'Hari '+m[1]},
  {re:/^Foto\s+Kelompok\s+MPLS$/i,label:()=> 'Foto kelompok'}
 ];
 for(const e of exact){
  const m=t.match(e.re);if(!m)continue;
  let explicitYear=e.year?e.year(m):(e.re===exact[0].re?m[1]:null);if(explicitYear&&explicitYear!==y)return null;
  return{key:'explicit:mpls:'+y,title:'MPLS '+y,sub:e.label(m),cat:'Sekolah',icon:'Backpack',rule:'pola_mpls_juli_disetujui'};
 }
 return null;
}
function identifyShortcut(link){
 const url=typeof link.url==='string'?link.url.trim():'';
 if(!safeUrl(url))return null;
 const u=new URL(url);return SHORTCUTS.find(x=>x.hosts.includes(u.hostname));
}
function mapperId(prefix,id){return prefix+'-'+hash(id)}
function mapLegacy(input){
 if(!object(input)||!Array.isArray(input.links))throw new Error('Daftar tautan lama diperlukan.');
 requireArray(input.links,'Tautan lama');
 // Keep untouched inputs for export/audit. Do not expose raw unknown values in HTML.
 const legacy=jsonClone({links:input.links,profile:input.profile??null,social:input.social??null,analytics:input.analytics??null,activity:input.activity??[]});
 const state={albums:[],short:[],history:[],school:text(input.profile?.name,150).trim()||'SMK BOPKRI 2 Yogyakarta',heading:'Album kegiatan',analytics:null,review:[],legacy,source:'legacy-readonly',provenance:[],report:null};
 try{state.analytics=checkAnalytics(input.analytics)}catch{state.analytics=null}
 const report={inputCount:input.links.length,distinctInputCount:0,mappedCount:0,driveCount:0,shortcutCount:0,reviewCount:0,albumCount:0,folderCount:0,ambiguousCount:0,missingDateCount:0,duplicateInputIds:[],duplicateUrls:[],ambiguous:[],inputErrors:[],missingOrderCount:0,publishedFolderCount:0,allIdsAccounted:false};
 const seen=new Set(),groups=new Map(),urlIds=new Map(),provenance=state.provenance,ambiguity=new Set();
 function flag(id,reason){if(!ambiguity.has(id)){ambiguity.add(id)}report.ambiguous.push({id,reason})}
 function review(id,row,reason,order){
  const rid=mapperId('review',id);
  state.review.push({id:rid,legacyId:id,name:text(row?.name),reason,order,record:jsonClone(row??{})});
  provenance.push({legacyId:id,target:'review',targetId:rid,reason});flag(id,reason);
 }
 const rows=input.links.map((row,i)=>({row,i})).sort((a,b)=>{
  const v=x=>Number.isFinite(x.row?.order)?x.row.order:Number.MAX_SAFE_INTEGER;
  return v(a)-v(b)||a.i-b.i;
 });
 for(const {row,i} of rows){
  if(!object(row)||typeof row.id!=='string'||!row.id||row.id.length>1500){
   const synthetic='missing-id-'+i;report.inputErrors.push({index:i,reason:'id_tidak_valid'});review(synthetic,row,'id_tidak_valid',i);continue;
  }
  const id=row.id;
  if(seen.has(id)){report.duplicateInputIds.push(id);continue}seen.add(id);
  const order=Number.isFinite(row.order)?row.order:null;
  // Legacy orderBy('order') excluded documents with the field absent. Preserve
  // such records but flag them as draft/inactive rather than unexpectedly publishing.
  const visibleLegacy=Object.prototype.hasOwnProperty.call(row,'order');
  if(!visibleLegacy){report.missingOrderCount++;flag(id,'urutan_lama_tidak_tersedia')}
  const originalName=text(row.name,2000);
  const rawUrl=typeof row.url==='string'?row.url:'';
  const cleanDriveUrl=rawUrl.trim();
  const drive=driveKey(cleanDriveUrl);
  if(drive){
   report.driveCount++;
   const existing=urlIds.get('drive:'+drive)||[];existing.push(id);urlIds.set('drive:'+drive,existing);
   const parts=parseTitle(originalName);if(parts.review){if(!parts.d)report.missingDateCount++;flag(id,parts.review)}
   const preset=explicitEvent(parts);
   const originalCat=text(row.category,120);
   const cat=preset?.cat|| (DEFAULT_CATEGORIES.includes(originalCat)&&originalCat!=='Perlu tinjau'?originalCat:'Perlu tinjau');
   if(cat==='Perlu tinjau')flag(id,'kategori_perlu_ditinjau');
   // Only group exact title AND exact day, or the explicit approved MPLS series.
   let key=(visibleLegacy?'visible:':'draft:')+(preset?.key|| (parts.d?'exact:'+parts.d+'|'+norm(parts.title):'single:'+id));
   let a=groups.get(key);
   if(a&&a.folders.some(x=>driveKey(x.link)===drive)){
    flag(id,'tautan_ganda_dalam_kelompok');key='duplicate:'+id;a=undefined;
   }
   if(!a){
    a={id:mapperId('album',key),title:text(preset?.title||parts.title,500)||'Tanpa judul',cat,icon:preset?.icon||'Camera',idx:state.albums.length%12,status:visibleLegacy?'Terbit':'Draf',folders:[],legacyGroupRule:preset?.rule||(parts.d?'judul_dan_tanggal_eksak':'tautan_tunggal'),legacyOrder:order,legacyIds:[]};
    groups.set(key,a);state.albums.push(a);
   }
   const folder={id:mapperId('folder',id),legacyId:id,d:parts.d,sub:text(preset?.sub||'',1000),alt:text(originalName,2000)+' '+text(originalCat,120),link:cleanDriveUrl,legacyUrl:rawUrl,legacyTitle:originalName,legacyCategory:originalCat,legacyOrder:order,legacyIcon:text(row.icon,1000)};
   if(folder.alt.length>2000)folder.alt=folder.alt.slice(0,2000);
   a.legacyIds.push(id);a.folders.push(folder);
   provenance.push({legacyId:id,target:'folder',targetId:folder.id,albumId:a.id,groupRule:a.legacyGroupRule,date:parts.d||null});
  }else{
   const sh=identifyShortcut(row);
   if(sh){
    report.shortcutCount++;
    const cleanUrl=rawUrl.trim();const k='url:'+cleanUrl;const existing=urlIds.get(k)||[];existing.push(id);urlIds.set(k,existing);
    state.short.push({id:mapperId('short',id),legacyId:id,title:sh.title,url:cleanUrl,legacyUrl:rawUrl,icon:sh.icon,style:sh.style,on:visibleLegacy,legacyTitle:originalName,legacyOrder:order,legacyCategory:text(row.category,120)});
    provenance.push({legacyId:id,target:'shortcut',targetId:mapperId('short',id)});
   }else review(id,row,safeUrl(rawUrl)?'jenis_tautan_tidak_dikenali':'url_tidak_valid',order);
  }
 }
 // Migration changes neither legacy titles nor order; display grouping keeps legacy order
 // and folder records retain their own legacyOrder even when gallery sorts by date.
 for(const a of state.albums)if(a.folders.length>1)a.folders.forEach((f,i)=>{if(!f.sub)f.sub='Folder '+(i+1)});
 for(const ids of urlIds.values())if(ids.length>1){report.duplicateUrls.push([...ids]);for(const id of ids)flag(id,'url_duplikat')}
 report.distinctInputCount=seen.size;
 report.mappedCount=provenance.length;
 report.reviewCount=state.review.length;report.ambiguousCount=ambiguity.size;report.albumCount=state.albums.length;
 report.folderCount=state.albums.reduce((n,a)=>n+a.folders.length,0);
 report.publishedFolderCount=state.albums.filter(a=>a.status==='Terbit').reduce((n,a)=>n+a.folders.length,0);
 const oldIds=provenance.map(p=>p.legacyId),validIds=oldIds.filter(x=>seen.has(x));
 report.allIdsAccounted=validIds.length===seen.size&&new Set(validIds).size===seen.size&&report.folderCount+state.short.length+state.review.length===provenance.length;
 state.report=report;
 const clean=validateSnapshot(state);
 return{state:clean,report:clean.report,provenance:clean.provenance};
}
const pendingScripts=new Map();
function script(url){
 if(pendingScripts.has(url))return pendingScripts.get(url);
 const p=new Promise((resolve,reject)=>{
  if(!root.document?.head)return reject(new Error('Firebase membutuhkan browser.'));
  const el=root.document.createElement('script');el.src=url;el.async=true;
  const timer=setTimeout(()=>{el.remove();reject(new Error('Waktu memuat SDK Firebase habis.'))},5000);
  el.onload=()=>{clearTimeout(timer);resolve()};el.onerror=()=>{clearTimeout(timer);el.remove();reject(new Error('Gagal memuat SDK Firebase. Periksa internet lalu coba lagi.'))};
  root.document.head.append(el);
 });pendingScripts.set(url,p);p.catch(()=>pendingScripts.delete(url));return p;
}
async function firestoreDb(){
 if(!root.firebase?.initializeApp)await script('https://www.gstatic.com/firebasejs/9.15.0/firebase-app-compat.js');
 if(!root.firebase?.firestore)await script('https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore-compat.js');
 const fb=root.firebase;
 const name='linkboda-v2-readonly';const app=fb.apps.find(a=>a.name===name)||fb.initializeApp(FIREBASE_CONFIG,name);
 return app.firestore();
}
async function readFromDb(db){
 // No orderBy: two older records may not contain order; a Firestore ordered query
 // omits them. Sort only during mapping so every accessible document is accounted.
 const source={source:'server'};
 let linkSnap;
 try{linkSnap=await db.collection('links').get(source)}catch(e){throw Object.assign(new Error('Gagal membaca tautan Firestore ('+(e?.code||'akses/jaringan')+'). Tidak ada data yang diubah.'),{code:e?.code})}
 const links=linkSnap.docs.map(doc=>({...doc.data(),id:doc.id}));
 const errors=[],documentStatus={};
 async function optional(collection,doc){
  const path=collection+'/'+doc;
  try{const x=await db.collection(collection).doc(doc).get(source);documentStatus[path]=x.exists?'tersedia':'tidak_ada';return x.exists?x.data():null}
  catch(e){documentStatus[path]='gagal_dibaca';errors.push({path,code:text(e?.code,100)||'akses/jaringan'});return null}
 }
 const [profile,social,analytics]=await Promise.all([optional('profile','main'),optional('settings','socialMedia'),optional('analytics','main')]);
 const mapped=mapLegacy({links,profile,social,analytics});
 mapped.report.sourceReadErrors=errors;mapped.report.sourceDocumentStatus=documentStatus;mapped.report.sourceKind='Firestore SDK hanya-baca';mapped.state.report=mapped.report;
 return mapped;
}
function decodeRestValue(value){
 if(!object(value))return null;
 if('stringValue' in value)return value.stringValue;
 if('booleanValue' in value)return Boolean(value.booleanValue);
 if('nullValue' in value)return null;
 if('integerValue' in value){
  const n=Number(value.integerValue);return Number.isSafeInteger(n)?n:{integerValue:String(value.integerValue)};
 }
 if('doubleValue' in value){
  const n=Number(value.doubleValue);return Number.isFinite(n)?n:{doubleValue:String(value.doubleValue)};
 }
 if('arrayValue' in value)return (value.arrayValue?.values||[]).map(decodeRestValue);
 if('mapValue' in value)return decodeRestFields(value.mapValue?.fields||{});
 // Preserve non-primitive types exactly, including nanosecond timestamps,
 // bytes, geography, document references and unknown future fields.
 return jsonClone(value);
}
function decodeRestFields(fields){return Object.fromEntries(Object.entries(fields||{}).map(([k,v])=>[k,decodeRestValue(v)]))}
async function readRest(fetcher=root.fetch?.bind(root)){
 if(typeof fetcher!=='function')throw new Error('Koneksi Firestore membutuhkan browser dengan fetch().');
 const base='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(FIREBASE_CONFIG.projectId)+'/databases/(default)/documents/';
 async function get(path,params={},missingOK=false){
  const u=new URL(base+path);u.searchParams.set('key',FIREBASE_CONFIG.apiKey);
  for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetcher(u.toString(),{method:'GET',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
   if(response.status===404&&missingOK)return null;
   if(!response.ok)throw Object.assign(new Error('Gagal membaca Firestore (HTTP '+response.status+').'),{code:response.status===403?'permission-denied':'http-'+response.status});
   return await response.json();
  }finally{clearTimeout(timer)}
 }
 const links=[],seenTokens=new Set();let pageToken='';
 do{
  if(pageToken&&seenTokens.has(pageToken))throw new Error('Pagination Firestore tidak valid.');
  if(pageToken)seenTokens.add(pageToken);
  const params={pageSize:300};if(pageToken)params.pageToken=pageToken;
  const page=await get('links',params);
  if(!object(page)||(!Array.isArray(page.documents)&&page.documents!==undefined))throw new Error('Respons daftar tautan tidak valid.');
  for(const doc of page.documents||[]){
   if(typeof doc.name!=='string')throw new Error('ID dokumen Firestore tidak tersedia.');
   links.push({...decodeRestFields(doc.fields),id:doc.name.split('/').at(-1)});
   if(links.length>MAX_COUNT)throw new Error('Jumlah tautan melebihi batas pratinjau.');
  }
  pageToken=typeof page.nextPageToken==='string'?page.nextPageToken:'';
  if(seenTokens.size>Math.ceil(MAX_COUNT/10))throw new Error('Pagination melebihi batas pratinjau.');
 }while(pageToken);
 const errors=[],documentStatus={};
 async function optional(path){
  try{const item=await get(path,{},true);documentStatus[path]=item?'tersedia':'tidak_ada';return item?decodeRestFields(item.fields):null}
  catch(e){documentStatus[path]='gagal_dibaca';errors.push({path,code:text(e?.code,100)||'akses/jaringan'});return null}
 }
 const [profile,social,analytics]=await Promise.all([optional('profile/main'),optional('settings/socialMedia'),optional('analytics/main')]);
 const mapped=mapLegacy({links,profile,social,analytics});
 mapped.report.sourceReadErrors=errors;mapped.report.sourceDocumentStatus=documentStatus;mapped.report.sourceKind='Firestore REST GET hanya-baca';mapped.state.report=mapped.report;
 return mapped;
}
async function readFirestore(){
 // Use direct, official GET endpoints for a read-only preview. This avoids a
 // mandatory Google CDN dependency in a file:// or CSP-constrained browser.
 // SDK preserves original data path as an alternate network method, not an
 // authorization bypass; explicit permission errors are not retried.
 try{return await readRest()}
 catch(restError){
  if(restError?.code==='permission-denied')throw restError;
  try{return await readFromDb(await firestoreDb())}
  catch(sdkError){throw new Error('Gagal memuat Firestore melalui REST/SDK. Periksa koneksi atau perizinan; tidak ada data yang diubah.')}
 }
}
function buildWritePlan(state){
 // Explicit dry-run document plan: preserves source paths and IDs; never writes
 // to legacy links/profile/settings/analytics or touches Google Drive. Production
 // strategy needs approval and Firestore rule review before enabling any writer.
 const v=validateSnapshot(state);
 const entries=[];
 // Each entity uses a deterministic ID in a separate namespace. Raw source
 // records are not written to the public branch; backup remains local.
 for(const a of v.albums)entries.push({path:'linkbodaV2Albums/'+a.id,action:'set-merge',value:a});
 for(const q of v.short)entries.push({path:'linkbodaV2Shortcuts/'+q.id,action:'set-merge',value:q});
 entries.push({path:'linkbodaV2Settings/main',action:'set-merge',value:{school:v.school,heading:v.heading}});
 return{dryRun:true,productionWriteEnabled:PROD_WRITE_APPROVED,paths:entries.map(e=>e.path),entryCount:entries.length,entries};
}
function createFirestoreAdapter({db=null,allowWrites=false}={}){
 return Object.freeze({
  read:async()=>db?readFromDb(db):readFirestore(),
  plan:buildWritePlan,
  save:async state=>{
   // A hardcoded JS login cannot authorize DB writes. Production is closed
   // by default, even if a caller supplies allowWrites:true from devtools.
   // Future approval requires source-review + Firestore security decision.
   if(!PROD_WRITE_APPROVED||!allowWrites)throw new Error('Penulisan Firestore dinonaktifkan pada preview; tidak ada perubahan produksi.');
   const target=db||await firestoreDb(),plan=buildWritePlan(state);
   if(plan.entries.length>450)throw new Error('Rencana penulisan terlalu besar; diperlukan migrasi bertahap yang disetujui.');
   const batch=target.batch();
   for(const e of plan.entries)batch.set(target.doc(e.path),e.value,{merge:true});
   await batch.commit();
   return{saved:plan.entryCount};
  }
 });
}
const api=Object.freeze({LOCAL_KEY,SCHEMA,DEFAULT_CATEGORIES:Object.freeze(DEFAULT_CATEGORIES.slice()),safeUrl,driveKey,parseTitle,validateSnapshot,loadLocal,saveLocal,makeBackup,restoreBackup,mapLegacy,readFirestore,readRest,decodeRestValue,createFirestoreAdapter,buildWritePlan});
if(typeof module==='object'&&module.exports)module.exports=api;
if(root)root.LinkBodaStorage=api;
})(typeof globalThis!=='undefined'?globalThis:window);
