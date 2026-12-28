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
    const query=new URLSearchParams({[b.dataset.login]:'1',lang,return:'store',page:location.pathname.split('/').filter(x=>x&&!['so','ar'].includes(x)).join('/')})
    const r=await fetch('/api/account?'+query,{method:'POST',headers:{'X-Tavort':'account'}})
    const url=new URL((await r.json()).url)
    if(!r.ok||url.origin!=='https://www.numelixa.com'||url.pathname!=='/tavort/identity')throw Error()
    if(pending)sessionStorage.setItem('tv-store',pending)
    location.assign(url.href)
   }catch{dialog.querySelector('[role=alert]').textContent=l[22]}
   finally{b.disabled=false}
  })
 }
 let filter=0,busy=false
 const update=()=>{
  const term=search.value.trim().toLowerCase()
  cards.sort((a,b)=>order.value==='name'?a.id.localeCompare(b.id):Number(b.dataset[order.value]||0)-Number(a.dataset[order.value]||0)||Number(a.dataset.group)-Number(b.dataset.group))
  for(const el of cards){
   el.hidden=!!(filter&&el.dataset.group!=filter)||![el.id,el.querySelector('.sleeve').textContent,el.querySelector('.appinfo p').textContent,el.id==='dl-tavort'?'quickdl media download':'sms phone number'].join(' ').toLowerCase().includes(term)
   list.append(el)
  }
  find('#shop-empty').hidden=!cards.every(x=>x.hidden)
  root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==filter)))
 }
 search.oninput=order.onchange=update
 root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=Number(b.dataset.filter);update()})
 find('#shop-empty button').onclick=()=>{filter=0;search.value='';update()}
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
   for(const v of result.apps)draw(v,result.signedIn)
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
  const card=cards.find(c=>c.id===dest)
  if(card){card.querySelector('details').open=true;card.scrollIntoView()}
 })
})()
