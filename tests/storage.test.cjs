'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const storage=require('../storage.js');
const folder=(id,d='2026-07-15')=>({id,d,sub:'Hari latihan',alt:'contoh',link:'https://drive.google.com/drive/folders/SYNTHETIC_TEST_'+id});
const state=()=>({albums:[{id:'album-a',title:'Album contoh',cat:'Sekolah',status:'Terbit',icon:'Backpack',idx:0,folders:[folder('folder-a')]}],short:[{id:'short-a',title:'Pintasan',icon:'Link2',style:'--base:#112233;--soft:#eeeeee',url:'https://example.invalid/path',on:true}],history:[],school:'Sekolah contoh',heading:'Album kegiatan',analytics:null});
function memory(){const m=new Map();return{m,writes:0,getItem(k){return m.has(k)?m.get(k):null},setItem(k,v){this.writes++;m.set(k,v)}}}
const old=(id,name,url,order,category='')=>({id,name,url,order,category,extra:{unrecognized:'keep-'+id}});
const drive=id=>'https://drive.google.com/drive/folders/SYNTHETIC_TEST_'+id;
test('fresh local preview reads seed without writing; subsequent save roundtrips',()=>{
 const mem=memory(),value=storage.loadLocal(state(),mem);assert.equal(mem.writes,0);
 value.albums[0].title='New local title';storage.saveLocal(value,mem);assert.equal(mem.writes,1);
 assert.deepEqual(storage.loadLocal(state(),mem),value);
});
test('write failure propagated, no fake commit; corrupted local is not overwritten',()=>{
 const mem=memory();mem.setItem(storage.LOCAL_KEY,'bad-json');
 assert.throws(()=>storage.loadLocal(state(),mem),/tidak valid/);
 assert.equal(mem.m.get(storage.LOCAL_KEY),'bad-json');assert.equal(mem.writes,1);
 assert.throws(()=>storage.saveLocal(state(),{setItem(){throw new Error('quota')}}),/quota/);
});
test('draft may have no folder; published must have valid folder and valid dates',()=>{
 const v=state();v.albums[0].folders=[];assert.throws(()=>storage.validateSnapshot(v),/terbit/);
 v.albums[0].status='Draf';assert.equal(storage.validateSnapshot(v).albums[0].folders.length,0);
 v.albums[0].folders=[{d:'',sub:'',alt:'',link:''}];assert.ok(storage.validateSnapshot(v).albums[0].folders[0].id);
 v.albums[0].folders=[folder('a','2026-02-30')];assert.throws(()=>storage.validateSnapshot(v),/Tanggal/);
});
test('reject invalid drive links and duplicate folder key regardless of query/path variant',()=>{
 const v=state();v.albums[0].folders[0].link='javascript:alert(1)';assert.throws(()=>storage.validateSnapshot(v),/URL/);
 const a=state();a.albums[0].folders.push({...folder('folder-b'),link:a.albums[0].folders[0].link+'?usp=sharing'});
 assert.throws(()=>storage.validateSnapshot(a),/ganda/);
 assert(!storage.safeUrl('https://drive.google.com.evil.invalid/drive/folders/AA',true));
 assert(!storage.safeUrl('https://evil.invalid@drive.google.com/drive/folders/AA',true));
 assert(storage.safeUrl('https://drive.google.com/drive/u/1/folders/AA?usp=sharing',true));
});
test('malicious presentation values rejected or sanitized; data strings remain text',()=>{
 const v=state();v.albums[0].id='" onclick="alert(1)';assert.throws(()=>storage.validateSnapshot(v),/ID/);
 const a=state();a.albums[0].title='<img onerror=alert(1)>';a.albums[0].icon='x" onclick="alert(1)';
 a.short[0].style='background:url(https://example.invalid)';
 const x=storage.validateSnapshot(a);assert.equal(x.albums[0].title,a.albums[0].title);assert.equal(x.albums[0].icon,'Camera');assert.match(x.short[0].style,/^--base:#/);
});
test('parse valid strict dates; do not infer invalid or missing dates',()=>{
 assert.deepEqual(storage.parseTitle('20260715 - MPLS DAY-1'),{title:'MPLS DAY-1',d:'2026-07-15',review:''});
 assert.equal(storage.parseTitle('20260230 - Album').d,'');assert.equal(storage.parseTitle('Album 2026').d,'');
 assert.equal(storage.parseTitle('20240229 - Album').d,'2024-02-29');
});
test('migration gives every unique old ID one location; preserves raw identity, unknown fields, links, order and analytics',()=>{
 const links=[
  old('one','20260710 - MPLS 2026',drive('one'),2),
  old('two','20260711 - Pra-MPLS2026',drive('two'),1),
  old('three','20260715 - MPLS DAY-1',drive('three'),3),
  old('four','20260719 - OSIS MPLS',drive('four'),4),
  old('five','Album tanpa tanggal',drive('five'),5),
  old('six','WhatsApp',' https://wa.me/example ',6),
  old('seven','Lain','https://example.invalid/resource',7),
  old('eight','Invalid','javascript:alert(1)',8),
  old('nine','20260715 - Nyaris Sama',drive('nine'),9),
  old('ten','20260716 - Nyaris Sama',drive('ten'),10),
 ];
 const input={links,profile:{name:'Sekolah contoh',bio:'bio contoh',imageUrl:'https://example.invalid/picture',extra:'profil'},social:{youtube:'https://example.invalid/channel',other:'keep'},analytics:{totalViews:57,totalClicks:5,linkClicks:{one:4,two:1},custom:'retain'}};
 const r=storage.mapLegacy(input);
 assert.equal(r.report.inputCount,10);assert.equal(r.report.mappedCount,10);assert.equal(r.report.folderCount,7);assert.equal(r.report.shortcutCount,1);assert.equal(r.report.reviewCount,2);assert.equal(r.report.missingDateCount,1);assert(r.report.allIdsAccounted);
 assert.equal(new Set(r.provenance.map(x=>x.legacyId)).size,10);assert.deepEqual(r.state.legacy.links,links);assert.deepEqual(r.state.legacy.profile,input.profile);assert.deepEqual(r.state.legacy.social,input.social);assert.deepEqual(r.state.analytics,input.analytics);
 assert.equal(r.state.short[0].url,'https://wa.me/example');assert.equal(r.state.short[0].legacyUrl,' https://wa.me/example ');
 const m=r.state.albums.find(a=>a.title==='MPLS 2026');assert.equal(m.folders.length,3);assert.deepEqual(m.folders.map(f=>f.legacyId),['two','one','three']);
 assert.equal(r.state.albums.filter(a=>a.title==='Nyaris Sama').length,2);
 assert(r.state.albums.some(a=>a.title==='OSIS MPLS'));
});
test('exact day + title may group; repeated Drive URLs and duplicate input IDs are recorded',()=>{
 const links=[old('a','20261218 - Nama kegiatan',drive('one'),1),old('b','20261218 - Nama kegiatan',drive('two'),2),old('c','20261218 - Nama kegiatan',drive('one')+'?usp=q',3),old('a','Other',drive('other'),4)];
 const r=storage.mapLegacy({links});assert(r.report.allIdsAccounted);
 assert.equal(r.report.distinctInputCount,3);assert.equal(r.report.folderCount,3);assert.equal(r.report.duplicateInputIds.length,1);assert.equal(r.report.duplicateUrls.length,1);
 assert.equal(r.state.albums.length,2);assert.equal(new Set(r.provenance.map(x=>x.legacyId)).size,3);
});
test('backup restore validates and does not write until explicit local save',()=>{
 const mem=memory(),orig=state(),raw=storage.makeBackup(orig);
 const restored=storage.restoreBackup(raw);
 assert.deepEqual(restored,orig);assert.equal(mem.writes,0);
 restored.albums[0].status='Arsip';storage.saveLocal(restored,mem);
 assert.equal(storage.loadLocal(orig,mem).albums[0].status,'Arsip');
 assert.throws(()=>storage.restoreBackup(JSON.stringify({schema:'WRONG',version:2,state:orig})),/Versi/);
});
test('Firestore mock adapter reads every link with source server, reports optional missing/denied stats and never writes',async()=>{
 const calls=[];
 const docs=[{id:'x1',data:()=>({name:'20260715 - Event',url:drive('x'),order:1})},{id:'x2',data:()=>({name:'No order',url:drive('y')})}];
 const db={collection(n){calls.push('collection:'+n);return{get(opt){assert.equal(n,'links');assert.deepEqual(opt,{source:'server'});return Promise.resolve({docs})},doc(id){return{async get(opt){assert.deepEqual(opt,{source:'server'});if(n==='analytics')throw Object.assign(new Error('denied'),{code:'permission-denied'});return{exists:true,data:()=>n==='profile'?{name:'Sekolah contoh',bio:'keep'}:{youtube:'https://example.invalid/y'}}}}}}},batch(){throw Error('Must never call batch')}};
 const adapter=storage.createFirestoreAdapter({db,allowWrites:true}),result=await adapter.read();
 assert.equal(result.report.inputCount,2);assert.equal(result.report.sourceReadErrors.length,1);assert.equal(result.state.analytics,null);
 assert(result.report.allIdsAccounted);assert.equal(result.state.legacy.profile.bio,'keep');
 assert.equal(storage.buildWritePlan(result.state).productionWriteEnabled,false);
 await assert.rejects(()=>adapter.save(result.state),/dinonaktifkan/);
 assert.equal(calls.filter(x=>x==='collection:links').length,1);
});
test('unreadable links are a real failure (no demo fallback disguised as production)',async()=>{
 const db={collection(){return{get:async()=>{throw Object.assign(new Error('denied'),{code:'permission-denied'})}}}};
 await assert.rejects(()=>storage.createFirestoreAdapter({db}).read(),/Gagal membaca tautan/);
});
test('REST direct fallback uses GET only, paginates, decodes values and preserves missing-order draft',async()=>{
 const reqs=[];
 const doc=(id,extra={})=>({name:'projects/example/databases/(default)/documents/links/'+id,fields:{name:{stringValue:'20260715 - Album contoh'},url:{stringValue:drive(id)},...extra}});
 const fake=async(address,options)=>{
  const u=new URL(address);reqs.push({path:u.pathname,method:options.method,token:u.searchParams.get('pageToken')});
  assert.equal(options.method,'GET');assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');assert.equal(options.referrerPolicy,'no-referrer');
  assert(!('body' in options));assert(u.searchParams.get('key'));
  const res=(status,data)=>({status,ok:status===200,json:async()=>data});
  if(u.pathname.endsWith('/links')){
   if(!u.searchParams.get('pageToken'))return res(200,{documents:[doc('id-one',{order:{integerValue:'1'},unknown:{mapValue:{fields:{date:{timestampValue:'2026-07-15T01:00:00.000123456Z'},array:{arrayValue:{values:[{booleanValue:true},{nullValue:null},{doubleValue:2.3}]}}}}}})],nextPageToken:'next'});
   assert.equal(u.searchParams.get('pageToken'),'next');return res(200,{documents:[doc('id-two',{customLarge:{integerValue:'9223372036854775807'}})]});
  }
  if(u.pathname.endsWith('/profile/main'))return res(200,{fields:{name:{stringValue:'Sekolah contoh'},bio:{stringValue:'keep'}}});
  if(u.pathname.endsWith('/settings/socialMedia'))return res(404,{});
  if(u.pathname.endsWith('/analytics/main'))return res(200,{fields:{totalViews:{integerValue:'100'},totalClicks:{integerValue:'5'},linkClicks:{mapValue:{fields:{'id-one':{integerValue:'5'}}}}}});
  throw new Error('unexpected path');
 };
 const r=await storage.readRest(fake);
 assert.equal(reqs.filter(x=>x.path.endsWith('/links')).length,2);assert.equal(reqs.length,5);
 assert.equal(r.report.inputCount,2);assert.equal(r.report.missingOrderCount,1);assert.equal(r.report.publishedFolderCount,1);
 assert.equal(r.state.albums.find(x=>x.status==='Draf').folders[0].legacyId,'id-two');
 assert(r.report.allIdsAccounted);assert.equal(r.report.sourceDocumentStatus['settings/socialMedia'],'tidak_ada');
 assert.equal(r.state.analytics.totalViews,100);assert.equal(r.state.analytics.linkClicks['id-one'],5);
 assert.deepEqual(r.state.legacy.links[0].unknown,{date:{timestampValue:'2026-07-15T01:00:00.000123456Z'},array:[true,null,2.3]});
 assert.deepEqual(r.state.legacy.links[1].customLarge,{integerValue:'9223372036854775807'});
});
test('REST denial/invalid pagination rejects and never substitutes demo data',async()=>{
 const deny=async()=>({status:403,ok:false});
 await assert.rejects(()=>storage.readRest(deny),e=>e.code==='permission-denied');
 const bad=async()=>({status:200,ok:true,json:async()=>({documents:[],nextPageToken:'repeat'})});
 await assert.rejects(()=>storage.readRest(bad),/Pagination/);
});
