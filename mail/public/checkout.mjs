const $=id=>document.getElementById(id)
const id=new URLSearchParams(location.search).get('id')
function stop(message){
 $('state').textContent=message
 $('pay').hidden=true
 $('amount').textContent=$('address').textContent=''
}
async function load(){
 if(!/^[a-f0-9]{64}$/.test(id||''))return stop('Start in Tavort Mail → Billing and choose Crypto to open a payment request.')
 try{
  const r=await fetch('/crypto-invoice/'+id,{cache:'no-store',redirect:'error'})
  if(!r.ok)throw Error()
  const i=await r.json()
  if(i.id!==id||!/^0x[0-9a-f]{40}$/i.test(i.address)||!/^\d+\.\d{6}$/.test(i.amount)||!Number.isSafeInteger(i.expires))throw Error()
  $('title').textContent=i.plan+' · 30 days'
  if(i.paid)return stop('Payment received. Your plan is active.')
  $('state').textContent='Workspace '+i.workspace+' · $'+i.price+' plus '+(Number(i.amount)-i.price).toFixed(6)+' USDT for deposit matching.'
  $('amount').textContent=i.amount
  $('address').textContent=i.address
  $('back').textContent='Return & verify payment →'
  $('info').textContent='Already sent? Return to Billing to verify your deposit. If it is still pending, wait for confirmation and check payment again. Do not resend.'
  const tick=()=>{
   const s=Math.floor((i.expires-Date.now())/1000)
   if(s<=0){clearInterval(timer);stop('Invoice expired. Do not send funds.');return}
   $('time').textContent='Time remaining · '+Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s'
   $('pay').hidden=false
  }
  const timer=setInterval(tick,1000)
  tick()
 }catch{stop('This invoice is unavailable. Return to Billing to see your current invoice.')}
}
for(const button of document.querySelectorAll('button'))button.onclick=async()=>{
 const name=button.dataset.copy
 try{await navigator.clipboard.writeText($(name).textContent);button.textContent='Copied';setTimeout(()=>button.textContent='Copy '+name,1500)}
 catch{button.textContent='Select and copy manually'}
}
load()
