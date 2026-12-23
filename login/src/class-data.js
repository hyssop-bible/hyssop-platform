// Only an actual signed-in account can own or receive records. A preview never impersonates it.
const classData=(()=>{
 const id=role=>integrated?auth.identity(role):''
 const who=login=>auth.demo(login)||enrollment.find(login)
 const name=role=>{const m=who(id(role));return m?.name||m?.label||''}
 function active(login,role,key){
  const m=who(login)
  return !!(m&&m.role===role&&m.key===key&&(!m.status||m.status==='active')&&memberAdmin.enabled(role,key))
 }
 function accounts(role){
  const base=role==='T'?['teacher']:['parent-a','parent-b']
  return [...base.map(auth.demo),...enrollment.list().filter(m=>m.role===role&&m.status==='active')]
    .filter(m=>memberAdmin.enabled(role,m.key)).map(m=>({...m,name:m.name||m.label}))
 }
 const teachers=()=>access.contact(familyKey())&&access.allowed('T07-2')?accounts('T').filter(m=>!m.hidden?.includes('T07')):[]
 const audience=scope=>({'가상 가정 A':['A'],'가상 가정 B':['B'],[teamName+' 가상 가정 전체']:['A','B']})[scope]||[]
 const parents=scope=>accounts('P').filter(m=>audience(scope).includes(m.key)&&access.contact(m.key))
 const stamp=()=>Date.now()
 const uuid=()=>crypto.randomUUID().replaceAll('-','')
 const token=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
 const text=s=>typeof s==='string'
 const time=value=>new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(value))
 function get(key,fallback=null){
  try{return localDemo.read('data.'+key,fallback)}
  catch{queueMicrotask(()=>toast('저장된 내용을 열지 못했습니다. 브라우저 설정을 확인해 주세요.'));return fallback}
 }
 function put(key,value){
  try{localDemo.write('data.'+key,value);return true}
  catch{toast(localDemo.warn);return false}
 }
 function rows(type){
  try{
   return localDemo.keys('data.'+type+'.').map(k=>{
    const item=get(k.slice(5))
    return item&&token(item.uid)&&k==='data.'+type+'.'+item.uid&&Number.isFinite(item.at)&&Math.abs(item.at)<8e15?item:null
   }).filter(Boolean).sort((a,b)=>b.at-a.at)
  }catch{queueMicrotask(()=>toast(localDemo.warn));return []}
 }
 const letterFields=['title','body','scope','drawing','saved','lessonDate']
 const reviewFields=['title','materials','steps','question','method','attached','saved']
 function copy(target,source,fields){
  for(const k of fields)if(typeof source?.[k]===typeof target[k])target[k]=source[k]
 }
 function restoreNotice(notice,review){
  const owner=id('T')
  if(!owner)return
  const data=get('notice.'+owner)
  if(!data)return
  copy(notice,data.notice,letterFields)
  copy(review,data.review,reviewFields)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(notice.lessonDate))notice.lessonDate=''
 }
 function saveNotice(notice,review){
  const owner=id('T')
  return !owner||put('notice.'+owner,{notice,review})
 }
 function letters(){
  const owner=id('T'),reader=id('P')
  if(!owner&&!reader)return []
  return rows('letter').filter(n=>text(n.title)&&text(n.body)&&text(n.author)&&text(n.name)&&Array.isArray(n.targets)&&
   n.targets.every(t=>t&&text(t.id)&&text(t.name)&&['A','B'].includes(t.key))&&
   (!n.review||reviewFields.slice(0,5).every(k=>text(n.review[k])))&&
   (reader?n.targets.some(t=>t.id===reader&&t.key===familyKey()):owner===n.author))
 }
 function publish(note,review,recipients){
  const author=id('T')
  if(!author||!access.allowed('T07-1')||!note.title.trim()||!note.body.trim())return false
  const targets=parents(note.scope).filter(m=>recipients.includes(m.id)).map(({id,name,key})=>({id,name,key}))
  if(!targets.length||recipients.length!==targets.length){toast('받을 가정을 다시 확인해 주세요.');return false}
  const {title,materials,steps,question,method}=review
  const uid=uuid()
  return put('letter.'+uid,{uid,at:stamp(),author,name:name('T'),title:note.title,body:note.body,targets,
   lessonDate:note.lessonDate||'',drawing:!!(note.drawing&&access.file(2)&&resourceAdmin.drawing()),
   review:review.attached?{title,materials,steps,question,method}:null})
 }
 let selectedLetter=''
 function received(){
  if(!id('P'))return []
  return letters().map(n=>({...n,drawing:!!n.drawing&&resourceAdmin.drawing(),review:access.allowed('P05')?n.review:null}))
 }
 function currentLetter(items=received()){
  if(selectedLetter==='sample')return
  return items.find(n=>n.uid===selectedLetter)||items[0]
 }
 function resolveLetter(key){
  if(!id('P'))return key
  if(key.startsWith('P01-letter~')){
   const part=key.split('~')[1]
   selectedLetter=token(part)&&received().some(n=>n.uid===part)?part:''
   return selectedLetter?'P01-letter':'P01'
  }
  if(key==='P01-letter')selectedLetter=received()[0]?.uid||'sample'
  else if(key!=='P05')selectedLetter=''
  return key
 }
 function restoreParent(s){
  const owner=id('P')
  if(!owner)return
  const h=get('parent.'+owner)
  if(!h)return
  for(const k of ['read','confirmed'])if(Array.isArray(h[k]))s[k]=new Set(h[k].filter(text))
  if(text(h.draft?.topic)&&text(h.draft?.body))s.draft={topic:h.draft.topic,body:h.draft.body,
    context:text(h.draft.context)?h.draft.context:'',to:text(h.draft.to)?h.draft.to:''}
  for(const k of ['lamb','woods','son','linked'])if(text(h.answers?.[k]))s.answers[k]=h.answers[k]
 }
 function saveParent(s){
  const owner=id('P')
  return !owner||put('parent.'+owner,{draft:s.draft,read:[...s.read],confirmed:[...s.confirmed],answers:s.answers})
 }
 function confirmed(target,uid){
  const state=get('parent.'+target.id)
  return Array.isArray(state?.confirmed)&&state.confirmed.includes('letter-'+uid)
 }
 function threads(){
  const parent=id('P'),teacher=id('T')
  if(parent&&!access.allowed('P06')||teacher&&!access.allowed('T07-2')||!teacher&&!parent)return []
  return rows('question').filter(q=>['A','B'].includes(q.key)&&['from','to','sender','recipient','topic','body','context','reply'].every(k=>text(q[k]))&&
    (parent?q.from===parent&&q.key===familyKey():q.to===teacher&&access.contact(q.key)&&active(q.from,'P',q.key)))
 }
 function send(draft,to){
  const from=id('P'),target=teachers().find(m=>m.id===to)
  if(!from||!target||!access.canWrite()||!draft.body.trim()){toast('문의 내용과 받는 선생님을 확인해 주세요.');return false}
  const uid=uuid()
  return put('question.'+uid,{uid,at:stamp(),from,to,key:familyKey(),sender:name('P'),recipient:target.name,
    topic:draft.topic,body:draft.body.trim(),context:draft.context||'',reply:'',seen:false})
 }
 function updateThread(uid,reply){
  const q=threads().find(m=>m.uid===uid)
  if(!q||q.to!==id('T')||!access.contact(q.key))return false
  if(reply!==undefined){
   if(q.reply||!reply.trim())return false
   q.reply=reply.trim();q.replied=stamp()
  }
  return put('question.'+uid,{...q,seen:true})
 }
 function changed(key){
  if(!auth.signedIn()||auth.operator()||auth.familyPreview()||isStudent())return
  const [,type]=key.split('.')
  if(type==='board')return board.changed()
  const pages={letter:['P01','P01-all','T07-1'],parent:['T07','T07-1'],question:['P06','T01','T07','T07-2'],art:['P03','T04-1']}
  if(!pages[type]?.includes(route))return
  if(type==='parent'&&$('.ex-history')){
   $('.ex-history').outerHTML=exchange.deliveryHistory()
   return
  }
  if(type==='question'&&route==='P06'&&$('.ex-questions')){
   $('.ex-questions').outerHTML=practiceUI.questionHistory()
   return
  }
  if(type==='art'&&modal.open&&modal.classList.contains('sa-art-dialog')&&modal.dataset.workId===key.split('.').pop())closeDialog()
  if(modal.open||document.activeElement?.matches('input,select,textarea'))return
  render()
 }
 return {id,name,active,teachers,parents,letters,restoreNotice,saveNotice,publish,received,currentLetter,resolveLetter,
  saveParent,restoreParent,confirmed,threads,send,updateThread,time,get,put,changed,reset(){selectedLetter=''}}
})()
