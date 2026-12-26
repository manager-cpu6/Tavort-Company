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

// Keep each displayed mark and its download in sync.
const variants = document.querySelectorAll('[data-variant]')
for (const choice of variants) {
  choice.addEventListener('click',()=>{
    for (const option of variants) option.setAttribute('aria-pressed',String(option===choice))
    for (const item of document.querySelectorAll('[data-asset]')) {
      const path='/assets/'+item.dataset.asset+choice.dataset.variant+'.svg'
      item.querySelector('img').src=path
      item.querySelector('a').href=path
      item.querySelector('.sample').classList.toggle('dark',choice.dataset.variant==='-white')
    }
  })
}
for (const swatch of document.querySelectorAll('[data-color]')) {
  swatch.addEventListener('click', async()=>{
    const message=document.querySelector('.feedback')
    const hex=swatch.dataset.color
    try {
      await navigator.clipboard.writeText(hex)
      message.textContent=message.dataset.done+' · '+hex
    } catch {
      message.textContent=hex
      const range=document.createRange()
      range.selectNodeContents(message)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  })
}

// Refract only the water below the floating emblem. The static artwork stays
// visible before decoding, when reduced motion is preferred and without JS.
function animateWater(scene) {
  const image=scene.querySelector('.sky img')
  const canvas=scene.querySelector('canvas')
  const button=scene.querySelector('.motion')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const ctx=canvas.getContext('2d',{alpha:false})
  if (!ctx) return

  const width=image.naturalWidth
  const height=Math.floor(image.naturalHeight/4)
  canvas.width=width
  canvas.height=height
  const start=image.naturalHeight-height
  let enabled=!reduced.matches, visible=false
  let frame=0, previous=0, elapsed=0

  function paint(time) {
    for (let y=0; y<height; y+=2) {
      const depth=y/height
      const wave=Math.sin(y*.21-time*1.7)+.55*Math.sin(y*.65+time*2.4)
      const drift=depth*(wave*5+Math.sin(y*.09-time)*7)
      const lift=depth*2*Math.sin(y*.17-time*1.4)
      const sourceY=Math.min(image.naturalHeight-2,start+y+lift)
      ctx.drawImage(image,0,sourceY,width,2,drift-14,y,width+28,2)
    }
  }
  function tick(now) {
    const dt=now-previous
    if (dt>=1000/25) {
      elapsed+=Math.min(dt,100)/1000
      paint(elapsed)
      previous=now
    }
    frame=requestAnimationFrame(tick)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    const active=enabled && visible && !document.hidden
    scene.classList.toggle('playing',active)
    button.dataset.playing=String(enabled)
    button.setAttribute('aria-label',enabled?button.dataset.stop:button.dataset.start)
    button.title=button.getAttribute('aria-label')
    if (active) frame=requestAnimationFrame(tick)
  }
  paint(0)
  button.hidden=false
  button.addEventListener('click',()=>{enabled=!enabled;refresh()})
  reduced.addEventListener('change',()=>{enabled=!reduced.matches;refresh()})
  document.addEventListener('visibilitychange',refresh)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    refresh()
  }).observe(scene)
  refresh()
}

const scene=document.querySelector('.hero')
if (scene) {
  scene.querySelector('.sky img').decode().then(()=>animateWater(scene)).catch(()=>{
    scene.querySelector('canvas').hidden=true
  })
}
