import {storefront,storeCopy} from './store.mjs'
import {accountCopy,center} from './account.mjs'
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { copy, languages, products, email } from './content.mjs'

import { stories, edition } from './editorial.mjs'

const origin = 'https://tavort.com'
const pages = ['', 'products', 'company', 'brand', 'contact', 'privacy', 'newsroom', 'help', ...stories.map(story=>'newsroom/'+story.slug),'account','store']
const locales = Object.keys(languages)
const url = (lang, page) => '/' + [lang === 'en' ? '' : lang, page].filter(Boolean).map(x => x + '/').join('')
const write = (file, value) => writeFileSync('dist/' + file, value)
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
write('site.js',readFileSync('public/site.js','utf8')+'\n'+readFileSync('store-ui.js','utf8'))
const symbols = {
  descend:'M12 3v18m-7-7 7 7 7-7',
  pause:'M9 6v12M15 6v12',
  play:'M7 5v14l11-7z',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  plus:'M4 12h16M12 4v16',
  purpose:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 15l2-5 5-2-2 5-5 2Z',
  status:'M3 13h4l3-8 4 14 3-6h4',
  chat:'M21 11a9 8 0 0 1-9 8H5l1-3a9 8 0 1 1 15-5ZM9 11h6',
  right:'M4 12h16m-7-7 7 7-7 7',
  up:'M12 20V4m-7 7 7-7 7 7',
  external:'M5 19 19 5M6 5h13v13',
  down:'M5 9l7 7 7-7',
  menu:'M3 8h18M3 16h18',
  close:'M5 5l14 14M5 19 19 5',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  check:'M4 13l5 5L20 6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M16 12a4 10 0 1 1-8 0 4 10 0 1 1 8 0'
}
const icon = name => `<svg class="ic ${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`
const mark = readFileSync('public/assets/tavort.svg','utf8').replace('<svg ','<svg aria-hidden="true" ')
const logo = `<span dir="ltr" class="logo">${mark.replace('fill="#5439ed"','fill="currentColor"')}Tavort</span>`
const developers='https://developer.tavort.com/'
const devCopy={
 en:['Developers','Add Tavort sign-in to your website','Register a web app and get a Client ID and Client Secret. Set your callback, verify your domain and submit your app for review before connecting users.','Developer console','Read the guide','Sign in with an account you control','Choose an account, see what an app requests and remove access when you want.'],
 so:['Horumariyeyaasha','Ku dar gelitaanka Tavort boggaaga','Diiwaangeli app-kaaga si aad u hesho Client ID iyo Client Secret. Ku dar callback-ka, xaqiiji domain-kaaga, kadibna codso in la eego app-ka ka hor inta aan dadku adeegsan.','Maamul app-yada','Akhri hagaha','Adiga ayaa maamula akoonkaaga','Dooro akoon, eeg xogta app-ku codsado, kadibna ka jooji gelitaanka markaad rabto.'],
 ar:['المطوّرون','أضف تسجيل الدخول عبر تافورت إلى موقعك','سجّل تطبيق ويب للحصول على معرّف العميل وسرّ العميل. حدّد عنوان إعادة التوجيه وأثبت ملكية النطاق ثم أرسل تطبيقك للمراجعة قبل إتاحته للمستخدمين.','لوحة المطوّرين','اقرأ الدليل','حساب واحد تتحكم به','اختر حسابًا وراجع البيانات التي يطلبها كل تطبيق وألغِ الوصول متى شئت.']
}
const id = origin + '/#organization'
const org = {
  '@type':'Organization','@id':id,name:'Tavort',alternateName:'Tavort Company',
  url:origin+'/',email,description:copy.en.companyIntro,
  logo:{'@type':'ImageObject',url:origin+'/assets/icon.png',width:512,height:512},
  brand:products.map(p=>({'@type':'Brand',name:p.name,url:p.url})),
  contactPoint:{'@type':'ContactPoint',contactType:'Business inquiries',email,url:origin+'/contact/'}
}
function metadata(lang,page,title,description) {
  const canonical=origin+url(lang,page)
  const article=page.startsWith('newsroom/')
  const schema={'@context':'https://schema.org','@graph':[org,
    {'@type':'WebSite','@id':origin+'/#website',name:'Tavort',url:origin+'/',publisher:{'@id':id},inLanguage:locales},
    {'@type':({company:'AboutPage',contact:'ContactPage',products:'CollectionPage'})[page] || 'WebPage',
      '@id':canonical+'#page',url:canonical,name:title,description,inLanguage:lang,
      isPartOf:{'@id':origin+'/#website'},about:{'@id':id}},
    ...(!page||page==='products'||page==='account' ? [
      {'@type':'WebApplication',name:'Tavort Account',url:origin+'/account/',operatingSystem:'Web',description:devCopy[lang][6],publisher:{'@id':id}},
      {'@type':'WebAPI','@id':developers+'#api',name:'Continue with Tavort',url:developers,documentation:developers+'docs',description:devCopy[lang][2],provider:{'@id':id}}
    ]:[]),
    ...(page==='store'?['Numelixa','DL-Tavort'].map((name,i)=>({'@type':'MobileApplication',operatingSystem:'Android',name,description:storeCopy[lang][26+i],publisher:{'@id':id},url:canonical+'#'+name.toLowerCase(),image:origin+'/assets/'+(i?'dl-tavort':'numelixa-app')+'.webp',downloadUrl:origin+'/api/store?download='+name.toLowerCase()})):[]),
    ...(article?[{'@type':'Article',headline:title.split(' | ')[0],description,inLanguage:lang,
      author:{'@id':id},publisher:{'@id':id},mainEntityOfPage:canonical}]:[]),
    ...(!page||page==='products'? products.map((p,i)=>({'@type':'SoftwareApplication',name:p.name,
      url:p.url,'@id':p.url+'#app',operatingSystem:'Web, Android',applicationCategory:i?'MultimediaApplication':'CommunicationApplication',
      description:copy[lang].summaries[i],publisher:{'@id':id}})):[])
  ]}
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${[...locales,'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+url(l==='x-default'?'en':l,page)}">`).join('\n')}
<meta property="og:type" content="${article?'article':'website'}"><meta property="og:site_name" content="Tavort">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/assets/share.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:image" content="${origin}/assets/share.jpg"><meta property="og:image:alt" content="Tavort"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`
}
function render(lang,page) {
  const t=copy[lang], e=edition[lang], a=accountCopy[lang]
  const n=[...t.nav,e.news,e.help,...e.items.map(item=>item.title),a.title,storeCopy[lang][0]]
  const i=pages.indexOf(page)
  const descriptions=[t.intro,t.productIntro,t.companyIntro,t.brandIntro,t.contactIntro,t.privacyIntro,e.newsIntro,e.helpIntro,...e.items.map(item=>item.summary),a.intro,storeCopy[lang][2]]
  const link = (i, label=n[i], cls='') => `<a class="${cls}" href="${pages[i]==='store'&&process.env.TAVORT_STORE_ENABLED==='1'?'https://tavort.store/':url(lang,pages[i])}" ${page===pages[i]?'aria-current="page"':''}>${label}</a>`
  const cta = (i,label,cls='btn') => link(i,label+icon('right'),cls)
  const textLink = (i,label) => cta(i,label,'text-link')
  const productLink = (p,label=p.name,cls='text-link') =>
    `<a class="${cls}" href="${url(lang,'products')}#${p.name.toLowerCase()}">${label}</a>`
  const supportLink = p => `<a href="${url(lang,'help')}#support-${p.name.toLowerCase()}">${p.name}</a>`
  const outside = (href,label,cls='text-link',image='') => {
    const domain = new URL(href).hostname
    return `<a href="${href}" class="${cls} destination" rel="external noopener noreferrer">${image}<span>${label}<bdi dir="ltr" class="host">${domain}</bdi></span>${icon('external')}</a>`
  }
  const brand = link(0,logo,'home')
  const header = `<a href="#main" class="skip">${t.skip}</a>
  <header id="top" class="${!page?'floating':''}"><div class="wrap bar">${brand}
    <nav id="navigation">${[1,12,2,6,7].map(k=>link(k)).join('')}${link(11,a.title,'mobile-contact')}${link(4,n[4],'mobile-contact')}</nav>
    <div class="tools">
      <button class="find" aria-haspopup="dialog" aria-controls="finder" aria-label="${e.search}" hidden>${icon('search')}</button>
      <details class="languages"><summary aria-label="${t.language}">${icon('globe')}${lang.toUpperCase()}${icon('down')}</summary>
        <div>${locales.map(l=>`<a lang="${l}" hreflang="${l}" href="${url(l,page==='404'?'':page)}" ${l===lang?'aria-current="true"':''}>${languages[l]}${l===lang?icon('check'):''}</a>`).join('')}</div>
      </details>
      ${link(11,a.nav+icon('right'),'btn ink')}
      <button class="toggle" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}">${icon('menu')}${icon('close')}</button>
    </div>
  </div></header>`
  const dev=devCopy[lang]
  const developerLink=`<a href="${url(lang,'products')}#developers">${dev[0]}</a>`
  const platform=`<section class="wrap tv-platform" id="developers"><div><small>${a.title}</small><h2>${dev[5]}</h2><p>${dev[6]}</p>${textLink(11,a.title)}</div><div><small>${dev[0]}</small><h2>${dev[1]}</h2><p>${dev[2]}</p><div class="actions">${outside(developers,dev[3])}${outside(developers+'docs',dev[4])}</div></div></section>`
  const footer = `<footer><div class="wrap">
    <div class="foot-main">${brand}
      <div class="links"><strong>${n[1]}</strong>${link(12)}${link(11,a.title)}${developerLink}${products.map(p=>productLink(p)).join('')}</div>
      <div class="links"><strong>${n[2]}</strong>${link(2,t.about)}${link(6)}${link(3,t.press)}${link(4,n[4])}</div>
      <div class="links"><strong>${t.support}</strong>${link(7)}${products.map(p=>supportLink(p)).join('')}</div>
    </div>
    <div class="row fine"><span dir="ltr">© ${new Date().getUTCFullYear()} Tavort</span>${link(5)}
    <a dir="ltr" href="mailto:${email}">${email}</a><a class="top" href="#top">${t.back} ${icon('up')}</a></div>
  </div></footer>`
  const art = i=>`<div aria-hidden="true" class="art a${i}"></div>`
  const badge = p=>`<img class="app-icon" width="48" height="48" src="/assets/${p.icon}" alt="">`
  const cards=`<div class="grid">${products.map((p,i)=>`<a href="${url(lang,'products')}#${p.name.toLowerCase()}" class="card c${i}">
    <span class="portrait" aria-hidden="true"></span><span class="category">${t.category[i]}</span>
    <div class="product-caption"><h3>${badge(p)}<bdi>${p.name}</bdi></h3><p>${t.summaries[i]}</p></div>
    <span class="circle" aria-hidden="true">${icon('right')}</span>
    </a>`).join('')}</div>`
  const label = text=>`<div class="eyebrow">${text}</div>`
  const lead = (heading,desc,tag=t.company)=>`<section class="intro wrap">${label(tag)}<h1>${heading}<em>.</em></h1><p>${desc}</p></section>`
  const rows = (list)=>list.map(([h,p],i)=>`<article class="info"><span>${icon(['purpose','status','chat'][i])}</span><h3>${h}</h3><p>${p}</p></article>`).join('')
  const more = `<aside class="more"><div class="wrap duo">
    <div class="assembly" aria-hidden="true">${mark}</div>
    <div>${label(t.company)}<h2>${t.storyTitle}</h2><p>${t.focus}</p>${cta(2,t.about,'btn ink')}</div>
  </div></aside>`
  const filters=`<div class="wrap filters" hidden role="group" aria-label="${e.filter}">
    ${[e.all,...stories.map(story=>story.topic)].map((text,index)=>`<button data-filter="${index-1}" aria-pressed="${!index}">${text}</button>`).join('')}
  </div>`
  const cover=index=>`<div class="cover cover-${index}" aria-hidden="true">${index===0?mark:art(index-1)}</div>`
  const listStories=(skip=-1)=>`<div class="wrap headlines ${skip<0?'':'pair'}">
    ${stories.map(({topic},index)=>index===skip?'':`<a class="story" data-topic="${index}" href="${url(lang,pages[index+8])}">
      ${cover(index)}<span class="topic">${topic}</span><h3>${e.items[index].title}</h3>
      <span class="text-link">${e.read}${icon('right')}</span></a>`).join('')}
  </div>`
  const newsTeaser=`<section class="news-section">
    <div class="wrap row"><h2>${e.latest}</h2>${textLink(6,e.view)}</div>${listStories()}
  </section>`
  const press=`<aside class="press wrap"><div><h2>${e.media}</h2><p>${e.pressNote}</p></div>
    <div>${cta(4,n[4],'btn ink')}${textLink(3,t.press)}</div></aside>`
  const article=index=>{
    const item=e.items[index]
    const next=index?productLink(products[index-1],products[index-1].name+' · '+n[1]+icon('right'),'btn ink'):cta(3,t.press,'btn ink')
    return `<article class="reading wrap"><div class="progress" aria-hidden="true"></div>
      <div class="crumb">${link(6)} / <bdi>${stories[index].topic}</bdi></div>
      <h1>${item.title}</h1><p>${item.summary}</p>
      <div class="share-line"><button data-copied="${e.copied}" class="share">${icon('copy')}${e.copy}</button><span role="status"></span></div>
      ${cover(index)}
      ${item.sections.map(([title,content])=>`<section><h2>${title}</h2><p>${content}</p></section>`).join('')}
      <div class="actions">${next}${textLink(6,e.back)}</div></article>
      <section class="news-section related"><div class="wrap"><h2>${e.related}</h2></div>${listStories(index)}</section>`
  }
  const helpLink=`<aside class="wrap help-link"><h2>${e.moreHelp}</h2>${cta(7,e.help,'btn ink')}</aside>`
  const answers=[link(1,t.our,'text-link'),link(3,t.press,'text-link'),...products.flatMap((p,index)=>[
    productLink(p),outside(p.support,t.support)
  ])]
  const questions=`<div class="wrap answers">
    ${e.faq.map(([topic,q,a],index)=>`<details name="question" id="q${index}" data-topic="${topic}">
      <summary><span><small>${stories[topic].topic}</small>${q}</span>${icon('plus')}</summary>
      <div><p>${a}</p>${answers[index]}</div>
    </details>`).join('')}
    <section class="direct"><h2>${e.moreHelp}</h2><p>${t.contactHint}</p>
      ${products.map(p=>`<div id="support-${p.name.toLowerCase()}">${outside(p.support,p.name,'support',badge(p))}</div>`).join('')}
      ${textLink(4,t.partners)}</section>
    </div>`
  const searchItem=(href,title,keywords,group)=>`<a href="${href}" data-keywords="${keywords.replaceAll('"','&quot;')}"><span><small>${group}</small>${title}</span>${icon('right')}</a>`
  const finder=`<dialog id="finder" aria-label="${e.search}">
    <div class="input-line">${icon('search')}<input type="search" autocomplete="off" aria-label="${e.search}" placeholder="${e.hint}" autofocus>
    <button type="button" aria-label="${e.close}">${icon('close')}</button></div>
    <div class="find-label" role="status" data-empty="${e.empty}" data-label="${e.results}">${e.suggestions}</div>
    <div class="matches">
      ${products.map((p,k)=>searchItem(url(lang,'products')+'#'+p.name.toLowerCase(),p.name,t.summaries[k],n[1])).join('')}
      ${[12,11,6,7,3,4,2,1,0,5,8,9,10].map(k=>searchItem(url(lang,pages[k]),n[k],descriptions[k]+' '+pages[k],k>=8&&k<=10?e.news:'Tavort')).join('')}
      ${e.faq.map(([topic,q,a],index)=>searchItem(url(lang,'help')+'#q'+index,q,a,e.help+' · '+stories[topic].topic)).join('')}
    </div></dialog>`
  const brandKit = `<div class="wrap brand-page">
    <div class="kit"><div><p>${t.meaning}</p><a href="/assets/tavort-brand.zip" class="btn ink" download>${t.assets} <bdi dir="ltr">ZIP</bdi> ${icon('save')}</a><small class="kit-info" dir="ltr">SVG · PNG · TXT &nbsp; / &nbsp; ${Math.ceil(readFileSync('public/assets/tavort-brand.zip').length/1024)} KB</small></div></div>
    <div class="choices" role="group" aria-label="${t.colors}">${t.variants.map((v,i)=>`<button data-variant="${['','-ink','-white'][i]}" aria-pressed="${!i}">${v}</button>`).join('')}</div>
    <div class="grid">${['tavort','wordmark'].map((file,i)=>`<section data-asset="${file}">
      <div class="sample"><img src="/assets/${file}.svg" alt="Tavort"></div>
      <div class="row"><h3>${i?t.lockup:t.mark}</h3><a class="text-link" href="/assets/${file}.svg" download>${t.download} SVG ${icon('save')}</a></div></section>`).join('')}</div>
    <p>${t.rules}</p><a class="text-link" href="/assets/icon.png" download>${t.png} ${icon('save')}</a>
    <h2>${t.colors}</h2>
    <div class="swatches">${['#5439ED','#0B0921','#EDEAFF'].map(color=>`<button data-color="${color}" aria-label="${t.colorCopy} ${color}">${color} ${icon('copy')}</button>`).join('')}</div>
    <p class="feedback" data-done="${t.colorDone}" role="status"></p>
  </div>`
  const contact = `<div class="contact-box"><a dir="ltr" href="mailto:${email}">${email}</a><button class="copy-email" aria-label="${t.copy}" title="${t.copy}" data-done="${t.copied}" data-fail="${t.manual}">${icon('copy')}</button><span role="status"></span></div>`
  const bodies = {
    '':`<section class="hero">
      <div class="sky" aria-hidden="true">
        <img fetchpriority="high" src="/assets/horizon.webp" alt="" width="1774" height="887">
        <canvas></canvas><div class="starlight"></div><i class="glint"></i><i class="glint"></i>
      </div>
      <div class="wrap hero-inner">
        <div class="hero-copy">
          <h1>${t.headline[0]}<br><em>${t.headline[1]}</em></h1>
          <p>${t.intro}</p>
          <div class="actions">${cta(1,t.explore)}${textLink(2,t.about)}</div>
        </div>
        <div class="scene-bar"><a href="#products">${icon('descend')}${t.scroll}</a>
          <button hidden class="motion" data-start="${t.motion[0]}" data-stop="${t.motion[1]}">${icon('pause')}${icon('play')}</button>
        </div>
      </div>
    </section>
    <section class="wrap showcase" id="products"><div class="row"><h2>${t.our}</h2>${textLink(1,t.all)}</div>${cards}<div class="actions">${cta(12,'Tavort Store · Android','btn ink')}${process.env.TAVORT_STORE_ENABLED==='1'?`<a class="text-link" href="https://developer.tavort.store/">${{en:'Publish an app',so:'Daabac app',ar:'انشر تطبيقًا'}[lang]}${icon('right')}</a>`:''}</div></section>${more}<section class="wrap tv-spot"><div><small>${dev[0]}</small><h2>${dev[1]}</h2></div>${developerLink}</section>${newsTeaser}`,
    store:storefront(lang,icon)+`<div class="wrap"><a class="btn ink" href="${process.env.TAVORT_STORE_ENABLED==='1'?'https://developer.tavort.store/':'/publish/'}">${dev[0]} · Tavort Store ${icon('right')}</a></div>`,
    account:center({a,logo,icon,rows,outside,badge,products})+platform,
    products:lead(t.productTitle,t.productIntro,n[1])+`<div class="wrap stack">${products.map((p,i)=>`<section id="${p.name.toLowerCase()}" class="detail">
      <div class="plate c${i}">${art(i)}</div>
      <div><h2>${badge(p)}<bdi>${p.name}</bdi></h2><p>${t.features[i][0]}</p>
      <ul>${t.features[i].slice(1).map(f=>`<li>${icon('check')}${f}</li>`).join('')}</ul>
      <div class="actions">${outside(p.url, t.open+' <bdi>'+p.name+'</bdi>', 'btn')}${outside(p.support,t.support)}
      </div></div></section>`).join('')}</div>`+platform+helpLink,
    company:lead(t.companyTitle,t.companyIntro,n[2])+`<div class="wrap"><div class="landscape"><h2>${t.story}</h2></div>
      <section class="principles"><h2>${t.approach}</h2>${rows(t.principles)}</section><section class="showcase"><h2>${t.our}</h2>${cards}</section></div>`,
    brand:lead(t.brandTitle,t.brandIntro,n[3])+brandKit,
    contact:lead(t.contactTitle,t.contactIntro,t.partners)+`<div class="wrap contact">${contact}${textLink(3,t.press)}<h2>${t.support}</h2><p>${t.contactHint}</p>
      ${products.map(p=>outside(p.support,p.name,'support',badge(p))).join('')}</div>`+helpLink,
    newsroom:lead(e.news,e.newsIntro)+filters+listStories()+press,
    help:lead(e.help,e.helpIntro)+filters+questions,
    privacy:lead(t.privacyTitle,t.privacyIntro)+`<div class="wrap policy">${rows(t.privacy)}<h2>${a.title}</h2><p>${a.privacy}</p>${textLink(11,a.title)}${contact}</div>`,
    '404':lead('404',t.missing)+`<div class="wrap missing">${cta(0,n[0])}</div>`
  }
  const title = !page?'Tavort — '+t.headline.join(' ').replace(/\.$/,''):n[i]+' | Tavort'
  const desc = descriptions[i]
  return `<!doctype html>
<html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${i<0?'<title>404 | Tavort</title><meta name="robots" content="noindex">':metadata(lang,page,title,desc)}
<meta name="theme-color" content="${page?'#ffffff':'#03031e'}">
<link rel="icon"  href="/assets/tavort.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon.png">
<link rel="preload" href="/assets/dm-700.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/corporate.css">
<script src="/site.js" defer></script>
</head><body>${header}<main id="main">${i>=8&&i<11?article(i-8):bodies[page]}</main>${footer}${finder}</body></html>`
}

const locations = []
for(const lang of locales) for(const page of pages) {
  const path = url(lang,page)
  mkdirSync('dist'+path,{recursive:true})
  write(path.slice(1)+'index.html',render(lang,page))
  locations.push(origin+path)
}
write('404.html',render('en','404'))
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map(path=>`  <url><loc>${path}</loc></url>`).join('\n')}
</urlset>`)
write('robots.txt',`User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`)
write('llms.txt',`# Tavort

> ${copy.en.companyIntro} Tavort is the company behind Numelixa and QuickDL.

## Android apps\n\n[Tavort Store](https://tavort.store/) is an Android marketplace open to independent developers worldwide. [Register as a developer](https://developer.tavort.store/) to submit APKs for review.\n\n## Accounts and integration

- [Tavort Account](https://tavort.com/account/) lets users choose an identity and manage connected applications.
- [Tavort Developers](https://developer.tavort.com/) provides application registration and credentials for server-side integrations.
- [Continue with Tavort](https://developer.tavort.com/docs) uses OAuth 2.0 authorization codes and PKCE. Third-party applications require domain verification and review.
- [Somali](https://tavort.com/so/) and [Arabic](https://tavort.com/ar/) company pages.

## Official pages

${pages.slice(1).map((p,i)=>`- [${[...copy.en.nav,edition.en.news,edition.en.help,...edition.en.items.map(item=>item.title),accountCopy.en.title,'Tavort Store'][i+1]}](${origin}/${p}/)`).join('\n')}

## Products

${products.map((p,i)=>`- [${p.name}](${p.url}): ${copy.en.summaries[i]}`).join('\n')}

Business and press inquiries: ${email}
`)

await import('./marketplace.mjs')
