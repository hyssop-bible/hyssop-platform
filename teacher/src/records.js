const recordsUI = (() => {
  const lessons = [
    { date: '2026.12.12', title: '목자와 양', team: '1팀' },
    { date: '2026.11.14', title: '돌아온 아들', team: '1팀' }
  ];
  const questions = [
    { name: '주제 설명과 연극', prompt: '주제 설명과 연극에서 어떤 장면을 보았나요?' },
    { name: '전체 활동', prompt: '전체 활동에서 어떤 참여와 표현을 보았나요?' },
    { name: '개별수업', prompt: '개별수업에서 어떤 반응과 도움이 있었나요?' }
  ];
  const surveyQuestions = [
    { title: '표현 방식', question: '학생은 활동에 어떻게 참여하거나 표현했나요?', options: ['말·몸짓으로 표현', '그림·카드를 선택', '관찰하기 어려움', '이번에 다루지 않음'], sample: [3, 3, 1, 0] },
    { title: '필요한 도움', question: '활동에서 어떤 도움이 필요했나요?', options: ['기다리는 시간', '보기·그림의 도움', '관찰하기 어려움', '이번에 다루지 않음'], sample: [3, 3, 0, 1] },
    { title: '이해 확인', question: '이해한 내용을 어느 정도 확인할 수 있었나요?', options: ['직접 확인', '도움을 받아 확인', '관찰하기 어려움', '이번에 다루지 않음'], sample: [3, 3, 0, 1] }
  ];
  const directions = ['2과 복습', '3과 진행', '계속 의논'];
  const states = lessons.map((_, index) => ({
    record: {
      status: ['','', ''],
      notes: ['', '', ''],
      next: '',
      selected: [false, false, false, false],
      sharing: ['', '', '', ''],
      saved: false,
      dirty: false,
      submitted: []
    },
    meeting: {
      direction: '',
      task: '',
      owner: '',
      deadline: '',
      question: '',
      saved: null,
      agenda: [],
      summaries: []
    },
    feedback: index === 0 ? [
      { activity: '그림 고르기', suggestion: '보기 수 줄이기', status: '제안', id: 1, example: true },
      { activity: '연극 복습', suggestion: '기다리는 시간 늘리기', status: '제안', id: 2, example: true }
    ] : [],
    feedbackDraft: { activity: '그림 고르기', suggestion: '' },
    surveySample: false,
    surveyOpen: 0
  }));
  let selectedLesson = 0;
  let feedbackId = 3;
  let feedbackFilter = '전체';
  const initialRecords=structuredClone(states);
  let recordOwner='';
  let currentRecords=structuredClone(initialRecords);
  let persistedRecords=lessons.map(()=>({}));
  const ownerId=()=>integrated?classData.id('T'):'';
  function accountChanged() {
    recordOwner=ownerId();
    currentRecords=structuredClone(initialRecords);
    persistedRecords=lessons.map(()=>({}));
    selectedLesson=0;feedbackFilter='전체';feedbackId=3;stopTimer();remaining=300;
    if(!recordOwner)return;
    try {
      const stored=localDemo.read('data.records.'+recordOwner,null);
      if(!stored)return;
      if(!Array.isArray(stored)||stored.length!==lessons.length)throw Error('records');
      const restored=structuredClone(initialRecords);
      stored.forEach((entry,i)=>{
        if(!entry||typeof entry!=='object')throw Error('record entry');
        if(entry.record){
          const r=entry.record;
          if(!['status','notes','sharing'].every(k=>Array.isArray(r[k])&&r[k].length===restored[i].record[k].length&&r[k].every(s=>typeof s==='string'))||typeof r.next!=='string'||!Array.isArray(r.selected)||r.selected.length!==4||!r.selected.every(s=>typeof s==='boolean')||!Array.isArray(r.submitted)||!r.submitted.every(item=>item&&Number.isInteger(item.index)&&item.index>=0&&item.index<4&&typeof item.text==='string'))throw Error('record data');
          restored[i].record={...restored[i].record,...r,saved:true,dirty:false};
        }
        if(entry.meeting){
          const m=entry.meeting;
          if(!['direction','task','owner','deadline','question'].every(k=>typeof m[k]==='string')||!m.saved||!['direction','task','owner','deadline','question'].every(k=>typeof m.saved[k]==='string')||!Array.isArray(m.agenda)||!m.agenda.every(item=>item&&Number.isInteger(item.id)&&typeof item.activity==='string'&&typeof item.suggestion==='string')||!Array.isArray(m.summaries)||!m.summaries.every(item=>item&&typeof item.title==='string'&&typeof item.question==='string'))throw Error('meeting data');
          restored[i].meeting={...restored[i].meeting,...m};
        }
      });
      currentRecords=restored;persistedRecords=stored;
      feedbackId=Math.max(2,...restored.flatMap(item=>item.meeting.agenda.map(agenda=>agenda.id)))+1;
    }catch{queueMicrotask(()=>toast(localDemo.warn));}
  }
  const state = () => {
    if(recordOwner!==ownerId())accountChanged();
    return currentRecords[selectedLesson];
  };
  function persistRecordPart(part) {
    if(!recordOwner)return true;
    const next=structuredClone(persistedRecords);
    next[selectedLesson][part]=structuredClone(state()[part]);
    try{
      localDemo.write('data.records.'+recordOwner,next);persistedRecords=next;return true;
    }catch{toast(localDemo.warn);return false;}
  }
  const lesson = () => lessons[selectedLesson];
  let remaining = 300;
  let timer = null;

  const heading = (title, extra = '') => `<div class="section-title"><h2>${title}</h2>${extra}</div>`;
  const panel = body => `<section class="hy-panel hy-stack">${body}</section>`;
  const label = s => `<span class="hy-caption">${esc(s)}</span>`;
  const field = (name, scope, key, value, placeholder = '', type = 'text') => `<label class="hy-field"><span>${name}</span><input class="hy-input" type="${type}" data-rc-scope="${scope}" data-rc-key="${key}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`;
  const area = (name, scope, key, value, placeholder = '') => `<label class="hy-field">${name ? `<span>${name}</span>` : ''}<textarea class="hy-input" data-rc-scope="${scope}" data-rc-key="${key}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
  const select = (name, scope, key, values, selected) => `<label class="hy-field"><span>${name}</span><select class="hy-input" data-rc-scope="${scope}" data-rc-key="${key}">${values.map(v => `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(v || '선택하기')}</option>`).join('')}</select></label>`;
  const note = (body, tone = 'info', name = 'Info') => `<div class="hy-message ${tone}">${icon(name,18)}<span>${body}</span></div>`;
  const blank = message => `<div class="empty rc-empty">${icon('ClipboardList',26)}<p>${message}</p></div>`;
  const rowLink = (title, subtitle, screen, name, status = '') => `<a class="hy-item rc-link" href="#${screen}">${icon(name,22)}<span><strong>${title}</strong><small>${subtitle}</small></span>${status}${icon('ChevronRight',18)}</a>`;
  const lessonSelect = () => `<div class="rc-context"><label class="hy-field"><span>수업 회차</span><select class="hy-input rc-select" data-rc-scope="view" data-rc-key="lesson">${lessons.map((item,i) => `<option value="${i}"${i === selectedLesson ? ' selected' : ''}>${item.date} · ${item.title} (${item.team})</option>`).join('')}</select></label>${badge('info','1팀')}</div>`;

  const actualFiles = () => selectedLesson === 0 && typeof usedFiles === 'function' ? usedFiles() || [] : [];
  const materials = () => {
    const files = actualFiles();
    return files.length
      ? `<div class="hy-list">${files.map(file => `<div class="hy-item">${icon('FileText',20)}<span><strong>${esc(file)}</strong><small>사용한 자료</small></span>${icon('Check',18)}</div>`).join('')}</div>`
      : `<p class="hy-muted">이 회차에서 사용한 자료가 등록되면 기록지에 표시됩니다.</p>${selectedLesson === 0 ? link('T03-4','사용 자료 확인','secondary','FolderOpen') : ''}`;
  };

  function overview() {
    const { record, meeting } = state();
    const complete = record.status.filter(Boolean).length;
    const status = record.submitted.length ? badge('success','팀 나눔 준비 완료') : record.saved ? badge('private','개인 초안 저장됨') : badge('private','개인 초안');
    return `<div class="stack">${lessonSelect()}
      <div class="cols">
        ${panel(`
          <div class="hy-split"><h2>수업 기록지</h2>${status}</div>
          <div class="rc-lesson"><div class="rc-symbol">${icon('NotebookPen',26)}</div><div><span class="hy-caption">${lesson().date} · ${lesson().team}</span><h3>${lesson().title}</h3></div></div>
          <div class="hy-split"><span class="hy-caption">관찰 질문</span><strong>${complete}/${questions.length}</strong></div><progress class="hy-progress" value="${complete}" max="${questions.length}"></progress>
          ${link('T05-1','수업 기록하기','','PencilLine')}`)}
        ${access.allowed("T05-2")?panel(`
          <div class="hy-split"><h2>회의</h2>${selectedLesson === 0 ? badge('notice','12월 16일') : badge('private','일정 미등록')}</div>
          <div class="rc-lesson"><div class="rc-symbol blue">${icon('UsersRound',26)}</div><div><span class="hy-caption">${selectedLesson === 0 ? '2026.12.16 (수) · 저녁 8시' : '지난 회차'}</span><h3>${lesson().team} 수업 나눔</h3></div></div>
          <div class="hy-split"><span class="hy-caption">나눔 질문 3개 · 공유 장면 ${record.submitted.length}개</span>${meeting.saved ? badge('success','결정 기록 있음') : badge('notice','안건 확인')}</div>
          ${link('T05-2','회의 준비하기','secondary','UsersRound')}`):''}
      </div>
      ${panel(`<div class="section-title"><h2>수업에서 사용한 자료</h2>${badge('info',`${actualFiles().length}개`)}</div>${materials()}`)}
      ${panel(`<h2>팀 나눔과 돌아보기</h2><div class="hy-list">
        ${rowLink('팀 나눔','개인 기록에서 선택한 공유 내용','T05-1','MessageCircle',record.submitted.length ? badge('success',`${record.submitted.length}개`) : badge('private','미제출'))}
        ${rowLink('설문 및 통계','관찰 문항과 응답 분포','T05-3','ClipboardList')}
        ${rowLink('수업 피드백','활동별 의견과 다음 회의 안건','T05-4','MessageCircle')}
      </div>`)}
    </div>`;
  }

  function recordForm() {
    const record = state().record;
    return `<div class="stack">${lessonSelect()}
      ${panel(`<div class="hy-split"><h2>실제 진행</h2>${badge('private','개인 기록')}</div><p><strong>${lesson().title}</strong> · 주제 설명과 연극, 전체 활동, 개별수업</p><h3>사용한 자료</h3>${materials()}`)}
      ${note('이 기록과 학생별 관찰 원문은 개인 기록에 남습니다. '+(ownerId()?'저장 후 이 브라우저에서 내 계정으로 다시 볼 수 있습니다. ':'이번 창에만 남는 미리보기입니다. ')+'팀에 나눌 내용은 아래에서 따로 작성할 수 있습니다.','private','LockKeyhole')}
      ${panel(`
        ${heading('관찰 질문')}
        <div class="rc-question-list">${questions.map((q,i)=>`
          <section class="hy-stack">
            <div><h3>${i+1}. ${q.name}</h3><p class="hy-muted">${q.prompt}</p></div>
            <fieldset class="rc-choices">
              <legend class="hy-caption">관찰 상태</legend>
              ${['직접 관찰','미관찰'].map(value=>`<label class="hy-choice"><input type="radio" name="rc-observed-${i}" data-rc-scope="record" data-rc-key="status-${i}" value="${value}"${record.status[i]===value?' checked':''}><span>${value}</span></label>`).join('')}
            </fieldset>
            ${area('개인 기록','record',`notes-${i}`,record.notes[i],'실제로 본 장면이나 다음에 확인할 점')}
          </section>`).join('')}</div>
        ${area('다음에 해 볼 일','record','next',record.next,'다음 수업에서 시도할 일이나 살펴볼 점')}
        <div class="hy-split"><span id="rc-save-status" class="hy-caption">${record.dirty ? '변경사항 있음' : record.saved ? '개인 초안 저장됨' : '초안 작성 전'}</span>${btn('개인 초안 저장','r:save','secondary','Check')}</div>
      `)}
      ${panel(`
        <div class="hy-split"><h2>팀에 나눌 장면</h2>${record.submitted.length ? badge('success',`${record.submitted.length}개 준비됨`) : badge('private','선택 공유')}</div>
        <p class="hy-muted">나누고 싶은 항목과 식별 정보가 없는 요약을 작성해 주세요.</p>
        <div class="rc-question-list">${[...questions.map(q=>q.name),'다음에 해 볼 일'].map((title,i)=>`
          <section class="hy-stack">
            <label class="hy-choice"><input type="checkbox" data-rc-scope="record" data-rc-key="selected-${i}"${record.selected[i]?' checked':''}><strong>${title}</strong></label>
            ${record.selected[i] ? area('팀 공유용 요약','record',`sharing-${i}`,record.sharing[i],'교사들이 같이 살펴볼 장면이나 제안') : ''}
          </section>`).join('')}</div>
        <div class="hy-row rc-end">${record.submitted.length ? btn('팀 나눔 철회','r:withdraw','secondary','X') : ''}${btn('팀 제출 미리보기','r:preview','','Eye')}</div>
      `)}
    </div>`;
  }

  function meetingPage() {
    const { meeting, record } = state();
    const title = selectedLesson === 0 ? '2026.12.16 (수) 저녁 8시' : '지난 수업 · 회의 일정 미등록';
    const agenda = meeting.agenda;
    return `<div class="stack">${lessonSelect()}
      ${panel(`<div class="hy-split"><div><p class="hy-caption">${title}</p><h2>${lesson().team} · ${lesson().title}</h2></div>${badge('notice',meeting.saved ? '결정 기록 있음' : '회의 준비')}</div>
       <div class="rc-timer"><div><h3>5분 회의 모드</h3><p class="hy-caption">세 가지 장면을 중심으로 빠르게 나눕니다.</p></div><div class="hy-row"><strong id="rc-timer-value" class="rc-clock">${clockText()}</strong>${btn(timer ? '일시 정지' : remaining === 300 ? '시작' : '다시 시작','r:timer','secondary',timer ? 'Pause' : 'Play')}${btn('초기화','r:timer-reset','quiet','RotateCcw')}</div></div>`)}
      ${panel(`
        ${heading('나눔 질문과 장면',link('T05-1','기록지','quiet','NotebookPen'))}
        <div class="rc-question-list">${questions.map((q,i)=>{
          const shared = record.submitted.filter(item=>item.index===i);
          return `<section class="hy-stack"><div><h3>${i+1}. ${q.name}</h3><p class="hy-muted">${q.prompt}</p></div>${shared.length ? shared.map(item=>`<div class="rc-shared"><span class="hy-caption">팀 공유 내용</span><p>${esc(item.text)}</p></div>`).join('') : '<span class="hy-caption">공유한 장면이 없습니다.</span>'}</section>`;
        }).join('')}</div>
        ${record.submitted.some(item=>item.index===3) ? record.submitted.filter(item=>item.index===3).map(item=>`<div class="rc-shared"><strong>다음에 해 볼 일</strong><p>${esc(item.text)}</p></div>`).join('') : ''}
      `)}
      ${panel(`<div class="hy-split"><h2>의논할 방향</h2>${badge('notice','논의 선택')}</div><p class="hy-muted">다음 수업에 이어 갈 방향을 선택합니다.</p><div class="rc-direction-grid">${directions.map(direction=>`
        <label class="rc-option${meeting.direction===direction?' rc-current':''}"><input type="radio" name="rc-direction" data-rc-scope="meeting" data-rc-key="direction" value="${direction}"${meeting.direction===direction?' checked':''}><strong>${direction}</strong></label>`).join('')}</div>
      `)}
      ${panel(`<div class="hy-split"><h2>열린 안건</h2>${link('T05-4','피드백 보기','quiet','MessageCircle')}</div>
        ${agenda.length || meeting.summaries.length ? `<div class="hy-list">${agenda.map(item=>`<div class="hy-item">${icon('MessageCircle',20)}<span><strong>${esc(item.activity)}</strong><small>${esc(item.suggestion)}</small></span>${badge('notice','미정')}${btn('제외',`r:agenda-remove:${item.id}`,'quiet','X')}</div>`).join('')}${meeting.summaries.map((item,i)=>`<div class="hy-item">${icon('ClipboardList',20)}<span><strong>설문 · ${esc(item.title)}</strong><small>${esc(item.question)}</small></span>${btn('제외',`r:summary-remove:${i}`,'quiet','X')}</div>`).join('')}</div>` : blank('추가한 안건이 없습니다.')}
        ${area('다음에 의논할 질문','meeting','question',meeting.question,'남은 질문이나 확인할 점')}
      `)}
      ${panel(`
        <h2>결정 기록</h2>
        ${field('준비할 일','meeting','task',meeting.task,'다음 수업을 위해 준비할 일')}
        <div class="cols">${field('담당','meeting','owner',meeting.owner,'담당 교사 또는 역할')}${field('기한','meeting','deadline',meeting.deadline,'','date')}</div>
        ${meeting.saved ? note(`저장된 방향 · ${esc(meeting.saved.direction || '계속 의논')}${meeting.saved.task ? `<br>준비할 일 · ${esc(meeting.saved.task)}` : ''}`,'success','CircleCheck') : ''}
        <div class="hy-row rc-end">${btn('회의록 저장','r:meeting-save','secondary','Check')}${btn('다음 수업 초안 열기','r:next-lesson','','ArrowRight')}</div>`)}
    </div>`;
  }

  function surveyPage() {
    const model = state();
    const sample = model.surveySample;
    const count = sample ? 7 : 0;
    return `<div class="stack">${lessonSelect()}
      ${panel(`<div class="hy-split"><div><h2>집계 현황</h2><p class="hy-caption">${sample ? '시연용 가상 집계 · 실제 응답 없음' : '마지막 반영 시점 · 미집계'}</p></div>${badge(sample?'info':'notice',sample?'가상 예시':'미집계')}</div>
        <div class="rc-metric-row"><div><span class="hy-caption">응답 수</span><strong>${sample ? count : '—'}</strong></div><div><span class="hy-caption">관찰 문항</span><strong>${surveyQuestions.length}</strong></div><div><span class="hy-caption">미응답</span><strong>${sample ? 1 : '—'}</strong></div></div>
        ${selectedLesson === 0 ? btn(sample ? '예시 집계 닫기' : '예시 집계 보기','r:survey-sample','secondary','Eye') : ''}
      `)}
      ${panel(`<h2>문항별 보기</h2><div class="rc-question-list">${surveyQuestions.map((q,i)=>`
        <section class="hy-stack">
          <button class="rc-question-toggle" data-act="r:survey-open:${i}" aria-expanded="${model.surveyOpen===i}"><span><strong>${i+1}. ${q.title}</strong><small>${q.question}</small></span>${icon('ChevronDown',20)}</button>
          ${model.surveyOpen===i ? `<div class="rc-survey-body">${sample ? q.options.map((option,j)=>`
            <div class="rc-survey-item"><div class="hy-split"><span>${option}</span><strong>${q.sample[j]}명</strong></div><progress class="hy-progress" value="${q.sample[j]}" max="7"></progress></div>`).join('') + '<p class="hy-caption">미응답 1명 · 총 대상 8명</p>' : '<div class="hy-message">아직 등록된 응답이 없습니다.</div>'}
            ${btn(model.meeting.summaries.some(item=>item.title===q.title) ? '회의 안건에서 빼기' : '회의에 가져가기',`r:survey-sharing:${i}`,'secondary','ClipboardList')}</div>` : ''}
        </section>`).join('')}</div>
        ${note('회의에는 살펴볼 질문을 가져옵니다. 소수 응답의 내용과 개인 답변은 공용으로 공유하지 않습니다.','private','ShieldCheck')}
      `)}
      <div class="hy-row rc-end">${link('T05-2','회의록 열기','','ArrowRight')}</div>
    </div>`;
  }

  function feedbackPage() {
    const model = state();
    const draft = model.feedbackDraft;
    const items = model.feedback.filter(item=>feedbackFilter==='전체'||item.status===feedbackFilter);
    return `<div class="stack">${lessonSelect()}
      ${panel(`<h2>수업 개선 제안</h2>
        ${select('활동','feedbackDraft','activity',['그림 고르기','연극 복습','전체 활동','개별수업','기타'],draft.activity)}
        ${area('제안할 의견','feedbackDraft','suggestion',draft.suggestion,'도움이 된 점이나 바꾸고 싶은 점')}
        <div class="hy-row rc-end">${btn('의견 추가','r:feedback-add','','Plus')}</div>`)}
      ${panel(`<div class="hy-split"><h2>활동별 의견</h2>${badge('info',`${items.length}개`)}</div>
        <div class="hy-row rc-filter" role="group" aria-label="처리 상태">${['전체','제안','의논 중','반영'].map(filter=>`<button class="rc-filter-btn" data-act="r:feedback-filter:${filter}" aria-pressed="${feedbackFilter===filter}">${filter}</button>`).join('')}</div>
        ${items.length ? `<div class="rc-question-list">${items.map(item=>{
          const inAgenda = model.meeting.agenda.some(agenda=>agenda.id===item.id);
          return `<section class="hy-stack"><div class="hy-split"><div><h3>${esc(item.activity)}</h3>${item.example ? label('시안 예시') : ''}</div>${badge(item.status==='반영'?'success':item.status==='의논 중'?'notice':'info',item.status)}</div>
            <p>${esc(item.suggestion)}</p>
            <div class="hy-split"><label class="hy-field rc-status-control"><span>처리 상태</span><select class="hy-input" data-rc-scope="feedback" data-rc-key="${item.id}">${['제안','의논 중','반영'].map(value=>`<option${item.status===value?' selected':''}>${value}</option>`).join('')}</select></label>
            ${btn(inAgenda?'회의 안건에서 빼기':'회의 안건으로 담기',`r:agenda-add:${item.id}`,'secondary','MessageCircle')}</div>
          </section>`;
        }).join('')}</div>` : blank('해당 의견이 없습니다. 지난 수업에서 바꾸고 싶은 점을 적어 보세요.')}
        <div class="hy-row rc-end">${link('T05-2','회의록 열기','','ArrowRight')}</div>`)}
    </div>`;
  }

  function preview() {
    const { record } = state();
    const selected = record.selected.flatMap((checked,i) => checked ? [{index:i,text:record.sharing[i].trim()}] : []);
    if (!selected.length || selected.some(item=>!item.text)) {
      toast('나눌 항목을 선택하고 팀 공유용 요약을 작성해 주세요.');
      return;
    }
    dialog('팀 제출 미리보기', `<div class="hy-stack">${note('학생 이름 등 식별할 수 있는 정보가 없는지 확인해 주세요.','private','ShieldCheck')}
      ${selected.map(item=>`<div class="rc-shared"><strong>${item.index===3?'다음에 해 볼 일':questions[item.index].name}</strong><p>${esc(item.text)}</p></div>`).join('')}
      <label class="hy-choice"><input id="rc-share-confirm" type="checkbox"><span>식별 정보가 없는 요약임을 확인했습니다.</span></label>
      <span class="hy-caption">이 시안에서는 화면 내 회의 자료로 준비됩니다.</span></div>`,btn('확인하고 회의 자료로 담기','r:submit','','Check'));
  }

  function saveMeeting(openNext) {
    const meeting = state().meeting;
    if (!meeting.direction) { toast('의논할 방향을 선택해 주세요.'); return; }
    if (meeting.task.trim() && (!meeting.owner.trim() || !meeting.deadline)) { toast('준비할 일의 담당과 기한을 입력해 주세요.'); return; }
    const decision = {
      direction: meeting.direction === '계속 의논' ? '' : meeting.direction,
      task: meeting.task.trim(),
      owner: meeting.owner.trim(),
      deadline: meeting.deadline
    };
    const prior=meeting.saved;
    meeting.saved = {...decision, question:meeting.question.trim()};
    if(!persistRecordPart('meeting')){meeting.saved=prior;return;}
    if (openNext) {
      if(!setDecision(decision))return;
      go('T03-6');
      toast('회의 내용을 다음 수업 초안에 연결했습니다.');
      return;
    }
    toast('회의록을 저장했습니다.');
    render();
  }

  function clockText() {
    return `${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  function toggleTimer() {
    if (timer) { stopTimer(); render(); return; }
    if (!remaining) remaining = 300;
    timer = setInterval(()=>{
      remaining = Math.max(0,remaining-1);
      const clock = $('#rc-timer-value');
      if (clock) clock.textContent = clockText();
      if (!remaining) {
        stopTimer();
        if (clock) render();
        toast('5분 회의 시간이 끝났습니다.');
      }
    },1000);
    render();
  }

  function updateField(event) {
    const el = event.target.closest('[data-rc-scope]');
    if (!el) return;
    const { rcScope: scope, rcKey: key } = el.dataset;
    const current = state();
    const value = el.type==='checkbox' ? el.checked : el.value;
    if (scope === 'record') {
      const [name,index] = key.split('-');
      if (index !== undefined) current.record[name][Number(index)] = value;
      else current.record[key] = value;
      if (['notes','status','next'].includes(name)) {
        current.record.dirty = true;
        const indicator = $('#rc-save-status');
        if (indicator) indicator.textContent = '변경사항 있음';
      }
      if (name === 'selected') render();
    } else if (scope === 'meeting') {
      current.meeting[key] = value;
      if (key === 'direction') render();
    } else if (scope === 'feedbackDraft') {
      current.feedbackDraft[key] = value;
    } else if (scope === 'feedback') {
      current.feedback.find(item=>item.id===Number(key)).status = value;
      render();
    } else if (scope === 'view' && key === 'lesson') {
      selectedLesson = Number(value);
      feedbackFilter = '전체';
      render();
    }
  }
  document.addEventListener('input',event=>{
    if (event.target.matches('textarea[data-rc-scope],input.hy-input[data-rc-scope]')) updateField(event);
  });
  document.addEventListener('change',event=>{
    if (!event.target.matches('textarea,input.hy-input')) updateField(event);
  });

  function act(action) {
    const [,operation,arg] = action.split(':');
    const current = state();
    switch (operation) {
      case 'save': {
        const prior=current.record.saved;
        current.record.saved = true;
        current.record.dirty = false;
        if(!persistRecordPart('record')){current.record.saved=prior;current.record.dirty=true;render();break;}
        toast('개인 초안을 저장했습니다.');
        render();
        break;
      }
      case 'preview':
        preview();
        break;
      case 'submit':
        if (!$('#rc-share-confirm')?.checked) { toast('공유 내용을 확인해 주세요.'); break; }
        current.record.submitted = current.record.selected.flatMap((checked,i)=>checked?[{index:i,text:current.record.sharing[i].trim()}]:[]);
        closeDialog();
        toast('팀 나눔 자료를 준비했습니다.');
        render();
        break;
      case 'withdraw':
        current.record.submitted = [];
        toast('팀 나눔 자료를 철회했습니다.');
        render();
        break;
      case 'timer':
        toggleTimer();
        break;
      case 'timer-reset':
        stopTimer();
        remaining = 300;
        render();
        break;
      case 'meeting-save':
        saveMeeting(false);
        break;
      case 'next-lesson':
        saveMeeting(true);
        break;
      case 'survey-sample':
        current.surveySample = !current.surveySample;
        render();
        break;
      case 'survey-open':
        current.surveyOpen = current.surveyOpen===Number(arg) ? -1 : Number(arg);
        render();
        break;
      case 'survey-sharing': {
        const question = surveyQuestions[Number(arg)];
        const index = current.meeting.summaries.findIndex(item=>item.title===question.title);
        if (index >= 0) current.meeting.summaries.splice(index,1);
        else current.meeting.summaries.push({title:question.title,question:question.question});
        toast(index>=0?'회의 안건에서 제외했습니다.':'회의에서 살펴볼 질문을 담았습니다.');
        render();
        break;
      }
      case 'summary-remove':
        current.meeting.summaries.splice(Number(arg),1);
        toast('회의 안건에서 제외했습니다.');
        render();
        break;
      case 'feedback-filter':
        feedbackFilter = arg;
        render();
        break;
      case 'feedback-add':
        if (!current.feedbackDraft.suggestion.trim()) { toast('수업 개선 의견을 입력해 주세요.'); break; }
        current.feedback.unshift({...current.feedbackDraft,suggestion:current.feedbackDraft.suggestion.trim(),status:'제안',id:feedbackId++});
        current.feedbackDraft.suggestion = '';
        feedbackFilter = '전체';
        toast('의견을 추가했습니다.');
        render();
        break;
      case 'agenda-add': {
        const id = Number(arg);
        const index = current.meeting.agenda.findIndex(item=>item.id===id);
        if (index>=0) current.meeting.agenda.splice(index,1);
        else {
          const item = current.feedback.find(feedback=>feedback.id===id);
          item.status = '의논 중';
          current.meeting.agenda.push({...item});
        }
        toast(index>=0?'회의 안건에서 제외했습니다.':'미정 안건으로 추가했습니다.');
        render();
        break;
      }
      case 'agenda-remove':
        current.meeting.agenda = current.meeting.agenda.filter(item=>item.id!==Number(arg));
        toast('회의 안건에서 제외했습니다.');
        render();
        break;
    }
  }

  function view(id) {
    const pages = {'T05':overview,'T05-1':recordForm,'T05-2':meetingPage,'T05-3':surveyPage,'T05-4':feedbackPage};
    return `<div class="rc-view">${(pages[id]||overview)()}</div>`;
  }

  return {view,act,stopTimer,accountChanged,currentLesson(){selectedLesson=0;feedbackFilter='전체'}};
})();
