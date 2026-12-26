// Each story has a permanent path shared by all language editions.
export const stories = [
  {slug:'tavort-identity',topic:'Tavort'},
  {slug:'numelixa-messages',topic:'Numelixa'},
  {slug:'quickdl-offline',topic:'QuickDL'}
]
export const edition = {
  en:{
    news:'Newsroom', help:'Help center', latest:'From the newsroom', view:'View all stories',
    newsIntro:'Company news, design stories and practical guides from Tavort.',
    helpIntro:'Find answers about our products or get in touch with the people who can help.',
    search:'Search Tavort', hint:'Search Tavort', close:'Close search',
    empty:'No matches. Try a product name or another word.', suggestions:'Quick links', results:'Results',
    all:'All', filter:'Filter by topic', copy:'Copy link', copied:'Link copied', read:'Read story',
    related:'More stories', back:'All stories', media:'Press enquiries', moreHelp:'Still need help?',
    pressNote:'For interviews and questions about Tavort, contact our team or download the official logos.',
    items:[
      {title:'The shape behind Tavort',summary:'A closer look at the three curves in our company mark and the space between them.',
       sections:[
        ['Start with the space','Look at the center of the Tavort symbol. The opening between three curved blades traces a V, the letter at the heart of our name. Each blade is the same shape, turned a third of a circle.'],
        ['A symbol at two scales','In a browser tab, the silhouette has to work in just a few pixels. On our homepage, the same outline becomes a sculpture above the water. The reflections move while the three curves stay in place.'],
        ['Using the mark','The brand kit includes the symbol on its own and the full Tavort name. Use the white version on dark backgrounds. For lighter surfaces, choose the original violet or midnight version.']
       ]},
      {title:'Where to find your Numelixa code',summary:'Keep a verification message with the number and order it belongs to.',
       sections:[
        ['Check the service first','Choose the service and country in Numelixa. Before reserving a number, review the price and check that the service accepts virtual numbers for your own account.'],
        ['Follow the order','Enter the reserved number in the service that requested it. Open the matching order in Numelixa. When the SMS arrives, the code appears alongside the number. If you have several orders, match both the number and the service.'],
        ['If a message is delayed','Check the order status and remaining time. For help, contact Numelixa support with the order reference. Keep passwords and verification codes out of support messages.']
       ]},
      {title:'Take your media offline with QuickDL',summary:'Save your own clips and photo albums before you head somewhere without a signal.',
       sections:[
        ['Choose a link','Open a video or photo album you own or have permission to download. Copy its link and paste it into QuickDL. On Android you can also choose QuickDL from the share menu.'],
        ['Choose what to keep','Check the preview and the available media options. A photo album can contain several separate images. Look through the selection before you start the download.'],
        ['Check before you leave','Wait for the download to finish, then open the saved file on your device. If you need to find the source again, check your download history in QuickDL.']
       ]}
    ],
    faq:[
      [0,'Which apps does Tavort make?','We build Numelixa for SMS verification and QuickDL for saving media. Both are available on the web and Android.'],
      [0,'Where can I get the official logo?','Open Brand to download the full kit, or choose a single symbol or wordmark in your preferred color.'],
      [1,'How do I find an incoming SMS?','Open your Numelixa orders and choose the number you reserved. New messages appear inside the matching order.'],
      [1,'Who can help with an order or payment?','Contact Numelixa support with your order or payment reference and a description of the issue. Never include a password or verification code.'],
      [2,'Can I save an album?','QuickDL supports photo albums from compatible links. Review the available images and download only content you own or have permission to save.'],
      [2,'What if a link does not work?','Copy the original link from the share menu and check that the post is available. If the issue continues, tell QuickDL support which platform and device you used.']
    ]
  },
  so:{
    news:'Wararka',help:'Xarunta caawinta',latest:'Wararka Tavort',view:'Dhammaan qoraallada',
    newsIntro:'Wararka shirkadda, sheekada naqshadda iyo hagayaal ku saabsan adeegyadeenna.',
    helpIntro:'Hel jawaabaha su’aalahaaga ama la xiriir kooxda adeegga aad isticmaalayso.',
    search:'Ka raadi Tavort',hint:'Ka raadi Tavort',close:'Xir raadinta',
    empty:'Waxba lama helin. Isku day magaca adeegga ama eray kale.',suggestions:'Xiriirro degdeg ah',results:'Natiijooyinka',
    all:'Dhammaan',filter:'Ku kala saar mawduuca',copy:'Koobiyee xiriiriyaha',copied:'Xiriiriyaha waa la koobiyeeyay',read:'Akhri qoraalka',
    related:'Qoraallo kale',back:'Dhammaan qoraallada',media:'Xiriirka warbaahinta',moreHelp:'Ma u baahan tahay caawimo kale?',
    pressNote:'Wareysiyada iyo su’aalaha ku saabsan Tavort, la xiriir kooxdayada. Halkan ayaad sidoo kale ka soo dejisan kartaa astaamaha rasmiga ah.',
    items:[
      {title:'Sheekada astaanta Tavort',summary:'Saddexda qaybood ee qalloocan iyo qaabka ka dhex muuqda marka la isku geeyo.',
       sections:[
        ['Fiiri bartamaha','Meesha bannaan ee u dhexaysa saddexda qaybood waxay samaysaa xarafka V ee ku jira magaca Tavort. Qayb kastaa waa isku qaab, waxaana loo wareejiyay saddex meelood meel wareeg.'],
        ['Astaanta yar iyo tan weyn','Astaanta aad ku aragto biraawsarka waa inay muuqataa xataa marka ay aad u yar tahay. Bogga hore waxaad isla qaabkaas ku arkaysaa isagoo 3D ah oo biyaha dul taagan. Milicsiga biyaha ayaa dhaqaaqaya iyadoo astaantu meesheeda joogto.'],
        ['Isticmaalka astaanta','Xirmada astaamaha waxaa ku jira calaamadda keligeed iyo tan magaca Tavort la socdo. U isticmaal astaanta cad meel madow. Meelaha iftiinka leh isticmaal tan guduudan ama tan madow.']
       ]},
      {title:'Halka aad ka helayso koodhka Numelixa',summary:'Sida farriinta xaqiijinta loogu helo lambarka iyo dalabka saxda ah.',
       sections:[
        ['Marka hore hubi adeegga','Dooro adeegga iyo dalka gudaha Numelixa. Ka hor intaadan lambar dalban, hubi qiimaha iyo in adeeggu aqbalayo lambar dalwad ah markaad xaqiijinayso akoonkaaga.'],
        ['La soco dalabka','Geli lambarka aad dalbatay meesha lagaa codsaday. Fur dalabka u dhigma ee Numelixa. Marka farriinta SMS-ku timaaddo, koodhka ayaa ka soo muuqanaya lambarka agtiisa. Haddii aad dalabyo badan leedahay, hubi lambarka iyo magaca adeegga labadaba.'],
        ['Haddii farriintu daahdo','Fiiri xaaladda dalabka iyo waqtiga kuu haray. Haddii aad caawimo u baahan tahay, u dir taageerada Numelixa aqoonsiga dalabka. Ha dirin furahaaga sirta ah ama koodhka xaqiijinta.']
       ]},
      {title:'QuickDL ku kaydso waxa aad daawanayso',summary:'Soo dejiso muuqaallada iyo sawirradaada ka hor intaadan tagin meel aan internet lahayn.',
       sections:[
        ['Dooro xiriiriyaha','Fur muuqaal ama sawirro aad leedahay ama laguu oggolaaday inaad soo dejiso. Koobiyee xiriiriyaha, kadibna geli QuickDL. Haddii aad isticmaalayso Android, waxaad QuickDL ka dooran kartaa liiska wadaagista.'],
        ['Dooro waxa aad kaydsanayso','Fiiri waxa xiriiriyuhu kuu soo bandhigayo iyo xulashooyinka kuu bannaan. Hal album ayaa ka koobnaan kara sawirro kala duwan. Hubi sawirrada aad u baahan tahay ka hor intaadan soo dejin.'],
        ['Hubi ka hor intaadan bixin','Sug inta soo dejintu dhammaanayso, kadibna faylka ka fur qalabkaaga. Si aad mar kale u hesho halka uu ka yimid, ka eeg taariikhda soo dejinta ee QuickDL.']
       ]}
    ],
    faq:[
      [0,'Waa kuwee barnaamijyada Tavort?','Waxaan samaynaa Numelixa oo lagu helo farriimaha xaqiijinta iyo QuickDL oo lagu kaydsado sawirro iyo muuqaallo. Labadaba waxaad ka isticmaali kartaa webka iyo Android.'],
      [0,'Xaggee ayaan ka heli karaa astaanta rasmiga ah?','Fur bogga Astaanta si aad u soo dejiso xirmada oo dhan ama u doorato calaamadda iyo midabka kuu habboon.'],
      [1,'Sideen ku helaa farriinta SMS-ka?','Fur dalabaadka Numelixa oo dooro lambarka aad dalbatay. Farriinta cusubi waxay ka dhex muuqanaysaa dalabkaas.'],
      [1,'Yaa iga caawin kara dalab ama lacag bixin?','Taageerada Numelixa u dir aqoonsiga dalabka ama lacag bixinta iyo sharaxaad kooban. Ha ku darin furaha sirta ah ama koodhka xaqiijinta.'],
      [2,'Ma wada kaydsan karaa sawirrada album-ka?','QuickDL wuxuu taageeraa album-yada laga helo xiriiriyeyaasha uu aqbalo. Fiiri sawirrada oo kaydso keliya kuwa aad leedahay ama laguu oggolaaday.'],
      [2,'Maxaan sameeyaa haddii xiriiriyuhu shaqayn waayo?','Ka koobiyee xiriiriyaha asalka ah liiska wadaagista oo hubi in qoraalku weli jiro. Haddii dhibku sii socdo, taageerada QuickDL u sheeg barnaamijka iyo qalabka aad adeegsatay.']
    ]
  },
  ar:{
    news:'الأخبار',help:'مركز المساعدة',latest:'أخبار تافورت',view:'جميع المقالات',
    newsIntro:'أخبار الشركة وقصص التصميم وأدلة عملية لاستخدام منتجات تافورت.',
    helpIntro:'اكتشف إجابات أسئلتك أو تواصل مع فريق المنتج الذي تستخدمه.',
    search:'البحث في تافورت',hint:'البحث في تافورت',close:'إغلاق البحث',
    empty:'لا توجد نتائج. جرّب اسم منتج أو كلمة أخرى.',suggestions:'روابط سريعة',results:'النتائج',
    all:'الكل',filter:'التصفية حسب الموضوع',copy:'نسخ الرابط',copied:'تم نسخ الرابط',read:'اقرأ المقال',
    related:'مقالات أخرى',back:'جميع المقالات',media:'للتواصل الإعلامي',moreHelp:'هل تحتاج إلى مساعدة إضافية؟',
    pressNote:'للمقابلات والأسئلة عن تافورت، تواصل مع فريقنا أو نزّل الشعارات الرسمية.',
    items:[
      {title:'قصة شعار تافورت',summary:'نظرة عن قرب إلى المنحنيات الثلاثة في شعارنا والفراغ الذي ترسمه بينها.',
       sections:[
        ['ابدأ من الوسط','انظر إلى وسط الشعار. ترسم المساحة بين الأشكال الثلاثة حرف V في اسم Tavort. كررنا الشكل نفسه ثلاث مرات، وأدرنا كل نسخة بمقدار ثلث دورة.'],
        ['رمز بمقياسين','في علامة تبويب المتصفح، يجب أن يظل الرمز واضحًا في مساحة صغيرة جدًا. وفي الصفحة الرئيسية يظهر الشكل نفسه مجسمًا فوق الماء. يتحرك انعكاسه وتبقى المنحنيات الثلاثة في مكانها.'],
        ['استخدام الهوية','تضم حزمة الهوية الرمز بمفرده والشعار مع اسم Tavort. استخدم النسخة البيضاء على الخلفيات الداكنة، والنسخة البنفسجية أو الداكنة على الأسطح الفاتحة.']
       ]},
      {title:'أين تجد رمز التحقق في Numelixa؟',summary:'تعرف على طريقة مطابقة رسالة التحقق مع الرقم والطلب الصحيحين.',
       sections:[
        ['تحقق من الخدمة أولًا','اختر الخدمة والبلد في Numelixa. قبل حجز الرقم راجع السعر وتأكد من قبول الخدمة للأرقام الافتراضية للتحقق من حسابك الشخصي.'],
        ['تابع الطلب','أدخل الرقم المحجوز في الخدمة التي طلبته. افتح الطلب المطابق في Numelixa. عند وصول الرسالة يظهر الرمز بجانب الرقم. إذا كان لديك أكثر من طلب، طابق الرقم واسم الخدمة معًا.'],
        ['إذا تأخرت الرسالة','تحقق من حالة الطلب والوقت المتبقي. يمكنك التواصل مع دعم Numelixa باستخدام مرجع الطلب. لا تشارك كلمة المرور أو رمز التحقق مع أي شخص.']
       ]},
      {title:'احفظ وسائطك دون اتصال مع QuickDL',summary:'نزّل مقاطعك وألبومات صورك قبل التوجه إلى مكان بلا اتصال بالإنترنت.',
       sections:[
        ['اختيار الرابط','افتح مقطعًا أو ألبوم صور تملكه أو لديك إذن بتنزيله. انسخ رابطه والصقه في QuickDL. على أندرويد يمكنك أيضًا اختيار QuickDL من قائمة المشاركة.'],
        ['اختيار الملفات','راجع المعاينة وخيارات الوسائط المتاحة. قد يضم ألبوم الصور عدة ملفات منفصلة. تحقق من اختيار الصور التي تريدها قبل بدء التنزيل.'],
        ['التحقق قبل المغادرة','انتظر اكتمال التنزيل ثم افتح الملف المحفوظ على جهازك. إذا أردت العودة إلى المصدر، راجع سجل التنزيلات في QuickDL.']
       ]}
    ],
    faq:[
      [0,'ما تطبيقات تافورت؟','نطوّر Numelixa للتحقق عبر الرسائل النصية وQuickDL لحفظ الوسائط. يتوفر كلاهما على الويب وأندرويد.'],
      [0,'أين أجد الشعار الرسمي؟','افتح صفحة الهوية لتنزيل الحزمة الكاملة أو اختيار الرمز أو الشعار باللون الذي تفضله.'],
      [1,'كيف أجد الرسائل الواردة؟','افتح طلبات Numelixa واختر الرقم الذي حجزته. ستظهر الرسالة الجديدة داخل الطلب المطابق.'],
      [1,'من يساعدني بخصوص طلب أو عملية دفع؟','أرسل إلى دعم Numelixa مرجع الطلب أو الدفع ووصفًا للمشكلة. لا ترسل كلمات المرور أو رموز التحقق.'],
      [2,'هل يمكنني حفظ ألبوم صور؟','يدعم QuickDL ألبومات الصور من الروابط المتوافقة. راجع الصور المتاحة ونزّل فقط ما تملكه أو لديك إذن بحفظه.'],
      [2,'ماذا أفعل إذا لم يعمل الرابط؟','انسخ الرابط الأصلي من قائمة المشاركة وتحقق من توفر المنشور. إذا استمرت المشكلة فأخبر دعم QuickDL بالمنصة والجهاز اللذين استخدمتهما.']
    ]
  }
}
