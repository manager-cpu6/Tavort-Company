import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync,existsSync } from 'node:fs'
import { copy, email, languages, products } from './content.mjs'

const read=path=>readFileSync('dist'+path,'utf8')
const origin='https://tavort.com'
const paths=Array.from(read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m=>new URL(m[1]).pathname)

test('all locales and all public routes are in the sitemap',()=>{
  assert.equal(new Set(paths).size,13*Object.keys(languages).length)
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
    if(dest.pathname==='/api/store'){
      assert.ok(path.endsWith('/store/')&&['?download=dl-tavort','?download=numelixa'].includes(dest.search))
      continue
    }
    const file = dest.pathname+(dest.pathname.endsWith('/')?'index.html':'')
    assert.ok(existsSync('dist'+file),file)
    if(dest.hash) assert.ok(read(file).includes('id="'+dest.hash.slice(1)+'"'),ref)
  }
})
test('social card and stylesheet resources',()=>{
  assert.ok(existsSync('dist/assets/share.jpg'))
  for (const [,ref] of read('/style.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(existsSync('dist'+ref),ref)
})

test('brand kit and each downloadable variant are present',()=>{
  const archive=readFileSync('dist/assets/tavort-brand.zip')
  assert.equal(archive.subarray(0,2).toString(),'PK')
  for(const base of ['tavort','wordmark']) for(const variant of ['','-ink','-white']){
    const file=base+variant
    assert.ok(archive.includes(Buffer.from(file+'.svg')))
    assert.ok(archive.includes(Buffer.from(file+'.png')))
    assert.ok(read('/assets/'+file+'.svg').includes('<title>Tavort</title>'))
  }
})
test('motion controls and hero artwork have localized fallbacks',()=>{
  for (const lang of Object.keys(languages)){
    const home=read((lang==='en'?'/':'/'+lang+'/')+'index.html')
    for(const label of copy[lang].motion) assert.ok(home.includes(label))
    assert.ok(home.includes('/assets/horizon.webp'))
  }
})

test('every page includes local search and excludes product documentation',()=>{
  for(const path of paths){
    const html=read(path+'index.html')
    assert.ok(html.includes('<dialog id="finder"'))
    assert.doesNotMatch(html,/docs\.numelixa\.com|developer API|API documentation|Hagaha API-ga|دليل المطورين/i)
    if (path.endsWith('/help/')) assert.equal(html.match(/<details name="question"/g).length,6)
    if (path.endsWith('/newsroom/')) assert.equal(html.match(/class="story"/g).length,3)
    if(path.includes('/newsroom/')&&!path.endsWith('/newsroom/')){
      assert.match(html,/"@type":"Article"/)
      assert.equal(html.match(/class="story"/g).length,2)
    }
  }
})

test('language links keep the same page and stay on Tavort in every locale', () => {
  for(const path of paths) {
    const html=read(path+'index.html')
    const suffix=path.replace(/^\/(so|ar)\//,'/')
    const links=[...html.matchAll(/<a lang="([^"]+)" hreflang="([^"]+)" href="([^"]+)"[^>]*>/g)]
    assert.deepEqual(links.map(m=>m[1]),Object.keys(languages))
    for(const [tag,lang,alternate,href] of links){
      assert.equal(lang,alternate)
      assert.equal(href,(lang==='en'?'':'/'+lang)+suffix)
      assert.doesNotMatch(tag,/download|target=|onclick=/i)
    }
  }
})

test('pages expose destinations, collect no credentials and only offer brand files',()=>{
  const allowed=new Set(['https://developer.tavort.com/','https://developer.tavort.com/docs','https://www.numelixa.com/dashboard','https://quickdl.site/tavort','https://www.numelixa.com/tavort/identity?open=1','https://www.numelixa.com/','https://www.numelixa.com/support','https://quickdl.site/','https://quickdl.site/contact'])
  for(const path of [...paths,'/404.html']){
    const html=read(path.endsWith('/')?path+'index.html':path)
    assert.doesNotMatch(html,/<(?:form|iframe|embed|object|base)\b|http-equiv=["']?refresh|\son\w+=/i)
    assert.deepEqual([...html.matchAll(/<script\b[^>]* src="([^"]+)"/g)].map(m=>m[1]),['/site.js'])
    for(const [input] of html.matchAll(/<input\b[^>]*>/g)) assert.match(input,/type="search"/)
    for(const [tag,href,body] of html.matchAll(/<a\b[^>]* href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)){
      if(tag.split('>')[0].replace(/"[^"]*"/g,'').includes(' download')){
        assert.ok(path.endsWith('/brand/'))
        assert.match(href,/^\/assets\/(tavort-brand\.zip|icon\.png|tavort\.svg|wordmark\.svg)$/)
      }
      if(href.startsWith('#')||href==='mailto:'+email||/^\/(?!\/)/.test(href)) continue
      if(process.env.TAVORT_STORE_ENABLED==='1' && ['https://tavort.store/','https://tavort.store/so/','https://tavort.store/ar/','https://developer.tavort.store/'].includes(href))continue
      assert.ok(allowed.has(href),href)
      assert.match(path,/\/(contact|help|products|account)\/$/)
      assert.ok(body.includes('class="host">'+new URL(href).hostname+'</bdi>'))
    }
  }
})

test('Developer directory, machine-readable integration details and branded mail asset',()=>{
  for(const prefix of ['','/ar','/so']){
    const html=read(prefix+'/products/index.html')
    assert.match(html,/id="developers"/)
    assert.ok(html.includes('https://developer.tavort.com/docs'))
    assert.ok(html.includes('"@type":"WebAPI"'))
  }
  assert.match(read('/llms.txt'),/Continue with Tavort/)
  assert.ok(read('/assets/tavort-identity-v2.jpg').length>5000)
})
test('English discover page separates the community from the official catalog',()=>{
 const home=read('/_market/index.html')
 assert.match(home,/Discover Android apps/)
 assert.doesNotMatch(home,/hreflang=|Soomaali|العربية/i)
 assert.match(home,/com\.numelixa\.app/)
 assert.match(home,/com\.tavort\.dl/)
 assert.ok(home.includes('href="/apps/"'))
 assert.match(read('/publish/index.html'),/upload.js/)
 assert.ok(!existsSync('dist/_market/so/index.html'))
 assert.doesNotMatch(read('/market-map.xml'),/\/(so|ar)\//)
 for(const path of ['publisher/tavort','apps/numelixa','apps/dl-tavort','app','publisher','apps']){
  const page=read('/'+path+'/index.html')
  assert.match(page,/lang="en"/)
  assert.doesNotMatch(page,/hreflang=|>Tavort\.com<|href="https:\/\/tavort\.com\/company\//i)
  assert.doesNotMatch(page,/Continue with Google|data-login="google"/)
  for(const action of ['start','email','register'])assert.ok(page.includes('data-login="'+action+'"'))
 }
 const about=read('/publisher/tavort/index.html')
 assert.match(about,/tavort-white\.svg/)
 for(const key of ['numelixa','dl-tavort']){
  assert.ok(about.includes('href="/app/?id='+(key==='numelixa'?'com.numelixa.app':'com.tavort.dl')+'"'))
  const app=read('/apps/'+key+'/index.html')
  assert.ok(app.includes('href="/publisher/tavort/" class="maker"'))
  assert.ok(app.includes('https://tavort.store/api/store?download='+key))
 }
})

test('public catalog keeps publishing in one footer and links plain publisher names',()=>{
 for(const path of ['_market','apps','publisher','publisher/tavort','app','apps/numelixa','apps/dl-tavort']){
  const body=read('/'+path+'/index.html')
  assert.equal((body.match(/>Developers<\/a>/g)||[]).length,1)
  assert.match(body,/class="shop-nav wrap foot"[\s\S]*>Developers<\/a>/)
  assert.doesNotMatch(body,/class="maker">Tavort [<›>]|class="pitch"/)
  assert.ok(body.includes('/apps/?saved=1')&&body.includes('/apps/?sort=top'))
 }
 assert.ok(read('/publisher/tavort/index.html').includes('class="maker">Tavort</a>'))
 assert.ok(read('/_market/index.html').includes('class="journey"'))
})
