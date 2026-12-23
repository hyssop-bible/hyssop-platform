// Local demonstration only. These rules describe the UI, not a server authorization boundary.
const integrated=ENTRY==='A01'
const roles={T:'교사',P:'부모님',S:'학생',A:'관리자'}
const roleMenus=r=>Object.keys(PAGES).filter(id=>id[0]===r&&!id.includes('-'))
const adminHistory=[]
function adminLog(message){
 adminHistory.unshift(String(message))
 if(integrated)localDemo.saveSettings()
}
const access=(()=>{
 const hidden=new Set()
 const blocked=id=>hidden.has(id)||(integrated&&auth.excludes(id))
 const roster=['A','B']
 const assigned=key=>memberAdmin.assigned(key)
 const contact=key=>memberAdmin.enabled('P',key)&&memberAdmin.contact(key)==='교사 A'
 const file=i=>!blocked('T06')&&resourceAdmin.teacherFile(Number(i))
 const keyFor=r=>r==='P'?familyKey():r==='S'?studentKey():'A'
 const permits=(id,key=keyFor(id[0]))=>{
  const menu=id.split('-')[0],r=id[0]
  if(blocked(menu)||blocked(id))return false
  if(r==='A')return true
  if(!memberAdmin.enabled(r,key))return false
  if(id==='P01-story')return !blocked('P03')
  if(r==='P'&&menu==='P04')return resourceAdmin.album(key)
  if(r==='T'){
   if(id==='T01-4')return !blocked('T06')
   if(id==='T01-2')return !blocked('T03')
   if(id==='T03-4')return !blocked('T06')
   if(id==='T03-5')return roster.some(assigned)
   if(id==='T05-2')return resourceAdmin.meeting()
   if(menu==='T04')return roster.some(assigned)
   if(menu==='T07')return roster.some(contact)
  }
  return true
 }
 function allowed(id,key=keyFor(id[0])){
  if(!permits(id,key))return false
  if(id[0]!=='S')return true
  if(id==='S01'||id==='S06')return true
  return Object.keys(studentActivities).some(kind=>(id==='S02'||studentRoute(kind)===id)&&activity(kind,key))
 }
 const activity=(kind,key=studentKey())=>!!studentPlans[key]?.[kind]&&permits(studentRoute(kind),key)&&resourceAdmin.activity(kind)
 const canWrite=()=>allowed('P06')&&permits('Pwrite')&&memberAdmin.contact(familyKey())!=='담당 교사 미확정'
 const action=a=>{
  const [x,v,z]=a.split(':')
  if(x==='l'&&['save','new','open'].includes(v)||x==='event'&&v==='draft')return allowed('T03-6')
  if(x==='r'&&['agenda-add','survey-sharing','submit','preview','withdraw'].includes(v))return allowed('T05-2')
  if(x==='go'||(x==='p'&&v==='go'))return allowed(x==='go'?v:z)
  if(x==='addFiles')return allowed('T03-4')
  if(x==='archive')return allowed('T06-2')
  if(x==='l'&&v==='use')return allowed('T03-4')&&file(z)
  if(['find','allResults','bundle','ask'].includes(x))return allowed('T06')
  if(x==='connect')return allowed('T03-4')&&file(v)
  if(x==='file')return file(v)
  if(x==='scene')return file(10)
  if(x==='review'&&v==='0')return file(8)
  if(x==='p'&&['edit-profile','save-profile','save-obs'].includes(v))return permits('Tedit')
  if(['day','date','month','today','event'].includes(x))return allowed('T02')
  if(x==='l'&&v==='play')return allowed('T03-5')
  if(x==='fm'&&v==='day')return allowed('P02')
  if(x==='st'&&v==='practice'||x==='fm'&&v==='attached')return allowed('P05')
  if(x==='st'&&v==='ask'||x==='pr'&&['answer','replace','preview','save'].includes(v))return canWrite()
  if(x==='art'&&v==='save')return allowed('S06')&&permits('Ssave')
  return true
 }
 return {hidden,canWrite,roster,assigned,contact,file,permits,allowed,activity,action}
})()

