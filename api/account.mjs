import QRCode from "qrcode-terminal/vendor/QRCode/index.js"
import {randomBytes, createHash} from 'node:crypto'

const issuer='https://www.numelixa.com/tavort'
const flow='__Host-tv-flow', access='__Host-tv-access'
const valid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)
const random=()=>randomBytes(32).toString('base64url')
const cookie=(name,value,age)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age
async function send(app,op,key,verifier){
 const reply=await fetch(issuer,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({app,op,key,verifier}),signal:AbortSignal.timeout(8000)})
 if(reply.status===403)return null
 if(!reply.ok)throw Error('Unavailable')
 return reply.json()
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 const url=new URL(req.url,'https://tavort.com'),params=url.searchParams
 const redirect=where=>{res.setHeader('Location',where);res.status(303).end()}
 const session=req.cookies?.[access]
 const reply=(status,obj)=>res.status(status).json(obj)
 const host=req.headers.host
 const app=host==='tavort.store'?'store':host==='developer.tavort.store'?'publisher':'tavort'
 if(!['tavort.com','tavort.store','developer.tavort.store'].includes(host))return reply(403,{error:'host'})
 if(req.method==='POST'){
  if(req.headers.origin!=='https://'+host||req.headers['x-tavort']!=='account')return reply(403,{error:'origin'})
  if(params.has('logout')){
   res.setHeader('Set-Cookie',[cookie(access,'',0),cookie(flow,'',0)])
   if(valid(session))try{await send(app,'logout',session)}catch{return reply(503,{error:'offline'})}
   return reply(200,{ok:true})
  }
  if(!['start','email','register','google'].some(v=>params.has(v)))return reply(400,{error:'request'})
  const state=random(),verifier=random(),challenge=createHash('sha256').update(verifier).digest('base64url')
  const lang=['ar','so'].includes(params.get('lang'))?params.get('lang'):'en'
  const page=params.get('page')||''
  const dest=/^(app|publisher)\/[\w-]{43}$/.test(page)||['publisher/tavort','apps/numelixa','apps/dl-tavort'].includes(page)?page:''
  res.setHeader('Set-Cookie',cookie(flow,[state,verifier,lang,['store','publish'].includes(params.get('return'))?params.get('return'):'account',dest].join('.'),600))
  return reply(200,{url:issuer+'/identity?open=1&'+new URLSearchParams({app,state,challenge,...(params.has('register')?{view:'register'}:params.has('google')?{view:'googleStart'}:params.has('email')?{view:'login'}:{})})})
 }
 if(req.method!=='GET')return reply(405,{error:'method'})
 if(params.has('code')){
  const [state,verifier,lang,next,dest]=(req.cookies?.[flow]||'').split('.')
  const prefix=['ar','so'].includes(lang)?'/'+lang:''
  const path=app==='publisher'?'/':app==='store'?/^(app|publisher)\/[\w-]{43}$/.test(dest)?'/'+dest.replace('/','/?id='):'/'+(['publisher/tavort','apps/numelixa','apps/dl-tavort'].includes(dest)?dest+'/':''):next==='publish'?'/publish/':prefix+(next==='store'?'/store/':'/account/')
  const code=params.get('code')
  if(!valid(state)||state!==params.get('state')||!valid(verifier)||!valid(code))return redirect(path+(path.includes('?')?'&':'?')+'retry=1')
  res.setHeader('Set-Cookie',cookie(flow,'',0))
  try{
   const data=await send(app,'exchange',code,verifier)
   if(!valid(data?.key))return redirect(path+(path.includes('?')?'&':'?')+'retry=1')
   res.setHeader('Set-Cookie',[cookie(flow,'',0),cookie(access,data.key,365*86400)])
   return redirect(path)
  }catch{return redirect(path+(path.includes('?')?'&':'?')+'retry=1')}
 }
 if(!valid(session))return reply(200,{profile:null})
 try{
  const data=await send(app,'me',session)
  if(!data)res.setHeader('Set-Cookie',cookie(access,'',0))
  if(!data)return reply(200,{profile:null})
  res.setHeader("Set-Cookie",cookie(access,session,365*86400))
  const qr=new QRCode(2,0)
  qr.addData(data.id)
  qr.make()
  return reply(200,{profile:{name:data.name,id:data.id,qr:qr.modules}})
 }catch{return reply(503,{error:'offline'})}
}
