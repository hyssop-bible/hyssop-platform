const studioUI=(()=>{
  const colors=[
    ['#f08d6d','주황'], ['#eed581','노랑'], ['#b4c672','연두'],
    ['#a3b9d1','하늘'], ['#c1a4c2','보라'], ['#a77855','갈색']
  ]
  const regions=isTeamTwo?[
    ['roof','지붕'], ['wall','벽'], ['curtain','휘장'], ['door','입구'], ['court','울타리'], ['ground','땅'], ['sun','해']
  ]:[
    ['sun','해'], ['grass','풀'], ['body','양털'], ['wool','머리털'],
    ['face','얼굴'], ['ear','귀'], ['leg','다리'], ['bell','방울'], ['flower','꽃']
  ]
  const modeName={color:'색칠하기',trace:'따라 쓰기'}
  const blank=()=>({
    color:{fills:{},previous:null,ink:0,erase:false},
    trace:{ops:[],previous:null,ink:0,erase:false,word:''}
  })
  const profiles=new Map()
  let mounted=null,gesture=null,inkCanvas=null
  // Standalone activities and teacher previews keep their own in-memory galleries.
  const owner=()=>studentOnly||!integrated||studentUI.previewing()?'':classData.id('S')
  const canSave=()=>studentOnly||access.action('art:save')
  const profile=()=>{
    const author=owner()
    const key=author?'student:'+author+':'+studentKey():'preview:'+studentKey()
    if(!profiles.has(key))profiles.set(key,{mode:null,drafts:blank(),works:[],filter:'all'})
    return profiles.get(key)
  }
  const allowed=mode=>Object.hasOwn(modeName,mode)&&studentAllows(mode)
  const modeList=()=>Object.keys(modeName).filter(allowed)
  const getMode=()=>{
    const entry=profile()
    if(!allowed(entry.mode))entry.mode=null
    return entry.mode
  }
  const current=()=>profile().drafts[getMode()]
  const traceDraft=()=>{
    const draft=profile().drafts.trace
    if(draft.word!==studentWord()){
      profile().drafts.trace={...blank().trace,word:studentWord()}
    }
    return profile().drafts.trace
  }

  const rootKey=key=>'data.art.'+key+'.'
  const workKey=(key,author,id)=>rootKey(key)+author+'.'+id
  const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  const isColor=value=>colors.some(([color])=>color===value)
  // The PNG header includes the fixed 800 × 420 canvas dimensions.
  const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAyAAAAGk'
  function validWork(item,path){
    if(!item||typeof item.id!=='string'||!/^[a-f0-9]{32}$/.test(item.id)||
       typeof item.author!=='string'||!/^[a-z][a-z0-9_-]{3,23}$/.test(item.author)||
       !['A','B'].includes(item.key)||path!==workKey(item.key,item.author,item.id)||
       typeof item.name!=='string'||!item.name.trim()||item.name.length>20||/[<>&"']/.test(item.name)||
       typeof item.shared!=='boolean'||typeof item.date!=='string'||!Number.isFinite(Date.parse(item.date))||
       new Date(item.date).toISOString()!==item.date)return false
    if(item.mode==='color')return item.fills&&typeof item.fills==='object'&&!Array.isArray(item.fills)&&
      Object.entries(item.fills).every(([id,value])=>regions.some(([region])=>region===id)&&isColor(value))
    return item.mode==='trace'&&(isTeamTwo?['성막','말씀']:['목자','양']).includes(item.word)&&typeof item.image==='string'&&
      item.image.length<1900000&&item.image.startsWith(png)&&/^[A-Za-z0-9+/]+={0,2}$/.test(item.image.slice(png.length))
  }
  function readWork(path){
    const item=localDemo.read(path)
    return validWork(item,path)?item:null
  }
  // Supplying an author reads only that student's gallery. Other views see opt-ins only.
  function listWorks(key,author=''){
    const works=[],active=new Map()
    let failed=false
    try{
      for(const path of localDemo.keys(rootKey(key)+(author?author+'.':''))){
        try{
          const work=readWork(path)
          if(!work){failed=true;continue}
          if(work.key!==key||(author?work.author!==author:!work.shared))continue
          if(!active.has(work.author))active.set(work.author,classData.active(work.author,'S',key))
          if(active.get(work.author))works.push(work)
        }catch{failed=true}
      }
    }catch{failed=true}
    works.sort((a,b)=>b.date.localeCompare(a.date))
    return {works,failed}
  }
  function shared(key){
    if(studentOnly||!integrated||!['A','B'].includes(key))return []
    return listWorks(key).works.map(work=>({
      id:work.id,author:work.author,name:work.name,date:work.date,mode:work.mode,html:picture(work)
    }))
  }
  function openShared(key,id){
    const work=shared(key).find(item=>item.id===id)
    if(!work){toast('현재 볼 수 없는 작품입니다.');return false}
    dialog(work.name+'의 작품',
      `<div class="sa-preview">${work.html}<p>${esc(dateName(work.date))} · ${modeName[work.mode]}</p></div>`,
      btn('닫기','close','large'),'sa-art-dialog')
    modal.dataset.workId=id
    return true
  }

  function tabernacle(fills={},editable=false){
    const fill=name=>`fill="${isColor(fills[name])?fills[name]:'#fff'}" ${editable?`data-sa-region="${name}"`:''}`
    return `<svg class="sa-lamb" viewBox="0 0 460 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="울타리 안에 있는 성막 그림">
      <g stroke="#756856" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="382" cy="48" r="28" ${fill('sun')}/>
        <path d="M25 216l205-75 205 75-205 65z" ${fill('ground')}/>
        <path d="M25 195v21l205 65v-22zM435 195v21l-205 65v-22z" ${fill('court')}/>
        <path d="M28 195l110-40m185 0 109 40" fill="none" stroke-width="8" pointer-events="none"/>
        <path d="M105 105L230 63l125 42v108l-125 34-125-34z" ${fill('wall')}/>
        <path d="M230 64v182" fill="none" stroke="#a99b8c" pointer-events="none"/>
        <path d="M87 106L230 38l143 68-18 22-125-59-125 59z" ${fill('roof')}/>
        <path d="M147 133l65-22v112l-65-17z" ${fill('curtain')}/>
        <path d="M164 132l31-10v95l-31-8z" ${fill('door')}/>
        <path d="M250 140l78-26m-78 46 78-26m-78 52 78-26" fill="none" stroke="#a99b8c" pointer-events="none"/>
      </g>
    </svg>`
  }
  const colorArt=(fills={},editable=false)=>isTeamTwo?tabernacle(fills,editable):lamb(fills,editable)
  const colorLabel=isTeamTwo?'성막 색칠하기':'양 그림 색칠하기'
  const sampleFills=isTeamTwo?{roof:'#f08d6d',wall:'#eed581',curtain:'#c1a4c2',door:'#a3b9d1',court:'#a77855',ground:'#b4c672',sun:'#eed581'}:{body:'#b4c672',wool:'#fff',face:'#f08d6d',sun:'#eed581',grass:'#b4c672',flower:'#c1a4c2'}

  function lamb(fills={},editable=false){
    const fill=(name)=>`fill="${isColor(fills[name])?fills[name]:'#fff'}" ${editable?`data-sa-region="${name}"`:''}`
    return `<svg class="sa-lamb" viewBox="0 0 460 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="목장에 있는 양 그림">
      <g stroke="#756856" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 259q78-25 160-7t260 7" stroke="#b0bb93" fill="none"/>
        <circle cx="371" cy="54" r="27" ${fill('sun')}/>
        <path d="M362 248q-8-23-25-21 12 5 15 21-2-35 12-42 4 23 1 42 16-19 30-17l-17 17zM56 257q-4-22-17-26 17 0 20 16 0-27 12-30l-2 29q9-16 21-11l-12 22z" ${fill('grass')}/>
        <path d="M183 207v39q0 8 10 8h9q8 0 8-8v-38M278 206l4 41q1 7 9 7h9q9-1 8-9l-3-42" ${fill('leg')}/>
        <path d="M328 153q17-38 40-26 12 10-8 25-12 10-30 13" ${fill('body')}/>
        <path d="M156 166q-19-28 6-45-5-33 28-35 24-30 52-10 33-20 55 8 35-3 42 25 30 7 29 34 12 23-7 45-2 27-29 28-15 21-43 12-24 16-48 1-25 16-47-2-33 6-41-22-14-14-1-39z" ${fill('body')}/>
        <path d="M225 122q9-10 17-3m66 33q7 8 17-1m-92 44q-14 5-18-5" stroke="#d8cabb" fill="none" pointer-events="none"/>
        <path d="M111 104Q82 74 57 87 40 106 95 129M172 107q32-32 57-17 17 20-38 39" ${fill('ear')}/>
        <path d="M107 91q31-21 63 0 31 22 16 62-12 31-43 31-43 0-50-38-5-37 14-55z" ${fill('face')}/>
        <path d="M106 106q-22-2-23-23 2-19 23-20 12-24 41-16 25-11 37 8 29 3 26 24 1 25-25 27-17 7-29-8-10 15-26-1-10 13-24 9z" ${fill('wool')}/>
        <g pointer-events="none" stroke="none" fill="#463b30">
          <circle cx="118" cy="134" r="4"/><circle cx="168" cy="134" r="4"/>
          <path d="M136 145q7-5 14 0l-7 8z"/>
        </g>
        <path d="M143 151v7m-12 0q5 10 12 0 7 10 12 0" fill="none" pointer-events="none"/>
        <path d="M133 183q32 7 55-17" stroke="#f08d6d" stroke-width="7" fill="none" pointer-events="none"/>
        <circle cx="155" cy="185" r="11" ${fill('bell')}/>
        <path d="M96 258v-39m0 25-10-9m10 8 13-12" stroke="#91a864" fill="none" pointer-events="none"/>
        <path d="M96 225q-28-3-24-22 1-13 16-11 2-14 17-10 11 4 11 17 15 6 7 18-7 14-27 8z" ${fill('flower')}/>
        <circle cx="98" cy="205" r="6" fill="#eed581" pointer-events="none"/>
      </g>
    </svg>`
  }

  const button=(label,action,extra='',symbol='')=>btn(label,`art:${action}`,`large ${extra}`,symbol)
  const actionButtons=()=>`<div class="sa-actions">
    <button type="button" class="hy-btn secondary large" data-act="art:undo" ${current()?.previous===null?'disabled':''}>되돌리기</button>
    ${button('모두 지우기','clear','secondary')}
    ${canSave()?button('내 작품에 담기','save'):''}
  </div>`
  function palette(){
    const state=current()
    return `<div class="sa-tools" role="group" aria-label="그리기 도구">
      ${colors.map(([color,name],i)=>`<button type="button" class="sa-color" data-act="art:ink:${i}" aria-pressed="${state.ink===i&&!state.erase}">
        <span class="sa-swatch" style="background:${color}" aria-hidden="true"></span><span>${name}</span>
      </button>`).join('')}
      <button type="button" class="sa-color sa-erase" data-act="art:eraser" aria-pressed="${state.erase}">지우개</button>
    </div>`
  }
  function chooser(){
    const modes=modeList()
    if(!modes.length)return `<p class="sa-info">오늘은 말씀 그림을 함께 봐요.</p>${btn('말씀 보기','art:home','large')}`
    return `<div class="sa-choose">${modes.map(mode=>`<button type="button" class="sa-mode" data-act="art:mode:${mode}">
      ${mode==='color'?colorArt(sampleFills):`<span class="sa-letter" aria-hidden="true">${esc(studentWord())}</span>`}
      <strong>${mode==='color'?colorLabel:esc(studentWord())+' 글자 따라 쓰기'}</strong>
    </button>`).join('')}</div>`
  }
  function editor(mode){
    if(mode==='trace')traceDraft()
    return `<div class="sa-editor">
      <div class="sa-editor-intro">
        <h1>${mode==='color'?colorLabel:esc(studentWord())+' 따라 쓰기'}</h1>
        ${modeList().length>1?button('활동 고르기','choose','secondary'):''}
      </div>
      <p class="sa-prompt">${mode==='color'?'색을 고르고 그림을 눌러요.':'글자를 따라 천천히 그려요.'}</p>
      <div class="sa-workarea">
        <div class="sa-drawing" id="sa-drawing">
          ${mode==='color'?colorArt(current().fills,true):`<canvas id="sa-canvas" width="800" height="420" role="img" aria-label="${esc(current().word)} 글자 따라 쓰기 그림"></canvas>`}
        </div>
        ${palette()}
      </div>
      <div class="sa-alternate">
        ${mode==='color'? `<details class="sa-regions"><summary>버튼으로 색칠하기</summary><div class="sa-region-buttons" role="group" aria-label="색칠할 부분">${regions.map(([id,label])=>`<button type="button" class="hy-btn secondary large" data-act="art:region:${id}" aria-label="${label} 색칠하기">${label}</button>`).join('')}</div></details>` : button('글자에 색 입히기','fillword','secondary')}
      </div>
      <p id="sa-status" class="sa-status" role="status" aria-live="polite"></p>
      ${actionButtons()}
    </div>`
  }
  function studio(){
    const mode=getMode()
    return `<section class="sa-shell">${mode?editor(mode):'<h1>색칠과 따라 쓰기</h1>'+chooser()}</section>`
  }
  function dateName(date){
    return new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric'}).format(new Date(date))
  }
  function picture(work,preview=false){
    return work.mode==='color'?colorArt(work.fills):`<img src="${esc(work.image)}" alt="${esc(work.word)} 따라 쓰기 작품" ${preview?'class="sa-full-art"':'loading="lazy"'}>`
  }
  const shareLabel=shown=>shown?'가족과 선생님도 볼 수 있어요.':'나만 볼 수 있어요.'
  function gallery(){
    const entry=profile(),author=owner()
    const {works:all,failed}=author?listWorks(studentKey(),author):entry
    const filters=[['all','모두'],['color','색칠'],['trace','따라 쓰기']]
      .filter(([id])=>id==='all'||allowed(id)||all.some(work=>work.mode===id))
    if(!filters.some(([id])=>id===entry.filter))entry.filter='all'
    const filter=entry.filter
    const works=filter==='all'?all:all.filter(work=>work.mode===filter)
    const groups=works.reduce((map,work)=>{
      const day=dateName(work.date)
      if(!map.has(day))map.set(day,[])
      map.get(day).push(work)
      return map
    },new Map())
    return `<section class="sa-shell"><h1>내 작품</h1>
      ${failed?'<p role="alert">불러오지 못한 작품이 있어요. 선생님께 알려 주세요.</p>':''}
      ${all.length?`<div class="sa-filter" role="group" aria-label="작품 종류">
        ${filters.map(([id,label])=>`<button type="button" data-act="art:filter:${id}" class="hy-btn secondary large" aria-pressed="${id===filter}">${label}</button>`).join('')}
      </div>`:''}
      ${works.length?[...groups].map(([date,items])=>`<section class="sa-day"><h2>${esc(date)}</h2><div class="sa-works">${items.map(work=>`<button type="button" class="sa-work" data-act="art:work:${work.id}">
        <div class="sa-thumbnail">${picture(work)}</div><strong>${modeName[work.mode]}</strong>
        ${author?`<span class="sa-visibility">${shareLabel(work.shared)}</span>`:''}<span>크게 보기</span>
      </button>`).join('')}</div></section>`).join(''):`<div class="sa-empty"><p>${all.length?'이 활동의 작품이 없어요.':'아직 작품이 없어요.'}</p>${modeList().length?button('그림 그리러 가기','start'):button('말씀 보기','home')}</div>`}
    </section>`
  }
  function view(id){return id==='S06'?gallery():studio()}

  function describeColor(){
    const draft=current()
    return draft.erase?'지우개':colors[draft.ink][1]
  }
  function announce(message){
    const status=$('#sa-status')
    if(status)status.textContent=message
  }
  function refresh(){
    const mode=getMode(),state=current()
    if(!mode||!state)return
    $$('[data-act^="art:ink:"]').forEach((el,i)=>el.setAttribute('aria-pressed',String(state.ink===i&&!state.erase)))
    $('[data-act="art:eraser"]')?.setAttribute('aria-pressed',String(state.erase))
    const undo=$('[data-act="art:undo"]')
    if(undo)undo.disabled=state.previous===null
    if(mode==='color'){
      $$('#sa-drawing [data-sa-region]').forEach(el=>el.setAttribute('fill',state.fills[el.dataset.saRegion]||'#fff'))
    }else drawTrace()
  }
  function paintRegion(id,record=true){
    if(!regions.some(([key])=>key===id)||getMode()!=='color')return false
    const state=current()
    const next=state.erase?undefined:colors[state.ink][0]
    if(state.fills[id]===next)return false
    if(record)state.previous={...state.fills}
    if(state.erase)delete state.fills[id];else state.fills[id]=next
    refresh()
    announce(regions.find(([key])=>key===id)[1]+(state.erase?' 지웠어요.':' 색칠했어요.'))
    return true
  }

  const guideFont=word=>`700 ${word.length>1?220:270}px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`
  function glyph(ctx,word,color){
    ctx.save()
    ctx.font=guideFont(word)
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillStyle=color
    if(color==='#e5e8df'){
      ctx.strokeStyle='#70816b';ctx.lineWidth=6;ctx.lineJoin='round'
      ctx.strokeText(word,400,225)
    }
    ctx.fillText(word,400,225)
    ctx.restore()
  }
  function stroke(ctx,op){
    ctx.save()
    ctx.globalCompositeOperation=op.erase?'destination-out':'source-over'
    ctx.strokeStyle=op.color
    ctx.fillStyle=op.color
    if(op.type==='word')glyph(ctx,op.word,op.color)
    else if(op.points.length){
      ctx.lineWidth=op.erase?45:23
      ctx.lineJoin='round'
      ctx.lineCap='round'
      const [first,...rest]=op.points
      if(!rest.length){
        ctx.beginPath();ctx.arc(first.x,first.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill()
      }else{
        ctx.beginPath();ctx.moveTo(first.x,first.y)
        rest.forEach(point=>ctx.lineTo(point.x,point.y))
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  function drawTrace(){
    const canvas=$('#sa-canvas')
    if(!canvas)return
    const state=current(),ctx=canvas.getContext('2d')
    if(!ctx)return
    if(!inkCanvas){
      inkCanvas=document.createElement('canvas')
      inkCanvas.width=800;inkCanvas.height=420
    }
    const ink=inkCanvas.getContext('2d')
    ink.clearRect(0,0,800,420)
    state.ops.forEach(op=>stroke(ink,op))
    ctx.clearRect(0,0,800,420)
    ctx.fillStyle='#fff';ctx.fillRect(0,0,800,420)
    glyph(ctx,state.word,'#e5e8df')
    ctx.drawImage(inkCanvas,0,0)
  }
  const pointerPoint=(el,event)=>{
    const box=el.getBoundingClientRect()
    return {x:(event.clientX-box.left)*800/box.width,y:(event.clientY-box.top)*420/box.height}
  }
  function pointerStart(event){
    if(gesture||event.button!==0||!event.isPrimary)return
    const mode=getMode()
    if(!mode)return
    const el=event.currentTarget,state=current()
    if(mode==='color'){
      const id=event.target.closest('[data-sa-region]')?.dataset.saRegion
      if(!id)return
      const undo={...state.fills}
      gesture={id:event.pointerId,el,state,mode,undo,changed:false}
      if(paintRegion(id,false)){state.previous=undo;gesture.changed=true;refresh()}
    }else{
      state.previous=state.ops.slice()
      const op={type:'stroke',color:colors[state.ink][0],erase:state.erase,points:[pointerPoint(el,event)]}
      state.ops.push(op)
      gesture={id:event.pointerId,el,state,mode,op}
      refresh()
    }
    event.preventDefault()
    el.setPointerCapture(event.pointerId)
  }
  function pointerMove(event){
    if(gesture?.id!==event.pointerId)return
    event.preventDefault()
    if(gesture.mode==='color'){
      const region=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-sa-region]')
      if(region&&gesture.el.contains(region)&&paintRegion(region.dataset.saRegion,false)){
        if(!gesture.changed){gesture.state.previous=gesture.undo;gesture.changed=true}
        refresh()
      }
    }else{
      gesture.op.points.push(pointerPoint(gesture.el,event));drawTrace()
    }
  }
  function pointerEnd(event){
    if(gesture?.id!==event.pointerId)return
    gesture=null
  }
  function mount(){
    leave()
    const el=$('#sa-canvas')||$('#sa-drawing .sa-lamb')
    if(!el)return
    mounted=el
    el.addEventListener('pointerdown',pointerStart)
    el.addEventListener('pointermove',pointerMove)
    el.addEventListener('pointerup',pointerEnd)
    el.addEventListener('pointercancel',pointerEnd)
    el.addEventListener('lostpointercapture',pointerEnd)
    refresh()
  }
  function leave(){
    const active=gesture
    gesture=null
    inkCanvas=null
    if(active?.el.hasPointerCapture(active.id))active.el.releasePointerCapture(active.id)
    if(!mounted)return
    mounted.removeEventListener('pointerdown',pointerStart)
    mounted.removeEventListener('pointermove',pointerMove)
    mounted.removeEventListener('pointerup',pointerEnd)
    mounted.removeEventListener('pointercancel',pointerEnd)
    mounted.removeEventListener('lostpointercapture',pointerEnd)
    mounted=null
  }
  function open(mode){
    profile().mode=allowed(mode)?mode:null
  }
  function reset(mode){
    const state=profile()
    state.drafts[mode]=blank()[mode]
    state.mode=mode
  }
  const shareAction=shown=>shown?'unshare':'share'
  const shareButton=shown=>shown?'보여주기 취소':'가족과 선생님께 보여주기'
  function showWork(work,saved=false){
    const buttons=`${button('닫기','close','secondary')}${allowed(work.mode)?button('다시 시작하기','restart:'+work.mode,'secondary'):''}${saved?button('내 작품 보기','gallery'):''}`
    const sharing=work.author?`<div class="sa-sharing">
      <p id="sa-visibility" role="status">${shareLabel(work.shared)}</p>
      ${work.shared||canSave()?button(shareButton(work.shared),shareAction(work.shared)+':'+work.id,'secondary sa-share'):''}
      <p class="sa-warning" role="alert"></p>
    </div>`:''
    dialog(saved?'작품에 담았어요!':'내 작품 크게 보기',
      `<div class="sa-preview">${picture(work,true)}<p>${esc(dateName(work.date))} · ${modeName[work.mode]}</p></div>${sharing}`,
      buttons,'sa-art-dialog')
  }
  function updateSharing(id,shown){
    const author=owner(),key=studentKey(),control=$('dialog[open] .sa-share')
    if(!author||!access.allowed('S06')||!classData.active(author,'S',key)||
      (shown&&!canSave())||control?.dataset.act!=='art:'+shareAction(!shown)+':'+id)return
    const warning=$('.sa-sharing .sa-warning')
    try{
      const path=workKey(key,author,id),work=readWork(path)
      if(!work){warning.textContent='작품을 찾지 못했어요. 내 작품을 다시 열어 주세요.';return}
      localDemo.write(path,{...work,shared:shown})
    }catch{
      warning.textContent='바꾸지 못했어요. 선생님께 브라우저 저장 공간을 확인해 달라고 해 주세요.'
      return
    }
    warning.textContent=''
    $('#sa-visibility').textContent=shareLabel(shown)
    const label=$(`[data-act="art:work:${id}"] .sa-visibility`)
    if(label)label.textContent=shareLabel(shown)
    if(!shown&&!canSave()){
      control.remove()
      $('[data-act="art:close"]')?.focus()
    }else{
      control.dataset.act='art:'+shareAction(shown)+':'+id
      control.textContent=shareButton(shown)
    }
  }
  function save(){
    const state=current(),mode=getMode(),author=owner(),key=studentKey()
    if(!state||!mode||!canSave()||route!=='S04')return
    const work={mode,date:new Date().toISOString()}
    try{
      work.id=newId()
      if(mode==='color')work.fills={...state.fills}
      else{
        const canvas=$('#sa-canvas')
        if(!canvas)return
        drawTrace();work.image=canvas.toDataURL('image/png');work.word=state.word
      }
      if(author){
        const path=workKey(key,author,work.id)
        Object.assign(work,{key,author,name:classData.name('S'),shared:false})
        if(!validWork(work,path)||!classData.active(author,'S',key)){
          announce('작품을 담지 못했어요. 선생님께 알려 주세요.');return
        }
        localDemo.write(path,work)
      }else profile().works.unshift(work)
    }catch(error){
      announce(error.name==='QuotaExceededError'?'저장 공간이 부족해요. 이 화면을 그대로 두고 선생님께 알려 주세요.':'담지 못했어요. 브라우저의 저장 설정을 선생님과 확인해 주세요.')
      return
    }
    announce('')
    showWork(work,true)
  }
  function act(action){
    const [,name,value]=String(action).split(':')
    const entry=profile(), mode=getMode(),state=current()
    switch(name){
      case 'mode': if(allowed(value)){open(value);render()} break
      case 'choose':entry.mode=null;render();break
      case 'start':entry.mode=null;go('S04');break
      case 'home':go('S01');break
      case 'ink':
        if(!state||!colors[Number(value)])break
        state.ink=Number(value);state.erase=false;refresh();announce(describeColor()+' 선택');break
      case 'eraser':if(state){state.erase=!state.erase;refresh();announce(describeColor()+' 선택')} break
      case 'region':paintRegion(value);break
      case 'undo':
        if(!state||state.previous===null)break
        if(mode==='color')state.fills=state.previous;else state.ops=state.previous
        state.previous=null;refresh();announce('한 번 되돌렸어요.');break
      case 'clear':
        if(!state)break
        if(mode==='color'){
          if(!Object.keys(state.fills).length)break
          state.previous={...state.fills};state.fills={}
        }else{
          if(!state.ops.length)break
          state.previous=state.ops.slice();state.ops=[]
        }
        refresh();announce('그림을 지웠어요.');break
      case 'fillword':
        if(mode!=='trace')break
        state.previous=state.ops.slice()
        state.ops.push({type:'word',word:state.word,color:colors[state.ink][0],erase:state.erase})
        refresh();announce(state.erase?'글자 색을 지웠어요.':'글자에 색을 입혔어요.');break
      case 'save':save();break
      case 'share':case 'unshare':updateSharing(value,name==='share');break
      case 'gallery':closeDialog();entry.filter='all';go('S06');break
      case 'close':closeDialog();break
      case 'filter':if(value==='all'||Object.hasOwn(modeName,value)){entry.filter=value;render()}break
      case 'work':{
        if(route!=='S06'||(!studentOnly&&!access.allowed('S06'))||!/^[a-f0-9]{32}$/.test(value))break
        const author=owner()
        try{
          const work=author?readWork(workKey(studentKey(),author,value)):entry.works.find(item=>item.id===value)
          if(work&&(!author||classData.active(author,'S',studentKey())))showWork(work)
          else toast('작품을 찾지 못했어요.')
        }catch{toast('작품을 불러오지 못했어요.')}
        break
      }
      case 'restart':
        if(allowed(value)){closeDialog();reset(value);go('S04')}
        break
    }
  }
  return {view,act,mount,leave,open,shared,openShared}
})()
