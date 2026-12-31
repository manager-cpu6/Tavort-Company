import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeService} from './service.mjs'
function fixture(){
 const db=new Map(),out=[],admin='boss@example.com',id=(p,s)=>JSON.stringify([p,s])
 const get=async(p,s)=>structuredClone(db.get(id(p,s)))
 let rev=0
 async function commit(...rows){
  const seen=new Set()
  for(const r of rows){
   const k=id(r.pk,r.sk);assert(!seen.has(k));seen.add(k)
   if(db.get(k)?.version!==r.version)throw Object.assign(Error('collision'),{status:409})
  }
  for(const r of rows){
   if(r.check)continue
   const k=id(r.pk,r.sk)
   if(r.remove)db.delete(k)
   else db.set(k,structuredClone({...r,version:String(++rev)}))
  }
 }
 const list=async(p,n)=>[...db.values()].filter(r=>r.pk===p).slice(0,n)
 const mocks={cryptoReady:async()=>'0x'+'a'.repeat(40),mailFrom:async()=>({state:'active'}),get,list,commit,admin,send:async m=>out.push(m),txt:async()=>true,domain:async(n,s,p)=>p?'public':true,payment:async (id,i)=>({paid:true,amount:i.amount,depositId:'tx1',price:5,plan:'Starter',id})}
 const {route,feedback}=makeService(mocks)
 const call=(path,body={},session,key,idem)=>route({path,method:body?'POST':'GET',body,session,key,idem,ip:'local'})
 async function sign(email){
  const {challenge}=await call('/login',{email,terms:true})
  const code=out.at(-1).text.match(/\d{8}/)[0]
  return (await call('/verify',{challenge,code})).cookie
 }
 async function start(){
  const s=await sign('a@example.com'),a=await sign(admin)
  await call('/domain',{name:'owned.example'},s)
  await call('/check',{name:'owned.example'},s)
  await call('/check',{name:'owned.example'},s)
  const uid=(await call('/admin',null,a)).accounts.find(x=>x.email==='a@example.com').uid
  const {secret:k}=await call('/key',{name:'API',domain:'owned.example'},s)
  return {s,a,k,uid}
 }
 return {db,get,call,sign,out,feedback,start,mocks}
}
const message={from:'alice@owned.example',to:'bob@example.net',subject:'Hello',text:'Demo'}
test('OTP only once and admin access is separate',async()=>{
 const {sign,call,out}=fixture()
 const {challenge}=await call('/login',{email:'a@example.com',terms:true})
 const code=out[0].text.match(/\d{8}/)[0]
 const {cookie}=await call('/verify',{challenge,code})
 await assert.rejects(call('/verify',{challenge,code}),{status:401})
 await assert.rejects(call('/admin',null,cookie),{status:403})
 assert.equal((await call('/me',null,cookie)).state,'active')
 await call('/logout',{},cookie)
 await assert.rejects(call('/me',null,cookie),{status:401})
})
test('DNS proof before provisioning, exact domain, limits, replay and key revocation',async()=>{
 const {start,call,out}=fixture(),{s,k}=await start()
 assert.equal((await call('/me',null,s)).domains[0].verified,true)
 await assert.rejects(call('/domain',{name:'another.example'},s),{status:409})
 await assert.rejects(call('/v1/emails',{...message,from:'hi@other.example'},null,k),{status:403})
 const id=await call('/v1/emails',message,null,k,'one')
 assert.equal((await call('/v1/emails',message,null,k,'one')).id,id.id)
 assert.equal(out.length,3)
 assert.equal((await call('/v1/emails/'+id.id,null,null,k)).status,'accepted')
 await assert.rejects(call('/v1/emails',{...message,text:'Other'},null,k,'one'),{status:409})
 const {keys}=await call('/me',null,s)
 await call('/revoke',{id:keys[0].id},s)
 await assert.rejects(call('/v1/usage',null,null,k),{status:401})
})
test('concurrent sends cannot exceed a free rate slot',async()=>{
 const {call,start}=fixture(),{k}=await start()
 const result=await Promise.allSettled([1,2,3].map(()=>call('/v1/emails',message,null,k)))
 assert.equal(result.filter(r=>r.status==='fulfilled').length,1)
 assert.equal((await call('/v1/usage',null,null,k)).daily,1)
})
test('feedback isolation, complaint, suspension and suppression',async()=>{
 const {start,call,feedback}=fixture(),{a,uid,k}=await start()
 const {id}=await call('/v1/emails',message,null,k)
 const mail={tags:{workspace:[uid],mailid:[id],'ses:configuration-set':['tavort-mail']}}
 await feedback({mail,eventType:'Delivery'})
 assert.equal((await call('/v1/emails/'+id,null,null,k)).status,'delivered')
 await feedback({mail,eventType:'Complaint'})
 await assert.rejects(call('/v1/emails',message,null,k),{status:403})
 await call('/admin/control',{action:'active',uid},a)
 await assert.rejects(call('/v1/emails',message,null,k),{status:422})
})
test('payment settled once with a matching receipt only',async()=>{
 const {start,call}=fixture(),{s}=await start()
 const invoice=await call('/checkout',{plan:'Starter',method:'Crypto'},s)
 assert.equal((await call('/checkout',{plan:'Starter',method:'Crypto'},s)).url,invoice.url)
 await call('/settle',{},s)
 const u=await call('/me',null,s)
 assert.equal(u.plan,'Starter')
 await call('/settle',{},s)
 assert.equal((await call('/me',null,s)).expires,u.expires)
})
test('active immediately, unlocking and billing work without a domain',async()=>{
 const {call,sign}=fixture(),s=await sign('sender@example.com'),a=await sign('boss@example.com')
 await call('/domain',{name:'own.example'},s)
 const {accounts}=await call('/admin',null,a)
 const {uid}=accounts.find(x=>x.email==='sender@example.com')
 await call('/admin/control',{uid,action:'active'},a)
 assert.match((await call('/checkout',{plan:'Business',method:'Wallet'},s)).url,/numelixa/)
 await call('/remove-domain',{name:'own.example'},s)
 assert.equal((await call('/me',null,s)).domains.length,0)
})
test('mismatched payment cannot change plan and another workspace cannot read logs',async()=>{
 const {start,sign,call}=fixture(),{s,k,a}=await start()
 await call('/checkout',{plan:'Pro',method:'Wallet'},s)
 await assert.rejects(call('/settle',{},s),{status:409})
 assert.equal((await call('/me',null,s)).plan,'Free')
 const {id}=await call('/v1/emails',message,null,k)
 const other=await sign('second@example.com')
 const admin=await call('/admin',null,a)
 await call('/domain',{name:'second.example'},other)
 for(let n=0;n<2;n++)await call('/check',{name:'second.example'},other)
 await call('/admin/control',{uid:admin.accounts.find(x=>x.email==='second@example.com').uid,action:'active'},a)
 const {secret}=await call('/key',{name:'other',domain:'second.example'},other)
 await assert.rejects(call('/v1/emails/'+id,null,null,secret),{status:404})
 await assert.rejects(call('/admin',null,other,secret),{status:403})
})
test('global pause and daily cap are enforced before sending',async()=>{
 const {start,call,db,out}=fixture(),{a,uid,k}=await start()
 await call('/admin/control',{action:'pause'},a)
 await assert.rejects(call('/v1/emails',message,null,k),{status:503})
 await call('/admin/control',{action:'resume'},a)
 const sk='day'+new Date().toISOString().slice(0,10)
 db.set(JSON.stringify([uid,sk]),{pk:uid,sk,data:100,version:'v1'})
 await assert.rejects(call('/v1/emails',message,null,k),{status:429})
 assert.equal(out.length,2)
})
test('no key without ownership, DKIM and a selected domain',async()=>{
 const {call,sign,db}=fixture(),s=await sign('sender@example.com'),a=await sign('boss@example.com')
 const create=()=>call('/key',{name:'Prod',domain:'store.example'},s)
 await assert.rejects(create(),{status:403})
 await call('/domain',{name:'store.example'},s)
 await assert.rejects(create(),{status:403})
 await call('/check',{name:'store.example'},s)
 await assert.rejects(create(),{status:403})
 await call('/check',{name:'store.example'},s)
 assert(![...db.values()].some(v=>v.pk==='keys'))
 const uid=(await call('/admin',null,a)).accounts.find(x=>x.email==='sender@example.com').uid
 await assert.rejects(call('/key',{name:'test'},s),{status:403})
 await assert.rejects(call('/key',{name:'test',domain:'other.example'},s),{status:403})
 assert.match((await create()).secret,/^tm_live_/)
})
test('lost TXT or DKIM disables key creation and active keys on recheck',async()=>{
 for(const what of ['txt','domain']){
  const {start,db,mocks}=fixture(),{s,k}=await start()
  const live=makeService({...mocks,[what]:async()=>false}).route
  await assert.rejects(live({path:'/key',method:'POST',session:s,body:{name:'Prod',domain:'owned.example'}}),{status:403})
  await assert.rejects(live({path:'/v1/usage',key:k,method:'GET'}),{status:403})
  assert.equal([...db.values()].filter(v=>v.pk==='keys').length,1)
 }
})
test('one-domain keys cannot send or read across another verified domain',async()=>{
 const {start,call}=fixture(),{s,k}=await start()
 await call('/checkout',{plan:'Starter',method:'Wallet'},s);await call('/settle',{},s)
 await call('/domain',{name:'second.example'},s)
 for(let n=0;n<2;n++)await call('/check',{name:'second.example'},s)
 const {secret}=await call('/key',{name:'New',domain:'second.example'},s)
 const msg={...message,from:'no-reply@second.example'}
 await assert.rejects(call('/v1/emails',msg,null,k),{status:403})
 const {id}=await call('/v1/emails',msg,null,secret)
 await assert.rejects(call('/v1/emails/'+id,null,null,k),{status:404})
})
test('recovery signs out older sessions, preserves the workspace and brands the email',async()=>{
 const {sign,out,call,db}=fixture(),email='first@example.net',s=await sign(email)
 assert.match(out[0].subject,/Verify/)
 assert.match(out[0].html,/assets\/icon\.png/)
 for(const [k,v] of db)if(v.pk==='otp')db.delete(k)
 const {challenge}=await call('/login',{email,mode:'recover',terms:true})
 assert.match(out[1].subject,/Recover/)
 const code=out[1].text.match(/\d{8}/)[0]
 assert(out[1].html.includes(code))
 const {cookie}=await call('/verify',{code,challenge})
 await assert.rejects(call('/me',null,s),{status:401})
 assert.equal((await call('/me',null,cookie)).email,email)
})
test('provider status alone cannot override a missing DKIM TXT',async()=>{
 const {start,mocks}=fixture(),{s}=await start()
 const live=makeService({...mocks,txt:async host=>host.startsWith('_tavort.')}).route
 await assert.rejects(live({path:'/key',method:'POST',session:s,body:{name:'Prod',domain:'owned.example'}}),{status:403})
 const {domains}=await live({path:'/me',session:s,method:'GET'})
 assert.equal(domains[0].owns,true)
 assert.equal(domains[0].verified,false)
})
test('legacy pending accounts open automatically and locked accounts lose access',async()=>{
 const {start,call,db}=fixture(),{uid,k,s,a}=await start()
 const row=[...db.values()].find(v=>v.pk==='users'&&v.sk===uid)
 row.data.state='review'
 assert.equal((await call('/me',null,s)).state,'active')
 assert.equal((await call('/v1/usage',null,null,k)).state,'active')
 await call('/admin/control',{uid,action:'locked'},a)
 await assert.rejects(call('/v1/usage',null,null,k),{status:401})
 await assert.rejects(call('/me',null,s),{status:401})
 await call('/admin/control',{uid,action:'active'},a)
 await assert.rejects(call('/me',null,s),{status:401})
 await assert.rejects(call('/admin/control',{uid:row.data.uid,action:'locked'},s),{status:401})
})
test('per-user restrictions, global switches, key and domain controls, plans and audit',async()=>{
 const {start,call}=fixture(),{uid,k,s,a}=await start()
 const control=(action,b={})=>call('/admin/control',{action,uid,...b},a)
 const info=await call('/admin/workspace',{uid},a)
 const id=info.keyList[0].id
 for(const action of ['key-off','domain-off']){
  await control(action,{id,name:'owned.example'})
  await assert.rejects(call('/v1/usage',null,null,k),{status:403})
  await control(action.replace('off','on'),{id,name:'owned.example'})
  assert.equal((await call('/v1/usage',null,null,k)).state,'active')
 }
 await control('plan',{plan:'Starter',days:15})
 await control('extend',{days:5})
 await control('allowance',{metric:'month',value:750})
 assert.equal((await call('/me',null,s)).limits.month,750)
 await control('reset-limits')
 assert.equal((await call('/me',null,s)).limits.month,10000)
 await control('hold',{feature:'sending',block:true})
 await assert.rejects(call('/v1/emails',message,null,k),{status:403})
 await control('feature',{feature:'billing',block:true})
 await assert.rejects(call('/checkout',{plan:'Starter',method:'Crypto'},s),{status:403})
 await control('feature',{feature:'keys',block:true})
 await assert.rejects(call('/key',{name:'next',domain:'owned.example'},s),{status:403})
 await control('revoke-all')
 await assert.rejects(call('/v1/usage',null,null,k),{status:401})
 assert((await call('/admin',null,a)).events.length>=10)
})
test('account deletion requires exact target, invalidates keys and preserves owner',async()=>{
 const {call,start,db}=fixture(),{s,a,k,uid}=await start()
 const owner=(await call('/admin',null,a)).accounts.find(x=>x.email==='boss@example.com')
 const erase=(uid,confirm)=>call('/admin/control',{action:'erase',uid,confirm},a)
 await assert.rejects(erase(owner.uid,owner.email),{status:403})
 await assert.rejects(erase(uid,'wrong@example.com'),{status:400})
 await call('/v1/emails',message,null,k)
 let n=0;while((await erase(uid,'a@example.com')).more)assert(++n<10)
 await assert.rejects(call('/me',null,s),{status:401})
 await assert.rejects(call('/v1/usage',null,null,k),{status:401})
 assert(![...db.values()].some(r=>[uid,'log'+uid].includes(r.pk)))
 assert.equal((await call('/admin',null,a)).accounts.length,1)
})

