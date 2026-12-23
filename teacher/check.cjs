const {chromium}=require('playwright')
const root=require('node:path').resolve(__dirname,'..')
const captures=require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'hyssop-qa-'))
console.log('Temporary screenshots',captures)
const file=require('url').pathToFileURL(root+'/우슬초 교사 공간.html').href
const ids=require(root+'/docs/01-메뉴와-화면/source/teacher.json').map(r=>r.id)
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const errors=[],p=await b.newPage({offline:true,viewport:{width:1440,height:990}})
 p.setDefaultTimeout(3000)
 p.on('pageerror',e=>{console.log('err',e.message,e.stack?.split('\n').slice(0,2));errors.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.on('console',r=>{if(r.type()==='error')errors.push(r.text().slice(0,130))})
 const vis=sel=>p.waitForSelector(sel,{state:"visible"})
 const act=async a=>{await p.locator('[data-act="'+a+'"]:visible').last().click()}
 const tab=async k=>{await p.locator('main .subnav a[href="#'+k+'"]').click();await page(k)}
 const page=async k=>{await vis(k==='T01'?'main .home':k==='T08'?'main .cb':'main .subnav a[aria-current="page"][href="#'+k+'"]')}
 const go=async k=>{await p.evaluate(k=>location.hash=k,k);await page(k)}
 const snap=async(name,full=false)=>{await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:captures+'/'+name+'.png',fullPage:full,animations:"disabled"})}
 const viewport=async w=>{await p.setViewportSize({width:w,height:w<800?875:982});await p.evaluate(()=>window.scrollTo(0,0))}
 await p.goto(file);await page('T01')
