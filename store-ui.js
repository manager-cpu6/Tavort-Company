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
    const query=new URLSearchParams({[b.dataset.login]:'1',lang,return:'store',page:(detail||creator)&&valid(id)?view+id:location.pathname.split('/').filter(x=>x&&!['so','ar'].includes(x)).join('/')})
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
 const library=['discover','apps/','app/','publisher/'].includes(view)
 const firstParty=[['numelixa','Numelixa','numelixa-app','Communication'],['dl-tavort','DL-Tavort','dl-tavort','Media']]
 const normalize=v=>{
  const found=firstParty.findIndex(([key])=>key===v.app)
  if(found===-1)return valid(v.app)&&valid(v.publisherId)?v:null
  const [app,name,icon,category]=firstParty[found]
  return {...v,app,name,logo:'/assets/'+icon+'.webp',category,description:l[26+found],publisher:'Tavort',official:true}
 }
 const make=v=>{
  const card=node('article','')
  card.id=v.app
  const link=v.official?'/apps/'+v.app+'/':'/app/?id='+v.app
  const head=detail?'h1':'h3'
  card.innerHTML=`<div class="sleeve"><a class="art"></a><div class="identity"><${head}><a></a></${head}><a class="maker"></a><div class="mini"><span></span> <span class="feature" hidden>Featured</span></div></div><a class="install"></a></div><div class="appinfo"><p hidden></p><span class="editor" hidden></span><details class="reviews"><summary><span class="avg"></span><span>Ratings &amp; reviews ⌄</span></summary><div class="distribution"></div><div class="review-box"></div><div class="comments"></div></details></div>`
  const q=s=>card.querySelector(s)
  q('.art').href=q(head+' a').href=link
  q('.art').setAttribute('aria-label',v.name)
  if(v.official||/^data:image\/png;base64,iVBORw0KGgo/.test(v.logo)){
   const img=node('img','');img.alt='';img.src=v.logo;q('.art').append(img)
  }else q('.art').append(node('span',Array.from(v.name)[0],'monogram'))
  q(head+' a').textContent=v.name
  q('.maker').textContent=v.publisher+' ›'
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
  if(detail)input=input.filter(v=>!v.official&&v.app===id)
  if(creator){
   input=input.filter(v=>!v.official&&v.publisherId===id)
   find('.publisher-cover').hidden=!input.length
   if(input.length){
    const a=input[0];document.title=a.publisher+' · Tavort Store'
    find('h1').textContent=a.publisher;find('.publisher-cover b').textContent=input.length+(input.length===1?' app':' apps')
    find('.story').textContent=a.about;find('.order h2').textContent='Apps by '+a.publisher
   }
  }
  if(home&&!search.value.trim())input=input.filter(v=>!v.official)
  for(const old of cards.slice())if(!input.some(v=>v.app===old.id)){old.remove();cards.splice(cards.indexOf(old),1)}
  for(const v of input)if(!cards.some(c=>c.id===v.app)){cards.push(make(v));draw(v,logged)}
 }
 let logged=false
 const update=()=>{
  const term=search.value.trim().toLowerCase()
  if(library)display(logged)
  if(home){
   find('.spot').hidden=!!term
   find('.order h2').textContent=term?'Search results':'Independent releases'
  }
  const name=a=>a.querySelector('.identity a').textContent
  cards.sort((a,b)=>order.value==='name'?name(a).localeCompare(name(b)):Number(b.dataset[order.value]||0)-Number(a.dataset[order.value]||0)||Number(b.dataset.recent||0)-Number(a.dataset.recent||0))
  for(const el of cards){
   const group=view?filter!=='All'&&el.dataset.category!==filter:filter&&el.dataset.group!=filter
   el.hidden=!!group||![name(el),el.querySelector('.maker')?.textContent,el.dataset.category,el.querySelector('.appinfo p').textContent,el.id==='dl-tavort'?'quickdl media download':el.id==='numelixa'?'sms phone number':''].join(' ').toLowerCase().includes(term)
   list.append(el)
  }
  const empty=find('#shop-empty')
  empty.hidden=!cards.every(x=>x.hidden)
  if(view){
   const landing=home&&!term&&filter==='All'
   empty.querySelector('p').textContent=landing?'The first independent apps will appear here after review.':detail||creator&&!cards.length?'This listing is unavailable.':'No results. Try another category or search term.'
   empty.querySelector('button').hidden=landing||detail||creator&&!cards.length
  }
  root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==filter)))
 }
 search.oninput=order.onchange=update
 root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=view?b.dataset.filter:Number(b.dataset.filter);update()})
 find('#shop-empty button').onclick=()=>{filter=view?'All':0;search.value='';update()}

 const node=(el,txt,cls)=>{const n=document.createElement(el);n.textContent=txt;if(cls)n.className=cls;return n}
 const post=async(data,msg)=>{
  if(busy)return
  busy=true;notice.textContent='';retry.hidden=true
  try{
   const r=await fetch('/api/store',data?{method:'POST',headers:{'Content-Type':'application/json','X-Tavort':'store'},body:JSON.stringify(data)}:{cache:'no-store'})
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
   if(msg)notice.textContent=msg
  }catch{notice.textContent=l[22];retry.hidden=false}
  finally{busy=false}
 }
 retry.onclick=()=>post()
 const draw=(v,logged)=>{
  const card=cards.find(el=>el.id===v.app)
  if(!card)return
  const q=sel=>card.querySelector(sel)
  card.dataset.category=v.category;card.dataset.recent=Date.parse(v.approved)||0
  card.dataset.top=v.average||0;card.dataset.featured=v.featured?1:0
  q('.feature').hidden=!v.featured
  q('.avg').textContent=v.count?'★ '+v.average.toFixed(1)+' · '+v.count+' '+l[31]:l[9]
  q('.editor').hidden=!v.editor;q('.editor').textContent=l[10]+' · '+v.editor+' / 5'
  q('.install').hidden=!v.download
  if(!v.download)q('.avg').textContent+=' · '+l[22]
  const dist=q('.distribution'),box=q('.review-box'),comments=q('.comments')
  dist.replaceChildren();box.replaceChildren();comments.replaceChildren()
  if(v.count) v.distribution.forEach((n,i)=>{
   const row=node('div',''),bar=node('progress','')
   bar.max=v.count;bar.value=n;bar.setAttribute('aria-label',(5-i)+' ★')
   row.append(node('span',(5-i)+' ★'),bar,node('small',n));dist.append(row)
  })
  for(const r of v.comments){
   const el=node('div',''),time=new Date(r.updated).toLocaleDateString(lang)
   el.append(node('strong',r.name),node('small','★ '+r.stars+' · '+time),node('p',r.text));comments.append(el)
  }
  if(!logged){
   box.append(node('p',l[33]))
   const login=node('button',l[16])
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
   box.append(node('strong',l[11]+' · '+l[{pending:17,published:18,hidden:19}[v.mine.status]]))
   const del=node('button',l[15],'remove-review')
   del.onclick=()=>{if(confirm(l[15]+'?'))post({op:'removeReview',product:v.app},l[35])}
   box.append(del)
  }
  if(!v.commentsOpen){box.append(node('p',l[22]));return}
  let value=v.mine?.stars||0
  const stars=node('div','','star-picker'),nick=node('textarea',''),comment=node('textarea',''),send=node('button',l[14]),feedback=node('small','')
  nick.maxLength=36;nick.rows=1;nick.value=v.mine?.name||'';nick.placeholder=l[12];nick.setAttribute('aria-label',l[12])
  comment.maxLength=500;comment.rows=3;comment.placeholder=l[13];comment.setAttribute('aria-label',l[13]);comment.value=v.mine?.text||''
  feedback.setAttribute('role','status')
  const color=()=>Array.from(stars.children).forEach((b,i)=>{b.textContent=i<value?'★':'☆';b.setAttribute('aria-pressed',String(i+1===value))})
  for(let i=1;i<=5;i++){
   const b=node('button','☆');b.setAttribute('aria-label',i+' / 5');b.onclick=()=>{value=i;color()};stars.append(b)
  }
  color()
  send.onclick=async()=>{
   if(!value||!comment.value.trim()||/[<>@]/.test(nick.value)){feedback.textContent=l[38];return}
   send.disabled=true;await post({op:'review',stars:value,comment:comment.value.trim(),nickname:nick.value.trim(),product:v.app},l[34]);send.disabled=false
   if(!retry.hidden)feedback.textContent=l[22]
  }
  box.append(node('p',l[32]),stars,nick,comment,node('small',l[24]),feedback,send)
 }
 post().then(()=>{
  const dest=sessionStorage.getItem('tv-store')||location.hash.slice(1)
  sessionStorage.removeItem('tv-store')
  if(home&&firstParty.some(([key])=>key===dest)){location.replace('/apps/'+dest+'/');return}
  const card=cards.find(c=>c.id===dest)
  if(card){card.querySelector('details').open=true;card.scrollIntoView()}
 })
})()
