import {readFileSync} from 'node:fs'
import {service} from './aws.mjs'
const types={'/':'text/html','/style.css':'text/css','/app.mjs':'text/javascript','/plans.mjs':'text/javascript','/brand.svg':'image/svg+xml'}
const headers={'Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000','Cache-Control':'private, no-store'}
const json=(statusCode,data,cookies=[])=>({statusCode,body:JSON.stringify(data),headers:{...headers,'Content-Type':'application/json'},cookies})
export async function handler(e){
 if(e.source==='aws.ses'&&!e.requestContext){await service.feedback(e.detail);return}
 const {http,domainName}=e.requestContext,{method,sourceIp:ip}=http,path=e.rawPath
 if(method==='GET'&&Object.hasOwn(types,path)){
  return {statusCode:200,headers:{...headers,'Content-Type':types[path]+'; charset=utf-8'},body:readFileSync('public'+(path==='/'?'/index.html':path),'utf8')}
 }
 if(!['GET','POST'].includes(method))return json(405,{error:'Method not supported.'})
 const h=e.headers||{}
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
