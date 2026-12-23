const symbols=['House','CalendarDays','BookOpen','UsersRound','NotebookPen','FolderOpen','MessageCircle','ClipboardList']
const brand=`<a href="#T01" class="brand" aria-label="우슬초 홈"><span><img alt="" src="${LOGO}"></span>우슬초</a>`
const navLink=(id,active)=>!access.allowed(id)?'':`<a class="nav-link" href="#${id}" ${active===id?'aria-current="page"':''}>${icon(symbols[mainIds.indexOf(id)],20)}${PAGES[id]}</a>`
const navList=active=>mainIds.map(id=>navLink(id,active)).join('')
function frame(active){
 const unread=notices.filter(n=>!n.read&&noticeAllowed(n)).length
 $('#rail').innerHTML=`${brand}<div class="rail-cap">교사 공간</div>
 <nav aria-label="교사 메뉴">${navList(active)}</nav>
 <div class="rail-end"><button class="nav-link" data-act="menu">${icon('LayoutGrid',18)}전체 메뉴</button><button class="nav-link" data-act="guide">${icon('CircleHelp',19)}시안 이용 안내</button></div>`
 $('#mobile').innerHTML=`${['T01','T02','T03','T06'].map(id=>navLink(id,active)).join('')}<button class="nav-link" data-act="menu" ${['T04','T05','T07','T08'].includes(active)?'aria-current="page"':''}>${icon('Menu',20)}전체</button>`
 $('#header').innerHTML=`<div class="bar">
 <div class="only-mobile">${brand}</div>
 <div class="crumb">${route==='T01'?icon('CalendarDays',18)+fmt(today,true):`<a href="#T01">교사 공간</a>${icon('ChevronRight',14)}<a href="#${active}">${PAGES[active]}</a>${route!==active?icon('ChevronRight',14)+PAGES[route]:''}`}</div>
 <div class="tools">${integrated?platform.changeRole():''}<a href="#P01" class="role-hop" aria-label="부모님 공간으로 이동">${icon('HeartHandshake',17)}<span>부모님 공간</span></a><button class="quick-search" aria-label="자료 검색" data-act="find">${icon('Search',17)}<span>자료 검색</span><kbd>⌘ K</kbd></button>
 <button class="bell" data-act="notifications" aria-label="공지사항, 읽지 않은 글 ${unread}개">${icon('Bell',21)}${unread?'<i></i>':''}</button>
 <button class="account" data-act="account" aria-label="내 담당 정보"><i>${icon('Sprout',20)}</i><span>${esc(auth.personalName()||teamName+' 선생님')}</span>${icon('ChevronDown',15)}</button>${auth.logoutButton()}
 </div></div>`
}
const tabZero=['홈','일정 요약','이번 수업','담당 학생','기록 현황','보관함','소통 현황']
function render(){
 if(!auth.signedIn())return
 if(isAdmin())return platform.renderAdmin()
 if(isStudent())return studentUI.draw()
 if(!access.allowed(route))return platform.blocked(route)
 if(isParent()){familyUI.render();platform.filter($('.workspace'));return}
 const active=route.split('-')[0]
 const i=mainIds.indexOf(active)
 const old=document.activeElement
 const savedFocus=old?.dataset?.act
 const views=[home,calendar,lesson,peopleUI.view,recordsUI.view,library,peopleUI.view,board.view]
 const content=(route==='T01'?auth.teamTabs('담당 팀 체험'):'')+views[i](route)
 const sub=Object.keys(PAGES).filter(k=>k.startsWith(active)&&access.allowed(k))
 frame(active)
 const title=`<div class="page-title"><h1>${PAGES[active]}</h1>${(i===2&&!['T03-1','T03-6'].includes(route))||(i===6&&!classData.id('T'))?`<small>12월 12일 · ${teamName} 성경수업</small>`:''}</div>`
 const nav=`<nav class="hy-tabs subnav" aria-label="${PAGES[active]} 상세 메뉴">${sub.map(k=>`<a href="#${k}" ${k===route?'aria-current="page"':''}>${k===active?tabZero[i]:PAGES[k]}</a>`).join('')}</nav>`
 $('#main').innerHTML=`${route==='T01'||active==='T08'?'':title+nav}${content}`
 platform.filter($('.workspace'))
 const cur=$('.subnav [aria-current]')
 if(cur&&cur.offsetLeft+cur.offsetWidth>cur.parentElement.clientWidth)cur.parentElement.scrollLeft=Math.max(0,cur.offsetLeft-(cur.parentElement.clientWidth-cur.clientWidth)/2)
 if(!modal.open){
  if(savedFocus)$$('[data-act]').find(el=>el.dataset.act===savedFocus&&el.offsetWidth)?.focus({preventScroll:true})
  else if(old?.id)document.getElementById(old.id)?.focus({preventScroll:true})
 }
}
function navigate(){
 document.body.classList.remove('ad-blocked')
 document.body.classList.toggle('integrated',integrated)
 if(isStudent()){studentUI.previewing()?studentUI.reset():studentUI.leave();document.body.classList.remove("is-student");document.documentElement.classList.remove("sd-large")}
 closeDialog()
 const key=location.hash.slice(1)
 if(key.startsWith('T05')&&(route.startsWith('T03')||route.startsWith('T02')))recordsUI.currentLesson()
 const before=route
 route=auth.resolve(board.base(key))
 if(before!==route&&(before==='T08'||before==='P07'))board.reset()
 if(!route.startsWith('T')&&before.startsWith('T'))recordsUI.stopTimer()
 if(before==='P05')practiceUI.stop()
 $('.workspace').scrollTop=0
 if(before[0]!==route[0])$('#toast').classList.remove('show')
 if(['login','signup','joined'].includes(route))return auth.entryScreen()
 document.body.classList.remove('is-login')
 if(!access.allowed(route))return platform.blocked(route)
 if(isStudent()){
  if(!auth.operator())return studentUI.navigateStudent(route)
  const id=route
  route='A03'
  return studentUI.preview(id)
 }
 document.body.classList.toggle('is-admin',isAdmin())
 if(isParent())familyUI.markRead()
 if(isParent()!==before.startsWith('P'))$('#toast').classList.remove('show')

 const space=isAdmin()?'관리자':isParent()?'부모님 공간':'교사 공간'
 document.body.classList.toggle('family',isParent())
 $('#rail').setAttribute('aria-label',space)
 $('footer').firstChild.textContent='우슬초 '+space+' '
 document.title=PAGES[route]+' · 우슬초 '+space
 render()
 $('#main').dataset.route=route
 window.scrollTo(0,0)
 $('#main').focus({preventScroll:true})
}
function quickSearch(){
 dialog('자료 검색',`<label class="hy-search">${icon('Search')}<input id="finder" class="hy-input" type="search" placeholder="수업명, 주제, 자료 이름" aria-label="찾을 내용"></label><div id="found" aria-live="polite">${recentList(4)}</div>`,btn('통합 검색에서 보기','allResults','secondary','SlidersHorizontal'))
 $('#finder').focus()
}
function uiAction(act,el){
 if(act.startsWith('auth:'))return auth.act(act.slice(5))
 if(!auth.allowedAction(act))return
 if(!auth.signedIn())return closeDialog()
 if(act.startsWith('school:'))return exchange.act(act,el)
 if(act.startsWith('ad:'))return platform.act(...act.split(':').slice(1))
 if(act.startsWith('am:')&&isAdmin())return memberAdmin.act(act,el)
 if(act.startsWith('ar:')&&isAdmin())return resourceAdmin.act(act,el)
 if(!isAdmin()&&!access.action(act))return
 if(isStudent())return act==='close'?closeDialog():studentUI.act(act,el)
 const [a,x,z]=act.split(':')
 switch(a){
  case 'board':return board.act(x,z)
  case 'prep':return teacherTools.act(x,z)
  case 'fm':return familyUI.act(x,z,el)
  case 'st':return storiesUI.act(act,el)
  case 'pr':return practiceUI.act(x,z,el)
  case 'p':return peopleUI.act(act,el)
  case 'rb':
  case 'r':return recordsUI.act(act,el)
  case 'close':return closeDialog()
  case 'go':return go(x)
  case 'menu':return dialog('전체 메뉴',`<nav class="menu-list" aria-label="모든 교사 화면">${mainIds.filter(key=>access.allowed(key)).map(key=>`<section>${navLink(key,route.split('-')[0])}<div>${Object.keys(PAGES).filter(k=>k.startsWith(key+'-')&&access.allowed(k)).map(k=>`<a href="#${k}" ${k===route?'aria-current="page"':''}>${PAGES[k]}</a>`).join('')}</div></section>`).join('')}</nav>`,btn('시안 이용 안내','guide','quiet','CircleHelp')+btn('역할 전환','ad:switch','secondary','UsersRound'),'all-pages')
  case 'notifications':return dialog('공지사항',noticeList(3),link('T01-1','공지사항 전체 보기','secondary'))
  case 'account':return dialog('내 담당 정보','<div class="profile"><b>'+esc(auth.personalName()||teamName+' 선생님')+'</b><p>개별수업 · 수업 준비 · 가정 소통</p></div>'+hint(teamName+' 교사 A의 수업 예시입니다. 관리자가 배정과 권한을 변경할 수 있습니다.'),btn('역할 전환','ad:switch','secondary','UsersRound')+link('T01-3','준비할 일 보기'))
  case 'guide':return dialog('시안 이용 안내',`<p>2026년 12월 8일을 기준으로 만든 가상의 ${teamName} 교사 화면입니다.</p><ol><li>홈에서 준비할 일을 체크해 보세요.</li><li>수업 관리에서 교안을 사용 표시한 뒤 기록지를 확인해 보세요.</li><li>회의록의 결정 사항을 다음 수업 초안에 담아 일정에서 확인할 수 있습니다.</li></ol>${hint('통합 플랫폼의 수업 초안은 계정별로 이 브라우저에 저장됩니다. 실제 개인정보를 입력하지 마세요.','LockKeyhole')}`,link('T03','이번 수업 보기'))
  case 'find':return quickSearch()
  case 'allResults':resetFilter();filters.q=$('#finder').value;return go('T06-1')
  case 'task':case 'toggle':case 'readAll':case 'notice':return homeAction(a,x)
  case 'day':case 'date':case 'month':case 'today':case 'event':case 'camp':case 'campPlan':case 'team':return calendarAction(a,x,z)
  case 'l':return lessonAction(x,z,el)
  default:return libraryAction(a,x,z,el)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b){uiAction(b.dataset.act,b);return}
 const dest=e.target.closest('a[href^="#"]')
 if(dest){
  e.preventDefault()
  const id=dest.getAttribute('href').slice(1)
  if(id==='main')$('#main').focus()
  else go(id)
 }
})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='ad-key')return roleAccess.change(t.value)
 if(t.matches('[data-am]'))return memberAdmin.change(t)
 if(t.matches('[data-ar]'))return resourceAdmin.change(t)
 if(t.matches('[data-plan]'))return teacherTools.change(t)
 if(t.dataset.task!=null){
  tasks[+t.dataset.task].done=t.checked;lessonArchive.save();render()
  $('[data-task="'+t.dataset.task+'"]')?.focus({preventScroll:true})
 }else if(t.id==='mine'){mine=t.checked;render()}
 else if(t.matches('[data-filter]')){filters[t.dataset.filter]=t.value;refreshResults()}
 else if(t.id==='sessionPick'){lessonArchive.choose(+t.value);render()}
 else if(t.id==='courseTeam'||t.id==='courseYear')changeCourse()
 else if(t.id==='albumTarget'){albumTarget=t.value;render()}
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='finder'){
  const results=matchFiles({q:t.value})
  $('#found').innerHTML=results.length?`<div class="hy-list">${results.map(i=>fileRow(i,true)).join('')}</div>`:empty('검색 결과가 없습니다.')
 }
 if(t.id==='archiveQuery'){filters.q=t.value;refreshResults()}
 if(t.id==='draftDate'||t.id==='draftName')cacheDraft()
})
document.addEventListener('keydown',e=>{
 if(!auth.signedIn())return
 if(isStudent()){
  if(e.key==='Escape'&&!modal.open)studentUI.exit()
  return
 }
 if(isParent()||isAdmin()||route==='blocked')return
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='finder')uiAction('allResults')
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='question')uiAction('ask')
 if(access.allowed('T06')&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();quickSearch()}
})
modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()})
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()
})
window.addEventListener('hashchange',navigate)
if(integrated)auth.start()
navigate()
