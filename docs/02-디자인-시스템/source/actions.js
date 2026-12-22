const modal=$('#modal')
const pages={style:styles,components,preview}
function render(scroll=true){
 const key=location.hash.slice(1).split('-')[0],page=Object.hasOwn(pages,key)?key:'style'
 if(modal.open)modal.close()
 $$('.primarynav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 $('#content').innerHTML=pages[page]()
 if(scroll)window.scrollTo(0,0)
 updateSpec()
}
function updateSpec(){
 $$('[data-scale]').forEach(c=>{
  const cs=getComputedStyle(c.previousElementSibling)
  c.textContent=Math.round(parseFloat(cs.fontSize))+' / '+Math.round(parseFloat(cs.lineHeight))+' · '+cs.fontWeight
 })
}
function flash(t){
 const el=$('#toast');el.textContent=t;el.classList.add('show')
 clearTimeout(tick);tick=setTimeout(()=>el.classList.remove('show'),2400)
}
function dialog(title,html,actions=button('dismiss','확인')){
 $('#dlgBody').innerHTML=`<div class="hy-split"><h2 id="dlgTitle" class="hy-heading">${title}</h2>${ib('dismiss','X','대화창 닫기')}</div>${html}<div class="hy-row">${actions}</div>`
 if(!modal.open){focusFrom=document.activeElement;modal.showModal()}
 modal.scrollTop=0;$('#dlgBody button').focus({preventScroll:true})
}
function close(){modal.close();if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true})}
function replaceCanvas(){
 const old=document.activeElement?.dataset?.do
 $('#canvas').outerHTML=canvas()
 if(old)document.querySelector('[data-do="'+old+'"]')?.focus({preventScroll:true})
}
function updatePreview(q){
 $('#content').innerHTML=preview()
 const target=document.querySelector('[data-do="'+q+'"]')
 target?.focus({preventScroll:true})
}
async function clipboard(key,el){
 const v=get(key)
 try{await navigator.clipboard.writeText(v)}
 catch{
  const input=document.createElement('textarea');input.value=v;input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);input.select()
  let ok=false;try{ok=document.execCommand('copy')}catch{}
  input.remove();el.focus({preventScroll:true})
  if(!ok){dialog('색상값 복사',`<p>색상값을 선택한 뒤 복사해 주세요.</p><input readonly aria-label="HEX 색상값" class="hy-input" value="${v}">`);$('#modal input').select();return}
 }
 flash(v+' 복사 완료')
}
function validate(){
 const note=$('#note'),ok=note.value.trim()!==''
 note.setAttribute('aria-invalid',String(!ok));$('#noteHelp').classList.toggle('hy-error',!ok)
 $('#noteHelp').textContent=ok?'학생 이름은 적지 않습니다.':'다음 수업에 해 볼 일을 한 가지 적어 주세요.'
 if(!ok)note.focus()
 return ok
}
function onAction(el){
 const [a,x]=el.dataset.do.split(':')
 switch(a){
 case 'copy':clipboard(x,el);break
 case 'role':role=x;studentStep=0;answer='';updatePreview(el.dataset.do);break
 case 'device':mode=x;updatePreview(el.dataset.do);break
 case 'file':{
 const f=files[Number(x)]
 dialog(f[1],`<div>${badge(f[3],f[4])}</div><p>12월 12일 · 1팀 성경수업 · ${f[2]}</p><p>${['목자가 양을 어떻게 돌보는지 연극으로 살펴보고, 모둠과 개별 활동으로 이어 갑니다.','세 장면에 필요한 역할과 소품을 확인합니다. 검토 중인 대본입니다.','두 그림 중 하나를 손으로 가리키거나 눌러서 선택하는 활동지입니다.'][Number(x)]}</p>`)
 break}
 case 'confirm':dialog('목자와 양 · 수업 준비',`<p>12월 12일 토요일　·　1팀 성경수업</p><div class="hy-list">${item('file:0','BookOpen','수업 교안','주제 설명 · 연극 · 개별수업')}${item('file:1','FileText','목자 대본','역할과 소품 확인')}${item('file:2','Image','그림 활동지','인쇄 준비')}</div>`);break
 case 'sample':dialog('자료 열기','<div class="hy-list">'+item('file:0','FileText','목자와 양 수업 교안','1팀 · 12월 12일')+'</div>');break
 case 'explain':dialog('구성 요소 체험','<p>입력란을 비운 채 ‘초안 확인’을 누르면 보완할 항목을 안내합니다. Tab 키로 버튼 사이를 이동하고 Esc 키로 대화창을 닫을 수 있습니다.</p>');break
 case 'star':{
 const checked=el.getAttribute('aria-pressed')!=='true';el.setAttribute('aria-pressed',checked);el.title=checked?'즐겨찾기 해제':'즐겨찾기 추가';el.setAttribute('aria-label',el.title);flash(checked?'즐겨찾기에 추가했어요.':'즐겨찾기에서 뺐어요.');break}
 case 'delete':dialog('예시 초안을 지울까요?','<p>아래 입력 예시에 작성한 내용을 비웁니다.</p>',button('dismiss','취소','secondary')+button('remove','초안 삭제','danger'));break
 case 'remove':close();flash('입력한 예시를 지웠어요.');clearInputs();break
 case 'erase':clearInputs();$('#lesson').focus();break
 case 'draft':if(!$('#lesson').value.trim()){$('#lessonHelp').hidden=false;$('#lesson').setAttribute('aria-invalid','true');$('#lesson').focus();return}
 if(validate()){
 dialog('개인 초안 확인',`${msg('private','나만 보는 예시입니다. 실제로 저장되지 않습니다.')}<b id="lessonTitle"></b><p id="contentPreview"></p>`)
 $('#lessonTitle').textContent=$('#lesson').value+' · '+$('#team').value;$('#contentPreview').textContent=$('#note').value
 } break
 case 'switch':{const on=el.getAttribute('aria-checked')!=='true';el.setAttribute('aria-checked',on);el.textContent=on?'켜짐':'꺼짐';break}
 case 'filter':case 'clear':chosen=x||'all';if(a==='clear'){filter='';$('#search').value='';$('#search').focus()}
 $$('[data-do^="filter:"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='filter:'+chosen)));$('#files').innerHTML=fileList();break
 case 'meeting':dialog('수업 준비 회의','<p>12월 9일 수요일 오후 8시에 1팀 선생님들이 연극 대본과 개별수업 활동지를 함께 살펴봅니다.</p>');break
 case 'familyRead':dialog('12월 성경수업 안내','<p>12월 12일 토요일 오후 2시에 우슬초 교실에서 만나요. 목자가 양을 돌보는 이야기를 함께 나눕니다. 움직이기 편한 옷을 준비해 주세요.</p>');break
 case 'parentQuestion':dialog('함께 나눌 질문','<p>“목자가 잃어버린 양을 다시 찾았을 때 어떤 마음이었을까요?”</p><p>말로 답하거나, 표정이나 몸짓으로 함께 표현해도 좋아요.</p>');break
 case 'homeNote':dialog('담당 선생님에게 남기기',`<label class="hy-field"><span>집에서 편했던 방법</span><textarea class="hy-input" id="feedback" aria-describedby="feedbackHelp" maxlength="300" placeholder="예시만 입력해 주세요."></textarea></label><small id="feedbackHelp" class="hy-error" role="alert" hidden>집에서 편했던 방법을 한 가지 적어 주세요.</small><small>이 창을 닫으면 내용이 사라집니다.</small>`,button('dismiss','닫기','secondary')+button('viewNote','미리보기'));break
 case 'viewNote':{let v=$('#feedback').value.trim();if(!v){$('#feedbackHelp').hidden=false;$('#feedback').setAttribute('aria-invalid','true');$('#feedback').focus();return}dialog('답장 미리보기','<p id="viewFeedback"></p><small>실제로 전송되지 않습니다.</small>');$('#viewFeedback').textContent=v;break}
 case 'studentNext':case 'studentBack':studentStep=a==='studentNext'?1:0;answer='';replaceCanvas();$('.student button')?.focus({preventScroll:true});break
 case 'pick':answer=x;$$('.pick').forEach(b=>b.setAttribute('aria-pressed',String(el===b)));$('#response').textContent=x+'을 골랐어요.';break
 case 'rest':dialog('잠깐 쉬어요.','<p>준비되면 다시 시작해도 좋아요.</p>',button('dismiss','다시 해 보기','large'));break
 case 'person':{const m=members[x];dialog(m[0]+' · '+m[1],`<div>${badge(m[3],m[2])}</div><p>${m[4]}</p><small>권한 변경 없이 표시 방식을 보여 주는 예시입니다.</small>`);break}
 case 'dismiss':close();break
 }
}
function clearInputs(){
 $('#note').value='';$('#lesson').value='';$('#lessonHelp').hidden=true;$('#team').selectedIndex=0
 $('#size').textContent='0 / 100';$('#note').removeAttribute('aria-invalid');$('#lesson').removeAttribute('aria-invalid')
 $('#noteHelp').classList.remove('hy-error');$('#noteHelp').textContent='학생 이름은 적지 않습니다.'
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)onAction(b)})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='note'){$('#size').textContent=t.value.length+' / 100';if(t.value.trim())validate()}
 if(['feedback','lesson'].includes(t.id)&&t.value.trim()){t.removeAttribute('aria-invalid');$('#'+t.id+'Help').hidden=true}
 if(t.id==='search'){filter=t.value;$('#files').innerHTML=fileList()}
})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.dataset.check==='teacher'){done[+t.value]=t.checked;const n=done.filter(Boolean).length;$('#todoBar').value=n;$('#todoCount').textContent=n+' / 3 완료'}
 if(t.id==='roleFilter'){roleFilter=t.value;replaceCanvas();$('#roleFilter').focus({preventScroll:true})}
})
$('.skip').onclick=e=>{e.preventDefault();$('#content').focus();$('#content').scrollIntoView()}
$('#toTop').onclick=e=>{e.preventDefault();window.scrollTo(0,0);$('.wordmark').focus({preventScroll:true})}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
window.addEventListener('resize',updateSpec)
window.addEventListener('hashchange',()=>render())
render()
