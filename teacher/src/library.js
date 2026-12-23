let librarySession=0,filters={},albumTarget='가정용',question='',reviewYear='전체'
const resetFilter=()=>{filters={q:'',type:'',year:'',team:'',source:'',activity:''}}
resetFilter()
const media=isTeamTwo?[
 {name:'열두 지파와 성막',art:teamTwoArt,ok:true},
 {name:'성막 활동 순서',art:teamTwoArt,ok:false},
 {name:'말씀 카드',art:icon('BookOpen',80),ok:true}
]:[
 {name:'양 인형과 그림 카드',art:LAMB,ok:true},
 {name:'연극 장면 순서',art:MEADOW,ok:false},
 {name:'나뭇잎 작품',art:icon('Leaf',80),ok:true}
]
const oldText=isTeamTwo?{0:'모세와 성막을 돌아보고 우리 가운데 오신 예수님을 소개합니다.',1:'열두 지파의 장막을 배치합니다.',3:'성막을 읽고 글자를 짚어 봅니다.'}:{0:'도입에서 목자와 양 그림을 살펴봅니다. 선생님과 함께 잃어버린 양을 찾는 연극을 봅니다.',1:'목자　“양 한 마리가 어디에 있을까?”\n양을 찾아 안아 주는 장면으로 마무리합니다.',3:'‘양’ 글자 한 개를 손가락으로 따라갑니다.'}
function fileRow(i,compact=false){
 if(!access.file(i))return ''
 const f=files[i],s=sessions[f.session]
 return row('file:'+i,f.name,compact?'':s.name+' · '+f.source+' · '+f.version,['사진','그림 카드'].includes(f.type)?'Image':f.type==='영상'?'Play':f.type==='교안'?'BookOpen':'FileText',compact?`<small>${f.type}</small>`:badge(used.has(i)?'success':'info',used.has(i)?'사용 '+used.get(i):f.type),'file-'+(i%4))
}
function matchFiles(opts){
 const words=(opts.q||'').trim().normalize('NFC').toLowerCase().split(/\s+/)
 return files.filter(f=>{
  if(!access.file(f.id))return false
  const s=sessions[f.session]
  if((opts.year&&!s.day.startsWith(opts.year))||(opts.type&&f.type!==opts.type)||(opts.source&&f.source!==opts.source)||(opts.team&&s.team!==opts.team)||(opts.activity&&s.type!==opts.activity))return false
  const all=[s.name,f.session===0&&!isTeamTwo?'목자와 양':'',s.theme,s.team,s.day,s.day.replaceAll('-','.'),fmt(s.day),s.type,f.name,f.type,f.group,f.source,f.body].join(' ').normalize('NFC').toLowerCase().replaceAll(' ','')
  return words.every(w=>all.includes(w))
 }).map(f=>f.id)
}
function resultHTML(){
 const hits=matchFiles(filters)
 const switchArchive=filters.team===otherTeam&&auth.canSwitchTeam()
  ?`<div class="hy-split"><p>현재 ${teamName} 보관함에서 검색 중입니다.</p>${btn(otherTeam+' 자료 보관함 열기','auth:team:'+(isTeamTwo?'1':'2')+':archive','secondary','ArrowRight')}</div>`:''
 return switchArchive+(hits.length?`<div class="hy-stack">${heading('검색 결과 '+hits.length+'건',txt('reset','조건 지우기'))}
 ${sessions.map((s,i)=>{
  const found=hits.filter(n=>files[n].session===i)
  return found.length?panel(s.name,`<small>${fmt(s.day,true)} · ${s.team} · ${s.type}</small><div class="hy-list">${found.map(n=>fileRow(n)).join('')}</div>`,txt('bundle:'+i,'같은 수업 자료 보기',true)):''}).join('')}</div>`:empty('일치하는 자료가 없어요. 다른 단어나 조건으로 찾아보세요.',btn('조건 지우기','reset','secondary')))
}
function refreshResults(){
 const results=$('#searchResults')
 if(!results)return
 results.innerHTML=route==='T06'&&!Object.values(filters).some(Boolean)?libraryLanding():resultHTML()
}
function libraryLanding(){
 return `<div class="stack"><div class="cols">${sessions.slice(0,2).map((s,i)=>panel(s.name,`<p class="details">${fmt(s.day,true)} · ${s.team} 성경수업</p><p>${i===0?(isTeamTwo?'교안 · 성막 배치판 · 그림 카드 · 활동지':'교안 · 대본 · 그림 카드 · 활동지'):'교안 · 그림 카드 · 수업 후기'}</p><div>${btn('회차 자료 열기','bundle:'+i,'secondary','FolderOpen')}</div>`,badge('success',s.theme))).join('')}</div>${panel('최근 자료',recentList(4),more('T01-4'))}</div>`
}
function searchPage(id){
 const options=[['year','연도',['2026','2025']],['team','팀',['1팀','2팀','공동']],['activity','수업 유형',['성경수업','활동수업','행사']],['type','자료 종류',[...new Set(files.map(f=>f.type))]],['source','보관 위치',['개인 PC','텔레그램','Google Drive']]]
 return `<div class="stack"><div class="hy-stack">
 <label class="hy-search">${icon('Search',20)}<input class="hy-input" id="archiveQuery" type="search" placeholder="수업 이름, 날짜, 주제, 자료 이름으로 검색" aria-label="자료 통합 검색" value="${esc(filters.q)}"></label>
 <div class="filter-row">${options.map(([key,title,list])=>select('f-'+key,title,[['',title],...list],filters[key]).replace('<select',`<select data-filter="${key}"`)).join('')}</div></div>
 <div id="searchResults" aria-live="polite">${id==='T06'&&!Object.values(filters).some(Boolean)?libraryLanding():resultHTML()}</div></div>`
}
function bundlePage(){
 const s=sessions[librarySession],group=files.filter(f=>access.file(f.id)).filter(f=>f.session===librarySession||(!librarySession&&linked.has(f.id)))
 return `<div class="stack"><div class="hy-split">${select('sessionPick','수업 선택',sessions.map((s,i)=>[i,s.day+' · '+s.team+' · '+s.name]),librarySession)}${librarySession===0?btn('기존 자료 연결','addFiles','secondary','Plus'):txt('bundle:0','이번 수업으로 돌아가기',true)}</div>
 ${panel(s.name,`<p class="details">${s.theme} · ${s.type}</p><div class="hy-list">${group.map(f=>`<div class="split-file">${fileRow(f.id)}${!librarySession&&linked.has(f.id)?badge('success',linked.get(f.id)+' 연결'):''}</div>`).join('')}</div>`,librarySession===0?more('T03-4','교안 및 활동지'):'')}
 ${hint('자료 이름을 눌러 원본 위치와 판본을 확인하세요. 수업 사용 여부는 교안 및 활동지에서 따로 표시합니다.')}</div>`
}
function filePreview(i,old=false){
 if(!access.file(i))return
 const f=files[i],s=sessions[f.session],v=old?'1판':f.version
 const idx=recent.indexOf(i)
 if(idx!==-1)recent.splice(idx,1)
 recent.unshift(i)
 if(route==='T01'||route==='T01-4'||route==='T06')render()
 const art=f.id===2||f.id===7?`<div class="preview-art">${isTeamTwo?teamTwoArt:LAMB}${f.id===2&&!isTeamTwo?icon('Leaf',72):''}</div>`:f.id===10?btn('장면 넘겨 보기','scene:0','secondary','Play'):''
 dialog(f.name,`<div class="hy-row">${badge('info',f.type)}${badge(old?'notice':'success',old?'이전 판본':v+' · 현재 판본')}${linked.has(i)?badge('success',linked.get(i)+' 연결'):''}</div><p class="details">${s.day} · ${s.team} · ${s.name}<br>원본 위치　${f.source} / ${s.name} / ${f.name}</p>
 <div class="paper"><h3>${f.name} · ${v}</h3>${art}<p>${old?oldText[i]:f.body}</p></div>
 <div class="hy-split">${txt('bundle:'+f.session,'같은 수업 자료 보기',true)}${oldText[i]?txt('file:'+i+':'+(old?'new':'old'),old?'현재 판본 보기':'이전 판본 보기'):''}</div>${used.has(i)?hint('수업 기록지에 '+used.get(i)+' 사용 표시가 남아 있습니다.'):''}`,
 linked.get(i)===v?link('T03-4','연결한 자료 확인','secondary','BookOpen'):btn('이번 수업에 '+v+' 연결','connect:'+i+':'+v,'','Link2'))
}
function album(){
 return `<div class="stack"><div class="hy-split"><h2>12월 12일 · ${teamName}</h2>${select('albumTarget','검토할 용도',['가정용','후기용'],albumTarget)}</div>
 <div class="trio">${media.map((m,i)=>!access.file([7,10,9][i])?'':`<section class="hy-panel hy-stack"><button class="media-art" data-act="media:${i}" aria-label="${m.name} 크게 보기">${m.art}</button><h3>${m.name}</h3><div>${badge(m.ok?'success':'notice',m.ok?'소품 및 작품':'동의 확인 전')}</div>
 ${m.ok?`<label class="hy-choice"><input type="checkbox" data-media="${i}" ${candidates.has(albumTarget+i)?'checked':''}>${albumTarget} 후보</label>`:btn('연습 장면 보기','scene:0','secondary','Play')}</section>`).join('')}</div>
 ${panel('공유 후보 검토',`<p id="mediaPicks">${candidateText()}</p>${hint('실제 사진과 영상 대신 그림과 장면 순서로 구성했습니다. 용도별 후보를 골라도 가정에 전송하거나 게시하지 않습니다.')}`,more(albumTarget==='가정용'?'T07-1':'T06-4',albumTarget==='가정용'?'가정통신문':'역대 수업 후기'))}</div>`
}
const candidateText=()=>media.filter((m,i)=>access.file([7,10,9][i])&&candidates.has(albumTarget+i)).map(m=>m.name).join(', ')||'선택한 '+albumTarget+' 후보가 없습니다.'
document.addEventListener('change',e=>{
 if(e.target.dataset.media!=null){
  const k=albumTarget+e.target.dataset.media
  if(e.target.checked)candidates.set(k,true);else candidates.delete(k)
  $('#mediaPicks').textContent=candidateText()
 }
})
const reviews=[[files[8].name,1,files[8].body],[christmasEvent.name+' 후기',2,'모임을 마친 뒤 음악회와 방문 이야기를 남길 예정입니다.'],['작은 씨앗에 담긴 이야기',3,'한 알의 씨앗이 자라는 순서를 살펴보고, 그림을 순서대로 놓아 보았습니다.']]
function reviewList(){
 return panel('수업 후기',`${tabs(['전체','2026','2025'].map(y=>['reviewYear:'+y,y]),'reviewYear:'+reviewYear,'후기 연도')}<div class="hy-list">${reviews.map(([name,i],n)=>{
  if(!n&&!access.file(8))return ''
  const s=sessions[i]
  return reviewYear==='전체'||s.day.startsWith(reviewYear)?row('review:'+n,name,s.day+' · '+s.type+' · '+s.name,'NotebookPen',badge('notice',n===2?'공개 미확인':'초안')):''
 }).join('')}</div>`)
}
function answerHTML(){
 if(!question)return ''
 const found=matchFiles({q:question})
 const match=question.includes('작년')&&question.includes('성탄')?-1:isTeamTwo?(/모세|율법|지난번/.test(question)?4:/성막|예수님|열두|은혜/.test(question)?0:found[0]??-1):question.includes('사랑')||question.includes('아들')?4:/목자|그림|연극|양을/.test(question)?0:found[0]??-1
 if(match<0||!access.file(match))return empty('예시 자료에서 근거를 찾지 못했어요. 날짜나 주제를 바꿔 보세요.',link('T06-1','통합 검색으로 이동','secondary'))
 return panel('자료에 담긴 내용',`<div>${badge('info',files[match].type)} <small>자료 내용 예시</small></div><p>${files[match].body}</p>${hint('실제 진행 여부를 확인할 수 있는 기록은 포함하지 않았습니다.')}<h3>근거 자료</h3>${fileRow(match)}`)
}
function library(id){
 if(id==='T06-2')return bundlePage()
 if(id==='T06-3')return album()
 if(id==='T06-4')return reviewList()
 if(id==='T06-5')return `<div class="stack">${panel('어떤 자료를 찾으세요?',`${hint('AI 연결 전 시안입니다. 예시 질문과 키워드에 따라 준비한 자료만 보여 줍니다.')}<div class="searchline"><input class="hy-input" id="question" value="${esc(question)}" placeholder="수업이나 자료에 관해 물어보세요" aria-label="자료에 대한 질문">${btn('찾기','ask','','Search')}</div><div class="hy-row">${[isTeamTwo?'지난번 율법 수업은 어떻게 했나요?':'지난번 사랑 수업은 어떻게 했나요?',currentLessonName+' 활동은 무엇인가요?','작년 성탄절 자료가 있나요?'].map((q,i)=>txt('ask:'+i,q)).join('')}</div>`)}${answerHTML()}</div>`
 return searchPage(id)
}
function libraryAction(a,x,z){
 const i=+x
 switch(a){
 case 'reset':resetFilter();render();$('#archiveQuery').focus();break
 case 'bundle':librarySession=i;go('T06-2');break
 case 'file':filePreview(i,z==='old');break
 case 'addFiles':dialog('기존 자료 연결',`<p class="details">연결할 원본과 판본을 차례로 확인하세요.</p><div class="hy-list">${files.filter(f=>!linked.has(f.id)).map(f=>fileRow(f.id)).join('')||empty('모든 자료를 연결했습니다.')}</div>`);break
 case 'connect':linked.set(i,z);closeDialog();render();toast(files[i].name+' '+z+' 연결을 마쳤어요.');break
 case 'media':dialog(media[i].name,`<div class="media-art large">${media[i].art}</div>${hint('시안용 삽화입니다.')}`);break
 case 'scene':dialog(files[10].name+' · '+(i+1)+' / 3',`<div class="media-art large">${isTeamTwo?[icon('UsersRound',90),teamTwoArt,icon('BookOpen',90)][i]:[LAMB,icon('Leaf',96),MEADOW][i]}</div><h3>${isTeamTwo?['열두 지파를 살펴봐요','가운데에 성막을 놓아요','말씀을 함께 읽어요'][i]:['양을 세어 봐요','길을 잃은 양을 찾아요','다시 만나서 기뻐요'][i]}</h3>`,btn(i===2?'처음부터':'다음 장면','scene:'+((i+1)%3)));break
 case 'reviewYear':reviewYear=x;render();break
 case 'review':dialog(reviews[i][0],`<div>${badge('notice',i===2?'공개 미확인':'교사 작성 초안')}</div><p>${reviews[i][2]}</p>${hint('게시 주소와 사진 이용 범위가 확인되지 않은 예시입니다.')}`,btn('연결 수업 자료','bundle:'+reviews[i][1]));break
 case 'ask':question=x!=null?$('[data-act="ask:'+i+'"]').textContent:$('#question').value.trim();if(!question){$('#question').focus();toast('질문을 먼저 입력해 주세요.');return}render();break
 }
}
