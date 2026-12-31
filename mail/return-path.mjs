export async function checkReturnPath(name,{resolveCname,resolveMx,resolveTxt,read,enable}){
 if(/(^|\.)(tavort\.com|tavort\.store|numelixa\.com)$/i.test(name))return {state:'reserved'}
 const host='tavort.'+name
 const lookup=(fn,at=host)=>fn(at).catch(e=>{if(['ENOTFOUND','ENODATA'].includes(e.code))return [];throw e})
 // Delegate the return-path owner, never the exchanger itself. Keep working direct setups.
 const aliases=await lookup(resolveCname)
 const target='send.tavort.com'
 if(aliases.length&&(aliases.length!==1||aliases[0].toLowerCase().replace(/\.$/,'')!==target))return {state:'wrong-alias'}
 const at=aliases.length?target:host
 const [exchanges,txt]=await Promise.all([lookup(resolveMx,at),lookup(resolveTxt,at)])
 const records=txt.map(x=>x.join('').trim().toLowerCase().replace(/\s+/g,' ')).filter(x=>/^v=spf1\b/.test(x))
 const mx=exchanges.length===1&&exchanges[0].priority===10&&exchanges[0].exchange.toLowerCase().replace(/\.$/,'')==='feedback-smtp.eu-north-1.amazonses.com'
 const spf=records.length===1&&records[0]==='v=spf1 include:amazonses.com ~all'
 const status=state=>({mx,spf,state,mode:aliases.length?'alias':mx&&spf?'direct':'unset'})
 if(!mx||!spf)return status('pending')
 try{
  const attrs=await read(name)
  if(attrs?.MailFromDomain&&attrs.MailFromDomain!==host)return status('conflict')
  if(attrs?.BehaviorOnMxFailure==='REJECT_MESSAGE'&&attrs?.MailFromDomainStatus==='SUCCESS'&&attrs.MailFromDomain===host)return status('active')
  if(attrs?.BehaviorOnMxFailure!=='REJECT_MESSAGE'||!attrs?.MailFromDomain||['FAILED','TEMPORARY_FAILURE'].includes(attrs.MailFromDomainStatus))await enable(name,host)
  return status('activating')
 }catch{return status('retry')}
}
