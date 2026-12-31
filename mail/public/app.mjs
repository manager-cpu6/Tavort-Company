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
 const out=await r.json().catch(()=>{throw Error('Unable to reach Tavort Mail. Retry shortly.')})
 if(!r.ok){if(r.status===401&&user){user=null;admin=null;dialog.close();location.hash='home';render()}throw Error(out.error||'Request failed.')}
 return out
}
function modal(title,html){
 dialog.innerHTML='<div class="spread"><h2>'+title+'</h2>'+btn(icon('close')+'<span class="sr">Close</span>','close','','plain')+'</div>'+html
 if(!dialog.open)dialog.showModal()
 dialog.setAttribute('aria-label',dialog.querySelector('h2').textContent);dialog.querySelector('input:not(.manager input)')?.focus()
}
const form=(name,fields,submit)=>`<form id="${name}">${fields}<button class="primary">${submit} ${icon('arrow')}</button></form>`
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
function pricing(inApp=false){return `<div class="pricing">${Object.entries(plans).map(([k,p])=>`<article class="panel ${k==='Pro'?'accent':''}"><h3>${k}</h3><h2>$${p.price}<small> / 30 days</small></h2><b>${num(p.month)} emails / month</b><p>${num(p.day)} daily · ${p.rate} / second<br>${p.domains} domain${p.domains>1?'s':''} · ${p.keys} API keys</p>${inApp?(p.price?btn(user.plan===k?'Renew':'Choose '+k,'pay',k,k==='Pro'?'primary':''):chip(user.plan===k?'current':'included')):btn('Get started','register','',k==='Pro'?'primary':'')}</article>`).join('')}</div><p class="hint">Usage resets at 00:00 UTC daily and on the first of each month. Paid access lasts 30 days per purchase. No automatic charges. Shared capacity applies.</p>`}
const footer='<footer><span>© Tavort</span><a href="#Rules">Terms & privacy</a><a href="https://tavort.com/">Tavort.com ↗</a></footer>'
function landing(page){
 const flow='<div class="flow">'+[['Domains','Connect your domain','Guided DNS with automatic checks'],['Keys','Create a scoped key','One domain per integration'],['Emails','Track delivery','Follow each message by ID']].map(([k,t,c],i)=>`<a href="#Docs"><span class="symbol">${icon(k)}</span><div><b>${t}</b><small>${c}</small></div></a>`).join('')+'</div>' 
 const nav=`<header>${brand}<nav>${[['Docs','API docs'],['Pricing','Pricing'],['Rules','Rules']].map(([k,title])=>`<a href="#${k}" class="${page===k?'chosen':''}">${title}</a>`).join('')}</nav>${btn(user?'Dashboard':'Sign in '+icon('go'),'start','','dark')}</header>`
 const main=page==='Docs'?docs():page==='Rules'?rules():page==='Pricing'?'<h1>Plans & pricing</h1>'+pricing():`<div class="hero"><div><div class="eyebrow"><i></i> TRANSACTIONAL EMAIL API</div><h1>Email built<br>for <em>developers.</em></h1><p>Send verification codes, receipts and alerts from your domain. Follow every message from API request to delivery.</p><div class="actions">${btn((user?'Open dashboard ':'Start for free ')+icon('arrow'),'register','','primary')}<a class="button" href="#Docs">${icon('Docs')} Read docs</a></div><small>1,000 emails per month · No card required</small></div>${heroArt()}</div>${flow}<div class="intro"><div><h2>One request.<br>One message ID.</h2><p>Verify your domain, create a key and send your first email. Use the returned ID to check delivery.</p></div>${snippet()}</div><h2>Plans that grow with you</h2>${pricing()}`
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
function docs(){return '<h2>Send your first email</h2><p>Publish ownership and DKIM TXT records. Point the return-path CNAME to send.tavort.com with proxying off. Tavort manages MX and SPF for this alias. DNS verification runs automatically on Domains. Create a key for that exact domain in API keys. Use a server-side environment variable named TAVORT_KEY. Replace the sample addresses. Keep the key out of browsers, logs and source control.</p>'+snippet()+section('Endpoints','<p><b>POST /v1/emails</b><br>Pass one from and one to address, subject (up to 200 characters), and text or html. The full JSON request must fit within 128 KiB. Your sender must match your key’s domain. A key can only read messages for that domain.</p><p>For safe retries include an <code>Idempotency-Key</code> header of up to 100 characters. Reuse it with the same JSON for 24 hours. Save the returned id. Accepted means the request was accepted for sending. Check delivery separately.</p><p><b>GET /v1/emails/{id}</b> returns status, sender, recipient and time for 30 days.<br><b>GET /v1/usage</b> returns plan, daily and monthly totals. Use the same Bearer header for both.</p><p>401 invalid key · 403 restricted access or missing domain verification · 409 conflict, retry with the same key · 422 invalid message or suppressed recipient · 429 rate or quota reached · 5xx check status before retrying.</p>')}
function rules(){return '<h2>Terms & sending rules</h2>'+section('Permission first','<p>Use Tavort Mail only for transactional email requested or expected by the recipient. Verify a domain you control and maintain its DNS records. No cold outreach, bought lists, impersonation, deceptive links, phishing, malware or unsolicited promotions.</p><p>Keep keys private. Revoke leaked keys. Respect recipient preferences and stop on complaints. We may block recipients or suspend a workspace after abuse, a complaint or repeated hard bounces. Contact Tavort for review.</p>')+section('Plans and billing','<p>Paid access starts after payment verification. Renewals extend the same plan by 30 days. After expiry, Free limits apply to your first domain and first two keys. Quotas count each reserved send, including unsuccessful delivery attempts. We do not guarantee inbox placement or uninterrupted capacity.</p><p>Check the plan and network before paying. Crypto is paid directly at Tavort Checkout. Wallet purchases require separate confirmation. For billing errors or refund requests, contact Tavort with your receipt ID. Applicable consumer rights are unaffected.</p>')+section('Data & privacy','<p>Tavort uses your sign-in email, sender DNS records and payment references to operate the service. We process message content through infrastructure and delivery providers. Our activity log stores addresses, time and delivery status for 30 days, excluding message bodies. We retain account and payment records for administration and hashed suppression entries to prevent repeat sends. An essential cookie keeps you signed in.</p><p>For privacy requests, account closure, abuse reports or billing support, use <a href="https://tavort.com/">Tavort support</a> and include your workspace ID. Never send us your key or sign-in code.</p>')}
const empty=msg=>'<p class="empty">'+msg+'</p>'
function rows(values){return values.map(([title,sub,actions])=>'<div class="row"><div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div><div class="actions">'+actions+'</div></div>').join('')}

Object.assign(paths,{menu:'M3 6h18M3 12h18M3 18h18',people:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m4-3q6 3 0 7m1 4q4 1 4 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',lock:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2',trend:'M3 3v18h18M7 16l4-5 3 2 6-8',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'})
const lab=(i,t)=>icon(i)+'<span class="sr">'+esc(t)+'</span>'
const copy=(v,t='Copy')=>btn(lab('copy',t),'copy',v,'mini')
const link=(to,t,cls='')=>`<a class="button ${cls}" href="#${to}">${t} ${icon('arrow')}</a>`
const names={Overview:'Overview',Emails:'Email activity',Domains:'Domains',Keys:'API keys',Billing:'Billing',Docs:'API docs',Admin:'Admin console'}
const captions={Overview:'Track usage and set up your sending workspace.',Emails:'Search the latest 100 messages by address, ID or delivery status.',Domains:'Connect the domain that appears in your From address.',Keys:'Give each integration a key for a single verified domain.',Billing:'Manage your plan, payments and receipts.',Docs:'Developer guide and integration examples.',Admin:'Review senders, manage access and monitor payments.'}
let mode='login',address='',seconds=0,interval,tab='Workspaces',stateFilter='all',q='',statusFilter='all',nextPage='Overview',activeDNS='',openMobile=false
function login(which='login'){
 mode=which
 const recovery=mode==='recover',join=mode==='register'
 const top=join?'Create your workspace':recovery?'Recover access':'Welcome back'
 modal(brand.replace('href="#home"','href="#home" data-action="close"'),`<div class="auth"><h2>${top}</h2><p>${recovery?'Tavort Mail uses email codes instead of passwords. Verify your email to end old dashboard sessions and sign in again. API keys stay active.':join?'Verify your email to start with 1,000 emails per month.':'Enter your email to receive a one-time sign-in code.'}</p>
 ${form('login',`<label>Work email<input name="email" type="email" required autocomplete="email" placeholder="you@company.com" value="${esc(address)}"></label><label class="agree"><input type="checkbox" required> I agree to the <a href="#Rules" target="_blank" rel="noopener">terms and sending rules</a>.</label>`,recovery?'Send recovery code':'Send verification code')}
 <div class="switch">${recovery?btn('Back to sign in','start'):join?btn('Already have an account? Sign in','start'):btn('Create account','register')+btn('Forgot access?','recover')}</div></div>`)
}
function tick(){
 clearInterval(interval)
 const run=()=>{const el=dialog.querySelector('[data-action=resend]');if(!el){clearInterval(interval);return}
 const n=Math.ceil((seconds-Date.now())/1000);el.disabled=n>0;el.textContent=n>0?'Resend in '+n+'s':'Resend code'}
 run();interval=setInterval(run,1000)
}
async function requestCode(){
 const r=await api('login',{email:address,terms:true,mode})
 challenge=r.challenge;seconds=Date.now()+60000
 modal(brand.replace('href="#home"','href="#home" data-action="close"'),`<div class="auth"><h2>Check your inbox</h2><p>Enter the 8-digit code sent to <b>${esc(address)}</b>. It expires in 5 minutes.</p>
 ${form('verify','<label>Verification code<input class="otp" name="code" inputmode="numeric" maxlength="8" pattern="[0-9]{8}" required autocomplete="one-time-code" placeholder="00000000"></label>',mode==='recover'?'Recover account':'Verify and continue')}
 <div class="switch">${btn('Change email','edit')+btn('Resend','resend')}</div></div>`)
 tick()
}
const eligible=()=>user.domains.slice(0,user.limits.domains).filter(d=>senderReady(d)&&!user.disabled?.includes(d.name))
const usable=k=>!k.disabled&&user.state==='active'&&eligible().some(d=>!k.domain||d.name===k.domain)&&user.keys.indexOf(k)<user.limits.keys
const countBox=(i,t,n,m,foot)=>`<article class="panel metric"><div class="metricTitle"><span class="symbol">${icon(i)}</span>${esc(t)}</div><strong>${num(n)}${m!=null?'<small> / '+num(m)+'</small>':''}</strong>${m!=null?`<progress aria-label="${esc(t)}" value="${n}" max="${m}"></progress>`:'<small>'+esc(foot)+'</small>'}</article>`
const blank=(i,t,h,extra='')=>`<div class="blank"><div class="symbol">${icon(i)}</div><h3>${esc(t)}</h3><p>${esc(h)}</p>${extra}</div>`
const banner=(i,title,body,action='')=>`<div class="banner"><div class="symbol">${icon(i)}</div><div><b>${esc(title)}</b><p>${esc(body)}</p></div>${action}</div>`
function steps(){
 const u=user
 return [['Domains','Verify your domain',eligible().length>0],['Keys','Create an API key',u.keys.some(usable)],['Docs','Send an email',u.logs.some(m=>['accepted','delivered'].includes(m.status))]]
}
function timeline(){
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date(Date.now()-(6-i)*86400000).toISOString().slice(0,10)
  const logs=user.logs.filter(m=>new Date(m.time).toISOString().startsWith(d))
  return {label:d.slice(5),n:logs.length,delivered:logs.filter(x=>x.status==='delivered').length}
 })
 const max=Math.max(1,...days.map(x=>x.n))
 return `<div class="plot">${days.map(({label,n,delivered})=>`<div title="${n} requests · ${delivered} delivered"><b>${n}</b><svg viewBox="0 0 30 94"><rect width="30" height="94" rx="6" fill="#f1f1fb"/><rect width="30" y="${94-92*n/max}" height="${92*n/max}" rx="5" fill="#7458f5"/><rect width="30" y="${94-92*delivered/max}" height="${92*delivered/max}" rx="5" fill="#14b89b"/></svg><small>${label}</small></div>`).join('')}</div><small>UTC · Based on the latest 100 messages</small>`
}
function logs(messages){
 if(!messages.length)return blank('Emails',user.logs.length?'No matches':'No emails yet',user.logs.length?'Try another search or reset the status filter.':'Messages and delivery results will appear here.',user.logs.length?'':link('Docs','Read the guide'))
 return messages.map(m=>`<div class="row"><div class="identity"><span class="symbol">${icon('Emails')}</span><div><b>${esc(m.to)}</b><small>From ${esc(m.from)} · ${date(m.time)}</small></div></div><div class="actions">${chip(m.status)+btn('Details','message',m.id)}</div></div>`).join('')
}
function overview(){
 const u=user,s=steps(),complete=s.filter(x=>x[2]).length,first=s.find(x=>!x[2])
 const heading=first?first[1]:'Your sending activity'
 const tips=['Add your domain, then publish the three DNS records.','Choose a verified domain and save its new key on your server.','Use the examples to send your first message.']
 const lead=u.state==='suspended'?'Sending is suspended':heading
 const detail=u.state==='suspended'?'Contact Tavort to review your workspace.':first?tips[s.indexOf(first)]:'View delivery results and monitor usage for this workspace.'
 const action=u.state==='suspended'?link('Rules','Review rules'):link(first?.[0]||'Emails',first?['Add or verify domain','Open API keys','View API docs'][s.indexOf(first)]:'Open activity')
 return `<div class="welcome"><div class="beam"></div><div><small>${complete===3?'WORKSPACE':'SETUP · '+complete+' OF 3 COMPLETE'}</small><h2>${esc(lead)}</h2><p>${esc(detail)}</p>${action}</div><div class="stamp">${icon(first?first[0]:'Emails')}</div></div>
 <div class="stats">${countBox('Emails','Monthly usage',u.monthly,u.limits.month)+countBox('clock','Today · UTC',u.daily,u.limits.day)+countBox('Domains','Verified domains',eligible().length,u.limits.domains)}</div>
 <div class="two">${section('Last 7 days',timeline(),'<small class="legend">Requests <i></i> Delivered</small>')+section('Setup checklist',s.map(([to,t,done],i)=>`<a class="step" href="#${to}"><span class="${done?'done':''}">${done?icon('check'):i+1}</span>${t}${icon('arrow')}</a>`).join(''),chip(complete+'/3'))}</div>
 ${section('Recent messages',logs(user.logs.slice(0,4)),link('Emails','View all','plain'))}`
}
const field=(title,value)=>`<div class="dnsfield"><div><small>${title}</small><code>${esc(value)}</code></div>${copy(value,'Copy '+title)}</div>`
const zones=new Map()
function zoneField(d){
 const labels=d.name.split('.')
 const list=labels.slice(0,-1).map((_,i)=>labels.slice(i).join('.'))
 const zone=zones.get(d.name)||d.name
 return '<label class="zone">DNS zone shown at your provider<select data-zone="'+esc(d.name)+'">'+list.map(n=>'<option '+(n===zone?'selected':'')+' value="'+esc(n)+'">'+esc(n)+'</option>').join('')+'<option value="full" '+(zone==='full'?'selected':'')+'>Use full DNS names</option></select></label>'
}
function record(d,sign){
 const name=sign?d.selector+'._domainkey':'_tavort',value=sign?d.dkim:d.proof
 const zone=zones.get(d.name)||d.name
 const short=zone==='full'?name+'.'+d.name:zone===d.name?name:name+'.'+d.name.slice(0,-zone.length-1)
 const verified=sign?d.signed:d.owns??d.verified
 return `<div class="record"><div class="spread"><b>${sign?'2 · DKIM signing':'1 · Domain ownership'}</b>${chip(verified?'verified':value?'pending':'locked')}</div>
 ${value?`<div class="dnsgrid"><div><small>Type</small><code>TXT</code></div>${field('Name / host',short)}<div><small>TTL</small><code>Auto</code></div></div>${field('Value',value)}<details><summary>Full DNS name</summary>${field('Fully qualified host',name+'.'+d.name)}</details>`:'<p>Complete ownership verification to generate your signing record.</p>'}</div>`
}
const senderProof=d=>d.owns??d.verified
const senderReady=d=>d.verified&&d.mail?.state==='active'
function returnRecord(d){
 const zone=zones.get(d.name)||d.name,host='tavort.'+d.name
 const short=zone==='full'?host:host.slice(0,-zone.length-1)
 const state=d.mail?.state
 const heading=`<div class="spread"><b>3 · Return path</b>${chip(state==='active'?'verified':state==='activating'?'activating':'pending')}</div>`
 if(d.mail?.mode==='direct'||(!d.mail?.mode&&d.mail?.mx&&d.mail?.spf)){
  return `<div class="record">${heading}<p>Existing MX and SPF detected at <b>${esc(host)}</b>. Keep those records in place. No CNAME is needed.</p></div>`
 }
 return `<div class="record">${heading}
 <div class="dnsgrid"><div><small>Type</small><code>CNAME</code></div>${field('Name / host',short)}<div><small>TTL</small><code>Auto</code></div></div>
 ${field('Target','send.tavort.com')}
 <p class="dnsnote">Use DNS only. Turn off proxying. Tavort manages MX and SPF through this alias. Keep your inbox MX unchanged.</p>
 <details><summary>Full DNS name</summary>${field('Fully qualified host',host)}</details>
 ${state==='wrong-alias'?'<p class="error">This host points to a different target. Confirm it is reserved for Tavort before making changes.</p>':''}
 ${d.mail?.mode==='unset'&&(d.mail.mx||d.mail.spf)?'<p class="error">A partial setup exists. Do not combine a CNAME with MX or TXT at this host. Contact support before switching.</p>':''}</div>`
}
function domains(){
 const ds=user.domains,cap=user.limits.domains
 const add=user.features?.domains||user.holds?.domainCreation?chip('paused'):ds.length<cap?btn(icon('plus')+' Add domain','domain','','primary'):link('Billing','View limits')
 return section('Sending domains',`<small>${ds.length} of ${cap} domains used</small><p>Publish your records once. Tavort watches DNS while this page is open.</p>`,add)+
 (ds.length?ds.map((d,i)=>{
  const off=user.disabled?.includes(d.name)||i>=cap||user.state==='suspended'
  const ready=senderReady(d),open=activeDNS?activeDNS===d.name:!ready&&!off&&d===ds.find(x=>!senderReady(x)&&!user.disabled?.includes(x.name))
  const message={'wrong-alias':'Check the CNAME target',activating:'Activating the return path…',retry:'Could not read return path. Retrying…',conflict:'A different return path exists. Contact Tavort.'}[d.mail?.state]
  const pending=!senderProof(d)?'Waiting for ownership TXT':!d.signed?'Waiting for the DKIM signature':message||'Waiting for the return-path CNAME'
  return `<section class="panel senderCard"><div class="spread"><div class="identity"><span class="symbol">${icon('Domains')}</span><div><b>${esc(d.name)}</b><small>${off?'Unavailable':ready?'Mailed by tavort.'+esc(d.name):'Setup in progress'}</small></div></div>${chip(off?'disabled':ready?'verified':'pending')}</div>
  ${!ready&&!off?`<div role="status" class="watch"><i class="spin"></i><span data-watch="${esc(d.name)}">${pending}</span></div>`:''}
  <details data-dns="${esc(d.name)}" class="sender" ${open?'open':''}><summary><span>${ready?'View DNS records':'DNS setup'}</span></summary>
  <div class="progression">${['Ownership','Signing','Return path'].map((s,j)=>`<span class="${[senderProof(d),d.signed,d.mail?.state==='active'][j]?'passed':''}">${j+1} · ${s}</span>`).join('')}</div>
  <p>Choose the zone your DNS provider appends to each host. Use full names if it adds nothing. Keep the required records published.</p>${zoneField(d)}
  ${record(d,false)+record(d,true)}
  ${returnRecord(d)}
  <div class="spread"><small>${d.checked?'Last checked '+date(d.checked):'DNS changes can take up to 72 hours.'}</small>${!d.dkim?btn('Remove','remove-domain',d.name):''}</div></details>
  ${ready&&!off?link('Keys','Go to API keys','plain'):''}</section>`
 }).join(''):blank('Domains','Connect your first domain','Send from your own domain or a dedicated subdomain.'))
}
let scanning=false,scanIndex=0
async function autoDNS(){
 if(scanning||busy||document.hidden||dialog.open||!user||page()!=='Domains'||user.state!=='active')return
 const candidates=user.domains.slice(0,user.limits.domains).filter(d=>!user.disabled?.includes(d.name)&&!senderReady(d))
 if(!candidates.length)return
 const d=candidates[scanIndex++%candidates.length],owner=user
 scanning=true
 try{
  const next=await api('check',{name:d.name})
  if(user!==owner||page()!=='Domains')return
  const changed=JSON.stringify({...next,checked:0})!==JSON.stringify({...d,checked:0})
  if(!changed)return
  const open=[...document.querySelectorAll('details.sender[open]')].map(x=>x.dataset.dns)
  Object.assign(d,next)
  if(senderReady(d)){activeDNS='';toast(d.name+' verified · API keys are ready')}
  if(!busy&&!dialog.open){
   render()
   for(const node of document.querySelectorAll('details.sender'))node.open=open.includes(node.dataset.dns)&&!(node.dataset.dns===d.name&&senderReady(d))
  }
 }catch(e){
  const label=document.querySelector('[data-watch="'+d.name+'"]')
  if(label)label.textContent=e.message+' Retrying automatically.'
 }finally{scanning=false}
}
setInterval(autoDNS,15000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoDNS()})

