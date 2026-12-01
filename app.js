'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const SB='https://vhfsbqdpqfrjgzhdtduh.supabase.co',PK='sb_publishable_G-kB3XtCR2hbl1zGauSQew_K1NbygLC';
let db={branches:[],managers:[],employees:[],logs:[],deductions:[],rule:{}},MG=[];
const DEV=(()=>{let d=localStorage.getItem('attend.dev');if(!d){d=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('attend.dev',d)}return d})();
const save=()=>{};
async function api(a,x={}){let r;try{r=await fetch(SB+'/rest/v1/rpc/api',{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify({p:{a,t:S.token,dev:DEV,...x}})})}catch(e){throw new Error('مفيش اتصال بالإنترنت')}
  const j=await r.json().catch(()=>({err:'خطأ في الاتصال'}));
  if(j&&j.err){if(j.err==='auth'){S={role:null};sessionStorage.removeItem('attend.s');db={branches:[],managers:[],employees:[],logs:[],deductions:[],rule:{}};throw new Error('انتهت الجلسة. سجل دخول تاني.')}throw new Error(j.err)}
  return j}
async function pull(){const j=await api('snap');db={branches:j.branches,managers:j.managers,employees:j.employees,logs:j.logs,deductions:j.deductions,rule:{}}}
async function loadMg(){try{MG=await api('mlist')}catch(e){}}
let S=JSON.parse(sessionStorage.getItem('attend.s')||'{"role":null}');{const M0=window.MODE,need={staff:'employee',manager:'manager',owner:'admin'}[M0];if(need&&S.role&&S.role!==need&&!(need==='manager'&&S.fromMgr))S={role:null}}
const setS=o=>{S=o;sessionStorage.setItem('attend.s',JSON.stringify(S));if(!o.role){db={branches:[],managers:[],employees:[],logs:[],deductions:[],rule:{}}}render()};
async function enter(o){S=o;sessionStorage.setItem('attend.s',JSON.stringify(S));try{await pull()}catch(e){return say(e.message,'bad')}render()}
async function run(a,x,ok){try{await api(a,x);await pull();ui.msg=null;say(ok,'ok')}catch(e){say(e.message,'bad')}}
let ui={tab:'emp',show:{},msg:null,month:new Date().toISOString().slice(0,7)};ui.to=dkey2(new Date());ui.from=ui.to.slice(0,8)+'01';function dkey2(d){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
const inR=ts=>{const k=dkey2(new Date(ts));return k>=ui.from&&k<=ui.to};
const say=(t,k='info')=>{ui.msg={t,k};render()};
const pad=n=>String(n).padStart(2,'0');
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const money=n=>AR(Math.round(n*100)/100)+' ج';
function dist(a,b,c,d){const R=6371000,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);const h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function pos(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no(new Error('الموبايل مش بيدعم تحديد الموقع'));navigator.geolocation.getCurrentPosition(p=>ok(p.coords),e=>no(new Error(e.code==1?'لازم تسمح بالوصول للموقع':'مقدرتش أحدد موقعك، جرب تاني')),{enableHighAccuracy:true,timeout:15000,maximumAge:0})})}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const VPUB='BKa7vz9XLZ7eX6DC1CZcabgED5Ut54HM4APqTTSvCQ_laObrLz0WEjsNXxurBT-cdVpmyitAISQ7KxIcHI-MG2c';
const unb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return unb64(s)};
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
async function pushState(){try{if(!pushOK())return 'no';if(Notification.permission==='denied')return 'denied';const r=await navigator.serviceWorker.getRegistration();const sub=r&&await r.pushManager.getSubscription();return sub&&Notification.permission==='granted'?'on':'off'}catch(e){return 'no'}}
const canBio=()=>window.PublicKeyCredential&&window.isSecureContext;
async function bioRegister(emp){
  const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'البصمة'},user:{id:new TextEncoder().encode(emp.id),name:emp.code,displayName:emp.name},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
  await api('enroll',{cred:b64(cred.rawId)});await pull();
}
async function bioVerify(emp){
  await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(emp.cred),transports:['internal']}],userVerification:'required',timeout:60000}});
}
function lastLog(empId){const l=db.logs.filter(x=>x.empId===empId);return l[l.length-1]}
function todayState(empId){const l=lastLog(empId);return l&&dkey(l.ts)===dkey(Date.now())&&l.type==='in'?'in':(l&&l.type==='in'?'in':'out')}
async function punch(emp){
  const br=db.branches.find(b=>b.id===emp.branchId);
  if(!br)return say('الموظف مش متسجل على فرع. كلم المدير.','bad');
  if(br.lat==null)return say('الفرع ده لسه مالوش موقع. المدير لازم يحدد موقع الفرع الأول.','bad');
  say('بحدد موقعك...');
  let c;try{c=await pos()}catch(e){return say(e.message,'bad')}
  const d=dist(c.latitude,c.longitude,br.lat,br.lon);
  if(d>br.radius)return say(`إنت بعيد عن ${br.name} بحوالي ${AR(Math.round(d))} متر. لازم تكون جوه نطاق ${AR(br.radius)} متر.`,'bad');
  let demo=false;
  if(emp.cred&&canBio()){
    try{await bioVerify(emp)}catch(e){return say('البصمة مانجحتش. جرب تاني.','bad')}
  }else if(!canBio()){demo=true}else{return say('فعّل البصمة الأول.','bad')}
  const type=todayState(emp.id)==='in'?'out':'in';
  let late=0;
  if(type==='in'){
    const first=!db.logs.some(l=>l.empId===emp.id&&l.type==='in'&&dkey(l.ts)===dkey(Date.now()));
  }
  try{const j=await api('punch',{lat:c.latitude,lon:c.longitude,demo});await pull();say((j.type==='in'?'تم تسجيل الحضور ':'تم تسجيل الانصراف ')+AR(hm(j.ts))+(demo?' (تجربة بدون بصمة)':''),'ok')}catch(e){say(e.message,'bad')}
}
function ruleFor(e){const b=db.branches.find(x=>x.id===e.branchId)||{};return{perHour:b.perHour!=null?b.perHour:db.rule.perHour,partial:b.partial||db.rule.partial}}
function dedDays(e,lateMin){const r=ruleFor(e);let h=lateMin/60;h=r.partial==='full'?Math.ceil(h):r.partial==='whole'?Math.floor(h):h;return h*r.perHour}
const DAYS=[[0.25,'ربع يوم'],[0.5,'نص يوم'],[1,'يوم'],[3,'٣ أيام'],[4,'٤ أيام'],[6,'٦ أيام']];
const REASONS=['التأخير عن ميعاد الشغل','عدم الالتزام بمواعيد العمل','عدم الالتزام بجدول النظافة','عدم سماع التعليمات','كسر حاجة','إتلاف حاجة'];
const dayTxt=d=>d===0.25?'ربع يوم':d===0.5?'نص يوم':d===1?'يوم':d===2?'يومين':(d>=3&&d<=10&&Number.isInteger(d))?AR(d)+' أيام':AR(Math.round(d*100)/100)+' يوم';
const SHIFT=9,otOf=h=>Math.max(0,h-SHIFT),f1=x=>Math.round(x*100)/100;
function dayStats(empId){const m={};let o=null;db.logs.filter(l=>l.empId===empId).sort((a,b)=>a.ts-b.ts).forEach(l=>{if(l.type==='in')o=l.ts;else if(o){const k=dkey(o);m[k]=(m[k]||0)+(l.ts-o)/36e5;o=null}});return m}
function report(month,branchId){
  const emps=db.employees.filter(e=>!branchId||e.branchId===branchId);
  return emps.map(e=>{
    const ls=db.logs.filter(l=>l.empId===e.id&&inR(l.ts));
    let ms=0,openIn=null,late=0,autoD=0,days=new Set();
    ls.forEach(l=>{if(l.type==='in'){openIn=l.ts;days.add(dkey(l.ts));}else if(openIn){ms+=l.ts-openIn;openIn=null}});
    const man=db.deductions.filter(d=>d.empId===e.id&&inR(d.ts)).reduce((a,d)=>a+(d.days||0),0);
    const dsx=dayStats(e.id);let ot=0;Object.keys(dsx).forEach(k=>{if(k>=ui.from&&k<=ui.to)ot+=otOf(dsx[k])});return{e,days:days.size,hrs:ms/36e5,ot,late,auto:autoD,man,tot:autoD+man};
  });
}
const branchOpts=(sel,limit)=>db.branches.filter(b=>!limit||b.id===limit).map(b=>`<option value="${b.id}" ${b.id===sel?'selected':''}>${esc(b.name)}</option>`).join('');
const MODE=window.MODE||'all';
function viewLogin(){
  const E=`<div class="card"><h2>دخول الموظف</h2><label>كود الموظف</label><input id="ecode" inputmode="numeric" placeholder="مثال: 101"><br><br><button data-act="elogin" style="width:100%">دخول</button></div>`;
  const M=`<div class="card"><h2>دخول المدير</h2><label>الفرع / المدير</label><select id="mname"><option value="">اختر</option>${MG.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><label>الرقم السري</label><input id="mpin" type="password" inputmode="numeric"><br><br><button class="sec" data-act="mlogin" style="width:100%">دخول كمدير</button></div>`;
  const O=`<div class="card"><h2>دخول صاحب المكان</h2><label>الرقم السري</label><input id="apin" type="password" inputmode="numeric"><br><br><button class="sec" data-act="alogin" style="width:100%">دخول كأدمن</button></div>`;
  return MODE==='staff'?E:MODE==='manager'?M:MODE==='owner'?O:E+M+O;
}
function empOt(e){const ds=dayStats(e.id),ks=Object.keys(ds).sort().reverse();let tot=0;ks.forEach(k=>{if(k.slice(0,7)===dkey(Date.now()).slice(0,7))tot+=otOf(ds[k])});
  return `<div class="card" style="margin-top:12px"><h2>الساعات الإضافية هذا الشهر: ${AR(f1(tot))} ساعة</h2><div class="muted">اليوم ${AR(SHIFT)} ساعات، وأي ساعات زيادة إضافي</div><div class="list">${ks.slice(0,7).map(k=>`<div><span>${AR(k)}</span><span>${AR(f1(ds[k]))} ساعة · <b>إضافي ${AR(f1(otOf(ds[k])))}</b></span></div>`).join('')||'<div class="muted">مفيش بيانات</div>'}</div></div>`}
