"""메뉴의 원본 JSON 두 개에서 오프라인 구성도와 Markdown 정의서를 만듭니다."""
import json
from pathlib import Path
from collections import Counter

HERE=Path(__file__).resolve().parent
OUT=HERE.parent
def read(name):
    return (HERE/name).read_text(encoding="utf-8")

spaces={
    "T":["교사","수업을 준비하고 기록을 다음 회차에 연결합니다."],
    "P":["부모님","가정에 온 소식을 읽고 활동을 이어 갑니다."],
    "S":["학생","말씀을 듣고 편한 방식으로 참여합니다."],
    "A":["관리자","담당과 자료별 공유 범위를 관리합니다."],
}
steps=[
    ["한 수업이 이어지는 과정","수업 준비, 한 번의 기록, 제출 현황과 집계, 교사 회의 이후의 준비까지",["T02","T03","T03-4","T05-1","T05-3","T05-2","T03-6"]],
    ["교사의 안내가 가정에 닿기까지","교사와 부모님이 각각 보게 될 내용을 비교합니다.",["T07-1","P01","P05","P06","T07-2"]],
    ["보관함에서 교실까지","질문으로 찾은 자료를 확인하고 학생 활동에 연결합니다.",["T06-5","T06-2","T03-4","T03-5","S03"]],
    ["사진 한 장의 공유 과정","교사, 관리자, 가정의 화면을 차례로 살펴봅니다.",["T06-3","A05","A04","T07-1","P04"]],
    ["교사와 학부모의 공동 게시판","두 공간에서 같은 글과 댓글이 보이는 과정, 역할별 메뉴 이용 범위를 살펴봅니다.",["T01","T08","P01","P07","A03"]],
]
cross={
    'P01':'P02 P05 P07','P02':'P01 P06','P03':'P05 P06','P04':'P03 P06','P05':'P06 P03','P06':'P01 P03 P07','P07':'T08 P01 A03',
    'S01':'S02 S05','S02':'S03 S04','S03':'S02 S01','S04':'S06 S02','S05':'S01 S02','S06':'S04 S01',
    'A01':'A02 A03','A02':'A03 A01','A03':'A04 A02 T08 P07','A04':'A05 A03','A05':'A04 A03','A06':'A03 A04 T05-3',
}
rows=json.loads(read('teacher.json'))
for r in json.loads(read('roles.json')):
    r['kind']='첫 화면' if r['id'].endswith('01') else '게시판' if r['id']=='P07' else '메뉴 화면'
    r['next']=cross[r['id']].split()
    rows.append(r)
index={r['id']:r for r in rows}
mains=[r for r in rows if '-' not in r['id']]
assert len(index)==len(rows)==56 and len(mains)==27
assert Counter(r['id'][0] for r in mains)=={'T':8,'P':7,'S':6,'A':6}
for r in rows:
    assert all(r[k] for k in ('id','name','kind','goal','screen','blocks','action','result','empty','rule','next'))
    assert len(r['blocks'])==3 and all(len(x)==3 for x in r['blocks'])
    assert r['id'].split('-')[0] in index
    assert all(i in index for i in r['next'])
assert all(i in index for _,_,ids in steps for i in ids)
assert all(index['T08'][k]==index['P07'][k] for k in index['T08'] if k not in ('id','next'))
data=json.dumps(dict(spaces=spaces,steps=steps,rows=rows),ensure_ascii=False).replace('<',r'\u003c')
html=read('layout.html').replace('/*STYLES*/',read('screen.css')).replace('/*DATA*/',data).replace('/*SCRIPT*/',read('view.js'))
(OUT/'우슬초 메뉴 구성도.html').write_text(html,encoding='utf-8')
def jump(i):
    return f"[{i} {index[i]['name']}](#{i.lower()})"
md=['# 우슬초 플랫폼 메뉴 구성도와 화면 정의서','',
    '1단계 검토안 · 2026년 12월 21일 작성 · 공동 게시판 및 수업 기록지 구성 보완','',
    f'교사·부모님·학생·관리자 네 공간에 주요 메뉴 {len(mains)}개를 둡니다. 교사 메뉴 안의 상세 화면과 탭, 필터, 홈 카드 {len(rows)-len(mains)}개도 따로 정의했습니다. 아래 {len(rows)}개 항목이 모두 독립 페이지인 것은 아닙니다.','',
    '## 전체 메뉴 구성도','',
    '| 공간 | 처음 보이는 곳 | 나머지 메뉴 |','| --- | --- | --- |']
for code,(name,_) in spaces.items():
    ids=[r['id'] for r in mains if r['id'][0]==code]
    md.append(f"| {name} | {jump(ids[0])} | {' · '.join(jump(i) for i in ids[1:])} |")
md+=['',f"**공동 게시판 연결**　교사 {jump('T08')} ↔ 부모님 {jump('P07')}은 하나의 게시판을 함께 사용하며 양쪽 홈에서도 접근합니다. 학생에게는 게시판이 표시되지 않습니다."]
md+=['','### 교사 메뉴의 세부 구성','']
for m in mains:
    children=[r for r in rows if r['id'].startswith(m['id']+'-')]
    if m['id'].startswith('T') and children:
        md.append('- **'+jump(m['id'])+'**　'+' · '.join(jump(r['id']) for r in children))
