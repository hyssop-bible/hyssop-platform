// Local multi-account integration checks. Run with Playwright and Chrome, one fresh profile per width.
const {chromium} = require('playwright')
const path = require('node:path')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const file = require('node:url').pathToFileURL(path.resolve(__dirname, '..', '우슬초 통합 플랫폼.html')).href
const out = process.argv[2] || fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-data-'))
fs.mkdirSync(out, {recursive:true})
const errors = []
const title = '잃은 양을 찾아서'
const letter = '토요일 수업 준비물 안내'
const body = '이번 주에는 목자와 양 이야기를 듣고 그림을 색칠해요.\n아이와 함께 좋아하는 색연필을 골라 보내 주세요.'
const question = '손에 쥐기 편한 굵은 크레용을 가져가도 될까요?'
const reply = '네, 편하게 쓰는 크레용을 가져오세요. 교실에도 준비해 둘게요.'
const field = key=>'[data-pp-bind="notice.'+key+'"]'
const actSel = key=>'[data-act="'+key+'"]'
const thread = '[data-act^="school:thread:"]'
const card = '[data-act^="school:art:"]'
const address = 'a[href^="#P01-letter~"]'
async function run(browser,width,height){
 const touch=width<900
 const ctx=await browser.newContext({offline:true,viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const visit=async()=>{
  const p=await ctx.newPage()
  p.setDefaultTimeout(3800)
  p.on('pageerror',err=>errors.push(err.stack))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const pick=s=>p.locator(s+':visible').first()
  const click=s=>pick(s)[touch?'tap':'click']()
  const act=a=>click(actSel(a))
  const wait=r=>p.waitForSelector('main[data-route="'+r+'"]')
  const go=async r=>{await p.evaluate(r=>{location.hash=r},r);await wait(r)}
  const reload=async r=>{await p.reload();await wait(r)}
  const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{state:'hidden'})}
  const snap=async name=>{
   await p.evaluate(()=>document.fonts.ready)
   const over=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,.workspace,dialog[open]')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+' '+e.className+' '+e.scrollWidth+'/'+e.clientWidth))
   assert.deepEqual(over,[],width+' '+name+' '+over)
   await p.screenshot({path:path.join(out,name+'-'+width+'.png')})
  }
  const logout=async()=>{await act('auth:logout');await act('auth:confirm');await wait('login')}
  const login=async(id,home,code)=>{
   await wait('login')
   if(code){await p.fill('#login-id',id);await p.fill('#login-code',code)}
   else await click('[data-demo="'+id+'"]')
   await click('#login-submit');await wait(home)
  }
  const has=async(s,txt)=>p.locator(s).filter({hasText:txt}).first().waitFor({state:'visible'})
  const absent=async s=>assert.equal(await p.locator(s).count(),0,s+' unexpectedly visible')
  const value=async(s,txt)=>assert.equal(await p.inputValue(s),txt)
  await p.goto(file)
  return {p,pick,act,click,go,wait,reload,close,snap,logout,login,has,absent,value}
 }
 const t=await visit(),a=await visit(),b=await visit(),s=await visit()
 try{
  await t.login('teacher','T01');await a.login('parent-a','P01');await b.login('parent-b','P01')
  await t.go('T03-6')
  await t.p.fill('#draftName',title)
  await t.p.fill('#draftDate','2027-01-09')
  await t.reload('T03-6');await t.value('#draftName',title)
  await t.act('l:save');await t.close()
  await t.logout();await t.login('teacher','T01');await t.go('T03-6')
  await t.value('#draftName',title);await t.value('#draftDate','2027-01-09')
  await t.snap('lesson')
  await t.go('T07-1');await t.act('p:import');await t.act('p:import-confirm')
  await t.value(field('title'),title+' 수업 안내')
  await t.p.fill(field('title'),letter);await t.p.fill(field('body'),body)
  await t.p.selectOption(field('scope'),{label:'가상 가정 A'})
  await t.act('p:save-notice');await t.reload('T07-1')
  await t.value(field('body'),body);await t.value(field('title'),letter)
  await t.act('p:notice-full');await t.wait('P01-letter')
  await t.has('main',letter);await a.absent(address);await b.absent(address)
  await t.act('auth:back');await t.wait('T07-1')
  await t.act('p:publish');await t.snap('send');await t.act('p:publish-confirm')
  await a.has(address,letter);await b.absent(address)
  await a.click('.hero a');await a.wait('P01-letter');await a.has('article',body)
  await t.snap('published')
  await t.p.fill(field('title'),'다음 수업 안내');await t.p.fill(field('body'),'다음 시간에는 함께 그림책을 읽어요.')
  await t.act('p:publish');await t.act('p:publish-confirm')
  await a.act('fm:confirm:letter')
  await t.has('.ex-history .hy-item',letter)
  await t.p.locator('.ex-history .hy-item').filter({hasText:letter}).filter({hasText:'확인 1/1'}).waitFor()
  await a.go('P01-all');await a.has(address,'다음 수업 안내')
  await a.p.locator(address).filter({hasText:letter}).click()
  await a.wait('P01-letter');await a.reload('P01-letter')
  await a.has('article',body);await a.has('article','확인했어요');await a.snap('received')
  const url=await a.p.evaluate(()=>location.hash)
  await b.p.evaluate(h=>{location.hash=h},url);await b.reload('P01')
  assert(!(await b.p.innerText('main')).includes(letter))
  await a.go('P06');await a.p.fill('#fm-message',question);await a.reload('P06')
  await a.value('#fm-message',question);await a.act('pr:preview');await a.act('pr:save')
  await a.has(thread,question);await b.go('P06');await b.absent(thread)
  await t.go('T01');await t.click('main a[href="#T07-2"]');await t.wait('T07-2');await t.click(thread);await t.has('dialog',question)
  await t.p.fill('#ex-reply',reply);await t.click('[data-act^="school:save:"]')
  await t.logout();await t.login('teacher','T01');await t.go('T07-2')
  await t.click(thread);await t.value('#ex-reply',reply)
  await a.p.fill('#fm-message','답변 대기 중 남긴 새 초안')
  await t.snap('reply');await t.click('[data-act^="school:reply:"]')
  await a.has(thread,'답변 도착');await a.value('#fm-message','답변 대기 중 남긴 새 초안')
  await a.p.fill('#fm-message','')
  await a.logout();await a.login('parent-a','P01');await a.go('P06');await a.click(thread)
  await a.has('dialog',reply);await a.snap('answered');await a.close()
  console.log(width,'drafts, delivery, archive, confirmations, questions and replies OK')
  await t.go('T04-1');await a.go('P03');await b.go('P03')
  await s.login('student-a','S01')
  for(const mode of ['color','trace']){
   await s.go('S02');await s.act('sd:start:'+mode);await s.wait('S04')
   if(mode==='color'){await s.act('art:ink:1');await s.click('[data-sa-region="sun"]')}
   else await s.act('art:fillword')
   await s.act('art:save');await s.act('art:gallery');await s.wait('S06')
  }
  await s.reload('S06');assert.equal(await s.p.locator('.sa-work').count(),2)
  await s.p.waitForFunction(()=>document.querySelector('.sa-work img')?.naturalWidth>0)
  await s.snap('art');await t.absent(card);await a.absent(card)
  await s.p.locator('.sa-work').last().click();await s.click('[data-act^="art:share:"]')
  await t.pick(card).waitFor();await a.pick(card).waitFor();await b.absent(card)
  await s.snap('share');await a.snap('family-art');await t.snap('teacher-art')
  await s.act('art:close');await s.logout()
  await s.login('student-b','S01');await s.go('S06');await s.absent('.sa-work')
  await s.logout();await s.login('student-a','S01');await s.go('S06')
  await a.reload('P03');await a.click(card);await a.p.waitForSelector('dialog[open] .sa-preview')
  await a.snap('art-detail')
  await s.p.locator('.sa-work').last().click();await s.click('[data-act^="art:unshare:"]')
  await t.p.waitForSelector(card,{state:'hidden'});await a.p.waitForSelector(card,{state:'hidden'})
  await a.absent('dialog[open]');await b.absent(card)
  console.log(width,'private gallery, shared artwork, account isolation and revocation OK')
  if(width===1440||width===390){
   const admin=await visit()
   await admin.login('admin','A01')
   const join=async(role,name,id)=>{
    const x=await visit(),code='class-test-2026'
    await x.act('auth:signup');await x.wait('signup')
    await x.p.locator('[name=join-role][value='+role+']').check()
    for(const [field,v] of Object.entries({name,id,code,confirm:code}))await x.p.fill('#join-'+field,v)
    await x.click('#join-submit');await x.wait('joined')
    await admin.act('am:review:'+id)
    if(role!=='T')await admin.p.selectOption('#am-profile','A')
    await admin.act('am:approve:'+id)
    await admin.p.waitForSelector('dialog[open]',{state:'hidden'})
    await x.p.close()
    const user=await visit()
    await user.login(id,role+'01',code)
    return user
   }
   const teacher=await join('T','김다온','teachertwo')
   const guardian=await join('P','한가람','parenttwo')
   const child=await join('S','이봄','studenttwo')
   await guardian.absent(address);await guardian.go('P06');await guardian.absent(thread)
   await child.go('S06');await child.absent('.sa-work')
   await teacher.go('T03-6');assert.notEqual(await teacher.p.inputValue('#draftName'),title)
   await teacher.p.fill('#draftName','봄꽃과 나무');await teacher.act('l:save');await teacher.close()
   await teacher.go('T07-2');await teacher.absent(thread)
   await teacher.go('T07-1');await teacher.absent('.ex-history')
   await teacher.act('p:import');await teacher.act('p:import-confirm')
   await teacher.p.selectOption(field('scope'),{label:'가상 가정 A'})
   await teacher.act('p:publish')
   await teacher.p.uncheck('dialog [data-addr][value=parent-a]')
   await teacher.snap('recipients');await teacher.act('p:publish-confirm')
   await guardian.go('P01');await guardian.has(address,'봄꽃과 나무')
   await a.go('P01');assert(!(await a.p.innerText('main')).includes('봄꽃과 나무'))
   await a.go('P06');await a.has(thread,question)
   await guardian.go('P06');await guardian.p.selectOption('#fm-to','teachertwo')
   await guardian.p.fill('#fm-message','운동화가 필요한가요?')
   await guardian.act('pr:preview');await guardian.act('pr:save')
   await teacher.go('T07-2');await teacher.has(thread,'운동화가 필요한가요?')
   await t.go('T07-2');assert(!(await t.p.innerText('main')).includes('운동화가 필요한가요?'))
   await t.go('T03-6');await t.value('#draftName',title)
   await child.go('S02');await child.act('sd:start:color');await child.act('art:ink:2')
   await child.click('[data-sa-region="sun"]');await child.act('art:save');await child.click('[data-act^="art:share:"]')
   await guardian.go('P03');await guardian.has(card,'이봄')
   await teacher.go('T04-1');await teacher.has(card,'이봄')
   await s.reload('S06');assert.equal(await s.p.locator('.sa-work').count(),2)
   await child.reload('S04');await child.go('S06');assert.equal(await child.p.locator('.sa-work').count(),1)
   await admin.act('am:review:studenttwo');await admin.act('am:suspend:studenttwo');await child.wait('login')
   await guardian.p.waitForSelector(card,{state:'hidden'})
   console.log(width,'newly approved users, named recipients, same-profile isolation and suspension OK')
  }
 }catch(err){
  for(const [i,x] of [t,a,b,s].entries())await x.p.screenshot({path:path.join(out,'failed-'+width+'-'+i+'.png')})
  console.log(errors)
  throw err
 }finally{await ctx.close()}
}
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  for(const [w,h] of [[1440,956],[390,870],[320,720]])await run(browser,w,h)
  assert.deepEqual(errors,[])
  console.log('Data checks passed',out)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
