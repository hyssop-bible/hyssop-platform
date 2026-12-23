const noticeAllowed=n=>n.file==null||access.file(n.file)
const taskAllowed=t=>t.file==null?access.allowed('T07'):access.file(t.file)
function homeHero(){
 return `<section class="hero${isTeamTwo?' team-two-hero':''}">
 <div class="hero-art">${isTeamTwo?teamTwoArt:MEADOW}</div>
 <div class="hero-content">
 <div class="hero-time"><b>D-4</b>12월 12일 (토) 오후 2시 <i></i> ${teamName} 성경수업</div>
 <h1>${route==='T01'&&access.allowed('T03')?'<a href="#T01-2" title="이번 수업 자세히 보기">'+currentLessonName+'</a>':currentLessonName}</h1><p>${lessonRef} <span>·</span> ${lessonTheme}</p>
 <a class="hy-btn" href="#T03">수업 준비하기 ${icon('ArrowRight',17)}</a>
 </div></section>`
}
function taskList(){
 const total=tasks.filter(taskAllowed).length
 if(!total)return empty('지금 확인할 준비 사항이 없습니다.')
 const n=tasks.filter(t=>taskAllowed(t)&&t.done).length
 return `<div class="checklist"><div class="hy-split"><h2>준비할 일 <em>${n} / ${total}</em></h2>${more('T01-3','상세 보기')}</div>
 <progress class="hy-progress" value="${n}" max="${total}" aria-label="수업 준비 진행률"></progress>
 ${tasks.map((t,i)=>!taskAllowed(t)?'':`<div class="taskline">
 <label title="${t.done?'완료 취소':'완료 표시'}"><input type="checkbox" data-task="${i}" aria-label="${t.title}" ${t.done?'checked':''}>${icon('Check',15)}</label>
 <button data-act="task:${i}"><span>${t.title}</span><small>${t.done?'완료':t.due.slice(5).replace('-','/')+'까지'}</small></button>
 </div>`).join('')}${n===total?hint('모든 준비를 마쳤어요.','CircleCheck'):''}</div>`
}
const taskPanel=()=>`<section class="hy-panel taskpanel">${taskList()}</section>`
function noticeList(n=notices.length){
 return `<div class="hy-list">${notices.filter(noticeAllowed).slice(0,n).map(t=>`<button data-act="notice:${notices.indexOf(t)}" class="notice-row"><span class="tag ${t.tag==='전체'?'blue':''}">${t.tag}</span><span>${t.title}${t.read?'':'<i class="unread"></i>'}</span><small>${t.date}</small></button>`).join('')}</div>`
}
function recentList(n=recent.length){
 return `<div class="hy-list">${recent.filter(access.file).slice(0,n).map(i=>fileRow(i,true)).join('')}</div>`
}
function home(id){
 const dateLinks=events().filter(e=>e.day>=today&&e.kind!=='마감'&&e.mine).slice(0,3)
 const upcoming=`<div class="hy-list">${dateLinks.map(e=>`<button class="upcoming" data-act="day:${e.day}"><span class="datebox ${e.tone}"><b>${+e.day.slice(-2)}</b>${week[dayOf(e.day)]}요일</span><span><strong>${esc(e.name)}</strong><small>${esc([e.time,e.place].filter(Boolean).join('　·　'))}</small></span>${icon('ChevronRight',17)}</button>`).join('')}</div>`
 switch(id){
 case 'T01-1':return panel('전체 및 '+teamName+' 공지',noticeList(),txt('readAll','모두 읽음 표시'))
 case 'T01-2':return `<div class="stack">${homeHero()}${panel('이번 수업의 목표','<p>'+lessonGoal+'</p>',more('T03-2','전체수업'))}${taskPanel()}</div>`
 case 'T01-3':return `<div class="stack">${taskPanel()}${hint('할 일 이름을 누르면 담당과 기한, 관련 자료를 볼 수 있습니다.')}<div>${link('T03','수업 관리로 이동','secondary','BookOpen')}</div></div>`
 case 'T01-4':return panel('최근 열어 본 순서',recentList(),more('T06','자료 보관함'))
 default:{
 const pending=classData.id('T')&&access.allowed('T07-2')?classData.threads().filter(q=>!q.reply).length:0
 return `<div class="stack home">${homeHero()}${board.home('T08')}${pending?more('T07-2','답변을 기다리는 부모님 문의 '+pending+'건'):''}<div class="cols">${taskPanel()}${access.allowed('T02')?panel('다가오는 일정',upcoming,more('T02','달력 보기'),'home-card'):''}</div>
 <div class="cols home-lower">${panel('공지사항',noticeList(3),more('T01-1'),'home-card')}${access.allowed('T06')?panel('최근 자료',recentList(3),more('T01-4'),'home-card'):''}</div></div>`
 }
 }
}
function homeAction(a,x){
 if(a==='task'){
  const t=tasks[+x]
  dialog(t.title,`<p>${fmt(t.due,true)}까지 · ${t.role} 담당</p>${t.file==null?link('T07-1','가정 안내문 열기','secondary','MessageCircle'):fileRow(t.file)}`,btn(t.done?'완료 취소':'준비 완료 표시','toggle:'+x))
 }else if(a==='toggle'){tasks[x].done=!tasks[x].done;closeDialog();lessonArchive.save();render()}
 else if(a==='notice'){
  const t=notices[+x];t.read=true
  render()
  dialog(t.title,`<div>${badge('info',t.tag)}　<small>2026.${t.date} · 교사 공지</small></div>${t.day===christmasEvent.day?christmasSchedule():`<p>${esc(t.info)}</p>`}`,t.day?btn('관련 일정 보기','day:'+t.day):t.file!=null?btn('관련 자료 보기','file:'+t.file):link('T06','자료 보관함'))
 }else if(a==='readAll'){notices.forEach(n=>n.read=true);render();toast('모든 공지를 읽음으로 표시했어요.')}
}
