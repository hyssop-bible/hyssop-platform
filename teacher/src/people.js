const peopleUI = (() => {
  let allStudents = [
    {
      letter: 'A', name: '가상 학생 A', teacher: '교사 A', assistant: '교사 B',
      checked: '2026. 11. 14.', modes: '그림으로 표현 · 실물 고르기',
      memo: isTeamTwo?'성막과 열두 지파 그림을 한 장씩 보여 주고 스티커를 고를 시간을 주기.':'그림 두 장을 보여 주고 한 장을 선택하도록 기다리기. 짧은 문장으로 질문하기.',
      alternate: isTeamTwo?'큰 성막 그림을 열두 지파 가운데에 올려 보는 활동':'양 인형을 직접 손에 쥐고 움직여 보는 활동',
      period: '2026. 12. 01. – 12. 31.', handover: false,
      records: [
        { month: '12', type: '성경수업', date: '12.12 토', title: currentLessonName, status: '미확인', activity: '확인 전', material: '확인 전' },
        { month: '11', type: '성경수업', date: '11.14 토', title: previousLessonName, status: '참여', activity: isTeamTwo?'전체수업 · 성막 그림 선택':'전체수업 연극 · 개별 그림 카드 선택', material: '그림 카드 (가상 예시)' }
      ],
      observation: { activity: isTeamTwo?'개별수업 · 성막 스티커 붙이기':'개별수업 · 그림 고르기', status: '미관찰', question: '', expression: '', help: '확인 어려움', next: isTeamTwo?'성막과 말씀 카드 중 한 장 고르기':'그림 두 장 중 고르기', saved: false }
    },
    {
      letter: 'B', name: '가상 학생 B', teacher: '교사 A', assistant: '교사 C',
      checked: '2026. 11. 14.', modes: '손짓 · 따라 하기',
      memo: isTeamTwo?'말씀 카드를 한 장씩 제시하고 손짓으로 답할 시간을 주기.':'한 번에 하나씩 제안하고 손짓으로 답할 시간을 주기.',
      alternate: isTeamTwo?'성막 색칠 또는 성막의 자리를 손으로 가리키기':'역할 놀이 대신 인형을 놓아 보고 가리키기',
      period: '2026. 12. 01. – 12. 31.', handover: true,
      records: [
        { month: '12', type: '성경수업', date: '12.12 토', title: currentLessonName, status: '미확인', activity: '확인 전', material: '확인 전' },
        { month: '11', type: '성경수업', date: '11.14 토', title: previousLessonName, status: '참여', activity: isTeamTwo?'전체수업 · 성막 색칠':'전체수업 연극 · 개별 실물 활동', material: isTeamTwo?'성막 활동지 (가상 예시)':'인형 (가상 예시)' }
      ],
      observation: { activity: isTeamTwo?'개별수업 · 말씀 카드 선택':'개별수업 · 인형 활동', status: '미관찰', question: '', expression: '', help: '확인 어려움', next: isTeamTwo?'말씀 카드 한 장을 고르고 따라 쓰기':'', saved: false }
    }
  ];
  let allFamilies = [
    { name: '가상 가정 A', date: '12.08', subject: '집에서 편했던 놀이', text: isTeamTwo?'집에서는 그림 카드 중 마음에 드는 한 장을 골라 보았어요.':'집에서는 작은 인형을 숨겨 놓았다가 찾는 활동을 함께 해 보았어요.', unread: true, reply: '', saved: false },
    { name: '가상 가정 B', date: '12.07', subject: '12월 수업 준비물 문의', text: '이번 수업에 따로 가져갈 준비물이 있을까요?', unread: true, reply: '', saved: false }
  ];
  let notice = {
    title: '12월 성경수업 안내', body: '안녕하세요. 12월 12일 토요일 '+teamName+' 성경수업에서는 ‘'+currentLessonName+'’ 이야기를 함께 나눕니다. '+(isTeamTwo?'열두 지파 가운데 성막 스티커를 붙여 보고, 말씀이 육신 되어 오신 예수님과 열두 제자를 살펴봅니다.':'목자가 양을 돌보는 모습을 살펴보고 간단한 그림 놀이를 합니다.')+' 편하게 참여할 수 있도록 준비하겠습니다.',
    scope: '선택 전', drawing: false, saved: false, lessonDate:''
  };
  let review = {
    title: '양을 찾아보는 놀이', materials: '작은 인형 한 개', steps: '1. 인형을 함께 살펴보아요.\n2. 가까운 곳에 인형을 숨겨 보아요.\n3. 함께 찾아서 반갑게 맞이해요.',
    question: '양을 다시 찾았을 때 어떤 마음이었을까요?', method: '말, 손짓, 표정 등 가정에서 편한 방식으로 참여해요.', saved: false, attached: false
  };
  let students=allStudents,families=allFamilies
  if(isTeamTwo)Object.assign(review,{
    title:'가운데 성막을 놓아 보아요',materials:'종이, 색연필 또는 작은 스티커',
    steps:'1. 종이에 열두 지파를 함께 그려 보아요.\n2. 성막 그림을 열두 지파 가운데에 놓아요.\n3. 우리 가운데 오신 예수님 이야기를 함께 읽어요.',
    question:'성막을 어디에 놓았나요? 우리 가운데 누가 오셨나요?'
  });
  function syncScope(){
    const person=students[selected],home=families[selectedFamily]
    students=allStudents.filter(s=>access.assigned(s.letter))
    families=allFamilies.filter((f,i)=>access.contact(access.roster[i]))
    selected=Math.max(0,students.indexOf(person))
    selectedFamily=Math.max(0,families.indexOf(home))
    if(!recipients().includes(notice.scope))notice.scope='선택 전'
  }
  const recipients=()=>['선택 전',...(families.length===allFamilies.length?[teamName+' 가상 가정 전체']:[]),...families.map(f=>f.name)]
  let selected = 0;
  let selectedFamily = 0;
  let familyFilter = '전체';
  let periodFilter = '전체';
  let typeFilter = '전체';
  let profileDraft = {};
  let assignmentDraft = '';
  // Separate teachers sharing the same classroom must not inherit one another's drafts.
  const originals={allStudents,allFamilies,notice,review}
  const initial=structuredClone(originals)
  const profiles=new Map([['',originals]])
  function selectTeacher(key){
    if(!profiles.has(key))profiles.set(key,structuredClone(initial))
    const source=profiles.get(key)
    allStudents=source.allStudents;allFamilies=source.allFamilies
    notice=source.notice;review=source.review
    students=allStudents;families=allFamilies
    selected=selectedFamily=0;profileDraft={};assignmentDraft=''
    familyFilter=periodFilter=typeFilter='전체'
  }
  const student = () => students[selected];
  const family = () => families[selectedFamily];
  const message = (kind, name, value) => '<div class="hy-message '+kind+'">'+icon(name)+'<span>'+esc(value)+'</span></div>';
  const subtitle = value => '<div class="hy-caption">'+esc(value)+'</div>';
  const title = value => '<h3>'+esc(value)+'</h3>';
  const panel = html => '<section class="hy-panel hy-stack">'+html+'</section>';
  const placeholder = value => '<div class="pp-empty">'+esc(value)+'</div>';
  const field = (label, key, value, options) =>
    '<label class="hy-field"><span>'+esc(label)+'</span>'+(
      options ? '<select class="hy-input" data-pp-bind="'+key+'">'+options.map(option => '<option'+(value===option?' selected':'')+'>'+esc(option)+'</option>').join('')+'</select>' :
      '<input class="hy-input" type="text" data-pp-bind="'+key+'" value="'+esc(value)+'">')+'</label>';
  const area = (label, key, value, ph = '', rows = 3) =>
    '<label class="hy-field"><span>'+esc(label)+'</span><textarea class="hy-input" rows="'+rows+'" data-pp-bind="'+key+'" placeholder="'+esc(ph)+'">'+esc(value)+'</textarea></label>';
  const meta = (label, value) => '<div class="pp-meta">'+subtitle(label)+'<p>'+esc(value||'확인 전')+'</p></div>';
  const mark = status => badge(status==='참여'?'success':status==='미참여'?'notice':'info',status);
  const item = (symbol, label, desc, action, trailing = '') =>
    '<button class="hy-item pp-item" type="button" data-act="'+action+'"><span class="pp-item-icon">'+icon(symbol)+'</span><span><strong>'+esc(label)+'</strong><small>'+esc(desc)+'</small></span>'+trailing+icon('ChevronRight',16)+'</button>';
  const familyCount = () => families.filter(f => f.unread).length;

  function profileIntro() {
    return '<div class="pp-identity hy-panel hy-split"><div class="hy-row"><span class="pp-avatar">'+esc(student().letter)+'</span><div>'+title(student().name)+subtitle(teamName+' · 담당 학생 (가상)')+'</div></div>'+
      field('학생 선택','selected',student().name,students.map(s=>s.name))+'</div>';
  }
  function studentHome() {
    return '<div class="pp-split"><div class="stack">'+panel(
      '<div class="section-title">'+title('내 담당 학생')+badge('info',students.length+'명')+'</div><div class="hy-list">'+students.map((s,i)=>item('UserRound',s.name,teamName+' · '+s.teacher+' 주담당','p:student:'+i)).join('')+'</div>'
    )+panel(title('이번 수업 준비')+'<div class="pp-context"><div class="pp-context-icon">'+icon('BookOpen',24)+'</div><div><strong>'+currentLessonName+'</strong>'+subtitle('12월 12일 토요일 · '+teamName)+'</div></div>'+
      '<p>'+(isTeamTwo?'성막 스티커와 말씀 카드, 질문 뒤 기다리는 시간을 마련합니다.':'그림 카드와 실물 활동, 질문 뒤 기다리는 시간을 마련합니다.')+'</p>'+link('T03-3','개별수업 준비','secondary','ArrowRight'))+'</div><div class="stack">'+panel(
      title('기록 바로가기')+'<div class="hy-list">'+item('CalendarDays','수업 참여 기록','날짜별 참여 및 실제 활동','p:go:T04-3')+item('NotebookPen','학생별 관찰 기록','표현과 도움, 다음 시도','p:go:T04-4')+item('UsersRound','담당 교사','주담당·보조와 인수인계','p:go:T04-2')+'</div>'
      )+message('private','LockKeyhole','가상 학생의 예시 화면입니다. 선택한 학생의 정보만 상세 화면에 표시합니다.')+'</div></div>';
  }
  function profile() {
    const s=student();
    return '<div class="stack">'+profileIntro()+exchange.art(s.letter)+'<div class="cols">'+panel(
      '<div class="section-title">'+title('교육 지원 정보')+btn('메모 수정','p:edit-profile','quiet','PencilLine')+'</div>'+
      meta('참여 방식',s.modes)+meta('수업 준비 메모',s.memo)+meta('대체 활동',s.alternate)+subtitle('마지막 확인일 · '+s.checked)
    )+panel(
      title('담당과 최근 기록')+
      '<div class="hy-list">'+item('UsersRound','담당 교사',s.teacher+' · '+s.assistant,'p:go:T04-2')+
      item('CalendarDays','수업 참여 기록','11월 14일 · '+previousLessonName,'p:go:T04-3')+
      item('NotebookPen','관찰 기록',s.observation.saved?'개인 초안 저장됨':'이번 회차 기록하기','p:go:T04-4')+'</div>'
    )+'</div><div class="hy-panel hy-split"><div>'+title('12월 12일 · '+currentLessonName)+subtitle('공통 목표에 맞는 개별수업 준비')+'</div>'+link('T03-3','개별수업 준비','','ArrowRight')+'</div></div>';
  }
  function assignment() {
    const s=student();
    return '<div class="stack">'+profileIntro()+'<div class="cols">'+panel(
      '<div class="section-title">'+title('담당 배정')+badge('success','배정 중')+'</div>'+
      '<div class="hy-list"><div class="hy-item"><div class="pp-avatar pp-avatar-small">A</div><span><strong>'+esc(s.teacher)+'</strong><small>주담당 · 개별수업 진행</small></span></div><div class="hy-item"><div class="pp-avatar pp-avatar-small">'+esc(s.assistant.slice(-1))+'</div><span><strong>'+esc(s.assistant)+'</strong><small>보조 · 활동 지원</small></span></div></div>'+meta('적용 기간',s.period)
    )+panel(
      title('인수인계')+meta('준비 내용',s.memo)+
      '<label class="hy-choice"><input data-pp-bind="student.handover" type="checkbox" '+(s.handover?'checked':'')+'><span>준비 사항을 확인했어요.</span></label>'+
      (s.request?message('notice','Clock','확인 요청 초안 · '+s.request):subtitle('담당 배정은 관리자 검토 후 적용하는 흐름입니다.'))+
      btn(s.request?'요청 내용 수정':'배정 확인 요청','p:assignment-request','secondary','PencilLine')
    )+'</div></div>';
  }
  function participation() {
    const rows=student().records.filter(r=>(periodFilter==='전체'||r.month+'월'===periodFilter)&&(typeFilter==='전체'||r.type===typeFilter));
    return '<div class="stack">'+profileIntro()+panel(
      '<div class="section-title">'+title('2026년 수업 참여')+badge('info',rows.length+'회')+'</div><div class="pp-filters">'+field('기간','periodFilter',periodFilter,['전체','10월','11월','12월'])+field('활동','typeFilter',typeFilter,['전체','성경수업','공동 활동'])+'</div>'+
      (rows.length?'<div class="hy-list">'+rows.map(row=>item('CalendarDays',row.date+' · '+row.title,row.activity,'p:record:'+student().records.indexOf(row),mark(row.status))).join('')+'</div>':placeholder('해당 조건에 기록이 없습니다. 참여 여부는 미확인으로 둡니다.'))
    )+message('info','Info','참여 상태는 실제 수업 기록을 기준으로 확인합니다.')+'</div>';
  }
  function observations() {
    const o=student().observation;
    return '<div class="stack">'+profileIntro()+recordsUI.history(student().letter)+message('private','LockKeyhole','교사 개인 초안 · 예시 기록이며 회의록과 가정 화면에 공유되지 않습니다.')+
      '<div class="pp-split"><div class="stack">'+panel(
      '<div class="section-title">'+title('관찰 장면')+badge(o.saved?'success':'notice',o.saved?'초안 저장됨':'작성 중')+'</div>'+
      '<div class="pp-context"><div class="pp-context-icon">'+icon('CalendarDays')+'</div><div><strong>12월 12일 · '+currentLessonName+'</strong>'+subtitle(teamName+' 성경수업')+'</div></div>'+
      field('활동','obs.activity',o.activity,isTeamTwo?['개별수업 · 성막 스티커 붙이기','개별수업 · 말씀 카드 선택','전체수업 · 성막과 열두 지파','전체수업 · 말씀 이야기']:['개별수업 · 그림 고르기','개별수업 · 인형 활동','전체수업 · 연극','전체수업 · 활동'])+
      field('관찰 상태','obs.status',o.status,['미관찰','직접 관찰','확인 어려움','안 다룸'])+
      area('어떤 질문을 했나요?','obs.question',o.question,'질문이나 활동 상황을 입력')+
      area('어떤 말·손짓·그림 선택이 있었나요?','obs.expression',o.expression,'관찰한 표현을 그대로 기록')
      )+panel(title('도움과 다음 시도')+field('제공한 도움','obs.help',o.help,['확인 어려움','스스로','힌트 후','따라 함','안 다룸'])+
      area('다음에 시도할 지원 방법','obs.next',o.next,'다음에 확인할 장면이나 지원 한 가지')+
      '<div class="hy-row">'+btn('관찰 초안 저장','p:save-obs','','Check')+link('T03-3','개별수업으로','secondary')+'</div>')+'</div>'+
      panel(title('기록할 때 확인하기')+'<ol class="pp-guides"><li>어떤 질문이나 활동이었나요?</li><li>학생이 실제로 어떻게 표현했나요?</li><li>어떤 도움을 주었나요?</li><li>다음에는 무엇을 시도할까요?</li></ol>'+subtitle('가상 기록 작성용입니다.'))+'</div></div>';
  }
  function homeFamily() {
    if(classData.id('T'))return '<div class="stack"><div class="cols">'+panel(
      title('가정통신문')+'<strong>'+esc(notice.title||'제목 없는 안내문')+'</strong>'+subtitle('내 초안 · '+(notice.scope==='선택 전'?'수신 대상 미정':notice.scope))+
      link('T07-1','통신문 작성하기','','PencilLine'))+panel(
      title('가정 복습 활동')+'<strong>'+esc(review.title)+'</strong>'+subtitle(review.attached?'안내문에 연결됨':'공유용 초안')+link('T07-3','복습 활동 준비','secondary','BookOpen'))+'</div>'+
      exchange.inbox(true)+exchange.deliveryHistory()+'</div>'
    return '<div class="stack">'+'<div class="pp-split"><div class="stack">'+panel(
      '<div class="section-title">'+title('가정통신문')+btn('안내문 작성','p:go:T07-1','','PencilLine')+'</div>'+
      '<div class="hy-list">'+item('FileText',notice.title||'제목 없는 안내문','12월 12일 · '+currentLessonName,'p:go:T07-1',badge(notice.saved?'success':'notice',notice.saved?'초안 저장':'작성 중'))+'</div>'
      )+panel('<div class="section-title">'+title('가정 답장')+badge(familyCount()?'notice':'success',familyCount()+'건 확인 대기')+'</div>'+
      '<div class="hy-list">'+families.map((f,i)=>item('MessageCircle',f.name, f.date+' · '+(f.unread?'읽지 않은 답장':'답장 확인'),'p:family:'+i,f.unread?badge('info','새 답장'):'')).join('')+'</div>')+'</div>'+
      panel('<div class="section-title">'+title('집에서 함께하기')+icon('House',21)+'</div><div class="pp-review-cover">'+icon('HeartHandshake',38)+'</div><div><strong>'+esc(review.title)+'</strong>'+subtitle('12월 12일 · '+currentLessonName)+'</div><p>'+esc(review.question)+'</p>'+badge(review.attached?'success':'notice',review.attached?'안내문에 연결됨':'공유용 초안')+link('T07-3','가정 복습 자료','secondary','ArrowRight')
      )+'</div>'+message('info','ShieldCheck','가정에 전달할 일정, 안내문과 복습 활동을 준비하고 대상 범위를 미리 확인합니다.')+'</div>';
  }
  function announcement() {
    const online=!!classData.id('T')
    const useDraft=online&&access.allowed('T03-6')&&draft
    const context=online?'<div class="pp-context"><div class="pp-context-icon">'+icon('CalendarDays',24)+'</div><div><strong>'+teamName+' 가정통신문</strong>'+subtitle(notice.lessonDate?fmt(notice.lessonDate,true):'수업 정보를 확인하고 내용을 작성하세요.')+'</div></div>':''
    const actions=online?
      hint('초안은 내 계정에만 저장됩니다. 받을 계정을 확인한 후 보내세요.')+
      btn('가정에 보내기','p:publish','','ArrowRight')+btn('부모님 공간에서 보기','p:notice-full','secondary','Eye')+
      '<div class="hy-row">'+btn('초안 저장','p:save-notice','quiet','Check')+btn('간단 미리보기','p:notice-preview','quiet','Eye')+'</div>':''
    return '<div class="pp-split"><div class="stack">'+panel(
      '<div class="section-title">'+title('보호자용 안내문')+(online?'<small id="ex-note-state">'+(notice.saved?'초안 저장됨':'자동 저장')+'</small>':badge(notice.saved?'success':'notice',notice.saved?'초안 저장됨':'작성 중'))+'</div>'+
      (online?context:'<div class="pp-context"><div class="pp-context-icon">'+icon('CalendarDays',24)+'</div><div><strong>12월 12일 토요일 · '+teamName+'</strong>'+subtitle('주제 · '+currentLessonName)+'</div></div>')+
      (useDraft?btn('수업 초안에서 가져오기','p:import','secondary','BookOpen'):online&&access.allowed('T03-6')?link('T03-6','수업 초안 열기','quiet'):'')+
      field('제목','notice.title',notice.title)+area('안내 내용','notice.body',notice.body,'가정에 전할 내용을 작성해 주세요.',7)
    )+panel(
      title('첨부 후보')+
      (access.file(2)&&resourceAdmin.drawing()?'<label class="hy-choice"><input type="checkbox" data-pp-bind="notice.drawing" '+(notice.drawing?'checked':'')+'><span>'+(isTeamTwo?'성막 그림 카드':'목자와 양 그림 카드')+' (공유 검토 예시)</span></label>':message('notice','LockKeyhole','현재 첨부할 수 있는 그림 카드가 없습니다.'))+
      '<div class="pp-blocked">'+icon('LockKeyhole')+'<span>교사용 사진 · 공유 동의 확인 전</span>'+badge('private','보류')+'</div>'+
      (review.attached?'<div class="pp-blocked">'+icon('BookOpenCheck')+'<span>'+esc(review.title)+'</span>'+btn('연결 해제','p:detach-review','quiet','X')+'</div>':link('T07-3','가정 복습 활동 준비','secondary','Plus'))
    )+'</div><div class="stack">'+panel(
      title(online?'가정에 전달하기':'부모님 화면 확인')+
      field('수신 대상','notice.scope',notice.scope,recipients())+
      (online?actions:message('info','Eye','미리보기에서만 표시되며 실제로 발송되지 않습니다.')+
      btn('부모님 공간에서 보기','p:notice-full','','ArrowRight')+btn('간단 미리보기','p:notice-preview','secondary','Eye')+btn('초안 저장','p:save-notice','quiet','Check'))
    )+exchange.deliveryHistory()+'</div></div>';
  }
  function conversation() {
    const f=family();
    if(classData.id('T'))return exchange.inbox()
    return '<div class="pp-split pp-conversations"><div class="stack">'+panel(
      '<div class="section-title">'+title('담당 가정')+badge('info',families.length+'곳')+'</div>'+
      field('읽음 상태','familyFilter',familyFilter,['전체','읽지 않음','확인함'])+
      '<div class="hy-list">'+(families.map((g,i)=>({g,i})).filter(({g})=> familyFilter==='전체'||(familyFilter==='읽지 않음'?g.unread:!g.unread)).map(({g,i})=>item('MessageCircle',g.name,g.date+' · '+g.subject,'p:family:'+i, i===selectedFamily?badge('success','선택됨'):g.unread?badge('info','새 답장'):'')).join('')||placeholder('해당 상태의 대화가 없습니다.'))+'</div>'
    )+message('private','LockKeyhole','담당 가정의 가상 대화를 한 건씩 확인합니다.')+'</div>'+
    panel(
      '<div class="section-title"><div>'+title(f.name)+subtitle('12월 12일 · '+currentLessonName)+'</div>'+badge('info',f.unread?'읽지 않음':'확인함')+'</div>'+
      '<div class="pp-bubble"><strong>'+esc(f.subject)+'</strong><p>'+esc(f.text)+'</p>'+subtitle('12월 '+Number(f.date.split('.')[1])+'일 · 보호자 가상 메시지')+'</div>'+
      (f.unread?btn('읽음 표시','p:read-family','secondary','Check'):subtitle('가정 메시지 확인 완료'))+
      area('교사 답글','family.reply',f.reply,'받을 가정을 확인한 후 답글을 작성해 주세요.',5)+
      '<div class="hy-row">'+btn('답글 미리보기','p:reply-preview','','Eye')+btn('답글 초안 저장','p:save-reply','secondary','Check')+'</div>'+
      (f.saved?badge('success','답글 초안 저장됨'):'')+link('T03-3','연결된 개별수업','quiet','BookOpen')
    )+'</div>';
  }
  function homeReview() {
    return '<div class="pp-split"><div class="stack">'+panel(
      '<div class="section-title">'+title('가정에서 함께할 활동')+badge(review.attached?'success':'notice',review.attached?'안내문 연결됨':'작성 중')+'</div>'+
      '<div class="pp-context">'+icon('BookOpen',24)+'<div><strong>'+currentLessonName+'</strong>'+subtitle('12월 12일 · '+teamName)+'</div></div>'+
      field('활동 제목','review.title',review.title)+field('준비물','review.materials',review.materials)+
      area('놀이 순서','review.steps',review.steps,'집에서 쉽게 할 수 있는 순서를 적어 주세요.',5)+
      area('질문 한 가지','review.question',review.question)+area('참여 방법','review.method',review.method)
    )+'</div>'+panel(
      title('가정용 활동지')+'<div class="pp-review-cover">'+icon('HeartHandshake',44)+'</div>'+subtitle('준비물, 놀이 순서와 질문을 확인합니다.')+
      btn('가정 복습 미리보기','p:review-preview','','Eye')+
      btn(review.attached?'안내문 열기':'안내문에 연결','p:attach-review','secondary','Link2')+
      btn('초안 저장','p:save-review','quiet','Check')+(review.saved?badge('success','초안 저장됨'):'')
    )+'</div>';
  }
  function reviewCard() {
    return '<div class="pp-parent-preview hy-stack"><h3>'+esc(review.title||'활동 제목')+'</h3>'+meta('준비물',review.materials)+meta('놀이 순서',review.steps)+meta('함께 나눌 질문',review.question)+meta('참여 방법',review.method)+'</div>';
  }
  const screens = {
    T04:studentHome,'T04-1':profile,'T04-2':assignment,'T04-3':participation,'T04-4':observations,
    T07:homeFamily,'T07-1':announcement,'T07-2':conversation,'T07-3':homeReview
  };

  function act(action, el) {
    const [, command, value] = action.split(':');
    switch (command) {
      case 'go': go(value); break;
      case 'student': selected=Number(value); go('T04-1'); break;
      case 'edit-profile': {
        const s=student();
        profileDraft = {modes:s.modes, memo:s.memo, alternate:s.alternate};
        dialog('수업 준비 메모 수정','<div class="hy-stack">'+field('참여 방식','profileDraft.modes',s.modes)+area('준비 메모','profileDraft.memo',s.memo)+area('대체 활동','profileDraft.alternate',s.alternate)+'</div>',btn('저장','p:save-profile','','Check'));
        break;
      }
      case 'save-profile': Object.assign(student(),profileDraft); closeDialog(); render(); toast('예시 지원 메모를 저장했습니다.'); break;
      case 'assignment-request':
        assignmentDraft = student().request || '';
        dialog('담당 배정 확인 요청','<div class="hy-stack">'+subtitle(student().name+' · '+student().period)+area('수정이 필요한 역할과 기간','assignmentDraft',assignmentDraft,'요청 내용을 입력해 주세요.')+'</div>',btn('요청 초안 저장','p:save-request','','Check'));
        break;
      case 'save-request':
        if(!assignmentDraft.trim()){toast('요청 내용을 먼저 작성해 주세요.');break;}
        student().request=assignmentDraft; closeDialog(); render(); toast('배정 확인 요청을 초안으로 남겼습니다.'); break;
      case 'record': {
        const row=student().records[Number(value)];
        dialog(row.date+' · '+row.title,'<div class="hy-stack">'+badge('info','가상 참여 기록')+meta('수업 목표',row.title===currentLessonName?(isTeamTwo?lessonGoal:'목자가 양을 돌보는 모습을 살펴보기'):(isTeamTwo?'모세와 율법, 성막을 살펴보기':'돌아온 아들을 맞이하는 아버지의 마음 살펴보기'))+meta('참여 상태',row.status)+meta('실제 활동',row.activity)+meta('사용 자료',row.material)+meta('담당 교사',student().teacher)+'</div>',row.month==='12'?btn('관찰 기록 열기','p:open-observation','','ArrowRight'):btn('참여 목록으로','p:close','secondary'));
        break;
      }
      case 'open-observation': closeDialog(); go('T04-4'); break;
      case 'close': closeDialog(); break;
      case 'save-obs': student().observation.saved=true; render(); toast('개인 관찰 초안을 저장했습니다.'); break;
      case 'import':case 'import-confirm':return exchange.importLesson(notice,command==='import-confirm')
      case 'publish':return exchange.reviewLetter(notice,review)
      case 'publish-confirm':return exchange.deliver(notice,review)
      case 'save-notice': notice.saved=true; if(!classData.saveNotice(notice,review)){notice.saved=false;break} render(); toast('가정 안내문을 초안으로 저장했습니다.'); break;
      case 'notice-full': familyUI.preview(notice,review); break;
      case 'notice-preview': {
        const attachment = notice.drawing&&access.file(2)&&resourceAdmin.drawing()?'<div class="pp-blocked">'+icon('Image')+'<span>'+(isTeamTwo?'성막 그림 카드':'목자와 양 그림 카드')+' · 예시 첨부</span></div>':'';
        dialog('부모님 화면 미리보기','<div class="hy-stack">'+message(notice.scope==='선택 전'?'notice':'info','Eye','수신 범위 · '+notice.scope)+'<div class="pp-parent-preview hy-stack"><div>'+subtitle('우슬초 · '+teamName)+'<h3>'+esc(notice.title||'제목 없는 안내문')+'</h3>'+subtitle(classData.id('T')?(notice.lessonDate?fmt(notice.lessonDate,true):'가정통신문'):'12월 12일 토요일 · 성경수업')+'</div><p>'+esc(notice.body)+'</p>'+attachment+(review.attached?reviewCard():'')+'</div></div>',btn('닫기','p:close','secondary')+btn('부모님 공간에서 보기','p:notice-full','','ArrowRight'));
        break;
      }
      case 'family': selectedFamily=Number(value); go('T07-2'); break;
      case 'read-family': family().unread=false; render(); toast('가정 답장을 확인 표시했습니다.'); break;
      case 'reply-preview':
        dialog('답글 미리보기','<div class="hy-stack">'+message('info','UserRound','받는 곳 · '+family().name)+'<div class="pp-bubble">'+esc(family().reply||'작성한 답글이 없습니다.')+'</div></div>',btn('확인','p:close','secondary'));
        break;
      case 'save-reply':
        if (!family().reply.trim()) { toast('답글 내용을 먼저 작성해 주세요.'); break; }
        family().saved=true; render(); toast('답글을 초안으로 저장했습니다.'); break;
      case 'save-review': review.saved=true; if(!classData.saveNotice(notice,review))break; render(); toast('가정 복습 초안을 저장했습니다.'); break;
      case 'review-preview': dialog('가정 복습 미리보기',reviewCard(),btn('안내문에 연결','p:attach-review','','Link2')); break;
      case 'attach-review': familyUI.invalidate(); review.attached=true; review.saved=true; notice.saved=false; classData.saveNotice(notice,review);closeDialog(); go('T07-1'); toast('복습 활동을 가정통신문 초안에 연결했습니다.'); break;
      case 'detach-review': familyUI.invalidate(); review.attached=false; notice.saved=false; classData.saveNotice(notice,review);render(); toast('복습 활동 연결을 해제했습니다.'); break;
    }
  }

  function update(e) {
    const element=e.target.closest('[data-pp-bind]');
    if(!element) return;
    const [group,key]=element.dataset.ppBind.split('.');
    const value=element.type==='checkbox'?element.checked:element.value;
    switch (group) {
      case 'selected': if(e.type==='change'){ selected=students.findIndex(s=>s.name===value); render(); } break;
      case 'periodFilter': if(e.type==='change'){ periodFilter=value; render(); } break;
      case 'typeFilter': if(e.type==='change'){ typeFilter=value; render(); } break;
      case 'familyFilter': if(e.type==='change'){ familyFilter=value; render(); } break;
      case 'obs': student().observation[key]=value; student().observation.saved=false; break;
      case 'student': student()[key]=value; break;
      case 'profileDraft': profileDraft[key]=value; break;
      case 'assignmentDraft': assignmentDraft=value; break;
      case 'notice': familyUI.invalidate(); notice[key]=value; notice.saved=false; break;
      case 'family': family()[key]=value; family().saved=false; break;
      case 'review': if(review.attached) familyUI.invalidate(); review[key]=value; review.saved=false; if(review.attached) notice.saved=false; break;
    }
    if(['notice','review'].includes(group)){
      const ok=classData.saveNotice(notice,review)
      const status=$('#ex-note-state')
      if(status)status.textContent=ok?'임시 저장됨':'저장 실패'
    }
  }
  document.addEventListener('input', update);
  document.addEventListener('change', update);
  function showObservations(letter) {
    syncScope();
    const index=students.findIndex(s=>s.letter===letter);
    if(index<0||!access.allowed('T04-4'))return;
    selected=index;
    go('T04-4');
  }
  return {selectTeacher,showObservations,restoreNotice:()=>classData.restoreNotice(notice,review),review:()=>review,selectedKey:()=>student()?.letter,view: id=>{syncScope();return '<div class="pp-root">'+(screens[id]||studentHome)()+'</div>'}, act};
})();
