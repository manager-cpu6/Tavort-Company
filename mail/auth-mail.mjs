const messages={
 register:['Verify your email','Create your workspace','Enter this code in Tavort Mail to finish setting up your account.'],
 login:['Your sign-in code','Sign in to Tavort Mail','Enter this code in the browser where you requested it.'],
 recover:['Recover access','Restore your access','Enter this code to sign in and end your previous dashboard sessions. Your API keys will stay unchanged.']
}
export function authMail(to,code,mode){
 const [subject,title,description]=messages[mode]
 const notice='Never share this code. If you did not request it, you can ignore this email.'
 const text=[title,description,'Your code is '+code+'. It expires in 5 minutes.',notice,'Tavort Mail · mail.tavort.com'].join('\n\n')
 const html=`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta charset="utf-8"></head>
<body style="margin:0;background:#f3f5ff;color:#191936;font-family:Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${title} · Your code expires in 5 minutes.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:506px;background:#fff;border:1px solid #e1e4f5;border-radius:24px">
<tr><td style="padding:28px 26px 20px;border-bottom:1px solid #eceefa">
<table role="presentation"><tr><td><img width="40" height="40" src="https://tavort.com/assets/icon.png" alt="T" style="display:block;border-radius:10px"></td><td style="font-size:22px;padding-left:8px"><b>Tavort</b> <span style="color:#5439ed">Mail</span></td></tr></table>
</td></tr><tr><td style="padding:28px 26px">
<h1 style="font-size:25px;line-height:1.25;margin:0 0 12px">${title}</h1>
<p style="font-size:16px;line-height:1.55;color:#525976;margin:0">${description}</p>
<div style="background:#f1f0ff;border:1px solid #ded9fe;border-radius:16px;padding:22px 4px;text-align:center;margin:24px 0">
<div style="color:#5340c1;font-size:11px;font-weight:bold;letter-spacing:1.6px">VERIFICATION CODE</div>
<div style="font:700 32px/1.8 monospace;letter-spacing:3px;color:#3223a7">${code}</div>
<div style="color:#585d80;font-size:13px">Expires in 5 minutes</div></div>
<p style="font-size:14px;line-height:1.6;color:#565e79;margin:0">${notice}</p></td></tr>
<tr><td style="padding:19px 26px;border-top:1px solid #eef0fa;font-size:13px;color:#666d8e">Tavort · <a href="https://mail.tavort.com/" style="color:#533bea;text-decoration:none">mail.tavort.com</a></td></tr></table>
</td></tr></table></body></html>`
 return {from:'Tavort Mail <login@tavort.com>',to,subject:subject+' · Tavort Mail',html,text}
}
