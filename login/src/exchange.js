// Explicit classroom handoffs, separated from personal drafts and role previews.
const exchange=(()=>{
 const data=classData
 const isTeacher=()=>!!data.id('T')&&route.startsWith('T')&&access.allowed('T07-1')
 const time=data.time
 const person=m=>m.name+' ('+m.id+')'
 const showMessage=body=>`<p class="ex-message">${esc(body)}</p>`
 function deliveryHistory(){
  if(!isTeacher())return ''
  const sent=data.letters()
  if(!sent.length)return ''
  return panel('보낸 통신문',`<div class="hy-list">${sent.map(n=>{
   const count=n.targets.filter(t=>data.confirmed(t,n.uid)).length
   return row('school:letter:'+n.uid,n.title,time(n.at),'FileText',badge(count===n.targets.length?'success':'info',`확인 ${count}/${n.targets.length}`))
  }).join('')}</div>`,'','ex-history')
 }
 function reviewLetter(note,review){
  if(!isTeacher())return
  const targets=data.parents(note.scope)
  if(!note.title.trim()||!note.body.trim()||!targets.length){
   const field=!note.title.trim()?'title':!note.body.trim()?'body':'scope'
   $('[data-pp-bind="notice.'+field+'"]')?.focus()
   toast(field==='scope'?'받을 가정을 선택해 주세요.':'통신문 제목과 내용을 모두 입력해 주세요.');return
  }
  dialog('가정에 보내기',`<h3>${esc(note.title)}</h3>${showMessage(note.body)}
    ${note.drawing&&access.file(2)&&resourceAdmin.drawing()?'<p>첨부 · '+(isTeamTwo?'성막 그림 카드':'목자와 양 그림 카드')+'</p>':''}
    ${review.attached?'<p>가정 복습 · '+esc(review.title)+'</p>':''}
    <fieldset class="ex-targets"><legend>받는 계정</legend>${targets.map(m=>`<label class="hy-choice"><input type="checkbox" data-addr value="${esc(m.id)}" checked><span>가정 ${m.key} · ${esc(person(m))}</span></label>`).join('')}</fieldset>
    ${hint('같은 브라우저에서 선택한 계정에만 전달됩니다. 보낸 후 초안을 수정해도 이미 보낸 내용은 그대로 남아요.')}`,
    btn('취소','close','secondary')+btn('보내기','p:publish-confirm','','Check'),'ex-dialog')
 }
 function deliver(note,review){
  if(!isTeacher()||!modal.open||!modal.querySelector('[data-addr]'))return
  const targets=$$('dialog [data-addr]:checked').map(t=>t.value)
  if(!data.publish(note,review,targets))return
  note.saved=true
  const saved=data.saveNotice(note,review)
  closeDialog();render()
  toast(saved?'선택한 '+targets.length+'개 계정에 통신문을 보냈어요.':'전달됐지만 초안을 저장할 공간이 부족합니다.')
 }
 function importLesson(note,confirm){
  if(!isTeacher()||!access.allowed('T03-6')||!draft)return
  if(!confirm){
   dialog('수업 초안에서 가져오기',`<h3>${esc(draft.title)}</h3><p>${draft.date?fmt(draft.date,true):'날짜 미정'}</p>${hint('통신문 제목과 안내 내용을 이 수업에 맞게 바꿉니다. 수업 자료나 개인 기록은 포함하지 않습니다.')}`,
    btn('취소','close','secondary')+btn('가져오기','p:import-confirm'))
   return
  }
  note.title=draft.title+' 수업 안내'
  note.lessonDate=draft.date||''
  note.body=`안녕하세요, 우슬초입니다.\n\n${draft.date?fmt(draft.date,true)+'에 ':''}‘${draft.title}’ 주제로 수업을 진행합니다.${draft.date?'':' 수업 날짜는 정해지면 안내드릴게요.'}\n\n궁금한 점은 선생님께 문의해 주세요.`
  note.saved=false;familyUI.invalidate()
  closeDialog();data.saveNotice(note,peopleUI.review());render()
  $('[data-pp-bind="notice.body"]')?.focus()
 }
 function threadRows(items,teacher){
  return items.map(q=>row('school:thread:'+q.uid,q.topic+' · '+q.body.slice(0,48),
   (teacher?'가정 '+q.key+' · '+q.sender:q.recipient)+' · '+time(q.at),'MessageCircle',
   badge(q.reply?'success':'notice',q.reply?(teacher?'답변 완료':'답변 도착'):teacher&&!q.seen?'새 문의':'답변 대기'))).join('')
 }
 function inbox(short=false){
  if(!isTeacher()||!access.allowed('T07-2'))return ''
  const items=data.threads()
  return panel('부모님 문의',items.length?`<div class="hy-list">${threadRows(short?items.slice(0,3):items,true)}</div>`:
    '<p class="hy-muted">담당 가정에서 보낸 문의가 여기에 표시됩니다.</p>',short?more('T07-2'):badge('info','답변 대기 '+items.filter(q=>!q.reply).length+'건'),'ex-inbox')
 }
 function showThread(uid){
  const q=data.threads().find(m=>m.uid===uid)
  if(!q)return toast('이 문의를 열 수 없습니다.')
  const teacher=isTeacher()
  if(teacher&&!q.seen){data.updateThread(uid);render()}
  const draft=data.get('reply.'+uid,'')
  const editable=teacher&&!q.reply
  dialog(q.topic,`<p class="hy-muted">가정 ${q.key} · ${esc(q.sender)} → ${esc(q.recipient)} · ${time(q.at)}</p>
    ${q.context?`<small>관련 내용 · ${esc(q.context)}</small>`:''}${showMessage(q.body)}
    ${q.reply?`<h3>${esc(q.recipient)}의 답변</h3>${showMessage(q.reply)}`:editable?
      field('교사 답글',`<textarea class="hy-input" id="ex-reply" maxlength="1600" rows="5" placeholder="이 가정에 보낼 내용을 입력해 주세요.">${esc(typeof draft==='string'?draft:'')}</textarea>`):
      hint('선생님이 답변하면 이곳에서 볼 수 있어요.')}`,
    editable?btn('초안 저장','school:save:'+uid,'secondary')+btn('답글 보내기','school:reply:'+uid,'','Check'):btn('닫기','close','secondary'),'ex-dialog')
  if(editable)$('#ex-reply').oninput=e=>data.put('reply.'+uid,e.target.value)
 }
 function canViewArt(key){
  if(!['A','B'].includes(key)||access.hidden.has('S06'))return false
  if(route==='P03')return !!data.id('P')&&key===familyKey()&&access.allowed('P03')
  return route==='T04-1'&&!!data.id('T')&&access.allowed('T04-1')&&access.assigned(key)&&peopleUI.selectedKey()===key
 }
 function art(key){
  if(!canViewArt(key))return ''
  const works=studioUI.shared(key)
  if(!works.length)return ''
  return panel('학생이 공유한 작품',`<div class="ex-art">${works.map(w=>`<button type="button" data-act="school:art:${key}:${w.id}"><span>${w.html}</span><strong>${esc(w.name)} · ${w.mode==='color'?'색칠':'따라 쓰기'}</strong><small>${time(w.date)}</small></button>`).join('')}</div>`,badge('info',works.length+'점'),'ex-gallery')
 }
 function act(action,el){
  const [,type,key,uid]=action.split(':')
  if(type==='art'&&canViewArt(key))return studioUI.openShared(key,uid)
  if(type==='letter'&&isTeacher()){
   const n=data.letters().find(m=>m.uid===key)
   if(!n)return
   return dialog(n.title,`<small>${time(n.at)} 전달</small>${showMessage(n.body)}
    ${n.review?'<p>가정 복습 · '+esc(n.review.title)+'</p>':''}<h3>가정별 확인</h3>
    ${n.targets.map(t=>`<div class="hy-split"><span>가정 ${t.key} · ${esc(person(t))}</span>${data.confirmed(t,key)?badge('success','확인함'):badge('notice','확인 전')}</div>`).join('')}`)
  }
  if(type==='thread')return showThread(key)
  if(!isTeacher()||!$('#ex-reply')||!modal.open)return
  const body=$('#ex-reply').value.trim()
  if(!body){$('#ex-reply').focus();return toast('답글을 먼저 작성해 주세요.')}
  if(type==='save'&&data.put('reply.'+key,body)){closeDialog();toast('나만 보는 답글 초안을 저장했습니다.')}
  if(type==='reply'&&data.updateThread(key,body)){
   data.put('reply.'+key,'');closeDialog();render();toast('문의한 계정에 답글을 보냈어요.')
  }
 }
 return {deliveryHistory,reviewLetter,deliver,importLesson,threadRows,inbox,art,act}
})()
