const isAdmin=()=>route[0]==='A'
const platform=(()=>{
 const marks=['UsersRound','UserRound','ShieldCheck','FolderOpen','Images']
 const ids=roleMenus('A')
 const wordmark=`<a href="#A01" class="brand" aria-label="우슬초 관리자 홈"><span><img alt="" src="${LOGO}"></span>우슬초</a>`
 const changeRole=()=>auth.previewControl()+(auth.operator()?`<button class="ad-hop" data-act="ad:switch" aria-label="역할 전환" aria-haspopup="dialog">${icon('UsersRound',19)}<span>역할 전환</span>${icon('ChevronDown',15)}</button>`:'')
 const nav=(id,short=false)=>`<a class="nav-link" href="#${id}" ${id===route?'aria-current="page"':''}>${icon(marks[ids.indexOf(id)],20)}${short?['회원','배정','권한','자료'][ids.indexOf(id)]:PAGES[id]}</a>`
 const menu=()=>dialog('관리자 전체 메뉴',`<nav aria-label="관리자 전체 메뉴">${ids.map(id=>nav(id)).join('')}</nav>`,btn('변경 이력','ad:log','secondary','Clock'))
 function switcher(){
  const icons={A:'ShieldCheck',T:'BookOpen',P:'HeartHandshake',S:'Sprout'}
  const labels={A:'회원과 접근 권한 관리',T:'교사 A · 수업과 학생 관리',P:'연결된 가정의 소식과 활동',S:'오늘의 말씀과 디지털 활동'}
  dialog('역할 전환',`<div class="ad-switcher">${['A','T','P','S'].map(r=>{
   const accounts=(r==='P'||r==='S')?['A','B']:['A']
   const enabled=accounts.filter(k=>access.allowed(r+'01',k))
   const key=enabled[0]||'A'
   return `<button data-act="ad:open:${r}:${key}" ${!enabled.length?'disabled':''}>${icon(icons[r],23)}<span><strong>${roles[r]}</strong><small>${enabled.length?labels[r]:'현재 사용 중지'}</small></span>${route[0]===r?icon('Check',20):''}</button>`
  }).join('')}</div>${hint('관리자용 미리보기입니다. 가입한 계정의 개별 권한은 로그아웃 후 해당 계정으로 확인하세요.','Info')}`,link('A03','접근 권한 설정','secondary','ShieldCheck'))
 }
 function open(r,k='A'){
  if(!access.allowed(r+'01',k))return toast('사용이 중지된 계정입니다.')
  closeDialog()
  if(r==='P')familyUI.selectKey(k)
  if(r==='S'){studentProfile=k;if(route==='blocked')route='A03';return studentUI.preview()}
  go(r+'01')
 }
 function renderAdmin(){
  const focus=document.activeElement?.dataset?.act
  $('#rail').innerHTML=`${wordmark}<div class="rail-cap">관리자</div><nav aria-label="관리자 메뉴">${ids.map(id=>nav(id)).join('')}</nav>
   <div class="rail-end"><button class="nav-link" data-act="ad:log">${icon('Clock')}변경 이력</button><button class="nav-link" data-act="ad:help">${icon('CircleHelp')}시안 이용 안내</button></div>`
  $('#mobile').innerHTML=ids.slice(0,4).map(id=>nav(id,true)).join('')+`<button data-act="ad:menu" class="nav-link" ${ids.indexOf(route)>3?'aria-current="page"':''}>${icon('Menu',20)}전체</button>`
  $('#header').innerHTML=`<div class="bar"><div class="only-mobile">${wordmark}</div><div class="crumb">${icon('CalendarDays')}${fmt(today,true)}</div><div class="tools">${changeRole()}<button class="account" data-act="ad:help" aria-label="관리자 시안 이용 안내"><i>${icon('ShieldCheck',20)}</i><span>관리자</span></button>${auth.logoutButton()}</div></div>`
  const screen=route==='A03'?roleAccess:route==='A01'||route==='A02'?memberAdmin:resourceAdmin
  $('#main').innerHTML=`<div class="page-title"><h1>${PAGES[route]}</h1>${route==='A01'?link('A03','접근 권한 설정','','ShieldCheck'):btn('변경 이력','ad:log','quiet','Clock')}</div><div class="ad-content">${auth.teamTabs("관리할 팀")}${screen.view(route)}</div>`
  $$('.ad-content tr,.am-approval-row').forEach(row=>{
   const title=row.querySelector('tbody th,td strong,div strong')?.textContent
   if(title)row.querySelectorAll('[data-act]').forEach(b=>b.setAttribute('aria-label',title+' '+b.textContent))
  })
  if(focus&&!modal.open)$$('[data-act]').find(b=>b.dataset.act===focus&&b.offsetWidth)?.focus({preventScroll:true})
 }
 function act(x,z,k){
  switch(x){
   case 'menu':return menu()
   case 'switch':return switcher()
   case 'open':return open(z,k)
   case 'help':return dialog('통합 플랫폼 이용 안내',`<p>관리자에서 회원을 검토하고 역할별로 허용할 메뉴를 정하세요. 상단의 ‘역할 전환’으로 실제 화면을 확인할 수 있습니다.</p><p>학생 화면은 ‘메뉴 → 미리보기 끝내기’로 돌아옵니다.</p>${hint('회원과 교사에서 가입 요청을 검토하고 개별 권한을 설정하세요. 계정과 권한은 이 브라우저에 저장됩니다.','LockKeyhole')}`,link('A03','접근 권한 설정'))
   case 'log':return dialog('변경 이력',adminHistory.length?`<p>이 브라우저에서 변경한 내용을 최근 순으로 표시합니다.</p><ol class="ad-history">${adminHistory.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>`:empty('아직 이 창에서 변경한 설정이 없습니다.'))
   case 'role':case 'toggle':return roleAccess.act(x,z)
  }
 }
 // Apply the same route and action rules to secondary links, dialogs and shortcuts.
 function filter(root){
  if(isAdmin()||isStudent())return
  if(integrated){
   root.querySelector('.role-hop')?.remove()
  }
  for(const el of root.querySelectorAll('a[href^="#"], [data-act]')){
   const id=el.hash?.slice(1)
   if(id&&Object.hasOwn(PAGES,id)&&(!auth.canRoute(id)||!access.allowed(id))||el.dataset.act&&(!auth.allowedAction(el.dataset.act)||!access.action(el.dataset.act)))el.remove()
  }
  if(!access.permits('Tedit')&&route.startsWith('T04')){
   for(const el of root.querySelectorAll('[data-pp-bind^="obs."]'))el.disabled=true
  }
 }
 function blocked(id){
  document.body.classList.remove('is-student','family','is-admin')
  $('#rail').innerHTML='';$('#mobile').innerHTML=''
  document.body.classList.add('ad-blocked')
  $('#header').innerHTML=`<div class="bar">${wordmark}<div class="tools">${changeRole()}${auth.logoutButton()}</div></div>`
  const front=id[0]+'01'
  $('#main').innerHTML=`<section class="ad-denied">${icon('LockKeyhole',32)}<h1>이 화면을 열 수 없습니다</h1><p>계정 상태와 허용된 메뉴를 확인하세요.</p>${access.allowed(front)&&front!==id?link(front,roles[id[0]]+' 홈으로'):btn('역할 전환','ad:switch')}</section>`
  $('#main').dataset.route='blocked'
  route='blocked'
  document.title='접근 제한 · 우슬초'
  $('#main').focus()
 }
 return {changeRole,renderAdmin,act,filter,blocked}
})()
