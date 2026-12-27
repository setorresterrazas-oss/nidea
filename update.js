/* Identity updater — checks public version metadata and the application page on the same origin.
   No account, profile or activity data is sent. */
(()=>{
 const script=document.currentScript
 const build=Number(script.dataset.build),channel=script.dataset.channel
 const requested=Number(new URL(location.href).searchParams.get('identity_update'))||0
 const versionURL=new URL('version.json',script.src)
 const el=id=>document.getElementById(id)
 const banner=el('identityUpdateNotice'),status=el('identityUpdateStatus'),apply=el('identityApplyUpdate'),later=el('identityUpdateLater'),check=el('identityCheckUpdate')
 let newest=null,lastCheck=0,busy=false,dismissed=0
 const valid=v=>v&&v.channel===channel&&Number.isSafeInteger(v.build)&&v.build>0&&typeof v.version==='string'&&/^\d+(\.\d+){1,2}$/.test(v.version)
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
 const migrationKey='identity.brandUpdateNotice.2026-12'
 const showBrand=()=>{try{return installed&&localStorage.getItem(migrationKey)!=='seen'}catch{return false}}
 function brandNotice(){
  if(!showBrand())return
  banner.hidden=false
  el('identityUpdateTitle').textContent='Identity tiene una nueva imagen'
  status.textContent='Si aún ves el icono anterior en Android, cerrá la app y dejá el teléfono cargando con Wi-Fi. El cambio puede tardar. Conservá los datos del sitio.'
  apply.hidden=true
  later.textContent='Entendido'
 }
 function available(v,manual){
  if(!valid(v)||v.build<=build)return false
  if(requested>=v.build&&!manual){
   if(dismissed===v.build)return true
   banner.hidden=false;apply.hidden=true;later.textContent='Cerrar'
   el('identityUpdateTitle').textContent='La actualización quedó pendiente'
   status.textContent='Seguís en la versión '+document.title.split('λ ').pop().split(' —')[0]+'. Volvé a buscar actualizaciones con conexión. No borres los datos del sitio.'
   dismissed=v.build
   return true
  }
  newest=v
  if(v.build===dismissed&&!manual)return true
  banner.hidden=false
  el('identityUpdateTitle').textContent='Hay una nueva versión de Identity'
  status.textContent='Versión '+v.version+' disponible. Guardá los cambios que estés editando antes de actualizar. Tu historial y tus perfiles se conservan.'
  apply.hidden=false
  later.textContent='Más tarde'
  return true
 }
 async function verify(manual=false){
  if(busy||(!manual&&Date.now()-lastCheck<30000))return
  busy=true;lastCheck=Date.now()
  if(manual){banner.hidden=false;el('identityUpdateTitle').textContent='Comprobando actualizaciones…';status.textContent='';apply.hidden=true;later.textContent='Cerrar'}
  try{
   const url=new URL(versionURL);url.searchParams.set('t',String(Date.now()))
   const r=await fetch(url,{cache:'no-store',credentials:'same-origin'})
   if(!r.ok)throw Error('offline')
   const v=await r.json()
   if(!valid(v))throw Error('invalid')
   if(v.build<=build){newest=null;if(!apply.hidden)banner.hidden=true}
   if(!available(v,manual)&&manual){
    banner.hidden=false;el('identityUpdateTitle').textContent='Identity está al día'
    status.textContent='Usás la versión '+document.title.split('λ ').pop().split(' —')[0]+'. En Android, si sigue el icono anterior, cerrá la app y dejá el teléfono cargando con Wi-Fi. No borres los datos del sitio.'
    apply.hidden=true;later.textContent='Cerrar'
   }
  }catch{if(manual){banner.hidden=false;el('identityUpdateTitle').textContent='No pudimos comprobar la versión';status.textContent='Revisá tu conexión y volvé a intentarlo.';apply.hidden=true;later.textContent='Cerrar'}}
  finally{busy=false}
 }
 later.onclick=()=>{if(newest)dismissed=newest.build;try{localStorage.setItem(migrationKey,'seen')}catch{};banner.hidden=true}
 check.onclick=()=>{verify(true);banner.scrollIntoView({block:'nearest'})}
 apply.onclick=async()=>{
  if(!newest)return
  apply.disabled=true;status.textContent='Actualizando…'
  const target=newest.build
  try{
   const dest=new URL('index.html',script.src)
   dest.search=location.search
   dest.hash=location.hash
   dest.searchParams.set('identity_update',String(target))
   const [page]=await Promise.all([
    fetch(dest.href,{cache:'no-store',credentials:'same-origin'}),
    navigator.serviceWorker?.getRegistration().then(reg=>reg?.update()).catch(()=>{})
   ])
   if(!page.ok||Number((await page.text()).match(/data-build="(\d+)" data-channel="lambda"/)?.[1]||0)<target)throw Error('pending')
   location.replace(dest.href)
  }catch{
   apply.disabled=false;apply.hidden=true;later.textContent='Cerrar'
   el('identityUpdateTitle').textContent='Actualización pendiente'
   status.textContent='No se pudo verificar la nueva versión. Seguí usando esta y volvé a buscar actualizaciones más tarde.'
  }
 }
 // Remove our temporary navigation parameter without changing the installed start URL.
 try{const url=new URL(location.href);if(url.searchParams.has('identity_update')){url.searchParams.delete('identity_update');history.replaceState(history.state,'',url.href)}}catch{}
 brandNotice()
 verify()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)verify()})
 window.addEventListener('focus',()=>verify())
 window.addEventListener('online',()=>verify())
 window.addEventListener('pageshow',()=>verify())
 setInterval(()=>{if(!document.hidden)verify()},300000)
})()
