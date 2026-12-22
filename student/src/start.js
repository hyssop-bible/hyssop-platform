function render(){studentUI.draw()}
function navigate(){
 const key=location.hash.slice(1)
 studentUI.navigateStudent(studentIds.includes(key)?key:ENTRY)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b)return b.dataset.act==='close'?closeDialog():studentUI.act(b.dataset.act,b)
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 e.preventDefault()
 const id=a.hash.slice(1)
 if(id==='main')$('#main').focus()
 else go(id)
})
modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()})
window.addEventListener('hashchange',navigate)
navigate()
