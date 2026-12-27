
'use strict';
const data=[["1223","Tuna Culinary Experience","Kuliner","Fish","linkboda-example-folder-01","tuna praktik masak"],["1218","Natal Bersama Guru & Karyawan","Sekolah","TreePine","linkboda-example-folder-02","guker natal bersama"],["1218","Pembagian Rapor","Sekolah","NotebookPen","linkboda-example-folder-03","raport rapor"],["1211","LDK OSIS","OSIS","Flag","linkboda-example-folder-04","latihan dasar kepemimpinan"],["1121","Festival Gen Z","Sekolah","Music2","linkboda-example-folder-05","genz day2 day 2","Hari 2"],["1120","Festival Gen Z","Sekolah","Music2","linkboda-example-folder-06","genz day1 day 1","Hari 1"],["1030","Jalan Sehat","Sekolah","Footprints","linkboda-example-folder-07","olahraga"],["0823","Fashion on the Street","Busana","Shirt","linkboda-example-folder-08","prawirotaman fashion show","Prawirotaman"],["0818","Making Bed","Perhotelan","BedDouble","linkboda-example-folder-09","XI hotel housekeeping 11","XI Perhotelan"],["0817","Upacara 17 Agustus","OSIS","FlagTriangleRight","linkboda-example-folder-10","kemerdekaan hut ri"],["0722","Kue Indonesia","Kuliner","CakeSlice","linkboda-example-folder-11","XII K2 kelas 12 K 2","XII K2"],["0710","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-12","masa pengenalan lingkungan sekolah","MPLS 2026"],["0711","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-13","pra-mpls","Pra-MPLS"],["0711","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-14","bts behind the scenes","BTS Pra-MPLS"],["0715","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-15","day 1 day1","Hari 1"],["0717","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-16","day 2 day2","Hari 2"],["0716","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-17","day 3 day3","Hari 3"],["0717","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-18","day 4 day4","Hari 4"],["0722","MPLS 2026","Sekolah","Backpack","linkboda-example-folder-19","foto kelompok","Foto kelompok"],["0610","Fun Cooking Banana Bread","Kuliner","ChefHat","linkboda-example-folder-20","fun cooking roti pisang"],["0605","Pelepasan Siswa","Sekolah","GraduationCap","linkboda-example-folder-21","kelulusan wisuda"]], months=['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const $=id=>document.getElementById(id), svg=k=>'<svg class="ic" aria-hidden="true"><use href="#i'+(typeof k==='string'&&/^[A-Za-z0-9]+$/.test(k)&&document.getElementById('i'+k)?k:'Camera')+'"/></svg>';
const norm=v=>String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\braport\b/g,'rapor').replace(/[^a-z0-9]+/g,' ').trim();
const activities=[], categories=['Semua','Sekolah','OSIS','Kuliner','Perhotelan','Busana'];
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const dateOK=d=>{if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;try{return new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d}catch{return false}};
const date=d=>dateOK(d)?Number(d.slice(8))+' '+months[Number(d.slice(5,7))].slice(0,3)+' '+d.slice(0,4):'Tanggal belum diketahui';
const fullDate=d=>dateOK(d)?Number(d.slice(8))+' '+months[Number(d.slice(5,7))]+' '+d.slice(0,4):'Tanggal belum diketahui';
function rangeLabel(folders){
 const ds=folders.map(f=>f.d).filter(dateOK).sort(),first=ds[0],last=ds.at(-1);
 if(!first)return 'Tanggal belum diketahui';
 const label=first===last?date(last):((first.slice(0,7)===last.slice(0,7)?Number(first.slice(8)):date(first))+'–'+date(last));
 return ds.length<folders.length?label+' · ada tanggal belum diketahui':label;
}

const quickData=[{"style":"--base:#10744f;--soft:#dff6e9","url":"https://wa.me/qr/MLPWSND7CK5GP1","icon":"MessageCircle","title":"WhatsApp","on":true},{"style":"--base:#2557b2;--soft:#e6efff","url":"https://portal.pijarsekolah.id/bopkri2smk","icon":"BookOpen","title":"Portal Pijar","on":true},{"style":"--base:#96461e;--soft:#ffeddd","url":"https://smkbopkri2yogya.sch.id/","icon":"Globe","title":"Web sekolah","on":true},{"style":"--base:#853c73;--soft:#ffe6fa","url":"https://www.tiktok.com/@smk_bopkri_2yk","icon":"Music2","title":"TikTok","on":true}], localKey='linkboda-admin-v1';
const schoolTitle='SMK BOPKRI 2 Yogyakarta';
const urlOK=(address,drive=false)=>{try{const u=new URL(address);return u.protocol==='https:'&&!u.username&&!u.password&&(!drive||u.hostname==='drive.google.com'&&/^\/drive\/(u\/\d+\/)?folders\/[a-z0-9_-]+\/?$/i.test(u.pathname))}catch{return false}};
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2,10);
function seed(){
 const albums=[];
 for(const [code,title,cat,icon,key,alt,sub] of data){
  let a=albums.find(a=>a.title===title);
  if(!a){a={id:'b'+albums.length,title,cat,icon,idx:albums.length,status:'Terbit',folders:[]};albums.push(a)}
  a.folders.push({id:'f-'+key,d:'2026-'+code.slice(0,2)+'-'+code.slice(2),sub:sub||'',alt,link:'https://drive.google.com/drive/folders/'+key});
 }
 for(const [title,cat,d,icon,idx] of [['Pameran Karya Busana','Busana','2026-12-26','Shirt',6],['Praktik Front Office','Perhotelan','2026-12-22','BellRing',7]]){
  albums.push({id:'b'+albums.length,title,cat,icon:icon==='BellRing'?'BedDouble':icon,idx,status:'Draf',folders:[{id:'draft-'+albums.length,d,sub:'',alt:'',link:''}]});
 }
 return {albums,short:quickData.map((q,i)=>({...q,id:'q'+i})),history:[],school:schoolTitle,heading:'Album kegiatan',analytics:null,review:[],source:'sample'};
}
const store=window.LinkBodaStorage;
const canonicalGallery='https://smkbopkri2yk.github.io/Link-Boda/';
const routeParams=new URLSearchParams(location.search);
const explicitPreview=routeParams.get('preview')==='1';
const hostedGallery=location.hostname.toLowerCase()==='smkbopkri2yk.github.io'&&/^\/Link-Boda(?:\/|$)/i.test(location.pathname);
const liveMode=location.protocol!=='file:'&&!explicitPreview&&(hostedGallery||routeParams.get('live')==='1');
const emptyState=()=>({albums:[],short:[],history:[],school:schoolTitle,heading:'Album kegiatan',analytics:null,review:[],source:'live-unavailable'});
let liveState=null,liveReport=null,liveError='',livePending=false,sandboxActive=false,liveSeq=0;
let state=liveMode?emptyState():seed(),committed=structuredClone(state),localError='',busy=false,readOnly=liveMode,migrationReport=null;

