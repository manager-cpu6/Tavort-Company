import {quote,receipt as depositReceipt} from './binance.mjs'
import {manage,effective,limits} from './management.mjs'
import {authMail} from './auth-mail.mjs'
import {createHash,randomBytes,randomInt} from 'node:crypto'
import {plans} from './public/plans.mjs'
const H=v=>createHash('sha256').update(v).digest('hex'),token=()=>randomBytes(32).toString('hex')
const day=86400000
const ok=(v,status=400,message='Check your input.')=>{if(!v)throw Object.assign(Error(message),{status})}
const validDomain=s=>typeof s==='string'&&s.length<228&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(s)
const email=s=>typeof s==='string'&&s.length<=254&&/^[A-Za-z0-9_+%-]+(?:\.[A-Za-z0-9_+%-]+)*@[^@]+$/.test(s)&&s.split('@')[0].length<=64&&validDomain(s.split('@')[1])
const clean=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n&&!/[\x00-\x1F]/.test(s)
const put=(pk,sk,data,until)=>({pk,sk,data,until})
const check=row=>({...row,check:true})
const del=row=>({...row,remove:true})
const planOf=u=>u.expires>Date.now()?u.plan:'Free'
const data=row=>row.data
const invoiceBase='https://www.numelixa.com/api/tavort-mail'
const cryptoBase='https://checkout.tavort.com/'
const payUrl=i=>(i.amount?cryptoBase:invoiceBase)+'?id='+i.id
const ensureId=s=>ok(typeof s==='string'&&/^[0-9a-f]{64}$/.test(s))
export function makeService({get,list,commit,send,txt,domain,admin,mailFrom,cryptoReady=quote,payment=async (id,i)=>{
 if(i.amount)return depositReceipt(i)
 const r=await fetch(invoiceBase+'?status='+id,{redirect:'error',signal:AbortSignal.timeout(6000),cache:'no-store'})
 ok(r.ok,503,'Checkout unavailable. Check again later.');return r.json()
}}){
 const count=async(pk,sk,max,until)=>{
  const row=await get(pk,sk)||put(pk,sk,0)
  ok(row.data<max,429,'Limit reached. Try again later.')
  return {...row,data:row.data+1,until}
 }
 async function globalLimit(){
  const h=Math.floor(Date.now()/3600000)
  const row=await get('limits','rolling')||put('limits','rolling',{})
  const hours=Object.fromEntries(Object.entries(row.data).filter(([k])=>+k>=h-24))
  ok(Object.values(hours).reduce((a,b)=>a+b,0)<44000,429,'Service limit reached.')
  hours[h]=(hours[h]||0)+1
  return {...row,data:hours}
 }
 const reserve=async()=>Promise.all([globalLimit(),count('seconds',String(Math.floor(Date.now()/1000)),11,Date.now()+60000)])
 async function route({path,method,body:b={},ip,session,key,idem,after}){
  const now=Date.now(),today=new Date(now).toISOString().slice(0,10),month=today.slice(0,7)
  const post=method==='POST'
  const switches=async()=>await get('control','features')||put('control','features',{})
  if(!post&&(path.startsWith('/invoice/')||path.startsWith('/crypto-invoice/'))){
   const id=path.slice(path.indexOf('/',1)+1);ensureId(id)
   const i=(await get('invoices',id))?.data
   ok(i&&!!i.amount===path.startsWith('/crypto-invoice/'),404,'Unknown invoice.')
   const owner=await get('users',i.uid)
   ok(owner&&owner.data.invoice===id&&effective(owner.data)==='active'&&!owner.data.holds?.purchases&&!(await switches()).data.billing,409,'Invoice unavailable.')
   return {id,address:i.address,amount:i.amount,created:i.created,price:i.price,plan:i.plan,method:i.method,paid:i.paid,expires:i.expires,workspace:i.uid.slice(0,10)}
  }
  if(post&&path==='/login'){
   const address=String(b.email).trim().toLowerCase()
   ok(email(address)&&b.terms===true,400,'Enter your email and accept the rules.')
   const mode=b.mode??'auto'
   ok(['auto','register','login','recover'].includes(mode))
   const prior=await get('users',H(address))
   ok(prior||!(await switches()).data.registration,403,'New registrations are paused.')
   ok(!['locked','deleting'].includes(prior?.data.state),403,'Account unavailable. Contact Tavort.')
   const purpose=mode==='recover'?'recover':prior?'login':'register'
   const generation=prior?.data.generation||0
   const code=String(randomInt(10000000,100000000)),challenge=token()
   const limits=await Promise.all([count('otp',H(address)+Math.floor(now/60000),1,now+120000),count('otp',H(ip)+Math.floor(now/3600000),12,now+3600000),count('otp',today,1000,now+2*day)])
   await commit(...limits,...await reserve(),put('otp',challenge,{address,issued:now,generation,purpose,digest:H(challenge+code),attempts:0,until:now+300000},now+300000))
   await send(authMail(address,code,purpose))
   return {challenge}
  }
  if(post&&path==='/verify'){
   ensureId(b.challenge)
   const row=await get('otp',b.challenge),o=row?.data
   ok(o&&o.until>now&&o.attempts<5,401,'Request a fresh code.')
   if(!/^\d{8}$/.test(b.code)||H(b.challenge+b.code)!==o.digest){
    o.attempts++
    await commit({...row,until:o.until})
    ok(false,401,'Invalid code.')
   }
   const uid=H(o.address),user=await get('users',uid),s=token(),lifetime=o.address===admin?1800:86400
   const existing=user?.data
   const removed=await get('removed',uid)
   ok(!removed||(o.issued||0)>removed.data,401,'Request a fresh code.')
   ok(!['locked','deleting'].includes(existing?.state),403,'Account unavailable.')
   const features=await switches()
   ok(existing||!features.data.registration,403,'Registrations paused.')
   ok((o.generation||0)===(existing?.generation||0),401,'Request a fresh code.')
   if(o.purpose==='recover'&&!existing){
    await commit(del(row))
    ok(false,404,'No workspace is linked to this address. Create an account first.')
   }
   const owner=user||put('users',uid,{email:o.address,uid,created:now,generation:token(),state:'active',keys:[],domains:[],plan:'Free',expires:0,terms:now})
   owner.data.state=effective(owner.data)
   if(o.purpose==='recover')owner.data.generation=token()
   await commit(...(existing?[]:[check(features)]),del(row),put('sessions',H(s),{uid,generation:owner.data.generation||0},now+lifetime*1000),owner)
   return {cookie:s,lifetime}
  }
  const api=path.startsWith('/v1/')
  const access=api?(typeof key==='string'&&/^tm_live_[a-f0-9]{64}$/.test(key)&&await get('keys',H(key))):(session&&await get('sessions',H(session)))
  ok(access,401,'Sign in or provide a valid API key.')
  const uid=access.data.uid||access.data,user=await get('users',uid),u=user?.data
  ok(u,401,'Sign in again.')
  if(!api)ok((access.data.generation||0)===(u.generation||0),401,'Sign in again.')
  ok(!['locked','deleting'].includes(u.state),401,'Account unavailable.')
  u.state=effective(u)
  const elevated=!api&&u.email===admin,plan=planOf(u),p=limits(u,plan)
  const holds=u.holds||{}
  if(!api&&post&&path==='/logout'){await commit(del(access));return {cookie:'',lifetime:0}}
  if(!api&&path.startsWith('/admin')){
   ok(elevated,403,'Admin only.')
   return manage({get,list,commit,post,path,after,b,uid,access,admin})
  }
  const allowedDomains=u.domains.slice(0,p.domains).filter(name=>!u.disabled?.includes(name))
  const apiKey=api&&u.keys.slice(0,p.keys).find(x=>x.id===access.sk)
  if(api){
   ok(u.state==='active'&&apiKey&&!apiKey.disabled,403,'This API key is inactive.')
   const names=apiKey.domain?allowedDomains.filter(n=>n===apiKey.domain):allowedDomains
   const records=await Promise.all(names.map(n=>get(uid,'domain'+n)))
   ok(records.some(r=>r?.data.verified),403,'Verify your sending domain first.')
  }
  // Persist the last DNS state, including ownership loss, in both views.
  function mark(item,verified,owns){
   const d=item.data
   d.verified=!!verified;d.owns=!!owns;d.checked=now
   u.verified=(u.verified||[]).filter(name=>name!==d.name)
   if(d.verified)u.verified.push(d.name)
  }
  async function liveDomain(name){
   ok(allowedDomains.includes(name),403,'Choose a verified domain in your plan.')
   const item=await get(uid,'domain'+name),d=item?.data
   ok(d?.verified&&d.dkim,403,'Verify ownership and DKIM before continuing.')
   const owns=await txt('_tavort.'+name,d.proof)
   const signed=owns&&await txt(d.selector+'._domainkey.'+name,d.dkim)&&await domain(name,d.selector,false)
   if(signed)d.mail=await mailFrom(name)
   d.signed=!!signed
   const ready=signed&&d.mail.state==='active'
   mark(item,ready,owns)
   if(!ready){
    await commit(user,item)
    ok(false,403,'DNS verification has changed. Recheck the records on Domains.')
   }
   return item
  }
  const usage=async()=>({plan,limits:p,monthly:(await get(uid,'month'+month))?.data||0,daily:(await get(uid,'day'+today))?.data||0,state:u.state})
  if(!post&&path==='/v1/usage')return usage()
  if(!post&&path==='/me'){
   const domains=await Promise.all(u.domains.map(async name=>(await get(uid,'domain'+name)).data))
   for(const d of domains){if(d.verified&&!d.mail){d.signed=true;d.verified=false}}
   const logs=(await list('log'+uid,100)).map(data)
   return {...await usage(),holds,disabled:u.disabled||[],features:(await switches()).data,email:u.email,uid:uid.slice(0,10),keys:u.keys,domains,logs,admin:elevated,expires:u.expires,invoice:u.invoice?(await get('invoices',u.invoice))?.data:null,receipts:(await list('paid'+uid,20)).map(data),paused:!!(await get('control','pause'))?.data}
  }
  if(post&&path==='/revoke'){
   const k=u.keys.find(x=>x.id===b.id);ok(k)
   const item=await get('keys',k.id);ok(item?.data===uid)
   u.keys=u.keys.filter(x=>x!==k)
   await commit(user,del(item));return {ok:true}
  }
  if(post&&path==='/settle'){
   ok(u.invoice,404,'No invoice.')
   const item=await get('invoices',u.invoice),i=item.data
   if(i.paid)return {paid:true}
   if(i.amount)await commit(await count('settle',uid+Math.floor(now/60000),5,now+60000))
   const receipt=await payment(i.id,i).catch(()=>null)
   ok(receipt,503,'Payment verification unavailable. Retry without paying again.')
   ok(receipt.id===i.id&&receipt.paid===true&&receipt.price===i.price&&receipt.plan===i.plan,409,'Payment pending. Complete checkout, then check again.')
   const proof=[]
   if(i.amount){
    ok(receipt.amount===i.amount&&clean(receipt.depositId,128),409,'Unmatched deposit.')
    proof.push(put('deposits',H(receipt.depositId),i.id))
   }
   u.plan=i.plan;u.expires=Math.max(u.expires,now)+30*day;i.paid=true
   const entry={id:i.id,price:i.price,plan:i.plan,time:now,amount:i.amount,method:i.method,workspace:uid.slice(0,10)}
   await commit(check(access),...proof,user,item,put('receipts',now+i.id,entry),put('paid'+uid,now+i.id,entry))
   return {paid:true}
  }
  ok(u.state!=='suspended',403,'Sending suspended. Contact Tavort.')
  if(post&&path==='/checkout'){
   const features=await switches()
   ok(u.state==='active'&&!holds.purchases&&!features.data.billing,403,'Purchases are paused.')
   ok(Object.hasOwn(plans,b.plan)&&plans[b.plan].price&&['Crypto','Wallet'].includes(b.method))
   ok(plan==='Free'||plan===b.plan,409,'You can renew this plan or switch after expiry.')
   if(u.invoice){
    const prev=(await get('invoices',u.invoice)).data
    if(!prev.paid){
     if(prev.expires>now){ok(prev.plan===b.plan&&prev.method===b.method,409,'Resume your current invoice first.');return {url:payUrl(prev)}}
     const receipt=await payment(prev.id,prev)
     ok(receipt.paid===false,409,'Check the previous payment first.')
    }
   }
   const id=token();u.invoice=id
   const i={id,uid,price:plans[b.plan].price,plan:b.plan,method:b.method,expires:now+3600000,paid:false}
   const reserve=[]
   if(i.method==='Crypto'){
    await commit(await count('quotes',uid+Math.floor(now/60000),4,now+60000))
    i.address=await cryptoReady(i.price).catch(()=>null)
    ok(i.address,503,'Tavort crypto deposits are not available yet. No invoice created.')
    i.created=now
    i.amount=(i.price+randomInt(10000,50001)/1000000).toFixed(6)
    reserve.push(put('crypto-slots',i.amount,id,now+30*day))
   }
   await commit(check(access),check(features),user,put('invoices',id,i),...reserve)
   return {url:payUrl(i)}
  }
  if(post&&path==='/key'){
   ok(clean(b.name,45)&&u.keys.length<p.keys,400,'Check the name or key limit.')
   const features=await switches()
   ok(u.state==='active'&&!holds.keyCreation&&!features.data.keys,403,'Key creation is disabled.')
   const item=await liveDomain(b.domain)
   const secret='tm_live_'+token(),id=H(secret)
   u.keys.push({id,name:b.name,domain:b.domain,prefix:secret.slice(0,15),created:now})
   await commit(check(features),check(access),user,item,put('keys',id,uid));return {secret}
  }
  if(post&&path==='/domain'){
   const features=await switches()
   ok(!holds.domainCreation&&!features.data.domains,403,'Adding domains is paused.')
   await commit(await count('add-domains',uid+today,40,now+2*day))
   const name=String(b.name).trim().toLowerCase()
   ok(validDomain(name)&&!/(^|\.)(tavort\.com|tavort\.store|numelixa\.com)$/.test(name),400,'Use a valid domain you own.')
   ok(!u.domains.includes(name)&&u.domains.length<p.domains,409,'Domain exists or plan limit reached.')
   u.domains.push(name)
   const d={name,proof:'tavort-verification='+token(),selector:'tavort'+token().slice(0,10),owns:false,verified:false}
   await commit(check(features),user,put(uid,'domain'+name,d))
   return d
  }
  if(post&&path==='/remove-domain'){
   ok(u.domains.includes(b.name))
   const d=await get(uid,'domain'+b.name)
   ok(!d.data.dkim,409,'Contact support to retire a signing identity.')
   u.domains=u.domains.filter(n=>n!==b.name)
   await commit(user,del(d));return {ok:true}
  }
  if(post&&path==='/check'){
   ok(u.domains.includes(b.name)&&!u.disabled?.includes(b.name),403,'Domain is disabled.')
   const item=await get(uid,'domain'+b.name),d=item.data
   await commit(await count('checks',uid+Math.floor(now/60000),10,now+60000))
   const owns=await txt('_tavort.'+d.name,d.proof)
   if(!owns){
    d.signed=false;mark(item,false,false);await commit(item,user)
    return d
   }
   if(!d.dkim){
    const lock=await get('owners',d.name)
    ok(!lock||lock.data===uid,409,'Contact support for a domain transfer.')
    if(!lock)await commit(check(user),check(item),put('owners',d.name,uid))
    try{d.dkim=await domain(d.name,d.selector,true)}
    catch(e){if(e.name==='AlreadyExistsException')ok(false,409,'Existing sender. Contact Tavort support.');throw e}
    // Store the public key before slower network checks. Never regenerate it on a retry.
    mark(item,false,true)
    await commit(item,user)
    return d
   }else d.signed=!!(await txt(d.selector+'._domainkey.'+d.name,d.dkim)&&await domain(d.name,d.selector,false))
   try{d.mail=await mailFrom(d.name)}catch{d.mail={state:'retry'}}
   mark(item,d.signed&&d.mail.state==='active',true)
   await commit(item,user);return d
  }
  if(!post&&path.startsWith('/v1/emails/')){
   ok(/^\d{13}-[a-f0-9]{20}$/.test(path.slice(11)),404,'Message not found.')
   const row=await get('log'+uid,path.slice(11))
   ok(row&&(!apiKey.domain||row.data.from.split('@')[1]===apiKey.domain),404,'Message not found.');return row.data
  }
  if(post&&path==='/v1/emails'){
   ok(u.state==='active'&&!holds.sending,403,'Sending disabled by Tavort.')
   ok(email(b.to)&&email(b.from)&&clean(b.subject,200),422,'Use one recipient, sender and subject.')
   ok((cleanBody(b.text)||cleanBody(b.html))&&[b.text,b.html].every(x=>x===undefined||typeof x==='string'),422,'Provide text or HTML.')
   const name=b.from.split('@')[1]
   ok(!apiKey.domain||apiKey.domain===name,403,'This key is assigned to another domain.')
   ok(allowedDomains.includes(name),403,'Sender domain outside this plan.')
   const item=await get(uid,'domain'+name),d=item?.data
   ok(d?.verified,403,'Verify your sending domain.')
   const policy=await get('control','pause')||put('control','pause',false)
   ok(!policy.data,503,'Sending temporarily paused.')
   const blocked=await get('blocked',H(b.to.toLowerCase()))
   ok(!blocked,422,'Recipient suppressed.')
   if(idem){
    ok(clean(idem,100))
    const saved=await get('idem'+uid,idem)
    if(saved){
     ok(saved.data.hash===H(JSON.stringify(b)),409,'Use a new idempotency key.')
     const log=await get('log'+uid,saved.data.id);ok(log,409,'Activity cleared. This request was already processed.');return log.data
    }
   }
   if(d.mail?.state!=='active'||now-d.checked>3600000){
    await liveDomain(name)
    d.checked=now
   }
   const id=now+'-'+token().slice(0,20),log={id,time:now,to:b.to,from:b.from,status:'processing'}
   const checks=await Promise.all([count(uid,'month'+month,p.month,now+62*day),count(uid,'day'+today,p.day,now+32*day),count(uid,'sec'+Math.floor(now/1000),p.rate,now+60000)])
   await commit(check(user),check(access),check(policy),check(put('blocked',H(b.to.toLowerCase()),null)),d.checked===now?item:check(item),...checks,...await reserve(),put('log'+uid,id,log,now+30*day),...(idem?[put('idem'+uid,idem,{id,hash:H(JSON.stringify(b))},now+day)]:[]))
   try{await send({to:b.to,from:b.from,subject:b.subject,text:b.text,html:b.html,id,uid});log.status='accepted'}
   catch(e){log.status=e.$metadata?.httpStatusCode<500?'failed':'unknown'}
   const row=await get('log'+uid,id)
   if(row?.data.status==='processing')await commit({...row,data:log,until:now+30*day})
   ok(log.status==='accepted',502,'Message '+id+' was not confirmed. Check its status before retrying.')
   return log
  }
  ok(false,404,'Unknown endpoint.')
 }
 async function feedback(e){
  const tags=e.mail?.tags,uid=tags?.workspace?.[0],id=tags?.mailid?.[0]
  if(!uid||!id||tags['ses:configuration-set']?.[0]!=='tavort-mail')return
  const row=await get('log'+uid,id)
  if(!row)return
  const kind=e.eventType?.toLowerCase(),status={delivery:'delivered',bounce:'bounced',complaint:'complaint',reject:'failed',deliverydelay:'delayed','rendering failure':'failed'}[kind]
  if(!status||row.data.status===status||row.data.status==='complaint'||(row.data.status==='bounced'&&kind!=='complaint')||(row.data.status==='delivered'&&status==='delayed'))return
  row.data.status=status
  const writes=[{...row,until:row.data.time+30*day}]
  if(kind==='complaint'||(kind==='bounce'&&e.bounce?.bounceType==='Permanent')){
   const hash=H(row.data.to.toLowerCase())
   if(!await get('blocked',hash))writes.push(put('blocked',hash,true))
   const user=await get('users',uid)
   if(user&&user.data.state!=='deleting'){
    user.data.bounces=(user.data.bounces||0)+(kind==='bounce'?1:0)
    if(kind==='complaint'||user.data.bounces>=5){if(user.data.state==='locked')user.data.previousState='suspended';else user.data.state='suspended';user.data.bounces=0}
    writes.push(user)
   }
  }
  await commit(...writes)
 }
 return {route,feedback}
}
function cleanBody(value){return typeof value==='string'&&value.trim().length>0}
