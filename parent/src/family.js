const isParent=()=>route.startsWith('P')
const familyKey=()=>familyUI.key()
const askTeacher=subject=>practiceUI.ask(subject)
const openPractice=key=>practiceUI.open(key)

// Previews are scoped to the preview session. Published copies have explicit recipients.
const familyUI=(()=>{
 const ids=Object.keys(PAGES).filter(k=>k.startsWith('P')&&!k.includes('-'))
 const symbols=['House','CalendarDays','Heart','Images','BookOpen','MessageCircle','ClipboardList']
 const homeLink=`<a href="#P01" class="brand" aria-label="우슬초 부모님 홈"><span><img alt="" src="${LOGO}"></span>우슬초</a>`
 const initial={
  title:'12월 성경수업 안내',body:'안녕하세요, 우슬초 '+teamName+'입니다.\n\n이번 토요일에는 아이들과 함께 ‘'+currentLessonName+'’ 이야기를 나눕니다. '+(isTeamTwo?'열두 지파 가운데 성막 스티커를 붙여 보고 말씀이 육신 되어 우리 가운데 오신 예수님과 열두 제자를 배워요. 말씀 카드도 함께 골라 볼 거예요.\n\n편안한 옷과 개인 물병을 준비해 주세요.':'목자가 잃어버린 양을 찾는 연극을 보고 그림 카드로 이야기를 다시 떠올려 볼 거예요.\n\n편안하게 움직일 수 있는 옷을 입혀 주세요. 아이가 익숙한 작은 인형이 있다면 함께 가져와도 좋습니다.')+'\n\n토요일에 반갑게 뵙겠습니다.',
  drawing:true,review:null
 }
 const createState=()=>({read:new Set(['story','last']),confirmed:new Set(),calendar:lessonDay,filter:'전체',practice:'lamb',notes:[],draft:{topic:'수업 준비',body:''},answers:{}})
 const homes={A:createState(),B:createState()}
 let selected='A',previewCopy=null,previewState=null
 const personal=new Map()
 const current=()=>{
  if(auth.familyPreview())return previewState
  const id=classData.id('P')
  if(!id)return homes[selected]
  if(!personal.has(id))personal.set(id,{...createState(),key:selected})
  return personal.get(id)
 }
 const restore=()=>{personal.delete(classData.id('P'));classData.restoreParent(current())}
 const hasPreview=()=>Boolean((!integrated||auth.familyPreview()||auth.operator()&&!previewCopy?.owner)&&previewCopy?.to.includes(selected))
 const letter=()=>{
  const item=hasPreview()?previewCopy.letter:classData.currentLetter()||initial
  return {...item,drawing:item.drawing&&resourceAdmin.drawing(),review:access.allowed('P05')?item.review:null}
 }
 function statusKey(id){
  if(id!=='letter')return id
  if(hasPreview())return 'preview'
  const item=classData.currentLetter()
  return item?'letter-'+item.uid:'letter'
 }
 function invalidate(){
  if(previewCopy)for(const state of previewCopy.to.map(k=>homes[k])){
   state.read.delete('preview');state.confirmed.delete('preview')
   if(state.practice==='linked')state.practice='lamb'
   delete state.answers.linked
  }
  previewCopy=null
 }
 function preview(note,activity){
  const audience={'가상 가정 A':['A'],'가상 가정 B':['B'],[teamName+' 가상 가정 전체']:['A','B']}[note.scope]
  const missing=[['title','가정통신문 제목을 입력해 주세요.'],['body','안내 내용을 입력해 주세요.'],['scope','받을 가정을 먼저 선택해 주세요.']].find(([k])=>k==='scope'?!audience:!note[k].trim())
  if(missing){
   closeDialog()
   const field=$('[data-pp-bind="notice.'+missing[0]+'"]')
   field?.focus()
   field?.setAttribute('aria-invalid','true')
   field?.addEventListener('input',()=>field.removeAttribute('aria-invalid'),{once:true})
   toast(missing[1]);return
  }
  if(audience.some(k=>!access.contact(k)))return toast('가정 연락 담당과 수신 대상을 확인하세요.')
  const owner=classData.id('T')
  if(previewCopy&&previewCopy.owner!==owner)invalidate()
  if(!previewCopy){
   const {title,materials,steps,question,method}=activity
   previewCopy={owner,to:audience,letter:{title:note.title,body:note.body,lessonDate:note.lessonDate,drawing:Boolean(note.drawing),
    review:activity.attached?{title,materials,steps,question,method}:null}}
   for(const key of audience)homes[key].filter='전체'
  }
  if(!audience.includes(selected))selected=audience[0]
  previewState=createState()
  auth.beginFamily(selected)
  go('P01-letter')
 }
 const markRead=()=>{
  if(route.startsWith('P01-')&&route!=='P01-all'){
   const s=current(),token=statusKey(route.slice(4))
   if(!s.read.has(token)){s.read.add(token);classData.saveParent(s)}
  }
 }
 const unread=()=>bulletin.list().filter(n=>!current().read.has(statusKey(n.id))).length
 function nav(id,short=false){
  if(!access.allowed(id))return ''
  const i=ids.indexOf(id)
  const name=short?['홈','일정','아이 이야기','앨범','복습','소통','게시판'][i]:PAGES[id]
  return `<a href="#${id}" class="nav-link" ${route.split('-')[0]===id?'aria-current="page"':''}>${icon(symbols[i],20)}${name}</a>`
 }
 function scaffold(){
  const edit=hasPreview()
  $('#rail').innerHTML=`${homeLink}<div class="rail-cap">부모님 공간</div><nav aria-label="부모님 메뉴">${ids.map(id=>nav(id)).join('')}</nav>
  <div class="rail-end"><button class="nav-link" data-act="fm:menu">${icon('LayoutGrid',18)}전체 메뉴</button><button class="nav-link" data-act="fm:help">${icon('CircleHelp',18)}시안 이용 안내</button></div>`
  $('#mobile').innerHTML=`${['P01','P02','P03','P05'].map(id=>nav(id,true)).join('')}<button class="nav-link" data-act="fm:menu" ${['P04','P06','P07'].includes(route)?'aria-current="page"':''}>${icon('Menu',20)}전체</button>`
  $('#header').innerHTML=`<div class="bar"><div class="only-mobile">${homeLink}</div>
   <div class="crumb">${route==='P01'?icon('CalendarDays',18)+fmt(today,true):`<a href="#P01">부모님 공간</a>${icon('ChevronRight',14)}${PAGES[route]}`}</div>
   <div class="tools">${integrated?platform.changeRole():''}
   <a class="role-hop" href="#T07-1" aria-label="${edit?'통신문 수정':'교사 공간 가정통신문 작성'}">${icon('PencilLine',16)}<span>${edit?'통신문 수정':'교사 공간'}</span></a>
   <button class="bell" data-act="fm:bell" aria-label="공지사항, 읽지 않은 글 ${unread()}개">${icon('Bell',21)}${unread()?'<i></i>':''}</button>
   ${auth.operator()?`<button class="account" data-act="fm:family" aria-label="가상 가정 ${selected} 변경"><i>${icon('Heart',18)}</i><span>${isTeamTwo?teamName+' · ':''}가정 ${selected}</span>${icon('ChevronDown',15)}</button>`:`<span class="lg-family">${icon('Heart',18)}${isTeamTwo?teamName+' · ':''}가정 ${selected}</span>`}${auth.logoutButton()}</div></div>`
 }
 const help=()=>auth.familyPreview()?dialog('부모님 화면 미리보기','<p>통신문의 내용과 첨부 자료를 확인해 보세요. 여기서 바꾼 확인 상태와 작성한 문의는 가정에 반영되지 않습니다.</p>',btn('미리보기 끝내기','auth:back')):!auth.operator()?dialog('부모님 공간 이용 안내',`<p>가정 ${selected}의 소식과 가정통신문을 확인하세요. 가정별로 읽은 글과 확인한 통신문이 따로 표시됩니다.</p>${hint('다른 가정을 보려면 로그아웃한 뒤 해당 계정으로 로그인하세요.')}`):dialog('부모님 공간 이용 안내',`<p>12월 8일 기준의 가상 가정으로 수업 소식과 가정 활동을 체험합니다. 상단의 하트 아이콘에서 가정을 바꿀 수 있어요.</p><p>직접 쓴 가정통신문을 보려면 교사 공간에서 제목과 내용을 작성하고 수신 대상을 고른 뒤 ‘부모님 공간에서 보기’를 눌러 주세요.</p>${hint('실제로 전송되지 않습니다. 실제 개인정보는 입력하지 마세요.','LockKeyhole')}`,link('T07-1','가정통신문 작성','','PencilLine'))
 function view(){
  const id=route.split('-')[0]
  if(id==='P07')return board.view()
  const body=(id==='P01'||id==='P02')?bulletin.view(route):(id==='P03'||id==='P04')?storiesUI.view(id):practiceUI.view(id)
  return (route==='P01'||route.includes('-')?'':`<div class="page-title"><h1>${PAGES[id]}</h1><small>${teamName} · 가정 ${selected}</small></div>`)+(route==='P03'?exchange.art(selected):'')+body
 }
 function render(){
  const active=document.activeElement?.dataset?.act
  scaffold()
  $('#main').innerHTML=view()
  if(active&&!modal.open)$$('[data-act]').find(b=>b.dataset.act===active&&b.offsetWidth)?.focus({preventScroll:true})
 }
 function act(a,x,el){
  switch(a){
  case 'help':return help()
  case 'family':return dialog('가정 선택',`<div class="hy-list">${Object.keys(homes).filter(k=>memberAdmin.enabled("P",k)).map(k=>row('fm:switch:'+k,'가상 가정 '+k,teamName+' · 학생 '+k,'Heart',k===selected?badge('success','선택됨'):'')).join('')}</div>${hint('가정을 바꾸면 해당 가정의 소식, 수업 이야기와 작성한 문의만 보입니다.')}`)
  case 'switch':selected=x;return go('P01')
  case 'menu':return dialog('부모님 전체 메뉴',`<nav aria-label="부모님 전체 메뉴">${ids.map(id=>nav(id)).join('')}</nav>`,btn('시안 이용 안내','fm:help','quiet','CircleHelp')+btn('역할 전환','ad:switch','secondary','UsersRound')+(integrated?'':link('T07-1','교사 공간','secondary','PencilLine')))
  case 'bell':return dialog('소식과 공지',bulletin.rows(bulletin.list()),link('P01-all','전체 보기','secondary'))
  case 'finish':invalidate();return go('P01')
  default:return bulletin.act(a,x,el)
  }
 }
 return {restore,render,act,preview,letter,statusKey,hasPreview,invalidate,markRead,current,key:()=>selected,selectKey:key=>{if(memberAdmin.enabled('P',key))selected=key}}
})()