function loadLocal(){
 try{state=store.loadLocal(seed());committed=structuredClone(state);localError='';readOnly=false;return true}
 catch(e){state={...seed(),albums:[],short:[]};committed=structuredClone(state);localError='Gagal memuat salinan lokal. Coba lagi atau pulihkan cadangan melalui Admin.';return false}
}
if(!liveMode)loadLocal();
const latest=a=>a.folders.map(f=>f.d).filter(dateOK).sort().at(-1)||'';
const byNewest=(a,b)=>latest(b).localeCompare(latest(a))||a.title.localeCompare(b.title,'id');
const validFolders=a=>a.folders.filter(f=>urlOK(f.link,true));
const sourceLabel=()=>liveMode?(sandboxActive?'Sandbox lokal · bukan publik':'Firestore · baca saja'):(readOnly?'Firestore · baca saja':state.legacy?'Salinan data lama':'Contoh lokal');
function syncLiveState(){
 sandboxActive=false;readOnly=true;state=liveState?structuredClone(liveState):emptyState();committed=structuredClone(state);migrationReport=liveReport;localError=liveError;busy=livePending;
}
function refreshView(){
 syncGallery();render();
 if(entered&&!$('studio').hidden)draw();
}
async function loadLive(){
 if(!liveMode)return false;const seq=++liveSeq;
 livePending=true;liveError='';
 if(!sandboxActive){syncLiveState();refreshView()}
 try{
  const result=await store.readFirestore();if(seq!==liveSeq)return false;
  liveState=store.validateSnapshot(result.state);liveReport=result.report||liveState.report||null;
  const partial=Array.isArray(liveReport?.sourceReadErrors)&&liveReport.sourceReadErrors.length;
  liveError=partial?'Galeri dimuat, tetapi sebagian profil atau statistik tidak dapat dibaca. Coba lagi.':'';
  return true;
 }catch(e){
  if(seq!==liveSeq)return false;
  liveError=liveState?'Gagal memperbarui Firestore. Menampilkan data terakhir yang berhasil dimuat dalam sesi ini.':'Gagal memuat galeri dari Firestore. Tidak ada data contoh yang ditampilkan. Periksa jaringan atau izin, lalu coba lagi.';
  return false;
 }finally{
  if(seq===liveSeq){livePending=false;if(!sandboxActive){syncLiveState();refreshView()}}
 }
}


const published=()=>state.albums.filter(a=>a.status==='Terbit'&&validFolders(a).length);
const visibleShort=()=>state.short.filter(a=>a.on&&urlOK(a.url));
const shortcutTheme=item=>quickData.find(x=>x.icon===item.icon)||quickData[1];
const allCats=()=>[...categories,...new Set(state.albums.map(a=>a.cat).filter(c=>typeof c==='string'&&c&&!categories.includes(c)))];
const liveShortcuts=()=>{const host=$('shortcuts');host.replaceChildren();for(const item of visibleShort()){
 const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';const old=shortcutTheme(item);a.style.cssText=old.style;
 a.innerHTML='<span>'+svg(old.icon)+'</span>'+esc(item.title)+svg('ArrowUpRight');host.append(a)
 }host.hidden=!host.children.length};
function syncGallery(){
 activities.splice(0);$('filters').replaceChildren();for(const cat of allCats()){const b=document.createElement('button');b.textContent=cat;b.onclick=()=>{category=cat;render()};$('filters').append(b)};if(!allCats().includes(category))category='Semua';for(const a of published()){
  const folders=a.folders.filter(f=>urlOK(f.link,true)).map(f=>({...f,words:norm([a.title,a.cat,f.alt,f.sub,fullDate(f.d),String(f.d||'').replaceAll('-',''),String(f.d||'').split('-').reverse().join(' ')].join(' '))}));
  if(folders.length)activities.push({...a,folders})
 }
 document.querySelector('#publicpage .flag').textContent=state.school;document.querySelector('#publicpage .brand small').textContent=state.school;
 document.querySelector('#publicpage h1').innerHTML=esc(state.heading)+'<span>.</span>';
 $('footSource').textContent=sourceLabel()+(state.legacy||readOnly?' · akses folder mengikuti izin Drive.':' · tautan folder simulasi, bukan folder sekolah asli.');
 $('publicSourceNotice').hidden=!(liveMode&&sandboxActive&&entered);$('publicSourceNotice').textContent='Pratinjau SANDBOX LOKAL · perubahan ini hanya dapat dilihat dalam sesi admin dan tidak tampil di galeri publik.';
 liveShortcuts();
}

