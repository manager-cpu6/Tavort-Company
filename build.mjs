import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { copy, languages, products, email } from './content.mjs'

const origin = 'https://tavort.com'
const pages = ['', 'products', 'company', 'brand', 'contact', 'privacy']
const locales = Object.keys(languages)
const url = (lang, page) => '/' + [lang === 'en' ? '' : lang, page].filter(Boolean).map(x => x + '/').join('')
const write = (file, value) => writeFileSync('dist/' + file, value)
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
const symbols = {
  descend:'M12 3v18m-7-7 7 7 7-7',
  pause:'M9 6v12M15 6v12',
  play:'M7 5v14l11-7z',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 3l-4 18',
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
  const schema={'@context':'https://schema.org','@graph':[org,
    {'@type':'WebSite','@id':origin+'/#website',name:'Tavort',url:origin+'/',publisher:{'@id':id},inLanguage:locales},
    {'@type':({company:'AboutPage',contact:'ContactPage',products:'CollectionPage'})[page] || 'WebPage',
      '@id':canonical+'#page',url:canonical,name:title,description,inLanguage:lang,
      isPartOf:{'@id':origin+'/#website'},about:{'@id':id}},
    ...(!page||page==='products'? products.map((p,i)=>({'@type':'SoftwareApplication',name:p.name,
      url:p.url,'@id':p.url+'#app',operatingSystem:'Web, Android',applicationCategory:i?'MultimediaApplication':'CommunicationApplication',
      description:copy[lang].summaries[i],publisher:{'@id':id}})):[])
  ]}
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${[...locales,'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+url(l==='x-default'?'en':l,page)}">`).join('\n')}
<meta property="og:type" content="website"><meta property="og:site_name" content="Tavort">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/assets/share.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:image" content="${origin}/assets/share.jpg"><meta property="og:image:alt" content="Tavort"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`
}
function render(lang,page) {
  const t = copy[lang], n = t.nav
  const link = (i, label=n[i], cls='') => `<a class="${cls}" href="${url(lang,pages[i])}" ${page===pages[i]?'aria-current="page"':''}>${label}</a>`
  const cta = (i,label,cls='btn') => link(i,label+icon('right'),cls)
  const textLink = (i,label) => cta(i,label,'text-link')
  const outside = (href,label,cls='text-link') => `<a href="${href}" class="${cls}">${label}${icon('external')}</a>`
  const brand = link(0,logo,'home')
  const header = `<a href="#main" class="skip">${t.skip}</a>
  <header id="top" class="${!page?'floating':''}"><div class="wrap bar">${brand}
    <nav id="navigation">${[0,1,2,3].map(i=>link(i)).join('')}${link(4,n[4],'mobile-contact')}</nav>
    <div class="tools">
      <details class="languages"><summary aria-label="${t.language}">${icon('globe')}${lang.toUpperCase()}${icon('down')}</summary>
        <div>${locales.map(l=>`<a lang="${l}" hreflang="${l}" href="${url(l,page==='404'?'':page)}" ${l===lang?'aria-current="true"':''}>${languages[l]}${l===lang?icon('check'):''}</a>`).join('')}</div>
      </details>
      ${link(4,n[4]+icon('external'),'btn ink')}
      <button class="toggle" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}">${icon('menu')}${icon('close')}</button>
    </div>
  </div></header>`
  const footer = `<footer><div class="wrap">
    <div class="foot-main">${brand}
      <div class="links"><strong>${n[1]}</strong>${products.map(p=>outside(p.url,p.name)).join('')}${outside('https://docs.numelixa.com/', t.docs)}</div>
      <div class="links"><strong>${n[2]}</strong>${link(2,t.about)}${link(3,t.press)}${link(4,n[4])}</div>
      <div class="links"><strong>${t.support}</strong>${products.map(p=>outside(p.support,p.name)).join('')}</div>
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
  const developer = `<section class="wrap developers">
    <span class="code-logo">${icon('code')}</span>
    <div>${label(t.dev)}<h2>${t.devTitle}</h2><p>${t.devText}</p></div>
    ${outside('https://docs.numelixa.com/',t.docs,'btn ink')}</section>`
  const brandKit = `<div class="wrap brand-page">
    <div class="kit"><div><p>${t.meaning}</p><a href="/assets/tavort-brand.zip" class="btn ink" download>${t.assets} ${icon('save')}</a></div></div>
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
        <canvas></canvas><i class="glint"></i><i class="glint"></i>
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
    <section class="wrap showcase" id="products"><div class="row"><h2>${t.our}</h2>${textLink(1,t.all)}</div>${cards}</section>${more}${developer}`,
    products:lead(t.productTitle,t.productIntro,n[1])+`<div class="wrap stack">${products.map((p,i)=>`<section id="${p.name.toLowerCase()}" class="detail">
      <div class="plate c${i}">${art(i)}</div>
      <div><h2>${badge(p)}<bdi>${p.name}</bdi></h2><p>${t.features[i][0]}</p>
      <ul>${t.features[i].slice(1).map(f=>`<li>${icon('check')}${f}</li>`).join('')}</ul>
      <div class="actions">${outside(p.url, t.open+' <bdi>'+p.name+'</bdi>', 'btn')}${outside(p.support,t.support)}
      </div></div></section>`).join('')}</div>`+developer+more,
    company:lead(t.companyTitle,t.companyIntro,n[2])+`<div class="wrap"><div class="landscape"><h2>${t.story}</h2></div>
      <section class="principles"><h2>${t.approach}</h2>${rows(t.principles)}</section><section class="showcase"><h2>${t.our}</h2>${cards}</section></div>`,
    brand:lead(t.brandTitle,t.brandIntro,n[3])+brandKit,
    contact:lead(t.contactTitle,t.contactIntro,t.partners)+`<div class="wrap contact">${contact}${textLink(3,t.press)}<h2>${t.support}</h2><p>${t.contactHint}</p>
      ${products.map(p=>outside(p.support,badge(p)+p.name,'support')).join('')}</div>`,
    privacy:lead(t.privacyTitle,t.privacyIntro)+`<div class="wrap policy">${rows(t.privacy)}${contact}</div>`,
    '404':lead('404',t.missing)+`<div class="wrap missing">${cta(0,n[0])}</div>`
  }
  const i = pages.indexOf(page)
  const title = !page?'Tavort — '+t.headline.join(' ').replace(/\.$/,''):n[i]+' | Tavort'
  const desc = [t.intro,t.productIntro,t.companyIntro,t.brandIntro,t.contactIntro,t.privacyIntro][i]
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
<script src="/site.js" defer></script>
</head><body>${header}<main id="main">${bodies[page]}</main>${footer}</body></html>`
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

## Official pages

${pages.slice(1).map((p,i)=>`- [${copy.en.nav[i+1]}](${origin}/${p}/)`).join('\n')}

## Products

${products.map((p,i)=>`- [${p.name}](${p.url}): ${copy.en.summaries[i]}`).join('\n')}

Business and press inquiries: ${email}
`)