import {checkReturnPath} from './return-path.mjs'
import {match,quote} from './binance.mjs'
test('MX requires an exact regional target, SPF and no competing return path',async()=>{
 let writes=0,attrs={}
 const opts={resolveCname:async()=>[],resolveMx:async()=>[{exchange:'feedback-smtp.eu-north-1.amazonses.com.',priority:10}],resolveTxt:async()=>[['v=spf1 include:amazonses.com ~all']],read:async()=>attrs,enable:async (name,host)=>{assert.equal(host,'tavort.owned.example');writes++}}
 const run=async custom=>(await checkReturnPath('owned.example',{...opts,...custom})).state
 assert.equal(await run({resolveMx:async()=>[]}), 'pending')
 assert.equal(await run({resolveTxt:async()=>[['v=spf1 -all']]}),'pending')
 attrs={MailFromDomain:'elsewhere.owned.example'}
 assert.equal(await run(),'conflict')
 assert.equal(writes,0)
 attrs={}
 assert.equal(await run(),'activating')
 attrs={MailFromDomain:'tavort.owned.example',MailFromDomainStatus:'SUCCESS',BehaviorOnMxFailure:'REJECT_MESSAGE'}
 assert.equal(await run(),'active')
 assert.equal(writes,1)
})
test('legacy default mail path cannot send or issue another key',async()=>{
 const {db,start,mocks}=fixture(),{uid,k,s}=await start()
 const item=[...db.values()].find(r=>r.pk===uid&&r.sk==='domainowned.example')
 delete item.data.mail
 const {route}=makeService({...mocks,mailFrom:async()=>({state:'pending'})})
 await assert.rejects(route({method:'POST',path:'/v1/emails',key:k,body:message}),{status:403})
 await assert.rejects(route({method:'POST',path:'/key',session:s,body:{name:'new',domain:'owned.example'}}),{status:403})
 assert.equal((await route({path:'/me',session:s})).domains[0].verified,false)
})
test('crypto is separate, closed without credentials and bound to one deposit',async()=>{
 const {call,sign,mocks}=fixture(),s=await sign('crypto@example.com')
 const body={plan:'Starter',method:'Crypto'}
 const disabled=makeService({...mocks,cryptoReady:async()=>null})
 await assert.rejects(disabled.route({method:'POST',path:'/checkout',session:s,body}),{status:503})
 const {url}=await call('/checkout',body,s)
 assert.equal(new URL(url).host,'checkout.tavort.com')
 const id=new URL(url).searchParams.get('id')
 await assert.rejects(call('/invoice/'+id,null),{status:404})
 const i=await call('/crypto-invoice/'+id,null)
 assert.match(i.amount,/^5\.0\d{5}$/)
 await call('/settle',{},s)
 await call('/checkout',body,s)
 await assert.rejects(call('/settle',{},s),{status:409})
})
test('only exact confirmed BEP20 deposits within the window count',async()=>{
 const address='0x'+'a'.repeat(40),i={address,amount:'5.018900',created:1,expires:100}
 const d={address,amount:'5.0189',status:1,network:'BSC',coin:'USDT',id:'1',txId:'tx',insertTime:20}
 assert.equal(match(i,[d]),d)
 for(const patch of [{coin:'USDC'},{network:'ETH'},{status:0},{insertTime:101},{amount:'5.018901'},{address:'0x'+'1'.repeat(40)}])assert.equal(match(i,[{...d,...patch}]),undefined)
 assert.throws(()=>match(i,[d,d]))
 const api=async path=>path.endsWith('address')?{address,coin:'USDT'}:[{coin:'USDT',networkList:[{network:'BSC',depositEnable:true}]}]
 assert.equal(await quote(5,api),address)
})