let onlySaved=false,category='Semua',saved=new Set(),timer;
const bookmarkKey=()=>liveMode&&!sandboxActive?'linkboda-v2-live-bookmarks':'linkboda-v2-bookmarks';
function loadBookmarks(){saved=new Set();try{const xs=JSON.parse(localStorage.getItem(bookmarkKey())||'[]');if(Array.isArray(xs))saved=new Set(xs)}catch{}}
loadBookmarks();
const toast=txt=>{clearTimeout(timer);$('toast').textContent=txt;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2150)};
function bookmark(a,button){
 const isNew=!saved.has(a.id);if(isNew)saved.add(a.id);else saved.delete(a.id);
 let txt=isNew?'Album tersimpan di perangkat ini':'Album dikeluarkan dari daftar tersimpan';
 try{localStorage.setItem(bookmarkKey(),JSON.stringify([...saved]))}catch{if(isNew)txt='Tersimpan untuk sesi ini'}
 toast(txt);button.setAttribute('aria-pressed',String(isNew));setLabel();if(onlySaved)render()
}
function setLabel(){$('fLabel').textContent='Tersimpan'+(saved.size?' ('+saved.size+')':'')}
const themes=[['#ffb55a','#ff724c','#ffdf85','#893017'],['#165646','#21826c','#97dfb8','#0e5040'],['#b3cfff','#729af6','#d8edff','#193f98'],['#ffbbbd','#e36161','#ffd9bb','#822c43'],['#c6baff','#8f72dc','#efdefe','#452b87'],['#bce2e8','#48acba','#e7ffdd','#105465'],['#fec0dc','#e07cb0','#ffddd1','#7a265a'],['#aadce5','#6ab4cf','#d8f6ed','#1e5169'],['#fd9182','#ed574d','#ffe1ca','#9e2720'],['#fcbe6e','#ef8f39','#ffe2ad','#753921'],['#699ef4','#2b5bc9','#c2ddff','#112f72'],['#f9b68e','#d4744f','#ffddac','#8b3d20'],['#bfaefa','#9073de','#eddfff','#442784']];
function design(a){
 const themeIndex=Math.abs(Math.trunc(Number(a.idx)||0))%themes.length;const [bg,c,p,k]=themes[themeIndex];
 const shapes=[
 '<circle cx="4" cy="164" r="133" fill="'+c+'"/><path d="M202 -20 L331 -20 L331 160 L246 160 Q298 47 202 -20" fill="'+p+'"/><path d="M-1 126Q57 72 79 -16M13 169Q82 95 95 -16" fill="none" stroke="'+p+'" stroke-width="5"/>',
 '<path d="M-25 160L34 81H15L74 -10L135 81H115L173 160M164 160L214 96H194L254 15L317 96H297L341 160" fill="'+c+'"/><path d="M-18 132Q37 96 104 146T318 96V190H-18" fill="'+p+'"/>',
 '<g transform="rotate(-35 160 75)" fill="'+c+'"><rect x="-50" y="-80" width="80" height="370"/><rect x="46" y="-80" width="8" height="370"/><rect x="242" y="-80" width="100" height="370"/><rect x="218" y="-80" width="8" height="370"/></g><circle cx="63" cy="140" r="52" fill="'+p+'"/>',
 '<path d="M0 0H179L57 129 0 122ZM319 150H157L239 11 319 0Z" fill="'+c+'"/><path d="M-10 156Q90 42 172 110T325 57" fill="none" stroke="'+p+'" stroke-width="21"/>'
 ];
 return '<svg class="design" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="150" fill="'+bg+'"/>'+shapes[themeIndex%4]+'<g fill="'+k+'"><path d="M85 33q0 13 13 14-13 0-13 14 0-14-14-14 14-1 14-14M227 92q0 9 10 10-10 0-10 10 0-10-10-10 10-1 10-10"/></g><g transform="rotate('+(themeIndex%2?8:-8)+' 160 75)"><rect x="121" y="34" width="85" height="90" rx="11" fill="'+k+'"/><rect x="116" y="28" width="85" height="90" rx="11" stroke="'+k+'" stroke-width="2" fill="#fff8e9"/><rect x="124" y="36" width="69" height="64" rx="5" fill="'+p+'"/><use href="#i'+(typeof a.icon==='string'&&/^[A-Za-z0-9]+$/.test(a.icon)&&document.getElementById('i'+a.icon)?a.icon:'Camera')+'" x="137" y="46" width="44" height="44" stroke="'+k+'" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M128 109h28m4 0h8" stroke="'+k+'" stroke-width="3" stroke-linecap="round"/></g></svg>'
}
function foldersDialog(a){
 $('dtitle').textContent=a.title;$('dcat').textContent=a.cat+'  /  '+a.hits.length+' folder';$('ddesc').textContent='Pilih folder untuk membukanya di Google Drive. Gunakan ikon salin untuk berbagi tautan.';$('folders').replaceChildren();$('copyMan').hidden=true;$('feedback').textContent='';
 a.hits.forEach(f=>{
  const item=document.createElement('div');item.className='folder';
  const link=document.createElement('a');link.href=f.link;link.rel='noopener noreferrer';link.target='_blank';
  const name=f.sub||'Buka di Google Drive';
  link.innerHTML=svg('FolderOpen')+'<span>'+esc(name)+'<small>'+esc(fullDate(f.d))+'</small></span>'+svg('ArrowUpRight');
  const copy=document.createElement('button');copy.className='copy';copy.title='Salin tautan';copy.setAttribute('aria-label','Salin tautan '+(f.sub||a.title));copy.innerHTML=svg('Copy');
  copy.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(f.link);ok=true}catch{const t=$('copyMan');t.value=f.link;t.hidden=false;t.select();try{ok=document.execCommand('copy')}catch{}}
   $('copyMan').hidden=ok;if(ok){copy.innerHTML=svg('Check');setTimeout(()=>copy.innerHTML=svg('Copy'),1600)}
   $('feedback').textContent=ok?'Tautan disalin.':'Tekan lama alamat di bawah untuk menyalinnya.'};
  const share=document.createElement('button');share.className='copy';share.type='button';share.title='Bagikan tautan';share.setAttribute('aria-label','Bagikan '+name);share.textContent='↗';share.onclick=()=>shareLink(f.link,a.title);
  const qr=document.createElement('button');qr.className='copy';qr.type='button';qr.title='Kode QR';qr.setAttribute('aria-label','Kode QR '+name);qr.textContent='QR';qr.onclick=()=>showQR(f.link,name);
  item.append(link,copy,share,qr);$('folders').append(item);
 });$('album').showModal()
}
function card(a){
 const label=rangeLabel(a.hits);
 const item=document.createElement('article');item.className='card';const suffix=a.folders.length===1&&a.hits[0].sub?a.hits[0].sub:'';
 item.innerHTML='<div class="cover">'+design(a)+'</div><button class="save" aria-label="Simpan '+esc(a.title)+'" title="Simpan album" aria-pressed="'+saved.has(a.id)+'">'+svg('Bookmark')+'</button><div class="details"><div class="summary"><b>'+esc(a.cat)+'</b><span class="dot"></span>'+label+'</div><button class="title" aria-haspopup="dialog">'+esc(a.title)+'</button>'+(suffix?'<p class="subtitle">'+esc(suffix)+'</p>':'')+'<div class="go">'+svg('FolderOpen')+(a.folders.length===1?'Google Drive':a.hits.length+' folder')+svg('ArrowRight')+'</div></div>';
 item.querySelector('.save').onclick=e=>bookmark(a,e.currentTarget);item.querySelector('.title').onclick=()=>foldersDialog(a);item.querySelector('.go').onclick=()=>foldersDialog(a);item.querySelector('.cover').onclick=()=>foldersDialog(a);return item
}
function render(){
 const q=norm($('search').value);const words=q.split(' ').filter(Boolean);
 $('clear').hidden=!$('search').value;document.querySelector('.key').hidden=!$('clear').hidden;
 const result=activities.filter(a=>(category==='Semua'||a.cat===category)&&(!onlySaved||saved.has(a.id))).map(a=>({...a,hits:a.folders.filter(f=>words.every(t=>f.words.includes(t)))})).filter(a=>a.hits.length);
 const order=$('sort').value;const byDate=a=>{const ds=a.hits.filter(f=>dateOK(f.d)).map(f=>+f.d.replaceAll('-',''));return ds.length?Math[order==='old'?'min':'max'](...ds):null};
 result.sort((a,b)=>order==='name'?a.title.localeCompare(b.title,'id'):(byDate(a)===null&&byDate(b)===null?0:byDate(a)===null?1:byDate(b)===null?-1:(byDate(a)-byDate(b))*(order==='old'?1:-1)));
 $('heading').textContent=onlySaved?'Tersimpan':q?'Hasil pencarian':'Jelajahi album';
 $('count').textContent=result.length+' album · '+result.reduce((n,r)=>n+r.hits.length,0)+' folder';
 $('favorites').setAttribute('aria-pressed',onlySaved);setLabel();
 for(const el of $('filters').children)el.setAttribute('aria-pressed',el.textContent===category);
 $('items').replaceChildren(...result.map(card));$('empty').hidden=!!result.length||busy||!!localError;$('loadState').hidden=!busy&&!localError;$('loadText').textContent=busy?'Memuat data…':localError;$('retryLoad').hidden=busy;
 $('emptytitle').textContent=onlySaved&&saved.size===0?'Belum ada album tersimpan':'Album belum ditemukan';
 $('emptytext').textContent=onlySaved&&saved.size===0?'Ketuk ikon penanda di sudut sampul album.':'Coba kata yang lebih singkat atau pilih kategori lain.';
}

