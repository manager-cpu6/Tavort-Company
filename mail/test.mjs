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
 const mocks={get,list,commit,admin,send:async m=>out.push(m),txt:async()=>true,domain:async(n,s,p)=>p?'public':true,payment:async id=>({paid:true,price:5,plan:'Starter',id})}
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
  const {secret:k}=await call('/key',{name:'API'},s)
  const uid=out[0].uid||(await call('/admin',null,a)).accounts.find(x=>x.email==='a@example.com').uid
  await call('/admin/control',{uid,action:'active'},a)
  return {s,a,k,uid}
 }
 return {db,get,call,sign,out,feedback,start}
}
const message={from:'alice@owned.example',to:'bob@example.net',subject:'Hello',text:'Demo'}
test('OTP only once and admin access is separate',async()=>{
 const {sign,call,out}=fixture()
 const {challenge}=await call('/login',{email:'a@example.com',terms:true})
 const code=out[0].text.match(/\d{8}/)[0]
 const {cookie}=await call('/verify',{challenge,code})
 await assert.rejects(call('/verify',{challenge,code}),{status:401})
 await assert.rejects(call('/admin',null,cookie),{status:403})
 await assert.rejects(call('/checkout',{plan:'Starter',method:'Wallet'},cookie),{status:403})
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
test('approval requires verified DNS, plan checkout requires approval',async()=>{
 const {call,sign}=fixture(),s=await sign('sender@example.com'),a=await sign('boss@example.com')
 await call('/domain',{name:'own.example'},s)
 const {accounts}=await call('/admin',null,a)
 const {uid}=accounts.find(x=>x.email==='sender@example.com')
 await assert.rejects(call('/admin/control',{uid,action:'active'},a),{status:409})
 await assert.rejects(call('/checkout',{plan:'Business',method:'Wallet'},s),{status:403})
 await call('/remove-domain',{name:'own.example'},s)
 assert.equal((await call('/me',null,s)).domains.length,0)
})
test('mismatched payment cannot change plan and another workspace cannot read logs',async()=>{
 const {start,sign,call}=fixture(),{s,k}=await start()
 await call('/checkout',{plan:'Pro',method:'Wallet'},s)
 await assert.rejects(call('/settle',{},s),{status:409})
 assert.equal((await call('/me',null,s)).plan,'Free')
 const {id}=await call('/v1/emails',message,null,k)
 const other=await sign('second@example.com')
 const {secret}=await call('/key',{name:'other'},other)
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
