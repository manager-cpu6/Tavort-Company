import {browse,paths} from './browse.mjs'
import {storeCopy} from './store.mjs'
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
 const prefix=lang==='en'?'':lang+'/'
 const slug=market?canonical.slice((root+prefix).length):''
 const apps=['numelixa','dl-tavort'].map((id,i)=>({
  '@type':'MobileApplication',name:i?'DL-Tavort':'Numelixa',
  description:storeCopy[lang][26+i],operatingSystem:'Android',
  image:root+'assets/'+(i?'dl-tavort':'numelixa-app')+'.webp',
  url:root+prefix+'apps/'+id+'/',downloadUrl:root+'api/store?download='+id,
  publisher:{'@type':'Organization',name:'Tavort',url:root+prefix+'publisher/tavort/'}
 }))
 const schema={'@context':'https://schema.org','@type':market?'CollectionPage':'WebPage',name:title,description:desc,url:canonical,inLanguage:lang,...(market&&(slug.startsWith('apps/')&&slug!=='apps/'||slug==='publisher/tavort/')?{mainEntity:slug.startsWith('apps/')?apps.find(a=>a.url===canonical):apps}:{})}
 const languages=''
 return languages+'<meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="https://tavort.store/assets/share.jpg"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'
}
const page=(title,desc,canonical,body,script,lang='en')=>`<!doctype html><html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Tavort Store</title><meta name="description" content="${desc}">${['https://tavort.store/app/','https://tavort.store/publisher/'].includes(canonical)?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonical}">`}${metadata(lang,title,desc,canonical,script==='store-ui')}<link rel="icon" href="/assets/tavort.svg"><link rel="stylesheet" href="/market.css"><link rel="stylesheet" href="/storefront.css"><link rel="stylesheet" href="/catalog.css">${script==="publish"?'<script defer src="/upload.js"></script>':""}<script defer src="/${script}.js"></script></head><body class="shop-shell">
<div class="shop-nav wrap"><a href="${home}${lang==='en'?'':lang+'/'}"  dir="ltr">${mark}Tavort <b>Store</b></a>${script==='store-ui'&&body.includes('data-shop')?'<div class="account-switch"><button id="exit-store" hidden>Sign out</button><button id="enter-store">Sign in</button></div>':''}</div>
${body}
<footer class="store-end"><div class="shop-nav wrap foot"><strong>${mark} Tavort Store</strong>
<div><b>Explore</b><a href="${home}apps/">Android apps</a><a href="${home}apps/?sort=top">Top rated</a><a href="${home}apps/?saved=1">Saved apps</a></div>
<div><b>Publish</b>${script==='publish'?'':`<a href="${publisher}">Developers</a>`}<a href="${home}guidelines/#publish">Submission steps</a><a href="${home}guidelines/#rules">Store rules</a></div>
<div><b>Help &amp; safety</b><a href="${home}guidelines/#install">Install an APK</a><a href="${home}store-privacy/">Privacy</a><a href="mailto:business@tavort.com?subject=Store%20report">Report an issue</a></div></div></footer></body></html>`
for(const lang of ['en']){
 const folder=lang==='en'?'':lang+'/'
 for(const slug of paths){
  const {title,desc,body}=browse(lang,slug,icon)
  save(slug?folder+slug:'_market/'+folder,page(title,desc,'https://tavort.store/'+folder+slug,body,'store-ui',lang))
 }
}
save('store-privacy',page('Store privacy','How sign-in, reviews and publisher applications work.','https://tavort.store/store-privacy/',`<main class="wrap story"><h1>Store privacy</h1><p>Browsing and downloading do not require an account. Official apps use the publisher’s download service. Community releases are stored privately and become available for download after approval. We count download requests.</p><p>When you sign in, a secure cookie keeps your session on this device. Use a verified email address with Tavort Accounts. You can sign out or manage sessions in your Tavort account.</p><p>Saved apps are kept in this browser on this device. Ratings and written reviews are linked to your account. Your public nickname, rating, date and comment appear immediately. The store team may hide violations. Remove a review from its app page. Never include contact details in reviews.</p><p>The review team uses publisher names, websites, profile information and uploaded Android packages to review submissions. Declined APKs are scheduled for removal after 24 hours. Approved publisher names, bios, app details, public support email, screenshots, data declarations, icons, version numbers, package IDs, file checksums and APKs are public. Avoid private data in app descriptions or release files. For questions or removal requests, <a href="mailto:business@tavort.com">contact support</a>.</p></main>`,'store-ui'))
save('publish',page('Developer applications','Apply for a Tavort Store developer account and upload your Android app.',publisher,`<main class="wrap publishing"><div><div class="pub-hero"><small>ANDROID &nbsp; / &nbsp; DEVELOPERS</small><h1>Bring your app to Tavort Store.</h1><p>One workspace for your publisher profile, APK uploads and review decisions.</p></div><section class="path"><h2>How it works</h2><ol><li>Sign in with a verified Tavort account.</li><li>Apply under your public publisher name.</li><li>Upload a signed APK for review.</li></ol><p>Developers worldwide can apply. You can upload while your profile is pending. Both your profile and release must be approved before anyone can download your app.</p></section></div><section class="pub-card"><div id="workspace" aria-live="polite">Opening your workspace…</div><p id="message" role="alert"></p></section></main>`,'publish'))
for(const file of ['store-ui.js','publish.js','catalog.css','storefront.css','market.css'])copyFileSync(file,'dist/'+file)
writeFileSync('dist/market-map.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['guidelines/', 'store-privacy/',...paths].filter(p=>!['app/','publisher/'].includes(p)).map(p=>'<url><loc>https://tavort.store/'+p+'</loc></url>').join('')+'</urlset>')
writeFileSync('dist/market-robots.txt','User-agent: *\nDisallow: /api/\nSitemap: https://tavort.store/sitemap.xml\n')
writeFileSync('dist/publisher-robots.txt','User-agent: *\nDisallow: /api/\n')

save('guidelines',page('Store guide','Download Android apps, write reviews and publish releases.','https://tavort.store/guidelines/',`<main class="wrap story guide"><a href="/">← Store</a><h1>Store guide</h1>
<section id="install"><h2>Install an Android app</h2><ol><li>Open the app page. Check the developer, package ID, compatibility and privacy details.</li><li>Choose Download APK on your Android device. Only open a file you trust. Keep Play Protect on and stop if Android warns you.</li><li>Review permission requests. After installation, turn off installation from this source if you enabled it.</li></ol></section>
<section id="publish"><h2>Publish a release</h2><ol><li>Apply with a verified Tavort email, a public developer name and a short bio. Individuals and studios worldwide can apply.</li><li>Describe the app, audience, minimum Android version, languages, advertising and data use. Provide a public support email and HTTPS privacy policy.</li><li>Attach a square icon, 3–8 different real screenshots and a signed APK up to 64 MiB. The package ID must match your manifest.</li><li>Track your profile and release decisions in your workspace. Approvals may be manual or automatic. Use Hide from store to pause distribution and Restore to store to resume. Use Revise to fix a declined release.</li></ol></section>
<section id="rules"><h2>Store rules</h2><p>Only distribute apps you have rights to publish. Use accurate screenshots and describe charges and permissions. Malware, impersonation, hidden tracking and misleading claims are prohibited. Violations can lead to a suspended listing or account.</p><h2>Ratings &amp; reporting</h2><p>Rate experiences you have had. One rating per account per app. Edit or remove it at any time. Keep comments helpful and free of links or private information. Spam, paid ratings, fake reviews and abuse may be removed.</p><p>For safety reports, copyright concerns and appeals, email <a href="mailto:business@tavort.com">business@tavort.com</a> with the app link and relevant details. Never send passwords or verification codes.</p></section></main>`,'store-ui'))