$('sort').onchange=render;$('search').oninput=render;
$('clear').onclick=()=>{$('search').value='';render();$('search').focus()};
$('favorites').onclick=()=>{onlySaved=!onlySaved;category='Semua';$('search').value='';render()};
$('reset').onclick=()=>{onlySaved=false;category='Semua';$('search').value='';render()};
for(const layout of ['grid','list'])$(layout).onclick=()=>{$('items').classList.toggle('list',layout==='list');$('grid').setAttribute('aria-pressed',layout==='grid');$('list').setAttribute('aria-pressed',layout==='list')};
$('close').onclick=()=>$('album').close();$('album').onclick=e=>{if(e.target===$('album'))$('album').close()};
document.addEventListener('keydown',e=>{if($('publicpage').hidden)return;if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!$('album').open&&document.activeElement!==$('search')){e.preventDefault();$('search').focus()}if(e.key==='Escape'&&document.activeElement===$('search'))$('clear').click()});
function copyAddress(value){
 if(!$('album').open){const g=$('galleryCopy');g.value=value;g.hidden=false;g.select();try{if(document.execCommand('copy')){g.hidden=true;toast('Tautan disalin.');return}}catch{}toast('Tekan lama alamat galeri untuk menyalin.');return}
 const t=$('copyMan');t.value=value;t.hidden=false;t.select();
 try{if(document.execCommand('copy')){$('feedback').textContent='Tautan disalin.';t.hidden=true;return}}catch{}
 $('feedback').textContent='Tekan lama alamat untuk menyalin.';
}
async function shareLink(url,title){
 if(!urlOK(url))return toast('Alamat tidak valid.');
 try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);toast('Tautan disalin untuk dibagikan.')}catch{copyAddress(url)}
}
function showQR(url,name){
 if(!urlOK(url))return;const target=$('qrCode');target.replaceChildren();$('qrTitle').textContent=name;
 try{new QRCode(target,{text:url,width:180,height:180,correctLevel:QRCode.CorrectLevel.M});$('qrText').textContent=url===canonicalGallery?'Pindai untuk membuka galeri publik.':'Pindai untuk membuka tautan sesuai izin Drive.'}catch{$('qrText').textContent='Kode QR tidak tersedia untuk tautan ini.'}
 $('qrDialog').showModal();
}
$('closeQR').onclick=()=>$('qrDialog').close();
function galleryAddress(){if(liveMode)return canonicalGallery;toast('Pratinjau lokal tidak memiliki alamat publik. Tautan folder tetap dapat dibagikan.');return null}
$('shareGallery').onclick=()=>{const url=galleryAddress();if(url)shareLink(url,state.school)};
$('qrGallery').onclick=()=>{const url=galleryAddress();if(url)showQR(url,state.school)};

$('retryLoad').onclick=()=>{if(liveMode&&!sandboxActive)loadLive();else{loadLocal();syncGallery();render()}};
const names={ringkas:'Ringkasan',album:'Kelola album',pintasan:'Pintasan',stat:'Statistik',log:'Riwayat',set:'Pengaturan'};
const $all=selector=>[...document.querySelectorAll(selector)];
const mount=$('adminMount'), editor=$('editor'), ask=$('ask');
let entered=false,screen='ringkas',query='',status='Semua',group='Semua',sortAlbums='new',chosenYear='all';
const folderCount=albums=>albums.reduce((n,a)=>n+validFolders(a).length,0);
function saveDemo(label){
 if(!entered)return false;
 if(readOnly||(liveMode&&!sandboxActive)){state=structuredClone(committed);draw();toast('Data Firestore hanya dibaca. Simpan sebagai salinan lokal dahulu.');return false}
 const next=structuredClone(state);next.history=[{label,when:new Date().toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})},...(next.history||[])].slice(0,80);
 try{state=store.saveLocal(next)||next;committed=structuredClone(state);localError='';syncGallery();draw();toast('Perubahan tersimpan di salinan lokal.');return true}
 catch(e){state=structuredClone(committed);if(!editor.open)draw();const msg='Gagal menyimpan. Perubahan belum diterapkan.';toast(msg);if(editor.open&&$('validation'))problem(msg);return false}
}

