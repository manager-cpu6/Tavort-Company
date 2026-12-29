async function compressScreens(files){
 if(files.length<3||files.length>8)throw Error('Choose 3–8 screenshots.')
 const gallery=[]
 for(const file of files){
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>8388608)throw Error('Use PNG, WebP or JPEG files under 8 MB.')
  const bmp=await createImageBitmap(file)
  const scale=Math.min(1,1440/Math.max(bmp.width,bmp.height))
  const canvas=document.createElement('canvas')
  canvas.width=bmp.width*scale;canvas.height=bmp.height*scale
  if(Math.min(canvas.width,canvas.height)<240)throw Error('Use larger screenshots, at least 240 px on each side after resizing.')
  canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close()
  let uri
  for(const quality of [.86,.74,.6,.45,.32]){uri=canvas.toDataURL('image/jpeg',quality);if(uri.length<=165000)break}
  if(uri.length>165000)throw Error('Use a smaller resolution for '+file.name)
  if(gallery.includes(uri))throw Error('Choose different screenshots.')
  gallery.push(uri)
 }
 return gallery
}

const container=document.getElementById('workspace')
const message=document.getElementById('message')
const node=(type,text='',cls='')=>{const el=document.createElement(type);el.textContent=text;el.className=cls;return el}
const button=(title,fn)=>{const b=node('button',title,'act');b.type='button';b.onclick=fn;if(title.startsWith('Continue with ')){const img=node('img');img.src='/assets/tavort.svg';img.alt='';img.width=21;b.prepend(img);b.classList.add('provider')}return b}
async function account(action){
 message.textContent=''
 try{
  const r=await fetch('/api/account?'+action+'=1&return=publish',{method:'POST',headers:{'X-Tavort':'account'}})
  if(!r.ok)throw Error()
  if(action==='logout'){location.replace(location.pathname);return}
  const u=new URL((await r.json()).url)
  if(u.origin!=='https://www.numelixa.com'||u.pathname!=='/tavort/identity')throw Error()
  location.assign(u.href)
 }catch{message.textContent='Sign-in is unavailable right now. Try again.'}
}
function showSignup(){
 container.replaceChildren(node('span','01   /   Account','tag'),node('h2','Start with your Tavort ID'),node('p','Sign in to apply for a developer account. You can return here to check your application and read the review team’s response.'),button('Continue with Tavort',()=>account('start')),button('Sign in with email',()=>account('email')),button('Create a Tavort account',()=>account('register')))
}
function editor(record,project){
 const f=node('form')
 f.append(node('h2',project?'01   /   App details':'Apply for a developer account'))
 const input=(caption,name,placeholder,type,required,max)=>{
  const label=node('label',caption)
  const field=node(type==='textarea'?'textarea':'input')
  if(type!=='textarea')field.type=type
  field.name=name;field.required=required;field.maxLength=max;field.placeholder=placeholder;field.value=record?.[name]||''
  if(name==='description')field.minLength=15
  if(name==='name')field.minLength=2
  if(name==='packageName')field.pattern='[a-zA-Z][a-zA-Z0-9_]*(\\.[a-zA-Z][a-zA-Z0-9_]*){1,20}'
  label.append(field);f.append(label)
 }
 input(project?'App name':'Publisher name','name',project?'Android app name':'Your studio or public name','text',true,60)
 if(project){
  input('Android package ID','packageName','com.example.app','text',true,140)
  input('Version','release','1.0.0','text',true,36)
  const label=node('label','Category'),select=node('select')
  select.name='category'
  for(const name of ['Games','Tools','Productivity','Education','Social','Photography','Music','Lifestyle','Business','Finance','Communication','Media','Travel','Health','Other'])select.add(new Option(name,name,false,name===(record?.category||'Tools')))
  label.append(select);f.append(label)
 }
 else input('Publisher website · optional','website','https://example.com','url',false,200)
 input(project?'What does your app do?':'Public developer bio','description','15–450 characters','textarea',true,450)
 let apk,icon,pictures
 if(project){
  function picker(label,accept,required){
   const l=node('label',label),field=node('input')
   field.type='file';field.accept=accept;field.required=required;l.append(field);f.append(l);return field
  }
  f.append(node('h3','02   /   Release information'))
  input('Release notes','releaseNotes','What changed in this version?','textarea',true,400)
  f.elements.releaseNotes.minLength=5
  input('Minimum Android version','minAndroid','8.0','text',true,12)
  f.elements.minAndroid.pattern='[0-9]{1,2}([.][0-9]{1,2})?'
  input('Supported languages','languages','English, French, Somali','text',true,150)
  f.elements.languages.minLength=2
  f.append(node('h3','03   /   Safety and support'))
  for(const [key,title,values] of [['age','Intended audience',['Everyone','12+','16+','18+']],['ads','Contains advertising',['Yes','No']]]){
   const field=node('select'),l=node('label',title)
   field.name=key;field.required=true;field.add(new Option('Select…',''))
   for(const val of values)field.add(new Option(val,val,false,record?.[key]===val))
   l.append(field);f.append(l)
  }
  input('Public support email','supportEmail','support@example.com','email',true,140)
  input('Privacy policy','privacyUrl','https://example.com/privacy','url',true,300)
  f.elements.privacyUrl.pattern='https://.+'
  input('Data use and permissions','dataUse','Describe the data you collect, share and delete. Explain any sensitive permissions.','textarea',true,400)
  f.elements.dataUse.minLength=10
  f.append(node('h3','04   /   Store assets and APK'))
  icon=picker('Square icon · up to 2 MB','image/png,image/jpeg,image/webp',true)
  pictures=picker('3–8 screenshots · select together, up to 8 MB each','image/png,image/jpeg,image/webp',true)
  pictures.multiple=true
  const preview=node('div','','gallery')
  f.append(preview)
  pictures.onchange=async()=>{
   preview.replaceChildren();pictures.setCustomValidity('');submit.disabled=true
   try{for(const uri of await compressScreens(pictures.files)){const img=node('img','');img.src=uri;img.alt='App screenshot preview';preview.append(img)}}
   catch(e){pictures.setCustomValidity(e.message);preview.textContent=e.message}
   finally{submit.disabled=false}
  }
  apk=picker('Signed APK · up to 64 MiB','.apk',true)
  f.append(node('p','Use the package ID from your Android manifest. You can have up to three releases in review. Approved files and listing details will be public.'))
 }
 const consent=node('input');consent.type='checkbox';consent.required=true
 const agree=node('label',' I own or have permission to publish this content and agree to its public distribution upon approval, which may be automatic.','agree')
 agree.prepend(consent)
 const submit=node('button',project?'Submit release':'Register as developer','act')
 const status=node('p'),progress=node('progress')
 progress.max=100;progress.hidden=true;status.setAttribute('role','status')
 const rules=node('a','Read publishing requirements ↗');rules.href='https://tavort.store/guidelines/#publish';rules.target='_blank';rules.rel='noopener'
 f.append(rules,agree,submit,progress,status)
 let previous
 f.onsubmit=async event=>{
  event.preventDefault();submit.disabled=true;message.textContent=''
  const data={...Object.fromEntries(new FormData(f)),op:project?'submitListing':'applyPublisher',consent:consent.checked}
  const file=apk?.files[0],art=icon?.files[0]
  for(const field of f.elements)field.disabled=true
  try{
   if(project){
    if(!/\.apk$/i.test(file.name)||file.size<128||file.size>67108864)throw Error('Choose an APK up to 64 MiB.')
    if(!/^[-.a-zA-Z0-9_+ ]+$/.test(data.release))throw Error('Check the version format.')
    if(art){
     if(art.size>2000000||!['image/png','image/jpeg','image/webp'].includes(art.type))throw Error('Choose a PNG, JPEG or WebP icon under 2 MB.')
     const image=await createImageBitmap(art)
     if(image.width!==image.height){image.close();throw Error('Use a square app icon.')}
     const canvas=document.createElement('canvas')
     for(const size of [112,80,60]){
      canvas.width=canvas.height=size;canvas.getContext('2d').drawImage(image,0,0,size,size)
      data.logo=canvas.toDataURL('image/png');if(data.logo.length<=22000)break
     }
     image.close()
    }
    data.screenshots=await compressScreens(pictures.files)
    if(previous?.file!==file||previous.until<Date.now()){
     status.textContent='Preparing private upload…'
     const {upload}=await request({op:'startApk',size:file.size})
     progress.hidden=false;progress.value=0
     status.textContent='Uploading APK…'
     await window.uploadApk(upload.path,file,upload.clientToken,({percentage})=>{progress.value=percentage;status.textContent='Uploading APK · '+Math.round(percentage)+'%'})
     previous={file,id:upload.id,until:Date.now()+12*60000}
    }
    data.uploadId=previous.id;progress.hidden=true
    status.textContent='Checking the Android package…'
   }
   status.textContent='';await load(data)
  }catch(e){status.textContent=e.message.startsWith('Choose ')||e.message.startsWith('Use ')||e.message.startsWith('Check ')?e.message:'Upload unavailable. Check your connection and upload limits, then try again.'}
  finally{progress.hidden=true;for(const field of f.elements)field.disabled=false}
 }
 return f
}
async function request(data){
 const r=await fetch('/api/publisher',data?{method:'POST',headers:{'Content-Type':'application/json','X-Tavort':'publisher'},body:JSON.stringify(data)}:{cache:'no-store'})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
async function load(data){
 message.textContent=''
 try{
  const {display,account:profile,entries,open}=await request(data)
  container.replaceChildren(node('span','Tavort ID · '+display,'tag'))
  if(profile){
   container.append(node('h2',profile.name),node('strong',profile.status,'state'))
   if(profile.note)container.append(node('p',profile.note))
   if(profile.status==='Pending')container.append(node('p','Profile under review. You can already submit a release.'))
   if(['Pending','Approved'].includes(profile.status)){
    container.append(node('h3','Your releases'))
    if(!entries.length)container.append(node('p','Your approved, pending and declined releases will appear here.'))
    if(entries.length){
     const summary=node('div','','release-summary')
     for(const state of ['Approved','Pending','Declined','Suspended']){
      const total=entries.filter(e=>e.status===state).length
      if(total)summary.append(node('span',state+' · '+total,'tag'))
     }
     container.append(summary)
    }
    for(const e of entries){
     const item=node('section','','item')
     item.append(node('strong',e.name+' · '+e.status),node('p',e.packageName+(e.release?' · v'+e.release:'')))
     if(e.status==='Approved'&&profile.status==='Approved'&&/^[\w-]{43}$/.test(e._id)){
      item.append(button(e.publisherHidden?'Restore to store':'Hide from store',()=>{
       if(confirm((e.publisherHidden?'Restore ':'Hide ')+e.name+'?'))load({op:'visibility',packageName:e.packageName,hidden:!e.publisherHidden})
      }))
      const a=node('a','Open store listing ↗','tag')
      a.href='https://tavort.store/app/?id='+encodeURIComponent(e.packageName);if(!e.publisherHidden)item.append(a)
     }
     item.append(node('small',(e.downloads||0)+' downloads · '+e.category))
     if(e.status==='Approved'){
      const copy=button('Copy listing link',async()=>{
       const url='https://tavort.store/app/?id='+encodeURIComponent(e.packageName)
       try{await navigator.clipboard.writeText(url);copy.textContent='Copied ✓'}catch{prompt('Copy link',url)}
      })
      item.append(copy)
     }
     if(e.note)item.append(node('p',e.note))
     if(open!==false&&(e.status==='Declined'||e.status==='Pending'&&!e.release))item.append(button('Revise',()=>container.querySelector('form')?.replaceWith(editor(e,true))))
     container.append(item)
    }
    if(open!==false&&entries.filter(e=>e.status==="Pending"&&e.release).length<3)container.append(editor(null,true))
   }
  }
  if(open===false)container.append(node('p','New submissions are temporarily paused.'))
  else if(!profile||profile.status==='Declined')container.append(editor(profile,false))
  container.append(button('Sign out',()=>account('logout')))
  if(data)container.scrollIntoView({block:'start'})
 }catch(e){if(e.message==='401'){showSignup();return}message.textContent=data?'Could not submit. Check your details. For an APK, check that the package ID matches the file and is not already submitted.':'Could not load your application.';if(!data)container.replaceChildren(button('Try again',()=>load()))}
}
load()
