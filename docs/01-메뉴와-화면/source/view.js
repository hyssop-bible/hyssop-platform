const {rows,spaces,steps}=model
const $=q=>document.querySelector(q)
const at=Object.fromEntries(rows.map(r=>[r.id,r]))
const heads=c=>rows.filter(r=>r.id[0]===c&&!r.id.includes('-'))
const children=id=>rows.filter(r=>r.id.startsWith(id+'-'))
const symbols={
 T:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14M5 9h4m-4 4h3"/>',
 P:'<path d="M2 11 12 3l10 8m-17-2v11h14V9m-7 8-3-3q-1-4 3-2 4-2 3 2Z"/>',
 S:'<path d="M12 21V10q-2-7-9-6 0 7 9 7m0 6q1-9 9-9 0 8-9 9M7 21h10"/>',
 A:'<path d="M12 2q4 3 9 4v5q0 7-9 11-9-4-9-11V6q5-1 9-4Zm-4 9 3 3 5-5"/>'
}
const symbol=k=>`<i class="icon"><svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7" fill="none" aria-hidden="true">${symbols[k]}</svg></i>`
const ln=(id,code=false)=>`<a class="chip" href="#${id}">${code?'<small>'+id+'</small> ':''}${at[id].name}</a>`
const arrow='<span class="arrow" aria-hidden="true">›</span>'
function overview(){
 return `<div class="opening"><div><p class="eyebrow">01　/　서비스 구조</p><h1>전체 메뉴 구성도</h1>
 <p>메뉴를 누르면 첫 화면과 주요 버튼, 다음에 열리는 화면을 확인할 수 있습니다.</p></div>
 <a href="#walk-0-0" class="cta">수업 한 회차 따라가기　→</a></div>
 <div class="hub"><span>우슬초 플랫폼</span></div>
 <div class="tree">${Object.entries(spaces).map(([c,[name,desc]])=>`<section class="branch ${c}"><div class="role">${symbol(c)}<h2>${name}</h2><small>${heads(c).length}개 메뉴</small></div><div class="items">${heads(c).map((r,i)=>`<a data-main href="#${r.id}"><small>${r.id}</small><b>${r.name}</b>${i===0?'<em>시작</em>':''}${arrow}</a>`).join('')}</div></section>`).join('')}</div>
 <section class="shared"><div><h3>교사와 부모님의 공동 게시판</h3><p>양쪽 메뉴와 홈에서 하나의 게시판을 이용해 같은 글과 댓글을 확인합니다.</p></div><div class="chips"><a class="chip" href="#T08">교사 · T08</a><span aria-hidden="true">↔</span><a class="chip" href="#P07">부모님 · P07</a></div></section>
 <p class="under">‘시작’은 해당 공간에 들어가면 처음 보이는 메뉴입니다. 네 공간의 전환은 설계 검토용입니다.</p>
 <section class="detailIndex"><h2>교사 메뉴 안에서 열리는 곳</h2><p>홈 카드, 목록, 필터와 상세 화면을 포함합니다. 같은 수업은 어디서 열어도 선택한 회차를 유지합니다.</p>
 <div class="table">${heads('T').filter(r=>children(r.id).length).map(r=>`<div class="tr"><a class="heading" href="#${r.id}">${r.name}${arrow}</a><div class="chips">${children(r.id).map(ch=>ln(ch.id)).join('')}</div></div>`).join('')}</div></section>
 <h2>업무 순서대로 확인하기</h2><div class="walks">${steps.map(([name,desc,ids],i)=>`<a href="#walk-${i}-0"><span>0${i+1}</span><div><b>${name}</b><p>${desc}</p></div>${arrow}</a>`).join('')}</div>`
}
function walkthrough(w,pos){
 const [name,desc,ids]=steps[w]
 return `<div class="tour"><div class="row"><b>${name}　${pos+1} / ${ids.length}</b><div class="tools">${pos?'<a href="#walk-'+w+'-'+(pos-1)+'">← 이전</a>':''}<a class="cta" href="${pos+1<ids.length?'#walk-'+w+'-'+(pos+1):'#map'}">${pos+1<ids.length?'다음 화면 →':'구성도로'}</a></div></div>
 <div class="crumbs">${ids.map((id,i)=>`<a href="#walk-${w}-${i}" ${pos===i?'aria-current="step"':''}>${spaces[id[0]][0]} · ${at[id].name}</a>`).join(arrow)}</div></div>`
}
function screen(r){
 const id=r.id,c=id[0],root=id.split('-')[0],kids=children(root)
 const rail=`<nav class="rail" aria-label="${spaces[c][0]} 메뉴"><a class="back" href="#map">← 전체 구성도</a>
 <div class="role">${symbol(c)}<b>${spaces[c][0]} 공간</b></div>
 ${heads(c).map(m=>`<a class="nav ${m.id===root?'active':''}" href="#${m.id}">${m.name}${arrow}</a>${m.id===root&&kids.length?'<div class="subs">'+kids.map(k=>`<a href="#${k.id}" class="${id===k.id?'active':''}">${k.name}</a>`).join('')+'</div>':''}`).join('')}</nav>`
 return `<div class="desk ${c}">${rail}<div class="sheet"><div class="crumbs"><a href="#map">전체</a>${arrow}<a href="#${c}01">${spaces[c][0]} 공간</a>${root!==id?arrow+'<a href="#'+root+'">'+at[root].name+'</a>':''}${arrow}<span>${id}</span></div>
 <div class="row title"><h1>${r.name}</h1><em>${r.kind}</em></div><p class="goal">${r.goal}</p>
 ${kids.length?`<div class="kids"><b>${at[root].name} 안에서</b><div class="chips">${kids.map(k=>k.id===id?`<strong class="chip">${k.name}</strong>`:ln(k.id)).join('')}</div></div>`:''}
 <h3>처음 보이는 화면</h3><p>${r.screen}</p>
 <section class="wire"><div class="wiretop"><b>${spaces[c][0]}　 /　 ${r.name}</b><small>화면 구성 예시</small></div>
 <div class="blocks">${r.blocks.map(([t,a,b],i)=>`<div class="block"><small>0${i+1}</small><b>${t}</b><span>${a}</span><span>${b}</span></div>`).join('')}</div>
 <div class="effect"><button class="cta" aria-controls="effecttext" id="effect" aria-expanded="false">${r.action}<span aria-hidden="true"> ↗</span></button><div id="effecttext"><small>누르면 어떻게 되나요?</small><p>${r.result}</p></div></div>
 <div class="sim" hidden><b>동작 후 살펴볼 화면</b><div class="chips">${r.next.map(i=>ln(i,true)).join('')}</div></div></section>
 <div class="rules"><div><h4>내용이 없을 때</h4><p>${r.empty}</p></div><div><h4>운영 원칙</h4><p>${r.rule}</p></div></div>
 <h3>연결되는 화면</h3><div class="links">${r.next.map(i=>`<a href="#${i}"><small>${spaces[i[0]][0]} · ${i}</small><b>${at[i].name}　→</b></a>`).join('')}</div>
 <p class="under">설계 검토용 예시입니다. 버튼을 누르면 동작 설명과 연결 화면을 확인할 수 있습니다. 내용이 저장되거나 전송되지 않습니다.</p>
 </div></div>`
}
function view(){
 const hash=location.hash.slice(1),m=/^walk-(\d+)-(\d+)$/.exec(hash)
 const r=at[m?steps[+m[1]]?.[2]?.[+m[2]]:hash]
 const valid=r&&Object.hasOwn(r,'id')
 $('#app').innerHTML=valid?(m?walkthrough(+m[1],+m[2]):'')+screen(r):overview()
 document.title=(valid?r.name:'전체 메뉴 구성도')+' · 우슬초'
 if(valid)$('#effect').onclick=e=>{
 const el=e.currentTarget,show=el.getAttribute('aria-expanded')!=='true'
 el.setAttribute('aria-expanded',show);$('.sim').hidden=!show;$('.effect').classList.toggle('selected',show)
 if(show)$('.sim').scrollIntoView({block:'nearest'})
 }
 window.scrollTo(0,0)
}
const search=$('#dialog')
function lookup(){
 const q=$('#query').value.trim().toLowerCase().replace(/\s/g,'')
 const matched=rows.filter(r=>[spaces[r.id[0]][0],r.id,r.name,r.goal,r.screen,...r.blocks.flat(),r.action].join(' ').replace(/\s/g,'').toLowerCase().includes(q))
 $('#results').innerHTML=matched.map(r=>`<a href="#${r.id}"><small>${spaces[r.id[0]][0]} · ${r.id}</small><b>${r.name}</b>${arrow}</a>`).join('')||'<p>다른 주제나 메뉴 이름으로 찾아보세요.</p>'
}
function find(){$('#query').value='';lookup();search.showModal();$('#query').focus()}
$('#find').onclick=find;$('#hide').onclick=()=>search.close();$('#query').oninput=lookup
$('#results').onclick=e=>{if(e.target.closest('a'))search.close()}
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!search.open)find()}if(e.key==='Enter'&&!e.isComposing&&e.target===$('#query'))$('#results a')?.click()})
window.addEventListener('hashchange',view);view()
