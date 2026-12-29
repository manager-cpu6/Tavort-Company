import handler from './api/account.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const cookies={}
async function invoke(url,method='GET',same=true,host='tavort.com'){
 const headers={host,origin:same?'https://'+host:'https://other.example','x-tavort':'account'}
 const r={status(n){this.n=n;return this},setHeader(k,v){if(k==='Set-Cookie')for(let line of [v].flat()){const [key,value]=line.split(';')[0].split('=');cookies[key]=value;assert.match(line,/HttpOnly; Secure; SameSite=Lax/)}else this[k]=v},end(){},json(obj){this.data=obj}}
 await handler({url,headers,cookies,method},r)
 return r
}
assert.equal((await invoke('/api/account?start=1','POST',false)).n,403)
const first=new URL((await invoke('/api/account?start=1&lang=so','POST')).data.url)
assert.equal(first.hostname,'www.numelixa.com')
assert.equal(first.pathname,'/tavort/identity')
assert.equal(new URL((await invoke('/api/account/?register=1','POST')).data.url).searchParams.get('view'),'register')
const url=new URL((await invoke('/api/account/?start=1&lang=so','POST')).data.url)
const state=url.searchParams.get('state')
const dummy='X'.repeat(43)
global.fetch=async(url2,opt)=>{
 const d=JSON.parse(opt.body)
 assert.equal(url2,'https://www.numelixa.com/tavort')
 if(d.op==='exchange')assert.equal(createHash('sha256').update(d.verifier).digest('base64url'),url.searchParams.get('challenge'))
 return Response.json({key:dummy,id:'TV-ABCD-1234-1234-1234',name:'Someone'})
}
const callback='/api/account?code='+dummy+'&state='
assert.match((await invoke(callback+'bad')).Location,/retry/)
assert.equal((await invoke(callback+state)).Location,'/so/account/')
assert.match((await invoke(callback+state)).Location,/retry/)
const {data}=await invoke('/api/account')
assert(!JSON.stringify(data).includes(dummy))
assert.equal(data.profile.qr.length,25)
await invoke('/api/account?logout','POST')
assert.equal((await invoke('/api/account')).data.profile,null)
console.log('Tavort callback, CSRF, cookie scope, QR, no token exposure and logout passed')
for(const [host,app,path] of [['tavort.store','store','/'],['developer.tavort.store','publisher','/']]){
 const flow=(url,method='GET',same=true)=>invoke(url,method,same,host)
 assert.equal((await flow('/api/account?start=1','POST',false)).n,403)
 const dest=new URL((await flow('/api/account?start=1&lang=so','POST')).data.url)
 assert.equal(dest.searchParams.get('app'),app)
 global.fetch=async(u,opt)=>{
  const d=JSON.parse(opt.body)
  assert.equal(d.app,app)
  assert.equal(createHash('sha256').update(d.verifier).digest('base64url'),dest.searchParams.get('challenge'))
  return Response.json({key:dummy})
 }
 assert.equal((await flow(callback+dest.searchParams.get('state'))).Location,path)
 assert.match((await flow(callback+dest.searchParams.get('state'))).Location,/retry/)
}
for(const [mode,view] of [['email','login'],['register','register']]){
 const flow=(url,method='GET')=>invoke(url,method,true,'tavort.store')
 const dest=new URL((await flow('/api/account?'+mode+'=1&lang=so&page=apps%2Fnumelixa','POST')).data.url)
 assert.equal(dest.searchParams.get('view'),view)
 assert.equal(dest.searchParams.get('app'),'store')
 global.fetch=async()=>Response.json({key:dummy})
 assert.equal((await flow(callback+dest.searchParams.get('state'))).Location,'/apps/numelixa/')
}
for(const page of ['app','publisher']){
 const flow=(url,method='GET')=>invoke(url,method,true,'tavort.store')
 const dest=new URL((await flow('/api/account?email=1&page='+page+'%2F'+dummy,'POST')).data.url)
 global.fetch=async()=>Response.json({key:dummy})
 assert.equal((await flow(callback+dest.searchParams.get('state'))).Location,'/'+page+'/?id='+dummy)
}
import publisher from './api/publisher.mjs'
import store from './api/store.mjs'
async function proxy(api,url,body,key=dummy){
 const host=api===store?'tavort.store':'developer.tavort.store'
 const headers={host,origin:'https://'+host,'x-tavort':api===store?'store':'publisher','content-type':'application/json'}
 const r={status(n){this.n=n;return this},setHeader(k,v){this[k]=v},end(){},json(v){this.data=v}}
 await api({url,method:body?'POST':'GET',body,headers,cookies:{'__Host-tv-access':key}},r)
 return r
}
assert.equal((await proxy(publisher,'/',{op:'startApk'},'')).n,401)
global.fetch=async(_,options)=>{
 const d=JSON.parse(options.body)
 assert.equal(d.app,'publisher');assert.equal(d.op,'startApk');assert.equal(d.size,512)
 return Response.json({upload:{id:dummy},key:dummy})
}
assert.deepEqual((await proxy(publisher,'/',{op:'startApk',size:512})).data,{upload:{id:dummy}})
for(const download of [true,false]){
 global.fetch=async()=>Response.json({apps:[{app:dummy,download}]})
 const result=await proxy(store,'/?download='+dummy)
 assert.equal(result.n,download?302:404)
 if(download)assert.ok(['tavort.store','pp.tavort.store'].some(h=>result.Location==='https://'+h+'/api/apk/?id='+dummy))
}
assert.equal((await proxy(store,'/?download=https://example.com')).n,404)

assert.equal((await invoke('/api/account?google=1','POST',true,'tavort.store')).n,400)
