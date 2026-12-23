// The active session chooses one classroom profile. Only a demo admin can switch roles.
const auth=(()=>{
 const demos=[
  ['teacher','교사','T','A','BookOpen'],['admin','관리자','A','A','ShieldCheck'],
  ['parent-a','부모님 A','P','A','HeartHandshake'],['parent-b','부모님 B','P','B','HeartHandshake'],
  ['student-a','학생 A','S','A','Sprout'],['student-b','학생 B','S','B','Sprout']
 ].map(([id,label,role,key,symbol])=>({id,label,role,key,symbol}))
 const demo=id=>demos.find(d=>d.id===id)
 let account=null,previewKey='',receipt=null
 const operator=()=>!integrated||account?.role==='A'
 const signedIn=()=>!integrated||!!account
 const home=()=>account.role+'01'
 const excludes=id=>!!account?.hidden?.includes(id)
 const personalName=()=>account?.name||''
 const personalKey=role=>account?.name&&account.role===role?'member:'+account.id:''
 const familyPreview=()=>account?.role==='T'&&!!previewKey&&familyKey()===previewKey
 const canRoute=id=>{
  if(operator())return true
  if(!account)return false
  if(id[0]===account.role){
   if(id[0]==='P')return familyKey()===account.key
   if(id[0]==='S')return studentKey()===account.key
   return true
  }
  return id[0]==='P'&&familyPreview()&&access.contact(previewKey)&&access.allowed('T07-1')
 }
 function allowedAction(action){
  if(operator()||action==='close'||action.startsWith('auth:'))return true
  if(action==='sd:exit')return account?.role==='T'&&isStudent()&&studentUI.previewing()
  if(!signedIn()||/^(a[dmr]:|fm:(family|switch|finish))/.test(action))return false
  if(action.startsWith('board:'))return board.allowed(route)
  if(action.startsWith('school:'))return signedIn()&&!isStudent()
  if(action.startsWith('go:'))return canRoute(action.split(':')[1])
  if(isParent())return /^(fm|pr|st):/.test(action)
  if(isStudent())return /^(sd|art|sm):/.test(action)
  return route.startsWith('T')&&!/^(fm|pr|st|sd|art|sm):/.test(action)
 }
 function replaceRoute(id){
  if(location.hash!=='#'+id)history.replaceState(null,'','#'+id)
 }
 function resolve(id){
  if(!integrated)return Object.hasOwn(PAGES,id)?id:ENTRY
  if(!account){
   if(id==='signup'||id==='joined'&&receipt)return id
   if(id)replaceRoute('login')
   return 'login'
  }
  id=classData.resolveLetter(id)
  if(!Object.hasOwn(PAGES,id)||!canRoute(id)||(!operator()&&!access.allowed(id))){
   id=home()
   replaceRoute(id)
  }
  if(id[0]!=='P')previewKey=''
  return id
 }
 function reason(next){
  if(!next)return '아이디와 비밀번호를 확인해 주세요.'
  if(next.status==='pending')return '관리자 승인 대기 중입니다. 승인 후 로그인해 주세요.'
  if(next.status==='rejected')return '가입 신청이 거절되었습니다. 관리자에게 문의해 주세요.'
  if(next.status==='suspended')return '사용이 정지된 계정입니다. 관리자에게 문의해 주세요.'
  if(!access.allowed(next.role+'01',next.key))return next.role==='P'?'사용이 중지된 계정입니다. 연결된 학생과 가정 상태를 확인해 주세요.':'사용이 중지된 계정입니다. 관리자에서 회원 상태를 확인해 주세요.'
  return ''
 }
 function activate(next){
  const changed=account?.id!==next.id
  account={...next,label:next.name||next.label}
  if(changed){board.reset();classData.reset();lessonAccountChanged()}
  if(changed&&(next.role==='T'||next.role==='A')){
   peopleUI.selectTeacher(identity('T'))
   recordsUI.currentLesson()
   peopleUI.restoreNotice()
  }
  if(account.role==='P'){familyUI.selectKey(account.key);if(changed)familyUI.restore()}
  if(account.role==='S'){studentProfile=account.key;studentUI.reset()}
 }
 function start(){
  localDemo.start()
  const id=localDemo.tab()
  if(!id)return
  const next=demo(id)||enrollment.find(id)
  if(reason(next))localDemo.tab(null)
  else activate(next)
 }
 function refresh(){
  if(!account)return
  const next=demo(account.id)||enrollment.find(account.id)
  const error=reason(next)
  if(error){logout();toast(error);return}
  if(isAdmin()&&route==='A01'&&!modal.open){render();return}
  if(!operator()){activate(next);navigate()}
 }
 function logout(){
  closeDialog()
  studentUI.reset()
  account=null;previewKey='';receipt=null
  localDemo.tab(null)
  board.reset();classData.reset();lessonAccountChanged()
  clearTimeout(toastTimer)
  $('#toast').textContent=''
  replaceRoute('login')
  navigate()
 }
 const mark=`<span class="lg-mark"><img alt="" src="${LOGO}" width="128" height="115"><span>우슬초</span></span>`
 const fieldHtml=(form,id,label,placeholder,secret=false)=>{
  const key=form+'-'+id
  const props=secret?'type="password" maxlength="64" autocomplete="new-password"':id==='name'?'type="text" maxlength="20" autocomplete="off"':'type="text" maxlength="24" autocapitalize="none" autocomplete="off"'
  return `<div class="lg-field"><label for="${key}">${label}</label><div class="lg-input">
   <input id="${key}" class="hy-input" ${props} spellcheck="false" aria-describedby="${form}-error" placeholder="${placeholder}" required>
   ${secret?`<button type="button" class="lg-eye" data-act="auth:reveal:${key}" aria-label="${label} 표시" aria-controls="${key}" aria-pressed="false">${icon('Eye',21)}</button>`:''}
   </div></div>`
 }
 // Only the sample teacher and administrator can move between demonstration teams.
 const canSwitchTeam=()=>!account||['teacher','admin'].includes(account.id)
 function teamTabs(label='체험 팀'){
  if(!canSwitchTeam())return ''
  return `<div class="team-choice"><span>${label}</span><div role="group" aria-label="${label}">${[1,2].map(n=>`<button type="button" data-act="auth:team:${n}" aria-pressed="${teamName===n+'팀'}">${n}팀</button>`).join('')}</div></div>`
 }
 function switchTeam(value,target){
  if(!['1','2'].includes(value)||teamName===value+'팀'||!canSwitchTeam())return
  const url=new URL(location.href)
  if(value==='2')url.searchParams.set('team','2')
  else url.searchParams.delete('team')
  // An approved personal account never changes team by changing the URL.
  if(integrated){
   if(account)localDemo.tab(account.id,value==='2')
   else localDemo.tab(null)
  }
  url.hash=route==='signup'?'signup':route==='login'?'login':isAdmin()?route:target==='archive'?'T06-1':'T01'
  location.replace(url.href)
 }
 const loginForm=()=>`<div class="lg-brand-side">${mark}</div>
  <div class="lg-signin-side"><form id="login-form" aria-label="우슬초 로그인" autocomplete="off" novalidate>
   <div class="lg-heading"><h1>로그인</h1><button type="button" data-act="auth:signup">회원가입</button></div>
   <p class="lg-sub">팀을 고른 뒤 체험 계정을 선택해 주세요.</p>
   ${teamTabs()}
   <div class="lg-demos" role="group" aria-label="체험 계정 선택">${demos.map(d=>`<button type="button" data-demo="${d.id}" data-act="auth:pick:${d.id}" aria-pressed="false">${icon(d.symbol,21)}${d.label}${icon('Check',18)}</button>`).join('')}</div>
   ${fieldHtml('login','id','아이디','아이디를 입력해 주세요')}
   ${fieldHtml('login','code','비밀번호','비밀번호를 입력해 주세요',true)}
   <p id="login-error" class="lg-error" role="alert"></p>
   <button type="submit" class="hy-btn large lg-submit" id="login-submit">로그인</button>
   <div class="lg-foot">${icon('LockKeyhole',16)}<span>실제 개인정보는 입력하지 마세요.</span>
    <button type="button" data-act="auth:demos" aria-haspopup="dialog">체험 안내</button></div>
  </form></div>`
 const joinForm=()=>`<form id="join-form" aria-labelledby="join-title" autocomplete="off" novalidate>
  <div class="lg-top">${mark}<button type="button" data-act="auth:login">${icon('ArrowLeft',17)}로그인</button></div>
  <h1 id="join-title">회원가입</h1>
  ${teamTabs("가입할 팀")}
  <p class="lg-sub">관리자가 승인하면 로그인할 수 있어요.</p>
  <fieldset class="lg-roles"><legend>신청 역할</legend><div>
   ${['T','P','S'].map(r=>`<label for="join-${r}"><input type="radio" name="join-role" id="join-${r}" value="${r}" required><span>${roles[r]}</span></label>`).join('')}
  </div></fieldset>
  ${fieldHtml('join','name','이름 또는 별명','수업에서 사용할 별명')}
  ${fieldHtml('join','id','아이디','영문으로 시작하는 4~24자')}
  ${fieldHtml('join','code','비밀번호','8자 이상, 체험용으로만 사용해 주세요',true)}
  ${fieldHtml('join','confirm','비밀번호 확인','비밀번호를 다시 입력해 주세요',true)}
  <p class="lg-local">${icon('LockKeyhole',17)}<span>이 브라우저에만 저장됩니다. 실제 개인정보나 다른 곳에서 쓰는 비밀번호는 입력하지 마세요.</span></p>
  <p id="join-error" class="lg-error" role="alert"></p>
  <button type="submit" class="hy-btn large lg-submit" id="join-submit">가입 신청</button>
 </form>`
 const joined=()=>`<section class="lg-done">${mark}
   <h1>가입 신청을 마쳤어요</h1>
   <p><strong>${esc(receipt.name)}</strong>님의 ${roles[receipt.role]} 계정 <b>${esc(receipt.id)}</b>은 승인 대기 중입니다.</p>
   <p>같은 브라우저에서 관리자 체험 계정으로 로그인한 뒤 ${teamName} <strong>회원과 교사</strong>에서 신청을 검토하세요.</p>
   ${btn('로그인 화면으로','auth:login','large lg-submit')}
 </section>`
 function entryScreen(){
  document.body.classList.remove('is-admin','family','is-student','ad-blocked')
  document.body.classList.add('is-login')
  for(const id of ['rail','header','mobile'])$('#'+id).replaceChildren()
  document.title=({login:'로그인',signup:'회원가입',joined:'가입 신청 완료'})[route]+' · 우슬초'
  const main=$('#main')
  main.dataset.route=route
  main.innerHTML=route==='signup'?joinForm():route==='joined'?joined():loginForm()
  const form=main.querySelector('form')
  if(form){
   form.addEventListener('submit',submit)
   form.addEventListener('input',()=>{
    clearErrors(form)
    form.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed','false'))
   })
   if(route==='login'&&receipt)$('#login-id').value=receipt.id
   receipt=null
  }
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
 }
 function clearErrors(form){
  form.querySelector('.lg-error').textContent=''
  for(const el of form.querySelectorAll('[aria-invalid]'))el.removeAttribute('aria-invalid')
 }
 function error(form,message,field){
  form.querySelector('.lg-error').textContent=message
  if(field){field.setAttribute('aria-invalid','true');field.focus()}
 }
 async function submit(event){
  event.preventDefault()
  const form=event.currentTarget,joining=form.id==='join-form'
  const button=form.querySelector('[type=submit]')
  if(button.disabled||account)return
  clearErrors(form)
  const get=key=>form.querySelector('#'+(joining?'join-':'login-')+key)
  const id=get('id').value.trim().toLowerCase(),password=get('code').value
  const invalid=(message,field)=>error(form,message,field)
  const role=form.querySelector(':checked')?.value
  const name=get('name')?.value.trim()
  if(joining){
   if(!role)return invalid('신청할 역할을 골라 주세요.',form.querySelector('[type=radio]'))
   if(!enrollment.validName(name))return invalid('이름이나 별명을 20자 이내로 입력해 주세요.',get('name'))
   if(!enrollment.pattern.test(id))return invalid('아이디는 영문으로 시작해 영문, 숫자, - 또는 _로 4~24자를 입력해 주세요.',get('id'))
   if(password.trim().length<8)return invalid('체험용 비밀번호를 8자 이상 입력해 주세요.',get('code'))
   if(get('confirm').value!==password)return invalid('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.',get('confirm'))
  }else{
   if(!id)return invalid('아이디를 입력하거나 체험 계정을 선택해 주세요.',get('id'))
   if(!password)return invalid('비밀번호를 입력해 주세요.',get('code'))
  }
  button.disabled=true;form.setAttribute('aria-busy','true')
  try{
   if(joining){
    if(!await enrollment.create({name,id,role},password))return invalid('이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.',get('id'))
    if(!form.isConnected)return
    receipt={name,id,role}
    replaceRoute('joined');navigate();return
   }
   const example=demo(id)
   const next=example?(password==='1234'?example:null):await enrollment.verify(id,password)
   if(!form.isConnected)return
   const message=reason(next)
   if(message)return invalid(message,next?null:get('code'))
   activate(next)
   localDemo.tab(next.id)
   replaceRoute(home())
   navigate()
  }catch{
   if(form.isConnected)invalid(!globalThis.crypto?.subtle?'이 브라우저에서는 계정 확인을 지원하지 않습니다. 최신 Chrome에서 열어 주세요.':localDemo.warn)
  }finally{button.disabled=false;form.removeAttribute('aria-busy')}
 }
 function chooseDemo(){
  dialog('체험 계정 안내',`<p>화면에 있는 계정을 고르고 <strong>로그인</strong>을 누르세요. 체험용 비밀번호는 1234입니다.</p><p>직접 만든 계정은 <strong>관리자 → 회원과 교사</strong>에서 승인하면 이용할 수 있어요.</p>${hint('같은 팀의 가정 A와 학생 A, 가정 B와 학생 B가 각각 연결됩니다. 공동 게시판은 두 팀이 함께 씁니다. 실제 개인정보는 입력하지 마세요.','LockKeyhole')}`)
 }
 const logoutButton=()=>!integrated?'':`<button type="button" class="lg-out" title="${esc(account.label)} 로그아웃" data-act="auth:logout" aria-haspopup="dialog" aria-label="${esc(account.label)} 로그아웃"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5"/></svg><span>로그아웃</span></button>`
 const previewControl=()=>familyPreview()?btn('미리보기 끝내기','auth:back','secondary','X'):''
 function act(command){
  const [name,value,target]=command.split(':')
  if(name==='team')return switchTeam(value,target)
  if(!account){
   if(name==='signup'||name==='login'){if(!$('form[aria-busy]'))location.hash=name;return}
   if(name==='demos')return chooseDemo()
   if(name==='pick'&&demo(value)){
    closeDialog();clearErrors($('#login-form'))
    if($('#login-code').type==='text')act('reveal:login-code')
    $('#login-id').value=value
    $('#login-code').value='1234'
    $$('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(value===b.dataset.demo)))
    $('#login-submit').focus({preventScroll:true})
   }
   if(name==='reveal'){
    const pin=document.getElementById(value),show=pin.type==='password'
    pin.type=show?'text':'password'
    const eye=$('[aria-controls="'+value+'"]')
    eye.setAttribute('aria-pressed',String(show))
    eye.innerHTML=show?'숨기기':icon('Eye',21)
   }
   return
  }
  if(name==='back'&&familyPreview())return go('T07-1')
  if(name==='logout'){
   if(isStudent())studentUI.quiet()
   if(isParent())practiceUI.stop()
   return dialog(account.label+' 계정에서 로그아웃할까요?',isStudent()?'<p>로그인 화면으로 돌아가요.</p>':'<p>가입 정보와 저장한 내용은 이 브라우저에 남습니다. 다른 계정으로 다시 로그인할 수 있어요.</p>',btn('취소','close','secondary large')+btn('로그아웃','auth:confirm','large'),isStudent()?'sd-modal':'')
  }
  if(name==='confirm'&&modal.open&&modal.querySelector('[data-act="auth:confirm"]'))logout()
 }
 const identity=role=>integrated&&account?.role===role?account.id:''
 return {identity,teamTabs,canSwitchTeam,start,refresh,demo,entryScreen,resolve,operator,signedIn,canRoute,allowedAction,previewControl,logoutButton,act,familyPreview,personalKey,personalName,excludes,
  beginFamily:key=>{if(account?.role==='T'&&route==='T07-1')previewKey=key}}
})()
