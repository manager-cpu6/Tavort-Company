// Keep shared URLs clear of static files. Vercel resolves files before rewrites.
import {mkdirSync,renameSync,readFileSync,existsSync} from 'node:fs'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'
const {rewrites}=JSON.parse(readFileSync('vercel.json','utf8'))
for(const {source,destination,has} of rewrites){
 if(has)continue
 const original='dist'+source+(source.endsWith('/')?'index.html':'')
 mkdirSync(dirname('dist'+destination),{recursive:true})
 renameSync(original,'dist'+destination)
}
for(const {source,destination} of rewrites){
 assert.ok(existsSync('dist'+destination),destination)
 assert.ok(!existsSync('dist'+source+(source.endsWith('/')?'index.html':'')),source)
}
for(const [host,title] of [['tavort.com','Tavort —'],['tavort.store','Android apps from Tavort'],['developer.tavort.store','Developer applications']]){
 const route=rewrites.find(r=>r.source==='/'&&(!r.has||r.has[0].value===host))
 assert.ok(readFileSync('dist'+route.destination,'utf8').includes('<title>'+title),host)
}
