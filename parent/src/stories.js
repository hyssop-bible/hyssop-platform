const storiesUI = (() => {
  // 이 시안의 기록은 실제 수업 관찰·인물·사진으로부터 가져오지 않았습니다.
  const lessons = {
    son: { title:'돌아온 아들', day:'2026-11-14', group:'1팀 수업', scripture:'누가복음 15장 20절',
      intro:'아들을 기다리던 아버지가 두 팔을 벌려 아들을 맞이하는 모습을 역할놀이로 표현했습니다.',
      scenes:[
        {name:'돌아오는 길',art:'path',text:'종이 인형과 작은 길을 놓고 집으로 돌아오는 모습을 표현합니다.'},
        {name:'두 팔 벌려 맞이해요',art:'welcome',text:'기다리던 아버지가 두 팔을 벌려 아들을 맞이하는 장면입니다.'},
        {name:'함께하는 기쁨',art:'heart',text:'종이 인형과 하트 카드로 환영하는 마음을 표현합니다.'}
      ]},
    woods: { title:'가을 숲 꾸미기', day:'2026-10-24', group:'공동 활동수업', scripture:'함께 만드는 우리 숲',
      intro:'여러 빛깔의 나뭇잎을 고르고 나무에 붙이며 함께 가을 숲을 꾸미는 활동입니다.',
      scenes:[
        {name:'가을 색을 골라요',art:'leaves',text:'노란색·주황색·초록색 종이 나뭇잎을 골라 놓습니다.'},
        {name:'나뭇잎 붙이기',art:'tree',text:'고른 나뭇잎을 나무 그림 위에 하나씩 붙이는 장면입니다.'},
        {name:'우리의 가을 숲',art:'forest',text:'여러 사람이 함께 완성하는 가을 숲 꾸미기 장면입니다.'}
      ]}
  }
  const records = {
    A: {
      son:{title:'따뜻하게 맞아 주는 마음',note:'아버지 종이 인형을 들고 두 팔을 펼치는 동작을 함께 해 보았습니다. 환영하는 장면을 보고 미소를 짓는 모습을 가정에 전하는 가상 기록입니다.',home:'집에서도 서로 두 팔을 벌려 반갑게 인사해 보세요. “기다렸어”, “반가워” 같은 말을 함께 나누어 보아도 좋습니다.'},
      woods:{title:'노란 잎을 고르며',note:'여러 가지 종이 나뭇잎 중 노란 잎을 골라 나무 그림에 붙였습니다. 스스로 고른 색으로 작품에 참여하는 모습을 담은 가상 기록입니다.',home:'산책하며 노란색이 보이는 곳을 찾아보세요. 종이에 노란 잎 모양을 그리고 아이가 원하는 자리에 붙여 보세요.'}
    },
    B: {
      son:{title:'이야기의 장면을 함께 표현해요',note:'아들 종이 인형을 집 모형 가까이 옮기며 이야기의 순서를 함께 표현했습니다. 장면이 바뀔 때 천천히 인형을 따라 움직이는 모습을 담은 가상 기록입니다.',home:'종이 인형 두 개를 만들어 집에 돌아오는 모습과 맞이하는 모습을 차례로 표현해 보세요.'},
      woods:{title:'나무의 빈자리를 꾸며요',note:'작은 주황색과 붉은색 잎을 살펴본 뒤 나무 그림의 빈 곳에 함께 붙여 보았습니다. 교사가 제시한 자리에 잎을 올리는 모습을 담은 가상 기록입니다.',home:'나무 그림과 여러 색의 나뭇잎을 준비해 보세요. 붙일 자리를 하나씩 골라 작은 숲을 함께 만들어 보세요.'}
    }
  }
  if(isTeamTwo){
    lessons.son={
      title:previousLessonName,day:'2026-11-14',group:teamName+' 수업',scripture:'출애굽기 25장 8절',
      intro:'모세가 받은 율법과 이스라엘 백성 가운데 있던 성막의 이야기를 살펴보는 가상 수업 장면입니다.',
      scenes:[
        {name:'모세의 율법 이야기',art:'tablets',text:'율법 이야기를 그림 카드로 함께 살펴보는 장면입니다.'},
        {name:'성막의 모습 살펴보기',art:'tabernacle',text:'성막 그림을 보며 이스라엘 백성이 함께 있었던 자리를 떠올립니다.'},
        {name:'성막 색칠하기',art:'coloring',text:'성막 그림에서 색칠할 자리를 골라 활동하는 장면입니다.'}
      ]
    }
    records.A.son={title:'성막 그림을 골라요',note:'두 장의 그림 카드 중 성막 그림을 손으로 골랐습니다. 성막의 모습을 살펴보는 활동에 참여하는 가상 기록입니다.',home:'성막 그림을 보여 주고 가운데 자리를 찾아보세요. 원하는 색으로 한 부분을 색칠해 보아도 좋습니다.'}
    records.B.son={title:'말씀을 그림으로 떠올려요',note:'모세와 율법 이야기를 그림으로 살펴보고 성막 활동지에 색을 채웠습니다. 원하는 색을 고르는 모습을 담은 가상 기록입니다.',home:'성막 그림과 말씀 카드를 준비해 보세요. 아이가 원하는 카드를 골라 손으로 가리키거나 함께 읽어 보세요.'}
  }
  const keys = Object.keys(lessons)
  const yearDate = key => fmt(lessons[key].day,true)
  const leaf = (x,y,rotate,color,size=1)=>`<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${size})"><path d="M0 23Q-42 0-13-30Q18-45 33-19Q40 8 0 23Z" fill="${color}"/><path d="M-5 31L13-19M3 7L-13-5M7-3L23-10" stroke="#886344" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".55"/></g>`
  const paperFigure = (x,y,color,spread,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="0" cy="81" rx="42" ry="8" fill="#746951" opacity=".12"/><path d="M-7 29L-13 76M8 29L15 76" fill="none" stroke="#846c55" stroke-width="12" stroke-linecap="round"/><path d="M-15 11L${spread?-42:-26} ${spread?-11:33}M15 11L${spread?42:26} ${spread?-11:33}" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round"/><path d="M-45 -10H-44M45-10H44" stroke="${spread?'#ddad83':'transparent'}" stroke-width="10" stroke-linecap="round"/><rect x="-24" y="-3" width="48" height="45" rx="16" fill="${color}"/><circle cy="-27" r="24" fill="#e7bd99"/><path d="M-22-31Q-19-57 2-52Q24-53 25-28Q16-43 4-35Q-6-29-22-31Z" fill="#765e4b"/><circle cx="-8" cy="-27" r="2.3" fill="#614738"/><circle cx="8" cy="-27" r="2.3" fill="#614738"/><path d="M-7-17Q0-11 7-17" stroke="#98704d" stroke-width="2" stroke-linecap="round" fill="none"/></g>`
  const house = (x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 72L77 9L155 72V164H0Z" fill="#f6e5c8"/><path d="M-10 76L77 0L164 76" stroke="#ad845e" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M59 164V104Q77 84 95 104V164Z" fill="#7a9777"/><rect x="12" y="88" width="31" height="31" rx="4" fill="#f9f5d9" stroke="#c3aa82" stroke-width="4"/><path d="M27 89V119M12 104H43" stroke="#c3aa82" stroke-width="3"/><rect x="112" y="88" width="31" height="31" rx="4" fill="#f9f5d9" stroke="#c3aa82" stroke-width="4"/><path d="M127 89V119M112 104H143" stroke="#c3aa82" stroke-width="3"/></g>`
  const littleHeart=(x,y,c,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 30C-34 6-48-12-33-30Q-15-50 0-26Q17-50 33-30C48-12 34 6 0 30Z" fill="${c}"/>`
  const tree = (x,y,scale=1,full=true)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-5 107Q6 55-8 12M1 65Q-7 35-43 20M5 57Q19 25 45 13" fill="none" stroke="#987858" stroke-width="15" stroke-linecap="round"/>${full?`${leaf(-54,5,-56,'#e2a260',.65)}${leaf(-24,-30,-18,'#f5ca71',.85)}${leaf(28,-26,19,'#e5b760',.76)}${leaf(57,8,55,'#e39c7b',.7)}${leaf(6,-60,0,'#9bb076',.88)}${leaf(6,11,0,'#c2cc82',.72)}`:''}</g>`
  const landscape=(bg='#f2eddb')=>`<rect width="480" height="280" fill="${bg}"/><circle cx="394" cy="55" r="29" fill="#f8df93"/><path d="M42 49Q55 34 68 49Q85 34 99 49M320 76Q333 61 346 76" stroke="#fffaf2" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M0 173Q122 95 244 161Q399 93 480 158V280H0Z" fill="#c9d9ae"/><path d="M0 214Q137 147 275 205Q374 154 480 199V280H0Z" fill="#e2e5be"/>`
  const illustrations = {
    path:`${landscape('#eff3df')}${house(309,67,1)}<path d="M364 234Q280 220 223 264H66Q207 193 361 223Z" fill="#f3dbad"/>${paperFigure(177,163,'#a3b9d1',false,.85)}${tree(63,119,.85)}${leaf(244,245,18,'#c1ca83',.35)}`,
    welcome:`${landscape('#f7edda')}${house(152,34,1.15)}<path d="M210 208H278L320 280H158Z" fill="#f4ddb4"/>${paperFigure(175,171,'#9caf7e',true,1)}${paperFigure(289,187,'#a3b9d1',false,.82)}${littleHeart(239,110,'#d98d79',.42)}${tree(58,107,.59)}${tree(419,115,.65)}`,
    heart:`<rect width="480" height="280" fill="#f2e7ef"/><rect x="34" y="39" width="412" height="204" rx="18" fill="#fcf7ed"/><path d="M74 72L406 72M74 209L406 209" stroke="#e8dacc" stroke-width="2" stroke-dasharray="6 8"/><g transform="translate(242 111)">${littleHeart(0,0,'#e39b87',1.35)}${littleHeart(-71,-17,'#d5b5d5',.4)}${littleHeart(68,-18,'#ead17e',.46)}</g>${paperFigure(144,153,'#9caf7e',true,.83)}${paperFigure(334,164,'#a3b9d1',true,.7)}`,
    leaves:`<rect width="480" height="280" fill="#f6eddd"/><rect x="38" y="25" width="404" height="230" rx="15" fill="#fffbeb"/><rect x="55" y="42" width="370" height="196" rx="10" fill="none" stroke="#eadbc6" stroke-width="2" stroke-dasharray="6 7"/>${leaf(133,102,-30,'#efd079',1.2)}${leaf(228,109,24,'#ce9d77',1.1)}${leaf(334,107,53,'#bccf94',1.2)}${leaf(165,190,-65,'#d5bf74',.85)}${leaf(281,198,7,'#e69d7c',1)}<path d="M378 172L401 221M382 170L403 216" stroke="#b4acbd" stroke-width="7" stroke-linecap="round"/>`,
    tree:`<rect width="480" height="280" fill="#eedfd1"/><rect x="61" y="25" width="358" height="230" rx="8" fill="#fffbee"/><path d="M209 234Q236 163 216 96M225 159Q199 119 164 100M223 144Q246 102 282 84M212 141Q253 151 298 122" stroke="#a98462" fill="none" stroke-width="21" stroke-linecap="round"/>${leaf(156,81,-35,'#efd079',.85)}${leaf(210,65,-10,'#c0cc89',.9)}${leaf(288,63,45,'#df9d72',.95)}${leaf(310,108,50,'#e9bc60',.8)}${leaf(347,208,32,'#e59d7e',.8)}${leaf(102,209,-35,'#e9c470',.63)}`,
    forest:`${landscape('#fbefcf')}<path d="M22 231Q130 208 240 232Q351 208 456 231" fill="none" stroke="#f9f3d2" stroke-width="13" stroke-linecap="round"/>${tree(90,123,.88)}${tree(223,104,1.2)}${tree(380,121,.95)}${leaf(132,232,34,'#e7a377',.35)}${leaf(190,250,-30,'#f2cf79',.35)}${leaf(280,218,68,'#e9c66b',.32)}${leaf(417,244,-48,'#e3a37f',.35)}`
  }
  if(isTeamTwo)Object.assign(illustrations,{
    tablets:`<rect width="480" height="280" fill="#f0e7d4"/><rect x="55" y="25" width="370" height="230" rx="16" fill="#fcf6e8"/><path d="M111 224V99Q111 51 164 51Q219 51 219 99V224ZM260 224V99Q260 51 313 51Q368 51 368 99V224Z" fill="#d6c1a0" stroke="#ad9071" stroke-width="5"/><path d="M137 111H192M137 139H192M137 167H192M137 195H192M287 111H342M287 139H342M287 167H342M287 195H342" stroke="#8c725f" stroke-width="7" stroke-linecap="round"/>`,
    coloring:`<rect width="480" height="280" fill="#f5eddc"/><rect x="50" y="25" width="355" height="230" rx="10" fill="#fffdf4"/><path d="M105 187L228 78L349 187V211H105Z" fill="#f4d69e" stroke="#9a795b" stroke-width="5"/><path d="M228 78V211M105 187H349M199 211V159Q228 134 257 159V211" fill="#dae2b9" stroke="#9a795b" stroke-width="5"/><path d="M376 172L421 82" stroke="#a6bba2" stroke-width="11" stroke-linecap="round"/><path d="M376 172L369 190L386 177" fill="#886d59"/><path d="M392 191L437 101" stroke="#d89f79" stroke-width="11" stroke-linecap="round"/><path d="M392 191L385 209L401 196" fill="#886d59"/>`
  })
  const art=(id,label='활동 가상 삽화')=>id==='tabernacle'?teamTwoArt:`<svg viewBox="0 0 480 280" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${illustrations[id]}</svg>`
  const figure=(id,label)=>`<div class="fs-art">${art(id,label)}</div>`
  const currentRecord = key => records[familyKey()]?.[key]
  const actions = key => `<div class="hy-row fs-actions">${btn('가정 복습','st:practice:'+key,'','BookOpen')}${btn('선생님께 질문','st:ask:'+key,'secondary','MessageCircle')}</div>`
  function storyPage(){
    const mine = keys.filter(currentRecord)
    return `<div class="fs-flow"><p class="fs-intro">선생님이 가정에 전하는 수업 이야기입니다. 아이와 함께 집에서도 이어 가 보세요.</p>
      <div class="fs-scope">${badge('private', '우리 가정 공유')}<span>가정 ${esc(familyKey())} · 가상 활동 기록</span></div>
      ${mine.length ? mine.map(key=>{const l=lessons[key],r=currentRecord(key);return `<article class="hy-panel fs-story-card"><div class="fs-story-visual">${figure(l.scenes[1].art,l.scenes[1].name)}<span class="fs-illustration-label">가상 장면</span></div><div class="fs-story-content"><small>${yearDate(key)} · ${esc(l.group)}</small><h2>${esc(l.title)}</h2><p class="fs-subtitle">${esc(l.scripture)}</p><p class="fs-story-note">${esc(r.title)}</p><p class="fs-story-preview">${esc(r.note)}</p><div class="hy-row fs-actions">${btn('이야기 읽기','st:story:'+key,'secondary','BookOpen')}${btn('가정 복습','st:practice:'+key,'quiet')}</div></div></article>`}).join('') : `<div class="hy-panel">${empty('아직 공유된 이야기가 없어요. 담당 선생님이 자료를 준비하고 있습니다.')}</div>`}
      <div class="fs-tip">${icon('Heart',22)}<p>아이와 함께하는 짧은 시간도 소중해요. 활동 중 궁금한 점이 있다면 선생님에게 이야기해 주세요.</p>${link('P06','담당 선생님과 소통','quiet')}</div></div>`
  }
  function storyDetail(key){
    const r=currentRecord(key)
    if(!r)return
    const l=lessons[key]
    dialog(l.title,`<div class="fs-detail">${figure(l.scenes[1].art,l.scenes[1].name)}<p class="fs-caption">${yearDate(key)} · ${esc(l.group)} · 가정 ${esc(familyKey())} 공유</p><div><h3>수업 이야기</h3><p>${esc(l.intro)}</p><small>${esc(l.scripture)}</small></div><div class="fs-detail-block"><h3>${esc(r.title)}</h3><p>${esc(r.note)}</p></div><div class="fs-home-task"><h3>집에서 함께해 보세요</h3><p>${esc(r.home)}</p></div></div>`,actions(key),'fs-dialog')
  }
  function galleryPage(){
    return `<div class="fs-flow"><div class="fs-gallery-head"><p class="fs-intro">우슬초에서 함께한 활동을 회차별로 만나 보세요.</p><span class="fs-demo">가상 삽화 및 활동 영상 시안</span></div>
      <div class="fs-albums">${keys.map(key=>{const l=lessons[key];return `<article class="hy-panel fs-album-card"><button type="button" class="fs-album-cover" aria-label="${esc(l.title)} 앨범 열기" data-act="st:album:${key}">${figure(l.scenes[1].art,l.scenes[1].name)}<span class="fs-illustration-label">${esc(l.group)}</span></button><div class="fs-album-body"><small>${yearDate(key)}</small><h2>${esc(l.title)}</h2><p>${esc(l.intro)}</p><div class="hy-split fs-album-bottom"><span class="fs-count">사진 2 · 영상 시안 1</span>${btn('앨범 열기','st:album:'+key,'secondary')}</div></div></article>`}).join('')}</div><div class="fs-tip">${icon('Info',20)}<p>이 앨범은 가정 공유 기능을 살펴보는 가상 자료입니다. 모든 이미지는 직접 그린 삽화이며 실제 학생 사진이 포함되어 있지 않습니다.</p></div></div>`
  }
  function album(key){
    stopVideo()
    const l=lessons[key]
    dialog(l.title,`<div class="fs-album-info"><small>${yearDate(key)} · ${esc(l.group)}</small><p>${esc(l.intro)}</p><span class="fs-demo">공유된 가상 자료 3개</span></div><div class="fs-media-grid">${l.scenes.slice(0,2).map((s,i)=>`<button class="fs-media" type="button" data-act="st:photo:${key}:${i}">${figure(s.art,s.name)}<span>사진 · 가상 삽화</span><strong>${esc(s.name)}</strong></button>`).join('')}<button class="fs-media" type="button" data-act="st:video:${key}"><div class="fs-video-thumb">${figure(l.scenes[2].art,l.scenes[2].name)}<span class="fs-play-icon">▶</span></div><span>영상 시안 · 9초</span><strong>활동 장면 이어 보기</strong></button></div>`,btn('닫기','close','secondary'),'fs-dialog fs-dialog-wide')
  }
  function photo(key,index){
    const l=lessons[key],s=l.scenes[index]
    if(index<0||index>1||!s)return
    dialog(s.name,`<div class="fs-photo-view">${figure(s.art,s.name)}<div class="fs-photo-counter"><button class="hy-btn secondary" data-act="st:photo:${key}:0" ${index===0?'disabled':''}>← 이전</button><span>사진 ${index+1} / 2</span><button class="hy-btn secondary" data-act="st:photo:${key}:1" ${index===1?'disabled':''}>다음 →</button></div><p>${esc(s.text)}</p><small>${yearDate(key)} · 가상 장면 삽화</small></div>`,btn('앨범으로','st:album:'+key,'secondary'),'fs-dialog fs-dialog-wide')
  }
  let timer,elapsed=0,playing=false,videoKey=''
  function stopVideo(){clearInterval(timer);timer=undefined;playing=false}
  function drawVideo(){
    const stage=document.querySelector('.fs-slide-stage')
    if(!stage||!stage.isConnected||!modal.open){stopVideo();return}
    const l=lessons[videoKey], i=Math.min(2,Math.floor(elapsed/3)),s=l.scenes[i]
    if(stage.dataset.frame!==String(i)){
      stage.innerHTML=figure(s.art,s.name)
      stage.dataset.frame=String(i)
      const caption=document.querySelector('.fs-slide-caption')
      caption.textContent=`${i+1} / 3 · ${s.name}`
    }
    document.querySelector('.fs-slide-progress').value=elapsed
    document.querySelector('.fs-slide-time').textContent=`0:${String(elapsed).padStart(2,'0')} / 0:09`
    const control=document.querySelector('[data-act="st:play"]')
    control.textContent=playing?'❚❚ 멈춤':elapsed===9?'▶ 다시 재생':'▶ 재생'
    control.setAttribute('aria-label',playing?'영상 시안 멈춤':elapsed===9?'영상 시안 다시 재생':'영상 시안 재생')
  }
  function toggleVideo(){
    if(playing){stopVideo();drawVideo();return}
    if(elapsed===9)elapsed=0
    playing=true
    drawVideo()
    timer=setInterval(()=>{
      elapsed=Math.min(9,elapsed+1)
      if(elapsed===9)stopVideo()
      drawVideo()
    },1000)
  }
  function video(key){
    stopVideo()
    elapsed=0;videoKey=key
    const l=lessons[key]
    dialog('활동 장면 이어 보기',`<div class="fs-photo-view"><div class="fs-slide-stage" data-frame="0">${figure(l.scenes[0].art,l.scenes[0].name)}</div><p aria-live="polite" class="fs-slide-caption">1 / 3 · ${esc(l.scenes[0].name)}</p><progress class="hy-progress fs-slide-progress" aria-label="재생 진행" value="0" max="9"></progress><div class="hy-split"><button type="button" class="hy-btn" data-act="st:play">▶ 재생</button><span class="fs-slide-time">0:00 / 0:09</span></div><small>가상의 활동 장면 3장을 3초 간격으로 이어 보는 무음 영상 시안입니다.</small></div>`,btn('앨범으로','st:album:'+key,'secondary'),'fs-dialog fs-dialog-wide')
  }
  function view(id){stopVideo();return id==='P03'?storyPage():id==='P04'?galleryPage():''}
  function act(value){
    const [,action,key,index]=value.split(':')
    if(action==='play'){toggleVideo();return}
    if(!lessons[key])return
    if(action==='story')storyDetail(key)
    else if(action==='album')album(key)
    else if(action==='photo')photo(key,Number(index))
    else if(action==='video')video(key)
    else if(action==='ask'&&currentRecord(key)){closeDialog();askTeacher(lessons[key].title)}
    else if(action==='practice'&&currentRecord(key)){closeDialog();openPractice(key)}
  }
  return {view,act,lessonIllustration:()=>art(isTeamTwo?'tabernacle':'welcome','11월 수업 교구 예시')}
})()
