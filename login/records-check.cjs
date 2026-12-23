// Run against the standalone integration build. Uses a fresh offline profile per screen size.
const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..','우슬초 통합 플랫폼.html')).href
const out=process.argv[2]||fs.mkdtempSync(path.join(require('os').tmpdir(),'hyssop-records-'))
fs.mkdirSync(out,{recursive:true})
const problems=[]
async function check(browser,width){
 const phone=width<900
 const p=await browser.newPage({offline:true,viewport:{width,height:phone?860:930},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>{console.error(e.message);problems.push(e.message)})
 p.on('request',r=>{if(r.url().startsWith('http'))problems.push(r.url())})
 const click=s=>p.locator(s+':visible').first()[phone?'tap':'click']()
 const act=a=>click('[data-act="'+a+'"]')
 const wait=r=>p.waitForSelector('main[data-route="'+r+'"]')
 const go=async r=>{await p.evaluate(r=>location.hash=r,r);await wait(r)}
 const has=async(s,t)=>assert((await p.innerText(s)).includes(t),s+' expected '+t)
 const reload=async r=>{await p.reload();await wait(r)}
 const login=async(v,r)=>{await wait('login');await click('[data-demo="'+v+'"]');await click('#login-submit');await wait(r)}
 const logout=async()=>{await act('auth:logout');await act('auth:confirm');await wait('login')}
 const screen=async name=>{
   await p.evaluate(()=>document.fonts.ready)
   const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('main button,main select,main fieldset,main .hy-field,main .hy-btn,main .rb-form,main .rb-history,main .stack,main .hy-panel')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.scrollWidth,el.clientWidth,el.innerText.slice(0,24)]))
   assert.deepEqual(bad,[],width+' '+name+' overflow '+JSON.stringify(bad))
   await p.evaluate(()=>window.scrollTo(0,0))
   if(width!==320)await p.screenshot({path:path.join(out,name+'-'+width+'.png'),fullPage:true})
 }
 try{
   await p.goto(url);await login('teacher','T01')
   if(phone)await act('menu')
   await click((phone?'dialog':'#rail')+' a[href="#T05"]')
   await wait('T05');await has('.rb-overview','제출 0 / 2명');await screen('overview')
   await act('rb:open:A');await wait('T05-1');await screen('google')
   await act('rb:sheet');assert(await p.locator('input[name="rb-q0"]').first().evaluate(e=>e===document.activeElement))
   await act('rb:example')
   const privateText='개인 관찰 원문 <예시> & 선택'
   await p.fill('[data-rb=scene]',privateText)
   await act('rb:sheet');await has('main','반영 대기');await reload('T05-1')
   await has('.rb-form',privateText);await screen('pending')
   await go('T05-3');await has('main','제출 0 / 2명');await has('main','반영 대기 1명')
   await go('T05-1');await act('rb:sync');await has('main','제출 완료')
   assert.equal(await p.locator('[data-act="rb:sync"]').count(),0)
   await p.selectOption('#rb-student','B')
   await click('input[value="native"]')
   await click('.rb-builder summary')
   await p.fill('#rb-prompt','어떤 그림에 손을 뻗었나요?');await act('rb:prompt')
   await act('rb:example')
   await p.fill('[data-rb=extra]','손을 내밀었어요.')
   await click('[name=rb-q0][value="확인 어려움"]')
   await click('[name=rb-q1][value="관찰 못 함"]')
   await act('rb:draft');await has('#rb-saving','임시 저장')
   await reload('T05-1');await p.selectOption('#rb-student','B')
   assert.equal(await p.inputValue('[data-rb=extra]'),'손을 내밀었어요.')
   assert.equal(await p.inputValue('input[name=rb-q1]:checked'),'관찰 못 함')
   await screen('native')
   await act('rb:finish');await has('.rb-form','제출 완료')
   await act('rb:history');await wait('T04-4');await has('.rb-history','가상 학생 B')
   await click('.rb-history summary');await has('.rb-history','손을 내밀었어요.')
   await go('T05-1')
   await act('rb:edit');await p.fill('[data-rb=scene]','바꾼 장면');await act('rb:finish')
   await click('.rb-form a[href="#T05-3"]');await wait('T05-3')
   await has('main','제출 2 / 2명');await has('main','구글 설문지 1명 · 우슬초 기록지 1명')
   assert.equal(await p.getAttribute('progress[aria-label="확인 어려움"]','value'),'1')
   await act('r:survey-sample');await p.selectOption('#rb-special','1')
   await has('main','가정 복습 자료가 도움이 되었나요?');await screen('stats')
   await act('r:survey-sharing:0');await click('.rb-summary a[href="#T05-2"]');await wait('T05-2')
   await has('main','어떤 표현을 보았나요?');assert(!/개인 관찰 원문|바꾼 장면|손을 내밀었어요/.test(await p.innerText('main')))
   await click('input[value="3과 진행"]');await act('r:next-lesson');await wait('T03-6');await has('main','3과 진행')
   await go('T05-1');await p.selectOption('#rc-lesson','1');await p.selectOption('#rb-student','A')
   await click('input[value="native"]');await act('rb:example');await act('rb:finish')
   await act('rb:history');await wait('T04-4');assert.equal(await p.locator('.rb-history summary').count(),2)
   await click('.rb-history summary');await has('.rb-history',privateText);await screen('history')
   await go('T05-4');await p.fill('[data-rc-key=suggestion]','기다리는 시간을 늘려요');await act('r:feedback-add')
   await reload('T05-4');await p.selectOption('#rc-lesson','1');await has('main','기다리는 시간을 늘려요')
   await logout();await login('parent-a','P01')
   await p.evaluate(()=>location.hash='T05-1');await p.waitForFunction(()=>location.hash==='#P01')
   assert(!(await p.innerText('body')).includes(privateText))
   await logout();await login('admin','A01');await go('T05-1')
   assert(!(await p.innerText('body')).includes(privateText))
   await logout();await login('teacher','T01');await go('T05-1');await has('.rb-form',privateText)
   await go('T05-3');await has('main','제출 2 / 2명')
   await go('T05-2');await has('main','어떤 표현을 보았나요?')
   await go('T05');await act('r:team');await wait('T05-1');await p.waitForSelector('.rb-sharing[open] .hy-choice')
   if(width===1366){
     await logout();await login('admin','A01')
     await go('A03');await act('ad:toggle:Tedit')
     await logout();await login('teacher','T01');await go('T05-1')
     await has('.rb-form',privateText);assert.equal(await p.locator('[data-act="rb:edit"]').count(),0)
     await logout();await login('admin','A01');await go('A03');await act('ad:toggle:Tedit')
     await go('A02');await act('am:assignment:A');await p.selectOption('#am-teacher','B')
     await act('am:assignmentReview:A');await p.check('#am-assignment-checked');await act('am:assignmentCommit:A')
     await logout();await login('teacher','T01');await go('T05-1')
     assert.equal(await p.locator('#rb-student option').count(),1)
     assert(!(await p.innerText('main')).includes(privateText))
     await go('T05-3');await has('main','제출 1 / 1명')
   }
   console.log('OK',width)
 }catch(e){
   await p.screenshot({path:path.join(out,'failure-'+width+'.png')})
   console.error((await p.innerText('body')).slice(-480))
   throw e
 }finally{await p.close()}
}
;(async()=>{
 console.log(out)
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const width of [1366,390,320])await check(browser,width);assert.deepEqual(problems,[])}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
