;(function(){
 const root=document.querySelector('[data-shop]')
 if(!root)return
 const l=JSON.parse(root.dataset.labels), lang=document.documentElement.lang
 const find=sel=>root.querySelector(sel), list=find('.shelves'), cards=Array.from(list.children), search=find('input'), order=find('select'), notice=find('#notice'),retry=find('#retry-shop')
 const dialog=find('#providers'),entry=document.querySelector('#enter-store')
 let pending=''
 if(dialog&&entry){
  entry.onclick=()=>{pending='';dialog.showModal()}
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.querySelectorAll('[data-login]').forEach(b=>b.onclick=async()=>{
   b.disabled=true
   try{
    const query=new URLSearchParams({[b.dataset.login]:'1',lang,return:'store',page:detail&&cards[0]?(valid(cards[0].id)?view+cards[0].id:'apps/'+cards[0].id):creator&&valid(id)?view+id:location.pathname.split('/').filter(x=>x&&!['so','ar'].includes(x)).join('/')})
    const r=await fetch('/api/account?'+query,{method:'POST',headers:{'X-Tavort':'account'}})
    const url=new URL((await r.json()).url)
    if(!r.ok||url.origin!=='https://www.numelixa.com'||url.pathname!=='/tavort/identity')throw Error()
    if(pending)sessionStorage.setItem('tv-store',pending)
    location.assign(url.href)
   }catch{dialog.querySelector('[role=alert]').textContent=l[22]}
   finally{b.disabled=false}
  })
 }
 const view=root.dataset.view,params=new URLSearchParams(location.search)
 const id=params.get('id'),valid=id=>typeof id==='string'&&/^[\w-]{43}$/.test(id)
 const home=view==='discover',detail=view==='app/',creator=view==='publisher/'
 if(home){
  const bar=document.createElement('div')
  bar.className='browse-controls'
  list.classList.add('swipe')
  for(const [label,delta] of [['Previous apps',-1],['Next apps',1],['Grid',0]]){
   const b=document.createElement('button')
   b.type='button';b.textContent=delta<0?'←':delta?'→':label
   b.setAttribute('aria-label',label)
   b.onclick=()=>{
    if(delta)list.scrollBy({left:delta*(document.dir==='rtl'?-1:1)*list.clientWidth*.86,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    else{
     const swipe=list.classList.toggle('swipe')
     b.textContent=swipe?'Grid':'Swipe'
     b.setAttribute('aria-label',b.textContent)
     for(const btn of bar.children)if(btn!==b)btn.hidden=!swipe
    }
   }
   bar.append(b)
  }
  list.before(bar)
 }
 const library=['discover','apps/','app/','publisher/'].includes(view)
 const full=root.classList.contains('detail'),savedOnly=view==='apps/'&&params.get('saved')==='1'
 const bookmarks=new Set()
 try{for(const key of JSON.parse(localStorage.getItem('tv-library')||'[]'))bookmarks.add(key)}catch{}
 if(view==='apps/'){
  if(['recent','name','top'].includes(params.get('sort')))order.value=params.get('sort')
 }
 const firstParty=[['numelixa','Numelixa','numelixa-app','Communication'],['dl-tavort','DL-Tavort','dl-tavort','Media']]
 const appLink=v=>'/app/?id='+encodeURIComponent(v.packageName||v.app)
 const normalize=v=>{
  const found=firstParty.findIndex(([key])=>key===v.app)
  if(found===-1)return valid(v.app)&&valid(v.publisherId)?v:null
  const [app,name,icon,category]=firstParty[found]
  return {...v,app,name,packageName:found?'com.tavort.dl':'com.numelixa.app',logo:'/assets/'+icon+'.webp',category,description:l[26+found],publisher:'Tavort',official:true}
 }
 const make=v=>{
  const card=node('article','')
  card.id=v.app
  const link=appLink(v)
  const head=detail?'h1':'h3'
  card.innerHTML=`<div class="sleeve"><a class="art"></a><div class="identity"><${head}><a></a></${head}><a class="maker"></a><div class="mini"><span></span> <span class="feature" hidden>Featured</span></div></div><a class="install"></a></div><div class="appinfo"><p hidden></p><span class="editor" hidden></span><details class="reviews"><summary><span class="avg"></span><span>Ratings &amp; reviews ⌄</span></summary><div class="distribution"></div><div class="review-box"></div><div class="comments"></div></details></div>`
  const q=s=>card.querySelector(s)
  q('.art').href=q(head+' a').href=link
  q('.art').setAttribute('aria-label',v.name)
  if(v.official||/^data:image\/png;base64,iVBORw0KGgo/.test(v.logo)){
   const img=node('img','');img.alt='';img.src=v.logo;q('.art').append(img)
  }else q('.art').append(node('span',Array.from(v.name)[0],'monogram'))
  q(head+' a').textContent=v.name
  q('.maker').textContent=v.publisher
  q('.maker').href=v.official?'/publisher/tavort/':'/publisher/?id='+v.publisherId
  q('.mini span').textContent=v.category
  q('.install').href='/api/store?download='+v.app
  q('.install').textContent=detail?'Download APK':'Get'
  q('.install').setAttribute('aria-label','Download '+v.name)
  q('p').textContent=v.description
  if(detail){
   document.title=v.name+' · Tavort Store'
   const facts=node('div','','facts')
   facts.append(node('b',v.category),node('b','v'+v.release),node('b',(v.size/1048576).toFixed(2)+' MiB'))
   q('p').hidden=false;q('p').before(facts,node('h2','About this app'))
   if(v.official){q('.reviews').open=true;return card}
   const file=node('details','','checksum')
   file.append(node('summary','Package & integrity'),node('p',v.packageName),node('strong','SHA-256'),node('code',v.digest))
   q('p').after(file);q('.reviews').open=true
  }
  return card
 }
 let filter=view?(params.get('category')||'All'):0,busy=false,apps=[]
 const display=logged=>{
  if(!library)return
  let input=apps
  if(detail)input=input.filter(v=>v.packageName===id||v.app===id)
  if(creator){
   input=input.filter(v=>!v.official&&v.publisherId===id)
   find('.publisher-cover').hidden=!input.length
   if(input.length){
    const a=input[0];document.title=a.publisher+' · Tavort Store'
    find('h1').textContent=a.publisher;find('.publisher-cover b').textContent=input.length+(input.length===1?' app':' apps')
    find('.story').textContent=a.about;find('.order h2').textContent='Apps by '+a.publisher
   }
  }
  if(savedOnly)input=input.filter(v=>bookmarks.has(v.app))
  for(const old of cards.slice())if(!input.some(v=>v.app===old.id)){old.remove();cards.splice(cards.indexOf(old),1)}
  for(const v of input)if(!cards.some(c=>c.id===v.app)){cards.push(make(v));draw(v,logged)}
 }
 let logged=false
 const update=()=>{
  const term=search.value.trim().toLowerCase()
  if(library)display(logged)
  if(view==='apps/'){
   const charts=order.value==='top',games=filter==='Games'
   const tab=savedOnly?4:charts?3:games?2:1
   document.querySelectorAll('.locale a').forEach((a,i)=>{if(i===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
   find('.order h2').textContent=savedOnly?'Saved on this device':charts?'Top rated':filter==='All'?'All apps':filter
   const query=new URLSearchParams()
   if(savedOnly)query.set('saved','1')
   if(filter!=='All')query.set('category',filter)
   if(order.value!=='featured')query.set('sort',order.value)
   const dest=location.pathname+(query.size?'?'+query:'')+location.hash
   if(location.pathname+location.search+location.hash!==dest)history.replaceState(null,'',dest)
  }
  if(home){
   if(!term)filter='All'
   find('.categories-more').hidden=find('.discovery').hidden=find('.collections').hidden=!!term
   find('.rail').hidden=!term
   find('.order h2').textContent=term?'Search results':'Apps for you'
  }
  const name=a=>a.querySelector('.identity a').textContent
  cards.sort((a,b)=>order.value==='name'?name(a).localeCompare(name(b)):Number(b.dataset[order.value]||0)-Number(a.dataset[order.value]||0)||Number(b.dataset.recent||0)-Number(a.dataset.recent||0))
  let rank=0
  for(const el of cards){
   const group=view?filter!=='All'&&el.dataset.category!==filter:filter&&el.dataset.group!=filter
   el.hidden=!!group||![name(el),el.querySelector('.maker')?.textContent,el.dataset.category,el.dataset.package,el.querySelector('.appinfo p').textContent,el.id==='dl-tavort'?'quickdl media download':el.id==='numelixa'?'sms phone number':''].join(' ').toLowerCase().includes(term)
   if(view&&order.value==='top'&&!el.hidden&&Number(el.dataset.top))el.dataset.rank=++rank
   else delete el.dataset.rank
   list.append(el)
  }
  const empty=find('#shop-empty')
  empty.hidden=!cards.every(x=>x.hidden)
  if(view){
   if(creator)find('.filters-shop').hidden=!cards.length
   const landing=home&&!term&&filter==='All'
   if(home){
    empty.hidden=empty.hidden||landing
    find('.filters-shop').hidden=landing&&!cards.length
   }
   empty.querySelector('p').textContent=savedOnly&&!term&&filter==='All'?'Tap the bookmark on an app to save it here.':landing?'The first independent apps will appear here after review.':detail||creator&&!cards.length?'This listing is unavailable.':!term&&filter!=='All'?'No approved apps in this category yet.':'No results. Try another category or search term.'
   empty.querySelector('button').hidden=landing||detail||creator&&!cards.length
  }
  root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==filter)))
 }
 if(view&&filter!=='All'){
  const chosen=[...root.querySelectorAll('[data-filter]')].find(b=>b.dataset.filter===filter)
  if(!chosen)filter='All'
  else if(!home)find('.rail').scrollLeft=chosen.offsetLeft-find('.rail').offsetLeft-18
 }
 search.oninput=order.onchange=update
 root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=view?b.dataset.filter:Number(b.dataset.filter);update();b.scrollIntoView({block:'nearest',inline:'nearest'})})
 find('#shop-empty button').onclick=()=>{filter=view?'All':0;search.value='';update()}

 const node=(el,txt,cls)=>{const n=document.createElement(el);n.textContent=txt;if(cls)n.className=cls;return n}
 const post=async(data,msg)=>{
  if(busy)return
  busy=true;notice.textContent='';retry.hidden=true
  try{
   const focus=detail?id:full?cards[0]?.id:''
   const r=await fetch('/api/store'+(focus?'?focus='+encodeURIComponent(focus):''),data?{method:'POST',headers:{'Content-Type':'application/json','X-Tavort':'store'},body:JSON.stringify(data)}:{cache:'no-store'})
   if(!r.ok)throw Error()
   const result=await r.json()
   const exit=document.getElementById('exit-store')
   if(exit){
    exit.hidden=!result.signedIn
    if(entry)entry.hidden=!!result.signedIn
    exit.onclick=async()=>{await fetch('/api/account?logout=1',{method:'POST',headers:{'X-Tavort':'account'}});location.reload()}
   }
   logged=!!result.signedIn
   apps=result.apps.map(normalize).filter(Boolean)
   if(library){cards.length=0;list.replaceChildren()}
   else for(const v of apps)draw(v,logged)
   update()
   if(msg){
    if(full){
     const area=find('.review-box')
     if(area){const status=node('p',msg,'success');status.setAttribute('role','status');area.prepend(status);area.scrollIntoView({block:'center'})}
    }else{notice.textContent=msg;notice.scrollIntoView({block:'nearest'})}
   }
  }catch{notice.textContent=l[22];retry.hidden=false}
  finally{busy=false}
 }
 retry.onclick=()=>post()
 const count=n=>Intl.NumberFormat('en',{notation:n>999?'compact':'standard',maximumFractionDigits:1}).format(n)
 const starsFor=score=>{
  const stars=node('span','','gold')
  for(let i=0;i<5;i++){
   const star=node('span','☆')
   const portion=Math.min(10,Math.max(0,Math.round((score-i)*10)))
   if(portion)star.append(node('i','★','fill-'+portion))
   stars.append(star)
  }
  stars.setAttribute('role','img')
  stars.setAttribute('aria-label',score.toFixed(1)+' out of 5')
  return stars
 }
 const decorate=(card,v,q)=>{
  card.querySelectorAll('.saved,.extra,.score,.stat-line,.mini-rating,.actions-entry,.disabled-label,.package-info,.gallery,.disclosures').forEach(n=>n.remove())
  const save=node('button','','saved')
  save.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/></svg>'
  const refresh=()=>{
   save.setAttribute('aria-pressed',String(bookmarks.has(v.app)))
   save.title=bookmarks.has(v.app)?'Remove from saved':'Save on this device'
   save.setAttribute('aria-label',save.title+' · '+v.name)
  }
  refresh()
  save.onclick=()=>{
   if(bookmarks.has(v.app))bookmarks.delete(v.app);else bookmarks.add(v.app)
   try{localStorage.setItem('tv-library',JSON.stringify([...bookmarks]))}catch{notice.textContent='This browser cannot keep saved apps.'}
   refresh();if(savedOnly)update()
  }
  const average=v.count?v.average.toFixed(1):'—'
  const ratings=count(v.count)+(v.count===1?' rating':' ratings')
  const mini=node('span',v.count?average+' ★':'Not rated','mini-rating')
  q('.mini').prepend(mini)
  if(!v.download)q('.install').after(node('span','Paused','disabled-label'))
  if(!full){
   q('.sleeve').append(save)
   q('.editor').hidden=true
   q('.reviews').hidden=true
   q('.art').title='View '+v.name
   return
  }
  const url='https://tavort.store'+appLink(v)
  history.replaceState(null,'',appLink(v)+location.hash)
  const copy=node('button','Copy link','share')
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(url);copy.textContent='Copied ✓'}catch{prompt('Copy app link',url)}}
  const link=node('button','Share','share')
  link.onclick=async()=>{
   try{
    if(navigator.share)await navigator.share({title:v.name,url})
    else{await navigator.clipboard.writeText(url);link.textContent='Link copied'}
   }catch(e){if(e.name!=='AbortError')link.textContent='Copy the page URL'}
  }
  const actions=node('div','','actions-entry')
  actions.append(save,link,copy)
  q('.identity').after(actions)
  const reviews=q('.reviews'),summary=q('.reviews summary')
  summary.replaceChildren(node('h2','Ratings & reviews'),node('span',ratings,'avg'))
  const dist=q('.distribution')
  const score=node('div','','score')
  score.append(node('b',average),starsFor(v.average||0),node('small',ratings))
  dist.before(score)
  if(!dist.parentElement.classList.contains('rating-grid')){
   const grid=node('div','','rating-grid')
   reviews.insertBefore(grid,score);grid.append(score,dist)
  }
  const info=node('div','','stat-line')
  for(const [value,label] of [[v.count?average+' ★':'Unrated',ratings],['Android','Platform'],[v.size?(v.size/1048576).toFixed(1)+' MiB':'APK',v.size?'Download size':'File type']]){
   const item=node('span','')
   item.append(node('b',value),node('small',label));info.append(item)
  }
  q('.sleeve').after(info)
  const pkg=node('code',v.packageName,'package-info')
  info.after(pkg)
  if(v.screenshots?.length){
   const strip=node('div','','gallery')
   strip.setAttribute('aria-label','App screenshots')
   v.screenshots.forEach((uri,i)=>{
    const button=node('button',''),img=node('img','')
    img.src=uri;img.loading='lazy';img.alt=v.name+' screenshot '+(i+1)
    button.append(img);strip.append(button)
    button.onclick=()=>{
     const modal=node('dialog','','zoom'),large=img.cloneNode(),close=node('button','Close ×')
     large.loading='eager';modal.append(close,large);document.body.append(modal)
     modal.onclick=()=>modal.close();modal.onclose=()=>modal.remove();modal.showModal()
    }
   })
   pkg.after(strip)
  }
  if(v.dataUse){
   const extra=node('section','','disclosures')
   extra.append(node('h2','What’s new'),node('p',v.releaseNotes),node('h2','Compatibility & privacy'),node('p','Android '+v.minAndroid+'+ · '+v.age+' · Ads: '+v.ads),node('p','Languages: '+v.languages),node('strong','Developer’s data declaration'),node('p',v.dataUse))
   const privacy=node('a','Privacy policy ↗'),support=node('a','Contact developer')
   privacy.href=v.privacyUrl;privacy.rel='noopener noreferrer nofollow';support.href='mailto:'+encodeURIComponent(v.supportEmail)
   extra.append(privacy,support);reviews.before(extra)
  }
  if(v.official){
   q('.facts').hidden=true
   q('.appinfo p').textContent=v.description+(v.app==='numelixa'?' Choose a service, check number availability by country and follow your verification requests.':' Keep your downloads organized for offline viewing. Only save media you have permission to use.')
  }
  const more=apps.filter(a=>a.app!==v.app&&(v.official?a.official:a.publisherId===v.publisherId))
  if(more.length){
   const aside=node('div','','extra')
   aside.append(node('h2','More by '+v.publisher))
   for(const item of more.slice(0,4)){
    const a=node('a',item.name)
    a.href=appLink(item)
    if(item.logo){const img=node('img','');img.src=item.logo;img.alt='';a.prepend(img)}
    aside.append(a)
   }
   reviews.after(aside)
  }
 }
 const commentsPanel=(container,reviews)=>{
  const rows=reviews.filter(r=>r.text)
  const head=node('header',''),filter=node('select',''),sort=node('select','')
  filter.setAttribute('aria-label','Filter written reviews by rating')
  sort.setAttribute('aria-label','Sort written reviews')
  for(const n of [0,5,4,3,2,1])filter.add(new Option(n?n+' stars':'All stars',n))
  for(const label of ['Latest','Highest','Lowest'])sort.add(new Option(label))
  let limit=10
  const render=()=>{
   container.replaceChildren(head)
   const visible=rows.filter(r=>!+filter.value||r.stars===+filter.value)
   if(sort.selectedIndex)visible.sort((a,b)=>(sort.selectedIndex===1?1:-1)*(b.stars-a.stars))
   for(const r of visible.slice(0,limit)){
    const row=node('div','','written'),date=new Date(r.updated).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})
    row.append(node('strong',r.name),starsFor(r.stars),node('small',date),node('p',r.text))
    container.append(row)
   }
   if(visible.length>limit){
    const more=node('button','Show more reviews · '+(visible.length-limit)+' remaining','share')
    more.onclick=()=>{limit+=10;render()};container.append(more)
   }
   if(!visible.length)container.append(node('p','No written reviews for this rating.'))
  }
  if(!rows.length){container.append(node('p','No written reviews yet.'));return}
  head.append(node('h3','Recent reviews'),filter,sort)
  filter.onchange=sort.onchange=()=>{limit=10;render()}
  render()
 }

 const draw=(v,logged)=>{
  const card=cards.find(el=>el.id===v.app)
  if(!card)return
  const q=sel=>card.querySelector(sel)
  card.dataset.package=v.packageName;card.dataset.category=v.category;card.dataset.recent=Date.parse(v.approved)||0
  card.dataset.top=v.average||0;card.dataset.featured=v.featured?1:0
  q('.feature').hidden=!v.featured
  q('.avg').textContent=v.count?'★ '+v.average.toFixed(1)+' · '+v.count+' '+l[31]:l[9]
  q('.editor').hidden=!v.editor;q('.editor').textContent='Tavort Store editorial score · '+v.editor+' / 5'+(v.editorNote?' · '+v.editorNote:'')
  q('.install').hidden=!v.download
  if(!v.download)q('.avg').textContent+=' · '+l[22]
  if(view)decorate(card,v,q)
  if(view&&!full)return
  const dist=q('.distribution'),box=q('.review-box'),comments=q('.comments')
  dist.replaceChildren();box.replaceChildren();comments.replaceChildren()
  if(v.count||view) (v.distribution.length===5?v.distribution:[0,0,0,0,0]).forEach((n,i)=>{
   const row=node('div',''),bar=node('progress','')
   bar.max=v.count||1;bar.value=n;bar.setAttribute('aria-label',(5-i)+' ★')
   row.append(node('span',(5-i)+' ★'),bar,node('small',n));dist.append(row)
  })
  if(view)commentsPanel(comments,v.comments)
  else for(const r of v.comments){
   const el=node('div',''),time=new Date(r.updated).toLocaleDateString(lang)
   el.append(node('strong',r.name),node('small','★ '+r.stars+' · '+time),node('p',r.text));comments.append(el)
  }
  if(!logged){
   if(!v.commentsOpen){box.append(node('p','New ratings are paused.'));return}
   box.append(node('p',l[33]))
   const login=node('button',view?'Rate this app':l[16])
   login.onclick=async()=>{
    if(dialog){pending=v.app;dialog.showModal();return}
    login.disabled=true
    try{
     const r=await fetch('/api/account?start=1&return=store&lang='+lang,{method:'POST',headers:{'X-Tavort':'account'}})
     const u=new URL((await r.json()).url)
     if(u.origin!=='https://www.numelixa.com'||u.pathname!=='/tavort/identity')throw Error()
     sessionStorage.setItem('tv-store',v.app)
     location.assign(u)
    }catch{login.disabled=false;notice.textContent=l[22]}
   }
   box.append(login);return
  }
  if(v.mine){
   box.append(node('strong',(view?'Your rating':l[11])+' · '+l[{pending:17,published:18,hidden:19}[v.mine.status]]))
   const del=node('button',l[15],'remove-review')
   del.onclick=()=>{if(confirm(l[15]+'?'))post({op:'removeReview',product:v.app},l[35])}
   box.append(del)
  }
  if(!v.commentsOpen){box.append(node('p',view?'New ratings are paused.':l[22]));return}
  let value=v.mine?.stars||0
  const stars=node('div','','star-picker'),nick=node('textarea',''),comment=node('textarea',''),send=node('button',l[14]),feedback=node('small','')
  nick.maxLength=36;nick.rows=1;nick.value=v.mine?.name||'';nick.placeholder=l[12];nick.setAttribute('aria-label',l[12])
  comment.maxLength=500;comment.rows=3;comment.placeholder=l[13];comment.setAttribute('aria-label',l[13]);comment.value=v.mine?.text||''
  feedback.setAttribute('role','status')
  if(v.mine&&view)send.textContent='Update rating'
  const hint=node('small','','sentiment')
  hint.setAttribute('aria-live','polite')
  const color=()=>Array.from(stars.children).forEach((b,i)=>{b.textContent=i<value?'★':'☆';if(view)hint.textContent=['Choose a rating','Poor','Fair','Good','Very good','Excellent'][value];b.setAttribute('aria-pressed',String(i+1===value))})
  for(let i=1;i<=5;i++){
   const b=node('button','☆');b.setAttribute('aria-label',i+' / 5');b.onclick=()=>{value=i;color()};stars.append(b)
  }
  color()
  send.onclick=async()=>{
   if(/https?:\/\/|www\.|[<>]/i.test(comment.value)){feedback.textContent='Remove links and angle brackets.';return}
   if(!value||/[<>@]/.test(nick.value)){feedback.textContent=l[38];return}
   send.disabled=true;await post({op:'review',stars:value,comment:comment.value.trim(),nickname:nick.value.trim(),product:v.app},l[34]);send.disabled=false
   if(!retry.hidden)feedback.textContent=l[22]
  }
  box.append(node('p',v.mine&&view?'Edit your rating':l[32]),stars,hint,nick,comment,node('small',l[24]),feedback,send)
 }
 post().then(()=>{
  const dest=sessionStorage.getItem('tv-store')||location.hash.slice(1)
  sessionStorage.removeItem('tv-store')
  if(home&&firstParty.some(([key])=>key===dest)){location.replace('/apps/'+dest+'/');return}
  const card=cards.find(c=>c.id===dest)
  if(card){card.querySelector('.reviews').open=true;card.querySelector('.reviews').scrollIntoView()}
 })
})()
