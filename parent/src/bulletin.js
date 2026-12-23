const bulletin=(()=>{
 const state=familyUI.current, statusKey=familyUI.statusKey
 const schedule=[
  {day:'2026-11-14',name:previousLessonName,type:teamName+' 성경수업',place:isTeamTwo?'모둠 교실':'우슬초 교실',bring:'편한 옷과 개인 물병',article:'last'},
  {day:'2026-10-24',name:'가을 숲 꾸미기',type:'공동 활동수업',place:'다목적실',bring:'주운 나뭇잎 두 장'},
  {day:lessonDay,name:currentLessonName,type:teamName+' 성경수업',place:isTeamTwo?'모둠 교실':'우슬초 교실',bring:'편안한 옷, 개인 물병',article:'letter'},
  {...christmasEvent,type:'공동 행사',article:'garden'}
 ].sort((a,b)=>a.day.localeCompare(b.day))
 function letters(){
  const entries=classData.received()
  const current=classData.currentLetter(entries)
  if(!current||familyUI.hasPreview())return [{...familyUI.letter(),id:'letter',tag:teamName,date:'12.08',day:familyUI.hasPreview()&&classData.id('T')?'':lessonDay}]
  return entries.map(n=>{
   const date=new Date(n.at)
   return {...n,id:current.uid===n.uid?'letter':'letter-'+n.uid,tag:teamName,date:String(date.getMonth()+1).padStart(2,'0')+'.'+String(date.getDate()).padStart(2,'0')}
  })
 }
 const list=()=>[
  ...letters(),
  {id:'garden',tag:'전체',date:'12.05',title:christmasNotice,day:christmasEvent.day,body:christmasText},
  {id:'story',tag:teamName,date:'11.18',title:'11월 수업 이야기가 도착했어요',body:(isTeamTwo?'11월 14일에는 ‘모세와 율법, 성막’ 이야기를 그림과 색칠 활동으로 만났습니다.':'11월 14일에는 ‘돌아온 아들’ 이야기를 연극으로 만났습니다.')+' 아이와 함께 나눈 이야기를 가정별로 정리했어요.\n\n우리 아이 이야기에서 선생님이 전한 수업 장면과 집에서 해 볼 활동을 확인해 주세요.'},
  {id:'last',tag:teamName,date:'11.10',title:'11월 성경수업 안내',day:'2026-11-14',body:isTeamTwo?'이번 토요일에는 모세와 율법, 성막 이야기를 배웁니다. 성막의 모습을 그림으로 살펴보고 색칠을 함께 해 볼 예정입니다. 편안한 옷을 입혀 주세요.':'이번 토요일에는 돌아온 아들을 기쁘게 맞이하는 아버지의 이야기를 배웁니다. 두 팔을 벌려 반가운 마음을 표현하고 인형으로 역할놀이를 해 볼 예정입니다. 함께 움직이기 편한 옷을 입혀 주세요.'}
 ].filter(item=>item.id!=='story'||access.allowed('P03'))
 const rows=items=>`<div class="hy-list fm-news">${items.map(n=>{
  const checked=state().confirmed.has(statusKey(n.id)),read=state().read.has(statusKey(n.id))
  const target=n.uid?'letter~'+n.uid:n.id
  return `<a class="notice-row" href="#P01-${target}"><span class="tag ${n.tag==='전체'?'blue':''}">${n.tag}</span><span>${esc(n.title)}${read?'':'<i class="unread" aria-label="새 글"></i>'}</span>${checked?badge('success','확인함'):''}<small>${n.date}</small></a>`
 }).join('')}</div>`
 function scheduleRows(items){
  return `<div class="hy-list">${items.map(e=>`<button class="upcoming" data-act="fm:day:${e.day}">
   <span class="datebox ${e.type.startsWith(teamName)?'green':'yellow'}"><b>${+e.day.slice(-2)}</b>${week[dayOf(e.day)]}요일</span>
   <span><strong>${e.name}</strong><small>${e.type} · ${e.time||'오후 2시'}</small></span>${icon('ChevronRight',17)}</button>`).join('')}</div>`
 }
 const previewNote=()=>auth.operator()&&familyUI.hasPreview()?`<div class="fm-preview"><span>${icon('Eye',17)}가정 ${familyKey()} 미리보기 · 발송 전</span><div class="hy-row">${integrated?more('T07-1','통신문 수정'):''}${txt('fm:finish','미리보기 종료')}</div></div>`:''
 function home(){
  const letter=familyUI.letter()
  const quick=[
   ['P03','우리 아이 이야기','선생님이 전하는 수업 장면','Heart','peach'],
   ['P05','가정 복습','그림과 이야기로 다시 만나기','BookOpen','mint'],
   ['P04','사진과 활동 영상','함께한 장면 둘러보기','Images','sky']
  ]
  return `<div class="stack home fm-home">
   ${previewNote()}
   <section class="hero"><div class="hero-art">${isTeamTwo?teamTwoArt:FAMILY_ART}</div><div class="hero-content">
   <div class="hero-time"><b>${icon('BookOpen',15)} 가정통신문</b>${teamName} 성경수업</div>
   <h1>${esc(letter.title)}</h1><p>${letter.uid?esc(letter.body):familyUI.hasPreview()?esc(letter.body):'12월 12일 (토) 오후 2시　·　'+currentLessonName}</p>
   <a class="hy-btn" href="#P01-letter${letter.uid?'~'+letter.uid:''}">${state().confirmed.has(statusKey('letter'))?'통신문 다시 보기':'가정통신문 읽기'}${icon('ArrowRight',17)}</a></div></section>
   ${board.home('P07')}
   <div class="cols fm-board">${panel('소식과 공지',rows(list().slice(0,3)),more('P01-all'),'home-card')}${access.allowed('P02')?panel('다가오는 일정',scheduleRows(schedule.filter(e=>e.day>=today)),more('P02','달력 보기'),'home-card'):''}</div>
   <div class="fm-shortcuts">${quick.filter(([key])=>access.allowed(key)).map(([key,title,caption,symbol,tone])=>`<a href="#${key}" class="fm-shortcut ${tone}"><i>${icon(symbol,25)}</i><span><strong>${title}</strong><small>${caption}</small></span>${icon('ChevronRight',18)}</a>`).join('')}</div>
   ${access.canWrite()?'<div class="fm-footlink">'+icon('MessageCircle')+'선생님께 전할 말씀이 있나요? '+more('P06','문의 작성')+'</div>':''}
  </div>`
 }
 function archive(){
  const f=state().filter
  const items=list().filter(n=>f==='전체'||(f==='읽지 않음'?!state().read.has(statusKey(n.id)):state().confirmed.has(statusKey(n.id))))
  return `<div class="stack">${previewNote()}${more('P01','부모님 홈')}${panel('소식과 공지',`${tabs(['전체','읽지 않음','확인함'].map(v=>['fm:filter:'+v,v]),'fm:filter:'+f,'공지 표시 기준')}${items.length?rows(items):empty(f==='읽지 않음'?'새 소식을 모두 읽었습니다.':'확인한 공지가 없습니다.',txt('fm:filter:전체','지난 공지 보기'))}`,badge('info',items.length+'건'))}</div>`
 }
 function scheduleCard(e,inCalendar=false){
  const data=[['CalendarDays','날짜',fmt(e.day,true)],['Clock','시간',e.time||'오후 2시'],['House','장소',e.place],['ClipboardList','준비물',e.bring]].filter(([, ,v])=>v)
  const details=inCalendar&&e.program?christmasSchedule():`<div class="fm-spec">${data.map(([s,k,v])=>`<div>${icon(s,17)}<small>${k}</small><b>${v}</b></div>`).join('')}</div>`
  return panel(e.name,`${details}
   ${inCalendar?(e.article?link('P01-'+e.article,'관련 안내문 읽기','secondary','FileText'):link('P04','수업 앨범 보기','secondary','Images')):btn('일정에서 보기','fm:day:'+e.day,'secondary','CalendarDays')}`,badge('success',e.type))
 }
 function article(id){
  const n=list().find(n=>n.id===id)
  const e=n.day?schedule.find(s=>s.day===n.day):null
  const confirmed=state().confirmed.has(statusKey(n.id))
  const attached=n.drawing||n.review
  return `<div class="stack fm-detail">
   ${id==='letter'?previewNote():''}
   <div class="hy-split"><a class="text-btn" href="#P01">${icon('ArrowLeft',16)} 소식과 공지</a>${more('P01-all','공지 목록')}</div>
   <div class="layout"><article class="hy-panel fm-letter">
   <div class="hy-row">${badge('success',id==='letter'?'가정통신문':n.tag+' 공지')} <small>${n.uid?classData.time(n.at)+' · '+esc(n.name):id==='letter'&&familyUI.hasPreview()&&classData.id('T')?'보내기 전 · '+esc(classData.name('T')):'2026.'+n.date+'　·　우슬초 '+(n.tag==='전체'?'':n.tag)}</small></div>
   <h1>${esc(n.title)}</h1>${e?.program?christmasSchedule():`<p class="fm-prose">${esc(n.body)}</p>`}
   ${attached?`<div class="fm-attachments"><h3>함께 볼 자료</h3><div class="hy-list">
    ${n.drawing?row('fm:picture',isTeamTwo?'성막 그림 카드':'목자와 양 그림 카드','그림 크게 보기','Image'):''}
    ${n.review?row('fm:attached',n.review.title||'가정 복습 활동','선생님이 준비한 가정 복습','BookOpen'):''}
   </div></div>`:''}
   ${id==='story'?link('P03','우리 아이 이야기 읽기','secondary','Heart'):''}
   <div class="fm-letter-end">${btn(confirmed?'확인했어요':'내용을 확인했어요','fm:confirm:'+n.id,confirmed?'secondary':'',confirmed?'CheckCheck':'Check')}${confirmed?'<small>'+(n.uid?'보낸 선생님이 확인 여부를 볼 수 있어요.':classData.id('P')?'내 계정에 확인 상태를 저장했어요.':'이 화면에서만 확인 상태가 바뀝니다.')+'</small>':''}</div>
   </article><div class="stack">${e&&access.allowed("P02")?scheduleCard(e):''}${access.canWrite()?panel('선생님께 문의',`<p class="details">안내문을 읽고 궁금한 점을 남겨 보세요.</p>${btn('문의 작성','fm:ask:'+id,'secondary','MessageCircle')}`):''}</div></div>
  </div>`
 }
 function calendar(){
  const date=state().calendar,year=+date.slice(0,4),month=+date.slice(5,7),start=dayOf(date.slice(0,7)+'-01'),end=new Date(year,month,0).getDate()
  const current=schedule.find(e=>e.day===date),thisMonth=schedule.filter(e=>e.day.startsWith(date.slice(0,7)))
  const cells=Array.from({length:Math.ceil((start+end)/7)*7},(_,i)=>{
   const n=i-start+1
   if(n<1||n>end)return '<span></span>'
   const d=date.slice(0,8)+String(n).padStart(2,'0'),event=schedule.find(e=>e.day===d)
   return `<button class="${d===today?'today':''}" data-act="fm:select:${d}" aria-pressed="${d===date}" aria-label="${month}월 ${n}일 ${event?.name||''}"><b>${n}</b>${event?`<div><span class="cal-event ${event.type.startsWith(teamName)?'green':'yellow'}">${event.type.startsWith(teamName)?'수업':'행사'}</span></div>`:''}</button>`
  }).join('')
  return `<div class="layout fm-calendar">
   <section class="hy-panel hy-stack calendar"><div class="hy-split"><h2>${year}년 ${month}월</h2><div class="hy-row">${txt('fm:today','기준일')}${ib('fm:month:-1','이전 달','ChevronLeft')}${ib('fm:month:1','다음 달','ChevronRight')}</div></div>
   <div class="calendar-grid">${week.map(n=>`<strong>${n}</strong>`).join('')}${cells}</div><div class="legend"><span class="green">${teamName} 수업</span><span class="yellow">공동 행사</span></div>${hint('시안의 기준일은 2026년 12월 8일입니다.')}</section>
   <div class="stack" id="fm-day">${current?scheduleCard(current,true):panel(fmt(date)+'요일',empty('이날은 확정된 일정이 없습니다.'))}
   ${panel('이달의 일정',thisMonth.length?scheduleRows(thisMonth):empty('일정이 확정되면 여기에 표시됩니다.',txt('fm:day:'+lessonDay,'12월 수업 보기')))}</div></div>`
 }
 function act(a,x){
  const s=state()
  switch(a){
   case 'day':s.calendar=x;if(route!=='P02')return go('P02');break
   case 'select':s.calendar=x;break
   case 'today':s.calendar=today;break
   case 'month':{
    const d=new Date(s.calendar+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+Number(x))
    if(d.getFullYear()<1900||d.getFullYear()>2200)return
    const m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')
    s.calendar=schedule.find(e=>e.day.startsWith(m))?.day||m+'-01';break
   }
   case 'picture':return dialog(isTeamTwo?'성막 그림 카드':'목자와 양 그림 카드',`<div class="fm-picture">${isTeamTwo?teamTwoArt:LAMB}</div><p>${isTeamTwo?'열두 지파 가운데 성막을 찾아볼까요? 손으로 가리켜 보아도 좋아요.':'양을 찾아볼까요? 손으로 가리키거나 소리로 흉내 내도 좋아요.'}</p>`)
   case 'attached':return openPractice('linked')
   case 'ask':{const n=list().find(n=>n.id===x);if(n)return practiceUI.ask(n.title,n.author);return}
   case 'filter':s.filter=x;break
   case 'confirm':{
    const key=statusKey(x),wasConfirmed=s.confirmed.has(key)
    const set=value=>value?s.confirmed.add(key):s.confirmed.delete(key)
    set(!wasConfirmed)
    if(!classData.saveParent(s)){set(wasConfirmed);return}
    toast(wasConfirmed?'확인 표시를 취소했어요.':auth.familyPreview()?'미리보기에서만 확인했어요.':'이 가정에서 확인한 공지로 표시했어요.')
    break
   }
   default:return
  }
  render()
  if(innerWidth<=760&&['select','day','today'].includes(a))$('#fm-day')?.scrollIntoView({block:'start'})
 }
 function view(id){
  if(id==='P01')return home()
  if(id==='P02')return calendar()
  if(id==='P01-all')return archive()
  return article(id.slice(4))
 }
 return {view,act,rows,list}
})()
