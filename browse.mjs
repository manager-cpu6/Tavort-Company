import {storeCopy} from './store.mjs'
const products=['numelixa','dl-tavort']
const names=['Numelixa','DL-Tavort']
const copy={
 en:['Sign in','Explore apps','Apps by Tavort','Publisher','Tavort builds Android tools for everyday tasks. Numelixa helps people manage virtual numbers and SMS. DL-Tavort makes it easy to save videos and photos for offline use.','apps','Get','About this app','Back to apps','Sign in with email','Create an account','Account options','All apps','Publisher profile','Discover','Sign in to rate apps and manage reviews.','Sign out','Close'],
}
export const paths=['','publisher/tavort/','apps/numelixa/','apps/dl-tavort/','apps/','app/','publisher/']
import {explore,collections} from './explore.mjs'
export function browse(lang,slug,icon){
 const t=[...storeCopy.en],c=copy.en,base='/'
 t[1]='Discover Android apps';t[2]='Explore Android apps and games from independent publishers around the world.';t[3]='Search apps, games & publishers';t[13]='Share your experience (optional)';t[38]='Select a star rating and check the nickname.';t[9]='Not yet rated';t[34]='Your rating is live.'
 const author='/publisher/tavort/',profile=slug===paths[1],detail=paths.indexOf(slug)-2,official=detail===0||detail===1,app=official||slug==='app/',creator=slug==='publisher/',home=!slug
 const title=profile?c[2]:official?names[detail]:app?'App details':creator?'Publisher':home?t[1]:'All apps'
 const desc=profile?c[4]:official?t[26+detail]:t[2]
 const iconUrl=i=>'/assets/'+(i?'dl-tavort':'numelixa-app')+'.webp'
 const locale=`<nav class="wrap locale" aria-label="Catalog"><a href="/" ${home?'aria-current="page"':''}>Discover</a><a href="/apps/" ${slug==='apps/'?'aria-current="page"':''}>Apps</a><a href="/apps/?category=Games">Games</a><a href="/apps/?sort=top">Top rated</a><a href="/apps/?saved=1">Saved</a></nav>`
 const search=`<label class="search">${icon('search')}<input autocomplete="off" type="search" placeholder="${t[3]}" aria-label="${t[3]}"></label>`
 const intro=profile?`<section class="publisher-cover"><img src="/assets/tavort-white.svg" width="66" height="66" alt=""><div><small>${c[3]} &nbsp; / &nbsp; Android</small><h1>Tavort</h1><b>2 ${c[5]}</b></div></section><p class="story">${c[4]}</p>`:creator?`<section class="publisher-cover" hidden><div><small>Android publisher</small><h1></h1><b></b></div></section><p class="story"></p>`:home?explore.split('<div class="section-heading">')[0]+'</div>':''
 const rows=!home&&!profile&&!official?'':products.map((key,i)=>{
  if(app&&detail!==i)return ''
  const url=base+'app/?id='+(i?'com.tavort.dl':'com.numelixa.app'),tag=app?'h1':'h3'
  return `<article id="${key}" data-group="${i+1}"><div class="sleeve">
  <a class="art" href="${url}" aria-label="${names[i]}"><img src="${iconUrl(i)}" alt="" width="60" height="60"></a>
  <div class="identity"><${tag} dir="ltr"><a href="${url}">${names[i]}</a></${tag}><a href="${author}" class="maker">Tavort</a>
  <div class="mini"><span>${t[5+i]}</span><span class="feature" hidden>${t[25]}</span></div></div>
  <a class="install" href="/api/store?download=${key}" aria-label="${t[7]} · ${names[i]}">${icon('save')}${app?t[7]:c[6]}</a></div>
  <div class="appinfo">${app?`<div class="facts"><b>Android</b><b>APK</b><b>${t[37]}</b></div><h2>${c[7]}</h2>`:''}<p ${app?'':'hidden'}>${t[26+i]}</p>
  <span class="editor" hidden></span>
  <details class="reviews" ${app?'open':''}><summary><span class="avg">…</span><span>${t[8]} <i>⌄</i></span></summary><div class="distribution"></div><div class="review-box"></div><div class="comments"></div></details></div></article>`
 }).join('')
 const dialog=`<dialog id="providers" aria-labelledby="methods"><button class="close" aria-label="${c[17]}">×</button><h2 id="methods">${c[11]}</h2><p>${c[15]}</p><button data-login="start"><img src="/assets/tavort.svg" width="22" alt="">Continue with Tavort</button><button data-login="email">${c[9]}</button><button data-login="register">${c[10]}</button><small role="alert"></small></dialog>`
 const body=locale+`<main class="wrap catalog ${app?'detail':''}" data-shop data-view="${slug||'discover'}" data-labels='${JSON.stringify(t).replaceAll("'","&#39;")}'>
 ${slug&&slug!=='apps/'?'<a class="crumb" href="/apps/">‹ &nbsp;Back to apps</a>':''}
 <div class="market" ${app?'hidden':''}>${profile||creator?intro+search:search+intro}</div>
 <div class="filters-shop" ${app?'hidden':''}><div class="rail" aria-label="Categories">${['All','Games','Tools','Productivity','Education','Social','Photography','Music','Lifestyle','Business','Finance','Communication','Media','Travel','Health','Other'].map((name,i)=>`<button data-filter="${name}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
 <div class="order"><h2>${home?'Apps for you':profile?c[2]:'All apps'}</h2><select aria-label="Sort apps"><option value="featured">Featured</option><option value="recent">Newest</option><option value="top">Top rated</option><option value="name">Name</option></select></div></div>
 <p id="notice" role="status">Loading catalog…</p><button id="retry-shop" hidden>Try again</button>
 <div class="shelves">${rows}</div><div id="shop-empty" hidden><p></p><button>Clear filters</button><a href="/apps/">Browse all apps →</a></div>
 ${home?'<div class="categories-more"><div class="section-heading">'+explore.split('<div class="section-heading">')[1]+collections:''}
 <details class="install-info"><summary>Install guide</summary><p>Download the APK on Android. Check the developer, app name and permissions. Keep Play Protect on and stop if your device displays a security warning.</p></details>${dialog}</main>`
 return {title,body,desc}
}
