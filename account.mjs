export const accountCopy={
 en:{
  title:'Tavort Account',nav:'Account',hero:'One ID for your apps',intro:'Choose a display name, share your Tavort ID and manage access to your profile.',
  sign:'Sign in with Tavort',create:'Create account',hint:'Choose a saved account or sign in with your Tavort email and password.',
  manage:'Manage profile',out:'Sign out',copy:'Copy ID',save:'Save QR',done:'ID copied',apps:'My apps',admin:'Admin Console',
  retry:'Sign-in could not be completed. Please try again.',bad:'Account service unavailable. Try again shortly.',loading:'Checking your session…',
  qr:'The QR code contains your ID only. It cannot sign you in.',
  features:[['A personal ID','Your ID stays the same when you edit your display name.'],['You decide','Review active connections and sign out across linked apps.'],['Separate by design','Your balance, messages and media stay in their original apps.']],
  privacy:'Tavort stores your email, a password hash and profile. You choose which apps receive your name and ID. Numelixa also needs your verified email. Your account does not expire after 90 days. A remembered sign-in renews with activity for up to a year at a time. Other apps may request a new sign-in sooner. You can disconnect apps, export your data or delete your account.'
 },
 so:{
  title:'Akoonka Tavort',nav:'Akoonka',hero:'Hal aqoonsi oo kuu gaar ah',intro:'Dooro magacaaga, wadaag Tavort ID-gaaga oo maamul adeegyada arki kara xogtaada.',
  sign:'Gal Tavort',create:'Samee akoon',hint:'Dooro akoon kaydsan ama ku gal emailkaaga iyo erayga sirta ah ee Tavort.',
  manage:'Maamul akoonka',out:'Ka bax',copy:'Koobiyee ID-ga',save:'Kaydi QR-ka',done:'Waa la koobiyeeyay',apps:'Adeegyadayda',admin:'Maamulka Tavort',
  retry:'Gelitaanku ma dhammaystirmin. Mar kale isku day.',bad:'Adeegga akoonku hadda ma shaqaynayo. Wax yar kadib isku day.',loading:'Waxaan hubinaynaa gelitaankaaga…',
  qr:'QR-ku wuxuu xambaarsan yahay ID-gaaga oo keliya. Laguma geli karo akoonkaaga.',
  features:[['Aqoonsi joogto ah','ID-gaagu isma beddelo markaad magacaaga beddesho.'],['Adiga ayaa go’aaminaya','Eeg adeegyada ku xiran oo hal mar ka wada bax.'],['Xog kala gaar ah','Lacagta, farriimaha iyo faylashu waxay ku harayaan adeeggoodii.']],
  privacy:'Tavort waxay kaydisaa emailka, raad xisaabeedka erayga sirta ah iyo xogta akoonka. Adiga ayaa dooranaya cidda heli karta magacaaga iyo ID-gaaga. Numelixa waxay sidoo kale u baahan tahay emailkaaga la xaqiijiyay. Akoonkaagu ma dhacayo 90 maalmood kaddib. Gelitaanka qalabkan wuu cusboonaadaa markaad isticmaasho, ilaa hal sano markiiba. App-yada kale waxay mar hore kaa codsan karaan inaad dib u gasho. Waad jari kartaa xiriirrada, la soo degi kartaa xogta ama tirtiri kartaa akoonka.'
 },
 ar:{
  title:'حساب تافورت',nav:'الحساب',hero:'معرّف واحد لتطبيقاتك',intro:'اختر اسمك وشارك معرّف تافورت وتحكّم في التطبيقات التي يمكنها الوصول إلى ملفك.',
  sign:'تسجيل الدخول عبر تافورت',create:'إنشاء حساب',hint:'اختر حسابًا محفوظًا أو استخدم بريدك الإلكتروني وكلمة مرور تافورت.',
  manage:'إدارة الحساب',out:'تسجيل الخروج',copy:'نسخ المعرّف',save:'حفظ الرمز',done:'تم النسخ',apps:'تطبيقاتي',admin:'لوحة الإدارة',
  retry:'تعذر إكمال الدخول. حاول مرة أخرى.',bad:'خدمة الحساب غير متاحة حاليًا. حاول لاحقًا.',loading:'جارٍ التحقق من الجلسة…',
  qr:'يحتوي الرمز على معرّفك فقط ولا يمكن استخدامه لتسجيل الدخول.',
  features:[['معرّف ثابت','يظل معرّفك كما هو عند تغيير اسمك.'],['القرار لك','راجع التطبيقات المتصلة وسجّل الخروج منها معًا.'],['بيانات منفصلة','يبقى رصيدك ورسائلك وملفاتك في التطبيق الأصلي.']],
  privacy:'يخزن تافورت بريدك وبصمة كلمة المرور وملفك الشخصي. تختار التطبيقات التي تشارك معها اسمك ومعرّفك. يحتاج Numelixa أيضًا إلى بريدك المؤكد. لا تنتهي صلاحية حسابك بعد 90 يومًا. يتجدد تسجيل الدخول مع الاستخدام لمدة تصل إلى سنة في كل مرة. قد تطلب التطبيقات الأخرى تسجيل الدخول قبل ذلك. يمكنك فصل التطبيقات وتصدير بياناتك أو حذف الحساب.'
 }
}

export function center({a,logo,icon,rows,outside,badge,products}){
 return `<section class="wrap identity" data-account data-error="${a.bad}" data-retry="${a.retry}" data-done="${a.done}">
 <div class="pass-intro"><div class="eyebrow">${a.title}</div><h1>${a.hero}<em>.</em></h1><p>${a.intro}</p>
 <div id="pass-start" hidden><div class="actions"><button class="btn" id="signin">${a.sign} ${icon('external')}</button><button class="text-link" id="register">${a.create}</button></div><small>${a.hint}</small></div>
 <div id="pass-actions" hidden><div class="actions"><button class="btn" id="copy-id">${a.copy} ${icon('copy')}</button><button class="text-link" id="save-qr">${a.save} ${icon('save')}</button></div>
 <small>${a.qr}</small><div class="actions">${outside('https://www.numelixa.com/tavort/identity?open=1',a.manage)}<button id="logout" class="text-link">${a.out}</button></div></div>
 <small role="status" id="pass-state">${a.loading}</small>
 </div>
 <div class="id-card" dir="ltr"><div class="row">${logo}<b>Tavort ID</b></div>
 <div><h2 dir="auto" id="pass-name">${a.title}</h2><code id="pass-number">TV •••• •••• •••• ••••</code></div>
 <canvas width="264" height="264" id="pass-qr" aria-label="Tavort ID QR" hidden></canvas></div></section>
 <section class="wrap launch"><h2>${a.apps}</h2><div class="grid">${products.map((p,i)=>outside(i?'https://quickdl.site/tavort':'https://www.numelixa.com/dashboard',p.name,'support',badge(p))).join('')}</div></section>
 <section class="wrap principles">${rows(a.features)}</section>`
}