const roleAccess=(()=>{
 let role='T', key='A'
 const changes={
  T:[['Tedit','학생 정보와 관찰 기록 수정','담당 학생의 지원 메모와 개인 관찰 초안을 편집합니다.','T04']],
  P:[['Pwrite','새 문의 작성','연결된 가정의 담당 교사에게 문의를 남깁니다.','P06']],
  S:[['Ssave','내 작품에 담기','색칠과 따라 쓰기 작품을 학생 본인의 목록에 담습니다.','S04','S06']],A:[]
 }
 const scopes={
  T:'교사 A가 담당하는 학생과 가정만 표시합니다. 개인 관찰 초안은 작성 교사에게만 보입니다.',
  P:'가정별 소식과 공유를 승인한 자료를 봅니다. 공동 게시판은 모든 참여 가정이 함께 봅니다. 동의가 철회된 앨범은 숨깁니다.',
  S:'교사가 준비한 활동과 학생 본인의 작품만 보입니다. 그림 선택에는 점수를 매기지 않습니다.',
  A:'관리자 메뉴는 이 시안의 기준 권한으로 고정했습니다. 학생의 개인 기록과 교사 초안은 관리 목록에 표시하지 않습니다.'
 }
 function switchRow(id,title,desc='',fixed=false){
  const on=!access.hidden.has(id)
  return `<div class="ad-rule"><div><strong>${esc(title)}</strong>${desc?'<p>'+esc(desc)+'</p>':''}</div>
   ${fixed?'<span class="ad-fixed">'+icon('LockKeyhole',16)+' 기본</span>':
    `<button data-act="ad:toggle:${id}" type="button" role="switch" aria-checked="${on}" aria-label="${esc(title)}" class="ad-switch">
    <span>${on?'허용':'차단'}</span><i aria-hidden="true"></i></button>`}</div>`
 }
 function view(){
  const list=roleMenus(role)
  const visible=list.filter(k=>access.allowed(k,key))
  const who={T:'교사 A',P:'가정 '+key,S:'학생 '+key,A:'관리자'}[role]
  const limited=list.filter(id=>!access.hidden.has(id)&&!visible.includes(id))
  const edit=changes[role].filter(([id,name,desc,...needed])=>needed.every(n=>access.allowed(n,key)))
  return `<nav class="ad-tabs" aria-label="권한을 설정할 역할">${Object.entries(roles).map(([r,name])=>`<button data-act="ad:role:${r}" aria-pressed="${role===r}">${name}</button>`).join('')}</nav>
   <div class="ad-columns">
   <section class="ad-rights"><div class="ad-role-title"><h2>${roles[role]} 메뉴</h2>${visible.length?btn('화면 보기','ad:open:'+role+':'+key,'secondary ad-fast','Eye'):''}</div><p>${role==='A'?'관리자가 검토할 수 있는 항목입니다.':'변경한 권한은 이 역할의 모든 계정에 바로 적용됩니다.'}</p>
    <div class="ad-rules">${list.map((id,i)=>switchRow(id,PAGES[id],'',i===0||role==='A')).join('')}</div>
    ${['T','P'].includes(role)?hint('공동 게시판을 허용하면 교사와 부모님이 같은 글과 댓글을 보고 작성합니다. 개인 문의와 통신문은 따로 관리됩니다.'):''}
   ${edit.length?`<h2>작업 권한</h2>${edit.map(a=>switchRow(...a.slice(0,3))).join('')}`:''}
   </section>
   <section class="ad-preview">
    <div class="ad-preview-head"><h2>보이는 메뉴</h2>${['S','P'].includes(role)?select('ad-key','미리 볼 계정',access.roster.map(k=>[k,(role==='P'?'가정 ':'학생 ')+k]),key):'<strong>'+who+'</strong>'}</div>
    ${visible.length?`<ul>${visible.map(id=>`<li>${icon('Check',18)}${PAGES[id]}</li>`).join('')}</ul>`:'<p class="ad-paused">사용이 중지된 계정입니다. 회원과 교사에서 승인 상태를 확인하세요.</p>'}
    <p>${scopes[role]}</p>
    ${visible.length&&limited.length?`<p class="ad-reason">${limited.map(id=>PAGES[id]).join(', ')} 메뉴는 ${role==='T'?'현재 담당 배정':role==='P'?'자료 승인 또는 동의 상태':'현재 준비된 활동'}에 따라 숨겨져 있습니다.</p>`:''}
    ${visible.length?btn(roles[role]+' 화면으로 보기','ad:open:'+role+':'+key,'','Eye'):link('A01','회원 확인','secondary')}

   </section></div>`
 }
 function act(x,id){
  if(x==='role'){role=id;key='A'}
  if(x==='toggle'){
   const was=access.hidden.has(id)
   if(was)access.hidden.delete(id);else access.hidden.add(id)
   const name=PAGES[id]||changes[role].find(row=>row[0]===id)[1]
   const msg=roles[role]+' · '+name+' '+(was?'허용':'차단')
   adminLog(msg);toast(msg)
  }
  render()
 }
 function change(value){key=value;render();$('#ad-key')?.focus({preventScroll:true})}
 return {view,act,change}
})()
