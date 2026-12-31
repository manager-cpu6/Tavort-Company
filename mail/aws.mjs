import {DynamoDBClient,GetItemCommand,QueryCommand,TransactWriteItemsCommand} from '@aws-sdk/client-dynamodb'
import {SESv2Client,PutEmailIdentityMailFromAttributesCommand,GetEmailIdentityCommand,CreateEmailIdentityCommand,SendEmailCommand} from '@aws-sdk/client-sesv2'
import {generateKeyPairSync} from 'node:crypto'
import {resolveCname,resolveMx,resolveTxt} from 'node:dns/promises'
import {makeService} from './service.mjs'
const ddb=new DynamoDBClient({}),ses=new SESv2Client({maxAttempts:1})
const TableName='TavortMail'
const key=(pk,sk)=>({pk:{S:pk},sk:{S:sk}})
function read(i){
 if(i && (!i.ttl || +i.ttl.N>Date.now()/1000))return {pk:i.pk.S,sk:i.sk.S,version:i.rev.S,data:JSON.parse(i.payload.S)}
}
async function get(pk,sk){
 return read((await ddb.send(new GetItemCommand({TableName,Key:key(pk,sk),ConsistentRead:true}))).Item)
}
async function list(pk,limit=100,before){
 const q={TableName,KeyConditionExpression:'pk = :p',ExpressionAttributeValues:{':p':{S:pk}},ConsistentRead:true,ScanIndexForward:false,Limit:limit}
 if(before)q.ExclusiveStartKey=key(pk,before)
 return (await ddb.send(new QueryCommand(q))).Items.map(read).filter(Boolean)
}
function op({pk,sk,version,data,until,check,remove}){
 const Key=key(pk,sk)
 const test=version?{ConditionExpression:'rev = :r',ExpressionAttributeValues:{':r':{S:version}}}:
 {ConditionExpression:'attribute_not_exists(pk) OR #ttl <= :t',ExpressionAttributeNames:{'#ttl':'ttl'},ExpressionAttributeValues:{':t':{N:String(Math.floor(Date.now()/1000))}}}
 if(check)return {ConditionCheck:{TableName,Key,...test}}
 if(remove)return {Delete:{TableName,Key,...test}}
 const Item={...Key,rev:{S:crypto.randomUUID()},payload:{S:JSON.stringify(data)}}
 if(until)Item.ttl={N:String(Math.ceil(until/1000))}
 return {Put:{TableName,Item,...test}}
}
async function commit(...entries){
 try{await ddb.send(new TransactWriteItemsCommand({TransactItems:entries.map(op)}))}
 catch(e){if(e.name==='TransactionCanceledException')throw Object.assign(Error('Concurrent update. Retry shortly.'),{status:409});throw e}
}
async function domain(name,selector,provision){
 if(provision){
  const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
  const signing=privateKey.export({type:'pkcs8',format:'der'}).toString('base64')
  await ses.send(new CreateEmailIdentityCommand({EmailIdentity:name,DkimSigningAttributes:{DomainSigningSelector:selector,DomainSigningPrivateKey:signing}}))
  return 'v=DKIM1; k=rsa; p='+publicKey.export({type:'spki',format:'der'}).toString('base64')
 }
 const i=await ses.send(new GetEmailIdentityCommand({EmailIdentity:name}))
 return i.VerifiedForSendingStatus && i.DkimAttributes?.SigningEnabled && i.DkimAttributes.Status==='SUCCESS'
}
async function txt(name,value){
 const normalize=v=>value.startsWith('v=DKIM1;')?v.replace(/\s+/g,'').replace(/;$/,''):v
 try{return (await resolveTxt(name)).some(parts=>normalize(parts.join(''))===normalize(value))}
 catch(e){if(['ENOTFOUND','ENODATA'].includes(e.code))return false;throw e}
}
async function send({from,to,subject,text,html,uid,id}){
 const data=Data=>({Data,Charset:'UTF-8'})
 const Body={};if(text)Body.Text=data(text);if(html)Body.Html=data(html)
 await ses.send(new SendEmailCommand({ConfigurationSetName:'tavort-mail',FromEmailAddress:from,Destination:{ToAddresses:[to]},Content:{Simple:{Subject:data(subject),Body}},EmailTags:uid?[{Name:'workspace',Value:uid},{Name:'mailid',Value:id}]:[]}))
}
export const service=makeService({get,list,commit,domain,txt,send,mailFrom,admin:process.env.ADMIN_EMAIL})
import {checkReturnPath} from './return-path.mjs'
async function mailFrom(name){
 return checkReturnPath(name,{
  resolveCname,resolveMx,resolveTxt,
  read:async EmailIdentity=>(await ses.send(new GetEmailIdentityCommand({EmailIdentity}))).MailFromAttributes,
  enable:(EmailIdentity,MailFromDomain)=>ses.send(new PutEmailIdentityMailFromAttributesCommand({EmailIdentity,MailFromDomain,BehaviorOnMxFailure:'REJECT_MESSAGE'}))
 })
}
