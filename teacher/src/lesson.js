const stages=isTeamTwo?[
 ['14:00','모세와 성막 돌아보기','전체수업 담당','모세를 통해 주신 율법을 떠올리고 장막 그림을 함께 봅니다.',4],
 ['14:10','열두 지파 가운데 성막 놓기','활동 담당','열두 지파의 장막을 따라가며 빈자리를 살펴봅니다. 가운데에 성막 스티커를 붙이거나 자리를 짚습니다.',1],
 ['14:25','우리 가운데 오신 예수님','말씀 담당','요한복음 1장 14절과 17절을 읽고 예수님과 열두 제자의 이야기, 은혜와 진리를 나눕니다.',0],
 ['14:40','개별수업과 말씀 복습','개별수업 담당','성막 그림을 고르거나 말씀을 따라 쓰면서 기억에 남은 장면을 다시 봅니다.',2]
]:[
 ['14:00','말씀과 주제 소개','전체수업 담당','목자와 양의 그림을 보여 주고 목자가 양을 위해 하는 일을 함께 떠올립니다.',0],
 ['14:10','연극 · 잃은 양을 찾는 목자','연극 담당','양을 세어 보고, 없어진 양을 찾는 목자의 모습을 연극으로 보여 줍니다.',1],
 ['14:25','전체 활동 · 다시 만나는 기쁨','활동 담당','두 팔을 벌리거나 얼굴 표정으로 다시 만난 기쁨을 표현합니다.',2],
 ['14:40','개별수업으로 이어 가기','개별수업 담당','그림 고르기와 글자 따라 쓰기 중 편한 방법으로 참여합니다.',3]
]
const activities=isTeamTwo?[
 ['성막 그림 고르기','성막과 장막 카드','그림을 보고 가운데 놓을 성막을 찾아봅니다.','보기 수를 줄이거나 실물 카드를 함께 봅니다.','Image'],
 ['말씀 따라 쓰기','말씀 활동지','성막이나 말씀 중 한 단어를 골라 따라 씁니다.','손가락으로 모양을 따라가도 좋아요.','PencilLine'],
 ['가운데에 스티커 붙이기','열두 지파 배치판과 성막 스티커','열두 지파의 위치를 살펴보고 성막을 붙입니다.','눈길이나 손짓으로 자리를 정하고 교사가 붙이는 것을 도울 수 있어요.','Pointer']
]:[
 ['양 그림 고르기','그림 카드 두 장','양과 나뭇잎 중 양을 골라 봅니다.','보기 수를 줄이거나 양 인형으로 바꿔 봅니다.','Image'],
 ['글자 따라 쓰기','활동지와 색연필','손가락이나 색연필로 ‘양’을 따라 씁니다.','큰 글자 위에 손가락을 올려 보는 것으로 대신할 수 있어요.','PencilLine'],
 ['인형으로 다시 이야기하기','양 인형','선생님이 숨겨 둔 양을 함께 찾아봅니다.','인형을 보기 편한 곳에 두고 시선이나 손짓으로 찾아봅니다.','HeartHandshake']
]
const curriculum=[
 ['창조','창세기 1장 1절','우리가 지내는 세상을 살펴봅니다.'],['하나님의 사랑','요한복음 10장 11절','목자의 돌봄을 통해 하나님의 사랑을 알아봅니다.'],
 ['말씀','시편 119편 105절','길을 비추는 빛과 말씀의 역할을 함께 생각합니다.'],['하늘나라','마태복음 13장 31절','작은 겨자씨 이야기를 살펴봅니다.'],
 ['죄','로마서 3장 23절','우리의 잘못을 돌아봅니다.'],['예수님','요한복음 3장 16절','하나님이 보내신 예수님을 알아봅니다.']
]
const teamTwoUnits=[
 ['모세와 율법, 성막','요한복음 1장 17절','모세를 통해 주신 율법과 성막을 살펴봅니다.'],
 ['우리 가운데 거하신 예수님','요한복음 1장 14절','열두 지파 가운데 성막을 놓고 우리 가운데 오신 예수님을 배웁니다.']
]
function courseUnits(){
 if(courseTeam==='1팀')return curriculum
 return courseYear==='2026'?teamTwoUnits:[['씨앗과 말씀','마가복음 4장 14절','씨 뿌리는 이야기에서 말씀의 의미를 함께 배웁니다.'],curriculum[0],curriculum[2]]
}
function courseLink(i){
 if(courseYear==='2025')return courseTeam==='2팀'&&!i?txt('bundle:3','10월 작은 씨앗',true):''
 if(courseTeam!==teamName)return auth.canSwitchTeam()&&(courseTeam==='2팀'||i===1)?txt('auth:team:'+(isTeamTwo?'1':'2'),otherTeam+' 교사 홈 보기',true):''
 const last=txt('bundle:1','11월 '+previousLessonName,true)
 const now=more('T03','12월 '+currentLessonName)
 return isTeamTwo?(i===0?last:now):(i===1?last+now:'')
}
let chosenActivity=0,courseTeam=teamName,courseYear='2026',courseDraft=null
const blankLesson=()=>({title:'',date:'',refs:[],team:teamName})
let editing=blankLesson()
let lessonDrafts=[],activeLessonDraft=null,nextLessonDraft=1
let lessonOwner='',lessonStorageFailed=false
function lessonAccountId(){return integrated?classData.id('T'):''}
function draftEntry(){return lessonDrafts.find(item=>item.id===activeLessonDraft)}
function draftFields(value){
 if(!value||typeof value.title!=='string'||typeof value.date!=='string'||!Array.isArray(value.refs)||!value.refs.every(i=>Number.isInteger(i)&&files[i])||!['1팀','2팀'].includes(value.team))throw Error('lesson draft')
 return {...value,title:value.title.slice(0,80),date:/^\d{4}-\d\d-\d\d$/.test(value.date)?value.date:'',refs:[...value.refs]}
}
function selectLessonDraft(id){
 const item=lessonDrafts.find(item=>item.id===id)
 if(!item)return false
 activeLessonDraft=id;editing=item.editing;courseDraft=item.course;draft=item.saved
 return true
}
function newLessonDraft(){
 const item={id:nextLessonDraft++,editing:blankLesson(),course:null,saved:null}
 lessonDrafts.unshift(item);selectLessonDraft(item.id)
}
function resetLessonDrafts(){
 lessonDrafts=[];activeLessonDraft=null;nextLessonDraft=1;decision=null;lessonStorageFailed=false
 courseTeam=teamName;courseYear='2026';newLessonDraft()
}
function lessonAccountChanged(){
 lessonOwner=lessonAccountId();resetLessonDrafts();recordsUI.accountChanged();lessonArchive.reset()
 if(!lessonOwner)return
 try{
  const data=localDemo.read('data.lesson.'+lessonOwner,null)
  if(!data)return
  if(!Array.isArray(data.entries))throw Error('lesson data')
  const entries=data.entries.map(item=>{
   if(!Number.isSafeInteger(item.id)||item.id<1)throw Error('lesson id')
   const course=Array.isArray(item.course)&&item.course.length===3&&item.course.every(s=>typeof s==='string')?item.course:null
   const saved=item.saved?draftFields(item.saved):null
   if(saved&&(!Array.isArray(saved.files)||saved.files.length!==saved.refs.length||!saved.files.every(s=>typeof s==='string')))throw Error('lesson files')
   return {id:item.id,editing:draftFields(item.editing),course,saved}
  })
  if(!entries.length||new Set(entries.map(item=>item.id)).size!==entries.length)throw Error('lesson entries')
  lessonDrafts=entries;nextLessonDraft=Math.max(0,...entries.map(item=>item.id))+1
  decision=data.decision&&['direction','task','owner','deadline'].every(k=>typeof data.decision[k]==='string')?data.decision:null
  selectLessonDraft(data.active)||selectLessonDraft(entries[0].id)
 }catch{resetLessonDrafts();lessonStorageFailed=true;queueMicrotask(()=>toast(localDemo.warn))}
}
function ensureLessonDraft(){
 if(lessonAccountId()!==lessonOwner)lessonAccountChanged()
 if(!draftEntry())newLessonDraft()
}
function persistLessonDraft(showError=true){
 if(!lessonOwner)return true
 try{
  if(lessonOwner!==lessonAccountId())return false
  localDemo.write('data.lesson.'+lessonOwner,{entries:lessonDrafts,active:activeLessonDraft,decision})
  lessonStorageFailed=false
  return true
 }catch{
  if(showError||!lessonStorageFailed)toast(localDemo.warn)
  lessonStorageFailed=true;return false
 }
}
function savedLessonDrafts(){
 ensureLessonDraft()
 return lessonDrafts.filter(item=>item.saved).map(item=>({...item.saved,id:item.id}))
}
function changeCourse(){courseTeam=$('#courseTeam').value;courseYear=$('#courseYear').value;render()}
function cacheDraft(){
 if(!$('#draftName')||!access.allowed('T03-6'))return
 ensureLessonDraft()
 editing.title=$('#draftName').value
 editing.date=$('#draftDate').value
 const visibleRefs=$$('[data-draft-file]').map(t=>+t.value)
 editing.refs=[...editing.refs.filter(i=>!visibleRefs.includes(i)),...$$('[data-draft-file]:checked').map(t=>+t.value)]
 persistLessonDraft(false)
 const status=$('#draftStorage')
 if(status&&status.textContent!==lessonStorageStatus())status.textContent=lessonStorageStatus()
 const list=$('#draftList')
 if(list)list.innerHTML=draftListContent()
}
function lessonStorageStatus(){
 return lessonStorageFailed?'브라우저 저장 실패 · 현재 화면에만 남아 있습니다.':lessonOwner?'이 브라우저에 입력 내용을 임시 저장합니다.':'미리보기 · 이번 창에만 입력 내용이 남습니다.'
}
function openLessonDraft(id){
 if(!access.allowed('T03-6'))return
 ensureLessonDraft()
 if(!selectLessonDraft(id))return
 persistLessonDraft();go('T03-6')
}
function sessionHeading(){
 return `<div class="lesson-banner"><div class="hy-stack"><div>${badge('success',teamName+' 성경수업')} <small>　12월 12일 토요일 · 오후 2시</small></div><h2>${currentLessonName}</h2><p>${isTeamTwo?lessonGoal:curriculum[1][2]}</p><small>${isTeamTwo?lessonTheme:'2과 하나님의 사랑'}　·　${lessonRef}</small>${link("T03-5","디지털 교구 준비","secondary prep-link","Pointer")}</div>${isTeamTwo?teamTwoArt:LAMB}</div>`
}
const stepsHTML=(full=false)=>`<div class="hy-list">${stages.map(([time,title,owner,desc],i)=>`<div class="step">
 <button data-act="l:stage:${i}"><time>${time}</time><span><strong>${title}</strong><small>${owner}</small></span>${icon('ChevronRight',17)}</button>${full?`<p class="details">${desc}</p>`:''}</div>`).join('')}</div>`
