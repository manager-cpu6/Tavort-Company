import {storeCopy,storefront} from './store.mjs'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const live=process.env.TAVORT_STORE_ENABLED==='1'
const home=live?'https://tavort.store/':'https://tavort.com/store/'
const publisher=live?'https://developer.tavort.store/':'https://tavort.com/publish/'
const save=(folder,body)=>{mkdirSync('dist/'+folder,{recursive:true});writeFileSync('dist/'+folder+'/index.html',body)}
const mark=readFileSync('public/assets/tavort.svg','utf8')
const icons={search:'M19 19L15 15 M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="ic"><path d="${icons[k]}"/></svg>`
function metadata(lang,title,desc,canonical,market){
 const root='https://tavort.store/'
 const apps=['numelixa','dl-tavort'].map((id,i)=>({
  '@type':'MobileApplication',name:i?'DL-Tavort':'Numelixa',
  description:storeCopy[lang][26+i],operatingSystem:'Android',
  image:root+'assets/'+(i?'dl-tavort':'numelixa-app')+'.webp',
  url:canonical+'#'+id,downloadUrl:root+'api/store?download='+id,
  publisher:{'@type':'Organization',name:'Tavort',url:'https://tavort.com/'}
 }))
 const schema={'@context':'https://schema.org','@type':market?'CollectionPage':'WebPage',name:title,description:desc,url:canonical,inLanguage:lang,...(market?{mainEntity:apps}:{})}
 const languages=market?['en','so','ar','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+root+(['so','ar'].includes(l)?l+'/':'')+'">').join(''):''
 return languages+'<meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="https://tavort.com/assets/share.jpg"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'
}
const page=(title,desc,canonical,body,script,lang='en')=>`<!doctype html><html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Tavort Store</title><meta name="description" content="${desc}"><link rel="canonical" href="${canonical}">${metadata(lang,title,desc,canonical,script==='store-ui')}<link rel="icon" href="/assets/tavort.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/corporate.css"><link rel="stylesheet" href="/market.css"><script defer src="/${script}.js"></script></head><body class="shop-shell">
<div class="shop-nav wrap"><a href="${home}" dir="ltr">${mark}Tavort <b>Store</b></a><div><a href="${publisher}">${{en:'Developers',so:'Horumariyeyaasha',ar:'المطوّرون'}[lang]} ↗</a><a href="https://tavort.com/">Tavort.com</a></div></div>
${body}
<div class="shop-nav wrap foot"><strong>Tavort Store</strong><div><a href="https://tavort.com/privacy/">Privacy</a><a href="https://tavort.com/contact/">Support</a></div></div></body></html>`
for(const [lang,t] of Object.entries(storeCopy)){
 const folder=lang==='en'?'':lang+'/'
 const bar=`<div class="wrap locale"><a href="/">English</a><a href="/so/">Soomaali</a><a href="/ar/">العربية</a><span></span><button id="exit-store" hidden>${lang==='so'?'Ka bax':lang==='ar'?'تسجيل الخروج':'Sign out'}</button></div>`
 const body=bar+storefront(lang,icon).replaceAll('href="/company/"','href="https://tavort.com/company/"')+`<div class="wrap trust"><strong>${['Official Android downloads','Soo dejinta rasmiga ah ee Android','تنزيلات أندرويد الرسمية'][['en','so','ar'].indexOf(lang)]}</strong><p>${({en:'Only these two Tavort apps are distributed here. Check the publisher and package before installing. Report concerns to business@tavort.com.',so:'Halkan waxaad ka helaysaa labada app ee Tavort oo keliya. Hubi daabacaha iyo magaca xirmada ka hor rakibidda. Cilladaha u soo dir business@tavort.com.',ar:'نوفر هنا تطبيقي تافورت فقط. تحقّق من الناشر والحزمة قبل التثبيت. أبلغ عن المشكلات عبر business@tavort.com.'})[lang]}</p></div>`
 save('_market/'+folder,page(t[1],t[2],'https://tavort.store/'+folder,body,'store-ui',lang))
}
save('publish',page('Developer applications','Apply for a Tavort Store developer account and submit your Android app proposal.',publisher,`<main class="wrap publishing"><div><div class="pub-hero"><small>ANDROID &nbsp; / &nbsp; DEVELOPERS</small><h1>Bring your app to Tavort Store.</h1><p>One workspace for your publisher profile, Android app proposals and review decisions.</p></div><section class="path"><h2>How it works</h2><ol><li>Sign in with a verified Tavort account.</li><li>Apply under your public publisher name.</li><li>After approval, submit an app proposal.</li></ol><p>Applications are open. APK uploads and third-party distribution are not available yet. Approval does not publish a file.</p></section></div><section class="pub-card"><div id="workspace" aria-live="polite">Opening your workspace…</div><p id="message" role="alert"></p></section></main>`,'publish'))
for(const file of ['store-ui.js','publish.js','market.css'])copyFileSync(file,'dist/'+file)
writeFileSync('dist/market-map.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','ar/','so/'].map(p=>'<url><loc>https://tavort.store/'+p+'</loc></url>').join('')+'</urlset>')
writeFileSync('dist/market-robots.txt','User-agent: *\nDisallow: /api/\nSitemap: https://tavort.store/sitemap.xml\n')
writeFileSync('dist/publisher-robots.txt','User-agent: *\nDisallow: /api/\n')
