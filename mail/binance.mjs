import {createHmac} from 'node:crypto'
const coin='USDT',network='BSC'
const addressPattern=/^0x[0-9a-f]{40}$/i
async function read(path,query={}){
 const key=process.env.TAVORT_BINANCE_KEY,secret=process.env.TAVORT_BINANCE_SECRET
 if(!key||!secret)throw Error('Unavailable')
 const params=new URLSearchParams({...query,recvWindow:'5000',timestamp:String(Date.now())})
 params.set('signature',createHmac('sha256',secret).update(params.toString()).digest('hex'))
 const res=await fetch('https://api.binance.com/sapi/v1/'+path+'?'+params,{headers:{'X-MBX-APIKEY':key},redirect:'error',signal:AbortSignal.timeout(5500)})
 if(!res.ok)throw Error('Unavailable')
 return res.json()
}
export async function quote(price,api=read){
 if(process.env.TAVORT_CHECKOUT_ACTIVE!=='true'&&api===read)throw Error('Unavailable')
 const [address,assets]=await Promise.all([api('capital/deposit/address',{coin,network}),api('capital/config/getall')])
 const chain=assets.find(x=>x.coin===coin)?.networkList?.find(x=>x.network===network)
 if(!chain?.depositEnable||chain.busy||Number(chain.depositMin||0)>price||address.coin!==coin||address.tag||!addressPattern.test(address.address))throw Error('Unavailable')
 return address.address
}
function normalize(value){
 const s=String(value)
 if(!/^\d{1,6}(?:\.\d{1,18})?$/.test(s))return ''
 return s.includes('.')?s.replace(/0+$/,'').replace(/\.$/,''):s
}
export function match(i,records){
 const matches=records.filter(x=>x.status===1&&x.coin===coin&&x.network===network&&x.txId&&x.id&&
  !x.addressTag&&Number(x.transferType||0)===0&&addressPattern.test(x.address)&&x.address.toLowerCase()===i.address.toLowerCase()&&
  normalize(x.amount)&&normalize(x.amount)===normalize(i.amount)&&Number(x.insertTime)>=i.created&&Number(x.insertTime)<=i.expires)
 if(matches.length>1)throw Error('Review required')
 return matches[0]
}
export async function receipt(i,api=read){
 const records=await api('capital/deposit/hisrec',{coin,startTime:i.created,endTime:Math.min(Date.now(),i.expires),limit:1000})
 if(!Array.isArray(records)||records.length>=1000)throw Error('Review required')
 const deposit=match(i,records)
 if(!deposit)return {id:i.id,paid:false}
 return {id:i.id,paid:true,price:i.price,plan:i.plan,amount:i.amount,depositId:String(deposit.id)}
}
