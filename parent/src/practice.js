const practiceUI=(()=>{
 const state=familyUI.current
 const units={
  lamb:{name:currentLessonName,ref:'요한복음 10장 11절',verse:'나는 선한 목자라',explain:'목자가 양을 돌보듯이 예수님은 우리를 사랑하세요.',question:'두 그림 중에서 양을 찾아볼까요?',materials:'준비물 없이 함께 보세요.',steps:'양을 손으로 가리켜 보세요. 목자가 양을 다시 만났을 때 어떤 마음이었을지 표정으로 표현해 보아도 좋아요.',pictures:['양','나뭇잎']},
  son:{name:'돌아온 아들',ref:'누가복음 15장 20절',explain:'아버지는 멀리서 돌아오는 아들을 보고 달려가 안아 주었어요.',question:'반가운 마음을 어떤 그림으로 표현하고 싶나요?',materials:'작은 인형 한 쌍',steps:'인형을 천천히 가까이 움직여요. “기다렸어”, “반가워”라고 말하며 두 팔을 벌려 반갑게 맞아 보세요.',pictures:['하트','두 손']},
  woods:{name:'가을 숲 꾸미기',ref:'공동 활동수업',explain:'노란 잎, 초록 잎이 모여 우리만의 숲을 만들었어요.',question:'나무에 붙이고 싶은 잎을 골라 볼까요?',materials:'종이와 색연필',steps:'마음에 드는 잎의 색을 골라 그림을 그려요. 함께 그린 잎을 한곳에 모아 숲을 만들어 보세요.',pictures:['노란 잎','초록 잎']}
 }
 if(isTeamTwo){
  units.lamb={
   name:currentLessonName,ref:lessonRef,verse:'말씀이 육신이 되어 우리 가운데 거하시매',
   explain:'이스라엘 열두 지파 가운데 성막이 있었어요. 예수님은 사람으로 우리 가운데 오셨어요.',
   question:'어느 그림이 열두 지파 가운데 있던 성막일까요?',materials:'종이, 색연필 또는 스티커',
   steps:'종이나 그림 카드에 열두 지파를 놓고 가운데에 성막을 붙여 보세요. 말씀이 육신이 되어 우리 가운데 오신 예수님의 이야기를 함께 읽고 원하는 말씀 카드를 골라요.',
   pictures:['성막','말씀 카드']
  }
  units.son={
   name:previousLessonName,ref:'출애굽기 25장 8절',explain:'하나님은 모세에게 율법을 주셨어요. 이스라엘 백성은 말씀에 따라 성막을 만들었어요.',
   question:'하나님의 말씀을 함께 기억하며 마음에 드는 그림을 골라 볼까요?',materials:'종이와 색연필',
   steps:'성막 그림을 보고 색칠해요. 모세가 받은 말씀을 떠올리며 ‘성막’ 또는 ‘말씀’을 쓰거나 손으로 가리켜 보아요.',
   pictures:['성막','말씀 카드']
  }
 }
 function unit(){
  const key=state().practice
  if(key==='linked'&&familyUI.letter().review){
   const {title,materials,steps,question,method}=familyUI.letter().review
   return {...units.lamb,name:title||'가정 복습 활동',materials,steps,question,method,linked:true}
  }
  return units[key]||units.lamb
 }
 const topics=['수업 준비','가정 복습','수업 이야기','일정 및 참석','도움 요청']
 const teacherName=()=>memberAdmin.contact(familyKey())
 const history={
  A:[['12.08','집에서 편했던 놀이','집에서는 작은 인형을 숨겨 놓았다가 찾는 활동을 함께 해 보았어요.',''],['11.16','가정 복습','그림을 고르는 대신 두 팔을 벌려 인사해도 될까요?','네. 편안한 동작으로 반가운 마음을 표현해 보세요.']],
  B:[['12.07','12월 수업 준비물 문의','이번 수업에 따로 가져갈 준비물이 있을까요?',''],['11.18','수업 이야기','집에서도 인형으로 활동해 볼 수 있나요?','익숙한 인형 한 쌍을 서로 만나게 해 보세요.']]
 }
 if(isTeamTwo){
  history.A=[['12.08','집에서 편했던 놀이','집에서는 그림 카드 중 마음에 드는 한 장을 골라 보았어요.',''],['11.16','가정 복습','성막 그림을 고르고 싶어 하면 색칠도 해 볼까요?','네. 아이가 원하는 색을 골라 한 부분씩 색칠해 보세요.']]
  history.B=[['12.07','12월 수업 준비물 문의','이번 수업에 따로 가져갈 준비물이 있을까요?',''],['11.18','수업 이야기','집에서도 그림 카드를 골라 볼 수 있나요?','성막 그림과 말씀 카드 중 편하게 선택할 수 있도록 도와주세요.']]
 }
 function open(key){state().practice=key;go('P05')}
 function ask(subject,recipient=''){
  const draft=state().draft
  draft.topic=route==='P03'?'수업 이야기':route==='P05'?'가정 복습':'수업 준비'
  draft.context=subject;draft.to=recipient||(route==='P05'&&state().practice==='linked'?familyUI.letter().author:'')||'';classData.saveParent(state());go('P06')
 }
 function reading(u){
  return `<div class="fm-reading">${u.verse?`<p>“${u.verse}”</p><small>${u.ref} 앞부분 · 개역한글</small>`:`<small>${u.ref}</small>`}<h3>${state().practice==='woods'?'활동 이야기':'쉽게 풀어 본 이야기'}</h3><p>${esc(u.explain)}</p></div>`
 }
 function practice(){
  const s=state(),u=unit(),linked=familyUI.letter().review
  const choices=Object.entries(units).map(([key,m])=>[key,m.name])
  if(linked)choices.unshift(['linked',linked.title||'선생님 활동'])
  return `<div class="stack fm-practice"><div class="hy-split"><div class="hy-row">${badge('success',u.linked?'가정통신문에 담긴 활동':s.practice==='lamb'?'12월 수업 미리 보기':'지난 수업')}<b>${esc(u.name)}</b></div>${select('fm-unit','다른 복습 활동 선택',choices,s.practice)}</div>
   <div class="layout"><div class="stack">
   <section class="hy-panel hy-stack">${reading(u)}
    <div class="hy-row">${btn('그림 고르기','pr:play','','Images')}${btn('함께 읽기','pr:read','secondary','BookOpen')}${btn('듣기','pr:listen','secondary','Volume2')}</div>
    <div id="fm-audio" role="status" hidden></div></section>
   ${panel('집에서 함께하기',`<div class="fm-instructions">${[['준비물',u.materials],['놀이 방법',u.steps],['함께 나눌 질문',u.question],['참여 방법',u.method]].filter(([,v])=>v?.trim()).map(([label,t])=>`<div><b>${label}</b><p class="fm-prose">${esc(t)}</p></div>`).join('')}</div>`)}
   </div>
   ${access.canWrite()?panel('우리 집 이야기',`<p class="details">아이와 함께한 방법이나 선생님께 물어보고 싶은 점을 적어 보세요.</p>
   ${field('가정 답변',`<textarea class="hy-input" id="fm-answer" rows="5" maxlength="800" placeholder="예시만 입력해 주세요.">${esc(s.answers[s.practice])}</textarea>`)}
   ${btn('문의에 담기','pr:answer','secondary','MessageCircle')}${hint('담당 선생님께 보낼 내용을 다음 화면에서 검토할 수 있어요.')}`):''}
   </div>${u.linked?more('P01-letter'+(familyUI.letter().uid?'~'+familyUI.letter().uid:''),'통신문으로 돌아가기'):''}</div>`
 }
 function questionHistory(){
  const threads=classData.threads()
  return panel('문의 기록',threads.length?`<div class="hy-list">${exchange.threadRows(threads,false)}</div>`:'<p class="hy-muted">아직 보낸 문의가 없어요.</p>',badge('info',threads.length+'건'),'ex-questions')
 }
 function connectedContact(){
  const s=state(),d=s.draft,teachers=classData.teachers()
  const names=teachers.map(t=>[t.id,t.name+' ('+t.id+')'])
  if(!d.to&&names.length===1)d.to=names[0][0]
  if(!d.to&&names.length>1)d.to=classData.currentLetter()?.author||''
  const recipient=field('받는 선생님',select('fm-to','받는 선생님',[['','선생님을 선택해 주세요'],...names],d.to))
  const editor=access.canWrite()&&teachers.length?panel('새 문의 작성',`${recipient}
    ${field('문의 주제',select('fm-topic','문의 주제',topics,d.topic))}
    ${d.context?`<div class="hy-split fm-context"><small>관련 내용 · ${esc(d.context)}</small>${ib('pr:clear','연결 해제','X')}</div>`:''}
    ${field('전할 내용',`<textarea class="hy-input" id="fm-message" maxlength="1000" rows="5" placeholder="선생님께 궁금한 점을 적어 주세요.">${esc(d.body)}</textarea>`)}
    ${hint('작성 중인 내용은 자동 저장됩니다. 보낸 문의는 선택한 선생님만 볼 수 있어요.','LockKeyhole')}
    ${btn('문의 내용 확인','pr:preview','','Eye')}`):panel('담당 교사',hint('지금은 새 문의를 보낼 수 없습니다. 기존 문의와 답변은 확인할 수 있습니다.'))
  return `<div class="cols fm-contact">${editor}${questionHistory()}</div>`
 }
 function contact(){
  if(classData.id('P'))return connectedContact()
  const s=state(),d=s.draft,notes=[...s.notes,...history[familyKey()]]
  return `<div class="cols fm-contact">${access.canWrite()?panel('새 문의 작성',`<div class="fm-person">${icon('Sprout',24)}<div><b>${teacherName()}</b><small>가정 ${familyKey()} · 일대일 문의</small></div></div>
   ${field('문의 주제',select('fm-topic','문의 주제',topics,d.topic))}
   ${d.context?`<div class="hy-split fm-context"><small>연결된 내용　${esc(d.context)}</small>${ib('pr:clear','연결 해제','X')}</div>`:''}
   ${field('전할 내용',`<textarea class="hy-input" id="fm-message" maxlength="1000" rows="6" placeholder="가상 예시를 입력해 주세요.">${esc(d.body)}</textarea>`)}
   ${hint('이 시안에서는 선생님에게 실제로 발송되지 않습니다.','LockKeyhole')}
   ${btn('문의 내용 확인','pr:preview','','Eye')}`):panel('담당 교사',teacherName()+hint('현재는 기존 문의만 확인할 수 있습니다.'))}
   ${panel('문의 기록',`<div class="hy-list">${notes.map(([date,title,text,reply,local],i)=>row('pr:history:'+i,title,date+' · '+(local?'발송 전':'가정 '+familyKey()),'MessageCircle',badge(local?'private':reply?'success':'notice',local?'작성 완료':reply?'답변 도착':'답변 대기'))).join('')}</div>`,badge('info',notes.length+'건'))}</div>`
 }
 function messagePreview(){
  const d=state().draft
  if(!d.body.trim()){toast('전할 내용을 입력해 주세요.');$('#fm-message').focus();return}
  if(classData.id('P')){
   const target=classData.teachers().find(t=>t.id===d.to)
   if(!target){$('#fm-to')?.focus();return toast('받는 선생님을 선택해 주세요.')}
   return dialog('문의 내용 확인',`<p>가정 ${familyKey()} → ${esc(target.name)} (${esc(target.id)})</p><h3>${esc(d.topic)}</h3>
    ${d.context?`<small>관련 내용 · ${esc(d.context)}</small>`:''}<p class="ex-message">${esc(d.body)}</p>${hint('같은 브라우저의 선생님 계정에 전달됩니다.')}`,btn('수정하기','close','secondary')+btn('문의 보내기','pr:save','','Check'))
  }
  dialog('문의 내용 확인',`<p>가정 ${familyKey()}　→　${teacherName()}</p><h3>${esc(d.topic)}</h3>${d.context?`<small>${esc(d.context)}</small>`:''}<p class="fm-bubble">${esc(d.body)}</p>${hint('작성 완료를 누르면 이 창의 문의 기록에만 남습니다.')}`,btn('수정하기','close','secondary')+btn('작성 완료','pr:save','','Check'))
 }
 function turnPage(){
  const u=unit()
  dialog('그림 고르기',`<div class="fm-choose"><h2>${esc(u.linked?units.lamb.question:u.question)}</h2><div class="choices">${u.pictures.map((name,i)=>`<button class="fm-symbol" data-act="pr:pick:${i}" aria-pressed="false"><span>${name==='양'?LAMB:name==='성막'?teamTwoArt:icon(({하트:'Heart','두 손':'HeartHandshake','말씀 카드':'BookOpen'})[name]||'Leaf',84)}</span>${name}</button>`).join('')}</div>
  <p id="fm-picked" aria-live="polite">손으로 가리키거나 눌러 보세요.</p></div>`,btn('다시 해 보기','pr:play','secondary')+btn('마치기','close'))
 }
 let player=null,speech=null
 function stop(){
  if(speech){
   speech.onend=speech.onerror=null
   window.speechSynthesis.cancel();speech=null
   const el=$('#fm-audio')
   if(el){el.hidden=true;el.replaceChildren()}
   const button=$('[data-act="pr:listen"]')
   if(button)button.innerHTML=icon('Volume2')+'듣기'
  }
  if(!player)return
  player.onended=player.onpause=player.onplay=null
  player.pause();player=null
  const el=$('#fm-audio')
  if(el){el.hidden=true;el.replaceChildren()}
  const button=$('[data-act="pr:listen"]')
  if(button)button.innerHTML=icon('Volume2')+'듣기'
 }
 function listen(){
  if(isTeamTwo&&state().practice!=='woods'){
   if(speech){stop();return}
   const container=$('#fm-audio'),button=$('[data-act="pr:listen"]')
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('ko'))
   container.hidden=false
   if(!voice){
    container.innerHTML=hint('기기에서 한국어 음성을 이용할 수 없습니다. 함께 읽기를 이용해 주세요.')
    return
   }
   const u=unit()
   speech=new SpeechSynthesisUtterance([u.verse,u.explain].filter(Boolean).join('. '))
   speech.voice=voice;speech.lang='ko-KR'
   container.innerHTML='<small>기기의 한국어 음성으로 이야기를 읽고 있어요.</small>'
   button.innerHTML=icon('Pause')+'멈추기'
   const finish=()=>{speech=null;button.innerHTML=icon('RotateCcw')+'다시 듣기';container.hidden=true;container.replaceChildren()}
   speech.onend=finish
   speech.onerror=()=>{finish();container.hidden=false;container.innerHTML=hint('음성을 재생할 수 없습니다. 함께 읽기를 이용해 주세요.')}
   window.speechSynthesis.speak(speech)
   return
  }
  if(player&&!player.paused){player.pause();return}
  const container=$('#fm-audio')
  const button=$('[data-act="pr:listen"]')
  if(!player){
   const key=state().practice==='linked'?'lamb':state().practice
   container.hidden=false
   container.innerHTML='<audio controls aria-label="복습 문장 듣기"></audio><small>화면의 짧은 이야기를 읽어 주는 합성 음성입니다.</small>'
   player=container.querySelector('audio')
   player.src=CLIPS[key]
   player.onplay=()=>{button.innerHTML=icon('Pause')+'멈추기'}
   player.onpause=()=>{button.innerHTML=icon('Play')+'이어서 듣기'}
   player.onended=()=>{button.innerHTML=icon('RotateCcw')+'다시 듣기'}
  }
  const sound=player
  sound.play().catch(()=>{
   if(player!==sound)return
   stop();container.hidden=false
   container.innerHTML=hint('이 브라우저에서 음성을 열 수 없습니다. 함께 읽기를 이용해 주세요.')
  })
 }
 function act(a,x){
  const s=state()
  switch(a){
   case 'play':stop();return turnPage()
   case 'read':stop();return dialog('함께 읽기',reading(unit()),btn('그림 고르기','pr:play','','Images'))
   case 'listen':return listen()
   case 'pick':$$('.fm-choose button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+x)));$('#fm-picked').textContent=unit().pictures[x]+' 그림을 골랐어요.';return
   case 'answer':{
    const body=s.answers[s.practice]?.trim()
    if(!body){$('#fm-answer').focus();toast('함께해 본 방법이나 질문을 먼저 적어 주세요.');return}
    const add=()=>{s.draft.body=body;ask(unit().name)}
    if(s.draft.body.trim()&&s.draft.body!==body){dialog('작성 중인 문의가 있어요','<p>지금 작성한 가정 답변으로 기존 문의 내용을 바꿀까요?</p>',btn('취소','close','secondary')+btn('바꾸기','pr:replace'));return}
    return add()
   }
   case 'replace':s.draft.body=s.answers[s.practice].trim();return ask(unit().name)
   case 'clear':s.draft.context='';classData.saveParent(s);return render()
   case 'preview':return messagePreview()
   case 'save':{
    const d=s.draft
    if(classData.id('P')){
     if(!classData.send(d,d.to))return
     s.draft={topic:'수업 준비',body:'',to:d.to}
     const ok=classData.saveParent(s);closeDialog();render()
     toast(ok?'선생님께 문의를 보냈어요.':'문의는 전달했지만 초안을 비울 공간이 부족합니다.');return
    }
    s.notes.unshift(['12.08',d.topic,d.body,'',true,d.context])
    s.draft={topic:'수업 준비',body:''};closeDialog();render();toast('문의 기록에 담았어요. 실제 발송되지 않았습니다.');return
   }
   case 'history':{
    const [date,title,text,reply,local,context]=[...s.notes,...history[familyKey()]][+x]
    return dialog(title,`<small>12월 ${+date.slice(-2)}일 · 가정 ${familyKey()}</small>${context?`<small>${esc(context)}</small>`:''}<p class="fm-bubble">${esc(text)}</p>${reply?`<h3>${teacherName()}의 답변</h3><p>${esc(reply)}</p>`:hint(local?'작성 완료한 예시입니다. 실제 발송되지 않았습니다.':'아직 답변이 없습니다.')}`)
   }
  }
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='fm-answer')state().answers[state().practice]=e.target.value
  if(e.target.id==='fm-message')state().draft.body=e.target.value
  if(['fm-message','fm-answer'].includes(e.target.id))classData.saveParent(state())
 })
 document.addEventListener('change',e=>{
  if(e.target.id==='fm-unit'){stop();state().practice=e.target.value;render();$('#fm-unit').focus({preventScroll:true})}
  if(e.target.id==='fm-topic')state().draft.topic=e.target.value
  if(e.target.id==='fm-to')state().draft.to=e.target.value
  if(['fm-to','fm-topic'].includes(e.target.id))classData.saveParent(state())
 })
 return {view:id=>id==='P05'?practice():contact(),act,open,ask,stop,questionHistory}
})()
