'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const KEY='attend.db.v1';
let db=JSON.parse(localStorage.getItem(KEY)||'null')||{adminPin:'1234',branches:[],managers:[],employees:[],logs:[]};
if(!db.seeded){db.seeded=1;if(!db.branches.length){db.branches=[{id:'b1',name:'جنينة مول',lat:null,lon:null,radius:100},{id:'b2',name:'مدينتي',lat:null,lon:null,radius:100},{id:'b3',name:'أركيديا',lat:null,lon:null,radius:100}];}
if(!db.managers.length){db.managers=[{id:'m1',name:'أحمد ياسر',branchId:'',pin:''},{id:'m2',name:'عبد الرحمن جبر',branchId:'',pin:''},{id:'m3',name:'محمد أحمد',branchId:'',pin:''}];}localStorage.setItem(KEY,JSON.stringify(db));}
if(!db.deductions)db.deductions=[];
if(!db.rule)db.rule={dayHours:8,perHour:0.25,partial:'whole',grace:10};
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
let S=JSON.parse(sessionStorage.getItem('attend.s')||'{"role":null}');{const M0=window.MODE,need={staff:'employee',manager:'manager',owner:'admin'}[M0];if(need&&S.role&&S.role!==need)S={role:null}}
const setS=o=>{S=o;sessionStorage.setItem('attend.s',JSON.stringify(S));render()};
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
const canBio=()=>window.PublicKeyCredential&&window.isSecureContext;
async function bioRegister(emp){
  const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'البصمة'},user:{id:new TextEncoder().encode(emp.id),name:emp.code,displayName:emp.name},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
  emp.cred=b64(cred.rawId);save();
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
    if(first){const now=new Date(),[h,m]=emp.start.split(':').map(Number);const mins=(now.getHours()*60+now.getMinutes())-(h*60+m);late=mins>emp.grace?mins:0}
  }
  db.logs.push({id:uid(),empId:emp.id,type,ts:Date.now(),lat:c.latitude,lon:c.longitude,dist:Math.round(d),late,demo});save();
  say((type==='in'?'تم تسجيل الحضور ':'تم تسجيل الانصراف ')+AR(hm(Date.now()))+(late?` (متأخر ${AR(late)} دقيقة)`:'')+(demo?' (تجربة بدون بصمة)':''),'ok');
}
function ruleFor(e){const b=db.branches.find(x=>x.id===e.branchId)||{};return{perHour:b.perHour!=null?b.perHour:db.rule.perHour,partial:b.partial||db.rule.partial}}
function dedDays(e,lateMin){const r=ruleFor(e);let h=lateMin/60;h=r.partial==='full'?Math.ceil(h):r.partial==='whole'?Math.floor(h):h;return h*r.perHour}
const DAYS=[[0.25,'ربع يوم'],[0.5,'نص يوم'],[1,'يوم'],[3,'٣ أيام'],[4,'٤ أيام'],[6,'٦ أيام']];
const REASONS=['التأخير عن ميعاد الشغل','عدم الالتزام بمواعيد العمل','عدم الالتزام بجدول النظافة','عدم سماع التعليمات','كسر حاجة','إتلاف حاجة'];
const dayTxt=d=>d===0.25?'ربع يوم':d===0.5?'نص يوم':d===1?'يوم':d===2?'يومين':(d>=3&&d<=10&&Number.isInteger(d))?AR(d)+' أيام':AR(Math.round(d*100)/100)+' يوم';
function report(month,branchId){
  const emps=db.employees.filter(e=>!branchId||e.branchId===branchId);
  return emps.map(e=>{
    const ls=db.logs.filter(l=>l.empId===e.id&&inR(l.ts));
    let ms=0,openIn=null,late=0,autoD=0,days=new Set();
    ls.forEach(l=>{if(l.type==='in'){openIn=l.ts;days.add(dkey(l.ts));late+=l.late||0;autoD+=l.late?dedDays(e,l.late):0}else if(openIn){ms+=l.ts-openIn;openIn=null}});
    const man=db.deductions.filter(d=>d.empId===e.id&&inR(d.ts)).reduce((a,d)=>a+(d.days||0),0);
    return{e,days:days.size,hrs:ms/36e5,late,auto:autoD,man,tot:autoD+man};
  });
}
const branchOpts=(sel,limit)=>db.branches.filter(b=>!limit||b.id===limit).map(b=>`<option value="${b.id}" ${b.id===sel?'selected':''}>${esc(b.name)}</option>`).join('');
const MODE=window.MODE||'all';
function viewLogin(){
  const E=`<div class="card"><h2>دخول الموظف</h2><label>كود الموظف</label><input id="ecode" inputmode="numeric" placeholder="مثال: 101"><br><br><button data-act="elogin" style="width:100%">دخول</button></div>`;
  const M=`<div class="card"><h2>دخول المدير</h2><label>الفرع / المدير</label><select id="mname"><option value="">اختر</option>${db.managers.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><label>الرقم السري</label><input id="mpin" type="password" inputmode="numeric"><br><br><button class="sec" data-act="mlogin" style="width:100%">دخول كمدير</button></div>`;
  const O=`<div class="card"><h2>دخول صاحب المكان</h2><label>الرقم السري</label><input id="apin" type="password" inputmode="numeric" placeholder="التجريبي: 1234"><br><br><button class="sec" data-act="alogin" style="width:100%">دخول كأدمن</button></div>`;
  return MODE==='staff'?E:MODE==='manager'?M:MODE==='owner'?O:E+M+O;
}
function empDed(e){
  const m=new Date().toISOString().slice(0,7);
  const items=[];
  db.logs.filter(l=>l.empId===e.id&&l.type==='in'&&l.late>0&&inR(l.ts)).forEach(l=>{const d=dedDays(e,l.late);if(d>0)items.push({ts:l.ts,days:d,reason:'تأخير '+AR(l.late)+' دقيقة',by:'تلقائي'})});
  db.deductions.filter(d=>d.empId===e.id&&inR(d.ts)).forEach(d=>items.push({ts:d.ts,days:d.days,reason:d.reason,by:d.by}));
  items.sort((a,b)=>b.ts-a.ts);
  const tot=items.reduce((a,x)=>a+x.days,0);
  return `<div class="card" style="margin-top:12px"><h2>خصوماتي هذا الشهر: ${dayTxt(tot)}</h2><div class="list">${items.map(x=>`<div><span><b>${dayTxt(x.days)}</b> · ${esc(x.reason)}<div class="muted">${x.by==='تلقائي'?'تلقائي':'بواسطة '+esc(x.by)} · ${AR(dkey(x.ts))}</div></span></div>`).join('')||'<div class="muted">مفيش خصومات</div>'}</div></div>`;
}
function viewEmp(){
  const e=db.employees.find(x=>x.id===S.id);if(!e)return '<div class="msg bad">الموظف مش موجود</div>';
  const br=db.branches.find(b=>b.id===e.branchId);const st=todayState(e.id);
  const mine=db.logs.filter(l=>l.empId===e.id).slice(-6).reverse();
  return `<div class="card status"><div class="muted">أهلا</div><b>${esc(e.name)}</b><div class="muted">${br?esc(br.name):'بدون فرع'} · الدوام ${AR(e.start)}</div><div style="margin-top:8px">${st==='in'?'🟢 إنت حاضر دلوقتي':'⚪ لسه ماسجلتش حضور'}</div></div>
  ${e.cred||!canBio()?'':`<div class="card"><div class="msg info">فعّل البصمة مرة واحدة على موبايلك.</div><button data-act="enroll" style="width:100%">تفعيل البصمة</button></div>`}
  ${canBio()?'':`<div class="msg info">وضع التجربة: البصمة بتشتغل بس لما الموقع يتفتح على موبايل بـ https.</div>`}
  <button class="big ${st==='in'?'red':''}" data-act="punch">${st==='in'?'تسجيل انصراف':'تسجيل حضور'}</button>
  ${empDed(e)}
  <div class="card" style="margin-top:12px"><h2>آخر التسجيلات</h2><div class="list">${mine.map(l=>`<div><span>${l.type==='in'?'حضور':'انصراف'} · ${AR(dkey(l.ts))} ${AR(hm(l.ts))}</span><span class="muted">${l.late?'تأخير '+AR(l.late)+' د':''}</span></div>`).join('')||'<div class="muted">مفيش تسجيلات</div>'}</div></div>`;
}
function viewAdmin(){
  const lim=S.role==='manager'?(S.branchId||'none'):null;
  const tabs=lim?[['emp','الموظفين'],['ded','الخصم'],['log','السجل']]:[['br','الفروع'],['emp','الموظفين'],['mg','المديرين'],['ded','الخصم'],['rep','التقارير'],['log','السجل'],['set','الإعدادات']];
  if(!tabs.some(t=>t[0]===ui.tab))ui.tab=tabs[0][0];
  let h=`<div class="tabs">${tabs.map(t=>`<button class="${ui.tab===t[0]?'on':''}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  if(ui.tab==='br'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">الفروع (${AR(db.branches.length)})</h2><button class="sm" data-act="plus" data-v="br" style="flex:none">+ فرع</button></div>${ui.show.br?`<label>اسم الفرع</label><input id="bn"><div class="row"><div><label>خط العرض</label><input id="bla" inputmode="decimal"></div><div><label>خط الطول</label><input id="blo" inputmode="decimal"></div></div><label>نطاق الحضور (متر)</label><input id="br" inputmode="numeric" value="100"><br><br><div class="row"><button class="sec" data-act="gps">استخدم موقعي الحالي</button><button data-act="addbr">حفظ الفرع</button></div>`:''}</div>
    <div class="card"><div class="list">${db.branches.map(b=>`<div><span>${esc(b.name)}<div class="muted">${AR(b.radius)} متر · ${b.lat==null?'⚠️ الموقع لسه مش متحدد':'📍 الموقع متحدد'}</div><div class="muted">خصم التأخير: ${b.perHour!=null?AR(b.perHour)+' يوم/ساعة (خاص بالفرع)':'حسب الإعدادات العامة'}</div></span><span style="display:flex;gap:6px"><button class="sm" data-act="setloc" data-v="${b.id}">حدد موقعي هنا</button><button class="sm red" data-act="delbr" data-v="${b.id}">حذف</button></span></div>`).join('')||'<div class="muted">مفيش فروع لسه</div>'}</div></div>`;
  }
  if(ui.tab==='set'){
    const r=db.rule;
    h+=`<div class="card"><h2>قاعدة خصم التأخير</h2><div class="muted">كل ساعة تأخير بتخصم جزء من يوم العمل.</div><label>الخصم عن كل ساعة تأخير (من يوم العمل)</label><select id="sph">${[[0.25,'ربع يوم'],[0.5,'نص يوم'],[1,'يوم كامل']].map(o=>`<option value="${o[0]}" ${r.perHour==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><label>ساعات يوم العمل</label><input id="sdh" inputmode="decimal" value="${r.dayHours}"><label>لو التأخير جزء من ساعة</label><select id="spa"><option value="whole" ${r.partial==='whole'?'selected':''}>الساعات الكاملة بس (٣٠ دقيقة = مفيش خصم)</option><option value="prorate" ${r.partial==='prorate'?'selected':''}>بالنسبة (٣٠ دقيقة = نص الخصم)</option><option value="full" ${r.partial==='full'?'selected':''}>أي جزء = ساعة كاملة</option></select><label>سماح التأخير الافتراضي للموظف الجديد (دقيقة)</label><input id="sgr" inputmode="numeric" value="${r.grace??10}"><br><br><button data-act="saverule" style="width:100%">حفظ الإعدادات</button></div>
    <div class="card"><h2>خصم خاص بفرع</h2><label>الفرع</label><select id="sbr">${branchOpts()}</select><label>الخصم عن كل ساعة (فرع)</label><select id="sbp"><option value="">زي الإعدادات العامة</option><option value="0.25">ربع يوم</option><option value="0.5">نص يوم</option><option value="1">يوم كامل</option></select><br><br><button class="sec" data-act="savebr" style="width:100%">حفظ للفرع</button></div>
    <div class="card"><h2>الرقم السري للأدمن</h2><input id="spin" inputmode="numeric" placeholder="رقم جديد"><br><br><button class="sec" data-act="savepin" style="width:100%">تغيير</button></div>`;
  }
  if(ui.tab==='mg'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">المديرين (${AR(db.managers.length)})</h2><button class="sm" data-act="plus" data-v="mg" style="flex:none">+ مدير</button></div>${ui.show.mg?`<label>الاسم</label><input id="mn"><label>الفرع</label><select id="mb">${branchOpts()}</select><label>رقم سري</label><input id="mp" inputmode="numeric"><br><br><button data-act="addmg" style="width:100%">حفظ المدير</button>`:''}</div>
    <div class="card"><div class="list">${db.managers.map(m=>`<div style="flex-direction:column;align-items:stretch"><b>${esc(m.name)}</b><div class="row"><select id="mbr-${m.id}"><option value="">بدون فرع</option>${branchOpts(m.branchId)}</select><input id="mpn-${m.id}" inputmode="numeric" placeholder="${m.pin?'رقم سري محفوظ':'رقم سري جديد'}"></div><div class="row"><button class="sm" data-act="savemg" data-v="${m.id}">حفظ</button><button class="sm red" data-act="delmg" data-v="${m.id}">حذف</button></div></div>`).join('')||'<div class="muted">مفيش مديرين</div>'}</div></div>`;
  }
  if(ui.tab==='emp'){
    h+=`<div class="card"><div class="row"><h2 style="margin:0">الموظفين</h2><button class="sm" data-act="plus" data-v="emp" style="flex:none">+ موظف</button></div>${ui.show.emp?`<label>الاسم بالكامل</label><input id="en"><div class="row"><div><label>الكود (١ إلى ١٠٠٠)</label><input id="ec" inputmode="numeric"></div><div><label>الفرع</label><select id="eb">${branchOpts(null,lim)}</select></div></div>
    <div class="row"><div><label>بداية الدوام</label><input id="es" type="time" value="09:00"></div><div><label>سماح (دقيقة)</label><input id="eg" inputmode="numeric" value="${db.rule.grace??10}"></div></div>
    <label>أجر الساعة (ج)</label><input id="er" inputmode="decimal" value="30"><br><button data-act="addemp" style="width:100%">حفظ الموظف</button>`:''}</div>
    <div class="card"><div class="list">${db.employees.filter(e=>!lim||e.branchId===lim).map(e=>`<div><span>${esc(e.name)} <span class="muted">كود ${esc(e.code)}</span><div class="muted">${esc((db.branches.find(b=>b.id===e.branchId)||{}).name||'')} · ${AR(e.start)} · ${e.cred?'البصمة مفعلة':'البصمة مش مفعلة'}</div></span><button class="sm red" data-act="delemp" data-v="${e.id}">حذف</button></div>`).join('')||'<div class="muted">مفيش موظفين</div>'}</div></div>`;
  }
  if(ui.tab==='ded'){
    const es=db.employees.filter(e=>!lim||e.branchId===lim);
    const ids=es.map(e=>e.id);
    const ds=db.deductions.filter(d=>ids.includes(d.empId)).slice().reverse();
    h+=`<div class="card"><h2>خصم جديد</h2><div class="muted">الخصم بيتسجل باسمك، والموظف بيشوفه. خصم التأخير بيتحسب لوحده.</div><label>كود الموظف</label><input id="dco" inputmode="numeric" placeholder="اكتب الكود وهيظهر الاسم"><label>الموظف (الاسم والكود)</label><select id="dem"><option value="">اختر</option>${es.map(e=>`<option value="${e.id}" data-code="${esc(e.code)}">${esc(e.code)} - ${esc(e.name)}</option>`).join('')}</select><label>السبب</label><select id="dsr"><option value="">اختر السبب</option>${REASONS.map(r=>`<option>${r}</option>`).join('')}</select><label>أو اكتب سبب تاني</label><input id="dre"><label>مدة الخصم</label><select id="dda">${DAYS.map(d=>`<option value="${d[0]}">${d[1]}</option>`).join('')}</select><br><br><button data-act="addded" style="width:100%">تسجيل الخصم</button></div>
    <div class="card"><h2>الخصومات المسجلة</h2><div class="list">${ds.map(d=>`<div><span>${esc((db.employees.find(e=>e.id===d.empId)||{}).name)} · <b>${dayTxt(d.days)}</b><div class="muted">${esc(d.reason)}</div><div class="muted">بواسطة ${esc(d.by)} · ${AR(dkey(d.ts))} ${AR(hm(d.ts))}</div></span>${S.role==='admin'?`<button class="sm red" data-act="delded" data-v="${d.id}">حذف</button>`:''}</div>`).join('')||'<div class="muted">مفيش خصومات مسجلة</div>'}</div></div>`;
  }
  if(ui.tab==='rep'){
    const fb=lim||ui.rb||null;const r=report(ui.month,fb);
    h+=`<div class="card"><h2>تقرير الفترة</h2><div class="row"><div><label>من</label><input type="date" id="dfrom" value="${ui.from}"></div><div><label>إلى</label><input type="date" id="dto" value="${ui.to}"></div></div>${lim?'':`<select id="rbr" style="margin-top:8px"><option value="">كل الفروع</option>${branchOpts(ui.rb)}</select>`}<button data-act="xls" style="margin-top:8px;width:100%">⬇ تصدير إلى Excel</button><div class="scroll" style="margin-top:10px"><table><tr><th>الموظف</th><th>أيام</th><th>ساعات</th><th>تأخير</th><th>خصم تأخير</th><th>خصم يدوي</th><th>إجمالي الخصم</th></tr>${r.map(x=>`<tr><td>${esc(x.e.name)}</td><td>${AR(x.days)}</td><td>${AR(x.hrs.toFixed(1))}</td><td>${AR(x.late)} د</td><td>${dayTxt(x.auto)}</td><td>${dayTxt(x.man)}</td><td><b>${dayTxt(x.tot)}</b></td></tr>`).join('')||'<tr><td colspan="7" class="muted">مفيش بيانات</td></tr>'}</table></div></div>`;
  }
  if(ui.tab==='log'){
    const l=db.logs.filter(x=>{const e=db.employees.find(e=>e.id===x.empId);return e&&(!lim||e.branchId===lim)}).slice(-40).reverse();
    h+=`<div class="card"><h2>آخر التسجيلات</h2><div class="scroll"><table><tr><th>الموظف</th><th>النوع</th><th>الوقت</th><th>المسافة</th></tr>${l.map(x=>`<tr><td>${esc((db.employees.find(e=>e.id===x.empId)||{}).name)}</td><td>${x.type==='in'?'حضور':'انصراف'}</td><td>${AR(dkey(x.ts))} ${AR(hm(x.ts))}</td><td>${AR(x.dist)} م</td></tr>`).join('')||'<tr><td colspan="4" class="muted">مفيش تسجيلات</td></tr>'}</table></div></div>`;
  }
  return h;
}
function render(){
  const roleName={employee:'موظف',manager:'مدير فرع',admin:'صاحب المكان'}[S.role];
  $('#title').textContent='البصمة'+(roleName?' · '+roleName:'');
  $('#logout').style.display=S.role?'':'none';
  const body=!S.role?viewLogin():S.role==='employee'?viewEmp():viewAdmin();
  $('#app').innerHTML=(ui.msg?`<div class="msg ${ui.msg.k}">${esc(ui.msg.t)}</div>`:'')+body;
}
const v=id=>($('#'+id)||{}).value||'';
function exportXls(){
  const lim=S.role==='manager'?(S.branchId||'none'):null,fb=lim||ui.rb||null,m=ui.from+'_'+ui.to;
  const r=report(m,fb),bn=id=>(db.branches.find(b=>b.id===id)||{}).name||'';
  const dn=x=>Math.round(x*100)/100,c=v=>'<td>'+esc(v)+'</td>';
  let t='<table border="1"><tr><th colspan="9">ملخص شهر '+m+(fb?' - '+esc(bn(fb)):' - كل الفروع')+'</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>الفرع</th><th>أيام الحضور</th><th>ساعات العمل</th><th>دقائق التأخير</th><th>خصم التأخير (أيام)</th><th>خصم يدوي (أيام)</th><th>إجمالي الخصم (أيام)</th></tr>';
  r.forEach(x=>{t+='<tr>'+c(x.e.code)+c(x.e.name)+c(bn(x.e.branchId))+c(x.days)+c(dn(x.hrs))+c(x.late)+c(dn(x.auto))+c(dn(x.man))+c(dn(x.tot))+'</tr>'});
  t+='</table><br><table border="1"><tr><th colspan="7">سجل الحضور والانصراف</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>الفرع</th><th>التاريخ</th><th>الوقت</th><th>النوع</th><th>دقائق التأخير</th></tr>';
  db.logs.filter(l=>inR(l.ts)).sort((a,b)=>a.ts-b.ts).forEach(l=>{const e=db.employees.find(e=>e.id===l.empId);if(!e||(fb&&e.branchId!==fb))return;t+='<tr>'+c(e.code)+c(e.name)+c(bn(e.branchId))+c(dkey(l.ts))+c(hm(l.ts))+c(l.type==='in'?'حضور':'انصراف')+c(l.type==='in'?(l.late||0):'')+'</tr>'});
  t+='</table><br><table border="1"><tr><th colspan="6">الخصومات اليدوية</th></tr><tr><th>كود الموظف</th><th>الاسم</th><th>التاريخ</th><th>الأيام</th><th>السبب</th><th>بواسطة</th></tr>';
  db.deductions.filter(d=>inR(d.ts)).forEach(d=>{const e=db.employees.find(e=>e.id===d.empId);if(!e||(fb&&e.branchId!==fb))return;t+='<tr>'+c(e.code)+c(e.name)+c(dkey(d.ts))+c(d.days)+c(d.reason)+c(d.by)+'</tr>'});
  t+='</table>';
  const html='<html dir="rtl" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>'+t+'</body></html>';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel;charset=utf-8'}));
  a.download='attendance-'+m+(fb?'-'+bn(fb):'')+'.xls';document.body.appendChild(a);a.click();a.remove();
}
const A={
  xls(){if(S.role!=='admin')return;exportXls()},
  elogin(){if(MODE!=='all'&&MODE!=='staff')return;const e=db.employees.find(x=>x.code===v('ecode').trim());if(!e)return say('الكود غلط','bad');ui.msg=null;setS({role:'employee',id:e.id})},
  mlogin(){if(MODE!=='all'&&MODE!=='manager')return;const m=db.managers.find(x=>x.id===v('mname'));if(!m||!m.pin||m.pin!==v('mpin'))return say('الرقم السري غلط','bad');ui.msg=null;setS({role:'manager',branchId:m.branchId,mid:m.id,name:m.name})},
  alogin(){if(MODE!=='all'&&MODE!=='owner')return;if(v('apin')!==db.adminPin)return say('الرقم السري غلط','bad');ui.msg=null;ui.tab='br';setS({role:'admin'})},
  async enroll(){const e=db.employees.find(x=>x.id===S.id);try{await bioRegister(e);say('البصمة اتفعلت','ok')}catch(x){say('التفعيل فشل: '+(x.name||'')+'. جرب تاني.','bad')}},
  punch(){punch(db.employees.find(x=>x.id===S.id))},
  tab(t){ui.tab=t.dataset.v;ui.msg=null;render()},
  async gps(){try{const c=await pos();$('#bla').value=c.latitude.toFixed(6);$('#blo').value=c.longitude.toFixed(6)}catch(e){say(e.message,'bad')}},
  addbr(){const n=v('bn').trim(),la=parseFloat(v('bla')),lo=parseFloat(v('blo')),r=parseInt(v('br'))||100;if(!n)return say('اكتب اسم الفرع','bad');db.branches.push({id:uid(),name:n,lat:isNaN(la)?null:la,lon:isNaN(lo)?null:lo,radius:r});ui.show.br=false;save();say('اتضاف الفرع','ok')},
  saverule(){const d=parseFloat(v('sdh'));if(!d)return say('ساعات يوم العمل غلط','bad');db.rule={dayHours:d,perHour:parseFloat(v('sph')),partial:v('spa'),grace:parseInt(v('sgr'))||0};save();say('اتحفظت الإعدادات','ok')},
  savebr(){const b=db.branches.find(x=>x.id===v('sbr'));if(!b)return say('اختار فرع','bad');const p=v('sbp');if(p==='')delete b.perHour;else b.perHour=parseFloat(p);save();say('اتحفظ للفرع','ok')},
  savepin(){const p=v('spin').trim();if(p.length<4)return say('الرقم السري لازم ٤ أرقام على الأقل','bad');db.adminPin=p;save();say('اتغير الرقم السري','ok')},
  plus(t){ui.show[t.dataset.v]=!ui.show[t.dataset.v];ui.msg=null;render()},
  async setloc(t){const b=db.branches.find(x=>x.id===t.dataset.v);try{const c=await pos();b.lat=c.latitude;b.lon=c.longitude;save();say('اتحدد موقع '+b.name,'ok')}catch(e){say(e.message,'bad')}},
  savemg(t){const m=db.managers.find(x=>x.id===t.dataset.v);m.branchId=v('mbr-'+m.id);const p=v('mpn-'+m.id).trim();if(p){if(p.length<4)return say('الرقم السري ٤ أرقام على الأقل','bad');m.pin=p}save();say('اتحفظ','ok')},
  addded(){const e=db.employees.find(x=>x.id===v('dem'));const typed=v('dre').trim(),r=typed||v('dsr');const d=parseFloat(v('dda'));if(!e)return say('اختر الموظف','bad');if(!r)return say('اختر السبب أو اكتبه','bad');if(!(d>0))return say('اختر المدة','bad');if(S.role==='manager'&&e.branchId!==S.branchId)return say('مش مسموح','bad');db.deductions.push({id:uid(),empId:e.id,days:d,reason:r,by:S.role==='admin'?'صاحب المكان':S.name,ts:Date.now()});save();say('اتسجل الخصم: '+dayTxt(d)+' لـ '+e.name,'ok')},
  delded(t){if(S.role!=='admin')return;db.deductions=db.deductions.filter(d=>d.id!==t.dataset.v);save();render()},
  delbr(t){db.branches=db.branches.filter(b=>b.id!==t.dataset.v);save();render()},
  addmg(){const n=v('mn').trim(),b=v('mb'),p=v('mp').trim();if(!n||!p)return say('كمل بيانات المدير','bad');db.managers.push({id:uid(),name:n,branchId:b,pin:p});ui.show.mg=false;save();say('اتضاف المدير','ok')},
  delmg(t){db.managers=db.managers.filter(b=>b.id!==t.dataset.v);save();render()},
  addemp(){const n=v('en').trim(),c=v('ec').trim(),b=v('eb');if(!n||!c||!b)return say('الاسم والكود والفرع مطلوبين','bad');const cn=Number(c);if(!Number.isInteger(cn)||cn<1||cn>1000)return say('الكود لازم يكون رقم من ١ إلى ١٠٠٠','bad');if(db.employees.some(e=>e.code===c))return say('الكود ده مستخدم','bad');db.employees.push({id:uid(),name:n,code:c,branchId:b,start:v('es')||'09:00',grace:parseInt(v('eg'))||0,rate:parseFloat(v('er'))||0,cred:null});ui.show.emp=false;save();say('اتضاف الموظف','ok')},
  delemp(t){db.employees=db.employees.filter(b=>b.id!==t.dataset.v);save();render()}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&A[t.dataset.act])A[t.dataset.act](t)});
document.addEventListener('input',e=>{if(e.target.id==='dco'){const c=e.target.value.trim();const o=[...document.querySelectorAll('#dem option')].find(x=>x.dataset.code===c);document.querySelector('#dem').value=o?o.value:'';}});
document.addEventListener('change',e=>{if(e.target.id==='dem'){const o=e.target.selectedOptions[0];if(o&&o.dataset.code)document.querySelector('#dco').value=o.dataset.code}});
document.addEventListener('change',e=>{if(e.target.id==='dfrom'&&e.target.value){ui.from=e.target.value;if(ui.to<ui.from)ui.to=ui.from;render()}if(e.target.id==='dto'&&e.target.value){ui.to=e.target.value;if(ui.from>ui.to)ui.from=ui.to;render()}if(e.target.id==='rbr'){ui.rb=e.target.value||null;render()}});
$('#logout').onclick=()=>{ui.msg=null;setS({role:null})};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
