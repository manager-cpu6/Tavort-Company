const container=document.getElementById('workspace')
const message=document.getElementById('message')
const node=(type,text='',cls='')=>{const el=document.createElement(type);el.textContent=text;el.className=cls;return el}
const button=(title,fn)=>{const b=node('button',title,'act');b.type='button';b.onclick=fn;if(title.startsWith('Continue with ')){const img=node('img');img.src=title.endsWith('Google')?'/assets/google-signin.svg':'/assets/tavort.svg';img.alt='';img.width=21;b.prepend(img);b.classList.add('provider')}return b}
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
 container.replaceChildren(node('span','01   /   Account','tag'),node('h2','Start with your Tavort ID'),node('p','Sign in to apply for a developer account. You can return here to check your application and read the review team’s response.'),button('Continue with Google',()=>account('google')),button('Continue with Tavort',()=>account('start')),button('Sign in with email',()=>account('email')),button('Create a Tavort account',()=>account('register')))
}
function editor(record,project){
 const f=node('form')
 f.append(node('h2',project?'Submit an Android app':'Apply for a developer account'))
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
 let apk,icon
 if(project){
  function picker(label,accept,required){
   const l=node('label',label),field=node('input')
   field.type='file';field.accept=accept;field.required=required;l.append(field);f.append(l);return field
  }
  icon=picker('Square icon · optional, up to 2 MB','image/png,image/jpeg,image/webp',false)
  apk=picker('Signed APK · up to 64 MiB','.apk',true)
  f.append(node('p','Use the package ID from your Android manifest. You can have up to three releases in review. Approved files and listing details will be public.'))
 }
 const consent=node('input');consent.type='checkbox';consent.required=true
 const agree=node('label',' I own or have permission to publish this content and agree to its public distribution after review.','agree')
 agree.prepend(consent)
 const submit=node('button',project?'Upload for review':'Register as developer','act')
 const status=node('p'),progress=node('progress')
 progress.max=100;progress.hidden=true;status.setAttribute('role','status')
 f.append(agree,submit,progress,status)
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
    for(const e of entries){
     const item=node('section','','item')
     item.append(node('strong',e.name+' · '+e.status),node('p',e.packageName+(e.release?' · v'+e.release:'')))
     if(e.status==='Approved'&&profile.status==='Approved'&&/^[\w-]{43}$/.test(e._id)){
      const a=node('a','Open store listing ↗','tag')
      a.href='https://tavort.store/app/?id='+e._id;item.append(a)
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
