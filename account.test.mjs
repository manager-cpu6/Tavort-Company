import handler from './api/account.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const cookies={}
async function invoke(url,method='GET',same=true){
 const headers={host:'tavort.com',origin:same?'https://tavort.com':'https://other.example','x-tavort':'account'}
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
