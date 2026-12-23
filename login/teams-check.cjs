// The demo lives entirely in an isolated browser. Never send sample submissions to a service.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const file=path.resolve(__dirname,'..','우슬초 통합 플랫폼.html')
const url=require('node:url').pathToFileURL(file).href
const out=process.argv[2]||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-team-check-'))
const title='우리 가운데 거하신 예수님'
const letter='성막 활동 안내 · 2팀 연습'
async function check(browser,width){
 const mobile=width<800,errors=[]
 const context=await browser.newContext({offline:true,viewport:{width,height:mobile?865:1000},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
 const page=await context.newPage()
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const wait=r=>page.waitForSelector('main[data-route="'+r+'"]')
 const click=s=>page.locator(s+':visible').first()[mobile?'tap':'click']()
 const act=n=>click('[data-act="'+n+'"]')
 const go=async r=>{await page.evaluate(x=>location.hash=x,r);await wait(r)}
 const has=async(s,t)=>assert((await page.locator(s).first().innerText()).includes(t),s+' should show '+t)
 const login=async(id,r)=>{await wait('login');await click('[data-demo="'+id+'"]');await click('#login-submit');await wait(r)}
 const logout=async()=>{await act('auth:logout');await act('auth:confirm');await wait('login')}
 const team=async(n,r)=>{await act('auth:team:'+n);await page.waitForSelector('[data-act="auth:team:'+n+'"][aria-pressed=true]');await wait(r)}
 const snap=async id=>{
  await page.evaluate(()=>document.fonts.ready)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),id+' overflow '+width)
  await page.screenshot({path:path.join(out,id+'-'+width+'.png'),animations:'disabled'})
 }
 try{
  await page.goto(url);await wait('login');await team(2,'login');await snap('login')
  await login('teacher','T01');await has('.hero',title);await snap('home')
  await go('T01-1');await has('main','전체 및 2팀 공지')
  await go('T02');await act('event:T03');await wait('T03');await has('.lesson-banner','요한복음 1장 14절');await snap('lesson')
  await go('T03-1');await has('main','모세와 율법, 성막');await has('main',title)
  await go('T03-2');await has('main','열두 지파');await go('T03-4');await has('main','성막 그림 카드')
  await go('T03-5');await has('.page-title','2팀 성경수업');await page.selectOption('#tool-word','말씀');await act('prep:preview');await wait('S01')
  await has('main',title);await snap('student');await act('sd:exit');await wait('T03-5')
  await go('T04');await has('main','2팀');await go('T05');await act('rb:open:A');await wait('T05-1');await act('rb:example')
  assert((await page.inputValue('[data-rb=scene]')).includes('성막'));await act('rb:sheet');await has('main','반영 대기')
  await go('T06-1')
  for(const [label,n,resource] of [['1팀',1,'길 잃은 양'],['2팀',2,title]]){
   await page.selectOption('#f-team',{label})
   await act('auth:team:'+n+':archive')
   await page.waitForURL(u=>u.searchParams.get('team')===(n===2?'2':null))
   await wait('T06-1');await has('#searchResults',resource)
  }
  await page.fill('#archiveQuery','성막');await has('#searchResults','성막 그림 카드')
  await go('T07-1');await page.fill('[data-pp-bind="notice.title"]',letter)
  await page.selectOption('[data-pp-bind="notice.scope"]',{label:'2팀 가상 가정 전체'})
  await act('p:publish');await act('p:publish-confirm')
  await go('T08');await act('board:new');await page.fill('#cb-title','함께 볼 소식');await page.fill('#cb-text','두 팀이 함께 봅니다.');await act('board:save')
  await page.waitForSelector('.cb-detail')
  await go('T01');await team(1,'T01');await has('.hero','길 잃은 양')
  await go('T08');await page.getByText('함께 볼 소식',{exact:true}).click();await page.waitForSelector('.cb-detail')
  assert.equal(await page.locator('.cb-entry .cb-actions').count(),0)
  await go('T07-1');assert.notEqual(await page.inputValue('[data-pp-bind="notice.title"]'),letter)
  await go('T05-1');assert(!((await page.locator('main').innerText()).includes('가상 응답 시트에 담았습니다')))
  await logout();await login('parent-a','P01');assert(!(await page.locator('main').innerText()).includes(letter))
  await logout();await team(2,'login');await login('parent-a','P01');await has('.hero',letter)
  await click('.hero a');await wait('P01-letter');await has('article','성막')
  await go('P02');await has('#fm-day',title);await go('P05');await has('main','성막');await snap('parent')
  await logout();await login('student-a','S01');await has('main',title)
  await go('S05');await act('sm:open:video');await has('#smCaption','열두 지파')
  await act('sm:play');await page.waitForFunction(()=>document.querySelector('#smAudio').currentTime>0)
  await act('sm:play')
  for(const [t,phrase] of [[10,'성막이 있었어요'],[18,'예수님이 우리 가운데']]){
   await page.locator('#smSeek').evaluate((el,time)=>{el.value=time;el.dispatchEvent(new Event('input'))},t)
   await has('#smCaption',phrase)
  }
  await snap('story');await act('sm:stop');await has('#smCaption','열두 지파')
  await go('S03');await act('sd:pick:tabernacle');await has('#sd-result','성막');await snap('choice')
  await go('S02');await act('sd:start:color');await wait('S04');await act('art:ink:1');await click('[data-sa-region="sun"]');await click('.sa-regions summary');await act('art:region:roof');assert.equal(await page.getAttribute('[data-sa-region="roof"]','fill'),'#eed581');await click('.sa-regions summary');await snap('art')
  await act('art:save');await act('art:gallery');await wait('S06');await page.reload();await wait('S06');await page.waitForSelector('.sa-work .sa-lamb')
  await go('S02');await act('sd:start:trace');await wait('S04');await has('main','말씀')
  await act('art:fillword');await act('art:save');await act('art:gallery');await wait('S06');await page.reload();await wait('S06')
  assert.equal(await page.locator('.sa-work').count(),2)
  await logout();await login('admin','A01');await go('A02');await snap('admin')
  await go('A03');await act('ad:role:T');await act('ad:toggle:T06');await logout()
  await login('teacher','T01');assert.equal(await page.locator('a[href="#T06"]').count(),0)
  await team(1,'T01');assert(await page.locator('a[href="#T06"]').count())
  await team(2,'T01');await go('T05-1');await has('main','가상 응답 시트에 담았습니다')
  assert.deepEqual(errors,[])
  console.log('OK',width,'teacher, student, family, team data separation, shared board, team permissions')
 }catch(e){console.error('at',page.url(),width);await page.screenshot({path:path.join(out,'error-'+width+'.png')});throw e}
 finally{await context.close()}
}
;(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{for(const width of [1440,390,320])await check(browser,width)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