function draftListContent(){
 const rows=lessonDrafts.filter(item=>item.saved||item.editing.title||item.editing.date||item.editing.refs.length).map(item=>row('l:open:'+item.id,item.editing.title.trim()||item.saved?.title||'제목 미정',`${item.editing.date?fmt(item.editing.date,true):'날짜 미정'} · ${item.editing.team}`,'NotebookPen',badge(item.id===activeLessonDraft?'info':item.saved?'success':'notice',item.id===activeLessonDraft?'편집 중':item.saved?'저장됨':'임시 저장'))).join('')
 return rows?`<div class="hy-list">${rows}</div>`:empty('아직 저장한 초안이 없습니다.')
}
function draftPage(){
 ensureLessonDraft()
 const d=(access.allowed('T05-2')?decision:null)||{}
 const materials=[...linked].filter(([i])=>access.file(i))
 for(const i of editing.refs)if(access.file(i)&&!materials.some(([existing])=>existing===i))materials.push([i,files[i].version])
 return `<div class="layout"><div class="stack">${panel('다음 회차',`<div>${badge('info',editing.team)} ${badge(draft?'success':'notice',draft?'저장한 초안 있음':'작성 중')}</div>
 ${field('수업 제목',`<input id="draftName" maxlength="80" class="hy-input" value="${esc(editing.title)}" placeholder="새 수업 제목을 입력하세요">`)}
 ${field('예정일 · 미정이면 비워 두세요',`<input type="date" id="draftDate" class="hy-input" min="2026-12-13" max="2200-12-31" value="${esc(editing.date)}">`)}
 <div><h3>가져올 수업 자료</h3>${materials.map(([i,v])=>`<label class="hy-choice"><input type="checkbox" data-draft-file value="${i}" ${editing.refs.includes(i)?'checked':''}>${esc(files[i].name)} · ${esc(v)}</label>`).join('')||empty('가져올 수업 자료가 없습니다.')}</div>
 ${hint('학생 관찰과 개인 초안은 복사하지 않습니다.','LockKeyhole')}
 <div class="hy-row">${btn(draft?'초안 수정 저장':'초안 만들기','l:save','','Check')}<span id="draftStorage" role="status" class="hy-caption">${esc(lessonStorageStatus())}</span></div>`)}</div>
 <div class="stack">${panel('내 수업 초안',`<div id="draftList">${draftListContent()}</div>`,btn('새 초안','l:new','secondary','Plus'))}
 ${panel('지난 회의에서 정한 내용',`<h3>${esc(d.direction||'단원 미정')}</h3><p>${esc(d.task||'아직 확정한 준비 사항이 없습니다.')}</p><small>${esc([d.owner,d.deadline].filter(Boolean).join(' · '))}</small>${more('T05-2','회의록 보기')}`)}
 ${courseDraft?panel('선택한 교육과정',`<b>${esc(courseDraft[0])}</b><p>${esc(courseDraft[2])}</p><small>${esc(courseDraft[1])}</small>`):''}
 ${draft?panel('저장한 회차',`<h3>${esc(draft.title)}</h3><p>${draft.date?fmt(draft.date,true):'날짜 미정'} · ${esc(draft.team)}</p><small>${esc(draft.files.filter((_,i)=>access.file(draft.refs[i])).join(', ')||'가져온 자료 없음')}</small>${draft.date?btn('달력에서 보기','day:'+draft.date,'secondary','CalendarDays'):''}`):''}</div></div>`
}
function lesson(id){
 if(id==='T03-1'){
  const list=courseUnits()
  return `<div class="stack"><div class="hy-row">${select('courseYear','교육과정 연도',['2026','2025'],courseYear)}${select('courseTeam','교육과정 팀',['1팀','2팀'],courseTeam)}${badge('info','교육과정 예시')}</div>
  <div class="cols">${list.map(([title,verse,desc],i)=>panel(`${courseTeam==='2팀'&&courseYear==='2026'?(11+i)+'월':(i+1)+'과'}　${title}`,`<small>${verse}</small><p>${desc}</p>
  <div class="hy-row">${courseLink(i)||'<small>연결된 회차 없음</small>'}</div>
  <div>${btn(courseTeam===teamName?'이 과로 수업 준비':teamName+' 수업에 활용','l:unit:'+i,'secondary','Plus')}</div>`)).join('')}</div></div>`
 }
 if(id==='T03-2')return `<div class="stack">${sessionHeading()}${panel('전체수업 진행 순서',stepsHTML(true),more('T03-4','수업 자료'))}</div>`
 if(id==='T03-3')return `<div class="stack">${sessionHeading()}<div class="trio">${activities.map(([title,items,desc,alt,sym],i)=>panel(title,`<small>준비물 · ${items}</small><p>${desc}</p><p class="details">${alt}</p>${btn(i===chosenActivity?'선택한 활동 보기':'이 활동 고르기','l:activity:'+i,i===chosenActivity?'':'secondary',i===chosenActivity?'Check':'Plus')}`,icon(sym,21))).join('')}</div>${hint('활동 중 쉬어 가거나 다른 방법을 선택해도 좋습니다.')}<div>${link('T04','학생별 참여 방법 확인','secondary','UsersRound')}</div></div>`
 if(id==='T03-4'){
  const groups=[['전체수업',false],['개별수업',true]]
  return `<div class="stack"><div class="hy-split">${hint('자료명을 누르면 판본을 확인할 수 있어요. 사용 표시한 판본만 기록지에 남습니다.')}${btn('자료 연결','addFiles','secondary','Plus')}</div>
  ${groups.map(([title,personal])=>panel(title,`<div class="hy-list">${[...linked].filter(([i])=>access.file(i)).filter(([i])=>(files[i].group==='개별수업')===personal).map(([i,v])=>`<div class="split-file"><div>${fileRow(i,true)}<small>연결 ${v}${used.has(i)?' · 사용 '+used.get(i):''}</small></div>
  <div class="hy-row"><label class="hy-choice"><input type="checkbox" data-print="${i}" ${printed.has(i+'-'+v)?'checked':''}>인쇄 완료</label>${btn(used.get(i)===v?'사용 취소':used.has(i)?v+'으로 변경':'사용 표시','l:use:'+i,used.get(i)===v?'quiet':'secondary',used.get(i)===v?'CircleCheck':'Check')}</div></div>`).join('')||empty('연결한 자료가 없습니다.')}</div>`)).join('')}
  <div class="hy-split"><p>실제 사용 자료 <b>${usedFiles().length}개</b></p>${txt('bundle:0','수업 모아보기',true)}${link('T05-1','수업 기록지로 이동','','NotebookPen')}</div></div>`
 }
 if(id==='T03-5')return teacherTools.view()
 if(id==='T03-6')return draftPage()
 return `<div class="stack">${sessionHeading()}<div class="cols"><div class="stack">
 ${panel('수업 순서',stepsHTML(),more('T03-2','전체수업'))}${panel('개별수업',`<b>${activities[chosenActivity][0]}</b><small>준비물 · ${activities[chosenActivity][1]}</small>`,more('T03-3','활동 고르기'))}</div>
 <div class="stack">${taskPanel()}${access.allowed('T06')?panel('수업 자료',`<div class="hy-list">${[...linked.keys()].filter(access.file).slice(0,3).map(i=>fileRow(i,true)).join('')}</div>${link('T03-4','교안 및 활동지 보기','secondary','BookOpen')}${txt('bundle:0','수업 모아보기',true)}`,badge('info',[...linked.keys()].filter(access.file).length+'개 연결')):''}</div></div></div>`
}
function lessonAction(x,z,el){
 const i=+z
 switch(x){
 case 'unit':{
  const list=courseUnits()
  if(!access.allowed('T03-6')||!list[i])return
  ensureLessonDraft()
  if(draft||editing.title||editing.date||editing.refs.length)newLessonDraft()
  courseDraft=list[i];draftEntry().course=courseDraft;editing.title=courseDraft[0];editing.team=teamName
  persistLessonDraft();go('T03-6');break}
 case 'new':
  if(!access.allowed('T03-6'))return
  ensureLessonDraft()
  if(draft||editing.title||editing.date||editing.refs.length||courseDraft){newLessonDraft();persistLessonDraft()}
  render();$('#draftName')?.focus();break
 case 'open':return openLessonDraft(i)
 case 'save':
  if(!access.allowed('T03-6')||!$('#draftName'))return
  cacheDraft()
  if(!editing.title.trim()){$('#draftName').focus();toast('수업 제목을 입력해 주세요.');return}
  if(!$('#draftDate').reportValidity())return
  const prior=draft
  const refs=editing.refs.filter(i=>access.file(i))
  const next={...editing,title:editing.title.trim(),refs,files:refs.map(i=>files[i].name+' · '+(linked.get(i)||files[i].version))}
  draftEntry().saved=next;draft=next
  if(!persistLessonDraft()){draftEntry().saved=prior;draft=prior;render();return}
  render();dialog(prior?'초안을 수정했어요':'초안을 만들었어요',`<h3>${esc(draft.title)}</h3><p>${draft.date?fmt(draft.date,true)+' 일정에 추가했습니다.':'날짜를 입력하면 달력에 나타납니다.'}</p>`,draft.date?btn('달력에서 보기','day:'+draft.date,'','CalendarDays'):btn('확인','close'));break
 case 'stage':{const [time,name,owner,desc,num]=stages[i];dialog(name,`<small>${time} · ${owner}</small><p>${desc}</p><h3>단계별 자료</h3>${fileRow(num)}`,i===3?link('T03-3','개별수업 보기'):btn('순서로 돌아가기','close','secondary'));break}
 case 'activity':chosenActivity=i;render();dialog(activities[i][0],`<p>이번 수업의 개별 활동으로 선택했어요.</p><small>준비물　${activities[i][1]}</small><p>${activities[i][2]}</p>${hint(activities[i][3])}`,i<2?btn('학생 화면으로 보기','l:play:'+i):link('T03','이번 수업 보기'));break
 case 'use':{
  if(!access.allowed('T03-4')||!access.file(i)||!linked.has(i))return
  const wasUsed=used.get(i)===linked.get(i)
  if(wasUsed)used.delete(i);else used.set(i,linked.get(i))
  if(lessonArchive.save())toast(wasUsed?'사용 표시를 해제했어요.':'수업 기록지에 반영했어요.')
  render();break
 }
 case 'play':teacherTools.launch(i?'trace':'pick');break
 }
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.dataset.print!=null){
  const i=+el.dataset.print,key=i+'-'+linked.get(i)
  if(el.checked)printed.add(key);else printed.delete(key)
  lessonArchive.save()
 }
 if(el.hasAttribute('data-draft-file'))cacheDraft()
})
