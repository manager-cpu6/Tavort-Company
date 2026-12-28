// The sky spans the full banner. The foreground stays anchored to the right on mobile.
const trees=(x,count,base,color)=>Array.from({length:count},(_,i)=>{
 const h=18+(i*13%27),y=base+Math.sin(i*.5)*13
 return `<path fill="${color}" transform="translate(${x+i*12} ${y}) scale(${h/30})" d="M0 -30l-5 14h2l-6 12h4l-7 12h24L5-4h4L3-16h2z"/>`
}).join('')
const balloon=`<g id="airship">
 <path d="M-17 40L-8 70H8L17 40" fill="none" stroke="#672859" stroke-width="2"/>
 <path d="M-11 64h22l-3 15H-8z" fill="#582455"/><path d="M-11 64H0v15h-8z" fill="#ff975d"/>
 <path d="M-12 55C-32 30-57 7-52-24C-45-79 45-79 52-24C57 7 32 30 12 55Z" fill="url(#coral)"/>
 <path d="M-10 55C-57-20-32-51-8-62C-29-43-28-6-4 55ZM10 55C57-20 32-51 8-62C29-43 28-6 4 55Z" fill="#fff5c6"/>
 <path d="M-2 55Q-28-50 0-63Q28-50 2 55Z" fill="#ffcb62"/>
 <path d="M-14 52H14L11 58H-11Z" fill="#702764"/>
 </g>`
const scenery=`<svg class="hills" viewBox="0 0 640 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5430cd"/><stop offset=".43" stop-color="#b576ee"/><stop offset=".72" stop-color="#ffb391"/><stop offset="1" stop-color="#ffd778"/></linearGradient>
<linearGradient id="coral" x2=".9" y2=".5"><stop stop-color="#fff29f"/><stop offset=".28" stop-color="#ff9256"/><stop offset=".72" stop-color="#ff494a"/><stop offset="1" stop-color="#c62f72"/></linearGradient>
<linearGradient id="lake" x2="0" y2="1"><stop stop-color="#ffb68d"/><stop offset=".45" stop-color="#e998ea"/><stop offset="1" stop-color="#7b62ef"/></linearGradient>
<linearGradient id="veil"><stop stop-color="#3822ab"/><stop offset="1" stop-color="#3822ab" stop-opacity="0"/></linearGradient>
${balloon}</defs>
<path fill="url(#sky)" d="M0 0H640V300H0Z"/>
${Array.from({length:35},(_,i)=>`<circle cx="${(i*113)%630}" cy="${(i*67)%128}" r="${i%4===0?1.5:.7}" fill="#fff8d8" opacity=".8"/>`).join('')}
<circle cx="432" cy="168" r="82" fill="#ffca922d"/><circle cx="432" cy="168" r="62" fill="#ffe3ab44"/><circle cx="432" cy="168" r="48" fill="#fff5bd"/>
<path fill="#ffe9cf" opacity=".74" d="M160 122h175q-10-12-34-10q-15-32-50-9q-21-11-42 11zm324-49h160v-4q-8-9-30-9q-32-25-57 0q-24-5-38 8zM344 155h140l-30-5h-41l-23-6z"/>
<path fill="#d881d5" d="M0 183L190 116L280 181L350 142L394 184L465 161L500 182L590 108L640 183V238H0Z"/>
<path fill="#8d52cb" d="M0 174L224 101L322 175L346 163L416 211L475 184L489 185L578 121L640 161V238H0Z"/>
<path fill="#fbadce" d="M224 101l98 74-57-28-21-24-14 2-25-12zM578 121l-89 64 63-28 10-16 21-10z"/>
<path fill="url(#lake)" d="M0 210H640V300H0Z"/>
<path fill="#ffe5ad" d="M376 211h111l-68 4 55 3-75 1zm23 12 81 2-71 1zm25 8h73l-59 3zm-3 10 73 1-60 3zm-21 16 94-1-70 4z"/>
<path fill="#5325a1" d="M0 135Q247 144 351 204L429 230H0ZM640 132L500 211L449 219H640Z"/>
<path fill="#321870" d="M0 144Q204 151 326 241L391 253H0ZM640 164L586 198L487 243L640 248Z"/>
${trees(547,10,226,'#31196f')}${trees(202,12,242,'#301363')}
<path fill="#211356" d="M0 224L327 251L470 300H0ZM640 204Q608 252 468 288L430 300H640Z"/>
${trees(511,12,271,'#211356')}<path fill="#211356" d="M510 272L640 254V300H470Z"/>
<g class="rise"><use href="#airship" transform="translate(509 86) scale(.88)"/></g>
<use href="#airship" transform="translate(349 109) scale(.32)"/><use href="#airship" transform="translate(598 95) scale(.22)"/>
<path fill="url(#veil)" d="M0 0H345V300H0Z"/></svg>`
const categories=[
 ['Games','M8 6h8q4 0 5 7l1 5q-1 4-6-2H8q-5 6-6 2l1-5q1-7 5-7M6 11h4m-2-2v4m7-1h.1m2-2h.1'],
 ['Tools','M14 4a6 6 0 0 0-7 7L2 16l5 5 5-5a6 6 0 0 0 8-7l-5 4-5-5Z'],
 ['Photography','M3 7H7L9 4h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
 ['Music','M9 17V6l11-3v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 10l11-3'],
 ['Productivity','M18 5h-2V3H8v2H4v16h16V5ZM8 13l3 3 5-6'],
 ['Education','M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5m4-3v8'],
 ['Media','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z'],
 ['Social','M5 17a8 8 0 1 1 5 3l-6 1zM8 12h.1m4 0h.1m4 0h.1']
]
export const explore=`<div class="discovery">
<section class="journey">${scenery}<div><small>ANDROID COLLECTION</small><h1>Find your next<br>favorite app.</h1><a href="/apps/">Explore apps <span aria-hidden="true">→</span></a></div></section>
<div class="section-heading"><h2>Categories</h2><a href="/apps/">See all</a></div>
<div class="genres">${categories.map(([name,path])=>`<a href="/apps/?category=${name}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></span>${name}</a>`).join('')}</div></div>`
export const collections=`<section class="collections"><div class="section-heading"><h2>Explore by interest</h2></div><div class="pair">
<a href="/apps/?category=Media"><span>Media</span><h3>Watch offline</h3><svg aria-hidden="true" viewBox="0 0 100 100"><g transform="rotate(15 50 50)"><rect x="12" y="14" width="86" height="77" rx="19" fill="#7656ed"/><rect x="4" y="5" width="86" height="76" rx="19" fill="#c7c6ff"/><circle cx="47" cy="43" r="25" fill="#5c45db"/><path d="M40 30l20 13-20 13z" fill="white"/></g></svg></a>
<a href="/apps/?category=Communication"><span>Communication</span><h3>Stay in touch</h3><svg aria-hidden="true" viewBox="0 0 100 100"><g transform="rotate(-13 50 50)"><path d="M91 49a38 34 0 1 1-18-29" fill="#13968a"/><path d="M83 40a38 34 0 1 0-27 33l21 7-3-17z" fill="#87f0ca"/><path d="M27 39h.1m17 0h.1m17 0h.1" stroke="#116d64" stroke-width="9" stroke-linecap="round"/></g></svg></a></div></section>`