function askDemo(title,text,label,fn){
 $('askTitle').textContent=title;$('askInfo').textContent=text;$('askOK').textContent=label;$('askOK').onclick=()=>{ask.close();fn()};ask.showModal()
}
$('askCancel').onclick=()=>ask.close();
function toggleNav(show){$('side').classList.toggle('shown',show);$('fadeMenu').hidden=!show;$('openMenu').setAttribute('aria-expanded',show);if(show)$('closeMenu').focus()}
$('openMenu').onclick=()=>toggleNav(true);$('closeMenu').onclick=()=>toggleNav(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fadeMenu').hidden)toggleNav(false)});
matchMedia('(min-width:1021px)').addEventListener('change',()=>toggleNav(false));
function checkAdmin(user,pass){return (user === 'admin' && pass === 'admin123')}
function setAdminButton(){
 $('backAdmin').setAttribute('aria-label',entered?'Kembali ke Admin':'Admin');
 $('adminBtnLabel').textContent=entered?'Kembali ke Admin':'Admin';
}
function resetLogin(){const f=$('loginForm');f.reset();$('adminPass').type='password';$('showPass').textContent='Tampilkan';$('showPass').setAttribute('aria-pressed','false');$('loginError').textContent=''}
function launchAdmin(){entered=true;if(liveMode){syncLiveState();loadBookmarks()}resetLogin();setAdminButton();$('loginDemo').hidden=true;$('studio').hidden=false;$('publicpage').hidden=true;visit('ringkas')}
function loginPage(){if(entered)return returnAdmin();resetLogin();toggleNav(false);$('studio').hidden=true;$('publicpage').hidden=true;$('loginDemo').hidden=false;scrollTo(0,0);$('adminUser').focus()}
function preview(){$('galleryCopy').hidden=true;toggleNav(false);$('studio').hidden=true;$('loginDemo').hidden=true;$('publicpage').hidden=false;setAdminButton();syncGallery();onlySaved=false;category='Semua';$('search').value='';$('sort').value='new';render();scrollTo(0,0)}
function logout(){entered=false;resetLogin();for(const d of document.querySelectorAll('dialog[open]'))d.close();if(liveMode){syncLiveState();loadBookmarks()}else if(readOnly){loadLocal();migrationReport=state.migrationReport||null}preview()}
function returnAdmin(){if(!entered)return loginPage();$('publicpage').hidden=true;$('studio').hidden=false;draw();scrollTo(0,0)}
$('loginForm').onsubmit=e=>{e.preventDefault();if(checkAdmin($('adminUser').value,$('adminPass').value)){launchAdmin()}else{$('loginError').textContent='Username atau kata sandi salah.';$('adminPass').focus()}};
$('showPass').onclick=()=>{const show=$('adminPass').type==='password';$('adminPass').type=show?'text':'password';$('showPass').textContent=show?'Sembunyikan':'Tampilkan';$('showPass').setAttribute('aria-pressed',String(show))};
$('exitDemo').onclick=logout;$('toPublic').onclick=preview;$('guestDemo').onclick=preview;$('backAdmin').onclick=()=>entered?returnAdmin():loginPage();
window.addEventListener('pageshow',e=>{if(e.persisted)logout()});
window.addEventListener('hashchange',()=>{if(!entered)$('studio').hidden=true});

function visit(page,s='Semua',c='Semua'){
 if(!entered||!names[page])return;toggleNav(false);screen=page;status=s;query='';group=c;sortAlbums='new';draw();scrollTo(0,0)
}
const head=(title,sub,button='')=>'<div class="headAdmin"><div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+button+'</div>';
const addButton='<button class="blue wide" data-add="true">'+svg('Plus')+' Tambah album</button>';
const listOptions=(opts,val)=>opts.map(o=>'<option '+(o===val?'selected':'')+'>'+esc(o)+'</option>').join('');
const rowButton=(p,t)=>'<button class="smallAction" data-page="'+p+'">'+t+svg('ArrowRight')+'</button>';
const badge=s=>'<span class="badgeAdmin '+esc(s)+'">'+esc(s)+'</span>';
function metrics(){
 const pub=published();
 return '<div class="metrics">'+[
  ['Album terbit',pub.length,'Images','album','Terbit','#ffffff21','#fff'],
  ['Folder Drive',folderCount(pub),'FolderOpen','stat','Semua','#e3f6f0','#088060'],
  ['Draf album',state.albums.filter(a=>a.status==='Draf').length,'FilePenLine','album','Draf','#fff0d8','#b3630e'],
  ['Pintasan aktif',visibleShort().length,'Link2','pintasan','Semua','#f0eaff','#754bbc']
 ].map(([text,n,i,p,s,bg,fg],k)=>'<button class="metric '+(k===0?'primary':'')+'" style="--bgicon:'+bg+';--coloricon:'+fg+'" data-page="'+p+'" data-status="'+s+'"><span class="pair"><span class="metricIcon">'+svg(i)+'</span>'+text+'</span><strong>'+n+'</strong>'+svg('ArrowUpRight')+'</button>').join('')+'</div>'
}
function categoriesBox(){
 const all=published(),colors=['#2957d2','#fa9a49','#25a68d','#9a78e1','#ea789e'];let pos=0,stops='';
 const legend=allCats().slice(1).map((cat,i)=>{
  const n=all.filter(a=>a.cat===cat).length,arc=all.length?n/all.length*100:0;
  if(n){stops+=(stops?',':'')+colors[i%colors.length]+' '+pos+'% '+(pos+Math.max(0,arc-.65))+'%, white '+(pos+Math.max(0,arc-.65))+'% '+(pos+arc)+'%';pos+=arc}
  return '<button data-page="album" data-status="Terbit" data-category="'+esc(cat)+'" style="--tone:'+colors[i%colors.length]+'"><i></i >'+esc(cat)+'<b>'+n+'</b></button>'
 }).join('');
 return '<section class="box graphbox"><h2>Album per kategori</h2><p>Pilih kategori untuk melihat albumnya.</p><div class="breakdown"><div class="ring" style="background:'+(stops?'conic-gradient('+stops+')':'#edf0fa')+'"><div><strong>'+all.length+'</strong><small>album terbit</small></div></div><div class="legend">'+legend+'</div></div></section>'
}
function trend(){
 const pub=published(),dates=pub.flatMap(a=>validFolders(a).filter(f=>dateOK(f.d)).map(f=>f.d.slice(0,7))).sort();
 const label='<div class="panelHeading"><h2>Pertumbuhan arsip</h2><div class="keys"><span style="--tone:#2454d3"><i></i>Folder</span><span style="--tone:#ee913c"><i></i>Album</span></div></div>';
 if(!dates.length)return '<div class="box">'+label+'<p>'+ (pub.length?'Tanggal kegiatan belum tersedia.':'Belum ada album yang terbit.') +'</p></div>';
 const one=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7))-1,first=one(dates[0]),last=one(dates.at(-1)),cols=Math.min(last-first+1,7);
 const points=Array.from({length:cols},(_,i)=>{
 const t=first+Math.round((last-first)*i/Math.max(1,cols-1));
 return {t,month:months[t%12+1].slice(0,3)+(last-first>11?' '+String(Math.floor(t/12)).slice(-2):''),folder:dates.filter(d=>one(d)<=t).length,album:pub.filter(a=>validFolders(a).some(f=>dateOK(f.d)&&one(f.d)<=t)).length}
 });
 const W=matchMedia('(max-width:580px)').matches?360:540,H=182,L=25,R=W-17,B=155,T=14,step=Math.ceil(dates.length/5),x=i=>cols===1?(R+L)/2:L+i*(R-L)/(cols-1),y=n=>B-(B-T)*n/(step*5);
 let g='<svg class="plot" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Jumlah kumulatif folder dan album menurut tanggal kegiatan"><defs><linearGradient id="glowBoda" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#477ef9" stop-opacity=".23"/><stop offset="1" stop-color="#5187ff" stop-opacity=".01"/></linearGradient></defs><g fill="#667490" font-size="11" font-weight="530">';
 for(let i=0;i<=5;i++)g+='<path d="M'+L+' '+y(i*step)+'H'+R+'" stroke="#dfe5ef" stroke-dasharray="4 4"/><text x="14" y="'+(y(i*step)+3)+'" text-anchor="end">'+i*step+'</text>';
 points.forEach((v,i)=>{g+='<text x="'+x(i)+'" y="176" text-anchor="middle">'+v.month+'</text>'});g+='</g>';
 for(const key of ['folder','album']){
 const color=key==='folder'?'#2454d3':'#ed923c';let d='M'+x(0)+' '+y(points[0][key]);
 points.slice(1).forEach((a,i)=>{const mid=(x(i)+x(i+1))/2;d+=' C'+mid+' '+y(points[i][key])+' '+mid+' '+y(a[key])+' '+x(i+1)+' '+y(a[key])});
 if(key==='folder')g+='<path d="'+d+' L'+x(cols-1)+' '+B+'H'+L+'Z" fill="url(#glowBoda)"/>';
 g+='<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2.8"/>';
 points.forEach((a,i)=>{g+='<circle cx="'+x(i)+'" cy="'+y(a[key])+'" r="4" fill="white" stroke="'+color+'" stroke-width="2.3"><title>'+a.month+' · '+a[key]+' '+key+'</title></circle>'});
 }
 const summary=points.map(p=>p.month+' '+p.folder+' folder dan '+p.album+' album').join('. ');
 return '<section class="box graphbox">'+label+'<p>Total kumulatif menurut tanggal kegiatan · '+dates[0].slice(0,4)+(dates[0].slice(0,4)!==dates.at(-1).slice(0,4)?'–'+dates.at(-1).slice(0,4):'')+'</p><div class="chartFrame">'+g+'</svg></div><span class="visOnly">'+esc(summary)+'</span></section>'
}
const charts=()=>'<div class="dashgrid">'+trend()+categoriesBox()+'</div>';
const blank=(a,b)=>'<div class="empty"><h2>'+esc(a)+'</h2><p>'+esc(b)+'</p></div>';
function albumRows(aa){
 if(!aa.length)return blank('Belum ada album','Ubah filter atau tambahkan album baru.');
 return '<div class="albumEntry top"><span>Nama album</span><span class="desktopCat">Kategori</span><span class="folderNum">Folder</span><span>Status</span><span>Edit</span></div>'+aa.map(a=>'<div class="albumEntry"><button class="albumTitle" data-edit="'+esc(a.id)+'"><span class="thumbnail">'+design(a)+'</span><span><strong>'+esc(a.title)+'</strong><small><span class="mobileCat">'+esc(a.cat)+' · </span>'+rangeLabel(a.folders)+'</small></span></button><span class="desktopCat">'+esc(a.cat)+'</span><span class="folderNum">'+validFolders(a).length+'</span>'+badge(a.status)+'<button aria-label="Edit '+esc(a.title)+'" class="iconEdit" data-edit="'+esc(a.id)+'">'+svg('Pencil')+'</button></div>').join('')
}
function overview(){
 return head('Ringkasan',state.school,addButton)+'<div class="homeDeck">'+metrics()+charts()+'<section class="box tableBox"><div class="panelHeading"><h2>Album terbaru</h2>'+rowButton('album','Lihat semua')+'</div>'+albumRows(published().sort(byNewest).slice(0,4))+'</section></div>'
}
function albumPage(){
 return head('Kelola album','Pilih album untuk mengedit sampul, folder, atau statusnya.',addButton)+'<div class="box tableBox"><div class="pageTools"><label>'+svg('Search')+'<input autocomplete="off" id="admFind" aria-label="Cari album di admin" placeholder="Cari album atau kelas…" value="'+esc(query)+'"></label><select class="filterStatus" id="admStatus" aria-label="Filter status">'+listOptions(['Semua status','Terbit','Draf','Arsip'],status)+'</select><select id="admCat" aria-label="Filter kategori">'+listOptions(['Semua kategori',...allCats().slice(1)],group)+'</select><button id="flipOrder" class="ghost" aria-label="Balik urutan tanggal" title="Balik urutan tanggal">'+svg('ArrowDownUp')+'</button></div><div id="admList"></div></div>'
}
function refreshRows(){
 const ws=norm(query).split(' ');const filtered=state.albums.filter(a=>(status==='Semua'||a.status===status)&&(group==='Semua'||group===a.cat)&&ws.every(w=>norm([a.title,a.cat,...a.folders.flatMap(f=>[f.alt,f.sub,fullDate(f.d)])].join(' ')).includes(w))).sort(byNewest);
 if(sortAlbums==='old')filtered.reverse();
 $('admList').innerHTML=albumRows(filtered)+'<div class="tableCount">'+filtered.length+' dari '+state.albums.length+' album · '+(sortAlbums==='old'?'Terlama':'Terbaru')+' lebih dulu</div>'
}
function shortcutsPage(){
 return head('Pintasan','Kelola tautan cepat di atas galeri.')+'<div class="box">'+state.short.map(a=>'<div class="stackRow"><span class="tileicon" style="'+shortcutTheme(a).style+'">'+svg(shortcutTheme(a).icon)+'</span><div><b>'+esc(a.title)+'</b><small>'+esc(urlOK(a.url)?new URL(a.url).hostname:'Alamat perlu ditinjau')+'</small></div><button data-toggle="'+esc(a.id)+'" aria-label="Ubah visibilitas '+esc(a.title)+'" class="badgeAdmin '+(a.on?'Terbit':'')+'">'+(a.on?'Aktif':'Nonaktif')+'</button><button class="iconEdit" aria-label="Edit '+esc(a.title)+'" data-short="'+esc(a.id)+'">'+svg('Pencil')+'</button></div>').join('')+'</div><p class="hint">Ketuk status untuk menampilkan atau menyembunyikan pintasan di galeri.</p>'
}
function statistics(){
 const buckets={};for(const a of published())for(const f of validFolders(a).filter(f=>dateOK(f.d))){const m=f.d.slice(0,7);buckets[m]??={count:0,albums:new Set()};buckets[m].count++;buckets[m].albums.add(a.id)}
 const analytics=state.analytics;const knownNumber=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v.toLocaleString('id-ID'):'Tidak tersedia';
 const actual='<div class="box" style="margin-bottom:18px"><h2>Statistik kunjungan</h2><p>'+(!analytics?'Belum ada riwayat kunjungan dari data sumber. Angka arsip bukan jumlah kunjungan.':'Kunjungan: '+knownNumber(analytics.totalViews)+' · Klik: '+knownNumber(analytics.totalClicks)+' (data sumber, tanpa pencatatan pengujian).')+'</p></div>';
 return head('Statistik arsip','Dihitung dari album terbit dalam '+sourceLabel()+'.')+charts()+actual+'<div class="box"><h2>Dokumentasi per bulan</h2><p>Jumlah album yang memiliki folder pada bulan tersebut.</p>'+Object.keys(buckets).sort().reverse().map(k=>'<div class="stackRow"><span class="tileicon">'+svg('CalendarDays')+'</span><div><b>'+months[Number(k.slice(5))]+' '+k.slice(0,4)+'</b><small>'+buckets[k].albums.size+' album</small></div><strong>'+buckets[k].count+' folder</strong></div>').join('')+'</div>'
}
function historyPage(){
 return head('Riwayat','Perubahan di browser ini, dari yang terbaru.')+'<div class="box">'+(state.history.length?state.history.map(h=>'<div class="record">'+svg('CircleCheck')+'<div><b>'+esc(h.label)+'</b><small>'+esc(h.when)+'</small></div></div>').join(''):blank('Belum ada perubahan','Coba edit album, lalu simpan.'))+'</div>'
}
const field=(name,label,value,max=90,type='text',extra='')=>'<label class="formItem">'+label+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" maxlength="'+max+'" '+extra+'></label>';
function aggregateReport(value){
 const out={};for(const [k,v] of Object.entries(value||{})){
  if(typeof v==='number'||typeof v==='boolean')out[k]=v;
  else if(Array.isArray(v))out[k]=v.length;
  else if(v&&typeof v==='object'){const nested=aggregateReport(v);if(Object.keys(nested).length)out[k]=nested}
 }return out;
}
function settings(){
 const report=migrationReport||state.migrationReport||state.report;
 const summary=report?'<pre class="reportText">'+esc(JSON.stringify(aggregateReport(report),null,2))+'</pre>':'<p>Belum ada simulasi migrasi. Muat Firestore (baca saja) untuk melihat pemetaan.</p>';
 const review=Array.isArray(state.review)?state.review.length:0;
 return head('Pengaturan','Sesuaikan tampilan galeri lokal.')+'<div class="submenu settingsPane"><div class="box"><h2>Identitas galeri</h2><form class="fields" id="identity">'+field('school','Nama sekolah',state.school,100,'text','required')+field('heading','Judul galeri',state.heading,80,'text','required')+'<button class="blue">'+svg('Check')+' Simpan pengaturan</button></form></div><div class="box"><h2>Sumber data · '+esc(sourceLabel())+'</h2><div class="fields"><div class="explain">'+svg('Info')+'Firestore hanya dibaca. Tidak ada tulis, penghapusan, migrasi, perubahan izin Drive, atau pencatatan statistik ke Firestore. Salinan sandbox hanya terlihat di sesi admin. Login JavaScript hanya membatasi tampilan; izin tetap ditentukan Firestore.</div><button class="lite" id="readLegacy">'+svg('FolderOpen')+' '+(liveMode?(sandboxActive?'Kembali ke Firestore (baca saja)':'Muat ulang Firestore (baca saja)'):'Muat Firestore (baca saja)')+'</button>'+(liveMode&&readOnly?'<button class="lite" id="openLocalSandbox">Buka sandbox lokal tersimpan</button>':'')+(readOnly&&(liveMode?!!liveState:true)?'<button class="blue" id="saveLegacyLocal">Simpan sebagai salinan lokal</button>':'')+'<p id="sourceStatus" role="status"></p><button class="lite" id="backupState">Ekspor cadangan</button><button class="lite" id="restoreBackup">Pulihkan cadangan lokal</button><input type="file" id="backupFile" accept=".json,application/json" hidden><h2>Simulasi migrasi</h2>'+summary+'<p>'+review+' entri menunggu peninjauan; jejak asal tetap tercatat di cadangan.</p><button class="lite" id="logOutSettings">'+svg('LogOut')+' Keluar</button></div></div></div>';
}
function downloadBackup(){
 try{const text=store.makeBackup(state),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='LinkBoda-Cadangan-Lokal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Cadangan diunduh. Simpan dengan aman.')}catch(e){toast('Cadangan gagal dibuat.')}
}
function localCopy(next,label){
 const prior={state:structuredClone(state),committed:structuredClone(committed),readOnly,sandboxActive,localError,busy,migrationReport};
 state=structuredClone(next);committed=structuredClone(next);readOnly=false;if(liveMode){sandboxActive=true;busy=false;localError='';loadBookmarks()}
 if(saveDemo(label)){return true}
 ({state,committed,readOnly,sandboxActive,localError,busy,migrationReport}=prior);loadBookmarks();syncGallery();draw();return false;
}
function wireSettings(){
 $('identity').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target);const school=v.get('school').trim(),heading=v.get('heading').trim();if(!school||!heading)return toast('Isi nama sekolah dan judul galeri.');state.school=school;state.heading=heading;saveDemo('Mengubah identitas galeri')};
 $('logOutSettings').onclick=logout;$('backupState').onclick=downloadBackup;
 $('restoreBackup').onclick=()=>$('backupFile').click();
 $('backupFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const restored=store.restoreBackup(await file.text());if(!entered)return;askDemo('Pulihkan salinan lokal?','Salinan browser ini akan diganti dengan cadangan. Firestore dan Google Drive tidak berubah. Ekspor cadangan saat ini terlebih dahulu bila diperlukan.','Pulihkan',()=>localCopy(restored,'Memulihkan cadangan lokal'))}catch(err){toast('Cadangan tidak valid atau gagal dibaca.')}};
 if($('openLocalSandbox'))$('openLocalSandbox').onclick=()=>{try{
  if(!localStorage.getItem(store.LOCAL_KEY))return toast('Belum ada sandbox tersimpan. Simpan salinan data terlebih dahulu.');
  state=store.loadLocal(seed());committed=structuredClone(state);sandboxActive=true;readOnly=false;busy=false;localError='';migrationReport=state.report||state.migrationReport||null;loadBookmarks();syncGallery();draw();toast('Sandbox lokal dibuka. Galeri publik tidak berubah.');
 }catch{toast('Sandbox lokal gagal dimuat. Pulihkan cadangan bila tersedia.')}};
 $('readLegacy').onclick=async()=>{const b=$('readLegacy'),msg=$('sourceStatus');b.disabled=true;msg.textContent='Memuat Firestore…';
  if(liveMode){syncLiveState();loadBookmarks();await loadLive();return}
  try{const result=await store.readFirestore();if(!entered||screen!=='set')return;state=result.state;readOnly=true;committed=structuredClone(state);migrationReport=result.report;syncGallery();draw();toast('Data lama dimuat dalam mode baca saja.')}catch(err){if(entered&&$('sourceStatus'))$('sourceStatus').textContent='Gagal memuat Firestore: '+'Periksa perizinan atau jaringan.'+' · coba lagi.'}finally{if(entered&&$('readLegacy'))$('readLegacy').disabled=false}};
 if(liveMode&&livePending){$('readLegacy').disabled=true;if($('saveLegacyLocal'))$('saveLegacyLocal').disabled=true}
 if($('saveLegacyLocal'))$('saveLegacyLocal').onclick=()=>askDemo('Simpan salinan lokal?','Data Firestore akan disalin ke browser ini untuk pengujian. Ini dapat mengganti sandbox lokal yang sudah ada, tetapi tidak mengubah produksi. Jangan bagikan cadangan berisi data lama.','Simpan',()=>{const next=structuredClone(state);next.migrationReport=migrationReport;localCopy(next,'Membuat salinan lokal dari pemetaan baca saja')});
}

