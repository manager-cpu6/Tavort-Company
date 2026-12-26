import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync,existsSync } from 'node:fs'
import { copy, email, languages, products } from './content.mjs'

const read=path=>readFileSync('dist'+path,'utf8')
const origin='https://tavort.com'
const paths=Array.from(read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m=>new URL(m[1]).pathname)

test('all locales and all six pages are in the sitemap',()=>{
  assert.equal(new Set(paths).size,6*Object.keys(languages).length)
  for (const lang of Object.keys(languages)) {
    assert.deepEqual(Object.keys(copy[lang]).sort(),Object.keys(copy.en).sort())
    assert.equal(copy[lang].nav.length,6)
    assert.equal(copy[lang].features.length,products.length)
  }
  assert.ok(read('/robots.txt').includes(origin+'/sitemap.xml'))
  assert.ok(read('/llms.txt').includes(email))
})

for(const path of paths) test(path,()=>{
  const html=read(path+'index.html')
  assert.ok(!html.includes('undefined'))
  assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'))
  assert.equal(html.match(/<h1>/g)?.length,1)
  assert.equal(html.match(/hreflang="x-default"/g)?.length,1)
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  const org=schema['@graph'][0]
  assert.equal(org.email,email)
  assert.equal(org.name,'Tavort')
  assert.equal(schema['@graph'][2].url,origin+path)
  assert.ok(existsSync('dist'+new URL(org.logo.url).pathname))
  for (const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const dest = new URL(ref,origin+path)
    if(dest.origin!==origin) continue
    const file = dest.pathname+(dest.pathname.endsWith('/')?'index.html':'')
    assert.ok(existsSync('dist'+file),file)
    if(dest.hash) assert.ok(read(file).includes('id="'+dest.hash.slice(1)+'"'),ref)
  }
})
test('social card and stylesheet resources',()=>{
  assert.ok(existsSync('dist/assets/share.jpg'))
  for (const [,ref] of read('/style.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(existsSync('dist'+ref),ref)
})
