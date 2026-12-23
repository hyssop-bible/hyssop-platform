const studentIds=['S01','S02','S03','S04','S05','S06']
const studentSymbols=['House','LayoutGrid','Pointer','Brush','Play','Images']
const studentPlans={
 A:{pick:true,color:true,trace:true,video:true,music:true,choices:2,first:0,word:isTeamTwo?'성막':'목자',large:false,guided:false},
 B:{pick:true,color:true,trace:false,video:false,music:false,choices:2,first:1,word:isTeamTwo?'말씀':'양',large:true,guided:true}
}
let studentProfile='A'
const studentKey=()=>studentProfile
const studentPlan=()=>studentPlans[studentKey()]
const studentWord=()=>studentPlan().word
const studentAllows=kind=>studentOnly?studentPlan()[kind]===true:access.activity(kind)
const studentOnly=ENTRY==='S01'
const isStudent=()=>studentIds.includes(route)
const studentActivities={pick:isTeamTwo?'성막과 말씀 찾기':'그림 고르기',color:isTeamTwo?'성막 색칠하기':'양 그림 색칠하기',trace:'글자 따라 쓰기',video:isTeamTwo?'성막 그림 이야기':'말씀 영상',music:PAGES.S05}
const pickQuestions=isTeamTwo?[
 {q:'이스라엘 백성들 가운데에는 무엇이 있었을까요?',clip:'tabernacle',choices:['tabernacle','tent','word'],answer:'tabernacle'},
 {q:'말씀을 찾아볼까요?',clip:'word',choices:['tent','word','tabernacle'],answer:'word'},
 {q:'성막을 찾아볼까요?',clip:'tabernacle',choices:['word','tabernacle','tent'],answer:'tabernacle'}
]:[
 {q:'양을 돌보는 사람은 누구일까요?',clip:'shepherd',choices:['shepherd','sheep','leaf']},
 {q:'양을 찾아볼까요?',clip:'sheep',choices:['sheep','leaf','shepherd']},
 {q:'나뭇잎을 찾아볼까요?',clip:'leaf',choices:['sheep','leaf','shepherd']}
]
const studentRoute=kind=>({pick:'S03',color:'S04',trace:'S04',video:'S05',music:'S05'})[kind]
const canOpen=id=>!studentOnly?access.allowed(id):id==='S03'?studentAllows('pick'):id==='S04'?(studentAllows('color')||studentAllows('trace')):id==='S05'?(studentAllows('video')||studentAllows('music')):true
const teamTwoTabernacle=`<svg viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="149" rx="93" ry="15" fill="#ebdfcc"/><g stroke="#765b4b" stroke-width="3" stroke-linejoin="round"><path d="M37 74L122 30l82 44v72H37z" fill="#cfc1aa"/><path d="M30 76L122 25l92 51-18 14-74-42-75 42z" fill="#a95f4f"/><path d="M91 83h63v63H91z" fill="#e9c981"/><path d="M92 84l20 2v61H92zm41 2l21-2v63h-21z" fill="#9275a0"/><path d="M37 146h166" stroke="#765b4b" stroke-width="5" stroke-linecap="round"/></g></svg>`
const teamTwoTent=`<svg viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="121" cy="150" rx="90" ry="13" fill="#ebdfcc"/><path d="M28 145L118 44l94 101Z" fill="#d5bc87" stroke="#896d42" stroke-width="3" stroke-linejoin="round"/><path d="M118 44v101H73l45-88 44 88h-44" fill="#a78b61" stroke="#896d42" stroke-width="3"/><path d="M118 35v16m-99 85h17m175 0h11" stroke="#896d42" stroke-width="3" stroke-linecap="round"/></svg>`
const teamTwoWord=`<svg viewBox="0 0 240 180" aria-hidden="true"><g stroke="#765b4b" stroke-width="3" stroke-linejoin="round"><rect x="44" y="32" width="152" height="117" rx="11" fill="#bfa270"/><path d="M120 45Q86 31 52 46v92q38-11 68 5 30-16 68-5V46q-34-15-68-1Z" fill="#fff9ea"/><path d="M120 45v98" fill="none"/><path d="M64 66q22-7 41 1m-41 17q22-7 41 1m-41 17q22-7 41 1m31-36q22-7 41-1m-41 18q22-7 41-1m-41 18q22-7 41-1" stroke="#baad92" stroke-linecap="round"/></g></svg>`
const teamTwoShort='예수님이 우리 가운데 오셨어요.'
const teamTwoLong='말씀이 사람의 몸으로 오셔서 우리와 함께 지내셨어요.'
const studentUI=(()=>{
 const art={tabernacle:teamTwoTabernacle,tent:teamTwoTent,word:teamTwoWord,sheep:LAMB,shepherd:SHEPHERD,leaf:`<svg viewBox="0 0 240 200" aria-hidden="true">
 <path d="M57 156C15 54 122 55 184 15Q229 160 87 174Z" fill="#a6c36b" stroke="#577439" stroke-width="4"/>
 <path d="M38 189Q112 103 166 56M72 147l2-42m20 17 47 6m-19-35 5-29" fill="none" stroke="#516b3b" stroke-width="7" stroke-linecap="round"/></svg>`}
 const names={tabernacle:'성막',tent:'장막',word:'말씀',sheep:'양',shepherd:'목자',leaf:'나뭇잎'}
 let returnTo='',opener=null,index=0,picked='',expanded=false,sound=null,soundControl=null,utterance=null
 const kinds=()=>Object.keys(studentActivities).filter(studentAllows)
 function stopSound(){
  if(sound){sound.onended=null;sound.pause();sound=null}
  if(utterance){utterance.onend=null;utterance.onerror=null;window.speechSynthesis?.cancel();utterance=null}
  if(soundControl){soundControl.innerHTML=soundControl.dataset.labelHtml;soundControl.setAttribute('aria-pressed','false');soundControl=null}
 }
 function quiet(){
  stopSound()
  const audio=$('#smAudio')
  if(audio&&!audio.paused)audio.pause()
 }
 function listen(key,button){
  const active=button===soundControl;stopSound()
  if(active)return
  if(isTeamTwo){
   const speech=window.speechSynthesis
   const localVoice=speech?.getVoices().find(voice=>voice.localService&&voice.lang.startsWith('ko'))
   if(!localVoice||!window.SpeechSynthesisUtterance){toast('기기에서 한국어 음성을 사용할 수 없어요. 화면의 글을 함께 읽어 보세요.');return}
   const message=key==='intro'?teamTwoShort:key==='verse'?teamTwoLong:pickQuestions[index].q
   const reading=new SpeechSynthesisUtterance(message)
   reading.voice=localVoice;reading.lang='ko-KR';reading.rate=.85;utterance=reading
   soundControl=button;button.dataset.labelHtml=button.innerHTML
   button.innerHTML=icon('Pause',24)+'멈추기';button.setAttribute('aria-pressed','true')
   reading.onend=stopSound;reading.onerror=stopSound;speech.speak(reading);return
  }
  const s=new Audio(READINGS[key]);sound=s;soundControl=button
  button.dataset.labelHtml=button.innerHTML
  button.innerHTML=icon('Pause',24)+'멈추기';button.setAttribute('aria-pressed','true')
  s.onended=stopSound
  s.play().catch(()=>{if(sound===s){stopSound();toast('소리가 나오지 않아요. 다시 눌러 보세요.')}})
 }
 function leave(){
  stopSound();studioUI.leave();studentMedia.leave()
 }
 function focusPage(){
  const el=$('#main h1')||$('#main')
  el.setAttribute('tabindex','-1');el.focus({preventScroll:true})
  window.scrollTo(0,0)
 }
 function enter(id,kind){
  if(!studentIds.includes(id)||!canOpen(id))return
  if(kind&&!studentAllows(kind))return
  if(id==='S03'){index=studentPlan().first;picked=''}
  if(id==='S04')studioUI.open(kind||'')
  if(id==='S05')studentMedia.open(kind||'')
  expanded=false
  go(id)
 }
 function preview(id='S01',kind=''){
  opener=document.activeElement?.dataset.act
  returnTo=route
  if(studentIds.includes(returnTo))returnTo='T03-5'
  enter(id,kind)
 }
 function reset(){
  leave();returnTo='';opener=null;picked='';expanded=false;index=studentPlan()?.first||0
  studioUI.open('');studentMedia.open('')
 }
 function exit(){
  if(studentOnly||!returnTo)return
  leave();closeDialog()
  const target=returnTo||'T03-5'
  returnTo=''
  go(target)
  const restored=$$('[data-act]').find(e=>e.dataset.act===opener)
  if(restored)restored.focus()
  opener=null
 }
 function accessibleMenu(){
  const items=studentIds.filter(id=>canOpen(id)&&(id!=='S02'||kinds().length))
  return `<div class="sd-menu">${items.map(k=>`<button data-act="sd:jump:${k}" ${route===k?'aria-current="page"':''}>${icon(studentSymbols[studentIds.indexOf(k)],25)}${PAGES[k]}</button>`).join('')}</div>`
 }
 function menu(){
  quiet()
  dialog('전체 메뉴',accessibleMenu(),returnTo?btn('미리보기 끝내기','sd:exit','secondary large','X'):'','sd-modal')
 }
 function header(){
  const home=route==='S01'
  const logo=`<a class="brand" href="#main" aria-label="우슬초 오늘의 말씀"><span><img alt="" src="${LOGO}"></span>우슬초</a>`
  return `<div class="sd-bar"><div class="sd-brand">${home?logo:`<a href="#S01" class="sd-tool">${icon('House',24)}<span>홈</span></a>`}${home?'<b>오늘의 말씀</b>':''}</div>
   <div class="sd-tools">
   <button data-act="sd:size" class="sd-tool" aria-pressed="${studentPlan().large}" aria-label="큰 글자" title="큰 글자"><span class="sd-type" aria-hidden="true">가${studentPlan().large?'−':'+'}</span><span>${studentPlan().large?'기본 글자':'큰 글자'}</span></button>
   <button data-act="sd:rest" class="sd-tool">${icon('Pause',24)}<span>쉬기</span></button>
   <button data-act="sd:menu" class="sd-tool sd-menu-trigger">${icon('Menu',24)}<span>메뉴</span></button>
   ${!studentOnly&&!returnTo?auth.logoutButton():''}</div></div>`
 }
 const listenButton=(clip,label)=>`<button class="hy-btn secondary large sd-listen" data-act="sd:listen:${clip}" aria-pressed="false">${icon('Volume2',24)}${label}</button>`
 function home(){
  const primary=kinds().length&&canOpen('S02')?'<button data-act="sd:jump:S02" class="hy-btn large">활동 시작 '+icon('ArrowRight',23)+'</button>':
   kinds().length?btn('활동 고르기','sd:menu','large','LayoutGrid'):canOpen('S06')?link('S06','내 작품','large','Images'):''
  const title=isTeamTwo?(expanded?teamTwoLong:teamTwoShort):expanded?'나는 선한 목자라<br>선한 목자는 양들을 위하여<br>목숨을 버리거니와':'나는 선한 목자라'
  return `<section class="sd-today ${expanded?'expanded':''}">
   ${isTeamTwo?`<p class="sd-lesson-name">${teamName} · ${currentLessonName}</p>`:''}
   <div class="sd-scene ${isTeamTwo?'sd-teamtwo':''}" role="img" aria-label="${isTeamTwo?'이스라엘 백성들의 장막 가운데 있는 성막':'들판에서 목자가 양 세 마리를 돌보고 있어요.'}">${isTeamTwo?teamTwoArt:FIELD}</div>
   <h1>${title}</h1>
   <div class="sd-source"><span>${isTeamTwo?lessonRef+' · 쉬운 말 풀이':'요한복음 10장 11절'+(expanded?'':' 앞부분')+' · 개역한글'}</span><button data-act="sd:verse" aria-expanded="${expanded}">${expanded?'짧게 보기':isTeamTwo?'자세히 보기':'한 절 보기'}${icon(expanded?'Minus':'Plus',18)}</button></div>
   <div class="sd-actions">${listenButton(expanded?'verse':'intro',isTeamTwo?'풀이 듣기':'말씀 듣기')}${primary}</div>
  </section>`
 }
 function activityArt(k){
  if(k==='pick')return `<div class="sd-pair">${isTeamTwo?teamTwoTabernacle+teamTwoWord:SHEPHERD+LAMB}</div>`
  if(k==='trace')return `<b class="sd-trace">${studentWord()}</b>`
  if(k==='color')return `<div class="sd-swatch">${isTeamTwo?teamTwoTabernacle:LAMB}<span><i></i><i></i><i></i></span></div>`
  if(k==='music')return `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M65 104V35L149 15V87" fill="none" stroke="#567846" stroke-linejoin="round" stroke-width="10"/><path d="M65 55L149 35" stroke="#567846" stroke-width="10"/><ellipse fill="#759754" cx="51" cy="104" rx="19" ry="15"/><ellipse fill="#759754" cx="135" cy="88" rx="19" ry="15"/></svg>`
  return isTeamTwo?teamTwoWord:MEADOW
 }
 function activities(){
  const items=kinds()
  return `<section class="sd-activities"><h1>${items.length?'어떤 활동을 할까요?':'오늘은 말씀 그림을 함께 봐요.'}</h1>
   ${items.length?`<div class="sd-options">${items.map(k=>`<button data-act="sd:start:${k}"><span aria-hidden="true">${activityArt(k)}</span><strong>${studentActivities[k]}</strong></button>`).join('')}</div>
   <p>${studentPlan().guided?'손으로 가리키면 선생님이 눌러 줄 수 있어요.':'하고 싶은 활동을 하나 눌러요.'}</p>`:link('S01','오늘의 말씀 보기','large','BookOpen')}
  </section>`
 }
 function pictures(){
  const {q,clip,choices}=pickQuestions[index]
  return `<section class="sd-pictures"><div class="sd-question"><h1>${q}</h1>${listenButton(clip,'질문 듣기')}</div>
  ${picked?`<div class="sd-picked"><div aria-hidden="true">${art[picked]}</div><h2 tabindex="-1" id="sd-result">${isTeamTwo?(picked===pickQuestions[index].answer?names[picked]+'을 찾았어요!':names[picked]+'을 골랐어요. 다시 찾아볼까요?'):names[picked]+(picked==='shepherd'?'를':'을')+' 골랐어요.'}</h2></div>
   <div class="sd-actions">${btn('다시 고르기','sd:retry','secondary large','RotateCcw')}${btn('다음 그림','sd:next','large','ArrowRight')}</div>`:
  `<div class="sd-images">${choices.slice(0,studentPlan().choices).map(k=>`<button data-act="sd:pick:${k}"><span aria-hidden="true">${art[k]}</span><strong>${names[k]}</strong></button>`).join('')}</div>
  <p>${studentPlan().guided?'손으로 가리켜도 좋아요. 선생님과 함께 골라요.':'그림을 하나 눌러 보세요.'}</p>`}
  </section>`
 }
 function draw(){
  leave()
  const active=document.activeElement?.dataset.act
  $('#rail').innerHTML='';$('#mobile').innerHTML=''
  $('#header').innerHTML=header()
  const html=!canOpen(route)?`<section class="sd-activities"><h1>오늘은 다른 활동을 해 볼까요?</h1>${link('S02','활동 보기','large')}</section>`:
    route==='S01'?home():route==='S02'?activities():route==='S03'?pictures():route==='S05'?studentMedia.view():studioUI.view(route)
  $('#main').innerHTML=`<div class="student-root">${html}</div>${returnTo?'<div class="sd-return">'+btn('미리보기 끝내기','sd:exit','quiet large','X')+'</div>':''}`
  $('#main').dataset.route=route
  document.title=PAGES[route]+' · 우슬초'
  document.documentElement.classList.toggle('sd-large',studentPlan().large)
  if(route==='S04')studioUI.mount()
  if(route==='S05')studentMedia.mount()
  const prior=active&&$$('[data-act]').find(el=>el.dataset.act===active)
  if(prior)prior.focus({preventScroll:true})
 }
 function navigateStudent(id){
  closeDialog()
  if(!studentOnly&&!isStudent()&&isParent())practiceUI.stop()
  if(!studentOnly)recordsUI.stopTimer()
  document.body.classList.remove('family','is-admin','ad-blocked')
  document.body.classList.add('is-student')
  $('#toast').classList.remove('show')
  route=id
  draw();focusPage()
 }
 function rest(){
  quiet()
  dialog('잠깐 쉬어요',`<div class="sd-pause">${isTeamTwo?teamTwoTabernacle:LAMB}<p>준비되면 다시 시작해요.</p></div>`,btn('이어서 하기','close','large','Play'),'sd-modal sd-rest')
 }
 function act(action,el){
  const [prefix,a,x]=action.split(':')
  if(prefix==='art'){studioUI.act(action);if(['mode','choose'].includes(a))focusPage();return}
  if(prefix==='sm'){studentMedia.act(action);if(['open','list'].includes(a))focusPage();return}
  if(a==='menu')return menu()
  if(a==='exit')return exit()
  if(a==='rest')return rest()
  if(a==='size'){
   studentPlan().large=!studentPlan().large
   document.documentElement.classList.toggle('sd-large',studentPlan().large)
   $('#header').innerHTML=header()
   $('[data-act="sd:size"]').focus({preventScroll:true})
   return
  }
  if(a==='listen')return listen(x,el)
  if(a==='jump')return enter(x)
  if(a==='start')return enter(studentRoute(x),x)
  if(a==='verse'){expanded=!expanded;draw();$('[data-act="sd:verse"]').focus();return}
  if(a==='pick'){picked=x;draw();$('#sd-result').focus();return}
  if(a==='retry'||a==='next'){
   picked=''
   if(a==='next')index=(index+1)%pickQuestions.length
   draw();focusPage()
  }
 }
 return {draw,enter,leave,reset,act,rest,quiet,navigateStudent,preview,exit,previewing:()=>!!returnTo}
})()
document.addEventListener('visibilitychange',()=>{if(document.hidden&&isStudent())studentUI.quiet()})
window.addEventListener('pagehide',()=>{if(isStudent())studentUI.quiet()})
