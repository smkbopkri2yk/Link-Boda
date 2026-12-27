from playwright.sync_api import sync_playwright
from pathlib import Path
import re,json,urllib.parse
root=Path(__file__).resolve().parents[1]
canonical='https://smkbopkri2yk.github.io/Link-Boda/'
m=re.search(r'function checkAdmin\(user,pass\)\{return \(user === (\x27[^\x27]*\x27) && pass === (\x27[^\x27]*\x27)\)\}',(root/'app.js').read_text());assert m
u,pw=m.group(1)[1:-1],m.group(2)[1:-1]
def doc(name,data):
 def val(v):
  if type(v) is bool:return {'booleanValue':v}
  if type(v) is int:return {'integerValue':str(v)}
  if isinstance(v,dict):return {'mapValue':{'fields':{k:val(t) for k,t in v.items()}}}
  return {'stringValue':v}
 return {'name':'projects/synthetic/databases/(default)/documents/'+name,'fields':{k:val(v) for k,v in data.items()}}
state={'fail':False,'delay':False}
request_log=[]
links=[
 doc('links/ordered-only',{'name':'20261202 Live Synthetic Album','url':'https://drive.google.com/drive/folders/qa-live-ordered','category':'Sekolah','order':1}),
 doc('links/unordered-only',{'name':'20261203 Hidden Unordered Draft','url':'https://drive.google.com/drive/folders/qa-live-unordered','category':'Sekolah'}),
 doc('links/shortcut',{'name':'WhatsApp','url':'https://wa.me/qa-test','category':'Lainnya','order':2})]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':390,'height':844})
 errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 def site(route):
  path=urllib.parse.urlparse(route.request.url).path
  name=path.removeprefix('/Link-Boda/') or 'index.html'
  if name not in ['index.html','app.js','storage.js','qrcode.min.js']:return route.abort()
  route.fulfill(path=str(root/name))
 def firestore(route):
  request_log.append(route.request.method)
  path=urllib.parse.urlparse(route.request.url).path
  # no actual external calls, all synthetic REST fixtures
  headers={'access-control-allow-origin':'*','cache-control':'no-store'}
  if path.endswith('/links') and state['fail']:
   return route.fulfill(status=403,json={'error':{'status':'PERMISSION_DENIED'}},headers=headers)
  if path.endswith('/links'):data={'documents':links}
  elif path.endswith('/profile/main'):data=doc('profile/main',{'name':'LIVE QA ONLY'})
  elif path.endswith('/settings/socialMedia'):data=doc('settings/socialMedia',{})
  elif path.endswith('/analytics/main'):data=doc('analytics/main',{'totalViews':42,'totalClicks':7,'linkClicks':{'ordered-only':3}})
  else:return route.fulfill(status=404,json={'error':'not found'},headers=headers)
  route.fulfill(json=data,headers=headers)
 page.route(canonical+'**',site)
 page.route('http://127.0.0.1:8765/Link-Boda/**',site)
 page.route('https://firestore.googleapis.com/**',firestore)
 page.add_init_script("""Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharedAddress=data.url}});Object.defineProperty(window,'QRCode',{configurable:true,set(Q){const wrapped=function(el,opt){window.qrAddress=opt.text;return new Q(el,opt)};Object.assign(wrapped,Q);Object.defineProperty(window,'QRCode',{configurable:true,value:wrapped})}})""")
 def public():page.locator('#toPublic').click();page.wait_for_selector('#publicpage:visible')
 def login():page.locator('#backAdmin').click();page.locator('#adminUser').fill(u);page.locator('#adminPass').fill(pw);page.locator('#enterDemo').click();page.wait_for_selector('#studio:visible')
 def settings():page.locator('.navMobile [data-page=set]').click();page.wait_for_selector('#readLegacy')
 def waitLive():page.wait_for_function("()=>document.querySelectorAll('.card').length===1&&document.querySelector('.card .title').textContent.includes('Live Synthetic')")
 # Seed cached edited preview via same actual origin; production must ignore.
 page.goto(canonical+'?preview=1');page.wait_for_selector('.card');assert page.locator('.card').count()==13
 assert not request_log
 login();page.locator('.navMobile [data-add]').click();page.locator('#edForm [name=title]').fill('Sandbox Cached Draft');page.locator('#saveEditor').click();page.wait_for_selector('#editor',state='hidden')
 public()
 state['fail']=True
 page.goto(canonical)
 page.wait_for_function("()=>document.getElementById('loadText').textContent.includes('Gagal memuat galeri')")
 assert page.locator('.card').count()==0
 assert not page.locator('#studio').is_visible()
 print('PASS startup permission failure: no demo/cache/local data fallback')
 state['fail']=False;page.locator('#retryLoad').click();waitLive()
 assert 'Hidden Unordered Draft' not in page.locator('#items').inner_text()
 assert page.locator('#publicpage .flag').text_content()=='LIVE QA ONLY'
 page.locator('#shareGallery').click();assert page.evaluate('window.sharedAddress')==canonical
 page.locator('#qrGallery').click();assert page.evaluate('window.qrAddress')==canonical
 page.locator('#closeQR').click()
 print('PASS actual GitHub Pages address read-only auto-load; unordered draft hidden; canonical share + QR')
 # login does not open cached local data; editing disabled
 login();assert page.locator('.metric strong').all_inner_texts()==['1','1','1','1']
 page.locator('.navMobile [data-add]').click();assert not page.locator('#editor').is_visible()
 settings();assert page.locator('#saveLegacyLocal').is_visible()
 page.locator('#saveLegacyLocal').click();page.locator('#askOK').click()
 page.wait_for_selector('#saveLegacyLocal',state='hidden')
 assert 'SANDBOX LOKAL' in page.locator('#adminSourceNotice').inner_text()
 page.locator('.navMobile [data-add]').click();page.locator('#edForm [name=title]').fill('Session sandbox visible only')
 page.locator('#editStatus').select_option('Terbit');page.locator('#moreFolder').click();page.locator('#editFolders [name=url]').fill('https://drive.google.com/drive/folders/qa-sandbox-new')
 page.locator('#saveEditor').click();page.wait_for_selector('#editor',state='hidden')
 public();assert page.locator('.card').count()==2 and page.locator('#publicSourceNotice').is_visible()
 page.locator('#backAdmin').click();settings();page.locator('#logOutSettings').click();waitLive()
 assert not page.locator('#publicSourceNotice').is_visible()
 assert 'Session sandbox visible only' not in page.locator('#items').inner_text()
 print('PASS live admin read-only, explicit sandbox editable while signed in, logout restores live only')
 # Reenter, open saved sandbox explicitly, return to live failure; memory-only last-success remains.
 login();settings();page.locator('#openLocalSandbox').click();assert 'SANDBOX LOKAL' in page.locator('#adminSourceNotice').inner_text()
 public();assert page.locator('.card').count()==2
 page.locator('#backAdmin').click();settings()
 state['fail']=True;page.locator('#readLegacy').click()
 page.wait_for_function("()=>document.getElementById('adminSourceNotice').textContent.includes('data terakhir')")
 public();waitLive();assert 'data terakhir' in page.locator('#loadText').inner_text()
 page.reload();page.wait_for_function("()=>document.getElementById('loadText').textContent.includes('Gagal memuat galeri')")
 assert page.locator('.card').count()==0 and not page.locator('#studio').is_visible()
 print('PASS retry/last success only in memory; refresh failure does not expose cached local sandbox')
 state['fail']=False
 page.goto('http://127.0.0.1:8765/Link-Boda/?live=1');waitLive()
 assert not page.locator('#studio').is_visible()
 print('PASS localhost explicit live route')
 assert request_log and all(x=='GET' for x in request_log),request_log
 assert not errs,errs
 print('PASS',len(request_log),'intercepted Firestore GET only, zero writes or errors')
 browser.close()
