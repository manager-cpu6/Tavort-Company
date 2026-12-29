import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
const sources=new Map([['numelixa','https://www.numelixa.com/api/mobile/apk'],['dl-tavort','https://quickdl.site/download/DL-Tavort.apk']])
export default async function apk(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox")
 const fail=n=>res.status(n).end('Download unavailable')
 if(!['pp.tavort.store','tavort.store'].includes(req.headers.host)||req.method!=='GET')return fail(403)
 const id=new URL(req.url,'https://pp.tavort.store').searchParams.get('id')
 if(!sources.has(id)&&!/^[\w-]{43}$/.test(id||''))return fail(404)
 try{
  const list=await fetch('https://www.numelixa.com/tavort',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'store',app:'store'}),signal:AbortSignal.timeout(12000)})
  const item=(await list.json()).apps.find(a=>a.app===id&&a.download)
  if(!item)return fail(404)
  const upstream=await fetch(sources.get(id)||'https://www.numelixa.com/tavort/apk?app='+encodeURIComponent(id),{headers:{'accept-encoding':'identity'},signal:AbortSignal.timeout(270000)})
  if(upstream.status!==200||!upstream.body||!upstream.url.startsWith('https:'))return fail(502)
  const stream=Readable.fromWeb(upstream.body)
  const chunks=stream[Symbol.asyncIterator]()
  let first=Buffer.alloc(0)
  while(first.length<4){
   const next=await chunks.next()
   if(next.done)return fail(502)
   first=Buffer.concat([first,next.value])
  }
  if(first.readUInt32LE()!==0x04034b50){stream.destroy();return fail(502)}
  const name=({numelixa:'Numelixa','dl-tavort':'DL-Tavort'}[id]||item.name||item.packageName||'App').replace(/[^a-zA-Z0-9_-]+/g,'_').slice(0,72)
  res.setHeader('Content-Disposition','attachment; filename="'+name+'_tavort.apk"')
  res.setHeader('Content-Type','application/vnd.android.package-archive')
  const size=upstream.headers.get('content-length')
  if(size&&!upstream.headers.has('content-encoding'))res.setHeader('Content-Length',size)
  await pipeline(Readable.from((async function*(){yield first;yield* chunks})()),res)
 }catch{if(!res.headersSent)return fail(502);res.destroy()}
}
