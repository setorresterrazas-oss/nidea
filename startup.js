/* The visual launch is bounded; no data reads or writes or network awaits. */
(()=>{
 const splash=document.getElementById('identitySplash')
 if(!splash)return
 const started=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const min=reduced?250:560,fade=reduced?0:240
 window.identitySplashDone=new Promise(resolve=>{
  let finished=false
  const finish=()=>{
   if(finished)return
   finished=true
   const remaining=Math.max(0,min-(performance.now()-started))
   setTimeout(()=>{splash.classList.add('isReady');setTimeout(()=>{splash.remove();resolve()},fade)},remaining)
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',finish,{once:true})
  else finish()
  setTimeout(finish,2400)
 })
})()
