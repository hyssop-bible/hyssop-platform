const studentMedia=(()=>{
 let selected='',audio=null,frame=0,owner='',playing=false
 let looping=false,volume=.65,muted=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const allowed=kind=>['video','music'].includes(kind)&&studentAllows(kind)
 const duration=()=>selected==='video'&&!isTeamTwo?5.175:24
 const title=kind=>kind==='video'?(isTeamTwo?currentLessonName:'목자와 양'):'평온한 들판'
 const format=seconds=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`
 const sheep=(x,y,size,cls='')=>`<g transform="translate(${x} ${y}) scale(${size})"><g class="${cls}">
   <ellipse cx="0" cy="33" rx="42" ry="7" fill="#aabd80"/>
   <g stroke="#6e6960" stroke-width="6" stroke-linecap="round"><path d="M-19 10v20M12 10v20"/></g>
   <path d="M-29 15C-48 6-42-12-31-16C-34-32-13-40-3-28C11-43 30-34 29-19C48-17 52 5 34 15C20 28-10 26-29 15Z" fill="#fffdfa" stroke="#d9d6c7" stroke-width="2"/>
   <ellipse cx="34" cy="-11" rx="16" ry="17" fill="#d3af91"/>
   <path d="M25-25Q8-31 18-15M38-25Q56-31 50-15" fill="#dbbba0" stroke="#b48f72" stroke-width="2" stroke-linecap="round"/>
   <path d="M22-25Q34-38 46-25Q32-16 22-25" fill="#fffdfa"/>
   <circle cx="39" cy="-12" r="2.4" fill="#493e36"/><path d="M38-3q4 3 8-1" stroke="#7d6250" stroke-width="1.7" fill="none" stroke-linecap="round"/>
 </g></g>`
 const story=[
  ['열두 지파의 장막','이스라엘 열두 지파가 장막을 쳤어요.'],
  ['장막들 한가운데 있는 성막','사람들이 사는 장막 가운데 성막이 있었어요.'],
  ['펼친 성경책','예수님이 우리 가운데 오셨어요.']
 ]
 const storyScene=()=>`<div class="sm-story" role="img" aria-label="열두 지파의 장막과 성막">
   ${teamTwoArt}<div class="sm-bible">${teamTwoWord}</div>
  </div>`
 function showStory(time,caption){
  const scene=document.querySelector('.sm-player .sm-story')
  if(!scene)return
  const index=time<8?0:time<16?1:2
  if(scene.dataset.step!==String(index)){
   scene.dataset.step=String(index)
   scene.setAttribute('aria-label',story[index][0])
   caption.textContent=story[index][1]
  }
  scene.classList.toggle('sm-still',reduced)
 }
 const scene=()=>isTeamTwo?storyScene():`<svg viewBox="0 0 640 360" role="img" aria-label="푸른 들판에 함께 있는 목자와 양 두 마리">
  <rect width="640" height="360" fill="#e7f0f6"/>
  <circle cx="529" cy="65" r="35" fill="#eed581"/>
  <g class="sm-cloud" fill="#fff"><path d="M55 65Q43 52 65 48Q68 24 93 30Q109 29 116 47Q147 39 150 65Z"/><path d="M350 59Q345 45 365 44Q368 24 387 29Q410 26 414 44Q435 43 432 59Z"/></g>
  <path d="M0 198Q100 115 238 179Q388 95 640 177V360H0Z" fill="#dce7bd"/>
  <path d="M0 238Q121 186 249 234Q431 154 640 213V360H0Z" fill="#b4c672"/>
  <path d="M0 286Q167 226 318 290Q471 223 640 252V360H0Z" fill="#e2ebc9"/>
  <g stroke="#91a864" fill="none" stroke-width="3" stroke-linecap="round"><path d="M52 302l7-14M65 307l-2-17M547 306l7-17M560 304l9-10M203 330l3-14M208 330l10-10"/></g>
  <g class="sm-shepherd" transform="translate(241 145)">
   <ellipse cx="0" cy="135" rx="59" ry="9" fill="#aabd80"/>
   <path d="M-24 110v25M22 110v25" stroke="#604f40" stroke-width="10" stroke-linecap="round"/>
   <path d="M-29 20Q-44 68-48 112Q0 129 49 112L26 20Z" fill="#7c9362" stroke="#526d43" stroke-width="3"/>
   <path d="M-22 26Q-40 57-32 105M21 29Q33 72 27 118" fill="none" stroke="#a3b77b" stroke-width="3"/>
   <path d="M-18 15Q-31 9-33-13Q-39-34-18-46Q8-61 24-38Q39-23 30-2L20 17Z" fill="#725845"/>
   <ellipse cx="0" cy="-11" rx="27" ry="32" fill="#d6ad8d"/>
   <path d="M-27-22Q-30-49 0-48Q35-43 29-17Q19-29-6-26L-24-15Z" fill="#6d5948"/>
   <path d="M-12 7Q0 18 12 7" stroke="#8e674d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
   <circle cx="-10" cy="-12" r="2.8" fill="#40352e"/><circle cx="12" cy="-12" r="2.8" fill="#40352e"/>
   <path d="M25 37Q40 57 54 46" stroke="#7c9362" stroke-width="19" fill="none" stroke-linecap="round"/>
   <path d="M26 35Q49 41 57 37" stroke="#d6ad8d" stroke-width="10" fill="none" stroke-linecap="round"/>
   <path d="M64 134V9Q64-10 82-10Q97-7 92 8" stroke="#806145" stroke-width="7" stroke-linecap="round" fill="none"/>
  </g>
  ${sheep(383,250,1.14,'sm-sheep-one')}${sheep(481,280,.82,'sm-sheep-two')}
 </svg>`
 const musicArt=()=>`<svg viewBox="0 0 640 360" role="img" aria-label="햇살 비치는 잔잔한 들판과 음표">
  <rect width="640" height="360" fill="#eaf0d8"/><circle cx="480" cy="78" r="44" fill="#eed581"/>
  <path d="M0 222Q150 123 320 194Q459 128 640 200V360H0Z" fill="#c9d99b"/>
  <path d="M0 266Q167 183 320 252Q470 195 640 239V360H0Z" fill="#a9bd73"/>
  <g fill="#49652f" stroke="#49652f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
   <ellipse cx="258" cy="193" rx="24" ry="17" transform="rotate(-18 258 193)"/><path d="M279 187V102l90-20v78M281 123l88-20" fill="none"/>
   <ellipse cx="348" cy="166" rx="24" ry="17" transform="rotate(-18 348 166)"/>
  </g>
 </svg>`
 const card=kind=>`<button class="sm-choice" type="button" aria-label="${title(kind)}, ${kind==='video'?'영상 보기':studentActivities.music}" data-act="sm:open:${kind}">
   <span class="sm-picture">${kind==='video'?scene():musicArt()}</span>
   <span class="sm-choice-copy"><strong>${title(kind)}</strong><span>${kind==='video'?(isTeamTwo?'그림 이야기 · 0:24':'영상 보기 · 0:05'):studentActivities.music+' · 0:24'}</span></span>
   <span class="sm-next" aria-hidden="true">›</span></button>`
 const control=(label,action,classes='',state='')=>`<button class="sm-control ${classes}" type="button" data-act="sm:${action}" ${state}>${label}</button>`
 function view(){
  if(!allowed(selected)){leave();selected=''}
  if(!selected){
   const choices=['video','music'].filter(allowed)
   return `<section class="sm-media"><h1>${PAGES.S05}</h1>${isTeamTwo?'<p>성막 그림 이야기를 보거나 편안한 음악을 들어요.</p>':''}${choices.length?`<div class="sm-choices">${choices.map(card).join('')}</div>`:
   `<p>오늘 준비된 영상과 음악이 없어요.</p>${control('오늘 말씀 보기','word','sm-primary')}`}</section>`
  }
  const isVideo=selected==='video'
  const length=duration()
  return `<section class="sm-media sm-player">
   <div class="sm-heading"><h1>${title(selected)}</h1>${control('목록 보기','list')}</div>
   <div class="sm-stage ${isVideo?'sm-video-stage':'sm-music-stage'}">${isVideo?scene():musicArt()}</div>
   ${isVideo?`<p class="sm-caption" id="smCaption">${isTeamTwo?story[0][1]:"나는 선한 목자라."}</p>`:''}
   <audio id="smAudio" preload="metadata" aria-label="${title(selected)}" src="${isVideo&&!isTeamTwo?CLIPS.lamb:MUSIC}"></audio>
   <div class="sm-seek">
    <span aria-hidden="true" id="smTime">0:00</span>
    <input type="range" id="smSeek" aria-label="재생 위치" aria-valuetext="0초" min="0" max="${length}" value="0" step="0.1">
    <span aria-hidden="true" id="smDuration">${format(length)}</span>
   </div>
   <div class="sm-transport" role="group" aria-label="재생 조작">
    ${control(isVideo?'영상 재생':'음악 재생','play','sm-primary','id="smPlay"')}
    ${control('정지','stop','')}
    ${control(isVideo?'처음부터 다시 보기':'처음부터 다시 듣기','restart','')}
   </div>
   <div class="sm-preferences" role="group" aria-label="재생 설정">
    ${control('반복 재생','loop','sm-toggle',`aria-pressed="${looping}" id="smLoop"`)}
    ${control('소리 끄기','mute','sm-toggle',`aria-pressed="${muted}" id="smMute"`)}
    <label class="sm-volume"><span>음량</span><input id="smVolume" type="range" aria-label="음량" min="0" max="1" value="${volume}" step=".05"></label>
    ${isVideo?control('움직임 줄이기','motion','sm-toggle',`aria-pressed="${reduced}" id="smMotion"`):''}
   </div>
   <p class="sm-status" id="smStatus" role="status"></p>
  </section>`
 }
 function setPressed(id,value){
  document.getElementById(id)?.setAttribute('aria-pressed',String(value))
 }
 function setPlaying(value){
  playing=value
  const play=document.getElementById('smPlay')
  if(play){
   play.textContent=value?'잠깐 멈추기':selected==='video'?'영상 재생':'음악 재생'
   play.setAttribute('aria-label',play.textContent)
  }
 }
 function update(){
  if(!audio)return
  const seek=document.getElementById('smSeek')
  if(!seek)return
  const time=audio.currentTime||0
  seek.value=String(time)
  seek.setAttribute('aria-valuetext',`${Math.round(time)}초`)
  document.getElementById('smTime').textContent=format(time)
  if(selected==='video'){
   const caption=document.getElementById('smCaption')
   if(isTeamTwo)return showStory(time,caption)
   const text=time<1.6?'나는 선한 목자라.':'목자가 양을 돌보듯이 예수님은 우리를 사랑하세요.'
   if(caption.textContent!==text)caption.textContent=text
   const cloud=document.querySelector('.sm-player .sm-cloud')
   const sheepOne=document.querySelector('.sm-player .sm-sheep-one')
   const sheepTwo=document.querySelector('.sm-player .sm-sheep-two')
   const motion=reduced?0:time
   cloud.style.transform=`translateX(${motion*3}px)`
   sheepOne.style.transform=`translate(${-motion*1.8}px,${Math.sin(motion*2)*.8}px)`
   sheepTwo.style.transform=`translate(${-motion*1.1}px,${Math.sin(motion*1.8)*1.2}px)`
  }
 }
 function tick(){
  update()
  frame=playing?requestAnimationFrame(tick):0
 }
 function stop(reset=false){
  if(audio){
   audio.pause()
   if(reset){try{audio.currentTime=0}catch{}}
  }
  cancelAnimationFrame(frame)
  frame=0
  setPlaying(false)
  update()
 }
 function mount(){
  const next=document.getElementById('smAudio')
  if(!next){leave();return}
  if(audio===next)return
  if(audio){
   audio.pause()
   cancelAnimationFrame(frame)
   frame=0
  }
  if(owner!==studentKey()){
   owner=studentKey()
   looping=false;volume=.65;muted=false
   reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  audio=next
  audio.loop=looping
  audio.volume=volume
  audio.muted=muted
  setPlaying(false)
  setPressed('smLoop',looping);setPressed('smMute',muted);setPressed('smMotion',reduced)
  const vol=document.getElementById('smVolume')
  vol.value=String(volume)
  vol.setAttribute('aria-valuetext',Math.round(volume*100)+'%')
  vol.addEventListener('input',()=>{
   volume=Number(vol.value)
   audio.volume=volume
   vol.setAttribute('aria-valuetext',Math.round(volume*100)+'%')
  })
  const seek=document.getElementById('smSeek')
  seek.addEventListener('input',()=>{
   try{audio.currentTime=Number(seek.value)}catch{}
   update()
  })
  audio.addEventListener('loadedmetadata',()=>{
   if(audio!==next)return
   const total=audio.duration
   if(Number.isFinite(total)&&total>0){
    seek.max=String(total)
    document.getElementById('smDuration').textContent=format(total)
   }
  })
  audio.addEventListener('play',()=>{
   if(audio!==next)return
   if(!allowed(selected)||owner!==studentKey()){stop(true);return}
   setPlaying(true)
   cancelAnimationFrame(frame)
   tick()
  })
  audio.addEventListener('pause',()=>{
   if(audio!==next||!audio.paused)return
   cancelAnimationFrame(frame)
   frame=0
   setPlaying(false)
   update()
  })
  audio.addEventListener('ended',()=>{
   if(audio!==next)return
   setPlaying(false)
   update()
  })
  audio.addEventListener('error',()=>{
   if(audio!==next)return
   stop()
   document.getElementById('smStatus').textContent='재생할 수 없어요. 다시 눌러 보세요.'
  })
  update()
 }
 function start(restart=false){
  if(!audio||!allowed(selected)||owner!==studentKey())return
  if(restart||audio.ended){try{audio.currentTime=0}catch{}}
  document.getElementById('smStatus').textContent=''
  const current=audio
  const promise=current.play()
  promise?.catch(error=>{
   if(audio===current&&error.name!=='AbortError'){
    setPlaying(false)
    document.getElementById('smStatus').textContent='재생할 수 없어요. 다시 눌러 보세요.'
   }
  })
 }
 function leave(){
  if(audio){
   const previous=audio
   audio=null
   previous.pause()
   try{previous.currentTime=0}catch{}
  }
  cancelAnimationFrame(frame)
  frame=0
  playing=false
 }
 function open(kind){
  leave()
  selected=allowed(kind)?kind:''
 }
 function act(action){
  if(action.startsWith('sm:open:')){
   open(action.split(':')[2])
   render()
   document.querySelector('.sm-media h1')?.setAttribute('tabindex','-1')
   document.querySelector('.sm-media h1')?.focus()
   return
  }
  if(action==='sm:list'){open('');render();return}
  if(action==='sm:word'){leave();go('S01');return}
  if(!audio||!allowed(selected)||owner!==studentKey()){leave();return}
  switch(action){
   case 'sm:play': if(playing||!audio.paused)stop();else start();break
   case 'sm:stop': stop(true);break
   case 'sm:restart': start(true);break
   case 'sm:loop': looping=!looping;audio.loop=looping;setPressed('smLoop',looping);break
   case 'sm:mute': muted=!muted;audio.muted=muted;setPressed('smMute',muted);break
   case 'sm:motion': reduced=!reduced;setPressed('smMotion',reduced);update();break
  }
 }
 return {view,act,mount,leave,open}
})()
