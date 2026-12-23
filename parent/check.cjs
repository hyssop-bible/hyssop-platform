const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),url=require('node:url'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const captures=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-family-'))
console.log('screens',captures)
const file=k=>url.pathToFileURL(path.join(root,'우슬초 '+k+' 공간.html')).href
const ids=require(path.join(root,'docs/01-메뉴와-화면/source/roles.json')).filter(m=>m.id.startsWith('P')).map(m=>m.id)
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 try{
 const errors=[],p=await b.newPage({offline:true,viewport:{width:1440,height:950}})
 p.setDefaultTimeout(3200)
 p.on('pageerror',e=>{console.log('JS error',e.message);errors.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.on('console',r=>{if(r.type()==='error')errors.push(r.text().slice(0,130))})
 const vis=sel=>p.waitForSelector(sel,{state:'visible'})
 const act=async a=>p.locator('[data-act="'+a+'"]:visible').last().click()
 const go=async id=>{await p.evaluate(id=>location.hash=id,id);await page(id)}
 const page=async id=>{await vis('#main[data-route="'+id+'"]')}
 const click=async (from,id)=>{await p.locator(from+' a[href="#'+id+'"]:visible').first().click();await page(id)}
 const has=async(sel,text)=>assert((await p.innerText(sel)).includes(text),'missing '+text+' in '+sel)
 const lacks=async(sel,text)=>assert(!(await p.innerText(sel)).includes(text),'private data in '+sel)
 const close=async()=>{await p.keyboard.press('Escape');assert(!await p.isVisible('dialog'))}
 const snap=async name=>{await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(captures,name+'.png'),animations:'disabled'})}
 const viewport=async w=>{await p.setViewportSize({width:w,height:w<800?870:956});await p.evaluate(()=>window.scrollTo(0,0))}
 const inspect=async name=>{
 const err=await p.evaluate(()=>{
 const e=[]
 if(document.documentElement.scrollWidth>innerWidth+1)e.push('page '+document.documentElement.scrollWidth+'/'+innerWidth)
 for(const el of document.querySelectorAll('.bar,.tools,.nav-link,.fm-board,.fm-preview,.fm-practice>.hy-split,.hy-panel,.hy-item,.hy-btn,.home-card,.hy-field,dialog[open],.fm-shortcut,.stack,.fm-letter,.hy-badge,.calendar-grid,button,#mobile')){
 if(el.offsetWidth&&el.scrollWidth>el.clientWidth+3)e.push(el.className+' '+el.innerText.slice(0,12)+' '+el.scrollWidth+'/'+el.clientWidth)
 }
 if([...document.querySelectorAll('svg.hy-icon')].some(el=>el.innerHTML.includes('undefined')))e.push('icon')
 if(!document.querySelector('main').innerText.trim().length)e.push('empty')
 return e})
 if(err.length)errors.push([name,err])
 }
 await p.goto(file('부모님'));await vis('body.family .fm-home')
 for(const w of [1440,390,1024,768,320]){
  await viewport(w)
  for(const id of [...ids,'P01-all','P01-garden','P01-story','P01-last','P01-letter']){
   await go(id)
   if(id==='P01-letter')await vis('.fm-letter')
   await inspect(id+'/'+w)
   if(w===1440||w===390)await snap(id+'-'+w)
  }
  await act('fm:menu');await vis('dialog');await inspect('menu'+w);assert.equal(await p.locator('dialog nav a').count(),ids.length);await close()
 }
 console.log('All parent views rendered')

 const pp=name=>'[data-pp-bind="'+name+'"]'
 const family=async k=>{await act('fm:family');await act('fm:switch:'+k);await page('P01');await vis('button[data-act="fm:family"][aria-label*="'+k+'"]')}
 await viewport(1440)
 for(const id of ids)await click('#rail',id)
 await go('P01')
 await click('.hero','P01-letter');await act('fm:confirm:letter');await has('.fm-letter-end','확인했어요');await act('fm:picture');await close()
 await act('fm:day:2026-12-12');await page('P02');await lacks('main','교사 회의');await has('#fm-day','길 잃은 양')
 await act('fm:month:1');await has('main','이달의 일정');await has('#fm-day','일정이 확정되면')
 await act('fm:month:-1');await act('fm:select:2026-12-19');await has('#fm-day','이날은 확정된 일정이 없습니다')
 await act('fm:select:2026-12-25');await has('#fm-day','크리스마스 특별모임');await has('#fm-day','12월 25일 금요일');await has('#fm-day','부림 연습');await has('#fm-day','16:04')
 await click('#fm-day','P01-garden');await has('article','12월 25일 금요일');await has('article','규례 할머님 방문');await lacks('article','겨울 정원');await click('main','P01-all');await act('fm:filter:확인함');await has('main','12월 성경수업 안내')
 await go('P03');await act('st:story:son');await has('dialog','가정 A');await act('st:ask:son');await page('P06');await has('main','돌아온 아들')
 await go('P03');await act('st:practice:woods');await page('P05');await has('main','노란 잎, 초록 잎')
 await act('pr:read');await act('pr:play');await act('pr:pick:0');await has('dialog','노란 잎');await close()
 await p.fill('#fm-answer','A의 복습 답변입니다.');await act('pr:answer');await page('P06')
 await act('pr:preview');await has('dialog','A의 복습 답변입니다.');await act('pr:save')
 await act('pr:history:0');await has('dialog','A의 복습 답변입니다.');await close()
 await family('B');await click('#rail','P03');await lacks('main','따뜻하게 맞아 주는 마음')
 await click('#rail','P06');await act('pr:history:0');await lacks('dialog','A의 복습');await close()
 await click('#rail','P04');await act('st:album:son');await act('st:photo:son:0');await inspect('photo');await close()
 await act('st:album:woods');await act('st:video:woods');await act('st:play');await has('dialog','멈춤');await act('st:play');await close()
 console.log('Parent interactions passed')
 await p.goto(file('교사'));await page('T01')
 await click('#rail','T07');await act('p:go:T07-1');await page('T07-1')
 const title='목자와 양 · 토요일 준비물 안내'
 const body='안녕하세요, 1팀 선생님입니다.\n\n이번 토요일에는 그림 카드로 양을 찾아보는 놀이를 합니다. 아이가 좋아하는 작은 인형이 있다면 함께 보내 주세요.\n\n수업은 오후 2시에 우슬초 교실에서 시작합니다.'
 await p.fill(pp('notice.title'),title);await p.fill(pp('notice.body'),body)
 await act('p:notice-full');await vis(pp('notice.scope')+'[aria-invalid=true]')
 await p.selectOption(pp('notice.scope'),'가상 가정 B')
 await p.check(pp('notice.drawing'));await act('p:save-notice')
 await click('#header','P01');await lacks('main',title)
 await click('#header','T07-1');assert.equal(await p.inputValue(pp('notice.body')),body)
 await click('main','T07-3');await p.fill(pp('review.title'),'집에서 양을 찾아요');await p.fill(pp('review.materials'),'인형 한 개, 손수건 한 장');await act('p:attach-review');await page('T07-1')
 await act('p:notice-full');await page('P01-letter')
 await has('.fm-preview','가정 B');await has('.fm-letter h1',title)
 assert.equal(await p.textContent('.fm-letter .fm-prose'),body)
 await has('main','목자와 양 그림 카드');await has('main','집에서 양을 찾아요')
 await lacks('body','교사용 사진');await lacks('body','가상 학생');await lacks('body','확인 대기')
 await inspect('preview');await snap('preview')
 for(const w of [390,320,768,1024]){
  await viewport(w);await inspect('preview/'+w);if(w===390)await snap('preview-mobile')
 }
 await viewport(1440);await act('fm:attached');await page('P05');await has('main','인형 한 개, 손수건 한 장')
 await click('#rail','P01');await has('.hero h1',title);await has('.fm-news',title);await snap('preview-home')
 await family('A');await lacks('body',title);await go('P01-letter');await lacks('body','집에서 양을 찾아요');await go('P05');await lacks('body','인형 한 개, 손수건 한 장')
 await family('B');await has('body',title);await click('#header','T07-1')
 assert.equal(await p.inputValue(pp('notice.title')),title)
 await p.fill(pp('notice.body'),'테스트 <img src=x> & 줄바꿈\n둘째 줄')
 await p.selectOption(pp('notice.scope'),'1팀 가상 가정 전체')
 await p.uncheck(pp('notice.drawing'));await act('p:detach-review')
 await act('p:notice-preview');await act('p:notice-full');await page('P01-letter')
 await lacks('main','그림 카드');await lacks('main','집에서 양을 찾아요');await has('main','<img src=x>');assert.equal(await p.locator('main img').count(),0)
 await family('A');await has('body',title);await click('.hero','P01-letter');await has('main','둘째 줄')
 await act('fm:finish');await page('P01');await lacks('main',title)
 await click('#header','T07-1')
 await p.fill(pp('notice.title'),'가나다라'.repeat(22))
 await p.fill(pp('notice.body'),'긴 글을 확인합니다.\n\n'+'문단이 이어질 때 어떻게 보이나요? '.repeat(15))
 await p.selectOption(pp('notice.scope'),'1팀 가상 가정 전체');await act('p:notice-full');await page('P01-letter')
 await viewport(320);await inspect('long notice');await click('#mobile','P01');await inspect('long preview')
 await act('fm:family');await act('fm:switch:B');await has('.hero','가나다라')
 await go('P05')
 for(const key of ['lamb','son','woods']){
  await p.selectOption('#fm-unit',key)
  await act('pr:listen')
  await p.waitForFunction(()=>document.querySelector('audio')?.currentTime>.05)
  await inspect('audio '+key)
  console.log('Audio playback',key,await p.locator('audio').evaluate(a=>a.duration))
  await act('pr:listen');assert(await p.locator('audio').evaluate(a=>a.paused))
 }
 await go('P01')
 await p.goto(file('부모님'));await page('P01')
 await viewport(390)
 for(const id of ids){await act('fm:menu');await click('dialog',id);await inspect('mobile '+id)}
 await click('#header','T07-1');await inspect('mobile T07-1')
 await p.selectOption(pp('notice.scope'),'가상 가정 A');await p.fill(pp('notice.title'),'휴대폰에서 작성한 안내문');await act('p:notice-full')
 await page('P01-letter');await has('main','휴대폰에서 작성한 안내문')
 await p.reload();await page('P01-letter');await lacks('main','휴대폰에서 작성한 안내문')
 console.log('Teacher to family checks passed')
console.log("errors",JSON.stringify(errors).slice(0,1800));assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
