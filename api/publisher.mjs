export default async function publisher(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Robots-Tag','noindex')
 const fail=n=>res.status(n).json({error:'unavailable'})
 const host=req.headers.host
 if(!['developer.tavort.store','tavort.com'].includes(host))return fail(403)
 const key=req.cookies?.['__Host-tv-access']
 if(typeof key!=='string'||!/^[\w-]{43}$/.test(key))return fail(401)
 if(!['GET','POST'].includes(req.method))return fail(405)
 const write=req.method==='POST',d=req.body||{}
 if(write&&(req.headers.origin!=='https://'+host||req.headers['x-tavort']!=='publisher'||!req.headers['content-type']?.startsWith('application/json')||!['startApk','applyPublisher','visibility','submitListing'].includes(d.op)))return fail(403)
 const body=JSON.stringify({app:host==='tavort.com'?'tavort':'publisher',key,...(write?{op:d.op,hidden:d.hidden,name:d.name,website:d.website,description:d.description,packageName:d.packageName,consent:d.consent,size:d.size,release:d.release,category:d.category,logo:d.logo,screenshots:d.screenshots,privacyUrl:d.privacyUrl,supportEmail:d.supportEmail,languages:d.languages,minAndroid:d.minAndroid,age:d.age,ads:d.ads,releaseNotes:d.releaseNotes,dataUse:d.dataUse,uploadId:d.uploadId}:{op:'publisher'})})
 if(Buffer.byteLength(body)>1500000)return fail(413)
 try{
  const r=await fetch('https://www.numelixa.com/tavort',{method:'POST',body,headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(55000),redirect:'error'})
  if(!r.ok)return fail(r.status===403?401:400)
  const {account,entries,display,upload,open}=await r.json()
  if(write&&d.op==='startApk'&&upload)return res.status(200).json({upload})
  if(!Array.isArray(entries))return fail(503)
  return res.status(200).json({account,entries,display,open})
 }catch{return fail(503)}
}
