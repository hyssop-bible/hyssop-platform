const memberAdmin = (() => {
  const sampleDay = '2026-12-08';
  const roles = { T:'교사', P:'보호자', S:'학생' };
  const members = [
    { id:'TA', role:'T', key:'A', name:'교사 A', team:teamName, status:'active', evidence:teamName+' 교사 명단 및 운영 담당자 확인', checked:'2026-12-01' },
    { id:'TB', role:'T', key:'B', name:'교사 B', team:teamName, status:'active', evidence:teamName+' 교사 명단 및 운영 담당자 확인', checked:'2026-12-01' },
    { id:'TC', role:'T', key:'C', name:'교사 C', team:teamName, status:'active', evidence:teamName+' 교사 명단 및 운영 담당자 확인', checked:'2026-12-01' },
    { id:'TD', role:'T', key:'D', name:'교사 D', team:teamName, status:'pending', evidence:teamName+' 교사 등록 신청 · 소속 확인 대기', requested:'2026-12-07' },
    { id:'PA', role:'P', key:'A', name:'가상 가정 A', child:'A', verified:true, status:'active', evidence:'학생–보호자 연결 및 담당 교사 확인', checked:'2026-12-01' },
    { id:'PB', role:'P', key:'B', name:'가상 가정 B', child:'B', verified:true, status:'active', evidence:'학생–보호자 연결 및 담당 교사 확인', checked:'2026-12-01' },
    { id:'PC', role:'P', key:'C', name:'가상 가정 C', child:'', verified:false, status:'pending', evidence:'보호자 등록 신청 · 학생과의 관계 확인 대기', requested:'2026-12-08' },
    { id:'SA', role:'S', key:'A', name:'가상 학생 A', team:teamName, status:'active', evidence:teamName+' 학생 등록 및 교사 확인', checked:'2026-12-01' },
    { id:'SB', role:'S', key:'B', name:'가상 학생 B', team:teamName, status:'active', evidence:teamName+' 학생 등록 및 교사 확인', checked:'2026-12-01' }
  ];
  const assignments = [
    { key:'A', teacher:'A', contact:'A', applied:'2026-12-01', scheduled:null },
    { key:'B', teacher:'A', contact:'A', applied:'2026-12-01', scheduled:null }
  ];
  const changes = assignments.map(a=>({ subject:`가상 학생 ${a.key}`, date:a.applied, text:'교사 A 주담당 · 교사 A 가정 연락 담당 최초 배정' }));
  const statusLabels = { active:'활성', pending:'승인 대기', suspended:'정지', rejected:'승인 거절' };
  const registered = () => integrated ? enrollment.list() : [];
  const allMembers = () => [...registered(),...members];
  const workPermission = {T:['Tedit','학생 정보와 관찰 기록 수정'],P:['Pwrite','새 문의 작성'],S:['Ssave','내 작품에 담기']};
  const find = (role,key) => members.find(m=>m.role===role && m.key===key);
  const assignment = key=>assignments.find(a=>a.key===key);
  const enabled = (role,key='A') => {
    const member=find(role,key);
    if(!member || member.status!=='active')return false;
    return role!=='P' || (member.verified && enabled('S',member.child));
  };
  const assigned = key => enabled('T','A') && enabled('S',key) && assignment(key)?.teacher==='A';
  const teacherName = key => find('T',key)?.name || '미배정';
  const contact = key => {
    const m=find('P',key);
    const teacher=assignment(m?.child)?.contact;
    return teacher && enabled('T',teacher) ? teacherName(teacher) : '담당 교사 미확정';
  };
  const date = value => value ? value.replace(/-/g,'. ') : '확인 전';
  const roleOptions = [['all','전체 역할'],...Object.entries(roles)];
  const stateOptions = () => [['all','전체 상태'],...Object.entries(statusLabels).filter(([key])=>integrated||key!=='rejected')];
  const status = m=>m.status==='active' ? '<span class="am-status active">활성</span>' : badge(m.status==='pending'?'notice':'error',statusLabels[m.status]);
  const profileName = m=>m.role==='T'?teamName+' 교사 예시':`${m.role==='P'?'가상 가정':'가상 학생'} ${m.key}`;
  const registeredScope = m=>m.status==='pending'||m.status==='rejected'?'프로필 연결 전':profileName(m);
  const displayScope = m=>{
    if(m.role==='T')return `${m.team} · ${assignments.filter(a=>a.teacher===m.key).length}명 담당`;
    if(m.role==='P')return m.child ? `가상 학생 ${m.child} · 관계 ${m.verified?'확인':'미확인'}${enabled('S',m.child)?'':' · 학생 비활성'}` : '학생 관계 확인 전';
    const a=assignment(m.key);
    const family=members.some(p=>p.role==='P'&&p.child===m.key&&enabled('P',p.key));
    return `${m.team} · ${teacherName(a?.teacher)} 담당 · ${family?'가정 연결':'가정 연결 전'}`;
  };
  let roleFilter='all', statusFilter='all';
  let assignmentDraft=null;

  function selectInput(name,label,items,value){
    return select(`am-${name}`,label,items,value).replace('<select ',`<select data-am="${name}" `);
  }
  const cancel = () => btn('취소','close','secondary');
  const count = (role,state) => allMembers().filter(m=>m.role===role && (!state || m.status===state)).length;
  function metric(role){
    const connected=members.filter(m=>m.role==='S'&&members.some(p=>p.role==='P'&&p.child===m.key&&enabled('P',p.key))).length
    const active=count(role,'active'),pending=count(role,'pending'),suspended=count(role,'suspended'),rejected=count(role,'rejected')
    const facts=[role==='S'?'활성 '+active+'명':'승인 '+active+'명']
    if(role==='S')facts.push((integrated?'예시 연결 ':'연결 ')+connected+'명')
    if(pending)facts.push('대기 '+pending+'명')
    if(suspended)facts.push('정지 '+suspended+'명')
    if(rejected)facts.push('거절 '+rejected+'명')
    const bar=[active,pending,suspended+rejected].map(n=>'<i style="flex:'+n+'"></i>').join('')
    return `<button type="button" class="am-metric" data-act="am:role:${role}" aria-pressed="${roleFilter===role}"><span>${roles[role]}</span><strong>${count(role)}<span>명</span></strong><span class="am-progress" aria-hidden="true">${bar}</span><span class="am-muted">${facts.map(t=>'<span>'+t+'</span>').join('')}</span></button>`
  }
  function pendingList(){
    const requests=registered().filter(m=>m.status==='pending');
    const samples=members.filter(m=>m.status==='pending');
    const pending=[...requests,...samples];
    return `<section class="am-approval"><div class="am-section-head"><h2>승인 요청 <span class="am-count">${pending.length}건</span></h2>${integrated?`<p class="am-muted">가입 신청 ${requests.length}건 · 예시 신청 ${samples.length}건</p>`:''}</div>${pending.length ? `<div class="am-approval-list">${pending.map(m=>{
      const signup=requests.includes(m);
      const reason=signup?m.id:m.evidence;
      return `<article class="am-approval-row"><div><span class="am-role">${roles[m.role]}</span><strong>${esc(m.name)}</strong>${integrated?`<span class="am-member-kind ${signup?'signup':''}">${signup?'가입 신청':'예시'}</span>`:''}<p>${esc(reason)} <span class="am-date">${esc(date(m.requested))}</span></p></div>${btn('검토하기',`am:${signup?'review':'detail'}:${m.id}`,'secondary')}</article>`;
    }).join('')}</div>` : '<div class="am-empty">현재 승인 대기 중인 요청이 없습니다.</div>'}</section>`;
  }
  function memberTable(){
    const signups=registered();
    const list=[...signups,...members].filter(m=>(roleFilter==='all'||m.role===roleFilter)&&(statusFilter==='all'||m.status===statusFilter));
    const dateLabel=integrated?'신청·확인일':'최근 확인일';
    return `<section class="am-section"><div class="am-section-head"><h2>회원 목록 <span class="am-count">${list.length}명</span></h2><div class="am-filters">${selectInput('role','역할 필터',roleOptions,roleFilter)}${selectInput('status','승인 상태 필터',stateOptions(),statusFilter)}</div></div>
      ${integrated?`<div class="am-member-summary"><span>가입 계정 <strong>${signups.length}명</strong></span><span>활성 ${signups.filter(m=>m.status==='active').length}명</span><span>승인 대기 ${signups.filter(m=>m.status==='pending').length}명</span><span>정지 ${signups.filter(m=>m.status==='suspended').length}명</span><span>거절 ${signups.filter(m=>m.status==='rejected').length}명</span></div>`:''}
      ${list.length ? `<table class="am-table am-member-table"><thead><tr><th scope="col">회원명</th><th scope="col">역할</th><th scope="col">담당·연결</th><th scope="col">상태</th><th scope="col">${dateLabel}</th><th scope="col"><span class="am-sr">관리</span></th></tr></thead><tbody>${list.map(m=>{
      const signup=signups.includes(m);
      const action=signup?(['pending','rejected'].includes(m.status)?'검토하기':'권한 설정'):'상세';
      return `<tr><th scope="row">${esc(m.name)}${integrated?`<span class="am-sub ${signup?'am-signup-label':''}">${signup?esc(m.id):'예시 회원'}</span>`:''}</th><td data-label="역할">${roles[m.role]}</td><td data-label="담당·연결">${esc(signup?registeredScope(m):displayScope(m))}</td><td data-label="상태">${status(m)}</td><td data-label="${dateLabel}" class="am-muted">${esc(date(signup?m.requested:m.checked))}</td><td>${btn(action,`am:${signup?'review':'detail'}:${m.id}`,'quiet')}</td></tr>`;
    }).join('')}</tbody></table>` : `<div class="am-empty">해당 조건의 회원이 없습니다. ${btn('필터 초기화','am:reset','secondary')}</div>`}</section>`;
  }
  function membersView(){
    return `<div class="am-root"><section class="am-overview" aria-label="역할별 회원 현황">${['T','P','S'].map(metric).join('')}</section>${pendingList()}${memberTable()}</div>`;
  }
  function teamOverview(){
    return `<section class="am-team"><div class="am-section-head"><h2>팀 구성</h2></div>${['1팀','2팀'].map(team=>{
      const others=integrated&&team!==teamName?localDemo.otherMembers():null;
      const roster=team===teamName?members:members.map(m=>{
        const saved=Array.isArray(others)?others.find(s=>s.id===m.id):null;
        return {...m,team,status:saved?.status||(m.requested?'pending':'active')};
      });
      const teachers=roster.filter(m=>m.role==='T'&&m.team===team&&m.status==='active');
      const waiting=roster.filter(m=>m.role==='T'&&m.team===team&&m.status==='pending').length;
      const studentCount=roster.filter(m=>m.role==='S'&&m.team===team&&m.status==='active').length;
      return `<article class="am-team-row"><div class="hy-split"><h3>${team}</h3><span class="am-muted">학생 ${studentCount}명</span></div><strong>활성 교사 ${teachers.length}명</strong><p>${teachers.map(m=>m.name).join(', ')||'등록된 교사가 없습니다.'}</p>${waiting ? `<p class="am-warn">승인 대기 ${waiting}명</p>`:''}</article>`;
    }).join('')}${link('A01','회원과 교사 확인','quiet','ChevronRight')}</section>`;
  }
  function teacherStatus(key){
    if(!key)return '<span class="am-warn">미배정</span>';
    if(!enabled('T',key))return `${teacherName(key)} <span class="am-warn">(비활성)</span>`;
    return teacherName(key);
  }
  function assignmentTable(){
    const exceptions=assignments.filter(a=>!enabled('T',a.teacher)||!enabled('T',a.contact));
    const scheduled=assignments.filter(a=>a.scheduled);
    return `<section class="am-assignment"><div class="am-section-head"><h2>담당 배정</h2></div><div class="am-assignment-status"><span>재배정 필요 <strong>${exceptions.length}명</strong></span><span>변경 예정 <strong>${scheduled.length}건</strong></span></div><table class="am-table am-assignment-table"><thead><tr><th scope="col">학생</th><th scope="col">주담당 교사</th><th scope="col">가정 연락</th><th scope="col"><span class="am-sr">담당 관리</span></th></tr></thead><tbody>${assignments.map(a=>`<tr><th scope="row">가상 학생 ${a.key}<span class="am-sub">${enabled('S',a.key)?teamName:'학생 계정 비활성'}</span></th><td data-label="주담당 교사">${teacherStatus(a.teacher)}</td><td data-label="가정 연락">${teacherStatus(a.contact)}</td><td>${btn('배정 변경',`am:assignment:${a.key}`,'secondary')}</td></tr>`).join('')}</tbody></table>
      ${scheduled.length?`<div class="am-scheduled"><h3>변경 예정</h3>${scheduled.map(a=>`<div class="am-history-row"><div><strong>가상 학생 ${a.key}</strong><p>${date(a.scheduled.date)} · 주담당 ${teacherName(a.scheduled.teacher)} · 연락 ${teacherName(a.scheduled.contact)}</p></div>${btn('예정 취소',`am:cancelSchedule:${a.key}`,'quiet')}</div>`).join('')}</div>`:''}</section>`;
  }
  function assignmentsView(){
    return `<div class="am-root"><div class="am-team-layout">${teamOverview()}${assignmentTable()}</div><section class="am-section"><div class="am-section-head"><h2>변경 이력</h2></div><div class="am-history">${changes.map(c=>`<div class="am-history-row"><span class="am-muted">${date(c.date)}</span><div><strong>${esc(c.subject)}</strong><p>${esc(c.text)}</p></div></div>`).join('')}</div></section></div>`;
  }
  function grantRow(m,id,label,fixed=false){
    const blocked=access.hidden.has(id);
    return `<label class="hy-choice am-grant"><input type="checkbox" data-grant="${esc(id)}" ${fixed||!m.hidden.includes(id)?'checked':''} ${fixed?'disabled':''}><span>${esc(label)}</span>${fixed?'<small class="am-grant-note">기본</small>':blocked?'<small class="am-grant-note am-warn">전체 차단</small>':''}</label>`;
  }
  function review(m){
    const unapproved=['pending','rejected'].includes(m.status);
    const profileChoices=['A','B'].map(key=>[key,profileName({...m,key})]);
    const profile=m.role==='T'||!unapproved?`<p class="am-profile-label"><strong>연결 프로필</strong><span>${esc(profileName(m))}</span></p>`:field('연결 프로필',select('am-profile','연결 프로필',profileChoices,m.key));
    const menus=roleMenus(m.role);
    const work=workPermission[m.role];
    const blocked=[...menus,work[0]].some(id=>access.hidden.has(id));
    const actions=unapproved?(m.status==='pending'?btn('거절',`am:reject:${m.id}`,'am-negative'):'')+btn('가입 승인',`am:approve:${m.id}`):
      m.status==='active'?btn('계정 정지',`am:suspend:${m.id}`,'am-negative')+btn('권한 저장',`am:save:${m.id}`):
      btn('권한 저장',`am:save:${m.id}`,'secondary')+btn('재활성화',`am:approve:${m.id}`);
    dialog(unapproved?'가입 신청 검토':'계정 권한 설정',`<div class="am-dialog-summary"><strong>${esc(m.name)}</strong> <span class="am-muted">${esc(m.id)}</span><p>${esc(roles[m.role])} · ${esc(statusLabels[m.status])} · 신청 ${esc(date(m.requested))}</p></div>
      <div class="am-profile">${profile}${unapproved&&m.role!=='T'?'<p class="am-muted">가정과 학생의 수업이 연결됩니다. 승인 후에는 변경할 수 없어요.</p>':''}</div>
      <fieldset class="am-grants"><legend>허용할 메뉴</legend>${menus.map((id,i)=>grantRow(m,id,PAGES[id],i===0)).join('')}</fieldset>
      <fieldset class="am-grants"><legend>작업 권한</legend>${grantRow(m,...work)}</fieldset>
      ${blocked?'<p class="hy-message notice">접근 권한 설정에서 전체 차단한 항목은 개인 권한을 허용해도 이용할 수 없습니다.</p>':''}`,cancel()+actions,'am-review-dialog');
  }
  function commitReview(m,command){
    if(!modal.classList.contains('am-review-dialog'))return;
    const unapproved=['pending','rejected'].includes(m.status);
    if(command==='reject'&&m.status!=='pending'||command==='suspend'&&m.status!=='active'||command==='save'&&unapproved||command==='approve'&&m.status==='active')return;
    const status=({approve:'active',reject:'rejected',suspend:'suspended'})[command]||m.status;
    const retain=command==='reject'||command==='suspend';
    const key=retain||!unapproved||m.role==='T'?m.key:$('#am-profile')?.value;
    const hidden=retain?m.hidden:$$('.am-review-dialog [data-grant]:not(:checked)').map(el=>el.dataset.grant);
    if(enrollment.update(m.id,{key,status,hidden})){
      closeDialog();render();
      toast(m.name+' · '+({approve:'계정을 활성화했습니다.',reject:'가입 신청을 거절했습니다.',save:'권한을 저장했습니다.',suspend:'계정을 정지했습니다.'})[command])
    }
  }
  function detail(m){
    const rows=[['역할',roles[m.role]],['담당·연결',displayScope(m)],['승인 상태',statusLabels[m.status]],['확인 근거',m.evidence],['최근 확인일',date(m.checked)]];
    dialog(m.name,`<dl class="am-detail">${rows.map(([title,value])=>`<dt>${title}</dt><dd>${esc(value)}</dd>`).join('')}</dl>${m.history?.length?`<div class="am-detail-history"><h3>변경 기록</h3>${m.history.map(h=>`<p>${date(h.date)} · ${esc(h.text)}</p>`).join('')}</div>`:''}${m.role==='P'&&!m.verified?'<p class="hy-message notice">보호자 관계 확인 후 계정을 승인할 수 있습니다.</p>':''}`,cancel()+(m.status==='active'?btn('계정 정지',`am:status:${m.id}:suspended`,'danger'):btn(m.status==='pending'?'승인 검토':'활성화 검토',`am:status:${m.id}:active`)));
  }
  function statusDialog(m,newStatus){
    const approving=newStatus==='active';
    const requiresRelation=m.role==='P'&&!m.verified;
    const choices=[['','연결 학생 선택'],...members.filter(s=>s.role==='S'&&enabled('S',s.key)).map(s=>[s.key,s.name])];
    const effect=m.role==='T'?'담당 학생의 기록 접근과 가정 소통 담당 상태':m.role==='P'?'연결 학생의 승인된 가정 공유 자료 접근':'학생 공간과 연결 보호자의 학생 자료 접근';
    dialog(approving?'계정 승인 및 활성화':'계정 정지',`<div class="am-dialog-summary"><strong>${m.name}</strong><p>현재 상태 ${statusLabels[m.status]}</p></div>${approving?`<p>${esc(m.evidence)}</p>${requiresRelation?field('보호자 관계를 확인한 학생',selectInput('child','연결 학생',choices,m.child)):''}<label class="hy-choice"><input type="checkbox" id="am-verify"><span>${requiresRelation?'선택한 학생과의 보호자 관계를 확인했습니다.':m.role==='T'?'소속과 교사 등록 근거를 확인했습니다.':'등록 근거를 확인했습니다.'}</span></label>`:''}${field(approving?'확인 근거 또는 변경 사유':'정지 사유',`<textarea id="am-reason" class="hy-input" placeholder="확인 내용을 입력해 주세요." rows="3"></textarea>`)}<p class="hy-message ${approving?'info':'notice'}">${effect}에 반영됩니다.</p>`,cancel()+btn(approving?'승인 및 활성화':'정지 적용',`am:commitStatus:${m.id}:${newStatus}`,approving?'':'danger'));
  }
  function commitStatus(m,newStatus){
    if(!['active','suspended'].includes(newStatus))return;
    const approving=newStatus==='active';
    const reason=$('#am-reason').value.trim();
    if(!reason){toast('변경 사유 또는 확인 근거를 입력해 주세요.');$('#am-reason').focus();return;}
    if(approving){
      if(!$('#am-verify').checked){toast('등록 근거 확인을 선택해 주세요.');$('#am-verify').focus();return;}
      if(m.role==='P'&&!m.verified){
        const child=$('#am-child').value;
        if(!enabled('S',child)){toast('관계를 확인한 활성 학생을 선택해 주세요.');$('#am-child').focus();return;}
        m.child=child;m.verified=true;
      }
      m.evidence=reason;
    }
    m.status=newStatus;
    m.checked=sampleDay;
    const text=`${statusLabels[newStatus]} · ${reason}`;
    m.history=[{date:sampleDay,text},...(m.history||[])];
    adminLog(`${m.name} 계정을 ${statusLabels[newStatus]} 상태로 변경했습니다.`);
    closeDialog();render();toast(`${m.name} 계정의 상태가 변경되었습니다.`);
  }
  function teacherChoices(a){
    return [['','미배정'],...members.filter(m=>m.role==='T'&&m.team===find('S',a.key).team&&m.status==='active').map(m=>[m.key,m.name])];
  }
  function assignmentDialog(a){
    assignmentDraft={teacher:a.teacher,contact:a.contact,date:sampleDay};
    const choices=teacherChoices(a);
    if(!enabled('T',assignmentDraft.teacher))assignmentDraft.teacher='';
    if(!enabled('T',assignmentDraft.contact))assignmentDraft.contact='';
    dialog(`가상 학생 ${a.key} 담당 변경`,`<div class="am-dialog-summary"><strong>현재 배정</strong><p>주담당 ${teacherStatus(a.teacher)} · 연락 ${teacherStatus(a.contact)}</p></div>${field('새 주담당 교사',selectInput('teacher','새 주담당 교사',choices,assignmentDraft.teacher))}${field('새 가정 연락 담당 교사',selectInput('contact','새 가정 연락 담당 교사',choices,assignmentDraft.contact))}${field('적용일',`<input id="am-date" class="hy-input" type="date" value="${sampleDay}" min="${sampleDay}">`)}<p class="hy-message info">변경 후 이전 담당의 학생 열람 권한과 가정 문의 상대를 함께 확인합니다.</p>`,cancel()+btn('변경 내용 확인',`am:assignmentReview:${a.key}`));
  }
  function assignmentReview(a){
    assignmentDraft={teacher:$('#am-teacher').value,contact:$('#am-contact').value,date:$('#am-date').value};
    if(!assignmentDraft.date || assignmentDraft.date<sampleDay){toast('적용일을 확인해 주세요.');$('#am-date').focus();return;}
    if(a.teacher===assignmentDraft.teacher&&a.contact===assignmentDraft.contact){toast('변경할 담당을 선택해 주세요.');return;}
    const future=assignmentDraft.date>sampleDay;
    const effect=a.teacher===assignmentDraft.teacher?'기존 주담당의 열람 권한을 유지합니다.':`${teacherName(a.teacher)}의 담당 열람 범위를 종료하고 ${assignmentDraft.teacher?`${teacherName(assignmentDraft.teacher)}에게 담당 열람을 부여합니다.`:'주담당 열람을 미배정 처리합니다.'}`;
    dialog('담당 배정 변경 확인',`<div class="am-dialog-summary"><strong>가상 학생 ${a.key}</strong><p>${date(assignmentDraft.date)} ${future?'적용 예정':'즉시 적용'}</p></div><dl class="am-detail"><dt>기존 주담당</dt><dd>${teacherName(a.teacher)}</dd><dt>새 주담당</dt><dd>${teacherName(assignmentDraft.teacher)}</dd><dt>기존 가정 연락</dt><dd>${teacherName(a.contact)}</dd><dt>새 가정 연락</dt><dd>${teacherName(assignmentDraft.contact)}</dd></dl><p class="hy-message notice">${effect} 가정 문의 상대는 ${teacherName(assignmentDraft.contact)}로 표시됩니다.</p>${a.scheduled?'<p class="hy-message notice">저장하면 기존 변경 예정 건이 대체됩니다.</p>':''}<label class="hy-choice"><input id="am-assignment-checked" type="checkbox"><span>이전 담당의 열람 범위와 가정 소통 변경을 확인했습니다.</span></label>`,cancel()+btn('변경 확정',`am:assignmentCommit:${a.key}`));
  }
  function assignmentCommit(a){
    if(!$('#am-assignment-checked').checked){toast('변경 영향을 확인해 주세요.');return;}
    const d=assignmentDraft;
    if(!d || [d.teacher,d.contact].some(k=>k&&!enabled('T',k))){toast('활성 교사 배정을 확인해 주세요.');return;}
    const future=d.date>sampleDay;
    const text=`주담당 ${teacherName(a.teacher)} → ${teacherName(d.teacher)} · 가정 연락 ${teacherName(a.contact)} → ${teacherName(d.contact)}`;
    if(future)a.scheduled={...d};
    else{a.teacher=d.teacher;a.contact=d.contact;a.applied=d.date;a.scheduled=null;}
    changes.unshift({subject:`가상 학생 ${a.key}`,date:d.date,text:`${text}${future?' (변경 예정)':' (적용)'}`});
    adminLog(`가상 학생 ${a.key} 담당 배정을 ${future?'변경 예정으로 등록':'변경'}했습니다.`);
    closeDialog();render();toast(future?'변경 예정으로 등록했습니다.':'담당 배정을 변경했습니다.');
  }
  function cancelScheduled(a){
    if(!a?.scheduled)return;
    dialog('변경 예정 취소',`<p>가상 학생 ${a.key}의 ${date(a.scheduled.date)} 담당 변경 예정 건을 취소할까요?</p>`,cancel()+btn('예정 취소 확정',`am:cancelCommit:${a.key}`,'danger'));
  }
  const refilter=()=>render();
  function act(action){
    const [prefix,cmd,id,value]=action.split(':');
    if(prefix!=='am')return;
    const m=members.find(m=>m.id===id);
    const a=assignment(id);
    const signup=registered().find(m=>m.id===id);
    switch(cmd){
      case 'role': roleFilter=roleFilter===id?'all':id;statusFilter='all';refilter();document.querySelector('.am-member-table')?.scrollIntoView({block:'nearest'});break;
      case 'reset': roleFilter=statusFilter='all';refilter();break;
      case 'review': if(signup)review(signup);break;
      case 'approve':case 'reject':case 'save':case 'suspend': if(signup)commitReview(signup,cmd);break;
      case 'detail': if(m)detail(m);break;
      case 'status': if(m)statusDialog(m,value);break;
      case 'commitStatus': if(m)commitStatus(m,value);break;
      case 'assignment': if(a)assignmentDialog(a);break;
      case 'assignmentReview': if(a)assignmentReview(a);break;
      case 'assignmentCommit': if(a)assignmentCommit(a);break;
      case 'cancelSchedule': cancelScheduled(a);break;
      case 'cancelCommit':
        if(!a?.scheduled)break;
        changes.unshift({subject:`가상 학생 ${a.key}`,date:sampleDay,text:`${date(a.scheduled.date)} 담당 변경 예정 취소`});
        a.scheduled=null;adminLog(`가상 학생 ${a.key} 담당 변경 예정 건을 취소했습니다.`);closeDialog();render();toast('변경 예정 건을 취소했습니다.');break;
    }
  }
  function change(el){
    const name=el.dataset.am;
    if(name==='role')roleFilter=el.value;
    else if(name==='status')statusFilter=el.value;
    else return;
    refilter();document.querySelector(`[data-am="${name}"]`)?.focus();
  }
  const clone = value=>JSON.parse(JSON.stringify(value));
  function exportState(){return clone({members,assignments,changes});}
  function restoreState(value){
    const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
    const validLog=entry=>entry&&validDate(entry.date)&&typeof entry.text==='string';
    const validTeacher=key=>['','A','B','C'].includes(key);
    const validPair=a=>a&&validTeacher(a.teacher)&&validTeacher(a.contact);
    if(!value||!Array.isArray(value.members)||!Array.isArray(value.assignments)||!Array.isArray(value.changes)||value.members.length!==members.length||value.assignments.length!==assignments.length)return false;
    const restoredMembers=members.map(m=>{
      const saved=value.members.find(s=>s?.id===m.id);
      if(!saved||!['active','pending','suspended'].includes(saved.status)||typeof saved.evidence!=='string'||(saved.checked!==undefined&&!validDate(saved.checked))||(saved.history!==undefined&&(!Array.isArray(saved.history)||!saved.history.every(validLog))))return null;
      const fields={status:saved.status,evidence:saved.evidence,checked:saved.checked,history:saved.history?.map(({date,text})=>({date,text}))};
      if(m.role==='P'){
        if(!['','A','B'].includes(saved.child)||typeof saved.verified!=='boolean'||(saved.verified&&!saved.child)||(saved.status==='active'&&!saved.verified))return null;
        fields.child=saved.child;fields.verified=saved.verified;
      }
      return fields;
    });
    const restoredAssignments=assignments.map(a=>{
      const saved=value.assignments.find(s=>s?.key===a.key);
      if(!validPair(saved)||!validDate(saved.applied)||!(saved.scheduled===null||validPair(saved.scheduled)&&validDate(saved.scheduled.date)))return null;
      return {teacher:saved.teacher,contact:saved.contact,applied:saved.applied,scheduled:saved.scheduled&&{teacher:saved.scheduled.teacher,contact:saved.scheduled.contact,date:saved.scheduled.date}};
    });
    if(restoredMembers.includes(null)||restoredAssignments.includes(null)||!value.changes.every(c=>validLog(c)&&typeof c.subject==='string'))return false;
    members.forEach((m,i)=>Object.assign(m,restoredMembers[i]));
    assignments.forEach((a,i)=>Object.assign(a,restoredAssignments[i]));
    changes.splice(0,changes.length,...value.changes.map(({subject,date,text})=>({subject,date,text})));
    return true;
  }
  const view=id=>id==='A01'?membersView():assignmentsView();
  return {view,act,change,enabled,assigned,contact,exportState,restoreState};
})();