function keyGate(){
 if(user.state==='suspended')return banner('lock','Sending suspended','Contact Tavort before creating keys.',link('Rules','View rules'))
 if(!eligible().length)return banner('lock','Verify a domain first','Verify ownership, DKIM and your return path before creating a key.',link('Domains','Open domains'))
 if(user.features?.keys||user.holds?.keyCreation)return banner('lock','Key creation paused','Contact Tavort for access.')
 if(user.keys.length>=user.limits.keys)return banner('Keys','Key limit reached','Revoke an unused key or review your plan.',link('Billing','Plans'))
 return ''
}
function keys(){
 const gate=keyGate()
 return gate+section('Server keys',`<p>Save the secret when it appears. If it is lost, revoke the key and create a new one.</p><small>${user.keys.length} of ${user.limits.keys} keys used</small>`+
 (user.keys.map(k=>`<div class="row"><div class="identity"><span class="symbol">${icon('Keys')}</span><div><b>${esc(k.name)}</b><small>${esc(k.domain||'All verified domains · Legacy')} · ${date(k.created)}</small><code>${esc(k.prefix)}••••••••</code></div></div><div class="actions">${chip(usable(k)?'active':'locked')+btn('Revoke','revoke',k.id,'danger')}</div></div>`).join('')||blank('Keys','No keys created',gate?'Finish the step above to unlock your first key.':'Create a separate key for each server or app.')),gate?'':btn(icon('plus')+' Create key','key','','primary'))+section('Quick start','<p>Set TAVORT_KEY on your server. Replace both email addresses below with addresses you control.</p>'+snippet(),link('Docs','API docs','plain'))
}