for(const w of [1440,390,1024,768,320]){
 await viewport(w)
 for(const id of ids){
  await go(id)
  const err=await p.evaluate(()=>{
   const out=[]
   if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth+'/'+innerWidth)
   for (const el of document.querySelectorAll('main button,main .hy-panel,main .hy-field,main .hy-item,main .hy-btn,.taskline,.datebox,main .stack,.section-title,.tools,.bar,main select,.hy-badge,.split-file,.hero-time')){
    if(el.offsetWidth&&el.scrollWidth>el.clientWidth+3)out.push((el.className||el.tagName)+' '+el.innerText.slice(0,15)+' '+el.scrollWidth+'/'+el.clientWidth)
   }
   if([...document.querySelectorAll('svg.hy-icon')].some(el=>el.innerHTML.includes('undefined')))out.push('bad icon')
   if(!document.querySelector('main').innerText.trim().length)out.push('empty')
   return out
  })
  if(err.length)errors.push([w,id,err])
  if(id==='T01'||[1440,390].includes(w)&&['T02','T03','T04','T05','T06','T07','T03-4'].includes(id))await snap(id+w,id==='T01'&&w!==1440)
 }
 console.log('ok',w)
}
await viewport(1440);await go('T01');
const only=(s)=>p.locator(s+':visible').first()
const textOf=async(s)=>p.locator(s).first().innerText()
const has=async(s,sub)=>assert((await textOf(s)).includes(sub),sub+' absent from '+s)
const escDialog=async()=>{await p.keyboard.press('Escape');assert(!await p.isVisible('dialog'))}
const rc=k=>'[data-rc-key="'+k+'"]'
const top=async k=>{await p.click('#rail [href="#'+k+'"]');await page(k)}
for(const id of ids.filter(x=>!x.includes('-'))){await top(id);if(id==="T01"){await p.click('main a[href="#T01-1"]');await page("T01-1")};for(const child of ids.filter(x=>x.startsWith(id+'-')))await tab(child)}
await top('T01')
await has('.hero h1','길 잃은 양');await has('[data-act="day:2026-12-09"]','줌콜')
await p.check('[data-task="1"]');await has('.checklist','2 / 4')
await p.click('.hero a.hy-btn');await page('T03');assert(await p.isChecked('[data-task="1"]'))
await act('l:stage:1');await act('file:1');await has('dialog','우리 양');await escDialog()
await tab('T03-4');await act('l:use:0');await act('file:0');await act('file:0:old');await act('connect:0:1판')
await has('main','연결 1판 · 사용 2판')
await p.click('main a[href="#T05-1"]');await page('T05-1')
await p.click('.rb-notes summary');await has('main','길 잃은 양 수업 교안 · 2판')
await p.fill(rc('notes-0'),'개인 테스트 원문');await act('r:save')
await p.click('.rb-sharing summary');await p.locator(rc('selected-0')).click();await p.fill(rc('sharing-0'),'공유 요약');await act('r:preview');await has('dialog','공유 요약');await p.check('#rc-share-confirm');await act('r:submit')
await tab('T05-2');await has('main','공유 요약');assert(!(await textOf('main')).includes('개인 테스트 원문'))
await p.click('input[value="3과 진행"]');await act('r:next-lesson');await page('T03-6');await has('main','3과 진행')
await p.fill('#draftName','나의 다음 <수업>');await p.fill('#draftDate','2027-01-09');await p.check('[data-draft-file][value="0"]');await act('l:save');await act('day:2027-01-09');await page('T02');await has('main','나의 다음 <수업>')
await p.locator('[data-act^="event:draft:"]:visible').last().click();await page('T03-6');await has('main','교안 · 1판')
await tab('T03-5');await act('l:play:0');await act('sd:pick:sheep');await has('#sd-result','양을');await act('sd:rest');await has('dialog','잠깐 쉬어요');await escDialog();await escDialog();await page('T03-5')
await act('l:play:1');await vis('canvas');await escDialog()
await top('T04');await act('p:student:1');await page('T04-1');await has('main','가상 학생 B')
await tab('T04-4');await p.fill('[data-pp-bind="obs.expression"]','<img>테스트');await act('p:save-obs')
await top('T07');await tab('T07-3');await act('p:review-preview');await act('p:attach-review');await page('T07-1')
await p.selectOption('[data-pp-bind="notice.scope"]',{label:'가상 가정 B'});await act('p:notice-preview');await has('dialog','가상 가정 B');assert(!(await textOf('dialog')).includes('테스트'));await escDialog()
await top('T06');await p.fill('#archiveQuery','없는자료');await has('main','일치하는 자료가 없어요');await act('reset');await p.selectOption('#f-source','텔레그램');await has('#searchResults','대본')
await tab('T06-5');await act('ask:0');await act('file:4');await has('dialog','돌아온 아들');await act('bundle:1');await page('T06-2')
await tab('T06-3');await p.check('input[data-media="0"]');await has('#mediaPicks','양 인형')
await act('find');await p.fill('#finder','목자');await p.press('#finder','Enter');await page('T06-1');await has('#searchResults','목자 대본')
await top('T01');await act('notifications');await act('notice:0');await has('dialog','줌콜');await act('day:2026-12-09');await page('T02');await act('event:prep');await has('dialog','준비 회의');await has('dialog','줌콜');await escDialog()
await act('date:2026-12-19');await has('main','이날은 예정된 일정이 없어요')
await act('date:2026-12-25');await has('[data-act="event:garden"]','크리스마스 특별모임')
await act('event:garden');await page('T02-3');await has('main','12월 25일 금요일')
assert.deepEqual(await p.locator('.event-program dt').allTextContents(),['12:00–13:00','13:30','14:00','15:20','15:40','16:04','16:30'])
assert.deepEqual(await p.locator('.event-program dd').allTextContents(),['부림 연습','대강당 리허설','음악회 시작 (우슬초 자리)','유도장','무대 뒤편 (입장 직전)','무대 입장','규례 할머님 방문'])
await tab('T02-2');await act('date:2026-12-09');await act('team:2팀');await p.click('#mine');await has('main','예정된 일정이 없어요')
await viewport(390);await act('menu');await p.click('dialog [href="#T07"]');await page('T07');await p.click('#mobile [href="#T01"]');await page('T01');await snap('mobile')
await p.reload();await page('T01');await has('.checklist','1 / 4')
console.log('All flows passed')
await viewport(1440);await act('menu');await snap('allmenu');assert.equal(await p.locator('dialog nav a').count(),ids.length);await escDialog()
await p.click('.hero h1 a');await page('T01-2');await top('T01')
await p.goBack();await page('T01-2');await p.goForward();await page('T01')
await top('T05');await tab('T05-3');await act('r:survey-sample');await has('main','응답')
await tab('T05-2');await act('r:timer');await p.waitForFunction(()=>document.querySelector('#rc-timer-value').textContent.startsWith('04:'));await act('r:timer-reset');await has('#rc-timer-value','05:00')
await p.selectOption('select[data-rc-key=lesson]','1');await has('main','지난 수업')
await top('T03');await tab('T03-4');await act('l:use:1');await p.click('main a[href="#T05-1"]');await page('T05-1');if(!await p.locator('.rb-notes[open]').count())await p.click('.rb-notes summary');await has('main','목자 대본')
await top('T03');await tab('T03-3');await act('l:activity:1');await act('l:play:1');await vis('canvas')
const rect=await p.locator('canvas').boundingBox();await p.mouse.move(rect.x+22,rect.y+17);await p.mouse.down();await p.mouse.move(rect.x+72,rect.y+44,{steps:12});await p.mouse.up()
assert(await p.evaluate(()=>document.querySelector('canvas').getContext('2d').getImageData(0,0,720,720).data.some(i=>i>0)))
await escDialog()
await top('T02');await tab('T02-1');await has('main','이달 전체 일정');await act('month:1');await has('main','2027년 1월')
await tab('T02-3');await act('camp:1');await act('campPlan');await has('dialog','복습');await escDialog()
await top('T06');await tab('T06-4');await act('reviewYear:2025');await act('review:2');await has('dialog','작은 씨앗');await escDialog()
await top('T04');await act('p:student:0');await page('T04-1');await act('p:edit-profile');await p.fill('[data-pp-bind="profileDraft.memo"]','시안 메모');await act('p:save-profile');await has('main','시안 메모')
await top('T07');await tab('T07-2');await p.fill('[data-pp-bind="family.reply"]','가정 답장 예시');await act('p:reply-preview');await has('dialog','가정 답장 예시');await escDialog()
await viewport(390);await act('menu');await snap('menumob');await p.click('dialog a[href="#T03-5"]');await page('T03-5');await act('l:play:0');await snap('studentmob');assert(!await p.isVisible('dialog input'));await escDialog()
console.log('additional checks passed')
for(const id of ids){
 await act('menu')
 await p.click('dialog nav a[href="#'+id+'"]')
 await page(id)
 assert(!await p.isVisible('dialog'))
}
console.log('All direct menu links passed')
console.log("errors",JSON.stringify(errors).slice(0,2200));assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
