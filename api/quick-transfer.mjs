import {get,put} from '@vercel/blob'
import {createPublicKey,verify,createHash} from 'node:crypto'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'

const base='quick-transfer/', channel=base+'latest.json'
const options={access:'private',useCache:false}
const load=async path=>{
 const item=await get(path,options)
 if(!item)return null
 return Buffer.from(await new Response(item.stream).arrayBuffer())
}
async function authorize(req){
 const token=req.headers.authorization?.match(/^Bearer ([\w.-]+)$/)?.[1]||''
 const parts=token.split('.')
 if(parts.length!==3)return false
 const [a,b,c]=parts
 const decode=s=>JSON.parse(Buffer.from(s,'base64url').toString())
 const header=decode(a)
 if(header.alg!=='RS256'||!header.kid)return false
 const issuer='https://token.actions.githubusercontent.com'
 const {keys}=await (await fetch(issuer+'/.well-known/jwks')).json()
 const jwk=keys.find(k=>k.kid===header.kid && k.kty==='RSA')
 if(!jwk||!verify('RSA-SHA256',Buffer.from(a+'.'+b),createPublicKey({key:jwk,format:'jwk'}),Buffer.from(c,'base64url')))return false
 const t=decode(b),now=Date.now()/1000
 if(!(t.iss===issuer && t.aud==='qt-tavort-release' && t.exp>now && t.nbf<=now+20 && t.iat>=now-360 &&
    t.repository_id==='1481014354' && t.repository_owner_id==='317984689' &&
    t.repository==='vexdou/Auto-Payment' && t.ref==='refs/heads/main' &&
    t.workflow_ref==='vexdou/Auto-Payment/.github/workflows/android.yml@refs/heads/main' &&
    t.sub==='repo:vexdou@317984689/Auto-Payment@1481014354:ref:refs/heads/main' &&
    ['push','workflow_dispatch'].includes(t.event_name) && t.runner_environment==='github-hosted'))return false
 return t
}
export default async function qt(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0')
 res.setHeader('X-Content-Type-Options','nosniff')
 const q=new URL(req.url,'https://tavort.com').searchParams
 try{
  if(req.method==='GET'){
   const data=await load(channel)
   if(!data)return res.status(404).end()
   const latest=JSON.parse(data)
   if(!q.has('download'))return res.status(200).json(latest)
   const file=await get(base+latest.sha256+'.apk',options)
   if(!file)return res.status(404).end()
   res.setHeader('Content-Type','application/vnd.android.package-archive')
   res.setHeader('Content-Disposition','attachment; filename="Quick-Transfer-'+latest.version+'.apk"')
   res.setHeader('Content-Length',latest.size)
   return await pipeline(Readable.fromWeb(file.stream),res)
  }
  if(req.method!=='POST')return res.status(405).end()
  const claims=await authorize(req)
  if(!claims)return res.status(403).end()
  const op=q.get('op')
  if(op==='signing'){
    if(!process.env.QT_RELEASE_SIGNING)return res.status(503).end()
    return res.status(200).end(process.env.QT_RELEASE_SIGNING)
  }
  const prefix=base+claims.run_id+'-'+claims.run_attempt+'/'
  const write={access:'private',addRandomSuffix:false,allowOverwrite:true}
  if(op==='chunk' && /^\d{1,2}$/.test(q.get('i'))){
    if(!Buffer.isBuffer(req.body) || !req.body.length)return res.status(400).end()
    await put(prefix+q.get('i'),req.body,write)
    return res.status(200).end('ok')
  }
  if(op!=='publish')return res.status(400).end()
  const {version,code,sha256,count}=req.body
  if(!/^\d+\.\d+\.\d+$/.test(version)||!Number.isSafeInteger(code)||!Number.isInteger(count)||count<1||count>32)return res.status(400).end()
  const old=await load(channel)
  if(old && JSON.parse(old).code>=code)return res.status(409).end()
  const chunks=await Promise.all(Array.from({length:count},(_,i)=>load(prefix+i)))
  const apk=Buffer.concat(chunks)
  if(apk.readUInt32LE()!==0x04034b50 || createHash('sha256').update(apk).digest('hex')!==sha256)return res.status(422).end()
  await put(base+sha256+'.apk',apk,{...write,contentType:'application/vnd.android.package-archive'})
  const manifest={code,version,sha256,size:apk.length}
  await put(channel,JSON.stringify(manifest),{...write,contentType:'application/json'})
  return res.status(200).json(manifest)
 }catch(e){
  if(!res.headersSent)res.status(500).end('Release unavailable')
 }
}