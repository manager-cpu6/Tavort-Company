// Run after npm test && node routes.mjs && node bundle.mjs.
// Build one public asset tree per apex. Keep authenticated APIs on the
// original server via a Worker route, never a Workers custom domain.
import {readFileSync,writeFileSync,cpSync,rmSync,mkdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const {rewrites,redirects,headers}=JSON.parse(readFileSync('vercel.json','utf8'))
const host=process.argv[2]
assert(['tavort.com','tavort.store'].includes(host))
const name=host.replace('.','-')
const dir='cloudflare-out/'+name
const assets=dir+'/assets'
rmSync(dir,{recursive:true,force:true})
mkdirSync(dir,{recursive:true})
cpSync('dist',assets,{recursive:true})
const applies=r=>!r.has||r.has.every(h=>h.type==='host'&&h.value===host)
const resolved=new Set()
for(const r of rewrites.filter(applies)){
 if(resolved.has(r.source))continue
 resolved.add(r.source)
 const path=assets+r.source+(r.source.endsWith('/')?'index.html':'')
 mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true})
 cpSync('dist'+r.destination,path)
}
for(const sub of ['_company','_market'])rmSync(assets+'/'+sub,{recursive:true,force:true})
assert(readFileSync(assets+'/index.html','utf8').includes(host==='tavort.com'?'<title>Tavort —':'<title>Discover Android apps'))
assert(!existsSync(assets+'/api'))
writeFileSync(assets+'/_headers','/*\n  X-Tavort-Site: '+name+'\n'+headers[0].headers.map(h=>'  '+h.key+': '+h.value).join('\n')+'\n')
writeFileSync(assets+'/_redirects',redirects.filter(applies).map(r=>r.source+' '+r.destination+' '+(r.permanent?301:302)).join('\n')+'\n')
writeFileSync(dir+'/worker.mjs',`export default {fetch(request){
 const url=new URL(request.url)
 if(url.hostname===${JSON.stringify(host)} && (url.pathname==='/api'||url.pathname.startsWith('/api/')))return fetch(request)
 return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}})
}}`)
const live=process.argv[3]==='--live'||process.env.WORKERS_CI_BRANCH==='main'
writeFileSync(dir+'/wrangler.json',JSON.stringify({
 name,main:'worker.mjs',compatibility_date:'2026-01-01',
 workers_dev:!live,preview_urls:!live,
 assets:{directory:'./assets',html_handling:'force-trailing-slash',not_found_handling:'none'},
 routes:live?[{pattern:host+'/*',zone_name:host}]:[]
},null,2))