const search=(id,v,hint)=>`<label class="search">${icon('search')}<input type="search" aria-label="${hint}" id="${id}" value="${esc(v)}" placeholder="${hint}"></label>`
const select=(id,items,v)=>`<select id="${id}" aria-label="Filter by status">${items.map(s=>`<option value="${esc(s)}" ${v===s?'selected':''}>${s==='all'?'All statuses':esc(s)}</option>`).join('')}</select>`
function activity(){
 return section('Latest requests',`<div class="filters">${search('filter',filter,'Search messages')+select('message-status',['all',...new Set(user.logs.map(x=>x.status))],statusFilter)}</div><div id="messages">${logs(filtered())}</div>`)
}
function filtered(){return user.logs.filter(x=>(statusFilter==='all'||x.status===statusFilter)&&[x.from,x.to,x.id,x.status].join(' ').toLowerCase().includes(filter.trim().toLowerCase()))}
function billing(){
 const i=user.invoice,open=i&&!i.paid
 return section('Plan & payments',`<h2>${esc(user.plan)} <small>${user.plan==='Free'?'No recurring charge':'Expires '+date(user.expires)}</small></h2>${open?`<div class="row"><div><b>${esc(i.plan)} · USD ${i.price}</b><small>${esc(i.method)} · ${i.expires>Date.now()?'Expires':'Expired'} ${date(i.expires)}</small></div><div class="actions">${btn('Check payment','settle')}${i.expires>Date.now()?'<a class="button primary" href="'+(i.amount?'https://checkout.tavort.com/':'https://www.numelixa.com/api/tavort-mail')+'?id='+esc(i.id)+'">Resume payment</a>':''}</div></div>`:''}<p>Choose Tavort Checkout for USDT on BNB Smart Chain or pay from your Numelixa Wallet.</p>`,chip(user.state))+
 pricing(true)+section('Payment history',rows(user.receipts.map(x=>[x.plan+' · $'+x.price,date(x.time)+' · '+x.method,btn('Copy receipt ID','copy',x.id)]))||empty('Receipts will appear here after payment.'))
}
function accountRows(){
 const matched=admin.accounts.filter(a=>(stateFilter==='all'||a.state===stateFilter)&&[a.uid,a.email,...a.domains].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return matched.map(a=>{
 const own=a.email===user.email,verified=a.verified||[]
 const choices=own?chip('You'):btn('Manage','inspect',a.uid,'primary')+(a.state==='active'?btn('Suspend','control','suspended:'+a.uid,'danger'):a.state==='suspended'?btn('Activate','control','active:'+a.uid):'')
 return `<div class="account"><div class="spread"><div class="identity"><span class="avatar">${esc(a.email[0].toUpperCase())}</span><div><b>${esc(a.email)}</b><small>${esc(a.uid.slice(0,10))} · ${esc(a.plan)} · ${a.keys||0} keys · ${a.bounces||0} hard bounces</small></div></div>${chip(a.state)}</div>
 <div class="spread"><div class="tags">${a.domains.map(n=>`<span class="tag ${verified.includes(n)?'verified':''}">${icon(verified.includes(n)?'check':'clock')} ${esc(n)}</span>`).join('')||'<small>No domain added</small>'}</div><div class="actions">${choices}</div></div></div>`
 }).join('')||empty('No matching workspaces on this page.')
}
const change=(label,action,params={},cls='')=>btn(label,'manage-action',JSON.stringify({action,...params}),cls)
function switches(){
 return rows(Object.entries({registration:'New registrations',domains:'Add domains',keys:'Create API keys',billing:'Plan purchases'}).map(([feature,label])=>{
  const blocked=!!admin.features?.[feature]
  return [label,blocked?'Paused':'Available',change(blocked?'Resume':'Pause','feature',{feature,block:!blocked})]
 }))
}
async function inspect(uid){
 const x=await api('admin/workspace',{uid}),disabled=x.disabled||[],caps=x.caps||{}
 const act=(title,action,params={},cls='')=>change(title,action,{uid,...params},cls)
 const group=(title,body,open='')=>`<details ${open}><summary>${title}</summary>${body}</details>`
 const access=`<div class="actions">${x.state==='locked'?act('Unlock account','unlock'):act('Lock account','locked',{},'danger')}${x.state==='active'?act('Suspend sending','suspended'):x.state==='suspended'?act('Restore access','active'):''}${act('Sign out everywhere','logout')}${act('Reset bounces','reset-bounces')}</div>`
 const permissions=rows(Object.entries({sending:'Email sending',domainCreation:'Add domains',keyCreation:'Create keys',purchases:'Buy plans'}).map(([feature,label])=>{
  const block=!x.holds?.[feature]
  return [label,block?'Allowed':'Restricted',act(block?'Restrict':'Allow','hold',{feature,block})]
 }))
 const limits=Object.entries({day:['Daily emails',10000],month:['Monthly emails',100000],rate:['Per second',8],domains:['Domains',25],keys:['Keys',30]}).map(([metric,[name,max]])=>
  `<div class="row"><label>${name}<input type="number" id="cap-${metric}" min="1" max="${max}" value="${caps[metric]??plans[x.plan][metric]}" required></label>${act('Set limit','allowance',{metric})}</div>`).join('')+act('Restore plan limits','reset-limits')
 const plan=`<div class="filters"><label>Plan${select('change-plan',Object.keys(plans),x.plan)}</label><label>Days<input id="days" type="number" value="30" min="1" max="365" required></label></div><div class="actions">${act('Assign plan','plan')}${x.plan==='Free'?'':act('Extend current plan','extend')}</div><p>Assigning a plan replaces the current expiry. No wallet charge.</p>`
 const keys=rows(x.keyList.map(k=>[k.name,(k.domain||'Workspace')+' · '+k.prefix+'…',act(k.disabled?'Enable':'Disable',k.disabled?'key-on':'key-off',{id:k.id})+act('Revoke','revoke',{id:k.id},'danger')]))+(x.keyList.length?act('Revoke all keys','revoke-all',{},'danger'):empty('No keys'))
 const dns=rows(x.dns.map(d=>[d.name,(disabled.includes(d.name)?'Disabled':d.verified?'Verified':d.owns?'Awaiting DKIM':'Awaiting ownership')+' · Return path '+(d.mail?.state||'unchecked'),act(disabled.includes(d.name)?'Enable':'Disable',disabled.includes(d.name)?'domain-on':'domain-off',{name:d.name})+act('Require new TXT','reverify',{name:d.name})+(!d.dkim?act('Remove','remove-pending',{name:d.name},'danger'):'')]))||empty('No connected domains')
 const paid=rows(x.paid.map(i=>[i.plan+' · USD '+i.price,date(i.time)+' · '+i.method,copy(i.id,'Receipt ID')]))||empty('No paid invoices')
 const danger='<p>Clearing activity removes message history. Deleting the account also removes workspace data, keys and domain links. Audit, suppression, financial records and provider identities are retained.</p><div class="actions">'+act('Clear activity','clear-logs')+act(x.state==='deleting'?'Continue deletion':'Delete account','erase',{},'danger')+'</div>'
 modal('Manage workspace',`<div class="manager"><div class="spread"><b>${esc(x.email)}</b>${chip(x.state)}</div><p>${esc(x.plan)} ${x.expires?' · '+date(x.expires):''} · ${num(x.daily)} today · ${num(x.monthly)} this month · ${num(x.bounces)} bounces</p>
 ${x.state==='deleting'?danger:group('Access & permissions',access+permissions,'open')+group('Usage limits',limits)+group('Plan & expiry',plan)+group('Domains · '+x.dns.length,dns)+group('API keys · '+x.keyList.length,keys)+group('Payments',paid)+group('Remove data',danger)}</div>`)
 dialog.scrollTop=0
}
function confirmAction(value){
 const p=JSON.parse(value),target=p.uid?admin.accounts.find(a=>a.uid===p.uid).email:'All workspaces'
 if(p.action==='allowance'){
  const input=$('#cap-'+p.metric)
  if(!input.reportValidity())return
  p.value=input.valueAsNumber
 }
 if(['plan','extend'].includes(p.action)){
  if(!$('#days').reportValidity())return
  p.days=$('#days').valueAsNumber
  if(p.action==='plan')p.plan=$('#change-plan').value
 }
 const irreversible=['erase','clear-logs','revoke','revoke-all','reverify','remove-pending'].includes(p.action)
 const summary=[p.action.replaceAll('-',' '),p.name,p.feature,p.feature?(p.block?'pause':'allow'):'',p.metric,p.value,p.plan,p.days&&p.plan!=='Free'?p.days+' days':'',p.id?.slice(0,10)].filter(Boolean).join(' · ')
 modal('Confirm change',`<p>${esc(target)}<br><b>${esc(summary)}</b></p>${irreversible?'<p>This cannot be undone.</p>':''}${['erase','clear-logs'].includes(p.action)?'<label>Type the account email<input id="confirm-email" type="email" autocomplete="off" required></label>':''}<div class="actions">${btn('Cancel','close')+btn('Confirm','commit-change',JSON.stringify(p),irreversible?'danger':'primary')}</div>`)
}
async function commitChange(value){
 const p=JSON.parse(value)
 if($('#confirm-email'))p.confirm=$('#confirm-email').value
 let result
 for(let i=0;i<12;i++){
  result=await api('admin/control',p)
  if(!result.more)break
 }
 dialog.close()
 await refresh()
 toast(result.more?'Partially cleared. Repeat the action to continue.':'Changes saved')
 if(p.uid&&p.action!=='erase')await inspect(p.uid)
}


function controls(){
 if(!admin)return empty('Loading admin console…')
 const a=admin,accounts=a.accounts,h=Math.floor(Date.now()/3600000),used=Object.entries(a.usage||{}).reduce((sum,[k,n])=>sum+(Number(k)>=h-24?n:0),0)
 const metrics=countBox('people','Workspaces',accounts.length,null,'On this page')+countBox('clock','Restricted',accounts.filter(x=>x.state!=='active').length,null,'On this page')+countBox('Emails','Shared sending limit',used,44000)
 const tabs=['Workspaces','Platform','Payments','Audit log'].map(t=>btn(t,'tab',t,tab===t?'selected':'')).join('')
 const body=tab==='Workspaces'?`<div class="filters">${search('admin-query',q,'Search this page')+select('account-status',['all','active','suspended','locked','deleting'],stateFilter)}</div><div id="accounts">${accountRows()}</div><div class="actions">${adminHistory.length?btn('Previous','prev'):''}${a.next?btn('Next','next',a.next):''}</div>`:tab==='Platform'?switches():tab==='Payments'?rows(a.invoices.map(x=>[x.workspace+' · '+x.plan+' · $'+x.price,date(x.time)+' · '+x.method,btn('Receipt ID','copy',x.id)]))||empty('No payments yet.'):rows(a.events.map(x=>[x.action+' · '+(x.email||x.target.slice(0,10)),date(x.time),chip('recorded')]))||empty('No changes yet.')
 return banner('Admin',a.paused?'Customer sends paused':'Sending controls','Pausing affects every workspace. Account access stays available.',btn(a.paused?'Resume sending':'Pause sending','control',a.paused?'resume':'pause',a.paused?'primary':'danger'))+'<div class="stats">'+metrics+'</div><section class="panel"><div class="tabs">'+tabs+'</div>'+body+'</section>'
}
function page(){return location.hash.slice(1)||'home'}
function dashboard(p){
 const views={Overview:overview,Emails:activity,Domains:domains,Keys:keys,Billing:billing,Docs:docs,...(user.admin?{Admin:controls}:{})}
 const current=Object.hasOwn(views,p)?p:'Overview'
 const nav=Object.keys(views).map(k=>`<a class="${k===current?'active':''}" href="#${k}" ${k===current?'aria-current="page"':''}>${icon(k)}${names[k]}</a>`).join('')
 const notice=(user.paused||user.holds?.sending)&&current!=='Admin'?'<p class="notice">Sending is paused by Tavort.</p>':''
 return `<main class="workspace ${openMobile?'opened':''}">
 <div class="mobile">${brand}${btn(lab('menu','Open menu'),'menu')}</div><button class="scrim" data-action="menu" aria-label="Close navigation"></button>
 <aside>${brand}<small>WORKSPACE</small><nav>${nav}</nav>
 <div class="rail"><div class="spread"><b>${user.plan} plan</b><a href="#Billing">Manage</a></div><progress value="${user.monthly}" max="${user.limits.month}"></progress><small>${num(user.monthly)} of ${num(user.limits.month)} used</small></div>
 <a class="policy" href="#Rules">${icon('Admin')} Sending rules</a></aside>
 <div class="desk"><div class="topline"><div class="identity"><span class="avatar">${esc(user.email[0].toUpperCase())}</span><div><b>${esc(user.email)}</b><small>Workspace · ${esc(user.uid)}</small></div></div>
 <div class="actions">${chip(user.state)+btn(lab('refresh','Refresh'),'refresh','','mini')+btn(lab('logout','Sign out'),'logout','','mini')}</div></div>
 <div class="pageTitle"><h1>${names[current]}</h1><p>${captions[current]}</p></div>${notice}${views[current]()}</div></main>`
}
function render(){app.innerHTML=user&&!['Rules','Pricing','home'].includes(page())?dashboard(page()):landing(page())}
async function loadAdmin(after=''){const info=await api('admin'+(after?'?after='+after:''));if(user?.admin)admin={...info,after}}
async function refresh(){
 user=await api('me')
 if(page()==='Admin'&&user.admin)await loadAdmin(admin?.after)
 render()
}
function handleError(e){
 if(dialog.open){dialog.querySelector('.error')?.remove();const p=document.createElement('p');p.className='error';p.setAttribute('role','alert');p.textContent=e.message;dialog.append(p)}
 else toast(e.message)
}
window.onhashchange=()=>{
 dialog.close();openMobile=false;window.scrollTo(0,0)
 if(user&&page()==='Admin'&&user.admin){adminHistory=[];admin=null;loadAdmin().then(render).catch(handleError)}
 render()
}
function work(fn){return async e=>{
 e.preventDefault();if(busy)return;busy=true;document.body.classList.add('busy')
 try{await fn(e)}catch(err){handleError(err)}
 finally{busy=false;document.body.classList.remove('busy')}
}}
document.onchange=e=>{
 const d=e.target.dataset.zone
 if(!d)return
 zones.set(d,e.target.value);activeDNS=d
 const y=window.scrollY;render();window.scrollTo(0,y)
}
document.oninput=e=>{
 const el=e.target
 if(el.id==='filter'||el.id==='message-status'){if(el.id==='filter')filter=el.value;else statusFilter=el.value;$('#messages').innerHTML=logs(filtered())}
 if(el.id==='admin-query'||el.id==='account-status'){if(el.id==='admin-query')q=el.value;else stateFilter=el.value;$('#accounts').innerHTML=accountRows()}
}
function keyForm(){
 if(keyGate()){location.hash='Keys';render();return}
 modal('Create API key',`<p>Each key works only for the selected domain. We will check DNS again before issuing it.</p>${form('key',`<label>Key name<input name="name" maxlength="45" placeholder="Production" required></label><label>Verified domain<select required name="domain">${eligible().map(d=>'<option>'+esc(d.name)+'</option>').join('')}</select></label>`,'Create key')}`)
}
async function syncPayment(){
 if(page()==='Billing'&&user?.invoice&&!user.invoice.paid){
  try{await api('settle',{});await refresh();toast('Payment confirmed')}catch(e){if(!e.message.includes('Payment pending'))handleError(e)}
 }
}
document.onsubmit=work(async e=>{
 const op=e.target.id,b=Object.fromEntries(new FormData(e.target))
 if(op==='login'){address=b.email.trim();return requestCode()}
 let r
 try{r=await api(op,op==='verify'?{...b,challenge}:b)}
 catch(err){if(op==='key'){dialog.close();if(user)await refresh()}throw err}
 dialog.close()
 if(op==='verify'){
  challenge=null;address=''
  user=await api('me')
  if(mode==='recover')nextPage='Overview'
  if(page()!==nextPage)location.hash=nextPage
  else if(nextPage==='Admin'&&user.admin)await loadAdmin()
  render();if(mode==='recover')toast('Access restored. Previous sessions have ended.');await syncPayment();return
 }
 if(op==='domain')activeDNS=r.name
 if(r.secret)modal('Save this key now',`<p>This secret is shown only once. Save it in a server-side secret manager.</p><div class="secret"><code>${esc(r.secret)}</code>${btn(icon('copy')+' Copy secret','copy',r.secret,'primary')}</div>${btn('Done','close')}`)
 await refresh()
})
dialog.onclose=()=>{if(!dialog.open){dialog.replaceChildren();clearInterval(interval)}}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]')
 if(!el){if(e.target.closest('aside a')&&openMobile){openMobile=false;$('.workspace')?.classList.remove('opened')}return}
 const {action:a,val:v}=el.dataset
 work(async()=>{
  if(a==='inspect')return inspect(v)
  if(a==='manage-action')return confirmAction(v)
  if(a==='commit-change')return commitChange(v)
  if(a==='menu'){openMobile=!openMobile;$('.workspace').classList.toggle('opened',openMobile);return}
  if(a==='close')return dialog.close()
  if(['start','register','recover','edit'].includes(a)){
   if(user){location.hash='Overview';return}
   nextPage=Object.hasOwn(names,page())&&page()!=='Docs'?page():'Overview'
   return login(a==='edit'?mode:a==='start'?'login':a)
  }
  if(a==='resend')return requestCode()
  if(a==='lang'){lang=v;render();return}
  if(a==='copy'||a==='copycode'){
   const value=a==='copy'?v:code()
   await navigator.clipboard.writeText(value)
   const original=el.innerHTML;el.innerHTML=icon('check')+'<span class="sr">Copied</span>'
   setTimeout(()=>{el.innerHTML=original},1600)
   if(!dialog.open)toast('Copied to clipboard')
   return
  }
  if(a==='domain')return modal('Connect a domain','<p><span class="symbol">'+icon('Domains')+'</span> Use the domain after @ in your sender address. We will monitor your records as you add them.</p>'+form(a,'<label>Sending domain<input name="name" required autocapitalize="none" maxlength="227" placeholder="mail.example.com"></label>','Connect domain'))
  if(a==='key')return keyForm()
  if(a==='message'){
   const m=user.logs.find(x=>x.id===v)
   return modal('Message details',chip(m.status)+field('Message ID',m.id)+field('From',m.from)+field('To',m.to)+'<p>'+date(m.time)+'</p>')
  }
  if(a==='logout'){await api('logout',{});user=admin=null;zones.clear();filter=q=activeDNS='';statusFilter=stateFilter='all';openMobile=false;location.hash='home';render();return}
  if(a==='pay'){
   if(user.state!=='active'||user.features?.billing||user.holds?.purchases)return toast('Purchases paused. Contact Tavort.')
   if(user.invoice&&!user.invoice.paid&&user.invoice.expires>Date.now())return toast('Resume your open invoice first.')
   return modal(esc(v)+' · $'+plans[v].price,'<p>30 days · One-time payment. Pay directly with USDT (BEP20) at Tavort Checkout. The exact amount includes a unique $0.01–$0.05 adjustment. Invoices expire in one hour.</p><div class="actions">'+btn('Crypto · USDT','buy',v+':Crypto','primary')+btn('Numelixa Wallet','buy',v+':Wallet')+'</div>')
  }
  if(a==='buy'){const [plan,method]=v.split(':');location.assign((await api('checkout',{plan,method})).url);return}
  if(a==='tab'){tab=v;render();return}
  if(['control','revoke','remove-domain'].includes(a)){
   const [action,uid]=v.split(':')
   const msg=a==='control'?(action==='suspended'?'Suspend sending and sign out':action)+' · '+(admin.accounts.find(x=>x.uid===uid)?.email||'All workspaces'):a==='revoke'?'Revoke '+user.keys.find(x=>x.id===v)?.name+' immediately? Integrations using this key will stop.':'Remove '+v+' from your workspace?'
   return modal('Confirm change','<p>'+esc(msg)+'</p><div class="actions">'+btn('Cancel','close')+btn('Confirm','yes'+a,v,'primary')+'</div>')
  }
  if(a==='next'||a==='prev'){
   const prev=admin.after;await loadAdmin(a==='next'?v:adminHistory.at(-1));if(a==='next')adminHistory.push(prev);else adminHistory.pop()
   render();return
  }
  if(a==='yescontrol'){const [action,uid]=v.split(':');await api('admin/control',{action,uid});dialog.close()}
  if(a==='yesrevoke'){await api('revoke',{id:v});dialog.close()}
  if(a==='yesremove-domain'){await api('remove-domain',{name:v});activeDNS='';dialog.close()}
  if(a==='settle'){await api('settle',{});toast('Payment confirmed')}
  await refresh()
 })(e)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openMobile){openMobile=false;$('.workspace')?.classList.remove('opened')}})
render()
api('me').then(async data=>{
 user=data
 if(!location.hash)location.hash='Overview'
 if(page()==='Admin'&&user.admin)await loadAdmin()
 render();await syncPayment()
}).catch(e=>{if(!e.message.startsWith('Sign in or'))handleError(e)})

