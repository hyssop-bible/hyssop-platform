// The form and the sheet are simulated locally. No URLs, credentials or real student data.
function createRecordBook(lessons) {
  const channels = { google: '구글 설문지', native: '우슬초 기록지' };
  const questions = [
    { title:'표현 방식', question:'어떤 표현을 보았나요?', options:['말·몸짓','그림 선택','따라 하기','관찰 못 함','확인 어려움','안 다룸'] },
    { title:'필요한 도움', question:'어떤 도움이 필요했나요?', options:['스스로 참여','기다릴 시간','보기·힌트','관찰 못 함','확인 어려움','안 다룸'] }
  ];
  const special = [
    ['수양회 설문','어떤 활동에 다시 참여하고 싶으신가요?', [['그림 활동',4],['역할 놀이',3],['노래',2]]],
    ['학부모 만족도','가정 복습 자료가 도움이 되었나요?', [['도움이 됨',5],['보통',2],['보완 필요',1]]],
    ['일회성 의견 수렴','다음 모임은 어느 시간대가 편하신가요?', [['토요일 오전',3],['토요일 오후',4]]]
  ];
  const lessonQuestions = isTeamTwo?['성막을 놓을 자리를 어떻게 찾았나요? 어떤 설명이 이해에 도움이 되었나요?', '모세와 성막을 배울 때 어떤 말이나 그림에 반응했나요?']:['목자가 양을 찾는 장면에서 어떤 반응을 보았나요?', '아들이 돌아오는 장면에서 어떤 반응을 보았나요?'];
  const text = v=>typeof v==='string';
  const choice = (q,v)=>v===''||q.options.includes(v);
  const valid = row=>row && ['google','native'].includes(row.source) &&
    ['draft','pending','done'].includes(row.stage) && Number.isFinite(row.at) &&
    Array.isArray(row.answers)&&row.answers.length===questions.length&&questions.every((q,i)=>choice(q,row.answers[i])) &&
    ['scene','next','extra','prompt'].every(k=>text(row[k]));
  let owner='', student='', data, editing, specialIndex, fault;
  const storageKey=()=> 'data.recordBook.'+owner;
  const roster=()=>access.allowed('T04-4') && access.allowed('T05-1') ? access.roster.filter(access.assigned) : [];
  const canEdit=()=>access.permits('Tedit') && (!integrated || !!owner);
  function reset(id) {
    owner=id;
    student='';
    editing=new Map();
    specialIndex=-1;
    fault=false;
    data={revision:0,lessons:lessons.map(()=>({rows:{},prompt:''}))};
    if (!id) return;
    try {
      const stored=localDemo.read(storageKey());
      if(stored===null)return;
      if (!Number.isSafeInteger(stored.revision)||!Array.isArray(stored.lessons)||stored.lessons.length!==lessons.length||
          !stored.lessons.every(l=>l && text(l.prompt) && l.rows && !Array.isArray(l.rows) && typeof l.rows==='object' &&
            Object.entries(l.rows).every(([k,v])=>access.roster.includes(k)&&valid(v)))) throw Error('records');
      data=stored;
    } catch {
      fault=true;
    }
  }
  reset('');
  function commit(change) {
    if(fault||!canEdit())return false;
    const next=structuredClone(data);
    change(next.lessons);
    next.revision++;
    try {
      if(owner) {
        if((localDemo.read(storageKey())?.revision??0)!==data.revision){
          toast('다른 탭에서 기록이 바뀌었습니다. 작성한 내용을 따로 복사한 뒤 새로고침해 주세요.');
          return false;
        }
        localDemo.write(storageKey(),next);
      }
      data=next;
      return true;
    } catch { toast(localDemo.warn);return false; }
  }
  const key=(i,s)=>i+'-'+s;
  const slot=(i,s)=>data.lessons[i].rows[s];
  const selected=()=>roster().includes(student)?student:(student=roster()[0]||'');
  const done=i=>roster().map(s=>slot(i,s)).filter(row=>row?.stage==='done');
  const status=row=>!row?'미작성':row.stage==='draft'?'임시 저장':row.stage==='pending'?'반영 대기':'제출 완료';
  const timestamp=row=>new Date(row.at).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const problem=()=>fault?'저장한 기록을 읽을 수 없습니다. 이 브라우저의 기존 기록은 그대로 두었습니다.':
    !access.allowed('T04-4')?'학생 관리 권한과 담당 배정을 확인해 주세요.':'기록할 수 있는 담당 학생이 없습니다.';
  function draft(i,s) {
    const k=key(i,s);
    if (!editing.has(k)) editing.set(k,structuredClone(slot(i,s) || {
      source:'google',stage:'draft',answers:questions.map(()=>''),scene:'',next:'',extra:'',prompt:'',at:0
    }));
    return editing.get(k);
  }
  const formLabel=s=>'가상 학생 '+s;
  function progress(i) {
    if(fault||!roster().length)return hint(problem());
    const count=done(i).length, pending=roster().filter(s=>slot(i,s)?.stage==='pending').length;
    return `<div class="hy-split rb-progress"><span>담당 학생 기록</span><strong>제출 ${count} / ${roster().length}명${pending?' · 반영 대기 '+pending+'명':''}</strong></div>
      <progress class="hy-progress" aria-label="담당 학생 기록 제출" value="${count}" max="${roster().length}"></progress>`;
  }
  function overview(i) {
    return `<section class="rb-overview hy-stack">
      <div class="hy-split"><h2>수업 기록지</h2>${more('T05-3','제출 현황과 통계')}</div>
      <p>그동안 쓰던 <b>구글 설문지</b>와 정기 수업용 <b>우슬초 기록지</b> 중 한 가지로 기록합니다.</p>
      ${progress(i)}
      ${!fault&&roster().length?`<div class="rb-list">${roster().map(s=>{
        const row=slot(i,s);
        return `<button type="button" data-act="rb:open:${s}"><b>${formLabel(s)}</b><span>${row?channels[row.source]:'기록 방식 선택'}</span><span>${status(row)}${icon('ChevronRight',16)}</span></button>`;
      }).join('')}</div>`:''}
      <div class="hy-row">${link('T05-1','수업 기록하기','','PencilLine')}</div>
    </section>`;
  }
  const answerText=row=>row.answers.map(a=>esc(a||'미입력')).join(' · ');
  function readout(row) {
    return `<dl class="rb-readout">${[['표현과 도움',answerText(row)],['관찰한 장면',esc(row.scene)],[esc(row.prompt),esc(row.extra)],['다음에 해 볼 일',esc(row.next)]].filter(([k,v])=>k&&v).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  function history(s,except=-1) {
    if(fault||!roster().includes(s))return '';
    const previous=lessons.flatMap((l,i)=>{
      const row=slot(i,s);
      if(i===except||row?.stage!=='done')return [];
      return [`<details class="rb-detail"><summary>${l.date} · ${l.title} · ${channels[row.source]}</summary>${readout(row)}</details>`];
    });
    return `<section class="rb-history"><h3>${except<0?'수업 기록지 모아보기':'다른 회차의 기록'} · ${formLabel(s)}</h3>
      ${previous.length?previous.join(''):'<p class="hy-muted">아직 '+(except<0?'제출한':'다른 회차에 제출한')+' 기록이 없습니다.</p>'}</section>`;
  }
  function promptEditor(i) {
    const prompt=data.lessons[i].prompt;
    const previous=data.lessons[i+1]?.prompt;
    return `<details class="rb-detail rb-builder"><summary>이번 수업 문항 설정</summary>
      <div class="hy-stack">
        <p>두 가지 공통 질문은 그대로 두고 이번 회차에 필요한 서술형 질문을 하나 더 넣을 수 있습니다. 이미 저장한 답변에는 당시 질문이 남습니다.</p>
        ${field('추가 질문 (선택)',`<input class="hy-input" id="rb-prompt" maxlength="120" value="${esc(prompt)}" placeholder="예) 어떤 소리에 관심을 보였나요?">`)}
        <div class="hy-row">${previous?btn('지난 문항 복사','rb:copy','secondary'):''}${btn('문항 저장','rb:prompt','secondary')}</div>
      </div></details>`;
  }
  function form(i,lessonSelect) {
    const s=selected();
    if(fault||!s)return lessonSelect+hint(problem());
    const saved=slot(i,s), lock=saved && saved.stage!=='draft'&&!editing.has(key(i,s));
    const writing=canEdit()&&!lock;
    const row=writing?draft(i,s):saved;
    const google=row?.source==='google';
    const prompt=row?.prompt||data.lessons[i].prompt;
    const control=field('담당 학생',select('rb-student','담당 학생',roster().map(id=>[id,formLabel(id)+' · '+status(slot(i,id))]),s));
    const title=`<div class="rb-controls">${lessonSelect}${control}<div><span class="hy-caption">작성 교사</span><p>${esc(auth.personalName()||'교사 A')}${integrated&&!owner?' · 미리보기':''}</p></div></div>`;
    const readOnly=!canEdit()?hint('읽기 전용입니다. 관찰 기록 수정 권한이 있는 담당 교사로 로그인해 주세요.'):'';
    let body='';
    if(!writing && saved){
      const pending=saved.stage==='pending';
      body=`<div class="hy-split"><h2 tabindex="-1" id="rb-result">${pending?'가상 응답 시트에 담았습니다':'수업 기록을 반영했습니다'}</h2>${badge(pending?'notice':'success',status(saved))}</div>
        <p class="hy-muted">${channels[saved.source]} · ${timestamp(saved)} · ${pending?'연계 체험용 응답입니다. 반영하면 제출 현황과 통계에 한 번만 포함됩니다.':'가상 기록입니다. 개인 답변은 회의와 가정에 공개되지 않습니다.'}</p>
        <div class="hy-row">${pending?(canEdit()?btn('가상 응답 반영','rb:sync','','Check'):''):link('T05-3','설문 및 통계','','ClipboardList')}${!pending?btn('학생별 관찰 기록','rb:history','secondary'):''}${canEdit()?btn('기록 수정','rb:edit','secondary','PencilLine'):''}</div>
        ${readout(saved)}`;
    } else if (writing) {
      const obs=(label,name,value,placeholder)=>field(label,`<textarea class="hy-input" data-rb="${name}" rows="2" maxlength="1000" placeholder="${placeholder}">${esc(value)}</textarea>`);
      const changing=saved && saved.stage!=='draft';
      body=`${changing?`<h2>${channels[row.source]} 기록 수정</h2>`:`<fieldset class="rb-method"><legend>기록 방식</legend>
        ${Object.entries(channels).map(([id,label])=>`<label><input type="radio" name="rb-source" value="${id}" ${id===row.source?'checked':''}><span>${label}</span></label>`).join('')}</fieldset>`}
        <div class="rb-about">
          ${google?'<strong>구글 설문지 연계 체험</strong><p>예시 답변을 응답 시트에 담고, 한 번 더 눌러 기록에 반영해 보세요. 실제 구글로 전송되지 않습니다.</p>':'<strong>우슬초 기록지</strong><p>정기 수업 기록을 이곳에 직접 남깁니다. 제출하면 통계에 바로 반영되며 설문지를 따로 작성할 필요가 없습니다.</p>'}
        </div>
        ${!google&&!changing?promptEditor(i):''}
        <div class="hy-split"><h2>수업에서 본 장면</h2>${btn('예시 답변 채우기','rb:example','secondary')}</div>
        <p class="hy-caption">실제 이름이나 개인정보는 쓰지 마세요. 두 질문에서 한 가지씩 골라 주세요.</p>
        ${questions.map((q,n)=>`<fieldset class="rb-choices"><legend>${q.question}</legend>${q.options.map(value=>`<label><input type="radio" data-rb="${n}" name="rb-q${n}" value="${value}" ${row.answers[n]===value?'checked':''}><span>${value}</span></label>`).join('')}</fieldset>`).join('')}
        <p class="hy-caption">장면을 보지 못했으면 ‘관찰 못 함’, 반응의 뜻이 분명하지 않으면 ‘확인 어려움’, 수업에서 다루지 않았으면 ‘안 다룸’을 고릅니다.</p>
        ${obs(lessonQuestions[i]+' (선택)','scene',row.scene,'실제로 들은 말이나 본 행동')}
        ${!google&&prompt?obs(esc(prompt)+' (선택)','extra',row.extra,'이번 회차의 관찰 내용'):''}
        ${obs('다음에 해 볼 일 (선택)','next',row.next,'다음 시간에 다시 살펴보거나 도와줄 점')}
        <div class="hy-split rb-submit">
          <span class="hy-caption" id="rb-saving" role="status">${row.dirty?'저장 전':saved?status(saved)+' · '+timestamp(saved):'작성 중'}</span>
          <div class="hy-row">${changing?btn('수정 취소','rb:cancel','secondary'):!google?btn('임시 저장','rb:draft','secondary'):''}
          ${google?btn('응답 시트에 담기','rb:sheet','','ArrowRight'):btn(changing?'수정한 기록 제출':'기록지 제출','rb:finish','','Check')}</div>
        </div>`;
    }
    return `<section class="rb-form hy-stack">${title}${readOnly}${body}${history(s,i)}</section>`;
  }
  function stats(i,meeting,open) {
    const rows=done(i);
    const counts=roster().map(s=>slot(i,s));
    const pending=counts.filter(r=>r?.stage==='pending').length;
    const google=rows.filter(r=>r.source==='google').length;
    const appointments=access.allowed('T05-2');
    return `${!roster().length||fault?hint(problem()):`
      <section class="rb-overview hy-stack">
        <div class="hy-split"><h2>제출 현황</h2>${more('T05-1','수업 기록지')}</div>
        ${progress(i)}
        <p>구글 설문지 ${google}명 · 우슬초 기록지 ${rows.length-google}명 · 임시 저장 ${counts.filter(r=>r?.stage==='draft').length}명 · 미작성 ${counts.filter(r=>!r).length}명</p>
        <p class="hy-muted">${pending?'‘반영 대기’ 응답은 수업 기록지에서 반영해 주세요. ':''}담당 학생의 제출된 기록만 한 번씩 셉니다. 미작성은 미참여를 뜻하지 않습니다.</p>
      </section>
      <section class="rb-summary hy-stack"><h2>문항별 보기</h2>
        ${rows.length?'':'<p class="hy-muted">아직 집계할 응답이 없습니다. 수업 기록지에서 가상 응답을 반영하거나 직접 제출해 보세요.</p>'}
        <div class="rc-question-list">${questions.map((q,n)=>`<section class="hy-stack">
          <button class="rc-question-toggle" data-act="r:survey-open:${n}" aria-expanded="${open===n}"><strong>${q.question}</strong>${icon('ChevronDown',20)}</button>
          ${open===n?`<div class="rb-results">
            ${rows.length?q.options.map(o=>{
              const count=rows.filter(r=>r.answers[n]===o).length;
              return `<div><span>${o}</span><progress class="hy-progress" aria-label="${o}" value="${count}" max="${rows.length}"></progress><b>${count}명</b></div>`;
            }).join(''):''}
            ${appointments?btn(meeting.summaries.some(item=>item.title===q.title)?'회의 안건에서 빼기':'회의에 가져가기','r:survey-sharing:'+n,'secondary','MessageCircle'):''}
          </div>`:''}</section>`).join('')}</div>
        ${appointments?`<div class="hy-split">${hint('회의에는 질문만 담습니다. 개인 답변과 응답 수는 보이지 않습니다.','LockKeyhole')}${link('T05-2','회의록 열기','','ArrowRight')}</div>`:''}
      </section>`}
      <section class="rb-special hy-stack">
        <h2>특별 설문</h2><p>수양회나 만족도 조사, 일회성 의견은 구글 설문지를 계속 활용합니다. 수업 기록과 구분해 설문별로 집계합니다.</p>
        ${field('설문 선택',select('rb-special','설문 선택',special.map(([name],n)=>[String(n),name]),String(Math.max(0,specialIndex))))}
        ${specialIndex<0?'<div>'+btn('예시 집계 보기','r:survey-sample','secondary','Eye')+'</div>':specialSummary()}
      </section>`;
  }
  function specialSummary() {
    const [,title,items]=special[specialIndex],total=items.reduce((sum,[,n])=>sum+n,0);
    return `<div class="rb-results"><h3>${title}</h3><p class="hy-muted">가상 응답 ${total}건 · 실제 설문 미연결</p>
      ${items.map(([v,n])=>`<div><span>${v}</span><progress aria-label="${v}" class="hy-progress" value="${n}" max="${total}"></progress><b>${n}건</b></div>`).join('')}
      ${btn('예시 집계 닫기','r:survey-sample','secondary')}</div>`;
  }
  function focusResult() {
    render();
    const target=$('#rb-result')||$('.rb-method input:checked');
    if(target) { target.focus({preventScroll:true});target.scrollIntoView({block:'center'}); }
  }
  function change(el,i) {
    if(el.id==='rb-special'){
      specialIndex=Number(el.value);
      render();
      return;
    }
    if(el.id==='rb-student'){
      if(roster().includes(el.value))student=el.value;
      render();
      return;
    }
    const s=selected();
    if(!s||!canEdit()||fault)return;
    const row=editing.get(key(i,s));
    if(!row)return;
    if(el.name==='rb-source'){
      if(el.value==='google'&&row.extra.trim()){
        el.closest('fieldset').querySelector('[value="native"]').checked=true;
        toast('추가 질문의 답변이 있습니다. 답변을 비운 뒤 전환할 수 있습니다.');
        return;
      }
      row.source=el.value;
      row.dirty=true;
      render();
      $('.rb-method input:checked')?.focus({preventScroll:true});
      return;
    }
    const k=el.dataset.rb;
    if(k==='0'||k==='1')row.answers[Number(k)]=el.value;
    else if(['scene','extra','next'].includes(k))row[k]=el.value;
    else return;
    row.dirty=true;
    if($('#rb-saving'))$('#rb-saving').textContent='저장 전';
  }
  function act(op,arg,i) {
    if(fault||!route.startsWith('T05')||!access.allowed('T05-1'))return;
    if(op==='open'&&roster().includes(arg)){
      student=arg;
      go('T05-1');
      return;
    }
    const s=selected();
    if(!s||route!=='T05-1')return;
    if(op==='history')return peopleUI.showObservations(s);
    if(!canEdit())return;
    const k=key(i,s), saved=slot(i,s);
    if(op==='edit'&&saved){draft(i,s);render();return;}
    if(op==='cancel'){editing.delete(k);focusResult();return;}
    if(op==='sync'&&saved?.stage==='pending'){
      if(commit(list=>{list[i].rows[s].stage='done'})){
        editing.delete(k);
        focusResult();
        toast('가상 응답을 제출 현황과 통계에 반영했습니다.');
      }
      return;
    }
    const row=editing.get(k);
    if(!row)return;
    if(op==='copy'&&data.lessons[i+1]?.prompt){
      $('#rb-prompt').value=data.lessons[i+1].prompt;
      $('#rb-prompt').focus();
      return;
    }
    if(op==='prompt'&&$('#rb-prompt')){
      const prompt=$('#rb-prompt').value.trim();
      if(row.extra.trim()&&prompt!==(row.prompt||data.lessons[i].prompt)){
        toast('작성 중인 추가 답변을 먼저 비워 주세요.');return;
      }
      const oldPrompt=data.lessons[i].prompt;
      if(commit(list=>{list[i].prompt=prompt})){
        // A new question must not relabel another student's in-progress answer.
        for(const id of access.roster){
          const pending=editing.get(key(i,id));
          if(pending?.extra && !pending.prompt)pending.prompt=oldPrompt;
        }
        row.prompt=prompt;
        render();
        $('.rb-builder summary')?.focus({preventScroll:true});
        toast(prompt?'이 회차의 추가 질문을 저장했습니다.':'추가 질문을 비웠습니다.');
      }
      return;
    }
    if(op==='example'){
      const sampleA=s==='A';
      const answers=sampleA?['그림 선택','스스로 참여']:['말·몸짓','기다릴 시간'];
      row.answers=row.answers.map((a,n)=>a||answers[n]);
      if(!row.scene)row.scene=isTeamTwo?[['성막 그림을 골라 가운데 자리를 짚었어요.','장막을 손으로 하나씩 따라가다 가운데서 멈췄어요.'],['돌판 그림을 보고 모세를 가리켰어요.','성막 카드 쪽을 바라보고 손을 뻗었어요.']][i][sampleA?0:1]:[['두 그림 중 목자가 양을 안은 그림을 가리켰어요.','조금 기다리니 양을 가리키며 손을 흔들었어요.'],['아들을 맞는 그림을 골랐어요.','잠시 뒤 아버지 인형 쪽으로 손을 뻗었어요.']][i][sampleA?0:1];
      if(!row.next)row.next=isTeamTwo?'다음에는 성막과 장막을 나란히 두고 차이 살펴보기':sampleA?'다음에도 그림 두 장을 놓고 기다려 보기':'대답하기 전에 기다릴 시간을 더 주기';
      row.dirty=true;
      render();toast('빈칸에 예시 답변을 넣었습니다.');
      return;
    }
    if(!['sheet','draft','finish'].includes(op)||((op==='sheet')!==(row.source==='google')))return;
    if(op!=='draft'){
      const missing=row.answers.findIndex(v=>!v);
      if(missing!==-1){
        $(`input[name="rb-q${missing}"]`)?.focus();
        toast(questions[missing].title+' 항목을 선택해 주세요.');
        return;
      }
    }
    const next={...row,stage:op==='draft'?'draft':op==='sheet'?'pending':'done',at:Date.now()};
    delete next.dirty;
    if(row.source==='google'){next.extra='';next.prompt='';}
    else next.prompt=row.prompt||data.lessons[i].prompt;
    if(!commit(list=>{list[i].rows[s]=next}))return;
    editing.delete(k);
    if(op==='draft'){
      render();
      toast(owner?'내 계정에 임시 저장했습니다.':'이 창에서만 임시 저장했습니다.');
    }else focusResult();
  }
  return {reset,act,change,overview,form,stats,questions,history,progress,
    toggleSample(){specialIndex=specialIndex<0?Number($('#rb-special')?.value||0):-1;}
  };
}