md+=['','## 화면을 따라가며 확인할 일','']
for title,desc,ids in steps:
    md+=['### '+title,'',desc,'',' → '.join(jump(i) for i in ids),'']
md+=['## 공통 설계 원칙','',
    '- 홈의 이번 수업, 달력, 자료 보관함에서 같은 수업을 열면 선택한 팀과 날짜를 유지합니다. 공동 활동은 팀을 강제로 나누지 않고 한 회차에 여러 날짜를 묶을 수 있습니다.',
    '- 수업 관리에서는 이번 회차에 연결한 자료를 봅니다. 보관함에서는 여러 회차의 원본과 이전 판본을 찾습니다. 수업 계획과 실제 사용 여부도 따로 남깁니다.',
    '- 정기 수업에서는 교사가 회차와 담당 학생을 선택하여 구글 설문지 또는 우슬초 기록지 중 한 경로에서 한 번만 기록합니다. 제출된 기록은 학생별 관찰 이력과 문항별 통계에 연결합니다.',
    '- 정기 기록은 점진적으로 자체 기록지로 전환하며, 수양회·만족도·의견 등 특별 설문은 기존 구글 설문 방식을 유지합니다. 시안의 개인 기록은 브라우저·교사별로 보관하고 구글 설문지와 응답 시트는 가상으로 반영합니다.',
    '- 회의에 전달하는 것은 나눔 질문과 식별 정보 없는 팀 요약입니다. 회의에서 결정한 일만 다음 수업 초안에 옮기며, 의논 중인 단원은 비워 둡니다.',
    '- 공동 게시판은 접근 권한을 받은 교사와 학부모가 같은 글과 댓글을 읽고 작성하는 공간입니다. 양쪽 홈과 메뉴에서 접근하며 교사만 공지를 작성할 수 있습니다. 가정통신문, 담당 교사와의 문의, 학생 작품, 교사 내부 공지에는 각각 기존 공유 범위를 적용합니다.',
    '- 역할 간 연결 표시는 설계 검토용입니다. 실제 서비스에서는 배정·보호자 관계와 자료별 동의를 별도로 확인합니다. 관리자 역할 자체로 개인 기록의 본문 열람 권한을 주지 않습니다.',
    '- 다음 검토에서 교사팀은 학생별 기록 범위와 보관 기간, 가정 및 외부 공개 기준을 정합니다. 인터넷팀과는 보관함의 고정 주소, 판본, 권한별 자료 조회 지원 여부와 연결할 구글 설문지·응답 시트 및 문항과 응답 열람 권한을 확인합니다.',
    '- 이 문서와 메뉴 구성도는 가상 예시를 사용하며 화면 ID는 설계 항목을 연결하는 표식입니다. 공동 게시판의 글·댓글 등록과 계정 전환은 별도의 플랫폼 예시에서 같은 브라우저를 이용해 체험합니다. 실제 서비스의 로그인, 서버 데이터 저장, 실제 전송과 원격 API는 검토 단계 이후 구현할 항목입니다.','']
for r in rows:
    k=r['id']
    if k.endswith('01') and '-' not in k:
        md+=['## '+spaces[k[0]][0]+' 공간','']
    md+=['<a id="'+k.lower()+'"></a>','',('#### ' if '-' in k else '### ')+k+' '+r['name']+' · '+r['kind'],'',r['goal']+' '+r['screen'],'',
       '| 영역 | 예시 내용 |','| --- | --- |',*['| '+b[0]+' | '+' · '.join(b[1:])+' |' for b in r['blocks']],'',
       '- **'+r['action']+'**　'+r['result'],'- **자료가 없을 때**　'+r['empty'],'- **운영 원칙**　'+r['rule'],
       '- **연결 화면**　'+' · '.join(jump(i) for i in r['next']),'']
md+=['## 참고한 내용','',
     '- 이전 플랫폼 아키텍처 대화에서 제안한 네 사용자 공간과 교사 메뉴 7개를 기준으로 삼았습니다. 다음 수업 초안은 회의에서 이어지는 상세 화면으로 추가했습니다.',
     '- 이후 교사와 학부모의 통합 게시판 요청을 반영해 각 공간에 공동 게시판 메뉴를 하나씩 추가했습니다. 두 메뉴가 같은 게시판을 사용합니다.',
     '- 12월 21일 우슬초 플랫폼 기획안 1~4쪽, 12월 18일 자료 보관함 문답 1~6번, 12월 12일 1팀 목자와 양 교안 초안의 표 3~8행과 수업 기록지 초안 3~7번을 참고했습니다.',
     '- 가정 공유와 외부 게시 기준은 검토안입니다. 실제 회의 결과나 특정 학생의 관찰 내용은 예시로 쓰지 않았습니다.','']
(OUT/'화면 정의서.md').write_text('\n'.join(md),encoding='utf-8')
print(len(mains),'menus,',len(rows)-len(mains),'details,',len(steps),'walkthroughs')
