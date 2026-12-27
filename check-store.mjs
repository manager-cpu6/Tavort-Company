// Probe the public APK endpoints with a bounded request, never save the file.
await Promise.all(['https://quickdl.site/download/DL-Tavort.apk','https://www.numelixa.com/api/mobile/apk'].map(async url=>{
 try{
 const r=await fetch(url,{headers:{Range:'bytes=0-2047'},signal:AbortSignal.timeout(16000)})
 const read=r.body.getReader()
 const {value}=await read.read()
 console.log('APK-CHECK',new URL(url).host,r.status,new URL(r.url).host,r.headers.get('content-type'),r.headers.get('content-disposition')?.slice(0,68),r.headers.get('content-length'),r.headers.get('content-range'),Buffer.from(value||[]).subarray(0,4).toString('hex'))
 await read.cancel()
 }catch{console.log('APK-CHECK',new URL(url).host,'unconfirmed')}
}))
