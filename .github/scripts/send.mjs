import webpush from 'web-push';
import { createHash } from 'node:crypto';
const SB='https://vhfsbqdpqfrjgzhdtduh.supabase.co',PK='sb_publishable_G-kB3XtCR2hbl1zGauSQew_K1NbygLC';
const PUB='BKa7vz9XLZ7eX6DC1CZcabgED5Ut54HM4APqTTSvCQ_laObrLz0WEjsNXxurBT-cdVpmyitAISQ7KxIcHI-MG2c';
const priv=process.env.VAPID_PRIVATE;
if(!priv){console.error('missing VAPID_PRIVATE');process.exit(1)}
webpush.setVapidDetails('https://albasma-eg.github.io/albasma/',PUB,priv);
const g=createHash('sha256').update('g:'+priv).digest('hex');
const hour=+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'numeric',hourCycle:'h23'}).format(new Date());
let slot=process.env.SLOT||'';
if(!slot){slot={10:'ci',15:'ci',19:'co',0:'co'}[hour]||''}
console.log('cairo hour',hour,'slot',slot||'none');
if(!slot)process.exit(0);
const only=process.env.ONLY||'';
const rpc=async p=>{const r=await fetch(SB+'/rest/v1/rpc/api',{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify({p:{g,...p}})});return r.json()};
const subs=await rpc({a:'pushdue',slot,only});
if(!Array.isArray(subs)){console.error('rpc error',JSON.stringify(subs));process.exit(1)}
const msg=slot==='ci'?{title:'تذكير الحضور',body:'لسه ماسجلتش حضورك النهاردة. سجل الحضور من تطبيق البصمة.',tag:'ci'}:{title:'تذكير الانصراف',body:'لسه مسجل حضور. متنساش تسجل الانصراف قبل ما تمشي.',tag:'co'};
let ok=0,fail=0;const gone=[];
for(const s of subs){try{await webpush.sendNotification({endpoint:s.ep,keys:{p256dh:s.k1,auth:s.k2}},JSON.stringify(msg),{TTL:3600,urgency:'high'});ok++}catch(e){fail++;if(e.statusCode===404||e.statusCode===410)gone.push(s.ep);console.log('fail',e.statusCode||e.message)}}
if(gone.length)await rpc({a:'pushgone',eps:gone});
console.log(`targets ${subs.length} sent ${ok} failed ${fail} removed ${gone.length}`);
