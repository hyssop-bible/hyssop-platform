const lamb=`/*LAMB*/`
const people={T:'교사',P:'부모님',S:'학생',A:'관리자'}
const about={T:'수업 일정과 할 일을 먼저 보여 주고, 가장 중요한 동작 하나만 강조합니다.',P:'전달할 이야기와 집에서 해 볼 활동을 구분합니다. 개인 관찰 기록은 보이지 않습니다.',S:'글자와 누르는 영역을 키우고 한 화면에 한 가지 질문만 제시합니다.',A:'대상을 확인한 뒤 상태와 필요한 조치를 차례로 살핍니다.'}
const todos=['목자 대본 확인하기','양 그림 카드 인쇄하기','개별수업 활동지 준비하기']
let done=[true,false,false],studentStep=0,answer='',roleFilter='all'
function item(a,n,label,desc){return `<button class="hy-item" data-do="${a}">${icon(n,20)}<span><strong>${label}</strong><small>${desc}</small></span>${icon('ChevronRight')}</button>`}
const picture=(parent=false)=>`<div class="lesson"><div><div class="dateline">${icon('CalendarDays',17)} 12월 12일 토요일 · 1팀 성경수업</div><h2>목자와 양</h2><p>${parent?'목자와 양 이야기를 집에서도 나눠 보세요.':'목자가 양을 돌보는 모습을 통해 하나님의 사랑을 알아봅니다.'}</p>${parent?button('familyRead','안내문 읽기','','','ArrowRight'):button('confirm','수업 준비하기','','','ArrowRight')}</div>${lamb}</div>`
function teacher(){
 const n=done.filter(Boolean).length
 return picture()+`<div class="dashgrid"><div><div class="hy-split"><h3>준비할 일</h3><span class="hy-caption" id="todoCount" aria-live="polite">${n} / 3 완료</span></div>
 <progress id="todoBar" class="hy-progress" aria-label="수업 준비 진행률" max="3" value="${n}"></progress>
 <div class="hy-list">${todos.map((t,i)=>task(t,i,done[i],'teacher')).join('')}</div></div>
 <div><div class="hy-split"><h3>새 소식</h3>${badge('info','1팀')}</div><div class="hy-list">${item('meeting','CalendarDays','수업 준비 회의','12월 9일 수요일 · 오후 8시')}${item('file:0','BookOpen','교안 수정본이 올라왔어요.','목자와 양 · 수업 준비 자료')}</div></div></div>`
}
function parent(){
 return picture(true)+`<div class="dashgrid"><div><h3>가정에서 함께하기</h3><p>인형 하나를 숨기고 함께 찾아보세요. 다시 만났을 때의 기쁨을 말이나 몸짓으로 표현해 보세요.</p>${button('parentQuestion','함께 나눌 질문','secondary','MessageCircle')}</div><div><h3>다가오는 일정</h3><div class="hy-list">${item('familyRead','CalendarDays','12월 성경수업 안내','12월 12일 · 우슬초 교실')}${item('homeNote','Heart','선생님께 이야기 남기기','담당 선생님에게만 보여요.')}</div></div></div>`
}
function student(){
 return `<div class="student">${studentStep===0?`<div class="bigart">${lamb}</div><p>요한복음 10장 11절</p><h2>목자와 양</h2><div class="hy-row">${button('studentNext','그림 고르기','large','','ArrowRight')}</div>`:`<h2>양을 찾아볼까요?</h2><div class="studentChoices">${[['양',lamb],['나뭇잎',icon('Leaf',86)]].map(([text,art])=>`<button class="pick" data-do="pick:${text}" aria-pressed="${answer===text}"><span>${art}</span>${text}</button>`).join('')}</div>
 <p id="response" aria-live="polite">${answer?answer+'을 골랐어요.':'손으로 가리켜도 좋아요.'}</p><div class="hy-row">${button('studentBack','처음으로','large secondary','ArrowLeft')}${button('rest','쉬어 가기','large','Pause')}</div>`}</div>`
}
const members=[['교사 A','1팀 교사','활동 중','success','담당 역할과 적용 기간을 확인합니다.'],['보호자 B','가정','확인 대기','notice','보호자 관계를 확인하기 전에는 학생 자료를 열지 않습니다.'],['교사 C','공동 활동','초대 검토','info','새 담당자의 활동 범위를 확인한 후 초대를 검토합니다.']]
function admin(){
 return `<div class="admin-head hy-split"><div><h2>회원과 교사</h2><p>가입 요청과 담당 배정을 확인합니다.</p></div><label><select class="hy-input" id="roleFilter" aria-label="회원 상태별 보기">${[['all','상태 전체'],['success','활동 중'],['notice','확인 대기'],['info','초대 검토']].map(([k,n])=>`<option value="${k}" ${k===roleFilter?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="memberTable"><div class="member topRow"><span>이름</span><span>구분</span><span>상태</span><span>상세</span></div>${members.map(([n,g,v,s],i)=>roleFilter==='all'||roleFilter===s?`<div class="member"><b>${n}</b><span>${g}</span>${badge(s,v)}${ib('person:'+i,'ChevronRight',n+' 상세 보기')}</div>`:'').join('')}</div>
 ${msg('private','이 화면에서는 담당과 권한만 확인합니다. 개인 기록의 본문은 표시하지 않습니다.')}`
}
function canvas(){
 return `<div class="screenframe ${mode}" id="canvas"><div class="screenhead hy-split"><div class="wordmark"><span class="brandmark"><img src="${LOGO}" alt=""></span>우슬초</div><span class="roleMark">${people[role]} 공간</span></div>
 <div class="screenbody">${({T:teacher,P:parent,S:student,A:admin})[role]()}</div></div>`
}
function preview(){
 return top('화면 예시','같은 색과 글자 기준을 네 공간의 첫 화면에 적용했습니다.',`<div class="device" role="group" aria-label="화면 너비">${[['desktop','Monitor','넓게'],['phone','Smartphone','휴대폰']].map(([k,n,t])=>`<button aria-pressed="${k===mode}" data-do="device:${k}">${icon(n,17)}${t}</button>`).join('')}</div>`)+
 `<div class="hy-tabs roletabs" role="group" aria-label="사용자 공간">${Object.entries(people).map(([k,n])=>`<button data-do="role:${k}" aria-pressed="${role===k}">${n}</button>`).join('')}</div>
 <div class="previewIntro"><span>${role}01　${MENUS[role][0]}</span><p>${about[role]}</p></div>${canvas()}<p class="hint center">화면 구성과 조작을 확인하기 위한 가상 예시입니다. 입력한 내용은 저장되거나 전송되지 않습니다.</p>`
}
