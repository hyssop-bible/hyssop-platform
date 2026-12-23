// T08 and P07 share this collection. Private messages, notices and student records
// have their own stores and never enter this list. Previews show sample entries only.
const board=(()=>{
 const labels=['전체','공지','이야기','질문']
 const samples=[
  {uid:'winter',kind:'공지',by:'우슬초 교사팀',title:christmasNotice,at:'2026-12-08T09:00:00+09:00',
   body:christmasText},
  {uid:'tent',kind:'이야기',by:'2팀 교사',title:'열두 지파 가운데 성막을 놓아 보세요',at:'2026-12-07T18:00:00+09:00',
   body:'2팀에서는 지난 시간에 배운 성막을 다시 살펴봅니다. 가정에서도 종이 한 장에 장막을 그려 보고 가운데에 성막을 놓아 보세요. 손으로 짚거나 눈길로 가운데를 찾아도 좋아요.'},
  {uid:'lamb',kind:'질문',by:'학부모 A',title:'집에서도 양 찾기 놀이를 해 보고 싶어요',at:'2026-12-07T17:30:00+09:00',
   body:'이번 주 말씀을 집에서도 함께 나눠 보고 싶습니다. 양 인형이 없을 때는 어떤 걸로 놀이하면 좋을까요?'},
  {uid:'answer',parent:'lamb',by:'우슬초 선생님',body:'종이에 양을 그려 책이나 쿠션 뒤에 살짝 숨겨 보세요. 찾은 곳을 손으로 가리키거나 함께 꺼내 봐도 좋아요.',at:'2026-12-07T18:40:00+09:00'},
  {uid:'music',kind:'이야기',by:'학부모 B',title:'말씀을 듣고 함께 그려 본 초록 들판',at:'2026-12-06T15:00:00+09:00',
   body:'말씀을 다시 들으며 종이에 초록색을 가득 칠해 보았어요. 그 위에 종이로 만든 양을 하나씩 올리니 우리 집에도 작은 들판이 생겼습니다. 준비해 주신 선생님들께 감사드려요.'},
  {uid:'paper',kind:'이야기',by:'우슬초 선생님',title:'종이 한 장으로 접는 작은 나뭇잎',at:'2026-12-03T10:40:00+09:00',
   body:'색종이를 반으로 접고 손으로 꼭 눌러 주세요. 펼치면 가운데 선이 나뭇잎의 잎맥이 됩니다. 손바닥으로 종이를 펴는 것만으로도 함께 참여할 수 있어요.'}
 ].map(item=>({...item,at:Date.parse(item.at)}))
 const prefix='data.board.'
 const temporary=new Map()
 const base=key=>key.replace(/^(T08|P07)~[a-z0-9-]+$/,'$1')
 const allowed=key=>['T08','P07'].includes(key)&&auth.signedIn()&&auth.canRoute(key)&&access.allowed(key)
 const uid=()=>location.hash.split('~')[1]||''
 const teacher=()=>route==='T08'
 function author(key=route){
  if(!allowed(key))return ''
  if(integrated){
   const owner=auth.identity(key[0])
   return owner&&isTeamTwo?'2/'+owner:owner
  }
  return key==='T08'?'teacher':'parent-'+familyKey().toLowerCase()
 }
 function displayName(){
  const name=auth.personalName()
  const role=teacher()?'교사':'학부모'
  return (isTeamTwo?'2팀 · ':'')+(name?name+' · '+role:teacher()?'우슬초 선생님':role+' '+familyKey())
 }
 let filter='전체',query='',editing=null
 function reset(){filter='전체';query='';editing=null}
 function records(key=route){
  if(!author(key))return samples
  if(!integrated)return samples.concat([...temporary.values()])
  try{
   const items=[]
   for(const k of localDemo.keys(prefix)){
    const m=localDemo.read(k)
    if(!m||k!==prefix+m.uid||!/^[a-f0-9]{32}$/.test(m.uid)||!Number.isFinite(m.at)||
     typeof m.owner!=='string'||typeof m.by!=='string'||typeof m.body!=='string')continue
    if(m.parent?/^[a-z0-9-]+$/.test(m.parent):typeof m.title==='string'&&labels.slice(1).includes(m.kind))items.push(m)
   }
   return samples.concat(items)
  }catch{toast('게시글을 불러오지 못했습니다. 브라우저의 저장 설정을 확인해 주세요.');return samples}
 }
 function store(item,remove=false){
  const owner=author()
  if(!owner||item.owner!==owner)return false
  try{
   if(!integrated){if(remove)temporary.delete(item.uid);else temporary.set(item.uid,item)}
   else if(remove)localDemo.remove(prefix+item.uid)
   else localDemo.write(prefix+item.uid,item)
   return true
  }catch{toast(localDemo.warn);return false}
 }
 const makeItem=()=>({uid:crypto.randomUUID().replaceAll('-',''),owner:author(),by:displayName(),at:Date.now()})
 const posts=items=>items.filter(m=>!m.parent).sort((a,b)=>Number(!!b.owner)-Number(!!a.owner)||b.at-a.at)
 const comments=(items,id)=>items.filter(m=>m.parent===id).sort((a,b)=>a.at-b.at)
 const mine=item=>!!item?.owner&&author()===item.owner
 const byline=item=>esc(item.by)+(item.edited?' · 수정됨':'')
 const tone=kind=>'<span class="cb-kind '+(kind==='공지'?'cb-notice':kind==='질문'?'cb-question':'')+'">'+kind+'</span>'
 const date=item=>'<time datetime="'+new Date(item.at).toISOString()+'">'+new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric'}).format(item.at)+'</time>'
 const postURL=id=>route+'~'+id
 const scope='게시판을 이용하는 모든 교사와 학부모가 볼 수 있어요.'
 const privacy=()=>hint(scope+' 학생 이름이나 개인 사정은 적지 말아 주세요.','UsersRound')
 function home(key){
  if(!allowed(key))return ''
  const latest=posts(records(key))[0]
  return `<a class="cb-home" href="#${key}"><strong>${icon('ClipboardList',20)}공동 게시판</strong>
   <span>${latest?tone(latest.kind)+'<span>'+esc(latest.title)+'</span>':'교사와 학부모가 함께 쓰는 게시판'}</span>${icon('ChevronRight',18)}</a>`
 }
 function results(){
  const items=records()
  const words=query.toLowerCase().trim().split(/\s+/)
  const visible=posts(items).filter(m=>(filter==='전체'||filter===m.kind)&&words.every(q=>(m.title+' '+m.body).toLowerCase().includes(q)))
  if(!visible.length)return empty('조건에 맞는 글이 없습니다.',btn('전체 글 보기','board:clear','secondary'))
  const counts=new Map()
  for(const m of items)if(m.parent)counts.set(m.parent,(counts.get(m.parent)||0)+1)
  return visible.map(m=>{
   const count=counts.get(m.uid)||0
   return `<a href="#${postURL(m.uid)}" class="cb-row">${tone(m.kind)}<span class="cb-post-title">${esc(m.title)}</span>
    <span class="cb-meta"><span>${byline(m)}</span>${date(m)}</span>
    <span class="cb-count" aria-label="댓글 ${count}개">${icon('MessageCircle',17)}${count}</span>${icon('ChevronRight',17)}</a>`
  }).join('')
 }
 function list(){
  const path=teacher()?'T07-1':'P06'
  const toPrivate=teacher()?'가정별 통신문 작성':'선생님께 따로 문의하기'
  const preview=!author()
  return `<div class="cb">
   <div class="page-title"><h1>공동 게시판</h1>${!preview?btn('글쓰기','board:new','','PencilLine'):''}</div>
   <div class="cb-audience"><p>${preview?'미리보기에서는 예시 글만 확인할 수 있어요. 글을 쓰려면 교사나 부모님 계정으로 로그인해 주세요.':scope}</p>
    ${!preview&&access.allowed(path)&&(teacher()||access.canWrite())?more(path,toPrivate):''}</div>
   <div class="cb-tools"><div class="hy-tabs" role="group" aria-label="글 종류">${labels.map(label=>`<button type="button" data-act="board:filter:${label}" aria-pressed="${filter===label}">${label}</button>`).join('')}</div>
    <label class="hy-search">${icon('Search')}<input id="cb-find" type="search" class="hy-input" value="${esc(query)}" placeholder="제목과 내용 검색" aria-label="게시글 제목과 내용 검색"></label></div>
   <div class="cb-results" aria-live="polite">${results()}</div>
  </div>`
 }
 function actions(item){
  return mine(item)?`<div class="cb-actions">${txt('board:edit:'+item.uid,'수정')}${txt('board:remove:'+item.uid,'삭제')}</div>`:''
 }
 function replies(items,post){
  const entries=comments(items,post.uid)
  return `<h2>댓글 ${entries.length}개</h2>`+entries.map(m=>`<article class="cb-reply"><div class="hy-split"><div class="cb-meta"><b>${byline(m)}</b>${date(m)}</div>${actions(m)}</div><p>${esc(m.body)}</p></article>`).join('')
 }
 function detail(){
  const items=records()
  const post=posts(items).find(m=>m.uid===uid())
  const back=link(route,'게시판 목록','quiet','ArrowLeft')
  if(!post)return empty('삭제되었거나 볼 수 없는 글입니다.',back)
  return `<div class="cb cb-detail">${back}
   <article class="cb-entry"><div class="hy-split">${tone(post.kind)}${actions(post)}</div>
    <h1>${esc(post.title)}</h1><div class="cb-meta"><b>${byline(post)}</b>${date(post)}</div>
    ${post.uid==='winter'?christmasSchedule():`<p>${esc(post.body)}</p>`}</article>
   <section class="cb-replies" aria-live="polite">${replies(items,post)}</section>
   ${author()?`<div class="cb-editor">${field('댓글 쓰기','<textarea class="hy-input" id="cb-reply" maxlength="800" rows="3" placeholder="글에 대한 생각이나 답변을 남겨 주세요."></textarea>')}
    <div class="hy-split">${privacy()}${btn('댓글 등록','board:reply')}</div></div>`:hint('교사나 부모님 계정으로 로그인하면 댓글을 남길 수 있어요.')}
  </div>`
 }
 function view(){return uid()?detail():list()}
 function refreshResults(){
  const el=$('.cb-results')
  if(!el)return
  $$('.cb-tools button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===filter)))
  el.innerHTML=results()
 }
 function changed(){
  if(['P01','T01'].includes(route)){
   const el=$('.cb-home')
   if(el)el.outerHTML=home(isParent()?'P07':'T08')
  }
  if(!allowed(route))return
  if(!uid())return refreshResults()
  const field=$('#cb-reply')
  const draft=field?.value
  const focused=field===document.activeElement
  const pos=field?.selectionStart
  const holder=$('.cb-detail')
  if(holder)holder.outerHTML=detail()
  const next=$('#cb-reply')
  if(next&&draft)next.value=draft
  if(next&&focused){next.focus({preventScroll:true});next.setSelectionRange(pos,pos)}
 }
 function compose(item){
  const reply=!!item?.parent
  editing=item||null
  const title=reply?'댓글 수정':item?'글 수정':'글쓰기'
  const kind=item?.kind||(['질문','이야기'].includes(filter)||teacher()&&filter==='공지'?filter:'이야기')
  const fields=reply?'':field('글 종류',select('cb-kind','글 종류',labels.slice(teacher()?1:2),kind))+
   field('제목',`<input class="hy-input" id="cb-title" maxlength="100" value="${esc(item?.title)}" placeholder="제목을 입력해 주세요.">`)
  dialog(title,privacy()+fields+field(reply?'댓글':'내용',`<textarea id="cb-text" class="hy-input" maxlength="${reply?800:4000}" rows="${reply?4:7}" placeholder="내용을 입력해 주세요.">${esc(item?.body)}</textarea>`),
   btn('취소','close','secondary')+btn(item?'수정하기':'등록하기','board:save'),'cb-compose')
  $(reply?'#cb-text':'#cb-title').focus({preventScroll:true})
 }
 function required(el,message){
  el.setAttribute('aria-invalid','true')
  el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');$('#toast').classList.remove('show')},{once:true})
  el.focus();toast(message)
 }
 function save(){
  if(!modal.open||!$('#cb-text'))return
  const title=$('#cb-title')?.value.trim(),body=$('#cb-text').value.trim()
  if(!editing?.parent&&!title)return required($('#cb-title'),'제목을 입력해 주세요.')
  if(!body)return required($('#cb-text'),editing?.parent?'댓글을 입력해 주세요.':'내용을 입력해 주세요.')
  const old=editing&&records().find(m=>m.uid===editing.uid)
  if(editing&&(!mine(old)||old.edited!==editing.edited))return toast('다른 창에서 글이 바뀌었습니다. 목록에서 다시 확인해 주세요.')
  const item=old?{...old,edited:Date.now()}:makeItem()
  if(!item.parent){
   const kind=$('#cb-kind').value
   if(!labels.slice(teacher()?1:2).includes(kind))return
   Object.assign(item,{kind,title})
  }
  item.body=body
  if(!store(item))return
  closeDialog()
  if(!old){reset();go(postURL(item.uid))}
  else{editing=null;changed()}
  toast(old?'수정했습니다.':'공동 게시판에 글을 올렸습니다.')
 }
 function act(command,id){
  if(!allowed(route))return
  if(command==='filter'&&labels.includes(id)){filter=id;return refreshResults()}
  if(command==='clear'){reset();$('#cb-find').value='';refreshResults();return $('#cb-find').focus()}
  if(!author())return
  if(command==='new')return compose()
  if(command==='save')return save()
  const items=records()
  const post=posts(items).find(m=>m.uid===uid())
  if(!post)return
  if(command==='reply'){
   const field=$('#cb-reply')
   if(!field.value.trim())return required(field,'댓글을 입력해 주세요.')
   if(!store({...makeItem(),parent:post.uid,body:field.value.trim()}))return
   field.value=''
   changed()
   $('#cb-reply').focus({preventScroll:true})
   return toast('댓글을 등록했습니다.')
  }
  const item=items.find(m=>m.uid===id)
  if(!mine(item)||(item.parent||item.uid)!==post.uid)return
  if(command==='edit')return compose(item)
  if(command==='remove')return dialog(item.parent?'댓글을 삭제할까요?':'게시글을 삭제할까요?',item.parent?'이 댓글은 다시 볼 수 없습니다.':'이 글에 달린 댓글도 함께 삭제됩니다.',
   btn('취소','close','secondary')+btn('삭제하기','board:delete:'+id,'danger'))
  if(command==='delete'&&modal.open&&modal.querySelector('[data-act="board:delete:'+id+'"]')){
   if(!store(item,true))return
   closeDialog()
   if(item.parent){changed();$('#cb-reply')?.focus()}
   else{
    for(const reply of comments(items,item.uid)){
     if(integrated)localDemo.remove(prefix+reply.uid)
     else temporary.delete(reply.uid)
    }
    go(route)
   }
   toast('삭제했습니다.')
  }
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='cb-find'&&allowed(route)){query=e.target.value;refreshResults()}
 })
 return {allowed,base,view,act,home,reset,changed}
})()
