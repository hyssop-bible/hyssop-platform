// Exercise the standalone student file and the in-document teacher preview offline.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const musicLabel='찬송가, 나그네노래, 아해노래 듣기'
const root=path.resolve(__dirname,'..')
const out=process.argv[2]||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-qa-s-'))
const file=role=>pathToFileURL(path.join(root,`우슬초 ${role} 공간.html`)).href
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 const errors=[]
 try{
 for(const w of [1440,390,320,768,1024]){
  const touch=w<=768
  const p=await b.newPage({offline:true,viewport:{width:w,height:w===1440?956:870},isMobile:touch,hasTouch:touch,reducedMotion:w===320?'reduce':'no-preference'})
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>{console.error(e.message,e.stack?.split('\n').slice(0,3));errors.push(e.message)})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
  const click=sel=>p.locator(sel).first()[touch?'tap':'click']()
  const act=a=>click('[data-act="'+a+'"]')
  const wait=id=>p.waitForSelector('main[data-route="'+id+'"]')
  async function check(k){
   const result=await p.evaluate(()=>{
    const errors=[]
    if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)errors.push('overflow '+document.documentElement.scrollWidth)
    if(document.querySelector('svg.hy-icon')&&[...document.querySelectorAll('svg.hy-icon')].some(e=>e.innerHTML.includes('undefined')))errors.push('unknown icon')
    if(document.body.classList.contains('is-student')){
     for(const n of document.querySelectorAll('button,a:not(.skip),input,summary')){
      const r=n.getBoundingClientRect()
      if(!r.height||!r.width||!n.checkVisibility())continue
      if(r.height<44||r.width<44)errors.push([n.outerHTML.slice(0,68),r.width,r.height])
      if(!n.innerText.trim()&&!n.hasAttribute('aria-label')&&!n.closest('label'))errors.push('unnamed '+n.outerHTML.slice(0,72))
     }
    }
    return errors
   })
   if(result.length){console.log(w,k,result.slice(0,3));errors.push([w,k,result])}
  }
  async function snap(k){
   await check(k)
   if(w===390||w===1440){
    await p.mouse.move(0,0)
    await p.screenshot({path:path.join(out,'after-'+k+'-'+w+'.png'),animations:'disabled'})
   }
  }
  const jump=async id=>{await act('sd:menu');await click('.sd-menu [data-act="sd:jump:'+id+'"]');await wait(id)}
  const audible=async()=>p.waitForFunction(()=>{const a=document.querySelector('#smAudio');return a&&!a.paused&&a.currentTime>0})
  const audio=()=>p.locator('#smAudio').evaluate(a=>[a.paused,a.muted,a.loop,a.currentTime])
  const read=async name=>{
    const key='sd:listen:'+name
    await act(key)
    await p.waitForFunction(()=>window.lastReading?.currentTime>0&&!window.lastReading.paused)
    await act(key);assert(await p.evaluate(()=>window.lastReading.paused))
  }
  await p.addInitScript(()=>{const Base=window.Audio;window.Audio=class extends Base{constructor(...args){super(...args);window.lastReading=this}}})
  await p.goto(file('학생'));await wait('S01');await snap('home')
  assert(!await p.locator('a[href^="#T"]').count())
  assert(!await p.evaluate(()=>!!window.lastReading))
  if(!touch){
   await p.keyboard.press('Tab');assert(await p.locator('[data-act="sd:verse"]').evaluate(n=>n===document.activeElement))
   await p.keyboard.press('Enter')
  }else await act('sd:verse')
  await check('expanded');await read('verse');await act('sd:verse');await read('intro')
  await act('sd:size');await check('large');await act('sd:rest');await check('rest')
  await click('.sd-rest .dialog-actions button');await act('sd:size')
  await click('.sd-actions [data-act="sd:jump:S02"]');await wait('S02');await click('.sd-brand a');await wait('S01')
  await jump('S06');assert(await p.isVisible('.sa-empty'));await act('art:start');await wait('S04')
  await act('sd:menu');await snap('menu');assert.equal(await p.locator('.sd-menu button').count(),6)
  assert.equal((await p.textContent('.sd-menu [data-act="sd:jump:S05"]')).trim(),musicLabel)
  await click('.sd-menu [data-act="sd:jump:S02"]');await wait('S02');await snap('options')
  assert.equal(await p.textContent('[data-act="sd:start:music"] strong'),musicLabel)
  await act('sd:start:pick');await wait('S03');await snap('pick')
  await read('shepherd')
  await act('sd:pick:shepherd');await snap('picked')
  await act('sd:retry');await act('sd:pick:sheep');await act('sd:next')
  await read('sheep');await act('sd:pick:leaf');await act('sd:next');await read('leaf')
  await jump('S04');await snap('art')
  await act('art:mode:color');await snap('color')
  const sun='[data-sa-region="sun"]'
  await act('art:ink:1');await click(sun);assert.equal(await p.getAttribute(sun,'fill'),'#eed581')
  await act('art:eraser');await click(sun);assert.equal(await p.getAttribute(sun,'fill'),'#fff')
  await act('art:undo');assert.equal(await p.getAttribute(sun,'fill'),'#eed581')
  await click('.sa-regions summary');await act('art:ink:2');await act('art:region:body')
  await act('sd:rest');await click('.sd-rest .dialog-actions button')
  assert.equal(await p.locator('[data-sa-region="body"]').first().getAttribute('fill'),'#b4c672')
  await check('color-options');await act('art:save');await check('save');await act('art:gallery');await wait('S06')
  await click('.sa-work');await act('art:restart:color');await wait('S04')
  assert.equal(await p.getAttribute(sun,'fill'),'#fff')
  await act('art:choose');await act('art:mode:trace');await snap('trace')
  const canvas=p.locator('#sa-canvas'),drawing=()=>canvas.evaluate(c=>c.toDataURL())
  const blank=await drawing()
  if(touch)await canvas.tap()
  else{
    const r=await canvas.boundingBox()
    await p.mouse.move(r.x+35,r.y+45);await p.mouse.down()
    await p.mouse.move(r.x+r.width*.5,r.y+r.height*.4,{steps:16});await p.mouse.up()
  }
  assert.notEqual(await drawing(),blank)
  await act('art:undo');assert.equal(await drawing(),blank)
  await act('art:ink:3');await act('art:fillword');assert.notEqual(await drawing(),blank)
  await act('art:save');await act('art:gallery');await wait('S06');await snap('gallery')
  assert.equal(await p.locator('.sa-work').count(),2)
  await act('art:filter:trace');assert.equal(await p.locator('.sa-work').count(),1)
  await click('.sa-work');await p.waitForSelector('.sa-preview img');await act('art:close')
  await act('sd:menu');await act('sd:jump:S05');await wait('S05');await snap('list')
  assert.equal(await p.textContent('.sm-media h1'),musicLabel)
  assert((await p.getAttribute('[data-act="sm:open:music"]','aria-label')).includes(musicLabel))
  await act('sm:open:video');await snap('video')
  assert((await audio())[0])
  if(w===320)assert.equal(await p.getAttribute('#smMotion','aria-pressed'),'true')
  await act('sm:play');await audible();await act('sd:rest');assert((await audio())[0])
  await click('.sd-rest .dialog-actions button');await act('sm:loop');await act('sm:mute')
  assert.deepEqual((await audio()).slice(1,3),[true,true])
  await act('sm:restart');await audible();await act('sm:play');assert((await audio())[0])
  await act('sm:stop');assert.equal((await audio())[3],0);await act('sm:list')
  await act('sm:open:music');await snap('music');await act('sm:play');await audible()
  await p.locator('#smSeek').press('End');await act('sm:restart');await audible()
  await act('sd:menu');assert((await audio())[0]);await act('sd:jump:S01');await wait('S01')
  await p.goto(file('부모님'));await wait('P01');await snap('parent')
  await p.goto(file('교사'));await wait('T01');await snap('teacher')
  await p.evaluate(()=>location.hash='T03-5');await wait('T03-5');await snap('tools')
  await act('prep:preview');await wait('S01');await act('sd:exit');await wait('T03-5')
  await p.selectOption('#tool-first','1')
  await act('l:play:0');await wait('S03');await snap('preview')
  await p.keyboard.press('Control+k');assert.equal(await p.locator('#finder').count(),0)
  assert(!await p.locator('#rail a').count())
  await act('sd:pick:sheep');await check('teacher-pick');assert.match(await p.innerText('#sd-result'),/양을 골랐어요/)
  await act('sd:menu');await check('teacher-menu');await click('dialog [data-act="sd:exit"]');await wait('T03-5')
  await p.selectOption('#tool-choices','3');await p.selectOption('#tool-first','2')
  await p.selectOption('#tool-word','양');await act('l:play:1');await wait('S04')
  assert.match(await p.innerText('h1'),/양 따라 쓰기/)
  await act('art:fillword');await act('art:save');await act('art:gallery');await wait('S06')
  await p.keyboard.press('Escape');await wait('T03-5');await act('l:play:0');await wait('S03')
  assert.match(await p.innerText('h1'),/나뭇잎/)
  assert.equal(await p.locator('.sd-images button').count(),3)
  await act('sd:size');await snap('three');await act('sd:exit');await wait('T03-5')
  await p.selectOption('#tool-profile','B')
  await act('prep:preview');await wait('S01');await click('.sd-actions [data-act="sd:jump:S02"]');await wait('S02')
  assert.equal(await p.locator('.sd-options button').count(),2)
  await act('sd:menu');assert(!await p.locator('[data-act="sd:jump:S05"]').count())
  await act('sd:jump:S06');await wait('S06');assert(await p.isVisible('.sa-empty'))
  await act('sd:exit');await wait('T03-5')
  await click('[data-plan="pick"]');await click('[data-plan="color"]')
  await act('prep:preview');await wait('S01');assert(!await p.locator('[data-act="sd:jump:S02"]').count())
  await act('sd:exit');await wait('T03-5');await p.selectOption('#tool-profile','A')
  await act('prep:preview');await jump('S06');assert.equal(await p.locator('.sa-work').count(),1)
  await act('sd:exit');await wait('T03-5')
  await p.reload();await wait('T03-5');await act('prep:preview');await jump('S06')
  assert(await p.isVisible('.sa-empty'));await act('sd:exit')
  await click('a.role-hop');await wait('P01');await click('a.role-hop');await wait('T07-1')
  await p.close()
  console.log('✓',w)
 }
 assert.deepEqual(errors,[])
 console.log('Passed',out)
 }finally{await b.close()}
})()
