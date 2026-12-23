// Regression for the lesson archive in the standalone, offline integration build.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..','우슬초 통합 플랫폼.html')).href
const out=process.argv[2]||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-archive-'))
fs.mkdirSync(out,{recursive:true})
const december='길 잃은 양',november='돌아온 아들',teamTwo='우리 가운데 거하신 예수님'
const meeting={task:'11월 모아보기 회귀 준비',owner:'교사 A 회귀 담당',deadline:'2026-12-01',question:'11월에 이어서 의논할 회귀 질문'}
const archive='.lesson-archive',used=archive+' .la-used'
async function check(browser,width){
 const mobile=width<800,problems=[]
 const context=await browser.newContext({offline:true,viewport:{width,height:mobile?865:1000},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
 const p=await context.newPage()
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>{problems.push(e.message);console.error(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
 const wait=r=>p.waitForSelector('main[data-route="'+r+'"]')
 const click=s=>p.locator(s+':visible').first()[mobile?'tap':'click']()
 const act=a=>click('[data-act="'+a+'"]')
 const go=async r=>{await p.evaluate(r=>location.hash=r,r);await wait(r)}
 const has=async(s,t)=>assert((await p.locator(s).first().innerText()).includes(t),s+' expected '+t)
 const lacks=async(s,t)=>assert(!(await p.locator(s).first().innerText()).includes(t),s+' unexpectedly shows '+t)
 const login=async(id,r)=>{await wait('login');await click('[data-demo="'+id+'"]');await click('#login-submit');await wait(r)}
 const logout=async()=>{await act('auth:logout');await act('auth:confirm');await wait('login')}
 const team=async n=>{await act('auth:team:'+n);await p.waitForSelector('[data-act="auth:team:'+n+'"][aria-pressed=true]');await wait('T01')}
 const open=async n=>{await go('T06');await act('bundle:'+n);await wait('T06-2');await p.waitForSelector(archive);assert.equal(await p.inputValue('#sessionPick'),String(n))}
 const select=async n=>{await p.selectOption('#sessionPick',String(n));await p.waitForSelector(archive);assert.equal(await p.inputValue('#sessionPick'),String(n))}
 const screenshot=async name=>{
  await p.evaluate(()=>document.fonts.ready)
  const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.lesson-archive,.lesson-archive section,.lesson-archive button,.lesson-archive select,.lesson-archive .hy-item')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.scrollWidth,el.clientWidth]))
  assert.deepEqual(overflow,[],name+' at '+width+'px')
  await p.evaluate(()=>window.scrollTo(0,0))
  await p.screenshot({path:path.join(out,name+'-'+width+'.png'),fullPage:true,animations:'disabled'})
 }
 const assertDecember=async()=>{
  await has(archive,december)
  const body=await p.locator(archive).innerText()
  for(const term of [/회의/,/담당/,/준비할 일/,/사용.*자료|자료.*사용/,/수업 후|수업후/])assert.match(body,term)
 }
 const assertNovember=async()=>{
  await has(archive,november)
  await has(used,november+' 수업 교안')
  await has(used,'1판')
  await has(archive,'다시 만나는 기쁨')
  await has(archive,'개선')
 }
 const assertMeeting=async()=>{for(const [key,value] of Object.entries(meeting))if(key!=='deadline')await has(archive,value)}
 const assertUsed=async()=>{await has(used,december+' 수업 교안');await has(used,'2판')}
 const assertDenied=async r=>{
  await p.evaluate(()=>location.hash='T06-2')
  await p.waitForFunction(r=>location.hash==='#'+r,r)
  await wait(r)
  assert.equal(await p.locator(archive).count(),0)
  await lacks('main',meeting.task)
 }
 try{
  await p.goto(url)
  await login('teacher','T01')
  await go('T06');await has('.la-index','수업별 자료와 결정 사항');await screenshot('landing')
  await act('bundle:0');await wait('T06-2');await assertDecember();await screenshot('december')
  if(mobile){
   for(const k of ['prep','used','after','heading']){
    await act('archive:'+k)
    assert(await p.locator('.la-'+k).evaluate(el=>el===document.activeElement&&el.getBoundingClientRect().top>=0&&el.getBoundingClientRect().top<innerHeight-70))
   }
  }
  await act('archive:minutes');await has('dialog','결정한 이유');await act('archive:edit')
  await p.fill('#la-decision','그림 카드 두 장으로 시작합니다.')
  await p.fill('#la-reason','천천히 살펴볼 시간 <10초>가 필요합니다.')
  await act('archive:save');await has('.la-prep','<10초>')
  await act('l:use:11');await has(used,'발표 자료');await act('l:use:11');await lacks(used,'발표 자료')
  const task=archive+' [data-task="1"]'
  assert.equal(await p.isChecked(task),false)
  await click(task)
  assert.equal(await p.isChecked(task),true)
  await go('T01');assert.equal(await p.isChecked('[data-task="1"]'),true)
  await go('T03-4');await act('l:use:0')
  await open(0);await assertUsed()
  await go('T03-4');await act('file:0');await act('file:0:old');await act('connect:0:1판')
  await has('main','연결 1판 · 사용 2판')
  await open(0);await assertUsed();await screenshot('december-used')
  await p.reload();await wait('T06-2');await select(0);await assertUsed();await has('.la-prep','<10초>')
  assert.equal(await p.isChecked(task),true)
  await logout();await login('teacher','T01')
  assert.equal(await p.isChecked('[data-task="1"]'),true)
  await open(0);await assertUsed()
  await go('T03-4');await has('main','연결 1판 · 사용 2판')
  await open(1);await assertNovember();await lacks('.la-prep','<10초>');await screenshot('november')
  await act('file:12');await p.waitForSelector('dialog .preview-art svg');await act('close')
  await act('archive:observations');await wait('T05-1');assert.equal(await p.inputValue('#rc-lesson'),'1')
  await act('rb:example');await p.fill('[data-rb=scene]','모아보기에 공개하지 않을 개인 관찰 문장')
  await act('rb:sheet');await act('rb:sync')
  await act('bundle:1');await wait('T06-2');await assertNovember()
  await has('.la-observation','제출 1 / 2명');await lacks(archive,'공개하지 않을 개인 관찰 문장')
  await act('file:4');await act('connect:4:1판');await select(0)
  await has('.la-materials','돌아온 아들 수업 교안');await lacks(used,'돌아온 아들 수업 교안')
  await has('.la-observation','제출 0 / 2명');await select(1)
  await act('archive:feedback');await wait('T05-4')
  await p.fill('[data-rc-key="suggestion"]','활동 사이에 쉬는 시간을 둡니다.');await act('r:feedback-add')
  await act('bundle:1');await wait('T06-2');await has('.la-feedback','쉬는 시간을 둡니다.')
  await select(0);await assertDecember();await select(1);await assertNovember()
  await act('archive:meeting');await wait('T05-2')
  assert.equal(await p.inputValue('#rc-lesson'),'1')
  await has('main',november)
  await click('input[name="rc-direction"][value="3과 진행"]')
  for(const [key,value] of Object.entries(meeting))await p.fill('[data-rc-scope="meeting"][data-rc-key="'+key+'"]',value)
  await act('r:meeting-save');await has('main',meeting.task)
  await open(1);await assertNovember();await assertMeeting();await has(archive,'3과 진행')
  await screenshot('november-meeting')
  await select(0);await lacks(archive,meeting.task);await assertUsed()
  await logout();await login('teacher','T01');await open(1);await assertMeeting()
  await go('T01');await team(2)
  await open(0);await has(archive,teamTwo);await lacks(archive,'<10초>');await lacks(archive,meeting.task);await lacks(used,december)
  assert.equal(await p.isChecked(task),false)
  await select(1);await has(archive,'모세와 율법, 성막');await lacks(archive,meeting.task)
  await screenshot('team-two-november')
  await go('T01');await team(1);await open(0);await assertUsed();assert.equal(await p.isChecked(task),true)
  await select(1);await assertMeeting()
  await logout();await login('admin','A01');await go('A03');await act('ad:role:T');await act('ad:toggle:T05')
  await logout();await login('teacher','T01');await open(1)
  assert.equal(await p.locator('[data-act="archive:meeting"]').count(),0)
  await lacks(archive,meeting.task);await lacks(archive,meeting.question)
  await p.evaluate(()=>location.hash='T05-2');await p.waitForFunction(()=>location.hash==='#T01');await wait('T01')
  await open(0);await assertUsed();await lacks(archive,'<10초>');await screenshot('records-blocked')
  await logout();await login('admin','A01');await go('A04');await act('ar:resource:0')
  await p.selectOption('#ar-r-team','stopped');await act('ar:save-resource:0')
  await logout();await login('teacher','T01');await open(0)
  await lacks(archive,december+' 수업 교안');await lacks(used,december+' 수업 교안')
  await logout();await login('parent-a','P01');await assertDenied('P01')
  await logout();await login('student-a','S01');await assertDenied('S01')
  assert.deepEqual(problems,[])
  console.log('OK',width,'lesson archive, versions, meetings, persistence, team separation and restricted routes')
 }catch(e){
  console.error('at',p.url(),width)
  await p.screenshot({path:path.join(out,'error-'+width+'.png'),fullPage:true})
  throw e
 }finally{await context.close()}
}
;(async()=>{
 console.log(out)
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const width of [1440,390,320])await check(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
