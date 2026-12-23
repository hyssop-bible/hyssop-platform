// 수업 및 자료 시안 상태. 개인 초안은 통합 플랫폼 로그인 계정에 연결합니다.
const prepMeeting={day:'2026-12-09',name:teamName+' 수업 준비 회의',time:'오후 8시',place:'줌콜'}
const christmasEvent={
 day:'2026-12-25',name:'크리스마스 특별모임',time:'낮 12시부터',
 program:[
  ['12:00–13:00','부림 연습'],
  ['13:30','대강당 리허설'],
  ['14:00','음악회 시작 (우슬초 자리)'],
  ['15:20','유도장'],
  ['15:40','무대 뒤편 (입장 직전)'],
  ['16:04','무대 입장'],
  ['16:30','규례 할머님 방문']
 ]
}
const eventWhen=e=>fmt(e.day)+'요일 '+e.time
const christmasNotice=christmasEvent.name+' 일정 안내'
const christmasDate=fmt(christmasEvent.day)+'요일'
const christmasText=[christmasDate,...christmasEvent.program.map(row=>row.join('  '))].join('\n')
function christmasSchedule(){
 return `<div class="event-program"><p>${christmasDate}</p><dl aria-label="특별모임 시간표">${christmasEvent.program.map(([time,label])=>
  `<div><dt>${esc(time)}</dt><dd>${esc(label)}</dd></div>`).join('')}</dl></div>`
}
const tasks=isTeamTwo?[
 {title:'성막 스티커와 배치판 준비하기',file:1,due:'2026-12-09',role:'전체수업',done:true},
 {title:'성막 그림 카드 인쇄하기',file:2,due:'2026-12-10',role:'개별수업',done:false},
 {title:'말씀 따라 쓰기 활동지 확인하기',file:3,due:'2026-12-11',role:'개별수업',done:false},
 {title:'가정 안내문 검토하기',file:null,due:'2026-12-11',role:'가정 소통',done:false}
]:[
 {title:'목자 대본 확인하기',file:1,due:'2026-12-09',role:'연극 준비',done:true},
 {title:'양 그림 카드 인쇄하기',file:2,due:'2026-12-10',role:'개별수업',done:false},
 {title:'개별수업 활동지 준비하기',file:3,due:'2026-12-11',role:'개별수업',done:false},
 {title:'가정 안내문 검토하기',file:null,due:'2026-12-11',role:'가정 소통',done:false}
]
const notices=[
 {title:'12월 '+prepMeeting.name+' 안내',date:'12.08',tag:teamName,pin:true,info:eventWhen(prepMeeting)+'에 '+prepMeeting.place+'로 만나요. '+(isTeamTwo?'성막 스티커 활동을 함께 해 보고, 은혜를 어떻게 설명할지 의논합니다.':'연극 대본에서 담당할 역할과 활동지 인쇄 수량을 함께 정합니다.'),day:prepMeeting.day,read:false},
 {title:'「'+currentLessonName+'」 교안 수정본이 올라왔어요',date:'12.07',tag:teamName,info:'교안 2판에 개별수업으로 이어지는 질문을 추가했습니다. 수업 준비 전 바뀐 부분을 확인해 주세요.',file:0,read:false},
 {title:christmasNotice,date:'12.05',tag:'전체',info:christmasText,day:christmasEvent.day,read:true},
 {title:'수업 자료 정리 방법',date:'12.01',tag:'전체',info:'회차에 자료를 연결할 때에는 사용한 판본을 함께 표시해 주세요. 학생의 개인 관찰 기록은 교사용 자료에 넣지 않습니다.',read:true}
]
const counts=()=>tasks.filter(t=>t.done).length
const sessions=[
 {name:currentLessonName,day:lessonDay,team:teamName,type:'성경수업',theme:lessonTheme},
 {name:previousLessonName,day:'2026-11-14',team:teamName,type:'성경수업',theme:isTeamTwo?'율법과 성막':'하나님의 사랑'},
 {name:christmasEvent.name,day:christmasEvent.day,team:'공동',type:'행사',theme:'음악회'},
 {name:'작은 씨앗',day:'2025-10-11',team:'2팀',type:'성경수업',theme:'말씀'}
]
// Maintain stable numeric references for permissions, handouts and linked lesson drafts.
const lessonFiles=isTeamTwo?[
 [currentLessonName+' 수업 교안','교안',0,'Google Drive','2판','전체수업','열두 지파 가운데 성막을 놓고, 우리 가운데 오신 예수님과 열두 제자의 이야기를 나눕니다. 요한복음 1장 14절과 17절에서 은혜와 진리를 살펴봅니다.'],
 ['열두 지파와 성막 배치판','활동지',0,'텔레그램','2판','전체수업','장막을 세 곳씩 네 방향에 놓아 봅니다. 가운데 빈자리를 찾아 성막 스티커를 붙이거나 눈길로 알려 주세요.'],
 ['성막 그림 카드','그림 카드',0,'개인 PC','1판','개별수업','성막과 장막을 나란히 보고 성막을 찾아봅니다. 선택한 그림을 열두 지파 가운데에 놓아 봅니다.'],
 ['성막과 말씀 따라 쓰기','활동지',0,'Google Drive','2판','개별수업','성막, 말씀 중 하나를 골라 함께 읽습니다. 글자 모양을 손가락으로 짚어도 좋습니다.'],
 [previousLessonName+' 수업 교안','교안',1,'Google Drive','1판','전체수업','모세를 통해 주신 율법을 떠올리고, 성막이 이스라엘 백성 가운데 있던 모습을 살펴봅니다.'],
 [christmasEvent.name+' 일정표','일정표',2,'Google Drive','1판','행사 진행',christmasText],
 ['씨앗 관찰 활동지','활동지',3,'텔레그램','1판','개별수업','씨앗과 싹이 난 모습을 살펴봅니다.'],
 ['성막 스티커 예시','사진',0,'개인 PC','1판','소품','배치판 가운데에 놓을 성막과 주변의 장막입니다.'],
 ['성막이 있던 자리','후기',1,'텔레그램','1판','후기 초안','이스라엘 백성이 머물던 곳을 살펴보며 성막의 위치를 함께 찾아보았습니다.'],
 ['모세와 율법 그림 카드','그림 카드',1,'개인 PC','1판','개별수업','모세와 돌판 그림을 보고 지난 이야기를 떠올려 봅니다.'],
 ['성막 활동 순서','영상',0,'개인 PC','1판','전체수업','열두 지파의 위치를 살피고, 성막을 놓고, 말씀을 읽습니다.']
]:[
 [currentLessonName+' 수업 교안','교안',0,'Google Drive','2판','전체수업','목자가 잃어버린 양을 끝까지 찾는 이야기를 연극으로 살펴봅니다. 다시 만나는 장면을 함께 표현하고 그림 카드 활동으로 이어 갑니다.'],
 ['목자 대본','대본',0,'텔레그램','3판','전체수업','목자　“우리 양 한 마리가 보이지 않네. 같이 찾아 볼까요?”\n산길과 나무 뒤를 살펴보며 천천히 걷습니다. 양을 찾으면 두 팔을 벌려 기쁨을 표현합니다.'],
 ['양 그림 카드','그림 카드',0,'개인 PC','1판','개별수업','양과 나뭇잎을 한 장씩 인쇄합니다. 두 그림을 나란히 놓고 양을 가리켜 봅니다.'],
 [currentLessonName+' 따라 쓰기','활동지',0,'Google Drive','2판','개별수업','‘목자’와 ‘양’을 손가락으로 짚어 봅니다. 쓰는 활동이 편하다면 글자의 선을 따라 천천히 적어 봅니다.'],
 ['돌아온 아들 수업 교안','교안',1,'Google Drive','1판','전체수업','돌아오는 아들을 안아 주는 아버지의 모습을 통해 사랑을 살펴봅니다. 역할극을 보고 인형으로 다시 표현해 봅니다.'],
 [christmasEvent.name+' 일정표','일정표',2,'Google Drive','1판','행사 진행',christmasText],
 ['씨앗 관찰 활동지','활동지',3,'텔레그램','1판','개별수업','씨앗의 모양을 관찰하고 싹이 자라는 모습을 순서대로 놓습니다.'],
 ['연극에 쓸 양 인형','사진',0,'개인 PC','1판','소품','흰 천과 솜으로 만든 양 인형의 준비 예시입니다.'],
 ['다시 만나는 기쁨','후기',1,'텔레그램','1판','후기 초안','아버지가 아들을 반기는 장면을 보고, 두 팔을 벌려 따뜻하게 맞아 주는 모습을 함께 표현했습니다.'],
 ['사랑을 전하는 그림 카드','그림 카드',1,'개인 PC','1판','개별수업','반가운 마음을 전하는 표정과 동작을 담은 카드입니다.'],
 ['연극 장면 순서','영상',0,'개인 PC','1판','전체수업','교사 연습용 장면 순서입니다. 양을 세어 보고, 빠진 양을 찾고, 다시 만납니다.']
]
// Append only. Older stored drafts and permissions refer to the original numeric IDs.
lessonFiles.push(
 [currentLessonName+' 발표 자료','PPT',0,'Google Drive','2판','전체수업',isTeamTwo?'① 모세와 율법　② 열두 지파와 성막　③ 우리 가운데 오신 예수님':'① 목자가 양을 세어요　② 길을 잃은 양을 찾아요　③ 목자와 양이 다시 만나요'],
 [isTeamTwo?'성막 배치판 사진':'아버지와 아들 인형 사진','사진',1,'개인 PC','1판','수업 사진',isTeamTwo?'개별수업에서 장막과 성막을 놓은 모습입니다.':'역할극에 사용한 인형 두 개를 마주 놓은 모습입니다.'],
 [previousLessonName+' 발표 자료','PPT',1,'Google Drive','2판','전체수업',isTeamTwo?'① 모세가 받은 율법　② 두 돌판　③ 성막의 모습':'① 집을 떠난 아들　② 아들을 기다리는 아버지　③ 아들을 반갑게 맞아 주어요'],
 [isTeamTwo?'성막을 찾아보아요':'아들을 맞이하는 장면 찾기','활동지',1,'Google Drive','1판','개별수업',isTeamTwo?'성막이 있는 그림을 골라 손가락으로 짚어 보세요.':'아버지가 아들을 반기는 그림을 골라 보세요.']
)
const files=lessonFiles.map(([name,type,session,source,version,group,body],id)=>({id,name,type,session,source,version,group,body}))
const recent=[0,1,2,3,4]
const baseLinks=[0,1,2,3,11]
const linked=new Map(baseLinks.map(i=>[i,files[i].version]))
const used=new Map(),printed=new Set(),candidates=new Map()
const usedFiles=()=>[...used].filter(([i])=>access.file(i)).map(([i,v])=>files[i].name+' · '+v)
let decision=null,draft=null
function setDecision(value){ensureLessonDraft();decision={...value};return persistLessonDraft()}
