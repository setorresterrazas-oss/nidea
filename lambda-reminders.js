// Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
/* Identity Lambda: per-profile reminders; deliberately outside the backup payload. */
(()=>{
'use strict';
const KEY='lambda_reminders_v1', OWNER='tg.lambda.alertProfile';
const defaults={enabled:false,streak:true,weekly:true,daily:true,time:'21:00',tone:'motivation',private:true,endpoint:'',token:''};
let cfg={...defaults};try{cfg={...cfg,...JSON.parse(db.getItem(KEY)||'{}')}}catch{}
let timer, syncing=false, queued=false, status='', lastSent='', localShown='', loaded=false;
const read=()=>cfg;
const save=()=>{db.setItem(KEY,JSON.stringify(cfg));};
const dayDate=(ds,hm)=>new Date(ds+'T'+hm+':00');
function pending(){
 const td=today(),mon=weekMonday(td),week=datesInWeek(mon);
 const out=[];
 for(const h of activeHabits()){
  const d=D[h.id];if(!d||d.hist.includes(td)||isOff(h.id,td)||isLocked(h.id))continue;
  const f=FREQ_NUM[rulesAt(h.id,td)?.f||h.f]||7;
  const streak=calcStreak(d.hist,h.f,td,h.id);
  if(f===7){out.push({h,streak,risk:streak>0,weekly:false});continue;}
  const avail=week.filter(x=>!isOff(h.id,x));
  const target=Math.min(f,avail.length),completed=week.filter(x=>x<td&&d.hist.includes(x)).length;
  const left=avail.filter(x=>x>=td).length,need=Math.max(0,target-completed);
  if(need>0)out.push({h,streak,risk:false,weekly:need>=left,need,left});
 }
 return out;
}
function message(){
 const all=pending(),risk=cfg.streak?all.filter(x=>x.risk).sort((a,b)=>b.streak-a.streak):[],weekly=cfg.weekly?all.filter(x=>x.weekly):[];
 const title=cfg.tone==='rpg'?'⚔ Identity · Lambda':cfg.tone==='direct'?'Identity · Registro pendiente':'🔥 Identity · Lambda';
 if(risk.length){const r=risk[0];return {title,body:cfg.private?`Tenés una racha de ${r.streak} días en riesgo. Revisá tus registros.`:`${habitTitle(r.h)}: protegé tus ${r.streak} días de racha${risk.length>1?` (+${risk.length-1} más)`:''}. Registrá tu avance.`};}
 if(weekly.length){const r=weekly[0];return {title,body:cfg.private?'Hay una cuota semanal en riesgo. Revisá tus hábitos.':`${habitTitle(r.h)}: faltan ${r.need} registros esta semana. Revisá tu cuota.`};}
 if(cfg.daily&&(all.length||(!activityDates().has(today())&&(activeHabits().some(h=>!isOff(h.id,today())&&!isLocked(h.id))||(!activeHabits().length&&activeGoals().length)))))return {title,body:cfg.private?'¿Registraste tus avances de hoy?':`${all.length?`${all.length} hábito${all.length===1?'':'s'} pendiente${all.length===1?'':'s'}. `:''}Registrá tus avances de hoy.`};
 return null;
}
function jobs(now=new Date()){
 const td=today(),hh=/^([01]\d|2[0-3]):[0-5]\d$/.test(cfg.time)?cfg.time:'21:00';
 const out=[];const msg=message();const at=dayDate(td,hh).getTime();
 if(msg&&at>=now.getTime()-15*60000&&now.getTime()<dayDate(td,'23:59').getTime())out.push({id:td,at:Math.max(at,now.getTime()),...msg});
 // Future state cannot be known until the next visit. Only neutral reminders.
 if(cfg.daily)for(let i=1;i<=6;i++){
  const ds=addDays(td,i);if(!activeHabits().some(h=>!isOff(h.id,ds)&&!isLocked(h.id))&&(activeHabits().length||!activeGoals().length))continue;
  const next=dayDate(ds,hh).getTime();out.push({id:ds,at:next,title:'Identity · Lambda',body:'¿Registraste tus avances? Abrí Lambda para revisar tus hábitos.'});
 }
 return out;
}
function endpoint(){const u=new URL(cfg.endpoint);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('Ingresá la URL HTTPS del servicio, sin ruta.');return u.origin;}
async function call(path,method='GET',body){const res=await fetch(endpoint()+path,{method,headers:{Authorization:'Bearer '+cfg.token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('Servicio de avisos: '+res.status);return res.json();}
async function registration(){if(!('serviceWorker'in navigator)||!('Notification'in window))throw Error('Este navegador no admite notificaciones.');const reg=await navigator.serviceWorker.getRegistration();if(!reg?.active)throw Error('Actualizá Lambda y volvé a intentarlo.');return reg;}
async function nativeTest(){const reg=await registration();if(await Notification.requestPermission()!=='granted')throw Error('Permiso de notificaciones denegado.');await reg.showNotification('Identity · Lambda', {body:'Notificación de prueba. Tu progreso cuenta.',icon:'./lambda-192-f897b009.png',tag:'lambda-test',data:{lambda:true}});}
function decode64(s){const p=s.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(p+'='.repeat((4-p.length%4)%4)),c=>c.charCodeAt(0));}
async function pair(){if(cfg.token.length<24)throw Error('Ingresá el código privado del servicio.');if(nativeStore.getItem(OWNER)&&nativeStore.getItem(OWNER)!==pid)throw Error('Otro perfil de este navegador ya usa el servicio. Desconectalo primero.');
 const reg=await registration();if(!('PushManager'in window))throw Error('Este navegador no admite Push.');if(await Notification.requestPermission()!=='granted')throw Error('Permiso denegado.');
 const {publicKey}=await call('/v1/config');let subscription=await reg.pushManager.getSubscription();
 const key=decode64(publicKey);const old=subscription?.options?.applicationServerKey;
 if(subscription&&(!old||Array.from(new Uint8Array(old)).join()!==Array.from(key).join())){await subscription.unsubscribe();subscription=null;}
 if(!subscription)subscription=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
 await call('/v1/schedule','PUT',{subscription:subscription.toJSON(),jobs:cfg.enabled?jobs():[]});
 nativeStore.setItem(OWNER,pid);lastSent='';status='Servicio conectado. Los avisos pueden llegar con la app cerrada.';await sync();
}
async function disconnect(){await call('/v1/schedule','DELETE');try{const reg=await registration();const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}catch{}nativeStore.removeItem(OWNER);cfg.endpoint='';cfg.token='';save();lastSent='';status='Servicio desconectado.';}
function paired(){return !!(cfg.endpoint&&cfg.token&&nativeStore.getItem(OWNER)===pid);}
async function sync(){if(!paired())return;if(syncing){queued=true;return;}syncing=true;
 try{const reg=await registration(),sub=await reg.pushManager.getSubscription();if(!sub)throw Error('Reconectá el servicio de avisos.');const next=cfg.enabled&&Notification.permission==='granted'?jobs():[];const payload={subscription:sub.toJSON(),jobs:next};
 // Ignore the moving at timestamp for a job already due, to avoid needless writes.
 const key=JSON.stringify([payload.subscription,next.map(j=>[j.id,j.title,j.body])]);if(key===lastSent)return;
 await call('/v1/schedule','PUT',payload);lastSent=key;status='Avisos sincronizados.';
 }catch(e){status='No se pudo sincronizar: '+e.message;lastSent='';}finally{syncing=false;if(queued){queued=false;void sync();}}
}
function changed(){if(!loaded)return;clearTimeout(timer);timer=setTimeout(()=>{void sync();paint();},350);}
function check(){if(!cfg.enabled)return;const td=today(),msg=message(),due=Date.now()>=dayDate(td,cfg.time).getTime();if(!due||!msg||paired()||localShown===td)return;localShown=td;try{db.setItem('lambda_local_notice',td)}catch{};if(window.Notification?.permission==='granted')registration().then(r=>r.showNotification(msg.title,{body:msg.body,tag:'lambda-'+td,icon:'./lambda-192-f897b009.png',data:{lambda:true}})).catch(()=>{});paint();}
try{localShown=db.getItem('lambda_local_notice')||''}catch{}
function banner(){if(!cfg.enabled||Date.now()<dayDate(today(),cfg.time).getTime()||!message())return '';const msg=message();return `<div data-home="lambda-alert" class="hm-card"><div class="dash-h"><span>🔔 Registro pendiente</span></div><p class="ns-note">${esc(msg.body)}</p><button class="ns-btn" type="button" onclick="lambdaCheckIn()">Revisar hábitos</button></div>`;}
function paint(){if(curTab==='home'&&!inFocus&&!rmSheet){const host=document.getElementById('tab-home');const old=host.querySelector('[data-home="lambda-alert"]');const html=banner();if(old){if(html)old.outerHTML=html;else old.remove();}else if(html)(host.querySelector('[data-home="daily"]')||host.firstElementChild)?.insertAdjacentHTML('afterend',html);}}
function checkIn(){if(inFocus)leaveFocus();if(rmSheet)rmHide();setTab('habits');openFocus();focusPane='hab';drawFocus();}
function handleNotification(){const owner=nativeStore.getItem(OWNER);if(owner&&owner!==pid&&readProfiles()[owner]){enterProfile(owner);return;}checkIn();}
function open(){const q=betaPanel('Avisos · Lambda',`
 <p class="ns-note">Recordatorios experimentales de esta edición, privados por perfil. Activarlos no modifica XP ni rachas.</p>
 <label class="ed-chk"><input id="lr-on" type="checkbox" ${cfg.enabled?'checked':''}> Activar avisos</label>
 <label class="ed-f"><span>Horario del recordatorio (hora del dispositivo)</span><input id="lr-time" type="time" value="${esc(cfg.time)}"></label>
 <label class="ed-chk"><input id="lr-streak" type="checkbox" ${cfg.streak?'checked':''}> Rachas diarias en peligro</label>
 <label class="ed-chk"><input id="lr-weekly" type="checkbox" ${cfg.weekly?'checked':''}> Cuota semanal en riesgo</label>
 <label class="ed-chk"><input id="lr-daily" type="checkbox" ${cfg.daily?'checked':''}> Cierre diario y recordatorio de registro</label>
 <label class="ed-f"><span>Tono</span><select id="lr-tone"><option value="motivation">Motivador</option><option value="direct">Directo</option><option value="rpg">RPG</option></select></label>
 <label class="ed-chk"><input id="lr-private" type="checkbox" ${cfg.private?'checked':''}> Ocultar nombres de hábitos en el aviso</label>
 <p class="ns-note">Un aviso agrupado por día. Respeta descansos y pausas. Sin servicio push conectado, solo funciona mientras Lambda esté abierta; no promete avisos al cerrar la app.</p>
 <button class="ns-btn" id="lr-save">Guardar ajustes</button><button class="ed-add" id="lr-test">Probar notificación del celular</button>
 <details class="hm-card" ${paired()?'open':''}><summary>Notificaciones con Lambda cerrada</summary><p class="ns-note">Requiere un servicio privado HTTPS de Lambda. La suscripción y los próximos avisos se envían al servicio que elijas; no se envía tu historial ni tu cuenta de Google. Los próximos días reciben mensajes genéricos hasta que vuelvas a abrir la app.</p>
 <label class="ed-f"><span>URL del servicio HTTPS</span><input id="lr-endpoint" type="url" value="${esc(cfg.endpoint)}" placeholder="https://mi-servicio.example"></label>
 <label class="ed-f"><span>Código privado</span><input id="lr-token" type="password" value="${esc(cfg.token)}" autocomplete="off"></label>
 <button class="ns-btn" id="lr-pair">${paired()?'Reconectar servicio':'Conectar servicio privado'}</button>${paired()?'<button class="ed-add" id="lr-remote-test">Probar push desde el servidor</button><button class="ed-danger" id="lr-stop">Desconectar y cancelar avisos</button>':''}</details><p class="ed-msg" role="status" id="lr-status">${esc(status|| (paired()?'Servicio configurado.':'Sin servicio conectado.'))}</p>`);
 q('#lr-tone').value=cfg.tone;
 const msg=t=>{status=t;const el=q('#lr-status');if(el)el.textContent=t;};
 const collect=()=>{const time=q('#lr-time').value;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Elegí una hora válida.');Object.assign(cfg,{enabled:q('#lr-on').checked,time,streak:q('#lr-streak').checked,weekly:q('#lr-weekly').checked,daily:q('#lr-daily').checked,tone:q('#lr-tone').value,private:q('#lr-private').checked});save();lastSent='';changed();};
 const run=(id,fn)=>{const b=q(id);if(b)b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){msg(e.message)}finally{b.disabled=false}}};
 run('#lr-save',async()=>{collect();await sync();msg(paired()?status:'Ajustes guardados. Avisos locales mientras la app esté abierta.');check();});
 run('#lr-test',async()=>{await nativeTest();msg('Notificación de prueba enviada al dispositivo.');});
 run('#lr-pair',async()=>{collect();const previous={endpoint:cfg.endpoint,token:cfg.token};const newURL=q('#lr-endpoint').value.trim(),newToken=q('#lr-token').value.trim();if(paired()&&(newURL!==cfg.endpoint||newToken!==cfg.token))throw Error('Desconectá el servicio antes de cambiar su URL o código.');cfg.endpoint=newURL;cfg.token=newToken;try{await pair();save();open()}catch(e){Object.assign(cfg,previous);throw e}});
 run('#lr-remote-test',async()=>{await call('/v1/test','POST');msg('El servidor aceptó el envío de prueba.');});
 run('#lr-stop',async()=>{await disconnect();open();});
}
window.lambdaRemindersOpen=open;window.lambdaReminderChanged=changed;window.lambdaReminderBanner=banner;window.lambdaCheckIn=checkIn;
window.lambdaBeforeReset=async()=>{if(paired())await disconnect();cfg={...defaults};save();};
loaded=true;paint();check();void sync();setInterval(()=>{if(!document.hidden){check();void sync();}},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();void sync();}});window.addEventListener('online',()=>{lastSent='';void sync();});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='lambda-checkin')handleNotification();});
if(new URLSearchParams(location.search).get('lambda')==='checkin'){
 const u=new URL(location.href);const owner=nativeStore.getItem(OWNER);if(!owner||owner===pid||!readProfiles()[owner]){u.searchParams.delete('lambda');history.replaceState(null,'',u.href);}
 setTimeout(handleNotification,150);
}
})();