function draw(){
 if(!entered)return;document.querySelector('.modeChip').textContent=sourceLabel();$('modeText').textContent=readOnly?'Data asli dibaca saja. Untuk mengedit, simpan salinan lokal di Pengaturan.':'Perubahan hanya tersimpan di browser ini.';
 const notice=$('adminSourceNotice');notice.hidden=!liveMode;
 notice.textContent=sandboxActive?'SANDBOX LOKAL · perubahan tidak dipublikasikan. Keluar untuk kembali ke galeri Firestore.':busy?'Memuat data Firestore…':localError||'Firestore · baca saja. Buka Pengaturan untuk membuat atau membuka sandbox lokal.';
 notice.classList.toggle('sandboxNotice',sandboxActive);

 $('crumbName').textContent=names[screen];$('albumBadge').textContent=state.albums.length;
 $all('nav [data-page]').forEach(el=>{el.classList.toggle('active',el.dataset.page===screen);if(el.dataset.page===screen)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 mount.innerHTML=({ringkas:overview,album:albumPage,stat:statistics,pintasan:shortcutsPage,log:historyPage,set:settings})[screen]();
 if(screen==='album'){
  refreshRows();$('admFind').oninput=e=>{query=e.target.value;refreshRows()};$('admStatus').onchange=e=>{status=e.target.selectedIndex?e.target.value:'Semua';refreshRows()};$('admCat').onchange=e=>{group=e.target.selectedIndex?e.target.value:'Semua';refreshRows()};$('flipOrder').onclick=()=>{sortAlbums=sortAlbums==='new'?'old':'new';refreshRows()}
 }
 if(screen==='set')wireSettings();

}
let working;
function openEditor(title,markup,foot,save){
 $('edTitle').textContent=title;$('edBody').innerHTML=markup+'<p class="inlineError" role="alert" id="validation"></p>';
 $('edFoot').innerHTML=foot+'<button type="button" class="lite" id="cancelEditor">Batal</button><button class="blue" id="saveEditor" type="submit">'+svg('Check')+' Simpan</button>';
 $('cancelEditor').onclick=$('edClose').onclick=()=>editor.close();
 $('edForm').onsubmit=e=>{e.preventDefault();if(entered)save(new FormData(e.target))};
 editor.showModal();$('edBody').scrollTop=0
}
function problem(txt,el){
 $('validation').textContent=txt;if(el){el.setCustomValidity(txt);el.reportValidity();el.addEventListener('input',()=>el.setCustomValidity(''),{once:true})}else $('validation').scrollIntoView({block:'nearest'})
}
function editShortcut(id){
 if(!entered||readOnly)return toast('Gunakan salinan lokal untuk mengedit.');const a=state.short.find(s=>s.id===id);if(!a)return;
 openEditor('Edit pintasan','<div class="fields">'+field('title','Nama pintasan',a.title,22,'text','required')+field('url','Alamat HTTPS',a.url,1500,'url','required')+'<label class="formItem">Tampilkan di galeri<select name="on">'+listOptions(['Aktif','Nonaktif'],a.on?'Aktif':'Nonaktif')+'</select></label></div>','',v=>{
  const title=v.get('title').trim(),url=v.get('url').trim();if(!title||!urlOK(url))return problem('Lengkapi nama dan tautan HTTPS yang valid.');
  const current=state.short.find(x=>x.id===id);if(!current)return problem('Pintasan tidak ditemukan.');Object.assign(current,{title,url,on:v.get('on')==='Aktif'});if(saveDemo('Memperbarui pintasan '+title))editor.close()
 })
}
const today=()=>{let d=new Date();return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')};
function folderEditor(f){
 const x=document.createElement('div');x.className='folderItem';x.dataset.alt=f.alt||'';x._folder=structuredClone(f);
 x.innerHTML='<div class="pair"><b>Folder</b><button type="button" class="iconEdit danger" aria-label="Hapus folder dari album">'+svg('Trash2')+'</button></div><div class="formLine">'+field('sub','Nama folder',f.sub,68,'text','placeholder="Misalnya Hari 1"')+field('d','Tanggal kegiatan',f.d,10,'date','min="1900-01-01" max="2199-12-31"')+'</div>'+field('url','Tautan Google Drive',f.link,2000,'url','placeholder="https://drive.google.com/drive/folders/…"');
 x.querySelector('button').onclick=()=>{x.remove();numberFolders()};$('editFolders').append(x);numberFolders();return x
}
function numberFolders(){
 const rows=$all('#editFolders .folderItem');rows.forEach((x,i)=>{x.querySelector('b').textContent='Folder '+(i+1);x.querySelector('button').hidden=false})
}
function editAlbum(id){
 if(!entered||readOnly)return toast('Gunakan salinan lokal untuk mengedit.');const prior=state.albums.find(a=>a.id===id);
 working=prior?structuredClone(prior):{id:uid(),title:'',cat:'Sekolah',status:'Draf',icon:'Camera',idx:10,folders:[]};
 const a=working;
 const markup='<div class="fields"><div class="explain">'+svg('Info')+'Simpan sebagai draf atau pilih Terbit untuk menampilkannya di galeri. Tautan boleh kosong untuk draf.</div>'+field('title','Nama album',a.title,80,'text','required placeholder="Misalnya Festival Sekolah"')+'<div class="formLine"><label class="formItem">Kategori<select name="cat">'+listOptions(allCats().slice(1),a.cat)+'</select></label><label class="formItem">Status<select name="status" id="editStatus">'+listOptions(['Draf','Terbit','Arsip'],a.status)+'</select></label></div><div class="thumbRow"><div class="thumbnail" id="coverSample">'+design(a)+'</div><div class="formItem">Sampul album<div class="colorRow">'+themes.map((t,i)=>'<button type="button" class="swatch" aria-pressed="'+(a.idx===i)+'" style="--swatch:'+t[0]+'" aria-label="Desain sampul '+(i+1)+'" data-cover="'+i+'"></button>').join('')+'</div></div></div></div><div id="editFolders"></div><button type="button" id="moreFolder" class="smallAction">'+svg('Plus')+' Tambah folder</button>';
 openEditor(prior?'Edit album':'Tambah album',markup,prior?'<button type="button" class="danger" id="removeDemoAlbum">'+svg('Trash2')+' Hapus</button>':'',v=>{
  const title=v.get('title').trim(),st=v.get('status');if(!title)return problem('Isi nama album.');
  if(!prior&&state.albums.some(x=>norm(x.title)===norm(title)))return problem('Nama sudah digunakan. Tambahkan folder pada album terkait atau ubah namanya.');
  const folders=[];for(const row of $all('#editFolders .folderItem')){
   const val=k=>row.querySelector('[name="'+k+'"]').value.trim();
   const link=val('url');if(st==='Terbit'&&!link){if(!val('sub')&&!val('d'))continue;return problem('Isi tautan folder yang belum lengkap, hapus folder tersebut, atau simpan sebagai draf.')}if(val('d')&&!dateOK(val('d')))return problem('Tanggal kegiatan tidak valid.');
   if(link&&!urlOK(link,true))return problem('Gunakan alamat folder Google Drive dengan awalan https://drive.google.com/drive/folders/.');
   if(link&&folders.some(x=>x.link&&new URL(x.link).pathname.replace(/\/u\/\d+\//,'/').replace(/\/$/,'')===new URL(link).pathname.replace(/\/u\/\d+\//,'/').replace(/\/$/,'')))return problem('Folder ini sudah ada dalam album.');
   folders.push({...row._folder,id:row._folder.id||uid(),d:val('d'),sub:val('sub'),link,alt:row.dataset.alt})
  }
  if(st==='Terbit'&&!folders.some(f=>urlOK(f.link,true)))return problem('Album terbit memerlukan setidaknya satu tautan folder Drive yang valid.');
  if(folders.length>1)folders.forEach((f,i)=>{if(!f.sub)f.sub='Folder '+(i+1)});
  Object.assign(a,{title,cat:v.get('cat'),status:st,folders});
  const existing=state.albums.find(x=>x.id===a.id);if(existing)Object.assign(existing,a);else state.albums.unshift(a);
  const prevView={screen,status,group,query,sortAlbums};
  if(screen!=='album'||(status!=='Semua'&&status!==st)||group!=='Semua'||query||!prior){screen='album';status=st;group='Semua';query='';sortAlbums='new';scrollTo(0,0)}
  if(saveDemo((prior?'Mengubah':'Menambahkan')+' album “'+title+'” · '+st))editor.close();else({screen,status,group,query,sortAlbums}=prevView);
 });
 a.folders.forEach(folderEditor);
 $('moreFolder').onclick=()=>{const x=folderEditor({id:uid(),d:$all('#editFolders [name="d"]').at(-1)?.value||today(),sub:'',link:''});x.querySelector('input').focus()};
 $all('[data-cover]').forEach(el=>el.onclick=()=>{a.idx=Number(el.dataset.cover);$('coverSample').innerHTML=design(a);$all('[data-cover]').forEach(y=>y.setAttribute('aria-pressed',y===el))});
 if(prior)$('removeDemoAlbum').onclick=()=>askDemo('Hapus referensi album?','Album “'+prior.title+'” dihapus dari salinan lokal saja. Untuk menyembunyikan secara reversibel, pilih status Arsip. Folder asli di Drive tetap ada.','Hapus',()=>{
  state.albums=state.albums.filter(s=>s.id!==id);if(saveDemo('Menghapus referensi album “'+prior.title+'” dari salinan lokal')){saved.delete(id);try{localStorage.setItem(bookmarkKey(),JSON.stringify([...saved]))}catch{}editor.close()}
 })
}
$('studio').addEventListener('click',e=>{
 if(!entered)return;const b=e.target.closest('button');if(!b)return;const {page,status,category,add,edit,short,toggle}=b.dataset;
 if(page)return visit(page,status,category);
 if(add||edit)return editAlbum(edit);
 if(short)return editShortcut(short);
 if(toggle){if(readOnly)return toast('Gunakan salinan lokal untuk mengedit.');const a=state.short.find(x=>x.id===toggle);if(!a)return;a.on=!a.on;saveDemo((a.on?'Menampilkan':'Menyembunyikan')+' pintasan '+a.title)}
});
syncGallery();preview();if(liveMode)loadLive();

