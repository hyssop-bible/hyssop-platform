const $=selector=>document.querySelector(selector)
const $$=selector=>Array.from(document.querySelectorAll(selector))
const esc=str=>String(str??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(name,size=18)=>`<svg class="hy-icon" width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24">${ICONS[name]}</svg>`
const btn=(label,act,cls='',symbol='')=>`<button type="button" class="hy-btn ${cls}" data-act="${esc(act)}">${symbol?icon(symbol):''}${esc(label)}</button>`
const link=(id,label,cls='',symbol='')=>`<a class="hy-btn ${cls}" href="#${id}">${symbol?icon(symbol):''}${esc(label)}</a>`
const ib=(act,label,symbol,cls='')=>`<button type="button" data-act="${act}" aria-label="${esc(label)}" title="${esc(label)}" class="hy-iconbtn ${cls}">${icon(symbol,20)}</button>`
const badge=(tone,label)=>`<span class="hy-badge ${tone}">${esc(label)}</span>`
const txt=(act,label,arrow=false)=>`<button type="button" class="text-btn" data-act="${act}">${esc(label)}${arrow?icon('ChevronRight',15):''}</button>`
const more=(id,label='전체 보기')=>`<a class="text-btn" href="#${id}">${esc(label)}${icon('ChevronRight',15)}</a>`
const heading=(title,right='')=>`<div class="section-title"><h2>${esc(title)}</h2>${right}</div>`
const panel=(title,html,right='',cls='')=>`<section class="hy-panel hy-stack ${cls}">${heading(title,right)}${html}</section>`
const select=(id,label,items,value)=>`<select class="hy-input" id="${id}" aria-label="${esc(label)}">${items.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}" ${value===v?'selected':''}>${esc(t)}</option>`}).join('')}</select>`
const field=(label,input)=>`<label class="hy-field"><span>${esc(label)}</span>${input}</label>`
const row=(act,name,sub,sym='BookOpen',right='',cls='')=>`<button type="button" data-act="${act}" class="hy-item ${cls}"><i class="tile">${icon(sym,19)}</i><span><strong>${esc(name)}</strong>${sub?`<small>${esc(sub)}</small>`:''}</span>${right}${icon('ChevronRight',17)}</button>`
const hint=(text,ico='Info')=>`<p class="hint">${icon(ico,16)}<span>${esc(text)}</span></p>`
const empty=(label,action='')=>`<div class="empty">${icon('Inbox',26)}<p>${esc(label)}</p>${action}</div>`
const tabs=(pairs,active,group)=>`<div class="pills" role="group" aria-label="${esc(group)}">${pairs.map(([act,t])=>`<button type="button" aria-pressed="${act===active}" data-act="${act}">${esc(t)}</button>`).join('')}</div>`

const mainIds=Object.keys(PAGES).filter(k=>k.startsWith('T')&&!k.includes('-'))
const today='2026-12-08', lessonDay='2026-12-12'
const week=['일','월','화','수','목','금','토']
const dayOf=d=>new Date(d+'T12:00:00').getDay()
const fmt=(d,full=false)=>`${full?d.slice(0,4)+'년 ':''}${+d.slice(5,7)}월 ${+d.slice(8,10)}일 ${week[dayOf(d)]}${full?'요일':''}`
const modal=$('#modal')
let originFocus,toastTimer,route='T01'
function toast(message){
 const el=$('#toast')
 el.textContent=message
 if(modal.open)modal.append(el);else document.body.append(el)
 el.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400)
}
function dialog(title,html,buttons=btn('닫기','close','secondary'),style=''){
 if(!modal.open)originFocus=document.activeElement
 document.body.append($('#toast'))
 modal.className='hy-dialog '+style
 modal.innerHTML=`<div class="dialog-head"><h2 id="dlgTitle">${esc(title)}</h2>${ib('close','창 닫기','X')}</div><div class="dialog-body hy-stack">${html}</div>${buttons?`<div class="hy-row dialog-actions">${buttons}</div>`:''}`
 if(!studentOnly)platform.filter(modal)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('button')?.focus({preventScroll:true})
}
function closeDialog(){
 if(!modal.open)return
 document.body.append($('#toast'))
 modal.close()
 modal.replaceChildren()
 if(originFocus?.isConnected)originFocus.focus({preventScroll:true})
}
function go(id){
 closeDialog()
 if(!Object.hasOwn(PAGES,studentOnly?id:board.base(id))&&!(integrated&&!studentOnly&&classData.id('P')&&/^P01-letter~[a-f0-9]{32}$/.test(id)))return
 if(!studentOnly&&studentIds.includes(id)&&(auth.operator()||studentUI.previewing())){
  if(studentUI.previewing()&&access.allowed(id))studentUI.navigateStudent(id)
  return
 }
 if(location.hash==='#'+id)navigate()
 else location.hash=id
}
