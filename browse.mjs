import {storeCopy} from './store.mjs'
const products=['numelixa','dl-tavort']
const names=['Numelixa','DL-Tavort']
const copy={
 en:['Sign in','Explore apps','Apps by Tavort','Publisher','Tavort builds Android tools for everyday tasks. Numelixa helps people manage virtual numbers and SMS. DL-Tavort makes it easy to save videos and photos for offline use.','apps','Get','About this app','Back to apps','Sign in with email','Create an account','Account options','All apps','Publisher profile','Discover','Sign in to rate apps and manage reviews.','Sign out','Close'],
}
export const paths=['','publisher/tavort/','apps/numelixa/','apps/dl-tavort/','apps/','app/','publisher/']
const art=`<svg class="orbit" viewBox="0 0 340 240" fill="none" aria-hidden="true">
<defs><radialGradient id="planet" cx=".28" cy=".22" r=".82"><stop stop-color="#bbf8fc"/><stop offset=".45" stop-color="#849bff"/><stop offset=".88" stop-color="#6144eb"/><stop offset="1" stop-color="#4825ba"/></radialGradient><linearGradient id="game" x2=".8" y2="1"><stop stop-color="#afffed"/><stop offset="1" stop-color="#30dbc8"/></linearGradient></defs>
<g transform="rotate(-21 171 121)" stroke="#ffffff66"><circle cx="171" cy="121" r="98" fill="url(#planet)"/><ellipse cx="171" cy="121" rx="53" ry="98"/><path d="M73 121H269M171 23V219M87 71Q170 100 255 71M87 171Q170 142 255 171"/><ellipse cx="171" cy="121" rx="168" ry="53" stroke-width="2" stroke="#e6faff"/><circle cx="14" cy="102" r="6" fill="#ffdc7a"/></g>
<g transform="translate(48 46) rotate(-13 40 40)"><rect width="79" height="79" rx="23" fill="url(#game)"/><g stroke="#172157" stroke-width="5" stroke-linecap="round"><path d="M25 26Q39 29 53 26C66 24 72 70 57 55L49 48H30L22 55C7 69 11 25 25 26Z"/><path d="M23 37H33M28 32V42M48 40h.1M54 34h.1"/></g></g>
<g transform="translate(220 132) rotate(13 35 35)"><rect width="72" height="72" rx="21" fill="#ffb58e"/><path d="M15 42V35A21 21 0 0 1 57 35V42" stroke="#512353" stroke-width="6"/><g fill="#512353"><rect x="12" y="34" width="15" height="23" rx="7"/><rect x="45" y="34" width="15" height="23" rx="7"/></g></g>
<g fill="white"><path d="M267 17Q270 34 284 35Q270 38 267 55Q264 38 250 35Q264 34 267 17M85 174Q86 188 99 190Q86 192 85 206Q83 192 71 190Q83 188 85 174"/><circle cx="45" cy="130" r="3"/><circle cx="295" cy="114" r="4"/></g></svg>`
export function browse(lang,slug,icon){
 const t=[...storeCopy.en],c=copy.en,base='/'
 t[1]='Discover Android apps';t[2]='Explore Android apps and games from independent publishers around the world.';t[3]='Search apps, games and publishers'
 const author='/publisher/tavort/',profile=slug===paths[1],detail=paths.indexOf(slug)-2,official=detail===0||detail===1,app=official||slug==='app/',creator=slug==='publisher/',home=!slug
 const title=profile?c[2]:official?names[detail]:app?'App details':creator?'Publisher':home?t[1]:'All apps'
 const desc=profile?c[4]:official?t[26+detail]:t[2]
 const iconUrl=i=>'/assets/'+(i?'dl-tavort':'numelixa-app')+'.webp'
 const locale=`<div class="wrap locale"><nav><a href="/" ${home?'aria-current="page"':''}>Discover</a><a href="/apps/" ${slug==='apps/'?'aria-current="page"':''}>All apps</a><a href="/apps/?category=Games">Games</a></nav><span></span><button id="exit-store" hidden>Sign out</button><button id="enter-store">Sign in</button></div>`
 const search=`<label class="search">${icon('search')}<input autocomplete="off" type="search" placeholder="${t[3]}" aria-label="${t[3]}"></label>`
 const intro=profile?`<section class="publisher-cover"><img src="/assets/tavort-white.svg" width="66" height="66" alt=""><div><small>${c[3]} &nbsp; / &nbsp; Android</small><h1>Tavort</h1><b>2 ${c[5]}</b></div></section><p class="story">${c[4]}</p>`:creator?`<section class="publisher-cover" hidden><div><small>Android publisher</small><h1></h1><b></b></div></section><p class="story"></p>`:home?`<section class="spot"><div><small><i></i> ANDROID &nbsp; / &nbsp; WORLDWIDE</small><h1>A world of apps<br>in your pocket.</h1><a href="/apps/">Explore all apps &nbsp; →</a></div>${art}</section>`:''
 const rows=!profile&&!official?'':products.map((key,i)=>{
  if(app&&detail!==i)return ''
  const url=base+'apps/'+key+'/',tag=app?'h1':'h3'
  return `<article id="${key}" data-group="${i+1}"><div class="sleeve">
  <a class="art" href="${url}" aria-label="${names[i]}"><img src="${iconUrl(i)}" alt="" width="60" height="60"></a>
  <div class="identity"><${tag} dir="ltr"><a href="${url}">${names[i]}</a></${tag}><a href="${author}" class="maker">Tavort <span aria-hidden="true">›</span></a>
  <div class="mini"><span>${t[5+i]}</span><span class="feature" hidden>${t[25]}</span></div></div>
  <a class="install" href="/api/store?download=${key}" aria-label="${t[7]} · ${names[i]}">${icon('save')}${app?t[7]:c[6]}</a></div>
  <div class="appinfo">${app?`<div class="facts"><b>Android</b><b>APK</b><b>${t[37]}</b></div><h2>${c[7]}</h2>`:''}<p ${app?'':'hidden'}>${t[26+i]}</p>
  <span class="editor" hidden></span>
  <details class="reviews" ${app?'open':''}><summary><span class="avg">…</span><span>${t[8]} <i>⌄</i></span></summary><div class="distribution"></div><div class="review-box"></div><div class="comments"></div></details></div></article>`
 }).join('')
 const dialog=`<dialog id="providers" aria-labelledby="methods"><button class="close" aria-label="${c[17]}">×</button><h2 id="methods">${c[11]}</h2><p>${c[15]}</p><button data-login="google"><img src="/assets/google-signin.svg" width="20" alt="">Continue with Google</button><button data-login="start"><img src="/assets/tavort.svg" width="22" alt="">Continue with Tavort</button><button data-login="email">${c[9]}</button><button data-login="register">${c[10]}</button><small role="alert"></small></dialog>`
 const body=locale+`<main class="wrap catalog ${app?'detail':''}" data-shop data-view="${slug||'discover'}" data-labels='${JSON.stringify(t).replaceAll("'","&#39;")}'>
 ${slug&&slug!=='apps/'?'<a class="crumb" href="/apps/">‹ &nbsp;Back to apps</a>':''}
 <div class="market" ${app?'hidden':''}>${profile||creator?intro+search:search+intro}</div>
 <div class="filters-shop" ${app?'hidden':''}><div class="rail" aria-label="Categories">${['All','Games','Tools','Productivity','Education','Social','Photography','Music','Lifestyle','Business','Finance','Communication','Media','Travel','Health','Other'].map((name,i)=>`<button data-filter="${name}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
 <div class="order"><h2>${home?'Independent releases':profile?c[2]:'All apps'}</h2><select aria-label="Sort apps"><option value="featured">Featured</option><option value="recent">Newest</option><option value="top">Top rated</option><option value="name">Name</option></select></div></div>
 <p id="notice" role="status">Loading catalog…</p><button id="retry-shop" hidden>Try again</button>
 <div class="shelves">${rows}</div><div id="shop-empty" hidden><p></p><button>Clear filters</button><a href="/apps/">Browse all apps →</a></div>
 ${home?'<aside class="pitch"><div><h2>Build for Android?</h2><p>Open a developer account and submit your first APK for review.</p></div><a href="https://developer.tavort.store/">Publish an app ↗</a></aside>':''}
 <details class="install-info"><summary>Install guide</summary><p>Download the APK on Android. Check the developer, app name and permissions. Keep Play Protect on and stop if your device displays a security warning.</p></details>${dialog}</main>`
 return {title,body,desc}
}
