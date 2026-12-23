const teacherTools=(()=>{
 const icons={pick:'Pointer',trace:'PencilLine',color:'Brush',music:'Volume2',video:'Play'}
 const setting=(key,label,options)=>field(label,select('tool-'+key,label,options,String(studentPlan()[key])).replace('<select ',`<select data-plan="${key}" `))
 const check=(key,label)=>`<label><input type="checkbox" data-plan="${key}" ${studentPlan()[key]?'checked':''}>${label}</label>`
 function view(){
  if(!access.assigned(studentProfile))studentProfile=access.roster.find(access.assigned)
  const plan=studentPlan()
  const available=Object.keys(studentActivities).filter(k=>access.permits(studentRoute(k))&&resourceAdmin.activity(k))
  const count=Object.keys(studentActivities).filter(studentAllows).length
  const details={pick:pickQuestions[plan.first].q,color:isTeamTwo?'성막 · 지붕과 휘장':'양과 들판',trace:plan.word,video:isTeamTwo?'우리 가운데 거하신 예수님 · 24초':'목자와 양 · 5초',music:'평온한 들판 · 24초'}
  return `<section class="prep"><div class="prep-title"><div><h2>디지털 교구 준비</h2>
   <p>${isTeamTwo?teamName+' · '+currentLessonName+'에 사용할 활동을 선택하세요.':'학생에게 보여 줄 활동을 선택하세요.'}</p></div>
   ${btn('학생 화면으로 보기','prep:preview','','Eye')}</div>
   <div class="prep-layout">
   <div><h3>오늘의 활동 <span>${count}개</span></h3>
    <div class="prep-list">${available.map(k=>`<div class="prep-item">
     <label><input type="checkbox" data-plan="${k}" ${plan[k]?'checked':''}>
     <span><strong>${studentActivities[k]}</strong><small>${details[k]}</small></span></label>
     ${plan[k]?btn('체험하기',k==='pick'?'l:play:0':k==='trace'?'l:play:1':'prep:try:'+k,'quiet',icons[k]).replace('<button ',`<button aria-label="${studentActivities[k]} 체험하기" `):'<small>숨김</small>'}
    </div>`).join('')}</div>
    ${count?'':hint('현재 활동이 없습니다. 접근 권한과 교구 선택을 확인하세요.')}
   </div>
   <div class="prep-settings"><h3>학생별 설정</h3>
    ${field('미리 볼 학생',select('tool-profile','미리 볼 학생',access.roster.filter(access.assigned).map(k=>[k,'학생 '+k]),studentProfile).replace('<select ','<select data-plan="profile" '))}
    ${studentAllows('pick')?setting('first','첫 번째 질문',pickQuestions.map(({q},i)=>[String(i),q]))+setting('choices','한 번에 보여 줄 그림',[['2','두 장'],['3','세 장']]):''}
    ${studentAllows('trace')?setting('word','따라 쓸 글자',isTeamTwo?['성막','말씀']:['목자','양']):''}
    <div class="prep-check">${check('large','큰 글자로 시작')+check('guided','함께 고르는 방법 안내')}</div>
   </div></div>
   ${hint('미리보기에는 학생 이름과 교사 기록이 나오지 않습니다. 미리보기 끝내기 또는 Esc 키로 돌아오세요.','LockKeyhole')}
  </section>`
 }
 function change(t){
  const k=t.dataset.plan
  if(k==='profile')studentProfile=t.value
  else studentPlan()[k]=t.type==='checkbox'?t.checked:t.id==='tool-word'?t.value:Number(t.value)
  if(integrated)localDemo.savePlans()
  render()
  $('[data-plan="'+k+'"]')?.focus({preventScroll:true})
 }
 function launch(k){
  if(!access.assigned(studentProfile))studentProfile=access.roster.find(access.assigned)
  if(!studentProfile)return toast('담당 학생이 없습니다.')
  if(!studentAllows(k)){go('T03-5');toast('먼저 학생에게 보여 줄 활동을 선택해 주세요.');return}
  studentUI.preview(studentRoute(k),k)
 }
 function act(a,k){
  if(a==='preview')studentUI.preview()
  if(a==='try')launch(k)
 }
 return {view,act,launch,change}
})()
