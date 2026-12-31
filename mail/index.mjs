import {readFileSync} from 'node:fs'
import {service} from './aws.mjs'
import {BlockList,isIP} from 'node:net'
// Trust CF-Connecting-IP only when the immediate network peer is Cloudflare.
// Source: https://www.cloudflare.com/ips/ . Unknown peers use their own IP.
const edge=new BlockList()
for(const cidr of ["173.245.48.0/20","103.21.244.0/22","103.22.200.0/22","103.31.4.0/22","141.101.64.0/18","108.162.192.0/18","190.93.240.0/20","188.114.96.0/20","197.234.240.0/22","198.41.128.0/17","162.158.0.0/15","104.16.0.0/13","104.24.0.0/14","172.64.0.0/13","131.0.72.0/22","2400:cb00::/32","2606:4700::/32","2803:f800::/32","2405:b500::/32","2405:8100::/32","2a06:98c0::/29","2c0f:f248::/32"]){
 const [address,bits]=cidr.split('/')
 edge.addSubnet(address,Number(bits),isIP(address)===6?'ipv6':'ipv4')
}
function clientAddress(peer,candidate){
 if(!isIP(peer)||!isIP(candidate)||!edge.check(peer,isIP(peer)===6?'ipv6':'ipv4'))return peer
 return candidate
}
const types={'/':'text/html','/style.css':'text/css','/app.mjs':'text/javascript','/plans.mjs':'text/javascript','/brand.svg':'image/svg+xml'}
const headers={'Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000','Cache-Control':'private, no-store'}
const json=(statusCode,data,cookies=[])=>({statusCode,body:JSON.stringify(data),headers:{...headers,'Content-Type':'application/json'},cookies})
export async function handler(e){
 if(e.source==='aws.ses'&&!e.requestContext){await service.feedback(e.detail);return}
 const {http,domainName}=e.requestContext,{method,sourceIp:peer}=http,path=e.rawPath
 if(domainName==='checkout.tavort.com'){
  const pages={'/':['checkout.html','text/html'],'/checkout.mjs':['checkout.mjs','text/javascript'],'/checkout.css':['checkout.css','text/css'],'/brand.svg':['brand.svg','image/svg+xml']}
  if(method!=='GET')return json(405,{error:'Read only.'})
  if(Object.hasOwn(pages,path)){
   const [file,type]=pages[path]
   return {statusCode:200,headers:{...headers,'Content-Type':type+'; charset=utf-8'},body:readFileSync('public/'+file,'utf8')}
  }
  if(!path.startsWith('/crypto-invoice/'))return json(404,{error:'Not found.'})
 }else if(path.startsWith('/crypto-invoice/'))return json(404,{error:'Not found.'})
 if(method==='GET'&&Object.hasOwn(types,path)){
  return {statusCode:200,headers:{...headers,'Content-Type':types[path]+'; charset=utf-8'},body:readFileSync('public'+(path==='/'?'/index.html':path),'utf8')}
 }
 if(!['GET','POST'].includes(method))return json(405,{error:'Method not supported.'})
 const h=e.headers||{}
 const ip=clientAddress(peer,h['cf-connecting-ip'])
 if(method==='POST'){
  if(!path.startsWith('/v1/')&&(h.origin!=='https://'+domainName||h['x-tavort']!=='mail'))return json(403,{error:'Use Tavort Mail.'})
  if(!/^application\/json\b/i.test(h['content-type']||''))return json(415,{error:'Use JSON.'})
 }
 if(e.isBase64Encoded||Buffer.byteLength(e.body||'')>131072)return json(413,{error:'Maximum request size is 128 KiB.'})
 let body
 try{body=JSON.parse(e.body||'{}');if(!body||typeof body!=='object'||Array.isArray(body))throw Error()}catch{return json(400,{error:'Invalid JSON.'})}
 try{
  const key=h.authorization?.match(/^Bearer (tm_live_[a-f0-9]{64})$/)?.[1]
  const session=e.cookies?.join('; ').match(/(?:^|;\s*)__Host-mail=([a-f0-9]{64})/)?.[1]
  const out=await service.route({path,method,ip,body,key,session,idem:h['idempotency-key'],after:e.queryStringParameters?.after})
  if(Object.hasOwn(out,'cookie'))return json(200,{ok:true},['__Host-mail='+out.cookie+'; Path=/; Max-Age='+out.lifetime+'; Secure; HttpOnly; SameSite=Lax'])
  return json(200,out)
 }catch(err){
  if(!err.status)console.error(err.name,err.$metadata?.requestId)
  return json(err.status||503,{error:err.status?err.message:'Service unavailable. Retry shortly.'})
 }
}
