// One namespace for the integrated prototype. The tab only remembers an account id.
// This is a local walkthrough, not a trust boundary. No real credentials or student data.
const localDemo=(()=>{
 const sharedPrefix='hyssop.platform.v8.'
 const prefix=isTeamTwo?'hyssop.platform.v8-team2.':sharedPrefix
 const namespace=key=>key.startsWith('data.board.')?sharedPrefix:prefix
 function otherMembers(){
  try{return JSON.parse(localStorage.getItem((isTeamTwo?sharedPrefix:'hyssop.platform.v8-team2.')+'settings'))?.members?.members}
  catch{return null}
 }
 const warn='이 브라우저에 저장하지 못했습니다. 저장 공간과 사이트 데이터 설정을 확인해 주세요.'
 function read(key,fallback=null){
  const raw=localStorage.getItem(namespace(key)+key)
  return raw===null?fallback:JSON.parse(raw)
 }
 function keys(starts){
  const space=namespace(starts)
  return Object.keys(localStorage).filter(k=>k.startsWith(space+starts)).map(k=>k.slice(space.length))
 }
 function write(key,value){localStorage.setItem(namespace(key)+key,JSON.stringify(value))}
 function remove(key){localStorage.removeItem(namespace(key)+key)}
 function tab(id,secondTeam=isTeamTwo){
  try{
   const active=sharedPrefix+'active'
   const scope=secondTeam?'2/':''
   if(id===null)sessionStorage.removeItem(active)
   else if(id!==undefined)sessionStorage.setItem(active,scope+id)
   const value=sessionStorage.getItem(active)
   return value&&value.startsWith('2/')===secondTeam?value.slice(scope.length):null
  }catch{return null}
 }
 const rules=role=>[...roleMenus(role).slice(1),({T:'Tedit',P:'Pwrite',S:'Ssave'})[role]]
 function saveSettings(){
  if(!integrated)return
  try{
   write('settings',{members:memberAdmin.exportState(),resources:resourceAdmin.exportState(),
    hidden:[...access.hidden],history:adminHistory.slice(0,200)})
  }catch{queueMicrotask(()=>toast(warn))}
 }
 function restoreSettings(){
  const data=read('settings')
  if(!data)return
  const valid=['T','P','S'].flatMap(rules)
  if(!Array.isArray(data.hidden)||!data.hidden.every(k=>valid.includes(k)))throw Error('settings')
  memberAdmin.restoreState(data.members)
  resourceAdmin.restoreState(data.resources)
  access.hidden.clear()
  for(const rule of data.hidden)access.hidden.add(rule)
  if(Array.isArray(data.history))adminHistory.splice(0,adminHistory.length,...data.history.filter(x=>typeof x==='string'&&!x.endsWith(' 연동 준비 상태 검토')).slice(0,200))
 }
 function savePlans(){
  if(integrated)try{write('plans',studentPlans)}catch{toast(warn)}
 }
 function restorePlans(){
  const plans=read('plans')
  for(const key of ['A','B']){
   if(!plans?.[key])continue
   for(const [field,value] of Object.entries(studentPlans[key])){
    const item=plans[key][field]
    if(typeof value==='boolean'?typeof item==='boolean':({word:isTeamTwo?['성막','말씀']:['목자','양'],first:[0,1,2],choices:[2,3]})[field]?.includes(item))
     studentPlans[key][field]=item
   }
  }
 }
 function start(){
  try{restoreSettings();restorePlans()}catch{queueMicrotask(()=>toast(warn))}
  window.addEventListener('storage',event=>{
   if(event.key?.startsWith(sharedPrefix+'data.board.'))return classData.changed(event.key.slice(sharedPrefix.length))
   if(event.key&&!event.key.startsWith(prefix))return
   try{
    if(event.key?.startsWith(prefix+'data.'))return classData.changed(event.key.slice(prefix.length))
    if(!event.key||event.key===prefix+'settings')restoreSettings()
    if(event.key===prefix+'plans')restorePlans()
    auth.refresh()
   }catch{toast(warn)}
  })
 }
 return {start,read,write,remove,keys,tab,otherMembers,rules,saveSettings,savePlans,warn}
})()

const enrollment=(()=>{
 const key='accounts'
 const pattern=/^[a-z][a-z0-9_-]{3,23}$/
 const validName=name=>typeof name==='string'&&name.trim().length>0&&name.length<=20&&!/[<>&"']/.test(name)
 const states={pending:'승인 대기',active:'승인',suspended:'정지',rejected:'거절'}
 function all(){
  const items=localDemo.read(key,[])
  if(!Array.isArray(items)||items.some(m=>!m||typeof m.id!=='string'||!pattern.test(m.id)||auth.demo(m.id)||
    !validName(m.name)||!['T','P','S'].includes(m.role)||!['A','B'].includes(m.key)||m.role==='T'&&m.key!=='A'||
    !Object.hasOwn(states,m.status)||!/^\d{4}-\d\d-\d\d$/.test(m.requested)||!Array.isArray(m.hidden)||
    !m.hidden.every(id=>localDemo.rules(m.role).includes(id))||!/^[a-f0-9]{32}$/.test(m.salt)||!/^[a-f0-9]{64}$/.test(m.digest)))throw Error('accounts')
  return items
 }
 function list(){
  try{return all().map(({salt,digest,...m})=>m)}
  catch{queueMicrotask(()=>toast(localDemo.warn));return []}
 }
 function find(id){return list().find(m=>m.id===id)}
 const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
 async function derive(password,salt){
  const enc=new TextEncoder()
  const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
  const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),hash:'SHA-256',iterations:600000},material,256)
  return hex(new Uint8Array(bytes))
 }
 async function create({id,name,role},password){
  if(!pattern.test(id)||!validName(name)||!['T','P','S'].includes(role)||password.length<8||password.length>64)return false
  const salt=hex(crypto.getRandomValues(new Uint8Array(16)))
  const digest=await derive(password,salt)
  // Re-read after the asynchronous work, including applications created in another tab.
  const items=all()
  if(auth.demo(id)||items.some(m=>m.id===id))return false
  const clock=new Date()
  const requested=new Date(clock.getTime()-clock.getTimezoneOffset()*60000).toISOString().slice(0,10)
  items.unshift({id,name,role,key:'A',status:'pending',hidden:[],salt,digest,requested})
  localDemo.write(key,items)
  return true
 }
 async function verify(id,password){
  const record=all().find(m=>m.id===id)
  if(!record||record.digest!==await derive(password,record.salt))return null
  const latest=all().find(m=>m.id===id)
  return latest?.digest===record.digest?find(id):null
 }
 function update(id,{status,hidden,key:profile}){
  if(!integrated||!auth.operator()||!isAdmin())return false
  try{
   const items=all(),m=items.find(x=>x.id===id)
   if(!m||!Object.hasOwn(states,status))return false
   if(!['A','B'].includes(profile)||m.role==='T'&&profile!=='A')return false
   if(['active','suspended'].includes(m.status)&&m.key!==profile)return false
   if(status==='active'&&!memberAdmin.enabled(m.role,profile)){
    toast('중지된 수업 계정입니다. 회원 상태를 확인해 주세요.');return false
   }
   const event=status===m.status?'개별 권한 변경':states[status]
   m.status=status;m.key=profile
   m.hidden=localDemo.rules(m.role).filter(k=>hidden.includes(k))
   localDemo.write(key,items)
   adminLog(m.name+' ('+m.id+') · '+roles[m.role]+' · '+event)
   return true
  }catch{toast(localDemo.warn);return false}
 }
 return {list,find,validName,pattern,create,verify,update}
})()
