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

// Keep search on this device. Search results are real localized links, including
// deep links to individual questions and product sections.
const finder=document.querySelector('#finder')
const findButton=document.querySelector('.find')
const input=finder.querySelector('input')
const results=Array.from(finder.querySelectorAll('.matches a'))
const resultLabel=finder.querySelector('.find-label')
const suggestions=resultLabel.textContent
const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const index=results.map(a=>normalize(a.textContent.replace(a.querySelector('small').textContent,' ')+ ' ' +a.querySelector('small').textContent+' '+a.dataset.keywords))
function search() {
  const query=normalize(input.value)
  const words=query.split(' ')
  let count=0
  results.forEach((a,k)=>{
    a.hidden=query?!words.every(word=>index[k].includes(word)):k>=6
    if(!a.hidden) count++
  })
  resultLabel.textContent=!query?suggestions:count?resultLabel.dataset.label+' ('+count+')':resultLabel.dataset.empty
}
if(typeof finder.showModal==='function') {
  findButton.hidden=false
  function openFinder(){
    setMenu(false)
    languages.open=false
    input.value=''
    search()
    finder.showModal()
    input.focus()
  }
  findButton.addEventListener('click',openFinder)
  input.addEventListener('input',search)
  input.addEventListener('keydown',event=>{
    if(event.isComposing)return
    const first=results.find(a=>!a.hidden)
    if(event.key==='Enter') first?.click()
    if(event.key==='ArrowDown'){event.preventDefault(); first?.focus()}
  })
  finder.querySelector('button').addEventListener('click',()=>finder.close())
  finder.addEventListener('click',event=>{
    if(event.target===finder||event.target.closest('a')) finder.close()
  })
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
      event.preventDefault()
      if(finder.open) finder.close()
      else openFinder()
    }
  })
}

const filters=document.querySelector('.filters')
if(filters) {
  const options=filters.querySelectorAll('button')
  const topics=document.querySelectorAll('[data-topic]')
  const show=selected=>{
    for(const button of options)button.setAttribute('aria-pressed',String(button===selected))
    for(const item of topics)item.hidden=selected.dataset.filter!=='-1'&&item.dataset.topic!==selected.dataset.filter
  }
  filters.hidden=false
  for(const option of options) option.addEventListener('click',()=>show(option))
  function openQuestion(){
    const question=document.getElementById(location.hash.slice(1))
    if(!question?.matches('.answers details')) return
    if(question.hidden)show(options[0])
    question.open=true
    question.scrollIntoView({block:'start',behavior:'instant'})
    question.querySelector('summary').focus({preventScroll:true})
  }
  openQuestion()
  window.addEventListener('hashchange',openQuestion)
  finder.addEventListener('click',event=>{
    const link=event.target.closest('a')
    if(link?.hash&&link.href===location.href)openQuestion()
  })
}

const share=document.querySelector('.share')
share?.addEventListener('click',async()=>{
  const address=location.origin+location.pathname
  const status=share.nextElementSibling
  try{
    await navigator.clipboard.writeText(address)
    status.textContent=share.dataset.copied
  }catch{
    status.textContent=address
    const range=document.createRange()
    range.selectNodeContents(status)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
  }
})

// A small number of compositor-animated points in the sky, with the same
// pause and off-screen behavior as the water.
if(scene){
  const stars=scene.querySelector('.starlight')
  const group=document.createDocumentFragment()
  for(let k=1;k<=38;k++){
    const star=document.createElement('i')
    star.style.left=(k*39.19%98)+'%'
    star.style.top=(k*16.7%53)+'%'
    star.style.animationDelay=-(k*1.74%8)+'s'
    star.style.animationDuration=(6+k%5)+'s'
    group.appendChild(star)
  }
  stars.appendChild(group)
}

// The account API returns display data only. The access grant stays in an HTTP-only cookie.
const center=document.querySelector('[data-account]')
if(center){
  const el=id=>document.getElementById(id)
  const language=document.documentElement.lang
  const status=el('pass-state')
  const canvas=el('pass-qr')
  const ctx=canvas.getContext('2d')
  async function call(action=''){
    const response=await fetch('/api/account/'+(action?'?'+action+'=1&lang='+language:''),{
      method:action?'POST':'GET',headers:{'X-Tavort':'account'},cache:'no-store',mode:'same-origin',redirect:'follow'
    })
    if(!response.ok)throw Error()
    return response.json()
  }
  function render(profile){
    el('pass-start').hidden=Boolean(profile)
    el('pass-actions').hidden=!profile
    el('pass-name').textContent=profile?.name||center.querySelector('.eyebrow').textContent
    el('pass-number').textContent=profile?.id||'TV •••• •••• •••• ••••'
    canvas.hidden=!profile
    ctx.fillStyle='#fff'
    ctx.fillRect(0,0,264,264)
    if(!profile)return
    ctx.fillStyle='#0b0921'
    profile.qr.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}))
  }
  async function refresh(){
    try{
      const {profile}=await call()
      render(profile)
      status.textContent=new URLSearchParams(location.search).has('retry')?center.dataset.retry:''
    }catch{render(null);status.textContent=center.dataset.error}
  }
  el('register').onclick=el('signin').onclick=async event=>{
    const button=event.currentTarget
    button.disabled=true
    status.textContent=''
    try{
      const {url}=await call(button.id==='register'?'register':'start')
      const dest=new URL(url)
      if(dest.origin!=='https://www.numelixa.com'||dest.pathname!=='/tavort/identity')throw Error()
      location.assign(dest.href)
    }catch{status.textContent=center.dataset.error}
    finally{button.disabled=false}
  }
  el('logout').onclick=async()=>{
    render(null)
    try{await call('logout');status.textContent=''}catch{status.textContent=center.dataset.error}
  }
  el('copy-id').onclick=async()=>{
    const id=el('pass-number').textContent
    try{await navigator.clipboard.writeText(id);status.textContent=center.dataset.done}
    catch{status.textContent=id}
  }
  el('save-qr').onclick=()=>{
    const a=document.createElement('a')
    a.href=canvas.toDataURL()
    a.download='Tavort-ID.png'
    a.click()
  }
  window.addEventListener('pagehide',()=>render(null))
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
  refresh()
}

