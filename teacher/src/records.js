const recordsUI = (() => {
  const lessons = [
    { date: '2026.12.12', title: currentLessonName, team: teamName },
    { date: '2026.11.14', title: previousLessonName, team: teamName }
  ];
  const questions = [
    isTeamTwo?{name:'말씀과 그림 활동',prompt:'말씀을 함께 읽거나 성막의 위치를 찾을 때 어떤 표현을 보았나요?'}:{ name: '주제 설명과 연극', prompt: '주제 설명과 연극에서 어떤 장면을 보았나요?' },
    { name: '전체 활동', prompt: '전체 활동에서 어떤 참여와 표현을 보았나요?' },
    { name: '개별수업', prompt: '개별수업에서 어떤 반응과 도움이 있었나요?' }
  ];
  const book=createRecordBook(lessons);
  const surveyQuestions=book.questions;
  let notesOpen=false, sharingOpen=false, focusSharing=false;
  const directions = isTeamTwo?['이번 말씀 복습','다음 주제 진행','계속 의논']:['2과 복습', '3과 진행', '계속 의논'];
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
      { activity: isTeamTwo?'성막 스티커':'연극 복습', suggestion: '기다리는 시간 늘리기', status: '제안', id: 2, example: true }
    ] : [],
    feedbackDraft: { activity: '그림 고르기', suggestion: '' },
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
    book.reset(recordOwner);
    notesOpen=sharingOpen=focusSharing=false;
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
        if(Array.isArray(entry.feedback)&&entry.feedback.every(row=>row&&Number.isSafeInteger(row.id)&&['activity','suggestion','status'].every(k=>typeof row[k]==='string'))){
          restored[i].feedback=entry.feedback;
        }
        if(entry.meeting){
          const m=entry.meeting;
          if(!['direction','task','owner','deadline','question'].every(k=>typeof m[k]==='string')||!m.saved||!['direction','task','owner','deadline','question'].every(k=>typeof m.saved[k]==='string')||!Array.isArray(m.agenda)||!m.agenda.every(item=>item&&Number.isInteger(item.id)&&typeof item.activity==='string'&&typeof item.suggestion==='string')||!Array.isArray(m.summaries)||!m.summaries.every(item=>item&&typeof item.title==='string'&&typeof item.question==='string'))throw Error('meeting data');
          restored[i].meeting={...restored[i].meeting,...m};
        }
      });
      currentRecords=restored;persistedRecords=stored;
      feedbackId=Math.max(2,...restored.flatMap(item=>[...item.meeting.agenda,...item.feedback].map(entry=>entry.id)))+1;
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
  const lessonSelect = () => `<div class="rc-context"><label class="hy-field"><span>수업 회차</span><select class="hy-input rc-select" id="rc-lesson" data-rc-scope="view" data-rc-key="lesson">${lessons.map((item,i) => `<option value="${i}"${i === selectedLesson ? ' selected' : ''}>${item.date} · ${item.title} (${item.team})</option>`).join('')}</select></label>${badge('info',teamName)}</div>`;

  const actualFiles = () => lessonArchive.usedFor(selectedLesson).map(([id,v])=>files[id].name+' · '+v);
  const materials = () => {
    const files = actualFiles();
    return files.length
      ? `<div class="hy-list">${files.map(file => `<div class="hy-item">${icon('FileText',20)}<span><strong>${esc(file)}</strong><small>사용한 자료</small></span>${icon('Check',18)}</div>`).join('')}</div>`
      : `<p class="hy-muted">이 회차에서 사용한 자료가 등록되면 기록지에 표시됩니다.</p>${selectedLesson === 0 ? link('T03-4','사용 자료 확인','secondary','FolderOpen') : ''}`;
  };

  function overview() {
    const { record, meeting } = state();
    return `<div class="stack">${lessonSelect()}
      <div class="cols rb-columns">
        ${book.overview(selectedLesson)}
        ${access.allowed("T05-2")?panel(`
          <div class="hy-split"><h2>회의</h2>${selectedLesson === 0 ? badge('notice','12월 16일') : badge('private','일정 미등록')}</div>
          <div class="rc-lesson"><div class="rc-symbol blue">${icon('UsersRound',26)}</div><div><span class="hy-caption">${selectedLesson === 0 ? '2026.12.16 (수) · 저녁 8시' : '지난 회차'}</span><h3>${lesson().team} 수업 나눔</h3></div></div>
          <div class="hy-split"><span class="hy-caption">공유 장면 ${record.submitted.length}개 · 안건 ${meeting.agenda.length+meeting.summaries.length}개</span>${meeting.saved ? badge('success','결정 기록 있음') : badge('notice','안건 확인')}</div>
          ${link('T05-2','회의 준비하기','secondary','UsersRound')}`):''}
      </div>
      ${panel(`<div class="section-title"><h2>수업에서 사용한 자료</h2>${badge('info',`${actualFiles().length}개`)}</div>${materials()}`)}
      ${panel(`<h2>팀 나눔과 돌아보기</h2><div class="hy-list">
        ${access.allowed('T05-2')?`<button class="hy-item rc-link" data-act="r:team">${icon('MessageCircle',22)}<span><strong>팀 나눔</strong><small>식별 정보가 없는 요약을 따로 준비합니다.</small></span>${icon('ChevronRight',18)}</button>`:''}
        ${rowLink('설문 및 통계','제출 현황, 문항별 응답과 특별 설문','T05-3','ClipboardList')}
        ${rowLink('수업 피드백','활동별 의견과 다음 회의 안건','T05-4','MessageCircle')}
      </div>`)}
    </div>`;
  }

  function recordForm() {
    const record = state().record;
    if(focusSharing){
      focusSharing=false;
      requestAnimationFrame(()=>$('.rb-sharing summary')?.focus());
    }
    return `<div class="stack">
      ${book.form(selectedLesson,lessonSelect())}
      <details class="rb-detail rb-notes" ${notesOpen?'open':''}><summary>수업 자료와 개인 메모 (선택)</summary><div class="stack">
      ${panel(`<div class="hy-split"><h2>실제 진행</h2>${badge('private','개인 기록')}</div><p><strong>${lesson().title}</strong> · ${questions[0].name}, 전체 활동, 개별수업</p><h3>사용한 자료</h3>${materials()}`)}
      ${note('이 기록과 학생별 관찰 원문은 개인 기록에 남습니다. '+(ownerId()?'저장 후 이 브라우저에서 내 계정으로 다시 볼 수 있습니다. ':'이번 창에만 남는 미리보기입니다. ')+'팀에 나눌 내용은 아래에서 따로 작성할 수 있습니다.','private','LockKeyhole')}
      ${panel(`
        ${heading('수업 전체 메모')}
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
      </div></details>
      ${access.allowed('T05-2')?`<details class="rb-detail rb-sharing" ${sharingOpen?'open':''}><summary>팀에 나눌 장면 (선택) · ${record.submitted.length}개 준비</summary>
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
      </details>`:''}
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
    return `<div class="stack">${lessonSelect()}${book.stats(selectedLesson,model.meeting,model.surveyOpen)}</div>`;
  }

  function feedbackPage() {
    const model = state();
    const draft = model.feedbackDraft;
    const items = model.feedback.filter(item=>feedbackFilter==='전체'||item.status===feedbackFilter);
    return `<div class="stack">${lessonSelect()}
      ${panel(`<h2>수업 개선 제안</h2>
        ${select('활동','feedbackDraft','activity',['그림 고르기',isTeamTwo?'성막 스티커':'연극 복습','전체 활동','개별수업','기타'],draft.activity)}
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
    if(event.target.matches('[data-rb],#rb-student,#rb-special,[name="rb-source"]') && route.startsWith('T05')){
      state();
      book.change(event.target,selectedLesson);
      return;
    }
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
      const item=current.feedback.find(entry=>entry.id===Number(key));
      const prior=item.status;
      item.status=value;
      if(!persistRecordPart('feedback'))item.status=prior;
      render();
    } else if (scope === 'view' && key === 'lesson') {
      selectedLesson = Number(value);
      feedbackFilter = '전체';
      render();
    }
  }
  document.addEventListener('toggle',event=>{
    if(!event.target.isConnected)return;
    if(event.target.matches('.rb-builder[open]')){
      const box=event.target.getBoundingClientRect();
      const bottomBar=$('#mobile')?.offsetHeight||0;
      if(box.bottom>window.innerHeight-bottomBar-16)event.target.scrollIntoView({block:'center'});
    }
    if(event.target.matches('.rb-notes'))notesOpen=event.target.open;
    if(event.target.matches('.rb-sharing'))sharingOpen=event.target.open;
  },true);
  document.addEventListener('input',event=>{
    if (event.target.matches('textarea[data-rc-scope],input.hy-input[data-rc-scope],textarea[data-rb]')) updateField(event);
  });
  document.addEventListener('change',event=>{
    if (!event.target.matches('textarea,input.hy-input')) updateField(event);
  });

  function act(action) {
    const [,operation,arg] = action.split(':');
    const current = state();
    if(action.startsWith('rb:'))return book.act(operation,arg,selectedLesson);
    switch (operation) {
      case 'team':
        sharingOpen=focusSharing=true;
        go('T05-1');
        break;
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
      case 'submit': {
        if (!$('#rc-share-confirm')?.checked) { toast('공유 내용을 확인해 주세요.'); break; }
        const prior=current.record.submitted;
        current.record.submitted = current.record.selected.flatMap((checked,i)=>checked?[{index:i,text:current.record.sharing[i].trim()}]:[]);
        if(!persistRecordPart('record')){current.record.submitted=prior;break;}
        closeDialog();
        toast('팀 나눔 자료를 준비했습니다.');
        render();
        break;
      }
      case 'withdraw': {
        const prior=current.record.submitted;
        current.record.submitted = [];
        if(!persistRecordPart('record')){current.record.submitted=prior;break;}
        toast('팀 나눔 자료를 철회했습니다.');
        render();
        break;
      }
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
        book.toggleSample();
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
        if(!persistRecordPart('feedback')){current.feedback.shift();break;}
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
          const old=item.status;
          item.status = '의논 중';
          if(!persistRecordPart('feedback')){item.status=old;break;}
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
    const returnLink=access.allowed('T06-2')?txt('bundle:'+selectedLesson,'수업 모아보기',true):'';
    return `<div class="rc-view">${returnLink?`<div class="la-return">${returnLink}</div>`:''}${(pages[id]||overview)()}</div>`;
  }

  // Never put student-level responses or private notes in the class archive.
  function archiveInfo(index){
    if(!access.allowed('T05')||!lessons[index])return {};
    state();
    const {meeting,feedback}=currentRecords[index];
    return {
      decision:access.allowed('T05-2')?meeting.saved:null,
      suggestions:access.allowed('T05-4')?feedback:[],
      progress:access.allowed('T04-4')&&access.allowed('T05-1')?book.progress(index):''
    };
  }
  function currentLesson(index=0){
    if(!lessons[index])return;
    selectedLesson=index;feedbackFilter='전체';notesOpen=sharingOpen=focusSharing=false;
  }
  return {view,act,stopTimer,accountChanged,history(s){state();return book.history(s)},currentLesson,archiveInfo};
})();
