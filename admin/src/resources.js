const resourceAdmin=(()=>{
  const purposes=[
    ['team','수업용 보관'],
    ['family','가정 공유'],
    ['external','외부 게시']
  ]
  const states=[['approved','승인'],['pending','검토 대기'],['stopped','공개 중단']]
  const stateText=Object.fromEntries(states)
  const audiences=[['draft','개인 초안'],['team','담당 팀'],['teachers','전체 교사']]
  const audienceText=Object.fromEntries(audiences)
  const consents=[['agreed','동의 확인'],['unknown','미확인'],['withdrawn','철회']]
  const consentText=Object.fromEntries(consents)
  const familyNames=['A','B']
  const mediaKinds=['사진','활동 영상']
  const defaultPermissions=(team='approved',family='pending')=>({team,family,external:'pending'})
  const baseFiles=files.map(f=>({
    key:String(f.id),name:f.name,type:f.type,session:sessions[f.session].name,version:f.version,
    source:f.source,team:sessions[f.session].team,audience:sessions[f.session].team==='2팀'?'teachers':'team',permissions:defaultPermissions('approved',f.id===2?'approved':'pending'),
    history:['시안 초기값 · 수업용 보관'+(f.id===2?' 및 가정 공유':'')+' 승인']
  }))
  const meetingResource={
    key:'meeting',name:'12월 16일 교사 회의 자료',type:'회의 자료',session:'12월 16일 교사 회의',
    version:'검토본',source:'원본 연결 확인 필요',audience:'team',permissions:defaultPermissions(),
    history:['시안 초기값 · 수업용 보관 승인, 원본 연결 확인 대기']
  }
  const media=familyNames.flatMap(family=>mediaKinds.map((kind,i)=>{
    const status={team:'agreed',family:'agreed',external:'unknown'}
    return {
      key:'family'+family+i,name:'가정 '+family+' · '+kind,type:i?'영상':'사진',family,
      session:'가정 활동 앨범',version:'시안',source:'부모님 공간 가상 자료',
      audience:'team',permissions:defaultPermissions('approved','approved'),
      consent:status,
      confirmed:{team:'2026-12-08',family:'2026-12-08',external:''},
      consentEnd:{team:'',family:'',external:''},
      evidence:{team:'시안 초기 동의',family:'시안 초기 동의',external:''},
      followUp:{team:false,family:false,external:false},
      history:['시안 초기값 · 수업용 보관 및 해당 가정 공유 승인']
    }
  }))
  const resources=[...baseFiles,meetingResource,...media]
  let sessionFilter='all',typeFilter='all',consentFilter='all'
  const byKey=key=>resources.find(r=>r.key===key)
  const currentDay=()=>today
  const consentValid=(r,p)=>!r.consent||r.consent[p]==='agreed'&&(!r.consentEnd[p]||r.consentEnd[p]>=currentDay())
  const canUse=(r,p)=>!!r&&r.permissions[p]==='approved'&&consentValid(r,p)&&(p!=='team'||r.audience!=='draft')
  const teacherFile=i=>{
    const item=byKey(String(i))
    return canUse(item,'team')&&(item.audience==='teachers'||['1팀','공동'].includes(item.team))
  }
  const drawing=()=>canUse(byKey('2'),'family')
  const meeting=()=>canUse(meetingResource,'team')
  const activity=kind=>kind==='pick'?teacherFile(2):kind==='trace'?teacherFile(3):true
  const album=(key='A')=>media.filter(r=>r.family===key).length>0&&media.filter(r=>r.family===key).every(r=>canUse(r,'family'))
  const stateFor=(r,p)=>!consentValid(r,p)&&r.permissions[p]==='approved'?'동의 확인 필요':p==='team'&&r.audience==='draft'&&r.permissions[p]==='approved'?'개인 초안':stateText[r.permissions[p]]
  const validBadge=(r,p)=>badge(canUse(r,p)?'success':r.permissions[p]==='stopped'?'error':'notice',stateFor(r,p))
  const filter=(id,label,options,value)=>field(label,select(id,label,options,value).replace('<select ','<select data-ar="'+id+'" '))
  const rowButton=(label,act)=>btn(label,'ar:'+act,'secondary')
  const update=(message)=>{
    adminLog(message)
    closeDialog()
    render()
    toast('변경을 반영했습니다.')
  }
  const formatNote=message=>'<p class="ar-note">'+esc(message)+'</p>'
  const fieldSelect=(id,label,choices,value)=>field(label,select(id,label,choices,value))
  const historyList=r=>'<ul class="ar-history">'+r.history.slice().reverse().map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul>'
  function table(cols,rows,emptyText,cls=''){
    if(!rows.length)return '<p class="ar-empty">'+esc(emptyText)+'</p>'
    return '<div class="ar-table-wrap"><table class="ar-table '+cls+'"><thead><tr>'+cols.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'
  }
  const cell=(title,html)=>'<td data-label="'+esc(title)+'">'+html+'</td>'
  const nameCell=r=>'<strong>'+esc(r.name)+'</strong><small>'+esc(r.type)+' · '+esc(r.version)+'</small>'
  const liveScopes=r=>['team','family','external'].filter(p=>canUse(r,p)).map(p=>p==='team'?(r.audience==='teachers'?'전체 교사':'담당 팀'):p==='family'?(r.family?'가정 '+r.family:'가정 공유'):'외부 게시')
  function resourcePage(){
    const sessionsInList=[...new Set(resources.map(r=>r.session))]
    const types=[...new Set(resources.map(r=>r.type))]
    const shown=resources.filter(r=>(sessionFilter==='all'||r.session===sessionFilter)&&(typeFilter==='all'||r.type===typeFilter))
    const rows=shown.map(r=>'<tr>'+
      cell('자료명',nameCell(r))+
      cell('회차',esc(r.session)+(r.team?'<small>'+esc(r.team)+'</small>':''))+
      cell('공개 대상',liveScopes(r).map(esc).join(' · ')||'개인 초안 / 공개 없음')+
      cell('승인 상태','<div class="ar-status-group">'+purposes.map(([p,t])=>'<span><span>'+esc(t)+'</span>'+validBadge(r,p)+'</span>').join('')+'</div>')+
      cell('검토',rowButton('공개 범위 검토','resource:'+r.key))+'</tr>')
    return '<div class="ar-page"><div class="ar-filter">'+
      filter('ar-session','회차',[['all','전체 회차'],...sessionsInList],sessionFilter)+
      filter('ar-type','자료 유형',[['all','전체 유형'],...types],typeFilter)+'</div>'+
      '<section><div class="ar-section-head"><h2>자료 목록 <span>'+shown.length+'건</span></h2><small>수업용 보관 · 가정 공유 · 외부 게시 별도 승인</small></div>'+
      table(['자료명','회차','공개 대상','승인 상태','검토'],rows,'조건에 맞는 자료가 없습니다.','ar-resources')+'</section></div>'
  }
  function reviewResource(key){
    const r=byKey(key)
    if(!r)return
    dialog('공개 범위 검토','<div class="ar-detail">'+
      '<h3>'+esc(r.name)+'</h3><dl class="ar-facts"><dt>회차</dt><dd>'+esc(r.session)+'</dd><dt>버전</dt><dd>'+esc(r.version)+'</dd><dt>보관 위치</dt><dd>'+esc(r.source)+'</dd></dl>'+
      fieldSelect('ar-audience','수업 자료 열람 대상',audiences,r.audience)+
      '<h3>사용 목적별 승인</h3><div class="ar-purpose-fields">'+purposes.map(([p,t])=>fieldSelect('ar-r-'+p,t,states,r.permissions[p])+(r.consent&&!consentValid(r,p)?'<small>'+esc(t)+' 동의 미확인 또는 철회 · 해당 목적의 공유가 제한됩니다.</small>':'')).join('')+'</div>'+
      (r.family?formatNote('가정 공유 대상은 가정 '+r.family+'입니다. 동의 상태는 사진과 영상 동의에서 확인할 수 있습니다.'):formatNote('학생 활동과 교사 열람에 승인 조건을 적용합니다.'))+
      field('검토 근거','<textarea class="hy-input" id="ar-basis" placeholder="승인 또는 공개 변경의 근거"></textarea>')+
      '<h3>검토 이력</h3>'+historyList(r)+'</div>',
      btn('취소','close','secondary')+btn('변경 저장','ar:save-resource:'+key),'ar-dialog')
  }
  function saveResource(key){
    const r=byKey(key)
    if(!r)return
    const audience=$('#ar-audience').value
    const values=Object.fromEntries(purposes.map(([p])=>[p,$('#ar-r-'+p).value]))
    const basis=$('#ar-basis').value.trim()
    if(audience===r.audience&&purposes.every(([p])=>r.permissions[p]===values[p])&&!basis){
      closeDialog()
      return
    }
    const changes=purposes.filter(([p])=>r.permissions[p]!==values[p]).map(([p,t])=>t+' '+stateText[values[p]])
    if(r.audience!==audience)changes.unshift('열람 대상 '+audienceText[audience])
    r.audience=audience
    r.permissions=values
    r.history.push([currentDay(),changes.join(' / '),basis||'시안에서 공개 조건 변경'].filter(Boolean).join(' · '))
    update(r.name+' 공개 범위 변경')
  }
  const needsReview=r=>purposes.some(([p])=>!consentValid(r,p))
  const needsAction=(r,p)=>r.consent[p]==='withdrawn'&&!r.followUp[p]
  function consentPage(){
    const reviewCount=media.reduce((n,r)=>n+purposes.filter(([p])=>!consentValid(r,p)).length,0)
    const actions=media.reduce((n,r)=>n+purposes.filter(([p])=>needsAction(r,p)).length,0)
    const shown=media.filter(r=>consentFilter==='all'||(consentFilter==='review'?needsReview(r):purposes.some(([p])=>r.consent[p]==='withdrawn')))
    const rows=shown.map(r=>'<tr>'+
      cell('자료명',nameCell(r))+
      cell('동의 및 확인일','<div class="ar-consent-status">'+purposes.map(([p,t])=>'<div><span>'+esc(t)+'</span><span>'+badge(consentValid(r,p)?'success':r.consent[p]==='withdrawn'?'error':'notice',r.consent[p]==='agreed'&&!consentValid(r,p)?'기간 만료':consentText[r.consent[p]])+'<small>'+esc(r.confirmed[p]||'확인일 없음')+'</small></span></div>').join('')+'</div>')+
      cell('현재 공개 범위',liveScopes(r).map(esc).join(' · ')||'공개 없음')+
      cell('후속 조치',purposes.some(([p])=>needsAction(r,p))?badge('notice','철회 조치 필요'):esc(purposes.some(([p])=>r.followUp[p])?'조치 확인':'—'))+
      cell('검토',rowButton('동의 상태 검토','consent:'+r.key))+'</tr>')
    return '<div class="ar-page"><section class="ar-overview"><div><span>동의 확인 필요</span><strong>'+reviewCount+'<small>건</small></strong></div><div><span>철회 후속 조치 필요</span><strong>'+actions+'<small>건</small></strong></div><div><span>검토 자료</span><strong>'+media.length+'<small>건</small></strong></div></section>'+
      '<section><div class="ar-section-head"><h2>자료별 동의</h2>'+filter('ar-consent-filter','동의 상태',[['all','전체'],['review','확인 필요'],['withdrawn','철회 포함']],consentFilter)+'</div>'+
      table(['자료명','동의 및 확인일','현재 공개 범위','후속 조치','검토'],rows,'조건에 맞는 동의 자료가 없습니다.','ar-consents')+
      '<p class="ar-note">가정 A와 B의 앨범에 적용되는 가상 동의 기록입니다.</p></section></div>'
  }
  function reviewConsent(key){
    const r=byKey(key)
    if(!r?.consent)return
    const details=purposes.map(([p,t])=>'<fieldset class="ar-purpose"><legend>'+esc(t)+'</legend>'+
      fieldSelect('ar-c-'+p,'동의 상태',consents,r.consent[p])+
      '<div class="ar-dates">'+
      field('확인일','<input class="hy-input" id="ar-date-'+p+'" type="date" value="'+esc(r.confirmed[p])+'">')+
      field('허용 기간 종료일 (선택)','<input class="hy-input" id="ar-end-'+p+'" type="date" value="'+esc(r.consentEnd[p])+'">')+'</div>'+
      field('동의 근거','<input class="hy-input" id="ar-note-'+p+'" value="'+esc(r.evidence[p])+'" placeholder="확인한 근거를 기록해 주세요">')+
      (r.consent[p]==='withdrawn'?'<label class="hy-choice"><input id="ar-follow-'+p+'" type="checkbox" '+(r.followUp[p]?'checked':'')+'><span>기존 공유 자료의 후속 조치 확인</span></label>':'')+
      '</fieldset>').join('')
    dialog('동의 상태 검토','<div class="ar-detail"><h3>'+esc(r.name)+'</h3>'+
      formatNote('가정 공유 대상은 가정 '+r.family+'입니다. 동의를 철회하면 해당 목적의 열람을 중단하고 기존 공유 자료의 후속 조치가 필요합니다.')+
      details+'<h3>검토 이력</h3>'+historyList(r)+'</div>',
      btn('취소','close','secondary')+btn('동의 기록 저장','ar:save-consent:'+key),'ar-dialog')
  }
  function saveConsent(key){
    const r=byKey(key)
    if(!r?.consent)return
    const next=purposes.map(([p,t])=>({
      p,t,status:$('#ar-c-'+p).value,date:$('#ar-date-'+p).value,end:$('#ar-end-'+p).value,
      evidence:$('#ar-note-'+p).value.trim(),follow:!!$('#ar-follow-'+p)?.checked
    }))
    for(const v of next){
      if(v.status==='agreed'&&(!v.date||!v.evidence)){toast(v.t+'의 확인일과 동의 근거를 입력해 주세요.');return}
      if(v.date&&v.end&&v.end<v.date){toast('허용 기간 종료일을 확인해 주세요.');return}
    }
    const changes=next.filter(v=>r.consent[v.p]!==v.status).map(v=>v.t+' '+consentText[v.status])
    next.forEach(v=>{
      const wasWithdrawn=r.consent[v.p]==='withdrawn'
      if(v.status==='withdrawn'){
        r.followUp[v.p]=wasWithdrawn&&v.follow
        r.permissions[v.p]='stopped'
      }else r.followUp[v.p]=false
      r.consent[v.p]=v.status
      r.confirmed[v.p]=v.date
      r.consentEnd[v.p]=v.end
      r.evidence[v.p]=v.evidence
    })
    r.history.push(currentDay()+' · '+(changes.join(' / ')||'목적별 동의 기록 수정'))
    update(r.name+' 동의 상태 변경')
  }
  function view(id){return id==='A04'?resourcePage():id==='A05'?consentPage():''}
  function act(action){
    const [,method,key]=action.split(':')
    if(method==='resource')reviewResource(key)
    else if(method==='save-resource')saveResource(key)
    else if(method==='consent')reviewConsent(key)
    else if(method==='save-consent')saveConsent(key)
  }
  function change(el){
    const id=el.dataset.ar
    if(id==='ar-session')sessionFilter=el.value
    else if(id==='ar-type')typeFilter=el.value
    else if(id==='ar-consent-filter')consentFilter=el.value
    else return
    render()
    $('#'+id)?.focus({preventScroll:true})
  }
  function exportState(){
    return {
      resources:resources.map(({key,audience,permissions,consent,confirmed,consentEnd,evidence,followUp,history})=>({
        key,audience,permissions,consent,confirmed,consentEnd,evidence,followUp,history:history.slice(-100)
      }))
    }
  }
  function restoreState(saved){
    if(!Array.isArray(saved?.resources))return
    for(const row of resources){
      const s=saved.resources.find(x=>x?.key===row.key)
      if(!s)continue
      if(Object.hasOwn(audienceText,s.audience))row.audience=s.audience
      for(const [purpose] of purposes){
        if(Object.hasOwn(stateText,s.permissions?.[purpose]))row.permissions[purpose]=s.permissions[purpose]
        if(!row.consent)continue
        if(Object.hasOwn(consentText,s.consent?.[purpose]))row.consent[purpose]=s.consent[purpose]
        for(const k of ['confirmed','consentEnd','evidence','followUp'])
          if(typeof s[k]?.[purpose]===typeof row[k][purpose])row[k][purpose]=s[k][purpose]
      }
      if(Array.isArray(s.history))row.history=s.history.filter(x=>typeof x==='string').slice(-100)
    }
  }
  return {view,act,change,teacherFile,album,activity,drawing,meeting,exportState,restoreState}
})()
