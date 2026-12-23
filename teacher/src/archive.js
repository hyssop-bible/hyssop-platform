// One view of the same lesson data used by Home, Lesson preparation and Records.
// Only teacher-specific changes are stored here. Meeting minutes and records stay with their owners.
const lessonArchive=(()=>{
 const prep=[
  {
   date:'2026-12-05',place:'줌콜',topic:isTeamTwo?'성막의 위치를 어떻게 설명할까요?':'그림을 고르기 편하게 하려면 어떻게 할까요?',
   detail:isTeamTwo?'열두 지파와 성막을 한 번에 보여 주는 방법과 차례로 놓는 방법을 비교했습니다.':'연극이 끝난 뒤 이야기 속 양을 찾는 활동을 준비하며 그림의 수와 배치를 의논했습니다.',
   decision:isTeamTwo?'장막을 먼저 놓고 가운데에 성막을 붙입니다.':'먼저 양과 나뭇잎 그림 두 장을 보여 줍니다.',
   reason:isTeamTwo?'가운데 빈자리를 직접 찾으면서 성막이 어디에 있었는지 살펴볼 수 있습니다.':'네 장을 한꺼번에 보여 주면 살펴볼 곳이 많아 두 장부터 시작하고 기다리기로 했습니다.'
  },
  {
   date:'2026-11-11',place:'줌콜',topic:isTeamTwo?'두 돌판과 성막을 어떻게 구별할까요?':'어떤 장면을 개별수업으로 이어 갈까요?',
   detail:isTeamTwo?'모세와 율법을 소개한 후 성막을 살펴보는 순서와 개별 활동 자료를 의논했습니다.':'역할극에서 아버지가 아들을 맞아 주는 장면과 개별수업에서 그 장면을 다시 보는 방법을 의논했습니다.',
   decision:isTeamTwo?'돌판과 성막을 각각 한 장씩 제시합니다.':'아버지가 아들을 반기는 장면을 인형으로 다시 보여 줍니다.',
   reason:isTeamTwo?'그림을 바꿀 때마다 새로 나온 말과 그림을 짝지을 시간을 주기 위해서입니다.':'말로 대답하기 어려울 때에도 인형을 움직여 반가운 마음을 표현할 수 있습니다.'
  }
 ]
 const improvements=isTeamTwo?'성막 그림을 놓기 전에 장막 가운데 빈자리를 먼저 짚어 봅니다.':'인형을 보여 준 뒤 학생이 먼저 움직일 수 있도록 조금 더 기다립니다.'
 const pastTasks=[{file:4,role:'전체수업',title:'교안과 발표 순서 확인',due:'2026-11-11'},
  {file:9,role:'교구 준비',title:isTeamTwo?'돌판과 성막 그림 카드 인쇄':'인형과 표정 그림 카드 준비',due:'2026-11-12'},
  {file:14,role:'개별수업',title:'활동지 인쇄',due:'2026-11-13'}]
 const defaults=tasks.map(t=>t.done)
 const notes=new Map()
 const storeKey=()=> 'data.archive.'+classData.id('T')
 const pickKey=()=> 'hyssop.lesson.'+teamName+'.'+classData.id('T')
 const versionOK=(id,v)=>Number.isInteger(id)&&!!files[id]&&(v===files[id].version||v==='1판'&&!!oldText[id])
 function choose(i){
  if(!Number.isInteger(i)||!sessions[i])return
  librarySession=i
  if(integrated&&classData.id('T'))try{sessionStorage.setItem(pickKey(),String(i))}catch{}
 }
 function reset(){
  librarySession=0
  linked.clear();used.clear();printed.clear();notes.clear();candidates.clear()
  baseLinks.forEach(i=>linked.set(i,files[i].version))
  tasks.forEach((t,i)=>t.done=defaults[i])
  recent.splice(0,recent.length,0,1,2,3,4)
  resetFilter();question='';reviewYear='전체';albumTarget='가정용'
  if(!integrated||!classData.id('T'))return
  try{
   const index=Number(sessionStorage.getItem(pickKey()))
   if(Number.isInteger(index)&&sessions[index])librarySession=index
   const data=localDemo.read(storeKey())
   if(!data)return
   for(const [id,v] of data.linked)if(versionOK(id,v))linked.set(id,v)
   for(const [id,v] of data.used)if(versionOK(id,v)&&linked.has(id))used.set(id,v)
   for(const k of data.printed)if(typeof k==='string'&&/^\d+-\d+판$/.test(k))printed.add(k)
   tasks.forEach((t,i)=>{if(typeof data.tasks[i]==='boolean')t.done=data.tasks[i]})
   for(const [i,n] of data.notes)if(Number.isInteger(i)&&prep[i]&&typeof n?.decision==='string'&&typeof n.reason==='string')notes.set(i,n)
  }catch{queueMicrotask(()=>toast(localDemo.warn))}
 }
 function save(){
  if(!integrated||!classData.id('T'))return true
  try{
   localDemo.write(storeKey(),{linked:[...linked],used:[...used],printed:[...printed],tasks:tasks.map(t=>t.done),notes:[...notes]})
   return true
  }catch{toast(localDemo.warn);return false}
 }
 function usedFor(i){
  const versions=i===0?[...used]:i===1?[4,9,13].map(id=>[id,files[id].version]):[]
  return versions.filter(([id])=>access.file(id))
 }
 const showMeeting=()=>access.allowed('T05-2')
 const recordRoutes={meeting:'T05-2',observations:'T05-1',feedback:'T05-4'}
 function jump(section){
  const target=$('.lesson-archive .la-'+section)
  if(!target)return
  target.setAttribute('tabindex','-1')
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 }
 function act(op){
  const i=librarySession
  if(route!=='T06-2'||!access.allowed('T06-2')||!prep[i])return
  if(['prep','progress','after','used','heading'].includes(op))return jump(op)
  if(Object.hasOwn(recordRoutes,op)){
   const target=recordRoutes[op]
   if(!access.allowed(target)||op==='observations'&&!access.allowed('T04-4'))return
   recordsUI.currentLesson(i);go(target);return
  }
  if(!showMeeting())return
  const info=prep[i],n=notes.get(i)||info
  if(op==='minutes'){
   dialog('준비 회의록',`<p class="details">${fmt(info.date,true)} · ${info.place} · ${teamName}</p><h3>${info.topic}</h3>
    <p>${info.detail}</p><div class="la-minutes"><h3>결정 사항</h3><p>${esc(n.decision)}</p><h3>결정한 이유</h3><p>${esc(n.reason)}</p></div>
    ${hint(notes.has(i)?'내가 저장한 결정 내용입니다.':'수업 준비 과정을 보여 주는 예시 회의록입니다.') }`,
    btn('닫기','close','secondary')+btn('결정 내용 수정','archive:edit','','PencilLine'))
  }else if(op==='edit'){
   dialog('준비 회의 결정 수정',`<p>${sessions[i].name} · ${fmt(info.date)}</p>
    ${field('결정 사항',`<textarea id="la-decision" class="hy-input" rows="3" maxlength="260" required>${esc(n.decision)}</textarea>`)}
    ${field('결정한 이유',`<textarea id="la-reason" class="hy-input" rows="3" maxlength="400" required>${esc(n.reason)}</textarea>`)}
    ${hint((integrated&&classData.id('T')?'이 브라우저의 내 계정에만 저장됩니다.':'체험 중인 화면에서만 바뀝니다.')+' 학생의 개인 정보는 적지 마세요.')}`,
    btn('취소','close','secondary')+btn('저장','archive:save','','Check'))
   $('#la-decision').focus()
  }else if(op==='save'&&modal.open&&$('#la-decision')){
   const fields=[$('#la-decision'),$('#la-reason')]
   for(const input of fields)if(!input.value.trim()){input.focus();toast('결정 사항과 이유를 모두 적어 주세요.');return}
   const previous=notes.get(i)
   notes.set(i,{decision:fields[0].value.trim(),reason:fields[1].value.trim()})
   if(!save()){if(previous)notes.set(i,previous);else notes.delete(i);return}
   closeDialog();render();toast('준비 회의 결정 내용을 반영했습니다.')
  }
 }
 function fileLine(f,v,canMark=false){
  const id=f.id
  let action=''
  if(canMark&&access.allowed('T03-4')){
   const assigned=linked.has(id),active=used.get(id)===v
   const label=!assigned?'수업에 연결':active?'사용 취소':used.has(id)?v+' 사용':'사용 표시'
   const command=assigned?'l:use:'+id:'connect:'+id+':'+v
   action=`<button type="button" class="hy-btn ${active?'quiet':'secondary'}" data-act="${command}" aria-label="${esc(f.name+' '+v+' '+label)}">${label}</button>`
  }
  const sym=({PPT:'Monitor','사진':'Image','영상':'Play','후기':'NotebookPen','그림 카드':'Image'})[f.type]||'FileText'
  const sub=[f.type,f.source,v,canMark&&printed.has(id+'-'+v)?'인쇄 완료':''].filter(Boolean).join(' · ')
  return `<div class="la-file">${row('file:'+id+(v!==f.version?':old':''),f.name,sub,sym)}${action}</div>`
 }
 function plan(i){
  const m=prep[i],n=notes.get(i)||m
  if(!showMeeting())return ''
  return `<section class="la-prep">${heading('준비 회의와 결정',txt('archive:minutes','회의록 보기',true))}
   <p class="la-meta">${fmt(m.date)} · ${m.place} · ${notes.has(i)?'내 기록':'예시 회의록'}</p>
   <h3>${esc(n.decision)}</h3><p>${esc(n.reason)}</p></section>`
 }
 function progress(i){
  const list=i?pastTasks:tasks
  const visible=list.filter(taskAllowed)
  if(!visible.length)return ''
  const count=i?visible.length:visible.filter(t=>t.done).length
  return `<section class="la-progress">${heading('준비할 일',`<strong>${count} / ${visible.length} 완료</strong>`)}
   <progress class="hy-progress" aria-label="수업 준비 진행률" value="${count}" max="${visible.length}"></progress>
   ${visible.map(t=>`<div class="la-task">${i?icon('CircleCheck',20):`<label><input type="checkbox" data-task="${tasks.indexOf(t)}" aria-label="${t.title}" ${t.done?'checked':''}></label>`}
   <button type="button" data-act="${i?'file:'+t.file:'task:'+tasks.indexOf(t)}"><strong>${t.title}</strong>
   <small>${t.role} 담당 · ${i||t.done?'완료':'기한 '+fmt(t.due)}</small></button>${icon('ChevronRight',16)}</div>`).join('')}</section>`
 }
 function after(i,extras){
  const info=recordsUI.archiveInfo(i)
  const m=info.decision
  const obs=info.progress?`<div class="la-observation">${heading('관찰 기록',txt('archive:observations','담당 기록지 보기',true))}
   ${info.progress}<p class="la-meta">학생별 내용은 담당 교사의 기록지에서만 확인합니다.</p></div>`:''
  const feedback=access.allowed('T05-4')?`<div class="la-feedback">${heading('수업 개선점',txt('archive:feedback','피드백 보기',true))}
   ${i===1?`<p>${improvements} <small>수업 회고 예시</small></p>`:''}
   ${info.suggestions.map(s=>`<p><small>${esc(s.activity)} · ${esc(s.status)}</small>${esc(s.suggestion)}</p>`).join('')}
   ${!i&&!info.suggestions.length?'<p class="la-meta">피드백에서 다음 수업을 위한 의견을 남길 수 있어요.</p>':''}</div>`:''
  const conclusion=showMeeting()?`<div class="la-conclusion">${heading('수업 후 회의',txt('archive:meeting','회의록 열기',true))}
   ${m?`<p><strong>${esc(m.direction||'계속 의논')}</strong>${m.task?' · '+esc(m.task):''}</p>
    <p class="la-meta">${esc([m.owner,m.deadline].filter(Boolean).join(' · '))}</p>${m.question?`<p>다음 질문 · ${esc(m.question)}</p>`:''}`:
    '<p class="la-meta">회의록에 저장한 결정 사항과 담당이 여기에 표시됩니다.</p>'}</div>`:''
  const album=extras.map(f=>fileLine(f,f.version)).join('')
  const media=album||!i?`<div class="la-photos">${heading('사진과 후기',!i?more('T06-3','사진 및 영상'):'')}
    ${album||'<p class="la-meta">아직 이 수업에 등록한 사진과 후기가 없습니다.</p>'}</div>`:''
  if(!media&&!obs&&!feedback&&!conclusion)return ''
  return `<section class="la-after"><h2>수업 후 기록</h2><div class="la-columns"><div>${media}${obs}</div><div>${feedback}${conclusion}</div></div></section>`
 }
 function view(){
  const i=librarySession,s=sessions[i]
  const group=files.filter(f=>access.file(f.id)&&(f.session===i||!i&&linked.has(f.id)))
  const selectLesson=select('sessionPick','수업 선택',sessions.map((l,n)=>[n,l.day+' · '+l.name]),i)
  const title=`<header class="la-heading"><div><p class="la-meta">${fmt(s.day,true)} · ${s.team} ${s.type}</p><h2>${s.name}</h2></div>
   ${field('수업 선택',selectLesson)}</header>`
  if(!prep[i]){
   const review=reviews.findIndex(r=>r[1]===i)
   return `<div class="lesson-archive">${title}${heading(s.type+' 자료',txt('bundle:0','이번 수업으로 돌아가기',true))}
   ${group.map(f=>fileLine(f,f.version)).join('')||empty('현재 볼 수 있는 자료가 없습니다.')}
   ${review>=0?row('review:'+review,reviews[review][0],'후기 초안','NotebookPen'):''}</div>`
  }
  const isPost=f=>f.session===i&&(f.type==='후기'||f.type==='사진'&&i===1)
  const prepared=group.filter(f=>!isPost(f))
  const usedNow=usedFor(i)
  const tools=i?txt('bundle:0','이번 수업으로',true):btn('기존 자료 연결','addFiles','secondary','Plus')
  const materials=`<section class="la-materials">${heading('수업 자료',tools)}
    ${prepared.map(f=>fileLine(f,!i&&linked.get(f.id)||f.version,!i)).join('')||empty('현재 볼 수 있는 자료가 없습니다.')}</section>`
  const actual=`<section class="la-used">${heading('당일 사용 자료',!i?more('T03-4','교안 및 활동지'):'')}
   ${usedNow.length?usedNow.map(([id,v])=>fileLine(files[id],v)).join(''):'<p class="la-meta">수업에 쓴 파일 옆에서 ‘사용 표시’를 누르면 해당 판본이 여기에 남습니다.</p>'}</section>`
  const meeting=plan(i),todo=progress(i),post=after(i,group.filter(isPost))
  const jumps=`<nav class="la-jumps" aria-label="수업 안에서 이동">
    ${meeting?txt('archive:prep','회의 결정'):''}${todo?txt('archive:progress','준비할 일'):''}${txt('archive:used','사용 자료')}${post?txt('archive:after','수업 후'):''}
   </nav>`
  return `<div class="lesson-archive">${title}${jumps}<div class="la-columns">
    <div>${materials}${actual}</div><div>${meeting}${todo}</div></div>
    ${post}<div class="la-top">${txt('archive:heading','수업 선택으로 돌아가기')}</div></div>`
 }
 return {reset,choose,save,usedFor,view,act}
})()
