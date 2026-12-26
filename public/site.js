const menu = document.querySelector('nav')
const toggle = document.querySelector('.toggle')
const languages = document.querySelector('.languages')
const summary = languages.querySelector('summary')
const copy = document.querySelector('.copy-email')

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  menu.classList.toggle('open',open)
  if (open) languages.open=false
}

toggle.addEventListener('click',()=>{
  const open = !menu.classList.contains('open')
  setMenu(open)
  if (open) menu.querySelector('a').focus()
})
document.addEventListener('click', event=>{
  if (!toggle.contains(event.target)) setMenu(false)
  if (!languages.contains(event.target)) languages.open=false
})
document.addEventListener('keydown',event=>{
  if (event.key !== 'Escape') return
  if (languages.open) {
    languages.open=false
    summary.focus()
  }
  if (menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin',event=>{
  if (!languages.contains(event.target)) languages.open=false
  if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false)
})
matchMedia('(max-width:970px)').addEventListener('change',()=>setMenu(false))

let reset
copy?.addEventListener('click',async()=>{
  const label = copy.nextElementSibling
  const email = copy.previousElementSibling
  clearTimeout(reset)
  try {
    await navigator.clipboard.writeText(email.textContent)
    label.textContent=copy.dataset.done
  } catch {
    const range=document.createRange()
    range.selectNodeContents(email)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    label.textContent=copy.dataset.fail
  }
  reset=setTimeout(()=>label.textContent='',3000)
})

// Move the landscape subtly with the scroll position on large screens.
const sky=document.querySelector('.sky img')
const motion=matchMedia('(min-width:971px) and (prefers-reduced-motion:no-preference)')
if (sky) {
  let busy=false
  function scrollScene() {
    if (busy) return
    busy=true
    requestAnimationFrame(()=>{
      const y=Math.max(0,Math.min(760,window.scrollY))
      sky.style.translate = motion.matches ? '0 '+(y*0.12)+'px' : ''
      busy=false
    })
  }
  addEventListener('scroll',scrollScene,{passive:true})
  motion.addEventListener('change',scrollScene)
  scrollScene()
}
