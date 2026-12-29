import {resolveCname} from 'node:dns/promises'
const urls=new Map([['numelixa','https://www.numelixa.com/api/mobile/apk'],['dl-tavort','https://quickdl.site/download/DL-Tavort.apk']])
const product=x=>urls.has(x)||typeof x==='string'&&/^[\w-]{43}$/.test(x)
export default async function store(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','strict-origin')
 res.setHeader('X-Robots-Tag','noindex')
 const error=n=>res.status(n).json({error:'unavailable'})
 const host=req.headers.host
 if(!['tavort.store','tavort.com'].includes(host))return error(403)
 const write=req.method==='POST'
 if(!write&&req.method!=='GET')return error(405)
 if(write&&(req.headers.origin!=='https://'+host||req.headers['x-tavort']!=='store'||!req.headers['content-type']?.startsWith('application/json')))return error(403)
 const target=new URL(req.url,'https://tavort.com').searchParams.get('download')
 const key=req.cookies?.['__Host-tv-access']
 const valid=typeof key==='string'&&/^[\w-]{43}$/.test(key)
 const d=req.body||{}
 if(write&&(!valid||!['review','removeReview'].includes(d.op)||!product(d.product)))return error(403)
 const focus=new URL(req.url,'https://tavort.store').searchParams.get('focus')
 const payload=write?{op:d.op,product:d.product,nickname:d.nickname,comment:d.comment,stars:d.stars}:{op:'store'}
 if(focus&&/^[a-zA-Z0-9_.-]{1,140}$/.test(focus))payload.focus=focus
 if(Buffer.byteLength(JSON.stringify(payload))>3200)return error(413)
 const send=authenticated=>fetch('https://www.numelixa.com/tavort',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,app:host==='tavort.store'?'store':'tavort',key:authenticated?key:undefined}),redirect:'error',signal:AbortSignal.timeout(9000)})
 try{
  let r=await send(valid&&!target)
  if(!write&&valid&&r.status===403)r=await send(false)
  if(!r.ok)return error(r.status===403?403:400)
  const data=await r.json()
  if(!Array.isArray(data.apps))return error(503)
  if(target&&!write){
   if(!product(target)||!data.apps.find(a=>a.app===target)?.download)return error(404)
   const cnames=await resolveCname('pp.tavort.store').catch(()=>[])
   const hostName=cnames.some(v=>/^(?:16dd45a4a5d00a43\.vercel-dns-017\.com|cname\.vercel-dns\.com)\.?$/i.test(v))?'pp.tavort.store':'tavort.store'
   res.setHeader('Location','https://'+hostName+'/api/apk/?id='+encodeURIComponent(target))
   return res.status(302).end()
  }
  return res.status(200).json({apps:data.apps,signedIn:!!data.signedIn})
 }catch{return error(503)}
}
