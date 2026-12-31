import {randomBytes} from 'node:crypto'
import {plans} from './public/plans.mjs'
const day=86400000
const nonce=()=>randomBytes(24).toString('hex')
const put=(pk,sk,data,until)=>({pk,sk,data,until})
const del=row=>({...row,remove:true})
const guard=row=>({...row,check:true})
function requireThat(ok,message='Invalid change.',status=400){
 if(!ok)throw Object.assign(Error(message),{status})
}
export const effective=a=>a.state==='review'?'active':a.state
export const limits=(a,plan)=>({...plans[plan],...(a.caps||{})})
const planOf=a=>a.expires>Date.now()?a.plan:'Free'
const flags=['registration','domains','keys','billing']
const holds=['sending','keyCreation','domainCreation','purchases']
const ceilings={day:10000,month:100000,rate:8,keys:30,domains:25}
const isId=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id)
const details=a=>({uid:a.uid,email:a.email,created:a.created,plan:planOf(a),expires:a.expires,state:effective(a),verified:a.verified||[],domains:a.domains,keys:a.keys.length,bounces:a.bounces||0,holds:a.holds||{},caps:a.caps||{},disabled:a.disabled||[]})
export async function manage({get,list,commit,post,path,after,b,uid,access,admin}){
 const now=Date.now(),today=new Date(now).toISOString().slice(0,10)
 const control=await get('control','features')||put('control','features',{})
 if(!post&&path==='/admin'){
  if(after)requireThat(isId(after))
  const rows=await list('users',51,after),accounts=rows.slice(0,50).map(x=>details(x.data))
  const [events,invoices,usage,pause]=await Promise.all([list('audit',60),list('receipts',60),get('limits','rolling'),get('control','pause')])
  return {accounts,features:control.data,next:rows.length>50?accounts.at(-1).uid:null,events:events.map(x=>x.data),invoices:invoices.map(x=>x.data),usage:usage?.data||{},paused:!!pause?.data}
 }
 requireThat(post&&['/admin/control','/admin/workspace'].includes(path),'Unknown endpoint.',404)
 const action=b.action
 const event=put('audit',now+nonce(),{time:now,action,target:b.uid||'All'},now+180*day)
 if(path==='/admin/control'&&['pause','resume','feature'].includes(action)){
  event.data.target='All'
  if(action==='feature'){
   requireThat(flags.includes(b.feature)&&typeof b.block==='boolean')
   control.data[b.feature]=b.block
   event.data.action=b.feature+(b.block?' paused':' resumed')
   await commit(guard(access),control,event)
  }else{
   const flag=await get('control','pause')||put('control','pause',false)
   await commit(guard(access),{...flag,data:action==='pause'},event)
  }
  return {ok:true}
 }
 requireThat(isId(b.uid))
 const target=await get('users',b.uid),a=target?.data
 requireThat(a&&a.uid===b.uid,'Workspace not found.',404)
 if(path==='/admin/workspace'){
  const [daily,monthly,paid,domains]=await Promise.all([get(a.uid,'day'+today),get(a.uid,'month'+today.slice(0,7)),list('paid'+a.uid,20),Promise.all(a.domains.map(n=>get(a.uid,'domain'+n)))])
  return {...details(a),daily:daily?.data||0,monthly:monthly?.data||0,paid:paid.map(x=>x.data),keyList:a.keys.map(({id,name,prefix,domain,created,disabled})=>({id,name,prefix,domain,created,disabled})),dns:domains.filter(Boolean).map(({data:d})=>({name:d.name,verified:d.verified,checked:d.checked,owns:d.owns,mail:d.mail,dkim:!!d.dkim}))}
 }
 requireThat(a.uid!==uid&&a.email!==admin,'The owner account is protected.',403)
 requireThat(a.state!=='deleting'||action==='erase','Deletion is in progress.',409)
 const writes=[]
 if(['active','suspended','locked','unlock','logout'].includes(action)){
  if(action==='unlock'){requireThat(a.state==='locked');a.state=a.previousState||'active'}
  if(action==='locked'){if(a.state!=='locked')a.previousState=effective(a);a.state='locked'}
  if(['active','suspended'].includes(action))a.state=action
  if(['logout','locked','suspended'].includes(action))a.generation=nonce()
 }else if(action==='hold'){
  requireThat(holds.includes(b.feature)&&typeof b.block==='boolean')
  a.holds={...a.holds,[b.feature]:b.block}
  event.data.action=b.feature+(b.block?' restricted':' restored')
 }else if(action==='allowance'){
  requireThat(Object.hasOwn(ceilings,b.metric)&&Number.isSafeInteger(b.value)&&b.value>0&&b.value<=ceilings[b.metric])
  a.caps={...a.caps,[b.metric]:b.value}
  event.data.action=b.metric+' limit '+b.value
 }else if(action==='reset-limits'){delete a.caps}
 else if(action==='plan'){
  requireThat(Object.hasOwn(plans,b.plan)&&Number.isInteger(b.days)&&b.days>=1&&b.days<=365)
  a.plan=b.plan;a.expires=b.plan==='Free'?0:now+b.days*day
  event.data.action='Assigned '+b.plan+(a.expires?' for '+b.days+' days':'')
 }else if(action==='extend'){
  requireThat(planOf(a)!=='Free'&&Number.isInteger(b.days)&&b.days>0&&b.days<=365)
  a.expires+=b.days*day
  event.data.action='Extended by '+b.days+' days'
 }else if(action==='reset-bounces'){a.bounces=0}
 else if(['key-off','key-on','revoke','revoke-all'].includes(action)){
  const all=action==='revoke-all',keys=all?a.keys:a.keys.filter(k=>k.id===b.id)
  requireThat(keys.length>0,'Key not found.',404)
  if(action==='key-off'||action==='key-on')keys[0].disabled=action==='key-off'
  else{
   for(const k of keys){const row=await get('keys',k.id);if(row?.data===a.uid)writes.push(del(row))}
   a.keys=a.keys.filter(k=>!keys.includes(k))
  }
 }else if(['domain-off','domain-on','reverify','remove-pending'].includes(action)){
  requireThat(a.domains.includes(b.name))
  const row=await get(a.uid,'domain'+b.name)
  requireThat(row,'Missing record.',404)
  if(action!=='reverify')a.disabled=(a.disabled||[]).filter(n=>n!==b.name)
  if(action==='domain-off')a.disabled.push(b.name)
  if(action==='reverify'){
   a.verified=(a.verified||[]).filter(n=>n!==b.name)
   row.data.proof='tavort-verification='+nonce()
   row.data.owns=false;row.data.signed=false;row.data.verified=false;row.data.checked=0
   writes.push(row)
  }
  if(action==='remove-pending'){
   requireThat(!row.data.dkim&&!row.data.verified,'This domain has a signing identity. Disable it instead.',409)
   a.domains=a.domains.filter(n=>n!==b.name);writes.push(del(row))
  }
 }else if(action==='erase'||action==='clear-logs'){
  requireThat(b.confirm===a.email,'Enter the exact account email to confirm.')
  const erase=action==='erase'
  if(erase&&a.state!=='deleting'){
   if(a.invoice){
    const inv=(await get('invoices',a.invoice))?.data
    requireThat(!inv||inv.paid||inv.expires<now-60000,'Wait for the open invoice to expire or settle.',409)
   }
   a.state='deleting';a.generation=nonce()
   await commit(guard(access),target,put('audit',now+nonce(),{time:now,action:'erase started',target:a.uid},now+180*day))
   return {more:true}
  }
  // Keep each erase step bounded and resumable. Retain the separate financial ledger.
  const groups=erase?['log'+a.uid,'idem'+a.uid,'paid'+a.uid,a.uid]:['log'+a.uid]
  for(const group of groups){
   const batch=await list(group,80)
   if(batch.length){
    await commit(guard(access),guard(target),...batch.map(del))
    return {more:true}
   }
  }
  if(erase){
   const records=await Promise.all([...a.keys.map(k=>get('keys',k.id)),...a.domains.map(n=>get('owners',n))])
   const revoked=records.filter(row=>row?.data===a.uid).map(del)
   const marker=await get('removed',a.uid)||put('removed',a.uid,now)
   await commit(guard(access),del(target),...revoked,{...marker,data:now,until:now+2*day},event)
   return {ok:true}
  }
 }else requireThat(false)
 await commit(guard(access),target,event,...writes)
 return {ok:true}
}
