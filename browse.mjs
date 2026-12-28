import {storeCopy} from './store.mjs'
const products=['numelixa','dl-tavort']
const names=['Numelixa','DL-Tavort']
const copy={
 en:['Sign in','Explore apps','Apps by Tavort','Publisher','Tavort builds Android tools for everyday tasks. Numelixa helps people manage virtual numbers and SMS. DL-Tavort makes it easy to save videos and photos for offline use.','apps','Get','About this app','Back to apps','Sign in with email','Create an account','Account options','All apps','Publisher profile','Discover','Sign in to rate apps and manage reviews.','Sign out','Close'],
 so:['Gal','Raadi app-yo','App-yada Tavort','Daabacaha','Tavort waxay samaysaa app-yo Android oo fududeeya hawlaha maalinlaha ah. Numelixa waxay kuu sahlaysaa maaraynta lambarrada iyo SMS-ka. DL-Tavort waxay kuu kaydisaa muuqaallo iyo sawirro aad daawan karto internet la’aan.','app','Soo dejiso','App-kan ku saabsan','Ku noqo app-yada','Ku gal iimayl','Samee akoon','Dooro sidaad u gelayso','Dhammaan app-yada','Xogta daabacaha','Sahami','Gal si aad u qiimayso app-yada una maamusho faallooyinkaaga.','Ka bax','Xir'],
 ar:['دخول','استكشف التطبيقات','تطبيقات تافورت','الناشر','تطوّر تافورت أدوات أندرويد للمهام اليومية. يساعدك Numelixa على إدارة الأرقام الافتراضية والرسائل، ويتيح لك DL-Tavort حفظ الوسائط للاستخدام دون اتصال.','تطبيقات','تنزيل','حول التطبيق','العودة للتطبيقات','الدخول بالبريد الإلكتروني','إنشاء حساب','خيارات تسجيل الدخول','كل التطبيقات','صفحة الناشر','استكشف','سجّل دخولك لتقييم التطبيقات وإدارة مراجعاتك.','خروج','إغلاق']
}
export const paths=['','publisher/tavort/','apps/numelixa/','apps/dl-tavort/']
export function browse(lang,slug,icon){
 const t=storeCopy[lang],c=copy[lang],base=lang==='en'?'/':'/'+lang+'/'
 const author=base+paths[1],profile=slug===paths[1],detail=paths.indexOf(slug)-2,app=detail>=0
 const title=profile?c[2]:app?names[detail]:t[1]
 const desc=profile?c[4]:app?t[26+detail]:t[2]
 const iconUrl=i=>'/assets/'+(i?'dl-tavort':'numelixa-app')+'.webp'
 const locale=`<div class="wrap locale">${['en','so','ar'].map((a,i)=>`<a lang="${a}" ${a===lang?'aria-current="page"':''} href="${a==='en'?'/':'/'+a+'/'}${slug}">${['English','Soomaali','العربية'][i]}</a>`).join('')}<span></span><button id="exit-store" hidden>${c[16]}</button><button id="enter-store">${c[0]}</button></div>`
 const search=`<label class="search">${icon('search')}<input autocomplete="off" type="search" placeholder="${t[3]}" aria-label="${t[3]}"></label>`
 const intro=profile?`<section class="publisher-cover"><img src="/assets/tavort-white.svg" width="66" height="66" alt=""><div><small>${c[3]} &nbsp; / &nbsp; Android</small><h1>Tavort</h1><b>2 ${c[5]}</b></div></section><p class="story">${c[4]}</p>`:app?'':`<a class="spot" href="${author}"><div><small>Android &nbsp; / &nbsp; ${c[14]}</small><h1>${c[2]}</h1><b>${c[13]} ↗</b></div><div class="artwork" aria-hidden="true"><img src="${iconUrl(0)}" alt=""><img src="${iconUrl(1)}" alt=""></div></a>`
 const rows=products.map((key,i)=>{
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
 const body=locale+`<main class="wrap catalog ${app?'detail':''}" data-shop data-labels='${JSON.stringify(t).replaceAll("'","&#39;")}'>
 ${slug?`<a class="crumb" href="${base}">‹ &nbsp;${c[8]}</a>`:''}
 <div class="market" ${app?'hidden':''}>${profile?'':search}${intro}${profile?search:''}</div>
 <div class="filters-shop" ${app?'hidden':''}><div>${[4,5,6].map(i=>`<button data-filter="${i-4}" aria-pressed="${i===4}">${t[i]}</button>`).join('')}</div>
 <div class="order"><h2>${profile?c[2]:c[12]}</h2><select aria-label="${t[28]}"><option value="featured">${t[25]}</option><option value="top">${t[29]}</option><option value="name">${t[30]}</option></select></div></div>
 <p id="notice" role="status"></p><button id="retry-shop" hidden>${t[23]}</button>
 <div class="shelves">${rows}</div><div id="shop-empty" hidden>${t[20]} <button>${t[21]}</button></div>
 <details class="install-info"><summary>${t[40]}</summary><p>${t[39]} ${t[41]}</p></details>${dialog}</main>`
 return {title,body,desc}
}
