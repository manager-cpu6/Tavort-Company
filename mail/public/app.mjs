import {plans} from './plans.mjs'
const $=s=>document.querySelector(s),app=$('#app'),dialog=$('dialog')
const esc=x=>String(x??'').replace(/[&<>'"]/g,c=>({'"':'&quot;',"'":'&#39;','&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
const paths={arrow:'M4 12h16m-7-7 7 7-7 7',go:'M6 18 18 6M6 6h12v12',check:'m5 12 4 4L19 6',close:'M6 6l12 12M18 6 6 18',copy:'M8 8h12v13H8zM15 5V3H4v13h1',Overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',Emails:'M2 5h20v14H2zM2 5l10 8 10-8',Domains:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',Keys:'M11 14a5 5 0 1 1-3-3l8-8h5v5h-4v3h-3z',Billing:'M2 5h20v14H2zM2 10h20M6 15h4',Docs:'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',Admin:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',refresh:'M20 10a8 8 0 1 0-1 6M20 4v6h-6',logout:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',plus:'M4 12h16M12 4v16'}
const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const brand='<a href="#home" class="brand"><img src="/brand.svg" alt="">Tavort <span>Mail</span></a>'
const btn=(title,action,val='',cls='')=>`<button type="button" class="${cls}" data-action="${action}" data-val="${esc(val)}">${title}</button>`
const num=n=>Number(n).toLocaleString('en-US'),date=t=>new Date(t).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})
const chip=x=>'<span class="chip '+esc(x)+'">'+esc(x)+'</span>'
const section=(title,content,extra='')=>'<section class="panel"><div class="spread"><h3>'+title+'</h3>'+extra+'</div>'+content+'</section>'
let user,challenge,admin,busy=false,timer,lang='cURL',filter='',adminHistory=[]
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',5000)}
async function api(path,b){
 const r=await fetch('/'+path,b?{method:'POST',headers:{'Content-Type':'application/json','X-Tavort':'mail'},body:JSON.stringify(b)}:{})
 const out=await r.json()
 if(!r.ok){if(r.status===401&&user){user=null;admin=null;dialog.close();location.hash='home';render()}throw Error(out.error||'Request failed.')}
 return out
}
function modal(title,html){
 dialog.innerHTML='<div class="spread"><h2>'+title+'</h2>'+btn(icon('close')+'<span class="sr">Close</span>','close','','plain')+'</div>'+html
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('input')?.focus()
}
const form=(name,fields,submit)=>`<form id="${name}">${fields}<button class="primary">${submit} ${icon('arrow')}</button></form>`
function login(){modal('Welcome to Tavort Mail','<p>Sign in or create a free workspace with an email code.</p>'+form('login','<label>Email address<input name="email" type="email" autocomplete="email" required></label><label class="agree"><input type="checkbox" required> I agree to the <a href="#Rules" target="_blank">terms and sending rules</a>.</label>','Send code'))}
function heroArt(){return `<div class="art" aria-hidden="true"><svg viewBox="0 0 580 500">
<defs>
<linearGradient id="blue" x2=".8" y2="1"><stop stop-color="#9ca6ff"/><stop offset=".6" stop-color="#6744fa"/><stop offset="1" stop-color="#281da6"/></linearGradient>
<linearGradient id="glass" x1="0" x2=".4" y2="1"><stop stop-color="#fefeff" stop-opacity=".96"/><stop offset="1" stop-color="#c4d4fe" stop-opacity=".7"/></linearGradient>
<linearGradient id="face" x2=".9" y2="1"><stop stop-color="#aabaff" stop-opacity=".93"/><stop offset=".45" stop-color="#6562ff" stop-opacity=".9"/><stop offset="1" stop-color="#3920dd"/></linearGradient>
<linearGradient id="fold" x2="1" y2=".55"><stop stop-color="#d7c8ff"/><stop offset=".5" stop-color="#888bff"/><stop offset="1" stop-color="#573ffa"/></linearGradient>
<filter id="soft" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="22" stdDeviation="19" flood-color="#4322be" flood-opacity=".27"/></filter>
<pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".9" fill="#7167cf" opacity=".23"/></pattern>
</defs>
<circle cx="290" cy="250" r="228" fill="url(#grid)"/>
<g fill="none" stroke="#ffffff" stroke-width="1.5" transform="rotate(-18 290 250)"><ellipse cx="290" cy="250" rx="280" ry="123"/><ellipse cx="290" cy="250" rx="249" ry="170" stroke-dasharray="5 7"/></g>
<g transform="rotate(-10 290 250)" filter="url(#soft)">
<path d="M133 202 267 91Q289 72 313 91L447 202V379Q447 404 420 404H160Q133 404 133 379Z" fill="url(#blue)" stroke="#b4b5ff" stroke-width="3"/>
<rect x="160" y="110" width="260" height="218" rx="21" fill="url(#glass)" stroke="white" stroke-width="2"/>
<rect x="174" y="124" width="232" height="210" rx="16" fill="white" opacity=".82"/>
<image href="/brand.svg" x="260" y="147" height="53" width="60"/>
<path d="M218 222h144m-116 19h88" stroke="#c4c8f4" stroke-width="9" stroke-linecap="round"/>
<path d="M133 201 290 313 447 201V379Q447 404 420 404H160Q133 404 133 379Z" fill="url(#face)" stroke="#e8edff" stroke-width="2"/>
<path d="M137 390 262 287Q290 263 318 287L443 390Q438 404 420 404H160Q141 404 137 390Z" fill="url(#fold)" stroke="#d8dcff" stroke-width="2"/>
</g>
<g filter="url(#soft)" transform="translate(417 98) rotate(9)"><rect width="82" height="82" rx="24" fill="url(#glass)" stroke="white" stroke-width="2"/><circle cx="41" cy="41" r="23" fill="#0ebd95"/><path d="m30 41 8 8 15-17" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
<g transform="translate(46 264) rotate(-10)" filter="url(#soft)"><rect width="89" height="71" rx="21" fill="url(#glass)" stroke="white" stroke-width="2"/><path d="m29 25-11 11 11 11m30-22 11 11-11 11M50 19 39 53" fill="none" stroke="#5944ed" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
<g fill="url(#blue)"><circle cx="110" cy="124" r="8"/><circle cx="490" cy="338" r="10"/><circle cx="391" cy="432" r="6"/></g></svg></div>`}
function pricing(inApp=false){return `<div class="pricing">${Object.entries(plans).map(([k,p])=>`<article class="panel ${k==='Pro'?'accent':''}"><h3>${k}</h3><h2>$${p.price}<small> / 30 days</small></h2><b>${num(p.month)} emails / month</b><p>${num(p.day)} daily · ${p.rate} / second<br>${p.domains} domain${p.domains>1?'s':''} · ${p.keys} API keys</p>${inApp?(p.price?btn(user.plan===k?'Renew':'Choose '+k,'pay',k,k==='Pro'?'primary':''):chip(user.plan===k?'current':'included')):btn('Get started','start','',k==='Pro'?'primary':'')}</article>`).join('')}</div><p class="hint">Usage resets at 00:00 UTC daily and on the first of each month. Paid access lasts 30 days per purchase. No automatic charges. Shared capacity applies.</p>`}
const footer='<footer><span>© Tavort</span><a href="#Rules">Terms & privacy</a><a href="https://tavort.com/">Tavort.com ↗</a></footer>'
function landing(page){
 const nav=`<header>${brand}<nav><a href="#Docs">API docs</a><a href="#Pricing">Pricing</a><a href="#Rules">Rules</a></nav>${btn(user?'Dashboard':'Sign in '+icon('go'),'start','','dark')}</header>`
 const main=page==='Docs'?docs():page==='Rules'?rules():page==='Pricing'?'<h1>Plans & pricing</h1>'+pricing():`<div class="hero"><div><div class="eyebrow"><i></i> TRANSACTIONAL EMAIL API</div><h1>Email built<br>for <em>developers.</em></h1><p>Send verification codes, receipts and alerts from your domain. Follow every message from API request to delivery.</p><div class="actions">${btn('Start for free '+icon('arrow'),'start','','primary')}<a class="button" href="#Docs">${icon('Docs')} Read docs</a></div><small>1,000 emails per month · No card required</small></div>${heroArt()}</div><div class="intro"><div><h2>One request.<br>One message ID.</h2><p>Verify your domain, create a key and send your first email. Use the returned ID to check delivery.</p></div>${snippet()}</div><h2>Plans that grow with you</h2>${pricing()}`
 return '<main class="site">'+nav+'<div class="content">'+main+'</div>'+footer+'</main>'
}
const sample={from:'hello@example.com',to:'reader@example.org',subject:'Welcome',text:'Your account is ready.'}
function code(){
 const url='https://mail.tavort.com/v1/emails',json=JSON.stringify(sample,null,2)
 if(lang==='Python')return `import os, requests
r = requests.post(
    "${url}",
    headers={"Authorization": "Bearer " + os.environ["TAVORT_KEY"]},
    json=${json}, timeout=15)
r.raise_for_status()
print(r.json())`
 if(lang==='Node.js')return `const res = await fetch('${url}', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + process.env.TAVORT_KEY,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(${json})
})
console.log(await res.json())`
 return `curl -X POST '${url}' \\
  -H "Authorization: Bearer $TAVORT_KEY" \\
  -H 'Content-Type: application/json' \\
  -d '${json}'`
}
function snippet(){return '<div class="snippet"><div class="spread"><div>'+['cURL','Node.js','Python'].map(l=>btn(l,'lang',l,l===lang?'selected':'')).join('')+'</div>'+btn(icon('copy')+' Copy','copycode')+'</div><pre>'+esc(code())+'</pre></div>'}
function docs(){return '<h2>API reference</h2><p>Use a server-side environment variable named TAVORT_KEY. Replace the sample addresses. Keep the key out of browsers, logs and source control.</p>'+snippet()+section('Endpoints','<p><b>POST /v1/emails</b><br>Pass one from and one to address, subject (up to 200 characters), and text or html. The full JSON request must fit within 128 KiB. Only an approved workspace with a verified sender can send.</p><p>For safe retries include an <code>Idempotency-Key</code> header of up to 100 characters. Reuse it with the same JSON for 24 hours. Save the returned id. Accepted means the request was accepted for sending. Check delivery separately.</p><p><b>GET /v1/emails/{id}</b> returns status, sender, recipient and time for 30 days.<br><b>GET /v1/usage</b> returns plan, daily and monthly totals. Use the same Bearer header for both.</p><p>401 invalid key · 403 approval or domain required · 409 conflict, retry with the same key · 422 invalid message or suppressed recipient · 429 rate or quota reached · 5xx check status before retrying.</p>')}
function rules(){return '<h2>Terms & sending rules</h2>'+section('Permission first','<p>Use Tavort Mail only for transactional email requested or expected by the recipient. Verify a domain you control and maintain its DNS records. No cold outreach, bought lists, impersonation, deceptive links, phishing, malware or unsolicited promotions.</p><p>Keep keys private. Revoke leaked keys. Respect recipient preferences and stop on complaints. We may block recipients or suspend a workspace after abuse, a complaint or repeated hard bounces. Contact Tavort for review.</p>')+section('Plans and billing','<p>Paid access starts after payment verification. Renewals extend the same plan by 30 days. After expiry, Free limits apply to your first domain and first two keys. Quotas count each reserved send, including unsuccessful delivery attempts. We do not guarantee inbox placement or uninterrupted capacity.</p><p>Check the plan and network before paying. Crypto funds your Numelixa wallet first. Confirm the purchase separately. For billing errors or refund requests, contact Tavort with your receipt ID. Applicable consumer rights are unaffected.</p>')+section('Data & privacy','<p>Tavort uses your sign-in email, sender DNS records and payment references to operate the service. We process message content through infrastructure and delivery providers. Our activity log stores addresses, time and delivery status for 30 days, excluding message bodies. We retain account and payment records for administration and hashed suppression entries to prevent repeat sends. An essential cookie keeps you signed in.</p><p>For privacy requests, account closure, abuse reports or billing support, use <a href="https://tavort.com/">Tavort support</a> and include your workspace ID. Never send us your key or sign-in code.</p>')}
const empty=msg=>'<p class="empty">'+msg+'</p>'
function rows(values){return values.map(([title,sub,actions])=>'<div class="row"><div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div><div class="actions">'+actions+'</div></div>').join('')}
function logs(data){return rows(data.map(m=>[m.to,m.from+' · '+date(m.time),chip(m.status)+btn(icon('copy')+' ID','copy',m.id)]))||empty('No matching messages.')}
function overview(){
 const u=user,ds=u.domains.some(d=>d.verified),cards=[['Sent this month',u.monthly,u.limits.month],['Sent today',u.daily,u.limits.day],['Verified domains',u.domains.filter(d=>d.verified).length,u.limits.domains]]
 const steps=[['Verify a domain',ds,'Domains'],['Create an API key',u.keys.length,'Keys'],['Workspace approved',u.state==='active','Rules'],['Send your first email',u.logs.length,'Docs']]
 const series=Array.from({length:7},(_,i)=>{const d=new Date(Date.now()-(6-i)*86400000),n=u.logs.filter(x=>new Date(x.time).toISOString().slice(0,10)===d.toISOString().slice(0,10)).length;return [d.toISOString().slice(5,10),n]})
 return '<div class="stats">'+cards.map(([t,n,m])=>section(t,'<h2>'+num(n)+' <small>/ '+num(m)+'</small></h2><progress max="'+m+'" value="'+n+'"></progress>')).join('')+'</div><div class="two">'+section('Activity · latest 100','<div class="bars">'+series.map(([d,n])=>'<div><b>'+n+'</b><svg viewBox="0 0 32 100"><rect rx="5" x="1" y="'+(100-Math.max(2,n*95/Math.max(1,...series.map(x=>x[1]))))+'" width="30" height="100"/></svg>'+d+'</div>').join('')+'</div>')+section('Getting started',steps.map(([t,done,path],i)=>'<a class="step" href="#'+path+'"><span class="'+(done?'done':'')+'">'+(done?icon('check'):i+1)+'</span>'+t+icon('arrow')+'</a>').join(''))+'</div>'+section('Recent emails',u.logs.length?logs(u.logs.slice(0,5)):empty('Your first API send will appear here.'),'<a href="#Emails">View all ↗</a>')
}
function domains(){
 const dns=(name,value)=>'<div class="dns"><small>TXT · Host</small><code>'+esc(name)+'</code>'+btn('Copy host','copy',name)+'<small>Value</small><code>'+esc(value)+'</code>'+btn('Copy value','copy',value)+'</div>'
 return section('Sender domains','<p>Add the ownership TXT at your DNS host, then check DNS to get your DKIM record. Keep both records published. DNS changes may take up to 72 hours.</p>',btn('+ Domain','domain','','primary'))+user.domains.map(d=>section(esc(d.name),'<details '+(d.verified?'':'open')+'><summary>DNS records</summary>'+dns('_tavort.'+d.name,d.proof)+(d.dkim?dns(d.selector+'._domainkey.'+d.name,d.dkim):'')+'</details>'+btn('Check DNS','check',d.name)+(d.dkim?'':' '+btn('Remove pending','remove-domain',d.name)),chip(d.verified?'verified':'pending'))).join('')
}
function billing(){const i=user.invoice;return section('Current plan','<p>'+user.plan+(user.plan==='Free'?' · No charge':' · Expires '+date(user.expires))+'</p>'+(i&&!i.paid?'<p>'+esc(i.plan)+' · $'+i.price+' · '+i.method+' · '+date(i.expires)+'</p>'+btn('Check payment','settle')+' '+(i.expires>Date.now()?'<a class="button" href="https://www.numelixa.com/api/tavort-mail?id='+esc(i.id)+'">Continue checkout</a>':'Invoice expired'):'') )+pricing(true)+section('Receipts',rows(user.receipts.map(x=>[x.plan+' · $'+x.price,date(x.time)+' · '+x.method,btn('Receipt ID','copy',x.id)]))||empty('No payments yet.'))}
function controls(){
 if(!admin)return empty('Loading accounts…')
 return section('Sending controls','<p>Pause stops customer sends. Sign-in codes remain available.</p>',btn(admin.paused?'Resume':'Pause all','control',admin.paused?'resume':'pause'))+section('Workspaces',rows(admin.accounts.map(a=>[a.email,a.uid.slice(0,10)+' · '+a.plan+' · '+a.domains.map(n=>n+(a.verified.includes(n)?' ✓':' (pending)')).join(', '),chip(a.state)+(a.email===user.email?'':btn(a.state==='active'?'Suspend':'Approve','control',(a.state==='active'?'suspended':'active')+':'+a.uid))]))+'<div class="actions">'+(adminHistory.length?btn('Previous','prev'):'')+(admin.next?btn('Next','next',admin.next):'')+'</div>')+section('Payments',rows(admin.invoices.map(x=>[x.workspace+' · '+x.plan+' · $'+x.price,date(x.time)+' · '+x.method,btn('Receipt ID','copy',x.id)]))||empty('No receipts.'))+section('Audit trail',rows(admin.events.map(x=>[x.action+' · '+x.target.slice(0,10),date(x.time),'']))||empty('No changes.'))
}
function dashboard(page){
 const views={Overview:overview,Emails:()=>section('Last 100 emails','<input type="search" id="filter" placeholder="Search address, ID or status" value="'+esc(filter)+'"><div id="messages">'+logs(filtered())+'</div>'),Domains:domains,Keys:()=>section('API keys','<p>Each key can send from your verified domains and read delivery activity. Store it on your server.</p>'+ (rows(user.keys.map(k=>[k.name,k.prefix+'… · '+date(k.created),btn('Revoke','revoke',k.id)]))||empty('No active keys.')),btn('+ API key','key','','primary')),Billing:billing,Docs:docs,...(user.admin?{Admin:controls}:{})}
 const current=Object.hasOwn(views,page)?page:'Overview'
 return '<main class="workspace"><aside>'+brand+'<nav>'+Object.keys(views).map(k=>'<a class="'+(k===current?'active':'')+'" href="#'+k+'">'+icon(k)+(k==='Keys'?'API keys':k)+'</a>').join('')+'</nav><a href="#Rules">Sending rules</a></aside><div class="desk"><div class="spread"><div><small>'+esc(user.email)+' · '+user.uid+'</small><h2>'+current+'</h2></div><div class="actions">'+chip(user.plan)+btn(icon('refresh')+'<span class="sr">Refresh</span>','refresh')+btn(icon('logout')+'<span class="sr">Sign out</span>','logout')+'</div></div>'+(user.paused?'<p class="notice">Sending is paused.</p>':'')+(user.state!=='active'?'<p class="notice">'+(user.state==='review'?'Pending review. Verify a domain so Tavort can approve your workspace.':'Sending suspended. Contact Tavort for review.')+'</p>':'')+views[current]()+'</div></main>'
}
function filtered(){return user.logs.filter(x=>JSON.stringify(x).toLowerCase().includes(filter.toLowerCase()))}
function page(){return location.hash.slice(1)||'home'}
function render(){app.innerHTML=user&&!['Rules','Pricing','home'].includes(page())?dashboard(page()):landing(page())}
async function loadAdmin(after=''){admin=await api('admin'+(after?'?after='+after:''));admin.after=after}
async function refresh(){
 user=await api('me')
 if(page()==='Admin'&&user.admin)await loadAdmin()
 render()
}
window.onhashchange=()=>{dialog.close();window.scrollTo(0,0);render();if(user&&page()==='Admin'&&user.admin){adminHistory=[];loadAdmin().then(render).catch(e=>toast(e.message))}}
document.oninput=e=>{if(e.target.id==='filter'){filter=e.target.value;$('#messages').innerHTML=logs(filtered())}}
function work(fn){return async e=>{e.preventDefault();if(busy)return;busy=true;document.body.classList.add('busy')
 try{await fn(e)}catch(err){if(dialog.open){dialog.querySelector('.error')?.remove();const p=document.createElement('p');p.className='error';p.textContent=err.message;dialog.append(p)}else toast(err.message)}
 finally{busy=false;document.body.classList.remove('busy')}}}
