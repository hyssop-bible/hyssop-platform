// Save the same page before and after a role edit in one offline session.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const dir=process.argv[2]||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'hyssop-compare-'))
const url=pathToFileURL(path.join(root,'우슬초 통합 플랫폼.html')).href
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'})
 try{
  for(const w of [1440,390]){
   const p=await b.newPage({offline:true,viewport:{width:w,height:w===1440?956:870},hasTouch:w<500,isMobile:w<500})
   p.setDefaultTimeout(4000)
   const act=a=>p.locator('[data-act="'+a+'"]:visible').first().click()
   const wait=k=>p.waitForSelector('main[data-route="'+k+'"]')
   const snap=async(k,full=false)=>{
    await p.mouse.move(0,0);await p.waitForSelector('#toast.show',{state:'hidden'})
    await p.screenshot({path:path.join(dir,k+'-'+w+'.png'),fullPage:full,animations:'disabled'})
   }
   for(const [role,menus,name] of [['T',['T04','T06'],'teacher'],['P',['P04'],'parent'],['S',['S05'],'student']]){
    for(const stage of ['before','after']){
     await p.goto(url);await p.evaluate(()=>{for(const store of [localStorage,sessionStorage])for(const k of Object.keys(store))if(k.startsWith('hyssop.platform.v8.'))store.removeItem(k)});await p.reload();await wait('login')
     await p.click('[data-demo="admin"]');await p.click('#login-submit');await wait('A01')
     await p.evaluate(()=>location.hash='A03');await wait('A03')
     await act('ad:role:'+role)
     if(stage==='after'){
      for(const menu of menus)await act('ad:toggle:'+menu)
      if(w===1440&&role==='P')await snap('settings')
     }
     await act('ad:open:'+role+':A');await wait(role+'01')
     if(stage==='before')await snap('color-'+name)
     if(role==='S'){await act('sd:jump:S02');await wait('S02')}
     await snap(stage+'-'+name,w===390&&role!=='S')
     assert.equal(await p.locator(role==='T'?'a[href="#T06"]':role==='P'?'a[href="#P04"]':'[data-act="sd:start:music"]').count()>0,stage==='before')
    }
   }
   await p.close()
  }
  console.log('Before & after captured',dir)
 }finally{await b.close()}
})()
