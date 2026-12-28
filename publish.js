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
 f.append(node('h2',project?'Propose an Android app':'Apply for a developer account'))
 const input=(caption,name,placeholder,type,required,max)=>{
  const label=node('label',caption)
  const field=node(type==='textarea'?'textarea':'input')
  if(type!=='textarea')field.type=type
  field.name=name;field.required=required;field.maxLength=max;field.placeholder=placeholder;field.value=record?.[name]||''
  if(name==='description')field.minLength=15
  if(name==='name')field.minLength=2
  if(name==='packageName')field.pattern='[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*){1,9}'
  label.append(field);f.append(label)
 }
 input(project?'App name':'Publisher name','name',project?'Android app name':'Your studio or public name','text',true,60)
 if(project)input('Android package ID','packageName','com.example.app','text',true,140)
 else input('Publisher website · optional','website','https://example.com','url',false,200)
 input(project?'What does your app do?':'Tell us what you plan to build','description','15–450 characters','textarea',true,450)
 const consent=node('input');consent.type='checkbox';consent.required=true
 const agree=node('label',' I am authorized to represent this publisher and submit this information for review.','agree')
 agree.prepend(consent)
 const submit=node('button',project?'Submit proposal':'Send application','act')
 f.append(agree,submit)
 f.onsubmit=async event=>{
  event.preventDefault();submit.disabled=true
  await load({...Object.fromEntries(new FormData(f)),op:project?'submitListing':'applyPublisher',consent:consent.checked})
  submit.disabled=false
 }
 return f
}
async function load(data){
 message.textContent=''
 try{
  const r=await fetch('/api/publisher',data?{method:'POST',headers:{'Content-Type':'application/json','X-Tavort':'publisher'},body:JSON.stringify(data)}:{cache:'no-store'})
  if(r.status===401){showSignup();return}
  if(!r.ok)throw Error()
  const {display,account:profile,entries}=await r.json()
  container.replaceChildren(node('span','Tavort ID · '+display,'tag'))
  if(profile){
   container.append(node('h2',profile.name),node('strong',profile.status,'state'))
   if(profile.note)container.append(node('p',profile.note))
   if(profile.status==='Pending')container.append(node('p','Application received. Return here to check the decision.'))
   if(profile.status==='Approved'){
    container.append(node('h3','Your proposals'))
    for(const e of entries){
     const item=node('section','','item')
     item.append(node('strong',e.name+' · '+e.status),node('p',e.packageName))
     if(e.note)item.append(node('p',e.note))
     if(e.status==='Declined')item.append(button('Revise',()=>container.querySelector('form')?.replaceWith(editor(e,true))))
     container.append(item)
    }
    container.append(editor(null,true))
   }
  }
  if(!profile||profile.status==='Declined')container.append(editor(profile,false))
  container.append(button('Sign out',()=>account('logout')))
 }catch{message.textContent=data?'Could not save. Check your details and submission status, then try again.':'Could not load your application.';if(!data)container.replaceChildren(button('Try again',()=>load()))}
}
load()