test('branded alias checks Tavort MX/SPF and waits for the exact customer MAIL FROM',async()=>{
 const sender='letters.example',host='tavort.'+sender
 const calls=[]
 let attrs={}
 const opts={
  resolveCname:async h=>{assert.equal(h,host);return ['SEND.Tavort.COM.']},
  resolveMx:async h=>{assert.equal(h,'send.tavort.com');return [{priority:10,exchange:'feedback-smtp.eu-north-1.amazonses.com'}]},
  resolveTxt:async h=>{assert.equal(h,'send.tavort.com');return [['v=spf1 ','include:amazonses.com ~all']]},
  read:async n=>{assert.equal(n,sender);return attrs},
  enable:async (n,h)=>calls.push([n,h])
 }
 const check=overrides=>checkReturnPath(sender,{...opts,...overrides})
 assert.equal((await check({resolveCname:async()=>['send.tavort.com.example.']})).state,'wrong-alias')
 assert.equal((await check({resolveMx:async()=>[]})).state,'pending')
 assert.equal((await check({resolveTxt:async()=>[]})).state,'pending')
 assert.deepEqual(calls,[])
 assert.equal((await check()).state,'activating')
 assert.deepEqual(calls,[[sender,host]])
 attrs={MailFromDomain:host,MailFromDomainStatus:'PENDING',BehaviorOnMxFailure:'REJECT_MESSAGE'}
 assert.equal((await check()).state,'activating')
 attrs.MailFromDomainStatus='SUCCESS'
 assert.deepEqual(await check(),{mx:true,spf:true,mode:'alias',state:'active'})
 assert.equal(calls.length,1)
})
test('established direct return paths continue to work without an alias',async()=>{
 const name='legacy.example'
 const result=await checkReturnPath(name,{
  resolveCname:async()=>{throw Object.assign(Error(),{code:'ENODATA'})},
  resolveMx:async host=>{assert.equal(host,'tavort.'+name);return [{priority:10,exchange:'feedback-smtp.eu-north-1.amazonses.com.'}]},
  resolveTxt:async()=>[['v=spf1 include:amazonses.com ~all']],
  read:async()=>({MailFromDomain:'tavort.'+name,BehaviorOnMxFailure:'REJECT_MESSAGE',MailFromDomainStatus:'SUCCESS'})
 })
 assert.equal(result.mode,'direct')
 assert.equal(result.state,'active')
})

