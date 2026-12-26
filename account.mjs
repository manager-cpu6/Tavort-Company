export const accountCopy={
 en:{
  title:'Tavort Account',nav:'Account',hero:'One ID for your apps',intro:'Choose a display name, share your Tavort ID and manage access to your profile.',
  sign:'Continue with Numelixa',hint:'Sign in or create an account on www.numelixa.com. Only your name and Tavort ID are shared with this site.',
  manage:'Manage profile',out:'Sign out',copy:'Copy ID',save:'Save QR',done:'ID copied',apps:'My apps',admin:'Admin Console',
  retry:'Sign-in could not be completed. Please try again.',bad:'Account service unavailable. Try again shortly.',loading:'Checking your session…',
  qr:'The QR code contains your ID only. It cannot sign you in.',
  features:[['A personal ID','Your ID stays the same when you edit your display name.'],['You decide','Review active connections and sign out across linked apps.'],['Separate by design','Your balance, messages and media stay in their original apps.']],
  privacy:'With your approval, Numelixa provides your Tavort ID and name. We use secure session cookies for up to 24 hours and a ten-minute sign-in cookie. You can export your profile, revoke access or delete it in the account center. QuickDL needs separate approval.'
 },
 so:{
  title:'Akoonka Tavort',nav:'Akoonka',hero:'Hal aqoonsi oo kuu gaar ah',intro:'Dooro magacaaga, wadaag Tavort ID-gaaga oo maamul adeegyada arki kara xogtaada.',
  sign:'Ku sii wad Numelixa',hint:'Gal ama akoon ka samayso www.numelixa.com. Magacaaga iyo Tavort ID-gaaga oo keliya ayaa boggan lala wadaagayaa.',
  manage:'Maamul akoonka',out:'Ka bax',copy:'Koobiyee ID-ga',save:'Kaydi QR-ka',done:'Waa la koobiyeeyay',apps:'Adeegyadayda',admin:'Maamulka Tavort',
  retry:'Gelitaanku ma dhammaystirmin. Mar kale isku day.',bad:'Adeegga akoonku hadda ma shaqaynayo. Wax yar kadib isku day.',loading:'Waxaan hubinaynaa gelitaankaaga…',
  qr:'QR-ku wuxuu xambaarsan yahay ID-gaaga oo keliya. Laguma geli karo akoonkaaga.',
  features:[['Aqoonsi joogto ah','ID-gaagu isma beddelo markaad magacaaga beddesho.'],['Adiga ayaa go’aaminaya','Eeg adeegyada ku xiran oo hal mar ka wada bax.'],['Xog kala gaar ah','Lacagta, farriimaha iyo faylashu waxay ku harayaan adeeggoodii.']],
  privacy:'Markaad oggolaato, Numelixa waxay nala wadaagtaa magacaaga iyo Tavort ID-gaaga. Waxaan adeegsannaa cookie gelitaan oo toban daqiiqo ah iyo mid kalfadhi oo jira ugu badnaan 24 saac. Xarunta akoonka waxaad ka dhoofin kartaa xogtaada, kala jari kartaa xiriirrada ama tirtiri kartaa profile-ka. QuickDL wuxuu u baahan yahay oggolaansho gaar ah.'
 },
 ar:{
  title:'حساب تافورت',nav:'الحساب',hero:'معرّف واحد لتطبيقاتك',intro:'اختر اسمك وشارك معرّف تافورت وتحكّم في التطبيقات التي يمكنها الوصول إلى ملفك.',
  sign:'المتابعة عبر Numelixa',hint:'سجّل الدخول أو أنشئ حسابًا على www.numelixa.com. لا يصل إلى هذا الموقع سوى اسمك ومعرّف تافورت.',
  manage:'إدارة الحساب',out:'تسجيل الخروج',copy:'نسخ المعرّف',save:'حفظ الرمز',done:'تم النسخ',apps:'تطبيقاتي',admin:'لوحة الإدارة',
  retry:'تعذر إكمال الدخول. حاول مرة أخرى.',bad:'خدمة الحساب غير متاحة حاليًا. حاول لاحقًا.',loading:'جارٍ التحقق من الجلسة…',
  qr:'يحتوي الرمز على معرّفك فقط ولا يمكن استخدامه لتسجيل الدخول.',
  features:[['معرّف ثابت','يظل معرّفك كما هو عند تغيير اسمك.'],['القرار لك','راجع التطبيقات المتصلة وسجّل الخروج منها معًا.'],['بيانات منفصلة','يبقى رصيدك ورسائلك وملفاتك في التطبيق الأصلي.']],
  privacy:'بعد موافقتك يشارك Numelixa اسمك ومعرّف تافورت معنا. نستخدم ملف ارتباط لتسجيل الدخول لمدة عشر دقائق وآخر للجلسة لمدة أقصاها 24 ساعة. يمكنك تصدير ملفك أو حذف بياناته أو إلغاء الوصول من مركز الحساب. يتطلب QuickDL موافقة منفصلة.'
 }
}

export function center({a,logo,icon,rows,outside,badge,products}){
 return `<section class="wrap identity" data-account data-error="${a.bad}" data-retry="${a.retry}" data-done="${a.done}">
 <div class="pass-intro"><div class="eyebrow">${a.title}</div><h1>${a.hero}<em>.</em></h1><p>${a.intro}</p>
 <div id="pass-start" hidden><button class="btn" id="signin">${a.sign} ${icon('external')}</button><small>${a.hint}</small></div>
 <div id="pass-actions" hidden><div class="actions"><button class="btn" id="copy-id">${a.copy} ${icon('copy')}</button><button class="text-link" id="save-qr">${a.save} ${icon('save')}</button></div>
 <small>${a.qr}</small><div class="actions">${outside('https://www.numelixa.com/tavort',a.manage)}<button id="logout" class="text-link">${a.out}</button></div></div>
 <small role="status" id="pass-state">${a.loading}</small>
 <div class="actions">${outside('https://www.numelixa.com/tavort?admin=1',a.admin)}</div></div>
 <div class="id-card" dir="ltr"><div class="row">${logo}<b>Tavort ID</b></div>
 <div><h2 dir="auto" id="pass-name">${a.title}</h2><code id="pass-number">TV •••• •••• •••• ••••</code></div>
 <canvas width="264" height="264" id="pass-qr" aria-label="Tavort ID QR" hidden></canvas></div></section>
 <section class="wrap launch"><h2>${a.apps}</h2><div class="grid">${products.map((p,i)=>outside(i?'https://quickdl.site/tavort':'https://www.numelixa.com/dashboard',p.name,'support',badge(p))).join('')}</div></section>
 <section class="wrap principles">${rows(a.features)}</section>`
}
