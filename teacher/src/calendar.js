let date=lessonDay,team='전체',mine=false,camp=0
const agenda=[
 ['2026-08-01','하계 수양회 첫째 날','오전 10시','수양관','공동','행사','T02-3'],
 ['2026-08-02','하계 수양회 둘째 날','오전 10시','수양관','공동','행사','T02-3'],
 ['2026-11-14',previousLessonName,'오후 2시',isTeamTwo?'모둠 교실':'우슬초 교실',teamName,'수업','past'],
 [prepMeeting.day,prepMeeting.name,prepMeeting.time,prepMeeting.place,teamName,'회의','prep'],
 [lessonDay,currentLessonName+' 성경수업','오후 2시',isTeamTwo?'모둠 교실':'우슬초 교실',teamName,'수업','T03'],
 [lessonDay,otherTeam+' · '+(isTeamTwo?'길 잃은 양':'우리 가운데 거하신 예수님'),'오후 2시',isTeamTwo?'우슬초 교실':'모둠 교실',otherTeam,'수업','other'],
 ['2026-12-16','12월 교사 회의','오후 8시','회의실',teamName,'회의','T05-2'],
 ['2026-12-23','다음 수업 의논','오후 8시','회의실',teamName,'회의','T03-6'],
 [christmasEvent.day,christmasEvent.name,christmasEvent.time,'','공동','행사','garden'],
 ['2027-01-06','1월 수업 준비 회의','오후 8시','회의실',teamName,'회의','T03-6']
]
function events(){
 const rows=[...agenda,...tasks.map((t,i)=>[t.due,t.title,t.done?'완료':'마감',t.role+' 담당',teamName,'마감','task:'+i])]
 if(access.allowed('T03-6'))for(const item of savedLessonDrafts())if(item.date)rows.push([item.date,item.title,'시간 미정','장소 미정',item.team,'초안','draft:'+item.id])
 return rows.filter(r=>{
  const a=r[6]
  if(a.startsWith('task:'))return taskAllowed(tasks[+a.slice(5)])
  if(a.startsWith('T'))return access.allowed(a)
  return a!=='past'||access.allowed('T06')
 }).map(([day,name,time,place,team,kind,action])=>({day,name,time,place,team,kind,action,mine:team!==otherTeam,tone:({수업:'green',회의:'blue',행사:'yellow',초안:'yellow',마감:'purple'})[kind]})).sort((a,b)=>a.day.localeCompare(b.day))
}
function openDay(day){
 date=day;team='전체';mine=false;go('T02')
}
function calendar(id){
 if(id==='T02-3'){
  const choices=tabs(['수양회 첫째 날','수양회 둘째 날',christmasEvent.name].map((name,i)=>['camp:'+i,name]),'camp:'+camp,'행사 선택')
  if(camp===2)return `<div class="stack">${choices}${panel(christmasEvent.name,christmasSchedule()+fileRow(5,true))}</div>`
  const program=[
   ['하계 수양회 첫째 날','8월 1일 토요일','말씀과 찬양','이야기 그림 카드','색연필, 그림 카드','모둠 진행'],
   ['하계 수양회 둘째 날','8월 2일 일요일','함께 복습하기','그림 퀴즈','문제판, 스티커','복습 준비']
  ][camp]
  return `<div class="stack">${choices}
  <div class="cols">${panel(program[0],`<p class="details">${program[1]} · 수양관</p><div class="hy-stack">${[2,3].map((n,i)=>`<div class="hy-row">${badge('success',['10:00','11:00'][i])}${program[n]}</div>`).join('')}</div>`)}
  ${panel('교사 준비',`<p>담당　${program[5]}</p><p>준비물　${program[4]}</p>${btn('진행안 보기','campPlan','secondary','FileText')}`)}</div></div>`
 }
 const group=id==='T02-2',filter=group?team:'전체'
 const ev=events().filter(e=>(filter==='전체'||e.team===filter||e.team==='공동')&&(!group||!mine||e.mine))
 const month=date.slice(0,7),y=+month.slice(0,4),m=+month.slice(5),start=dayOf(month+'-01'),end=new Date(y,m,0).getDate()
 const dayEvents=ev.filter(e=>date===e.day)
 const next=ev.filter(e=>date<e.day).slice(0,3)
 const cells=Array.from({length:Math.ceil((end+start)/7)*7},(_,i)=>{
  const n=i-start+1
  if(n<1||n>end)return '<span></span>'
  const d=month+'-'+String(n).padStart(2,'0'),items=ev.filter(e=>e.day===d)
  return `<button data-act="date:${d}" aria-label="${m}월 ${n}일 일정 ${items.length}건" aria-pressed="${date===d}" class="${d===today?'today':''}"><b>${n}</b><div>${items.slice(0,3).map(t=>`<span class="cal-event ${t.tone}">${t.kind}</span>`).join('')}</div></button>`
 }).join('')
 const monthly=ev.filter(e=>e.day.startsWith(month))
 const program=dayEvents.map(e=>row('event:'+e.action,e.name,[e.time,e.place,e.team].filter(Boolean).join(' · '),e.kind==='회의'?'MessageCircle':e.kind==='수업'?'BookOpen':'CalendarCheck')).join('')
 return `<div class="stack">
 ${group?`<div class="hy-split">${tabs(['전체','1팀','2팀','공동'].map(t=>['team:'+t,t]),'team:'+team,'팀 선택')}<label class="hy-choice"><input type="checkbox" id="mine" ${mine?'checked':''}>내 담당 일정만</label></div>`:''}
 <div class="layout">
 <section class="hy-panel hy-stack calendar"><div class="hy-split"><h2>${y}년 ${m}월</h2><div class="hy-row">${txt('today','기준일')}${ib('month:-1','이전 달','ChevronLeft')}${ib('month:1','다음 달','ChevronRight')}</div></div>
 <div class="calendar-grid">${week.map(d=>`<strong>${d}</strong>`).join('')}${cells}</div>
 <div class="legend">${['수업','회의','행사·초안','마감'].map((n,i)=>`<span class="${['green','blue','yellow','purple'][i]}">${n}</span>`).join('')}</div></section>
 <div class="stack">${panel(fmt(date)+'요일',program?`<div class="hy-list">${program}</div>`:empty('이날은 예정된 일정이 없어요.'),badge('info',dayEvents.length+'건'))}
 ${id==='T02-1'?panel('이달 전체 일정',monthly.length?`<div class="hy-list">${monthly.map(e=>row('date:'+e.day,e.name,fmt(e.day)+' · '+e.time,'CalendarDays')).join('')}</div>`:empty('이달의 일정이 없습니다.')):panel('이후 일정',next.length?`<div class="hy-list">${next.map(e=>row('date:'+e.day,e.name,fmt(e.day)+' · '+e.time,'CalendarDays')).join('')}</div>`:empty('예정된 일정이 없습니다.',txt('today','기준일로 돌아가기')))}</div></div>
 </div>`
}
function calendarAction(a,x,z){
 if(a==='day')return openDay(x)
 if(a==='month'){
  const d=new Date(date+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+Number(x))
  if(d.getFullYear()<1900||d.getFullYear()>2200)return
  date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01'
 }else if(a==='date')date=x
 else if(a==='today')date=today
 else if(a==='team')team=x
 else if(a==='camp')camp=+x
 else if(a==='campPlan')return dialog('수양회 진행안',camp===0?'<p>말씀을 들은 뒤 모둠마다 그림 카드를 순서대로 펼쳐 봅니다. 원하는 그림 한 장에 색칠해 봅니다.</p>':'<p>어제 본 그림 카드를 두 장씩 보여 줍니다. 함께 복습하고 모둠별로 문제판에 스티커를 붙입니다.</p>')
 else if(a==='event'){
  if(x==='task')return homeAction('task',z)
  if(x==='draft')return openLessonDraft(Number(z))
  if(x==='prep')return dialog(prepMeeting.name,'<p>'+eventWhen(prepMeeting)+' · '+prepMeeting.place+'</p><ol><li>'+(isTeamTwo?'열두 지파 배치판과 성막 스티커 확인':'연극 역할과 대본 검토')+'</li><li>'+(isTeamTwo?'은혜와 진리를 설명할 표현 나누기':'그림 카드 인쇄 수량과 활동별 준비물 확인')+'</li></ol>',link('T01-3','준비할 일 확인'))
  if(x==='other'){
   const other=events().find(e=>e.action==='other')
   return dialog(other.name,`<p>${fmt(other.day)}요일 ${other.time} · ${other.place}</p><p>${isTeamTwo?'목자가 길 잃은 양을 찾는 이야기를 연극과 그림으로 만납니다.':'열두 지파 가운데 성막을 놓고, 우리 가운데 오신 예수님을 배웁니다.'}</p>`,auth.canSwitchTeam()?btn(otherTeam+' 교사 홈 보기','auth:team:'+(isTeamTwo?'1':'2')):btn('닫기','close','secondary'))
  }
  if(x==='past'){librarySession=1;return go('T06-2')}
  if(x==='garden'||x==='T02-3'){camp=x==='garden'?2:+date.slice(-2)-1;return go('T02-3')}
  return go(x)
 }
 render()
 if((a==='date'||a==='today')&&innerWidth<761)$('.layout>.stack')?.scrollIntoView({block:'start'})
}
