const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const file=require('node:url').pathToFileURL(path.resolve(__dirname,'..','우슬초 통합 플랫폼.html')).href
const out=process.argv[2]||fs.mkdtempSync(path.join(require('os').tmpdir(),'hyssop-admin-'))
const errors=[]
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
 for(const w of [1440,390,320,768,1024]){
  const touch=w<900
  const p=await browser.newPage({offline:true,viewport:{width:w,height:w===1440?956:w===320?720:w===768?1024:870},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
  p.setDefaultTimeout(2600)
  p.on('pageerror',e=>{console.error(w,e.message,e.stack?.split('\n').slice(0,3));errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
  p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
  const click=sel=>p.locator(sel+':visible').first()[touch?'tap':'click']()
  const act=a=>click('[data-act="'+a+'"]')
  const wait=k=>p.waitForSelector('main[data-route="'+k+'"]')
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await wait(k)}
  const deny=async k=>{await p.evaluate(k=>location.hash=k,k);await wait('blocked')}
  const hidden=async s=>assert.equal(await p.locator(s).count(),0,s)
  const has=async(s,t)=>assert((await p.innerText(s)).includes(t),s+' '+t)
  const pick=(s,k)=>p.selectOption(s,k)
  const close=()=>p.keyboard.press('Escape')
  const check=async key=>{
   const bad=await p.evaluate(()=>{
    const html=document.documentElement
    const result=[]
    if(html.scrollWidth>html.clientWidth+1)result.push('overflow '+html.scrollWidth)
    if(document.querySelector('dialog[open]')?.scrollWidth>document.querySelector('dialog[open]')?.clientWidth+1)result.push('wide dialog')
    if([...document.querySelectorAll('svg.hy-icon')].some(n=>n.innerHTML.includes('undefined')))result.push('missing icon')
    for(const n of document.querySelectorAll('button, a:not(.skip)')){
     if(!n.checkVisibility())continue
     const r=n.getBoundingClientRect()
     if(r.width&&r.height&&!n.innerText.trim()&&!n.getAttribute('aria-label')&&!n.getAttribute('title'))result.push('label '+n.outerHTML.slice(0,70))
    }
    return result
   })
   if(bad.length){console.log(w,key,bad.slice(0,3));errors.push([key,w,bad])}
  }
  const snap=async(k,full=false)=>{
   await check(k)
   if(w===390||w===1440){
    await p.mouse.move(0,0)
    await p.screenshot({path:path.join(out,k+'-'+w+'.png'),fullPage:full})
   }
  }
  const nav=async id=>{
   if(touch&&!['A01','A02','A03','A04'].includes(id)){await act('ad:menu');await click('dialog a[href="#'+id+'"]')}
   else await click((touch?'#mobile':'#rail')+' a[href="#'+id+'"]')
   await wait(id)
  }
  const signin=async()=>{await wait('login');await click('[data-demo="admin"]');await click('#login-submit');await wait('A01')}
  await p.goto(file);await signin()
  const adminIds=['A01','A02','A03','A04','A05']
  const menuIds=sel=>p.locator(sel+' a').evaluateAll(links=>links.map(a=>a.hash.slice(1)))
  assert.deepEqual(await menuIds('#rail nav'),adminIds)
  if(touch){
   await act('ad:menu')
   assert.deepEqual(await menuIds('dialog nav'),adminIds)
   await close()
  }
  for(const id of adminIds){
   if(id!=='A01')await nav(id)
   await snap(id)
  }
  await click('.brand[href="#A01"]');await wait('A01')
  await p.locator('#am-role').scrollIntoViewIfNeeded()
  assert(await p.locator('#am-role').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el}))
  await pick('#am-role','P');await pick('#am-status','pending')
  await has('.am-member-table','가상 가정 C')
  await click('.am-member-table [data-act="am:detail:PC"]');await act('am:status:PC:active')
  await p.fill('#am-reason','관계 확인 전 승인 방지');await act('am:commitStatus:PC:active')
  assert(await p.isVisible('#am-verify'));await close()
  await pick('#am-role','all');await pick('#am-status','all')
  await act('ad:switch');await snap('switch');await act('ad:open:T:A');await wait('T01');await snap('teacher')
  await act('ad:switch');await act('ad:open:P:A');await wait('P01');await snap('parent')
  await act('ad:switch');await act('ad:open:A:A');await wait('A01')
  await nav('A03')
  await act('ad:toggle:T06')
  await act('ad:toggle:T04')
  await act('ad:open:T:A');await wait('T01');await snap('teacher-limited')
  await hidden('a[href^="#T06"]');await hidden('a[href^="#T04"]');await hidden('[data-act="find"]');await hidden('[data-act^="file:"]')
  await act('menu');await hidden('dialog a[href^="#T04"]');await close()
  await deny('T06-1');await go('A03')
  await act('ad:toggle:T04');await act('ad:toggle:T06')
  await act('ad:toggle:Tedit');await go('T04-1');await hidden('[data-act="p:edit-profile"]')
  await go('T04-4');assert(await p.locator('[data-pp-bind="obs.activity"]').isDisabled())
  await go('A03');await act('ad:toggle:Tedit')
  await go('T07-1');await pick('[data-pp-bind="notice.scope"]','가상 가정 A')
  await p.fill('[data-pp-bind="notice.title"]','함께하는 양 그림 활동');await act('p:notice-full');await wait('P01-letter')
  await has('.fm-letter','함께하는 양 그림 활동');await check('family-note')
  await click('.fm-preview a[href="#T07-1"]');await wait('T07-1');await go('A03')
  await act('ad:role:P');await act('ad:toggle:P04');await act('ad:toggle:Pwrite')
  await snap('permissions',true)
  await act('ad:open:P:A');await wait('P01');await hidden('a[href="#P04"]');await snap('parent-limited')
  await go('P06');await hidden('#fm-message');await deny('P04')
  await go('A03');await act('ad:toggle:P04');await act('ad:toggle:Pwrite')
  await act('ad:role:S');await act('ad:toggle:S05')
  await act('ad:open:S:A');await wait('S01');await snap('student')
  await click('.sd-actions [data-act="sd:jump:S02"]');await wait('S02')
  await hidden('[data-act="sd:start:music"]');await hidden('[data-act="sd:start:video"]');await snap('student-limited')
  await act('sd:menu');await hidden('[data-act="sd:jump:S05"]')
  await click('dialog [data-act="sd:exit"]');await wait('A03')
  await act('ad:toggle:S05');await act('ad:toggle:Ssave');await act('ad:open:S:A');await wait('S01')
  await act('sd:menu');await act('sd:jump:S04');await act('art:mode:color');await hidden('[data-act="art:save"]')
  await act('sd:exit');await wait('A03');await act('ad:toggle:Ssave');await act('ad:role:A');await check('admin-fixed')
  await act('ad:log');await has('dialog','사진과 활동 영상');await close()
  await go('A04');await act('ar:resource:2');await snap('resource')
  await pick('#ar-r-team','stopped');await pick('#ar-r-family','stopped');await act('ar:save-resource:2')
  await go('T06-1');await p.fill('#archiveQuery','양 그림 카드')
  await hidden('[data-act="file:2"]')
  await go('T03-5');await hidden('[data-plan="pick"]');await act('prep:preview');await wait('S01')
  await act('sd:menu');await hidden('[data-act="sd:jump:S03"]');await click('dialog [data-act="sd:exit"]');await wait('T03-5')
  await go('P01-letter');await hidden('[data-act="fm:picture"]')
  await go('A05');await act('ar:consent:familyA0');await snap('consent')
  await pick('#ar-c-family','withdrawn');await act('ar:save-consent:familyA0')
  await go('P01');await hidden('a[href="#P04"]');await act('fm:family');await act('fm:switch:B')
  await p.waitForSelector('a[href="#P04"]',{state:'attached'})
  await go('A02');await act('am:assignment:A');await check('assignment')
  await pick('#am-teacher','B');await pick('#am-contact','B');await act('am:assignmentReview:A')
  await p.check('#am-assignment-checked');await act('am:assignmentCommit:A')
  await go('T04');await has('main','가상 학생 B');assert(!(await p.innerText('main')).includes('가상 학생 A'))
  await go('T03-5');assert.equal(await p.inputValue('#tool-profile'),'B')
  await go('T07');assert(!(await p.innerText('main')).includes('가상 가정 A'))
  await go('A01');await act('am:detail:PA');await check('member')
  await act('am:status:PA:suspended');await p.fill('#am-reason','중지 상태 확인');await act('am:commitStatus:PA:suspended')
  await go('A03');await act('ad:role:P');await has('main','사용이 중지')
  await pick('#ad-key','B');await act('ad:open:P:B');await wait('P01')
  await go('A03');await p.reload();await wait('A03');await has('main','자료 보관함');await act('ad:role:P');await has('main','사용이 중지')
  await p.evaluate(()=>{location.hash='A06'})
  await wait('A01')
  assert.equal(await p.evaluate(()=>location.hash),'#A01')
  await go('A04');await act('ar:resource:2')
  assert.equal(await p.inputValue('#ar-r-team'),'stopped');await close()
  await go('A05');await act('ar:consent:familyA0')
  assert.equal(await p.inputValue('#ar-c-family'),'withdrawn');await close()
  await p.close()
  console.log('✓',w)
 }
 assert.deepEqual(errors,[])
 console.log('All role tests passed',out)
 }finally{await browser.close()}
})()