function empDed(e){
  const m=new Date().toISOString().slice(0,7);
  const items=[];
  db.deductions.filter(d=>d.empId===e.id&&inR(d.ts)).forEach(d=>items.push({ts:d.ts,days:d.days,reason:d.reason,by:d.by}));
  items.sort((a,b)=>b.ts-a.ts);
  const tot=items.reduce((a,x)=>a+x.days,0);
  return `<div class="card" style="margin-top:12px"><h2>خصوماتي هذا الشهر: ${dayTxt(tot)}</h2><div class="list">${items.map(x=>`<div><span><b>${dayTxt(x.days)}</b> · ${esc(x.reason)}<div class="muted">${x.by==='تلقائي'?'تلقائي':'بواسطة '+esc(x.by)} · ${AR(dkey(x.ts))}</div></span></div>`).join('')||'<div class="muted">مفيش خصومات</div>'}</div></div>`;
}
function pushCard(){
  const st=ui.push;if(!st||st==='chk')return '';
  const how='<div class="muted" style="margin-top:8px">على الآيفون: افتح الموقع في Safari، اضغط زر المشاركة، ثم "إضافة إلى الشاشة الرئيسية"، وافتح البصمة من الأيقونة، وبعدها اضغط تفعيل التنبيهات. على الأندرويد: اضغط تفعيل التنبيهات ووافق على الإذن.</div>';
  if(st==='on')return `<div class="card" style="margin-top:12px"><h2>🔔 التنبيهات شغالة</h2><div class="muted">هيجيلك تنبيه ١٠ ص و٣ م لو لسه ماسجلتش حضور، و٧ م و١٢ بالليل لو لسه ماسجلتش انصراف.</div><br><button class="sec" data-act="disablePush" style="width:100%">إيقاف التنبيهات</button></div>`;
  if(st==='denied')return `<div class="card" style="margin-top:12px"><h2>🔕 التنبيهات متقفلة</h2><div class="muted">اسمح بالتنبيهات للبصمة من إعدادات الموبايل أو المتصفح، وبعدها افتح الصفحة تاني.</div></div>`;
  if(st==='no')return `<div class="card" style="margin-top:12px"><h2>🔔 تنبيهات الحضور والانصراف</h2><div class="muted">التنبيهات مش متاحة في الصفحة دي.</div>${how}</div>`;
  return `<div class="card" style="margin-top:12px"><h2>🔔 تنبيهات الحضور والانصراف</h2><div class="muted">هنفكرك بالحضور والانصراف على الموبايل.</div><br><button data-act="enablePush" style="width:100%">تفعيل التنبيهات</button>${how}</div>`;
}
function viewEmp(){
  const e=db.employees.find(x=>x.id===S.id);if(!e)return '<div class="msg bad">الموظف مش موجود</div>';
  const br=db.branches.find(b=>b.id===e.branchId);const st=todayState(e.id);
  const mine=db.logs.filter(l=>l.empId===e.id).slice(-6).reverse();
  return (S.fromMgr?`<button class="sec" data-act="backMgr" style="width:100%;margin-bottom:10px">⬅ رجوع للوحة المدير</button>`:'')+`<div class="card status"><div class="muted">أهلا</div><b>${esc(e.name)}</b><div class="muted">${br?esc(br.name):'بدون فرع'}</div><div style="margin-top:8px">${st==='in'?'🟢 إنت حاضر دلوقتي':'⚪ لسه ماسجلتش حضور'}</div></div>
  ${e.cred||!canBio()?'':`<div class="card"><div class="msg info">فعّل البصمة مرة واحدة على موبايلك.</div><button data-act="enroll" style="width:100%">تفعيل البصمة</button></div>`}
  ${canBio()?'':`<div class="msg info">وضع التجربة: البصمة بتشتغل بس لما الموقع يتفتح على موبايل بـ https.</div>`}
  <button class="big ${st==='in'?'red':''}" data-act="punch">${st==='in'?'تسجيل انصراف':'تسجيل حضور'}</button>
  ${pushCard()}
  ${empOt(e)}
  ${empDed(e)}
  <div class="card" style="margin-top:12px"><h2>آخر التسجيلات</h2><div class="list">${mine.map(l=>`<div><span>${l.type==='in'?'حضور':'انصراف'} · ${AR(dkey(l.ts))} ${AR(hm(l.ts))}</span></div>`).join('')||'<div class="muted">مفيش تسجيلات</div>'}</div></div>`;
}
function viewAdmin(){
  const lim=S.role==='manager'?(S.branchId||'none'):null;
  const tabs=lim?[['emp','الموظفين'],['ded','الخصم'],['log','السجل'],['me','بصمتي']]:[['br','الفروع'],['emp','الموظفين'],['mg','المديرين'],['ded','الخصم'],['rep','التقارير'],['log','السجل'],['set','الإعدادات']];
  if(!tabs.some(t=>t[0]===ui.tab))ui.tab=tabs[0][0];
  let h=`<div class="tabs">${tabs.map(t=>`<button class="${ui.tab===t[0]?'on':''}" data-act="${t[0]==='me'?'goMe':'tab'}" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  if(ui.tab==='br'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">الفروع (${AR(db.branches.length)})</h2><button class="sm" data-act="plus" data-v="br" style="flex:none">+ فرع</button></div>${ui.show.br?`<label>اسم الفرع</label><input id="bn"><div class="row"><div><label>خط العرض</label><input id="bla" inputmode="decimal"></div><div><label>خط الطول</label><input id="blo" inputmode="decimal"></div></div><label>نطاق الحضور (متر)</label><input id="br" inputmode="numeric" value="100"><br><br><div class="row"><button class="sec" data-act="gps">استخدم موقعي الحالي</button><button data-act="addbr">حفظ الفرع</button></div>`:''}</div>
    <div class="card"><div class="list">${db.branches.map(b=>`<div><span>${esc(b.name)}<div class="muted">${AR(b.radius)} متر · ${b.lat==null?'⚠️ الموقع لسه مش متحدد':'📍 الموقع متحدد'}</div></span><span style="display:flex;gap:6px"><button class="sm" data-act="setloc" data-v="${b.id}">حدد موقعي هنا</button><button class="sm red" data-act="delbr" data-v="${b.id}">حذف</button></span></div>`).join('')||'<div class="muted">مفيش فروع لسه</div>'}</div></div>`;
  }
  if(ui.tab==='set'){
    const r=db.rule;
    h+=`<div class="card"><h2>الرقم السري للأدمن</h2><input id="spin" inputmode="numeric" placeholder="رقم جديد"><br><br><button class="sec" data-act="savepin" style="width:100%">تغيير</button></div>`;
  }
  if(ui.tab==='mg'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">المديرين (${AR(db.managers.length)})</h2><button class="sm" data-act="plus" data-v="mg" style="flex:none">+ مدير</button></div>${ui.show.mg?`<label>الاسم</label><input id="mn"><label>الفرع</label><select id="mb">${branchOpts()}</select><label>رقم سري</label><input id="mp" inputmode="numeric"><br><br><button data-act="addmg" style="width:100%">حفظ المدير</button>`:''}</div>
    <div class="card"><div class="list">${db.managers.map(m=>`<div style="flex-direction:column;align-items:stretch"><b>${esc(m.name)}</b><div class="row"><select id="mbr-${m.id}"><option value="">بدون فرع</option>${branchOpts(m.branchId)}</select><input id="mpn-${m.id}" inputmode="numeric" placeholder="${m.hasPin?'رقم سري محفوظ':'رقم سري جديد'}"></div><div class="row"><input id="mec-${m.id}" inputmode="numeric" placeholder="كود بصمته كموظف" value="${esc(m.empCode||'')}"></div><div class="row"><button class="sm" data-act="savemg" data-v="${m.id}">حفظ</button><button class="sm red" data-act="delmg" data-v="${m.id}">حذف</button></div></div>`).join('')||'<div class="muted">مفيش مديرين</div>'}</div></div>`;
  }
  if(ui.tab==='emp'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">الموظفين</h2><button class="sm" data-act="plus" data-v="emp" style="flex:none">+ موظف</button></div>${ui.show.emp?`<label>الاسم بالكامل</label><input id="en"><div class="row"><div><label>الكود (١ إلى ١٠٠٠)</label><input id="ec" inputmode="numeric"></div><div><label>الفرع</label><select id="eb">${branchOpts(null,lim)}</select></div></div>
    <label>أجر الساعة (ج)</label><input id="er" inputmode="decimal" value="23"><br><button data-act="addemp" style="width:100%">حفظ الموظف</button>`:''}</div>
    <div class="card"><div class="list">${db.employees.filter(e=>!lim||e.branchId===lim).map(e=>`<div><span>${esc(e.name)} <span class="muted">كود ${esc(e.code)}</span><div class="muted">${esc((db.branches.find(b=>b.id===e.branchId)||{}).name||'')} · ${e.cred?'البصمة مفعلة':'البصمة مش مفعلة'} · ${e.bound?'مربوط بموبايل':'لسه مش مربوط'}</div></span><span style="display:flex;gap:6px">${e.bound?`<button class="sm" data-act="resetdev" data-v="${e.id}">فك ربط الموبايل</button>`:''}<button class="sm red" data-act="delemp" data-v="${e.id}">حذف</button></span></div>`).join('')||'<div class="muted">مفيش موظفين</div>'}</div></div>`;
  }
  if(ui.tab==='ded'){
    const es=db.employees.filter(e=>!lim||e.branchId===lim);
    const ids=es.map(e=>e.id);
    const ds=db.deductions.filter(d=>ids.includes(d.empId)).slice().reverse();
    h+=`<div class="card"><h2>خصم جديد</h2><div class="muted">الخصم بيتسجل باسمك، والموظف بيشوفه.</div><label>كود الموظف</label><input id="dco" inputmode="numeric" placeholder="اكتب الكود وهيظهر الاسم"><label>الموظف (الاسم والكود)</label><select id="dem"><option value="">اختر</option>${es.map(e=>`<option value="${e.id}" data-code="${esc(e.code)}">${esc(e.code)} - ${esc(e.name)}</option>`).join('')}</select><label>السبب</label><select id="dsr"><option value="">اختر السبب</option>${REASONS.map(r=>`<option>${r}</option>`).join('')}</select><label>أو اكتب سبب تاني</label><input id="dre"><label>مدة الخصم</label><select id="dda">${DAYS.map(d=>`<option value="${d[0]}">${d[1]}</option>`).join('')}</select><br><br><button data-act="addded" style="width:100%">تسجيل الخصم</button></div>
    <div class="card"><h2>الخصومات المسجلة</h2><div class="list">${ds.map(d=>`<div><span>${esc((db.employees.find(e=>e.id===d.empId)||{}).name)} · <b>${dayTxt(d.days)}</b><div class="muted">${esc(d.reason)}</div><div class="muted">بواسطة ${esc(d.by)} · ${AR(dkey(d.ts))} ${AR(hm(d.ts))}</div></span>${S.role==='admin'?`<button class="sm red" data-act="delded" data-v="${d.id}">حذف</button>`:''}</div>`).join('')||'<div class="muted">مفيش خصومات مسجلة</div>'}</div></div>`;
  }
  if(ui.tab==='rep'){
    const fb=lim||ui.rb||null;const r=report(ui.month,fb);
    h+=`<div class="card"><h2>تقرير الفترة</h2><div class="row"><div><label>من</label><input type="date" id="dfrom" value="${ui.from}"></div><div><label>إلى</label><input type="date" id="dto" value="${ui.to}"></div></div>${lim?'':`<select id="rbr" style="margin-top:8px"><option value="">كل الفروع</option>${branchOpts(ui.rb)}</select>`}<button data-act="xls" style="margin-top:8px;width:100%">⬇ تصدير إلى Excel</button><div class="scroll" style="margin-top:10px"><table><tr><th>الموظف</th><th>أيام</th><th>ساعات</th><th>إضافي</th><th>الخصم</th></tr>${r.map(x=>`<tr><td>${esc(x.e.name)}</td><td>${AR(x.days)}</td><td>${AR(x.hrs.toFixed(1))}</td><td>${AR(f1(x.ot))}</td><td><b>${dayTxt(x.man)}</b></td></tr>`).join('')||'<tr><td colspan="5" class="muted">مفيش بيانات</td></tr>'}</table></div></div>`;
  }
  if(ui.tab==='log'){
    const l=db.logs.filter(x=>{const e=db.employees.find(e=>e.id===x.empId);return e&&(!lim||e.branchId===lim)}).slice(-40).reverse();
    h+=`<div class="card"><h2>آخر التسجيلات</h2><div class="scroll"><table><tr><th>الموظف</th><th>النوع</th><th>الوقت</th><th>إضافي</th></tr>${l.map(x=>{const dd=dayStats(x.empId)[dkey(x.ts)];return `<tr><td>${esc((db.employees.find(e=>e.id===x.empId)||{}).name)}</td><td>${x.type==='in'?'حضور':'انصراف'}</td><td>${AR(dkey(x.ts))} ${AR(hm(x.ts))}</td><td>${x.type==='out'&&dd!=null?AR(f1(otOf(dd)))+' س':''}</td></tr>`}).join('')||'<tr><td colspan="4" class="muted">مفيش تسجيلات</td></tr>'}</table></div></div>`;
  }
  return h;
}
function render(){
  const roleName={employee:'موظف',manager:'مدير فرع',admin:'صاحب المكان'}[S.role];
  $('#title').textContent='البصمة'+(roleName?' · '+roleName:'');
  $('#logout').style.display=S.role?'':'none';
  if(S.role==='employee'&&!ui.push){ui.push='chk';pushState().then(x=>{ui.push=x;render()})}
  if(S.role!=='employee')ui.push=null;
  const body=!S.role?viewLogin():S.role==='employee'?viewEmp():viewAdmin();
  $('#app').innerHTML=(ui.msg?`<div class="msg ${ui.msg.k}">${esc(ui.msg.t)}</div>`:'')+body;
}
const v=id=>($('#'+id)||{}).value||'';
function exportXls(){
  const lim=S.role==='manager'?(S.branchId||'none'):null,fb=lim||ui.rb||null,m=ui.from+'_'+ui.to;
  const r=report(m,fb),bn=id=>(db.branches.find(b=>b.id===id)||{}).name||'';
  const dn=x=>Math.round(x*100)/100,c=v=>'<td>'+esc(v)+'</td>';
  let t='<table border="1"><tr><th colspan="7">ملخص شهر '+m+(fb?' - '+esc(bn(fb)):' - كل الفروع')+'</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>الفرع</th><th>أيام الحضور</th><th>ساعات العمل</th><th>ساعات إضافية</th><th>الخصم (أيام)</th></tr>';
  r.forEach(x=>{t+='<tr>'+c(x.e.code)+c(x.e.name)+c(bn(x.e.branchId))+c(x.days)+c(dn(x.hrs))+c(dn(x.ot))+c(dn(x.man))+'</tr>'});
  t+='</table><br><table border="1"><tr><th colspan="8">سجل الحضور والانصراف</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>الفرع</th><th>التاريخ</th><th>الوقت</th><th>النوع</th><th>ساعات اليوم</th><th>إضافي اليوم</th></tr>';
  db.logs.filter(l=>inR(l.ts)).sort((a,b)=>a.ts-b.ts).forEach(l=>{const e=db.employees.find(e=>e.id===l.empId);if(!e||(fb&&e.branchId!==fb))return;t+='<tr>'+c(e.code)+c(e.name)+c(bn(e.branchId))+c(dkey(l.ts))+c(hm(l.ts))+c(l.type==='in'?'حضور':'انصراف')+(()=>{const dd=l.type==='out'?dayStats(e.id)[dkey(l.ts)]:null;return dd==null?c('')+c(''):c(dn(dd))+c(dn(otOf(dd)))})()+'</tr>'});
  t+='</table><br><table border="1"><tr><th colspan="6">الخصومات اليدوية</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>التاريخ</th><th>الأيام</th><th>السبب</th><th>بواسطة</th></tr>';
  db.deductions.filter(d=>inR(d.ts)).forEach(d=>{const e=db.employees.find(e=>e.id===d.empId);if(!e||(fb&&e.branchId!==fb))return;t+='<tr>'+c(e.code)+c(e.name)+c(dkey(d.ts))+c(d.days)+c(d.reason)+c(d.by)+'</tr>'});
  t+='</table>';
  const html='<html dir="rtl" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>'+t+'</body></html>';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel;charset=utf-8'}));
  a.download='attendance-'+m+(fb?'-'+bn(fb):'')+'.xls';document.body.appendChild(a);a.click();a.remove();
}
const A={
  xls(){if(S.role!=='admin')return;exportXls()},
  async elogin(){if(MODE!=='all'&&MODE!=='staff')return;try{const j=await api('elogin',{code:v('ecode').trim()});ui.msg=null;await enter({role:'employee',id:j.id,token:j.token,name:j.name})}catch(e){say(e.message,'bad')}},
  async mlogin(){if(MODE!=='all'&&MODE!=='manager')return;try{const j=await api('mlogin',{id:v('mname'),pin:v('mpin')});ui.msg=null;await enter({role:'manager',token:j.token,branchId:j.branchId,mid:j.id,name:j.name})}catch(e){say(e.message,'bad')}},
  async alogin(){if(MODE!=='all'&&MODE!=='owner')return;try{const j=await api('alogin',{pin:v('apin')});ui.msg=null;ui.tab='br';await enter({role:'admin',token:j.token})}catch(e){say(e.message,'bad')}},
  async enroll(){const e=db.employees.find(x=>x.id===S.id);try{await bioRegister(e);say('البصمة اتفعلت','ok')}catch(x){say('التفعيل فشل: '+(x.message||x.name||'')+'. جرب تاني.','bad')}},
  punch(){punch(db.employees.find(x=>x.id===S.id))},
  tab(t){ui.tab=t.dataset.v;ui.msg=null;render();pull().then(render).catch(()=>render())},
  async goMe(){try{const j=await api('melogin');sessionStorage.setItem('attend.mgr',JSON.stringify(S));ui.msg=null;await enter({role:'employee',id:j.id,token:j.token,name:j.name,fromMgr:true})}catch(e){say(e.message,'bad')}},
  async backMgr(){try{S=JSON.parse(sessionStorage.getItem('attend.mgr')||'null')||{role:null};sessionStorage.setItem('attend.s',JSON.stringify(S));sessionStorage.removeItem('attend.mgr');ui.tab='emp';ui.msg=null;await pull();render()}catch(e){say(e.message,'bad')}},
  async enablePush(){try{const pm=await Notification.requestPermission();if(pm!=='granted'){ui.push=pm==='denied'?'denied':'off';return say('لازم تسمح بالتنبيهات','bad')}
    const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64u(VPUB)});
    const j=sub.toJSON();await api('pushsub',{ep:j.endpoint,k1:j.keys.p256dh,k2:j.keys.auth});ui.push='on';say('التنبيهات اتفعلت','ok')}catch(e){say('التفعيل فشل: '+(e.message||e.name||'')+'. جرب تاني.','bad')}},
  async disablePush(){try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();if(sub){try{await api('pushoff',{ep:sub.endpoint})}catch(e){}await sub.unsubscribe()}ui.push='off';say('التنبيهات اتقفلت','ok')}catch(e){say('فشل: '+(e.message||''),'bad')}},
  async gps(){try{const c=await pos();$('#bla').value=c.latitude.toFixed(6);$('#blo').value=c.longitude.toFixed(6)}catch(e){say(e.message,'bad')}},
  async addbr(){const n=v('bn').trim();if(!n)return say('اكتب اسم الفرع','bad');ui.show.br=false;await run('addbr',{name:n,lat:v('bla'),lon:v('blo'),radius:v('br')},'اتضاف الفرع')},
  async savepin(){const p=v('spin').trim();if(p.length<4)return say('الرقم السري لازم ٤ أرقام على الأقل','bad');await run('savepin',{pin:p},'اتغير الرقم السري')},
  plus(t){ui.show[t.dataset.v]=!ui.show[t.dataset.v];ui.msg=null;render()},
  async setloc(t){const b=db.branches.find(x=>x.id===t.dataset.v);try{const c=await pos();await run('setloc',{id:b.id,lat:c.latitude,lon:c.longitude},'اتحدد موقع '+b.name)}catch(e){say(e.message,'bad')}},
  async savemg(t){const id=t.dataset.v,p=v('mpn-'+id).trim();if(p&&p.length<4)return say('الرقم السري ٤ أرقام على الأقل','bad');await run('savemg',{id,branch:v('mbr-'+id),pin:p,empcode:v('mec-'+id)},'اتحفظ')},
  async addded(){const e=db.employees.find(x=>x.id===v('dem'));const typed=v('dre').trim(),r=typed||v('dsr');const d=parseFloat(v('dda'));if(!e)return say('اختر الموظف','bad');if(!r)return say('اختر السبب أو اكتبه','bad');if(!(d>0))return say('اختر المدة','bad');await run('addded',{emp:e.id,days:d,reason:r},'اتسجل الخصم: '+dayTxt(d)+' لـ '+e.name)},
  async delded(t){if(S.role!=='admin')return;await run('delded',{id:t.dataset.v},'اتحذف')},
  async delbr(t){if(!confirm('حذف الفرع؟'))return;await run('delbr',{id:t.dataset.v},'اتحذف')},
  async addmg(){const n=v('mn').trim(),p=v('mp').trim();if(!n||p.length<4)return say('كمل بيانات المدير (الرقم السري ٤ أرقام على الأقل)','bad');ui.show.mg=false;await run('addmg',{name:n,branch:v('mb'),pin:p},'اتضاف المدير')},
  async delmg(t){if(!confirm('حذف المدير؟'))return;await run('delmg',{id:t.dataset.v},'اتحذف')},
  async addemp(){const n=v('en').trim(),c=v('ec').trim(),b=v('eb');if(!n||!c||!b)return say('الاسم والكود والفرع مطلوبين','bad');ui.show.emp=false;await run('addemp',{name:n,code:c,branch:b,rate:v('er')},'اتضاف الموظف')},
  async delemp(t){if(!confirm('حذف الموظف وكل سجلاته؟'))return;await run('delemp',{id:t.dataset.v},'اتحذف')},
  async resetdev(t){const e=db.employees.find(x=>x.id===t.dataset.v);if(!confirm('فك ربط موبايل '+(e?e.name:'')+'؟ هيقدر يدخل من موبايل جديد.'))return;await run('resetdev',{id:t.dataset.v},'اتفك الربط. الموظف يقدر يدخل من موبايله الجديد.')}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&A[t.dataset.act])A[t.dataset.act](t)});
document.addEventListener('input',e=>{if(e.target.id==='dco'){const c=e.target.value.trim();const o=[...document.querySelectorAll('#dem option')].find(x=>x.dataset.code===c);document.querySelector('#dem').value=o?o.value:'';}});
document.addEventListener('change',e=>{if(e.target.id==='dem'){const o=e.target.selectedOptions[0];if(o&&o.dataset.code)document.querySelector('#dco').value=o.dataset.code}});
document.addEventListener('change',e=>{if(e.target.id==='dfrom'&&e.target.value){ui.from=e.target.value;if(ui.to<ui.from)ui.to=ui.from;render()}if(e.target.id==='dto'&&e.target.value){ui.to=e.target.value;if(ui.from>ui.to)ui.from=ui.to;render()}if(e.target.id==='rbr'){ui.rb=e.target.value||null;render()}});
$('#logout').onclick=()=>{ui.msg=null;setS({role:null});loadMg().then(render)};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
if(S.role&&S.token){pull().then(render).catch(e=>{say(e.message,'bad')})}else{loadMg().then(render)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.token)pull().then(render).catch(()=>render())});
