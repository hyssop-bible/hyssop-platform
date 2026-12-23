'use strict'
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const icon=(n,d=18)=>`<svg class="hy-icon" width="${d}" height="${d}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`
const get=k=>getComputedStyle(document.documentElement).getPropertyValue('--hy-'+k).trim()
const button=(action,label,cls='',pre='',post='')=>`<button type="button" class="hy-btn ${cls}" data-do="${action}">${pre?icon(pre):''}${label}${post?icon(post):''}</button>`
const ib=(action,n,label)=>`<button type="button" class="hy-iconbtn" data-do="${action}" ${action==='star'?'aria-pressed="false"':''} title="${label}" aria-label="${label}">${icon(n,19)}</button>`
const stateIco={success:'CircleCheck',notice:'Clock',error:'CircleAlert',info:'Info',private:'LockKeyhole'}
const badge=(k,t)=>`<span class="hy-badge ${k}">${icon(stateIco[k],14)}${t}</span>`
const msg=(k,t)=>`<div class="hy-message ${k}">${icon(stateIco[k],18)}<span>${t}</span></div>`
const top=(title,desc,right='')=>`<section class="opening hy-split"><div><h1>${title}</h1><p>${desc}</p></div>${right}</section>`
const group=(name,desc,body)=>`<section class="spec"><div><h2>${name}</h2><p>${desc}</p></div><div class="specbody">${body}</div></section>`
const swatches=(list,label)=>`<section class="palette"><h2>${label}</h2><div class="swatches">${list.map(([key,name])=>`<button class="swatch" data-do="copy:${key}" title="${name} ${get(key)} 복사" aria-label="${name} ${get(key)} 색상값 복사"><span class="paint" style="background-color:var(--hy-${key})">${icon('Copy',15)}</span><b>${name}</b><code>${get(key)}</code></button>`).join('')}</div></section>`
const scales=[
 ['title','페이지 제목','목자와 양',32,44,700],
 ['section','영역 제목','이번 수업을 준비해요',24,34,700],
 ['heading','소제목','선생님이 준비할 일',18,27,650],
 ['body','본문','목자가 양을 돌보는 모습을 함께 살펴봅니다.',16,26,400],
 ['control','버튼과 항목','수업 준비하기',15,22,600],
 ['caption','보조 문구','12월 12일 토요일 · 1팀 성경수업',13,20,400]
]
function styles(){
 return top('로고와 색상','흰 바탕에 짙은 글자를 쓰고, 로고의 다섯 색은 작은 표시에 담습니다.',`<a class="hy-btn" href="#preview">화면 예시 보기 ${icon('ArrowRight',17)}</a>`)+
 `<section class="colors"><div class="original"><img src="${LOGO}" alt="우슬초 투명 로고"></div>
 <div class="colorstack">${swatches([['leaf','연두'],['coral','주황'],['butter','노랑'],['sky','파랑'],['lilac','보라']],'로고 색상')}
 ${swatches([['primary','주요 동작'],['ink','본문'],['muted','보조 글자'],['line','구분선'],['page','배경']],'화면 색상')}</div></section>
 <div class="swatchtip">${icon('Copy',14)} 색상 견본을 누르면 HEX 값이 복사됩니다.</div>`+
 group('글자','한글은 기기에 설치된 고딕체로 표시합니다. 본문은 16px, 줄 높이는 26px입니다.',`<div class="typegrid">${scales.map(([k,n,s,px,lh,w])=>`<div class="specimen"><span>${n}</span><div class="sampleType" style="font:var(--hy-${k})">${s}</div><code data-scale="${k}">${px} / ${lh} · ${w}</code></div>`).join('')}</div><small class="hint">오른쪽 숫자는 글자 크기와 줄 높이(px), 굵기입니다. 좁은 화면에서는 큰 제목만 한 단계 줄입니다.</small>`)+
 group('간격과 모서리','4px을 기본 단위로 삼습니다. 같은 내용은 가깝게, 다른 주제는 한눈에 구분되도록 여백을 둡니다.',`<div class="metric"><div><h3>간격</h3>${[[2,'아이콘과 글자'],[3,'선택 항목 사이'],[4,'관련된 항목 묶음'],[6,'카드 안쪽 여백'],[8,'서로 다른 영역'],[12,'큰 단락 사이']].map(([n,t])=>`<div class="barline"><code>${n*4}px</code><i style="width:var(--hy-s${n})"></i><span>${t}</span></div>`).join('')}</div>
 <div><h3>모서리</h3><div class="radii">${[['-sm','상태 표시'],['','버튼과 입력'],['-lg','카드와 대화창']].map(([k,n])=>`<div><span style="border-radius:var(--hy-radius${k})">${get('radius'+k)}</span><small>${n}</small></div>`).join('')}</div><p class="hint">흰 화면에서는 가는 선으로 영역을 구분합니다. 그림자는 화면 위에 열린 대화창에만 씁니다.</p></div></div>`)+
 group('아이콘','한 가지 굵기의 선 아이콘을 사용합니다. 뜻이 모호한 동작은 글자를 붙여 설명합니다.',`<div class="iconspec">${['House','CalendarDays','BookOpen','UsersRound','NotebookPen','FolderOpen','MessageCircle','ClipboardList'].map((n,i)=>`<div>${icon(n,22)}<small>${MENUS.T[i]}</small></div>`).join('')}</div><small class="hint">기본 크기 18–22px · 누르는 영역 최소 44px · 학생 화면 56px 이상</small>`)+
 group('화면 배치','작은 화면에서도 필요한 순서대로 읽을 수 있도록 영역을 재배치합니다.',`<div class="layouts">${[['wide','데스크톱','1,025px 이상 · 본문 너비 최대 1,120px'],['mid','태블릿','681–1,024px · 내용에 따라 한 열 또는 두 열'],['slim','휴대폰','680px 이하 · 한 열과 좌우 여백 20px 이상']].map(([c,n,t])=>`<div><div class="layout ${c}"><i></i><i></i><i></i><i></i></div><b>${n}</b><small>${t}</small></div>`).join('')}</div>`)+
 `<div class="next"><a href="#components" class="hy-btn secondary">구성 요소 살펴보기 ${icon('ArrowRight')}</a></div>`
}
let chosen='all',filter='',role='T',mode='desktop',tick,focusFrom
const files=[['BookOpen','목자와 양 수업 교안','교안','success','사용 가능'],['FileText','연극 대본','대본','notice','검토 중'],['Image','그림 고르기 활동지','활동지','success','사용 가능']]
function fileList(){
 const items=files.filter((f,i)=>(chosen==='all'||chosen===f[3])&&f[1].replaceAll(' ','').includes(filter.trim().replaceAll(' ','')))
 return items.length ? `<div class="hy-list">${items.map(f=>`<button class="hy-item" data-do="file:${files.indexOf(f)}">${icon(f[0],20)}<span><strong>${f[1]}</strong><small>1팀 · ${f[2]}</small></span>${badge(f[3],f[4])}${icon('ChevronRight',17)}</button>`).join('')}</div>`:`<div class="hy-empty">${icon('Inbox',28)}<strong>일치하는 자료가 없어요.</strong><small>검색어나 상태를 바꿔 보세요.</small>${button('clear','전체 자료 보기','secondary')}</div>`
}
function task(text,i,checked=false,kind='demo'){return `<label class="hy-choice task"><input type="checkbox" data-check="${kind}" value="${i}" ${checked?'checked':''}><span>${text}</span></label>`}
function inputs(){
 return `<div class="hy-stack"><div class="pair"><div class="hy-field"><label for="lesson">수업 이름</label><input id="lesson" class="hy-input" value="목자와 양" maxlength="48" aria-describedby="lessonHelp"><small id="lessonHelp" class="hy-error" role="alert" hidden>수업 이름을 입력해 주세요.</small></div><div class="hy-field"><label for="team">수업 편성</label><select id="team" class="hy-input"><option>1팀 성경수업</option><option>2팀 성경수업</option><option>공동 활동수업</option></select></div></div>
 <div class="hy-field"><label for="note">다음에 해 볼 일</label><textarea id="note" rows="2" maxlength="100" class="hy-input" aria-describedby="noteHelp" placeholder="다음 수업에 필요한 한 가지를 남겨 주세요."></textarea><div class="hy-split"><small id="noteHelp" aria-live="polite">학생 이름은 적지 않습니다.</small><small id="size">0 / 100</small></div></div>
 <div class="hy-row">${button('draft','초안 확인','','Eye')}${button('erase','입력 지우기','quiet')}</div></div>`
}
function components(){
 chosen='all';filter=''
 return top('구성 요소','수업 준비에 쓰는 버튼과 기록지, 자료 목록을 직접 조작해 보세요.',`<a class="hy-btn secondary" href="#preview">화면 예시 보기 ${icon('ArrowRight')}</a>`)+
 group('버튼','한 영역에서 가장 중요한 동작 하나에 짙은 초록을 씁니다. 다른 동작은 윤곽선이나 글자로 표시합니다.',`<div class="demo"><div class="hy-row">${button('confirm','수업 준비하기','','','ArrowRight')}${button('sample','자료 열기','secondary','FolderOpen')}${button('explain','사용 방법','quiet','CircleHelp')}${ib('star','Star','즐겨찾기 추가')}</div>
 <div class="hy-row"><button class="hy-btn" disabled>선택 후 이동</button><button class="hy-btn" disabled aria-busy="true">${icon('RefreshCw',16)}처리 중</button>${button('delete','초안 삭제','danger','Trash2')}</div>
 <small>기본 높이 44px · 학생용 56px 이상 · 마우스를 올리거나 Tab 키로 초점을 옮겨 보세요.</small></div>`)+
 group('입력과 확인','항목 이름은 입력한 뒤에도 남겨 둡니다. 보완할 내용은 해당 입력란 가까이에 표시합니다.',inputs())+
 group('선택과 설정','여러 항목은 체크 상자, 한 가지 답은 라디오 버튼, 즉시 바뀌는 설정은 스위치를 사용합니다.',`<div class="selection"><div><h3>준비할 일</h3>${task('연극 대본 확인',0,true)}${task('활동지 인쇄',1)}</div>
 <fieldset><legend>관찰한 표현</legend>${['스스로','힌트 후','확인 어려움'].map((t,i)=>`<label class="hy-choice"><input type="radio" name="r" ${i===0?'checked':''}>${t}</label>`).join('')}</fieldset></div>
 <div class="hy-split setting"><span>수업 시작 전 알림</span><button class="hy-switch" role="switch" data-do="switch" aria-checked="false" aria-label="수업 시작 전 알림">꺼짐</button></div>`)+
 group('자료 목록','검색어와 탭을 함께 적용할 수 있습니다. 자료를 고르면 자료 설명과 상태가 대화창에 열립니다.',`<div class="hy-stack"><label class="hy-search">${icon('Search',19)}<input class="hy-input" id="search" aria-label="자료 이름 검색" type="search" placeholder="교안, 대본, 활동지 검색"></label>
 <div class="hy-tabs" role="group" aria-label="자료 상태">${[['all','전체'],['success','사용 가능'],['notice','검토 중']].map(([k,n])=>`<button data-do="filter:${k}" aria-pressed="${k==='all'}">${n}</button>`).join('')}</div><div aria-live="polite" id="files">${fileList()}</div></div>`)+
 group('상태와 안내','표시는 짧은 글과 아이콘을 함께 씁니다. 중요한 안내에는 다음에 할 일을 적습니다.',`<div class="hy-stack"><div class="hy-row">${[['success','준비 완료'],['notice','검토 중'],['info','공지'],['private','나만 보기'],['error','확인 필요']].map(([k,t])=>badge(k,t)).join('')}</div>${msg('private','개인 초안은 작성한 선생님만 볼 수 있어요.')}${msg('notice','공유 범위가 확인되지 않았어요. 사진을 보내기 전에 동의 상태를 확인해 주세요.')}${msg('error','파일을 열 수 없어요. 자료 담당자에게 열람 권한을 확인해 주세요.')}</div>`)+
 `<div class="next"><a href="#preview" class="hy-btn">화면 예시 보기 ${icon('ArrowRight')}</a></div>`
}