document.onsubmit=work(async e=>{
 const op=e.target.id,b=Object.fromEntries(new FormData(e.target))
 if(op==='login'){challenge=(await api('login',{email:b.email,terms:true})).challenge;modal('Check your inbox','<p>Enter the eight-digit code sent to '+esc(b.email)+'. It expires in five minutes.</p>'+form('verify','<input aria-label="Code" name="code" autocomplete="one-time-code" inputmode="numeric" required pattern="[0-9]{8}">','Continue'));return}
 const r=await api(op,op==='verify'?{...b,challenge}:b)
 dialog.close()
 if(op==='verify'){challenge=null;if(!['Admin','Billing'].includes(page()))location.hash='Overview'}
 if(r.secret)modal('Save your key now','<p>You will only see this key once.</p><code>'+esc(r.secret)+'</code>'+btn('Copy key','copy',r.secret))
 await refresh()
})
dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return
 const {action:a,val:v}=el.dataset
 work(async()=>{
  if(a==='close')return dialog.close()
  if(a==='start'){if(user)location.hash='Overview';else login();return}
  if(a==='lang'){lang=v;render();return}
  if(a==='copy'||a==='copycode'){await navigator.clipboard.writeText(a==='copy'?v:code());el.textContent='Copied';return}
  if(a==='domain'||a==='key'){modal(a==='domain'?'Add a domain':'Create API key',form(a,'<label>'+(a==='domain'?'Domain name':'Key name')+'<input name="name" required placeholder="'+(a==='domain'?'example.com':'Production')+'"></label>',a==='domain'?'Show DNS records':'Create key'));return}
  if(a==='logout'){await api('logout',{});user=admin=null;filter='';location.hash='home';render();return}
  if(a==='pay'){modal(esc(v)+' · $'+plans[v].price,'<p>Pay for 30 days with Numelixa. Crypto adds funds to your wallet. Confirm the wallet purchase after funding. An open invoice stays active for one hour.</p><div class="actions">'+btn('Numelixa Wallet','buy',v+':Wallet','primary')+btn('Crypto','buy',v+':Crypto')+'</div>');return}
  if(a==='buy'){const [plan,method]=v.split(':');location.assign((await api('checkout',{plan,method})).url);return}
  if(a==='control'||a==='revoke'){modal('Confirm change','<p>'+esc(a==='control'?v.split(':')[0]+' · '+(admin.accounts.find(x=>x.uid===v.split(':')[1])?.email||'All workspaces'):'Revoke this key immediately?')+'</p>'+btn('Confirm','yes'+a,v,'primary'));return}
  if(a==='next'||a==='prev'){if(a==='next')adminHistory.push(admin.after);await loadAdmin(a==='next'?v:adminHistory.pop());render();return}
  if(a==='yescontrol'){const [action,uid]=v.split(':');await api('admin/control',{action,uid});adminHistory=[];dialog.close()}
  if(a==='yesrevoke'){await api('revoke',{id:v});dialog.close()}
  if(a==='settle'){await api('settle',{});toast('Payment confirmed')}
  if(a==='remove-domain')await api(a,{name:v});if(a==='check'){const d=await api('check',{name:v});toast(d.verified?'Domain verified':'Check the DKIM record below.')}
  await refresh()
 })(e)
})
render()
api('me').then(async data=>{user=data;if(!location.hash)location.hash='Overview';if(page()==='Admin'&&user.admin)await loadAdmin();render()
 if(page()==='Billing'&&user.invoice&&!user.invoice.paid){try{await api('settle',{});await refresh()}catch{}}
}).catch(()=>{})
