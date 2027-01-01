;(()=>{
 const key='identity.install.snooze'
 const standalone=matchMedia('(display-mode: standalone)')
 let deferred, installed=standalone.matches||navigator.standalone===true
 const ua=navigator.userAgent
 const embedded=/Instagram|FBAN|FBAV|; wv\)/i.test(ua)
 const apple=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const url='https://setorresterrazas-oss.github.io/nidea/beta/'
 let until=0
 try{until=Number(localStorage.getItem(key))||0}catch{}
 const offers=new Set()
 function dismiss(){
   until=Date.now()+7*86400000
   try{localStorage.setItem(key,String(until))}catch{}
   for(const o of offers)o.remove()
   offers.clear()
 }
 function done(){
   installed=true
   deferred=null
   for(const o of offers)o.remove()
   offers.clear()
   document.getElementById('install-guide')?.close()
 }
 window.addEventListener('beforeinstallprompt',event=>{
   if(installed||!event.prompt)return
   event.preventDefault()
   deferred=event
 })
 window.addEventListener('appinstalled',done)
 standalone.addEventListener?.('change',e=>{if(e.matches)done()})
 function guide(){
   const dialog=document.getElementById('install-guide')
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
 }
 async function install(){
   if(installed||!deferred)return guide()
   const prompt=deferred
   deferred=null
   try{
     const result=await prompt.prompt()||await prompt.userChoice
     if(result?.outcome==='accepted'||result?.outcome==='dismissed')dismiss()
     else if(!installed)guide()
   }catch{if(!installed)guide()}
 }
 function offer(anchor){
   if(installed||until>Date.now())return
   for(const o of offers)if(!o.isConnected)offers.delete(o)
   const bar=document.createElement('aside')
   bar.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px auto;max-width:480px;padding:9px 10px;border:1px solid var(--border2,#917447);border-radius:15px;background:var(--bg2,#251e15);color:var(--text,#fff)'
   bar.innerHTML='<span style="width:100%;text-align:center;font:500 13px/1.4 system-ui"></span><button type="button" style="font:650 14px system-ui;min-height:44px;width:auto;padding:8px 15px;background:#f2ce8a;color:#241809;border:none;border-radius:12px;margin:0">Instalar Identity</button><button type="button" style="font:500 13px system-ui;min-height:44px;width:auto;margin:0;background:transparent;color:inherit;border:none;padding:8px">Ahora no</button>'
   bar.firstElementChild.textContent=embedded?'Abrí en tu navegador antes de empezar.':'Tené tu reto a mano en la pantalla de inicio.'
   bar.children[1].onclick=install
   bar.children[2].onclick=dismiss
   anchor.after(bar)
   offers.add(bar)
 }
 window.identityInstall={offer}
 document.addEventListener('DOMContentLoaded',()=>{
   const d=document.getElementById('install-guide')
   const intro=d.querySelector('p')
   intro.textContent=installed?'Ya estás usando Identity como app.':(embedded?'En el menú ⋯ elegí Abrir en '+(apple?'Safari':'Chrome')+'. ':'')+'Tu progreso se guarda en este navegador. Si vas a cambiar de navegador o instalar la app, hacelo antes de empezar o guardá una copia desde Tus datos.'
   if(apple){const h=d.querySelectorAll('h3')[1];intro.after(h,h.nextElementSibling)}
   if(embedded){
     const copy=document.createElement('button')
     copy.className='ns-btn'
     copy.textContent='Copiar enlace para instalar'
     copy.onclick=async()=>{
       try{await navigator.clipboard.writeText(url);copy.textContent='Enlace copiado'}
       catch{const input=document.createElement('input');input.readOnly=true;input.value=url;input.style.width='100%';copy.replaceWith(input);input.select()}
     }
     intro.after(copy)
   }
   offer(document.getElementById('journey'))
   document.addEventListener('click',e=>{
     if(!e.target.closest('[data-go="install"]'))return
     e.stopImmediatePropagation()
     install()
   },true)
 })
})()
