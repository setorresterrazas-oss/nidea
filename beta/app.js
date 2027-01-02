const markStyles=['Summit','Pulse','Constellation']
const markSwatches=['89bde0','56b6ec','769aff','9694ed','bb9cea','d498e3','db97ba','f18fa2','ed8675','edab77','dfbb76','d6ce82','b5cd79','80cd8a','65c39f','8acbbb','50caca','84c9d9','d6d9de','a8b1c3','698ca6','9874b7','ad6072','508975'].map(x=>'#'+x)
function markName(k,marks=GSTATE.cfg.identityMarks){
 return markStyles.includes(marks?.[k])?marks[k]:markStyles[['c','a','t'].indexOf(k)]||'Summit'
}
function markStage(xp){
 return xp>=ID_RANKS[5].m?2:xp>=ID_RANKS[2].m?1:0
}
// La silueta conserva el rango total. El contorno solo lee la constancia actual.
const lmSteps=[0,5,35,75,165,330,500,750,1250,1900]
function lmGrowth(d){
 const xp=Math.max(0,Number(d)||0)
 const next=lmSteps.findIndex(x=>x>xp)
 if(next<0)return {xp,level:lmSteps.length-1,percent:100,left:0}
 const level=next-1,part=(xp-lmSteps[level])/(lmSteps[next]-lmSteps[level])
 return {xp,level,percent:100*(level+part)/(lmSteps.length-1),left:lmSteps[next]-d}
}
function lmEtch(name,d){
 const {percent,level}=lmGrowth(d)
 if(!percent)return ''
 const track=name==='Pulse'?'M31 67C5 65 -9 39 1 16Q4 9 13 5':
  name==='Constellation'?'M31 67L12 60L-2 42L-2 21L11 6':'M31 67L0 51V14L22 1'
 const side=`<path d="${track}" pathLength="100" stroke-dasharray="${percent.toFixed(3)} 105"/>`
 const dots=name==='Constellation'?[[12,60,3],[-2,42,5],[-2,21,8],[11,6,9]]:[]
 const detail=side+dots.filter(x=>level>=x[2]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.9" fill="currentColor" stroke="none"/>`).join('')
 return `<g class="lmEtch" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${1.1+level*.065}" opacity="${.52+level*.045}">${detail}<g transform="translate(64 0) scale(-1 1)">${detail}</g></g>`
}
function lmReadout(d){
 const {level,percent,left}=lmGrowth(d)
 return `<div class="lmGrowth"><div><b>Constancia · ${level}/${lmSteps.length-1}</b><span>${d} Discipline XP</span></div><div class="lmRule" aria-hidden="true"><i style="width:${percent}%"></i></div><small>${left?'El contorno crece con tu práctica. '+(left===1?'Falta 1 XP':'Faltan '+left+' XP')+' para el próximo trazo.':'Contorno completo. Tu constancia sigue sumando XP.'}</small></div>`
}
// Insignias calculadas sobre el saldo de Progress XP de cada identidad.
const lmAwards=[50,400,2100]
function lmCount(p){return lmAwards.filter(x=>p>=x).length}
function lmBadges(name,p){
 const count=lmCount(p)
 if(!count)return ''
 const icon=name==='Pulse'?'<path d="M0 -5C-1 -2 -5 0 -3 3C0 7 6 2 0 -5Z"/>':
  name==='Constellation'?'<path d="M0 -5L1.6 -1.6L5 0L1.6 1.6L0 5L-1.6 1.6L-5 0L-1.6 -1.6Z"/>':'<path d="M-5 3L0 -4L5 3Z"/>'
 return '<g class="lmGold lmAwards" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">'+Array.from({length:count},(_,i)=>`<g transform="translate(${32+16*(i-(count-1)/2)} 77)">${icon}</g>`).join('')+'</g>'
}
function lmAwardInfo(p){
 const n=lmCount(p),left=lmAwards[n]-p
 return `<div class="lmGrowth lmAwardInfo"><div><b>Insignias · ${n}/${lmAwards.length}</b><span>${p} Progress XP</span></div><small>${n===lmAwards.length?'Conseguiste las tres insignias doradas.':(left===1?'Falta 1 XP':'Faltan '+left+' XP')+' para la próxima insignia dorada.'}</small></div>`
}
function markSVG(name,stage,d=0,p=0){
 const mid=stage>0,high=stage===2
 let line,gold='',lights
 if(name==='Pulse'){
  line='M30 56C4 40 48 28 35 6C60 32 21 35 30 56'
  if(mid)line+=' M30 56C27 39 57 38 44 20'
  if(stage===1)line+=' M19 34C-8 58 70 32 54 25Q51 23 48 24'
  if(high){
   line+=' M34 53Q63 42 50 29 M23 13C7 18 3 39 16 49 M46 12Q68 28 51 47'
   gold='M17 52L25 56M39 56L47 52'
  }
  lights=high?[[35,6],[13,20],[50,29],[51,47]]:mid?[[35,6],[54,25],[26,41]]:[[35,6]]
 }else if(name==='Constellation'){
  line=mid?'M11 28L30 12L52 24L43 41L22 49Z M11 28Q37 40 52 24':'M46 15L13 30L31 47'
  const nodes=mid?[[11,28],[30,12],[52,24],[43,41],[22,49]]:[[46,15],[13,30],[31,47]]
  if(high){
   line+=' M30 12L31 31L52 24M22 49L31 31L43 41M11 28L31 31 M6 43C-1 29 57 5 59 20S13 59 6 43Z'
   nodes.push([31,31])
  }
  line+=nodes.map(([x,y])=>' M'+(x-2.7)+' '+y+'a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0').join('')
  lights=high?[[30,9],[11,25],[31,31],[43,44]]:mid?[[30,9],[52,21],[22,46]]:[[46,15]]
 }else{
  line=mid?'M5 46L17 27L21 33M12 47L32 15L52 47L32 29L12 47M32 15V29M43 33L47 27L59 46':'M8 51L32 12L56 51L35 33L38 43'
  if(high){line+=' M7 33V18L32 4L57 18V33M7 43V47L32 61L57 47V43';gold='M22 50L32 55L42 50'}
  lights=high?[[32,4],[17,27],[47,27],[32,29]]:mid?[[32,15],[17,27],[47,27]]:[[20,31.5]]
 }
 // Usar un tramo continuo del propio dibujo evita saltos entre subtrazos.
 const routes=line.split(/(?=M)/).map(part=>part.trim())
 const route=name==='Summit'&&mid?routes[1]:routes[0]
 const sweep=`<g class="lmSweep">${['lmAura','lmTrail','lmPoint'].map(cls=>`<path class="${cls}" d="${route}" pathLength="100"/>`).join('')}</g>`
 const star=(x,y,r,g=false)=>`<g transform="translate(${x} ${y})" fill="currentColor" ${g?'class="lmGold"':''}><circle r="${r*.65}" class="lmHalo"/><path transform="scale(${r/4})" d="M0 -5Q.55 -.55 4 0Q.55 .55 0 5Q-.55 .55 -4 0Q-.55 -.55 0 -5"/></g>`
 return `<svg class="lmMark lm${stage}" viewBox="-5 -5 74 90" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${line}"/><path class="lmGold" d="${gold}"/></g>${lmEtch(name,d)}${sweep}${lights.map(([x,y])=>star(x,y,[2.5,3.1,3.5][stage])).join('')}${high?star(32,name==='Pulse'?57:name==='Summit'?10:5,4,true):''}${lmBadges(name,p)}</svg>`
}
function thetaStart(){
 const box=document.getElementById('idTrial'),root=box.firstElementChild.shadowRoot||box.firstElementChild.attachShadow({mode:'open'})
 box.oncancel=e=>e.preventDefault()
 root.innerHTML=`<style>
main.inside .metricsChoice{border:1px solid var(--border2);border-radius:14px;padding:10px;margin:10px 0;font:14px/1.4 system-ui}
main.inside .metricsChoice small{font-size:13px;display:block;margin:4px 0;color:var(--text)}
main.inside .metricsChoice div{display:flex;gap:7px}
main.inside .metricsChoice button.lite{width:auto;flex:1;min-height:44px;font-size:14px;padding:6px;margin:0;text-align:center}
*{box-sizing:border-box}:host{margin:0;background:#050608;color:#fcf6e9;font:16px/1.48 system-ui;--gold:#ffcf77}main{max-width:460px;margin:auto;padding:0 18px 14px;min-height:100%;display:flex;flex-direction:column;background:radial-gradient(ellipse at 100% 0,#191924,transparent 55%),#0b0b10}header,.row,.badge{display:flex;align-items:center;gap:10px}header{justify-content:space-between;font:24px Georgia;color:var(--gold)}small,p{color:#babac6}small{font:13px/1.45 system-ui}h1{font:36px/1.09 Georgia;letter-spacing:-1px;margin:18px 0}h2{font:23px Georgia}button,input,textarea{display:block;border:1px solid #393943;color:inherit;background:#15151c;border-radius:15px;text-align:left;width:100%;font:inherit;padding:14px;margin:10px 0;cursor:pointer;min-height:48px}textarea,input{background:#07070b;cursor:text;resize:vertical}button:hover,button:focus-visible,input:focus,textarea:focus,.sel{outline:1px solid var(--ink);border-color:var(--ink)}.go{background:var(--gold);color:#170f04;text-align:center;font-weight:700}.lite{background:none;border:0;text-align:center;color:#ddd;font-size:14px}.row button{flex:1;padding:9px;text-align:center}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.grid button{margin:0;padding:10px;font-size:15px}.card,.badge{background:#16161f;border-radius:16px;padding:16px;margin:12px 0}.badge{color:var(--ink);font:22px Georgia;overflow-wrap:anywhere;padding:6px 12px}.badge button{width:auto;margin-left:auto}.tag,label{color:var(--gold);font-size:13px;letter-spacing:.04em}label{display:block;margin:15px 0}label input,label textarea{font-size:16px;color:white;letter-spacing:normal}svg{color:var(--ink);width:62px;flex:none;display:block;filter:drop-shadow(0 0 5px currentColor)}.hero svg{width:130px;margin:auto}.lmHalo{opacity:.3}.lmGold{color:var(--gold)}.lmSweep{stroke-dasharray:2 110;opacity:0}.lmTrail{stroke-width:3}.lmAura{opacity:.25;stroke-width:5}.lmPoint{stroke:white}.dot{height:30px;width:30px;display:block;margin:auto;border-radius:50%;color:#17151e;font-weight:bold}.line{border-left:1px solid var(--ink);margin:20px 8px;padding-left:20px}.node{margin:16px 0;position:relative;overflow-wrap:anywhere}.node:before{content:"";width:9px;height:9px;background:var(--ink);border-radius:100%;position:absolute;left:-25px;top:7px}.node small{display:block;color:var(--ink)}progress{width:100%;height:5px;accent-color:var(--gold);margin:18px 0}section{flex:1;overflow-wrap:anywhere}footer{text-align:center}button:disabled{opacity:.42}
@media(prefers-reduced-motion:no-preference){section{animation:up .32s ease-out}.lmSweep{animation:spark 5s infinite}button:nth-child(2) .lmSweep{animation-delay:1s}button:nth-child(3) .lmSweep{animation-delay:2s}@keyframes up{from{opacity:.1;transform:translateY(9px)}}@keyframes spark{0%,48%,100%{opacity:0}12%,35%{opacity:1}48%{stroke-dashoffset:-100}}}

main{display:flex;flex-direction:column}
header{position:sticky;top:0;background:#101017;z-index:2;padding: max(6px,env(safe-area-inset-top)) 0 5px;gap:4px}
header button{margin:0;width:auto;font-size:14px;padding:6px;min-height:44px;background:transparent;border:0;color:#f7dfb1;font-family:system-ui}
header small{font-size:12px}
h1{font-size:clamp(29px,8vw,36px);outline:none}
progress{margin:8px 0 14px}
.lmSweep{fill:none;stroke:currentColor;stroke-linecap:round}
svg{filter:drop-shadow(0 0 4px color-mix(in srgb,currentColor 45%,transparent))}
.row button{min-width:0;padding:8px 0}
footer{padding-bottom:env(safe-area-inset-bottom)}
button{overflow-wrap:anywhere}
.badge{display:grid;grid-template-columns:auto 1fr auto}
.badge button{padding:4px}
.evo{display:flex;justify-content:space-around;align-items:center;color:var(--gold)}
.evo svg{width:24%}
details{padding:10px 0}summary{color:var(--gold);cursor:pointer}
.mini{font-size:14px;margin:4px 0}
.thread{width:100%;height:70px;color:var(--ink)}
.thread circle{fill:var(--gold)}
.emblem{font:21px Georgia;text-align:left}
.emblem svg{width:54px}
.birth{display:flex;align-items:center;gap:10px;font:24px Georgia;color:var(--ink)}
.birth svg{width:85px}
.birth button{margin-left:auto;width:auto}
@media(prefers-reduced-motion:no-preference){
.thread path,.emblem svg>g:first-child>path{stroke-dasharray:430;animation:trace 1.45s ease-out calc(var(--i,0)*.14s) backwards}
.thread circle{animation:light .75s ease-out calc(var(--i)*.22s) backwards}
.birth svg{animation:light 1.45s ease-out}
.evo svg{animation:up .5s ease-out backwards}
.evo svg:nth-child(2){animation-delay:.18s}
.evo svg:nth-child(3){animation-delay:.36s}
@keyframes trace{from{stroke-dashoffset:430}to{stroke-dashoffset:0}}
@keyframes light{0%{opacity:.3}47%{opacity:1;filter:drop-shadow(0 0 6px currentColor) drop-shadow(0 0 12px var(--gold))}}
}
:host{display:block;min-height:100%;background:transparent}
main{min-height:min(100dvh,880px)}
main.inside{background:var(--bg);color:var(--text);--gold:var(--accent)}
.inside header{background:var(--bg);color:var(--gold)}
.inside :is(small,p,.lite,header button){color:var(--muted)}
.inside :is(.card,.badge,button,input){background:var(--bg2);color:var(--text);border-color:var(--border3)}
.inside :is(.lite,header button){background:transparent;color:var(--text)}
.inside .go{background:var(--gold);color:var(--on-key)}
.inside .badge,.inside .node small,.inside .lmMark{color:var(--ink)}
.inside .sel{border-color:var(--ink)}
.inside .birth{display:grid}
main.home{padding-inline:clamp(12px,4vw,20px);background:radial-gradient(ellipse at 95% 20%,color-mix(in srgb,var(--ink) 6%,transparent),transparent 45%),var(--bg)}
.home header{flex-wrap:wrap}
.home strong{font:25px Georgia;color:var(--text)}
.home strong i{color:var(--gold);font-style:normal}
.home header button{font-size:13px}
.home nav{display:flex;justify-content:space-between;width:100%;border-bottom:1px solid var(--border2)}
.home nav button{background:none;border-radius:0;padding:0 1px;white-space:nowrap;font:500 clamp(11px,3vw,14px) system-ui;margin:0;width:auto;color:var(--muted)}
.home nav button[aria-current]{color:var(--gold);border-bottom:2px solid var(--gold)}
.home h1{font-size:clamp(28px,7.7vw,36px);margin:16px 0;letter-spacing:-.8px}
.home .emblemCard{background:radial-gradient(ellipse at 50% 25%,color-mix(in srgb,var(--ink) 11%,transparent),transparent 62%),var(--bg2);padding:10px 14px 14px;border:1px solid var(--border3);border-radius:20px;text-align:center}
.home .emblemCard svg{width:clamp(65px,12dvh,105px);margin:auto}
.home .emblemCard b{font:28px Georgia;display:block;margin:-8px 0 12px}
.home .meters{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--border2);padding-top:10px;font:20px Georgia}
.meters small{display:block;font:13px system-ui;margin-bottom:3px}
.meters span+span{border-left:1px solid var(--border2)}
.hint{margin:18px 2px 14px;position:relative;padding-left:26px}
.hint:before{content:'✦';position:absolute;left:0;color:var(--gold);font-size:22px}
.hint b{font:21px Georgia}
.hint p{margin:4px 0;font-size:15px}
.home .card{border:1px solid var(--border2);margin:0;padding:14px 16px}
.home .card h2{margin:0 0 8px}
.home .card button{margin-bottom:0}
.home footer{margin-top:8px}
.home .links{display:flex;justify-content:space-between}
.home .links button{padding:5px 0;margin:0;width:auto}
@media(prefers-reduced-motion:no-preference){
.home .emblemCard .lmMark{animation:light 1.3s .44s ease-out}
.home .hint{animation:up .55s .55s backwards}
.home .card .go{animation:invite 2s .9s ease-out}
@keyframes invite{50%{box-shadow:0 0 16px color-mix(in srgb,var(--gold) 38%,transparent)}}
}
.home h1{text-wrap:balance}
.home .hint svg{position:absolute;right:10px;top:8px;width:32px;color:var(--gold);pointer-events:none;filter:none}
.home .hint{padding-right:32px}
.home section{flex:none}
@media(max-height:730px){
 .home h1{font-size:26px;margin:10px 0}
 .home .emblemCard svg{width:60px}
 .home .emblemCard b{font-size:24px;margin-bottom:6px}
 .home .emblemCard{padding-block:5px 9px}
 .home .hint{margin:10px 0}
 .home .card{padding-block:9px}
 .home .card button{padding:11px}
}
@media(prefers-reduced-motion:no-preference){
 .home .hint path{stroke-dasharray:430;animation:trace 1.2s .55s backwards}
 .home.arriving header,.home.arriving h1,.home.arriving .meters,.home.arriving .emblemCard b{animation:up .6s .12s backwards}
}
main.inside select{display:block;width:100%;min-height:44px;border-radius:12px;border:1px solid var(--border3);background:var(--bg2);color:var(--text);font:16px system-ui;padding:8px;margin-top:6px}
main.inside .tag,main.inside label{color:var(--gold)}
main.inside input{color:var(--text)}
main.inside header{background:var(--bg)}
</style><main></main>`
 box.showModal()
const tourRoutes=[
 {problem:'Dejo lo importante para después',tool:'Concentración',title:'Empecemos por una acción pequeña',question:'¿Qué te frena al momento de empezar?',options:[
  ['No sé por dónde arrancar','En Concentración, elegí una acción de dos minutos. Si vas a estudiar, probá con leer la primera consigna.'],
  ['Siempre aparece algo más urgente','En Tu día, reservá diez minutos para tu prioridad antes de llenar el resto de la agenda.'],
 ],help:'En <b>Concentración</b> vas a elegir una primera acción y reservarle un rato. Por ejemplo, si venís postergando estudiar, podés empezar por leer la primera consigna.',result:'Cuando te cueste arrancar, abrí Concentración y dedicá dos minutos a la primera acción.'},
 {problem:'Tengo demasiados pendientes',tool:'Tu día',title:'Elijamos qué merece tu tiempo hoy',question:'¿Qué hace que se te acumulen los pendientes?',options:[
  ['Me cuesta decidir qué va primero','Elegí una tarea que acerque un objetivo y ponela primero en Tu día. Dejá el resto para revisarlo después.'],
  ['Armo un plan, pero el día cambia','Reservá un bloque corto en Tu día. Si aparece un imprevisto, mové el bloque a otro horario que sí puedas cumplir.'],
 ],help:'En <b>Tu día</b> vas a ver qué tenés previsto y elegir qué hacer primero. Podés reservarle un horario a esa acción y moverlo si cambia tu día.',result:'En Tu día podés mover una actividad de hora sin cambiar la fecha límite del objetivo.'},
 {problem:'Empiezo y después abandono',tool:'Hábitos',title:'Busquemos un ritmo que puedas sostener',question:'¿En qué momento solés perder el ritmo?',options:[
  ['El hábito me exige demasiado','Reducí el hábito a una versión fácil de repetir. Diez páginas pueden convertirse en una sola y podés registrar esa versión en Hábitos.'],
  ['Si paso un día sin hacerlo, me cuesta retomar','Elegí la próxima ocasión realista para repetir el hábito. Registrá ese día en Hábitos y retomá desde ahí.'],
 ],help:'En <b>Hábitos</b> vas a registrar una acción corta que puedas repetir. Si el ritmo te queda grande, podés ajustar la frecuencia y retomar con tu historial.',result:'Si perdés el ritmo, ajustá la frecuencia en Gestionar → Hábitos. Podés retomar sin empezar de cero.'},
 {problem:'Me esfuerzo y no veo avances',tool:'Road map',title:'Hagamos visible tu avance',question:'¿Qué te cuesta ver de tu progreso?',options:[
  ['Mi meta está demasiado lejos','En Road map, elegí un hito que puedas alcanzar pronto. Si querés correr 5 km, probá primero con completar 1 km.'],
  ['Hago cosas, pero no sé si me acercan a mi meta','Elegí una evidencia concreta para tu próximo hito. Si estudiás para un parcial, resolver un simulacro te da algo que podés revisar.'],
 ],help:'En <b>Road map</b> vas a definir un hito que te muestre cuánto avanzaste. Por ejemplo, si querés correr 5 km, completar el primer kilómetro ya te da una señal concreta.',result:'Si un hito te queda lejos, dividilo en misiones más pequeñas en el Road map.'}
]
const fastExamples=[
 ['Lectura','Lector','Leer 12 libros este año','Leer las primeras 10 páginas','Leer 10 páginas'],
 ['Estudio','Estudiante','Aprobar el próximo parcial','Repasar una consigna','Estudiar 15 minutos'],
 ['Deporte','Deportista constante','Completar una carrera de 5 km','Caminar cinco minutos','Caminar 10 minutos'],
 ['Carrera profesional','Profesional activo','Completar una certificación','Elegir el primer curso','Aprender 15 minutos'],
 ['Idiomas','Aprendiz de idiomas','Mantener una conversación en otro idioma','Elegir un tema de conversación','Practicar 10 minutos'],
 ['Emprendimiento','Emprendedor','Validar una idea de negocio','Escribir el problema que quiero resolver','Investigar 10 minutos'],
 ['Creatividad','Artista constante','Terminar una pieza creativa','Hacer un primer boceto','Crear 10 minutos'],
 ['Organización','Persona organizada','Organizar mi semana','Elegir tres prioridades','Planificar 5 minutos']
]
const app=root.querySelector('main'),styles=['Summit','Pulse','Constellation'],colors=['#89d8fe','#ff98c3','#8fe5be','#ffda80','#c99af8','#ff987f']
fastExamples.unshift(['Economía','Economista','Publicar mi primer informe','Explicar un gráfico con mis palabras','Leer un artículo durante 10 minutos'])
let editing=null,practice=false,step=0,r=0,a=0,art=-1,c=-1,plan=['','','',''],freq='Cada día',challenge=false,past=[]
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(k,t,cl='')=>'<button data-key="'+k+'" class="'+cl+'">'+t+'</button>'
function render(keep=false){
 const theme=validSkin(GSTATE.cfg.appearance)
 app.className='inside'

 const route=tourRoutes[r],tip=route.options[a]?.[1]||route.help
 const ink=colors[c]||colors[art]||theme.colors[2]
 const colorsNow=theme.colors.slice()
 colorsNow[2]=ink
 const palette=skinTokens({...theme,colors:colorsNow}).v
 for(const k of ['bg','bg2','text','muted','border2','border3','on-key'])app.style.setProperty('--'+k,palette[k])
 app.style.setProperty('--accent',palette.gold)
 app.style.setProperty('--ink',step===2||step===3?palette['c-text']:palette.gold)
 const svg=(stage=0)=>markSVG(styles[art]||styles[0],stage)
 const [name,goal,mile,habit]=plan.map(esc)
 const badge='<div class="badge">'+svg()+'<span>'+name+'</span>'+(editing===null?btn('edit','Editar','lite'):'')+'</div>'
 const inputs=(i,t,ph)=>'<label>'+t+'<input data-id="'+i+'" maxlength="'+(i?70:22)+'" value="'+esc(plan[i])+'" placeholder="'+ph+'"></label>'
 const path='<div class="line"><div class="node"><small>Hoy · '+freq+'</small>'+habit+'</div><div class="node"><small>Primer hito</small>'+mile+'</div><div class="node"><small>Objetivo</small>'+goal+'</div></div>'
 const stages=['Encuesta','Encuesta','Emblema','Identidad','Hábito','Objetivo','Tu plan','Práctica','Identity 30','Inicio','Road map','Hábitos','Estadísticas','Revisión','Primera semana','Tu identidad']
 let title,body='',next='Continuar →',extra=''
 switch(step){
 case 0:title='¿Qué te está costando últimamente?';body='<p>Dos preguntas para elegir por dónde empezar. Después vas a crear tu plan, elegir una temporada y conocer el reto de 30 días.</p>'+tourRoutes.map((x,i)=>btn('r'+i,x.problem)).join('');next='';break
 case 1:title=route.question;body='<p>'+route.title+'.</p>'+route.options.map(([s],i)=>btn('a'+i,s)).join('')+btn('a2','Otra situación','lite');next='';break
 case 15:{
 const bridges=[
  [
   ['Si te cuesta arrancar, elegir quién querés ser te da una pregunta más fácil de responder. ¿Qué haría hoy esa persona durante dos minutos?','Si querés ser escritor, podés empezar con una sola frase. Ya sabés por dónde arrancar.'],
   ['Si siempre aparece algo urgente, lo que querés hacer puede quedar para después. Elegir quién querés ser te ayuda a decidir a qué reservarle tiempo hoy.','Si querés ser músico, quizá valga la pena guardar diez minutos para tocar antes de abrir los mensajes.'],
   ['Cuando venís postergando algo, pensar en quién querés ser puede ayudarte a encontrar un primer paso que tenga sentido para vos.','Si querés ser alguien que cuida sus vínculos, hoy podés empezar por escribirle a un amigo.']
  ],
  [
   ['Cuando todo parece igual de importante, elegir quién querés ser te da un criterio para ordenar tus pendientes. ¿Cuál de ellos te acerca más a esa persona?','Si querés ser un amigo más presente, devolver esa llamada puede ir primero.'],
   ['Si el día cambia, también puede cambiar tu plan. Tener claro quién querés ser te ayuda a decidir qué conservar y qué adaptar.','Si querés ser alguien activo y se canceló tu entrenamiento, una caminata corta sigue teniendo sentido.'],
   ['Con tantos pendientes, es fácil llenar el día y dejar de lado lo que te importa. Elegir quién querés ser te ayuda a hacerle lugar a una prioridad.','Si querés ser artista, podés reservar un rato para dibujar y dejar algo menos importante para mañana.']
  ],
  [
   ['Si tu hábito te exige demasiado, separar quién querés ser de cuánto hacés cada día te permite bajar la exigencia sin perder el rumbo.','Si querés ser lector, una página en un día difícil también cuenta.'],
   ['Cuando cuesta retomar, una racha cortada puede sentirse como empezar de cero. Por eso te proponemos elegir quién querés ser. Esa elección sigue en pie aunque ayer hayas hecho una pausa.','Si querés ser lector, hoy podés volver con una página. No tenés que recuperar las de ayer.'],
   ['Si solés abandonar, tener claro quién querés ser te da una razón para volver incluso cuando se te pasan las ganas del principio.','Si querés ser músico, volver a practicar un acorde después de una pausa también es parte del camino.']
  ],
  [
   ['Cuando tu meta queda lejos, elegir quién querés ser te ayuda a reconocer avances que ya podés ver antes de llegar.','Si querés ser corredor y tu meta son cinco kilómetros, completar el primero ya muestra un cambio.'],
   ['Si hacés muchas cosas y dudás de si te acercan a tu meta, pensar en quién querés ser te ayuda a elegir qué progreso medir. ¿Qué podrías hacer que antes te costaba?','Si querés ser un estudiante más autónomo, resolver un ejercicio sin ayuda muestra algo que las horas de estudio por sí solas no te dicen.'],
   ['Cuando tu esfuerzo pasa desapercibido, elegir quién querés ser te permite buscar señales concretas de que estás avanzando.','Si querés ser fotógrafo, comparar dos retratos puede mostrarte cómo mejoró tu manejo de la luz.']
  ]
 ]
 const [why,example]=bridges[r][a]
 title=['Empezar en pequeño','Una prioridad tuya','Volver también cuenta','Hacé visible tu avance'][r]
 body='<p>'+why+'</p><p>'+example+'</p><svg class="thread" viewBox="0 0 320 72" aria-hidden="true"><path d="M4 54 Q70 60 103 36 T160 32 T226 32 T316 13" fill="none" stroke="currentColor" stroke-width="1.2"/>'+[[4,54],[103,36],[160,32],[226,32],[316,13]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===2?3:2)+'" fill="currentColor" style="--i:'+i+'"/>').join('')+'</svg><h2>¿Y si empezamos por quién querés ser?</h2><p>En Identity llamamos <strong>identidad</strong> a esa parte de vos que querés desarrollar.</p><p class="tag">Primero elegí un emblema que te guste. Después decidís qué significa para vos.</p>'
 next='Construir mi primera identidad →'
 break}
 case 2:
 title='Dale forma a tu evolución'
 body='<p>Tu constancia le da brillo al emblema. Tus logros le suman insignias doradas.</p><p>Elegí el que más te guste. Después le das tu propio significado.</p>'+styles.map((n,i)=>btn('d'+i,'<span class="row emblem" style="--ink:'+colors[i]+';--i:'+i+'">'+markSVG(n,0)+n+(i===art?' ✓':'')+'</span>',i===art?'sel':'')).join('')+(art<0?'':'<div class="evo">'+svg()+' → '+markSVG(styles[art],1,165,50)+' → '+markSVG(styles[art],2,1900,2100)+'</div><small>Así puede evolucionar '+styles[art]+' con el tiempo.</small>')
 next='Personalizar emblema →';break
 case 3:title='¿En quién querés convertirte?';body='<div class="hero">'+svg()+'</div><div class="row">'+colors.map((x,i)=>btn('c'+i,'<span aria-label="'+['Celeste','Rosa','Menta','Dorado','Lavanda','Coral'][i]+'" class="dot" style="background:'+x+'">'+(i===(c<0?art:c)?'✓':'')+'</span>','lite')).join('')+'</div>'+inputs(0,'Tu identidad','Escribí un nombre')+'<details><summary>Ver ejemplos editables</summary><small>Elegí un nombre para empezar. Podés cambiarlo después.</small><div class="grid">'+fastExamples.map(([s],i)=>btn('p'+i,s)).join('')+'</div></details>';next='Crear identidad y entrar →';break
 }
 const pos=step===15?3:step<2?step+1:step+2
 app.innerHTML='<header>'+(past.length?btn('back','← Atrás'):'Ⅰ Identity')+'<small>Paso '+pos+' / 5</small>'+btn('profiles','Perfiles')+'</header><progress aria-label="Avance" max="5" value="'+pos+'"></progress><section><span class="tag">'+stages[step]+'</span><h1 tabindex="-1">'+title+'</h1>'+body+'</section><footer>'+(next?btn('next',next,'go'):'')+'<small>Beta pública · Tu plan queda en este navegador</small></footer>'
 if(step===0){
  const look=document.createElement('label')
  look.textContent='Hacé tuya la interfaz · Apariencia'
  const select=document.createElement('select')
  select.setAttribute('aria-label','Apariencia')
  palettes.forEach(([name])=>select.add(new Option(name,name,false,name===theme.name)))
  select.onchange=()=>{
   GSTATE.cfg.appearance=validSkin({name:select.value,style:theme.style})
   applySkin(GSTATE.cfg.appearance);render(true)
   app.querySelector('select').focus({preventScroll:true})
  }
  look.append(select)
  app.querySelector('section p').after(look)
  window.identityInstall?.offer(look)
  if(measurement.pending()){
   const opt=document.createElement('aside');opt.className='metricsChoice'
   opt.innerHTML='<b>¿Nos ayudás a mejorar Identity?</b><small>Opcional. Contamos aperturas, tiempo por tramos, pasos y reto por día y versión en Sites. Sin nombres ni respuestas. Cambialo en Tus datos.</small><div>'+btn('allowMetrics','Compartir','lite')+btn('denyMetrics','No compartir','lite')+'</div>'
   look.before(opt)
  }
  measurement.stage('survey')
 }
 const field=app.querySelector('input')
 const enable=()=>{const b=app.querySelector('.go');if(b)b.disabled=step===2&&art<0||!!field&&!field.value.trim()}
 if(field)field.oninput=()=>{plan[0]=field.value;enable()}
 enable()
 if(!keep){box.scrollTop=0;app.querySelector('h1').focus({preventScroll:true})}
}
app.onclick=e=>{
 const k=e.target.closest('button')?.dataset.key
 if(!k)return
 if(k==='allowMetrics'||k==='denyMetrics'){
  measurement.choose(k==='allowMetrics',true)
  measurement.stage('survey')
  e.target.closest('.metricsChoice').textContent=measurement.enabled()?'Estadísticas activadas. Podés cambiarlas en Tus datos.':'Estadísticas desactivadas.'
  return
 }
 const i=+k.slice(-1)
 const go=n=>{past.push(step);step=n}
 if(k==='profiles'){
  const list=readProfiles()
  app.innerHTML='<header>'+btn('resume','← Volver')+'</header><section><h1>Perfiles de Identity</h1><p>Podés retomar otro perfil en este navegador.</p>'+Object.entries(list).map(([key,n],j)=>btn('choose'+j,(pid===key?'✓ ':'')+esc(n))).join('')+'</section>'
  return
 }
 if(k.startsWith('choose')){
  const id=Object.keys(readProfiles())[Number(k.slice(6))]
  if(id&&id!==pid)return enterProfile(id)
 }
 if(k==='back')step=past.pop()
 else if(k==='next'){
  if(step===3){
   if(!plan[0].trim()||art<0)return
   const from=app.querySelector('.hero svg').getBoundingClientRect()
   const skin=validSkin(GSTATE.cfg.appearance)
   skin.colors[2]=colors[c]||colors[art]
   const next={...GSTATE,onboarded:true,cfg:{...GSTATE.cfg,ids:{c:plan[0].trim()},activeIds:['c'],identityMarks:{c:styles[art]},appearance:skin,homeMode:'full',thetaIntro:true}}
   try{db.setItem(GOALS_KEY,JSON.stringify(next))}catch{app.querySelector('footer small').textContent='No se pudo guardar en este navegador. Revisá el espacio disponible.';return}
   measurement.stage('plan_saved')
   try{nativeStore.setItem(prefix+'newsSeen',String(RELEASES[0].id))}catch{}
   const news=document.getElementById('newsLaunch')
   news.classList.remove('unread');news.setAttribute('aria-label','Novedades')
   GSTATE=next;applyIds();applySkin(skin);saveGoals();box.close();root.replaceChildren();setTab('home')
   const dest=document.querySelector('#tab-home .xpMini svg.lmMark')
   if(dest?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const to=dest.getBoundingClientRect()
    dest.animate([{transform:'translateY('+(from.top-to.top)+'px) scale(1.35)'},{transform:'none'}],{duration:620,easing:'ease-out'})
   }
   return
  }
  if(step===15)measurement.stage('emblem_screen')
  if(step===2)measurement.stage('plan_review')
  go(step===15?2:step+1)
 }else if(k[0]==='r'&&k!=='resume'){measurement.stage('question_two');r=i;go(1)}
 else if(k[0]==='a'){measurement.stage('answers');a=i;go(15)}
 else if(k[0]==='d')art=i
 else if(k[0]==='c'&&!k.startsWith('choose'))c=i
 else if(k[0]==='p')plan[0]=fastExamples[i][1]
 render(/^[dc]\d$/.test(k))
}
render()
}
function thetaHome(host){
 if(!GSTATE.onboarded||!GSTATE.cfg.thetaIntro||document.body.classList.contains('practicing'))return
 const blank=!activeHabits().length&&!GSTATE.goals.length
 if(!blank)return
 const ids=host.querySelector('.allIdentityXP')
 if(!ids)return
 host.prepend(ids)
 const welcome=document.createElement('div')
 welcome.className='thetaWelcome'
 welcome.innerHTML='<div class="thetaK">IDENTITY · by nidea</div><h1>Te damos la bienvenida a Identity</h1>'
 const look=document.createElement('button')
 look.type='button';look.className='ed-add'
 look.textContent='Personalizá los colores y el estilo de Identity'
 look.onclick=appearance
 welcome.append(look)
 ids.before(welcome)
 const first=document.createElement('section')
 first.className='hm-card thetaFirst'
 first.innerHTML='<div class="thetaK">✦ &nbsp; Tu primer paso</div><p>¿Qué acción pequeña podés repetir para fortalecer esta identidad?</p><button class="ns-btn">Ir a Hábitos →</button><button class="ed-add">Explorar por mi cuenta</button>'
 ids.after(first)
 if(!readJourney().paused&&!readJourney().finished)thetaPoint(first,950)
 first.querySelector('p').textContent='Un hábito es una acción que repetís. Podés empezar con «'+thetaFor(activeKeys()[0]).habit+'» o elegir otra de dos minutos.'
 first.querySelector('.ns-btn').onclick=()=>setTab('habits')
 first.lastElementChild.onclick=()=>{GSTATE.cfg.thetaIntro=false;db.setItem('journeyV1',JSON.stringify({...readJourney(),paused:true}));saveGoals();setTab('home')}
}

// Una única señal por paso. Nunca abrir el teclado ni interrumpir la exploración.
let thetaTimer
function thetaCancel(){clearTimeout(thetaTimer)}
for(const type of ['pointerdown','touchstart','wheel','keydown'])
 window.addEventListener(type,thetaCancel,{passive:true,capture:true})
function thetaPoint(el,delay=0){
 thetaCancel()
 document.querySelectorAll('.thetaLit').forEach(x=>x.classList.remove('thetaLit'))
 document.querySelectorAll('.thetaPoint').forEach(x=>x.classList.remove('thetaPoint'))
 if(!el||document.body.classList.contains('practicing'))return
 el.classList.add('thetaPoint')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 thetaTimer=setTimeout(()=>{
  if(!el.isConnected||!el.getClientRects().length||document.querySelector('dialog[open],#rules-panel.open')||document.hidden)return
  const sheet=el.closest('#node-sheet')
  if(!sheet&&document.body.classList.contains('dash-open'))return
  const r=el.getBoundingClientRect()
  const top=sheet?sheet.getBoundingClientRect().top+75:60
  const navigation=el.closest('.trendPlot,.planTrend')?.nextElementSibling
  const extra=navigation?.classList.contains('thetaChartNav')?navigation.offsetHeight+22:0
  const bottom=sheet?sheet.getBoundingClientRect().bottom-20:innerHeight-95
  if(extra&&navigation.getBoundingClientRect().bottom-r.top<=bottom-top){
   const end=navigation.getBoundingClientRect().bottom
   if(r.top<top||end>bottom)window.scrollBy({top:(r.top+end-top-bottom)/2,behavior:reduced?'instant':'smooth'})
   return
  }
  if(r.height>bottom-top){
   window.scrollBy({top:r.top-top,behavior:reduced?'instant':'smooth'})
   return
  }
  if(r.top>=top&&r.bottom<=bottom)return
  el.scrollIntoView({block:'center',inline:'nearest',behavior:reduced?'instant':'smooth'})
 },reduced?0:delay)
}
function thetaGuideClick(go){
 go()
 const sheet=document.querySelector('#node-overlay.open #node-sheet')
 if(sheet){
  sheet.scrollTop=0
  const field=sheet.querySelector('#ed-name,#ms-title,#eh-name,#day')
  if(field)field.classList.add("thetaPoint")
  if(field){
   const save=sheet.querySelector('#ed-save,#eh-save,#record')
   field.addEventListener('input',()=>{
    if(field.value.trim()&&save){
     field.classList.remove('thetaPoint')
     save.classList.add('thetaPoint')
    }
   },{once:true})
  }
 }
}
function thetaVisit(tab){
 document.querySelectorAll('.thetaReturn').forEach(el=>el.remove())
 const target=document.querySelector({roadmap:'#tab-roadmap .rm-chip',stats:'#st-chart',week:'#wk-chart'}[tab])
 if(!target)return
 const block=target.closest('.mapList,.trendPlot,.planTrend')||target
 const nav=document.createElement('div')
 nav.className='thetaReturn thetaChartNav'
 const next=document.querySelector('#journey .thetaAlt')
 if(next){
  const advance=document.createElement('button')
  advance.type='button'
  advance.textContent=next.textContent
  advance.onclick=()=>{if(curTab===tab&&next.isConnected)next.click()}
  nav.append(advance)
 }
 const back=document.createElement('button')
 back.type='button'
 back.textContent='↑ Volver a la guía'
 back.onclick=thetaRead
 nav.append(back)
 block.after(nav)
 thetaPoint(target,250)

}

function thetaRead(){
 const box=document.getElementById('journey')
 if(box&&!box.hidden&&!rmSheet)thetaPoint(box,200)
}
function thetaPractice(){
 const action=dailyMission(today()),goals=activeGoals()
 const goal=goals.find(g=>g.id===rmArea&&curTab==='roadmap')||action?.g||goals[0]
 const step=goal?.ms.find(t=>t.id===action?.m?.id)||goal?.ms.find(t=>!rmIsDone(t))||goal?.ms[0]
 const list=activeHabits()
 const h=list.find(x=>goal&&GSTATE.hab[x.id]?.goal===goal.id)||list.find(x=>x.k===goal?.k)||list[0]
 if(!h&&!step)return showToast('Tu práctica',0,'Creá un hábito o un hito para ensayar con tu ejemplo.')
 tryMission(step?.title,h?.name,goal?.name,step?.w)
}
function thetaRevealMap(goal,add){
 const graph=document.getElementById('rm-graph')
 if(!graph||!realGuide())return
 const task=goal.ms.find(t=>rmStatus(t)==='avail')||goal.ms[0]
 const node=graph.querySelector('[data-id="'+CSS.escape(task.id)+'"]')
 document.querySelectorAll('.thetaReturn').forEach(el=>el.remove())
 const back=document.createElement('button')
 back.type='button';back.className='ed-add thetaReturn'
 back.textContent='↑ Volver a la guía';back.onclick=thetaRead
 graph.after(back)
 if(add){
  const note=document.createElement('section')
  note.className='guideRoute thetaReturn'
  note.textContent='Tocá «＋ Hito» para sumar otro paso. Si depende de «'+task.title+'», elegilo en Requiere. Si preferís seguir, volvé a la guía.'
  const button=document.getElementById('rm-newms')
  if(button)button.parentElement.before(note)
  else graph.before(note)
  thetaPoint(note,200)
  button?.classList.add('thetaLit')
  node?.classList.add('thetaLit')
 }else thetaPoint(node||graph)
 graph.querySelector('.rm-goal')?.classList.add('thetaLit')
}
function thetaHabitStep(){
 return curTab==='habits'&&realGuide()&&!activeHabits().length
}
function thetaAddHabit(){
 const open=()=>rmOpenEdHab('')
 if(thetaHabitStep())thetaGuideClick(open)
 else open()
}
function thetaFirstLog(){
 return realGuide()&&!HABITS.some(h=>D[h.id]?.hist?.some(day=>day<=today()))
}
function thetaFindRecord(h){
 if(!realGuide()||rmSheet)return
 if(curTab!=='habits')setTab('habits')
 if(collapsed[h.k]){collapsed[h.k]=false;render()}
 queueMicrotask(()=>{
  if(curTab!=='habits'||rmSheet||!realGuide())return
  const btn=document.querySelector('#habits-container [data-theta-habit="'+CSS.escape(h.id)+'"] .checkbox')
  if(!btn)return
  thetaPoint(btn,220)
  const row=btn.closest('[data-theta-habit]')
  if(!row)return
  document.querySelectorAll('.thetaRecordHint').forEach(el=>el.remove())
  const hint=document.createElement('p')
  hint.className='thetaRecordHint'
  hint.textContent=habMeta(h.id).target?'Tocá la casilla y anotá cuánto hiciste.':'Marcá la casilla solo si ya lo hiciste. Para cambiar la fecha o agregar una nota, usá Registro.'
  row.after(hint)
 })
}
function thetaLogFields(q,amt){
 if(!thetaFirstLog())return
 const save=q('#record')
 ;(amt||save).classList.add('thetaPoint')
 if(amt)amt.addEventListener('input',()=>{
  const ready=amt.value!==''&&amt.validity.valid
  amt.classList.toggle('thetaPoint',!ready)
  save.classList.toggle('thetaPoint',ready)
 })
}
function thetaDiscipline(h,before,day){
 // El registro ya pasó la confirmación y el guardado. Solo leer el saldo.
 queueMicrotask(()=>{
  if(failed||!realGuide()||manager||rmSheet||!D[h.id]?.hist?.includes(day))return
  if(curTab!=='habits')setTab('habits')
  paintJourney()
  const grid=document.getElementById('identity-grid')
  const card=grid.querySelector('.xpMini[data-channel="'+CSS.escape(h.k)+'"]')
  if(!card)return
  const after=xpReader()(h.k).d,delta=after-before
  const panel=document.createElement('section')
  panel.className='thetaDiscipline'
  panel.setAttribute('role','status')
  panel.innerHTML='<small></small><div><strong></strong><span></span></div><p></p><button type="button">Seguir con la guía →</button>'
  panel.querySelector('small').textContent=ID_CFG[h.k].label+' · Discipline XP'
  panel.querySelector('strong').textContent=before+' → '+after+' XP'
  panel.querySelector('span').textContent=delta?sgn(delta)+' XP':'Sin cambio'
  panel.querySelector('p').textContent='Registraste «'+habitTitle(h)+'». Este total refleja tu constancia en los hábitos de esta identidad. Tocá el emblema para ver tu evolución.'
  panel.querySelector('button').onclick=()=>{
   panel.remove()
   thetaRead()
  }
  const rest=document.createElement('button')
  rest.type='button';rest.className='thetaRest';rest.textContent='Terminar por hoy'
  rest.onclick=()=>{panel.remove();thetaDoneToday()}
  panel.append(rest)
  grid.append(panel)
  thetaPoint(panel,320)
  card.classList.add('thetaLit')
 })
}

function thetaDock(sheet){
 if(!realGuide())return
 const btn=sheet.querySelector('#ed-save,#eh-save,#ns-toggle,#ns-plus,#record,#ns-editgoal,#linkSave,#se-save,#joinChallenge')
 if(!btn||btn.closest('.guideDock'))return
 const dock=document.createElement('div')
 dock.className='guideDock'
 const msg=sheet.querySelector('#ed-msg')||sheet.querySelector('#eh-msg')||sheet.querySelector('#challengeError')
 if(msg)dock.append(msg)
 dock.append(btn)
 sheet.append(dock)
}
function thetaRequirements(sheet,g){
 const checks=[...sheet.querySelectorAll('.ms-req')]
 if(!checks.length||!realGuide())return
 const card=document.createElement('section')
 card.className='guideRoute'
 card.innerHTML='<strong>¿Qué tiene que pasar antes?</strong><p>Si podés avanzar en paralelo, dejá las casillas vacías. Si necesitás otros hitos, marcá todos los que deben cumplirse primero.</p><details><summary>Ejemplo</summary><p></p></details><b>Requiere</b>'
 const ex=thetaFor(g.k)
 card.querySelector('summary').textContent='Ejemplo · '+ex.goal
 card.querySelector('details p').textContent='Podés avanzar con «'+ex.step+'» y «'+ex.parallel+'» en paralelo. Si «'+ex.after+'» necesita ambos, marcá los dos.'
 const result=document.createElement('p')
 result.setAttribute('aria-live','polite')
 const header=checks[0].parentElement.previousElementSibling
 header.remove()
 for(const check of checks){
  card.append(check.parentElement)
  check.onchange=update
 }
 function update(){
  const selected=checks.filter(el=>el.checked)
  result.textContent=selected.length?'Se habilita al completar '+selected.map(el=>'«'+el.parentElement.textContent.trim()+'»').join(' y ')+'.':'En paralelo · podés empezar de inmediato.'
 }
 card.append(result);update()
 sheet.querySelector('#ms-title').closest('label').after(card)
}
function thetaLink(h,g,save){
 const freq=FREQ_NUM[rulesAt(h.id,today())?.f||h.f]||7
 const q=betaPanel('Tu hábito en el Road map','<p class="ns-desc">Desde hoy, cada día que marques «'+esc(h.name)+'» suma una repetición a «'+esc(g.name)+'».</p><p class="guideRoute">'+(D[h.id]?.hist?.includes(today())?'Empezás con 1 repetición por el registro de hoy.':'Empezás en 0. Tu próxima marca suma 1.')+' Los días anteriores conservan su XP y quedan fuera del contador.</p><label class="ed-f guideRoute"><span>Cantidad total</span><input id="linkTotal" type="number" required min="1" max="99" step="1" inputmode="numeric" value="'+freq+'"></label><p class="ns-note">Tomamos tu frecuencia semanal como meta inicial. El total se acumula sin reiniciarse. Ajustalo acá o en Editar hito → Cantidad total.</p><button class="ed-add" id="linkCancel">Volver</button><button class="ns-btn" id="linkSave">Vincular hábito</button>')
 thetaDock(document.getElementById('node-sheet'))
 q('#linkCancel').onclick=rmHide
 q('#linkSave').onclick=()=>{
  const input=q('#linkTotal')
  if(!input.reportValidity())return
  const c=GSTATE.cust.find(x=>x.id===h.id)
  if(!c||habRoots(h.id).length||!activeGoals().includes(g))return rmHide()
  const id=uid('m'),td=today()
  const counter={id,title:c.name,label:c.name.slice(0,18),w:1,pri:2,desc:'',due:'',min:0,linked:'',locked:false,req:[],missions:[],unit:['vez','veces'],count:+input.value}
  g.ms.push(counter)
  c.roots.push(id)
  c.guideCounter=id
  Object.assign(habMeta(h.id),{goal:g.id,kind:'linked'})
  reindex();regHabit(c)
  if(D[h.id]?.hist.includes(td))PSTATE.count[id]=[td]
  saveGoals();savePlan()
  rmHide();rmPick(g.id);rmRefresh()
  save({map:true,route:null,linkGoal:null});renderRoadmap()
  showToast(h.name,0,'Contador vinculado · '+rmCount(counter)+'/'+counter.count)
 }
}
function thetaRoute(g,h,state,show,save,map,toMap){
 const route=state.route===g.id
 const add=()=>thetaGuideClick(()=>rmOpenEdMs(null,g.id))
 const finish=()=>{save({map:true,route:null,linkGoal:null});renderRoadmap()}
 const eligible=h&&GSTATE.cust.some(c=>c.id===h.id)&&!habRoots(h.id).length&&(!habMeta(h.id).goal||habMeta(h.id).goal===g.id)
 const next=()=>eligible?save({linkGoal:g.id,route:null}):finish()
 if(!map)return show(4,'Tu recorrido en «'+g.name+'»','En el mapa podés sumar hitos y decidir en qué orden hacerlos.','Ir al Road map →',toMap)
 if(state.linkGoal===g.id&&eligible){
  return show(4,'¿Este hábito te acerca a tu objetivo?','Un contador registra en el mapa de «'+g.name+'» cada repetición de «'+h.name+'». Es el mismo hábito. Sin contador también ganás Discipline XP.','Configurar contador',()=>thetaLink(h,g,save),'Seguir sin contador',finish)
 }
 if(!route){
  return show(4,'Tu objetivo puede tener varias etapas','Seguí las flechas desde START. Cuando completes todos los hitos, el objetivo quedará terminado. Podés sumar pasos antes de marcarlo.','Ver mi recorrido',()=>{
   save({route:g.id})
   thetaRevealMap(g,add)
  },eligible?'Elegir si vinculo mi hábito':'Continuar a mi ritmo',next)
 }
 const more=g.ms.length>1
 const linked=g.ms.some(m=>m.req.length),counter=g.ms.some(m=>m.count)
 const suggestion=!linked?'¿Qué resultado necesita los pasos anteriores? Elegí «Con requisitos» para unirlos.':!counter?'¿Hay una acción que necesites repetir? Elegí «Repetir» para crear un contador o continuá para vincular tu hábito.':'Ya combinaste requisitos y repeticiones. Pensá en el resultado final que te indicará que alcanzaste tu objetivo.'
 return show(4,more?'¿Querés sumar algo más?':'Sumá otro hito a tu recorrido',more?suggestion:'¿Qué más necesitás para «'+g.name+'»? Podés avanzar en paralelo o elegir «'+g.ms[0].title+'» como requisito.','＋ Agregar otro hito',add,eligible?'Elegir si vinculo mi hábito':more?'Ya está, continuar':'Por ahora está bien',next)
}

// El editor real conserva los valores elegidos al abrir o cerrar la ayuda.
function thetaStepCoach(sheet,g){
 if(!realGuide())return
 const title=sheet.querySelector('#ms-title'),type=sheet.querySelector('#ms-type')
 const req=sheet.querySelector('.guideRoute'),count=sheet.querySelector('#ms-countbox')
 const panel=document.createElement('div')
 panel.className='stepCoach'
 panel.innerHTML='<div class="coachQuestion">¿Qué falta para lograrlo?</div><div class="stepOptions"><button type="button" data-mode="parallel">En paralelo</button><button type="button" data-mode="after">Con requisitos</button><button type="button" data-mode="repeat">Repetir</button></div><p aria-live="polite"></p>'
 title.closest('label').after(panel)
 panel.after(count)
 type.parentElement.hidden=true
 count.classList.add('stepCount')
 const boxes=[...sheet.querySelectorAll('.ms-req')]
 const options=[...panel.querySelectorAll('button')]
 const tip=panel.querySelector('p')
 const ex=thetaFor(g.k),last=g.ms.at(-1)
 function update(){
  const selected=boxes.filter(b=>b.checked)
  const mode=!count.hidden?'repeat':selected.length?'after':'parallel'
  options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  if(mode==='repeat'){
   const n=sheet.querySelector('#ms-count').value
   tip.textContent='Ejemplo · '+ex.repeat+'. Cada +1 suma una repetición'+(n?' de '+n:'')+'. '+(selected.length?'Primero completá los requisitos que marcaste abajo.':'Si ya tenés ese hábito, vinculalo al continuar para evitar duplicarlo.')
   title.placeholder='Ej. '+ex.repeat
  }else if(mode==='after'){
   tip.textContent='Revisá las casillas de abajo. Preseleccionamos el último hito si todavía no elegiste ninguno. Podés cambiarlo o elegir varios.'
   title.placeholder='Ej. '+ex.after
  }else{
   tip.textContent='Pensá en algo que podés empezar hoy sin esperar el paso anterior. Por ejemplo, «'+ex.parallel+'» mientras avanzás con «'+ex.step+'».'
   title.placeholder='Ej. '+ex.parallel
  }
 }
 let suggested=null
 for(const b of boxes)b.addEventListener('change',e=>{
  if(e.isTrusted)suggested=null
  update()
 })
 sheet.querySelector('#ms-count').addEventListener('input',update)
 for(const button of type.querySelectorAll('button'))button.addEventListener('click',update)
 for(const button of options)button.onclick=()=>{
  const mode=button.dataset.mode
  type.querySelector(mode==='repeat'?'[data-t=count]':'[data-t=simple]').click()
  if(mode==='repeat'&&suggested){suggested.checked=false;suggested=null}
  if(mode==='parallel'){boxes.forEach(b=>b.checked=false);suggested=null}
  if(mode==='after'&&!boxes.some(b=>b.checked)){
   const pick=boxes.find(b=>b.value===last?.id)||boxes.at(-1)
   suggested=pick;pick.checked=true
  }
  boxes[0].dispatchEvent(new Event('change'))
  update()
  if(mode==='after')thetaPoint(req)
  if(mode==='repeat')thetaPoint(sheet.querySelector('#ms-count'))
 }
 update()
}

function thetaJourneyPatch(patch){
 db.setItem('journeyV1',JSON.stringify({...readJourney(),...patch}))
}
function thetaSeasonPending(){
 const j=readJourney()
 return realGuide()&&j.map&&!j.seasonId&&!j.challengeChoice&&!j.stats
}
function thetaSeasonChallenge(se,td){
 if(document.body.classList.contains('practicing'))return ''
 const j=readJourney(),ch=GSTATE.cfg.challenge30
 if(!ch?.from&&!j.seasonId&&!j.paused&&!j.finished&&!j.stats&&!j.challengeChoice)return ''
 const offer=!ch?.from&&!j.challengeChoice&&j.seasonId
 const future=ch?.from>td
 return thetaSeasonFold(td)+
  (offer?'<b>Tu temporada está lista</b><p class="ns-note">¿Querés acompañar tu plan con 30 días de práctica? La inscripción es opcional.</p>':'')+
  (future?'<p class="ns-note">Tu guía ya suma actividad. El reto cuenta desde el '+fmtShort(ch.from)+'.</p>':'')+
  challengeCard(td)+(offer?'<button type="button" class="ed-add" id="seasonSkip">Seguir sin el reto</button>':'')+
  (j.seasonId&&!j.finished&&!j.paused?'<button type="button" class="ed-add" id="seasonBack">Volver a la guía ↑</button>':'')+'</details>'
}
function thetaReturnSeason(){
 if(curTab!=='home'||rmSheet)return
 const hub=document.querySelector('#tab-home .seasonHub')
 if(!hub)return
 hub.hidden=false
 const calendar=hub.querySelector('#seasonReto')
 if(calendar){expandedPanels.add('calendar');calendar.open=true}
 thetaPoint(calendar||hub.querySelector('.seasonCover'),240)
}
function thetaDeferChallenge(){
 milestone('declined')
 thetaJourneyPatch({challengeChoice:'later'})
 rmRefresh()
 queueMicrotask(thetaRead)
}
function thetaWireSeason(host){
 const hub=host.querySelector('.seasonHub')
 if(!hub)return
 const j=readJourney()
 if(j.map&&!j.paused&&!j.finished&&(!j.seasonId||!j.challengeChoice))hub.hidden=false
 thetaPlanCue(hub)
 hub.querySelectorAll('[data-switch]').forEach(el=>el.addEventListener('click',()=>thetaPlanCue(hub)))
 const open=hub.querySelector('#challengeOpen')
 if(open)open.onclick=challengePanel
 const skip=hub.querySelector('#seasonSkip')
 if(skip)skip.onclick=thetaDeferChallenge
 const back=hub.querySelector('#seasonBack')
 if(back){
  if(j.challengeChoice==='joined')back.textContent='Seguir con la guía ↑'
  back.onclick=thetaRead
 }
}

// Las sugerencias se eligen localmente por el nombre, nunca por el emblema.
const thetaExamples=[
 [/guitarr|music|pian|cantant|violin|baterist|compositor/,'Música','Practicar un compás','Tocar una canción en vivo','Dominar el estribillo','Elegir una fecha','Dar el concierto','Grabar un ensayo'],
 [/econom|finanz|financier|analista/,'Economía','Anotar un dato y su fuente','Publicar un informe económico','Interpretar un gráfico','Elegir una pregunta','Presentar el informe','Analizar una serie'],
 [/idioma|ingles|biling|poliglot|frances|aleman|japones|portugues/,'Idiomas','Decir una frase en voz alta','Conversar diez minutos sin traducir','Presentarme sin leer','Buscar un compañero','Conversar sin guion','Practicar un diálogo'],
 [/estudi|alumn|universit|academ|aprend|investig/,'Estudio','Resolver una consigna corta','Aprobar el próximo parcial','Resolver una guía sin ayuda','Conseguir un modelo de examen','Hacer un simulacro completo','Resolver un ejercicio'],
 [/lector|lectura|leer|libros/,'Lectura','Leer una página','Terminar y comentar tres libros','Resumir el primer libro','Elegir un club de lectura','Compartir mi reseña','Leer un capítulo'],
 [/escrit|autor|poet|redact/,'Escritura','Escribir una frase','Publicar un cuento','Terminar el primer borrador','Elegir un lector de prueba','Revisar el texto con comentarios','Revisar una escena'],
 [/tenis|ping pong|padd?el|vole|futbol|basquet|deporte en equipo/,'Competición','Ensayar un gesto técnico','Jugar mi primer torneo','Dominar el saque','Inscribirme al torneo','Jugar el primer partido','Completar un entrenamiento'],
 [/deport|atlet|runner|correr|corred|fitness|salud|entren|activ[oa] fisic/,'Movimiento','Caminar dos minutos','Completar una carrera de 5 km','Recorrer el primer kilómetro','Elegir una carrera','Completar el recorrido','Hacer una salida'],
 [/emprend|negocio|vendedor|comercial|empres|freelanc/,'Emprendimiento','Anotar una necesidad del cliente','Conseguir mi primer cliente','Estudiar el mercado','Contactar a un cliente','Armar la propuesta','Entrevistar a un cliente'],
 [/docen|profesor|maestr|educador/,'Docencia','Escribir una pregunta de repaso','Dictar mi primer taller','Diseñar la primera clase','Convocar a los alumnos','Dar el taller','Preparar una actividad'],
 [/program|desarroll|software|tecnolog/,'Programación','Escribir una prueba breve','Publicar mi primera aplicación','Construir un prototipo','Convocar a tres usuarios','Probar la aplicación con usuarios','Resolver un error'],
 [/profesional|laboral|carrera|trabaja|empleo/,'Carrera','Anotar un logro profesional','Conseguir una entrevista','Actualizar mi CV','Elegir tres empresas','Enviar mi candidatura','Preparar una respuesta'],
 [/artist|creativ|dibuj|pintor|ilustr|disen|fotogr/,'Arte','Trazar un boceto','Exponer mi primera colección','Terminar la primera pieza','Buscar un espacio','Montar la exposición','Crear un estudio'],
 [/amig|famil|pareja|vincul|social|conex|comunica|empati|padre|madre/,'Vínculos','Preguntar cómo fue su día','Organizar un encuentro con amigos','Acordar una fecha','Elegir un lugar','Reunir al grupo','Iniciar una conversación'],
 [/organiz|orden|productiv|disciplin/,'Organización','Anotar una prioridad','Planificar un mes de proyectos','Ordenar mis pendientes','Reservar tiempo en mi agenda','Armar el calendario','Revisar una jornada'],
 [/medit|calma|bienestar|conscient/,'Bienestar','Respirar con atención un minuto','Crear una rutina de calma','Probar una práctica guiada','Elegir un lugar tranquilo','Completar una sesión autónoma','Hacer una pausa consciente'],
 [/$^/,'Personal','Dar un primer paso de dos minutos','Completar mi primer proyecto','Terminar una primera versión','Buscar a alguien que me dé su opinión','Compartir el resultado','Completar una sesión']
]
function thetaExample(label){
 const raw=String(label||'').toLowerCase().replace(/ñ/g,'n').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const [pattern,area,habit,goal,step,parallel,after,repeat]=thetaExamples.find(([re])=>re.test(raw))||thetaExamples.at(-1)
 return {area,habit,goal,step,parallel,after,repeat}
}
function thetaFor(k){return thetaExample(ID_CFG[k]?.label)}
function thetaSuggest(input,text){
 if(!input)return
 input.placeholder='Ej. '+text
 const label=input.closest('label')
 if(!label)return
 let button=label.nextElementSibling
 if(!button?.classList.contains('examplePick')){
  button=document.createElement('button')
  button.type='button';button.className='examplePick'
  label.after(button)
  input.addEventListener('input',()=>{button.hidden=!!input.value.trim()})
 }
 button.hidden=!!input.value.trim()
 button.textContent='Usar «'+text+'»'
 button.onclick=()=>{
  if(input.value.trim())return
  input.value=text
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus({preventScroll:true})
 }
}
function thetaFormExample(sheet,prefix,label){
 const ex=thetaExample(label)
 thetaSuggest(sheet.querySelector('#'+prefix+'-name'),prefix==='eh'?ex.habit:ex.goal)
 for(const [sel,hint] of [['#ed-goal',ex.after],['#eh-goal-name',ex.goal],['#ed-steps-list input[type=text]',ex.step],['#ed-new-habit #eh-name',ex.habit]]){
  for(const field of sheet.querySelectorAll(sel))field.placeholder='Ej. '+hint
 }
 const note=sheet.querySelector('#ed-steps .ns-note')
 if(note)note.textContent='Un hito muestra un avance concreto. Por ejemplo, «'+ex.step+'».'
}
function thetaExtra(sheet,first,last,caption){
 if(!realGuide()||!first||!last||first.parentNode!==sheet||last.parentNode!==sheet)return
 const fields=[...sheet.children],start=fields.indexOf(first),end=fields.indexOf(last)
 if(end<start)return
 const extra=document.createElement('details')
 extra.className='pathDetails thetaExtra'
 const summary=document.createElement('summary')
 summary.textContent=caption
 first.before(extra)
 extra.append(summary,...fields.slice(start,end+1))
 extra.addEventListener('invalid',()=>extra.open=true,true)
}
function thetaDoneToday(){
 thetaJourneyPatch({restDay:today()})
 paintJourney();thetaRead()
}
function thetaEvidence(g,td){
 const first=goalDates(g,'0000-01-01',td,true).sort()[0]
 return first?daysBetween(first,td)+1:0
}
function thetaStage(span,days){
 if(!span)return 'start'
 if(span>=DIAG_DAYS&&days<3)return 'sparse'
 if(span<3||days<3)return 'early'
 if(span<7)return 'sample'
 if(span<DIAG_DAYS)return 'week'
 return 'full'
}

let thetaIdsOpen=true
function thetaHomeIds(){
 const read=xpReader()
 const score=activeKeys().map(k=>'<span style="color:var(--'+k+'-text)">'+read(k).total+' XP</span>').join('')
 return '<details class="allIdentityXP" '+(thetaIdsOpen?'open':'')+'><summary><span class="idHeading">Identidades</span><span class="idNumbers">'+score+'</span></summary>'+identityCards()+'</details>'
}
function thetaWireIds(host){
 const box=host.querySelector('.allIdentityXP')
 box.ontoggle=()=>{if(box.isConnected)thetaIdsOpen=box.open}
}
function thetaSeasonFold(td){
 const ch=GSTATE.cfg.challenge30
 const label=ch?.from?challengeSummary(ch,td,challengeActivity()).active.length+' / 30 días con avance':'Elegí cuándo empezar'
 return '<details class="seasonReto" id="seasonReto" data-more="calendar" '+(expandedPanels.has('calendar')?'open':'')+'><summary><span><b>✦ Reto de 30 días</b><small>'+label+'</small></span></summary>'
}
function thetaSeePlan(which){
 if(curTab!=='home'){setTab('home');queueMicrotask(()=>thetaSeePlan(which));return}
 const hub=document.querySelector('#tab-home .seasonHub')
 if(!hub)return
 hub.hidden=false
 const target=hub.querySelector('[data-switch="'+which+'"]')
 target.click()
 const cue=hub.querySelector('.seasonCue')
 thetaPoint(cue||hub.querySelector('.homeSwitch'),250)
}
function thetaPlanCue(hub){
 hub.querySelector('.seasonCue')?.remove()
 const state=readJourney()
 if(!state.map||!state.seasonId||state.seasonTour==='done'||state.finished||state.paused||state.stats)return
 const goals=homePanels.season==='goals'
 const cue=document.createElement('div')
 cue.className='seasonCue'
 const label=document.createElement('strong'),note=document.createElement('p'),button=document.createElement('button')
 label.textContent=goals?'Objetivos de tu temporada':'Próximas acciones'
 note.textContent=goals?'Acá ves tu destino y el avance de cada objetivo. Tocá uno para abrir su mapa.':'Si te perdés, volvé a Inicio → Temporada → Próximas acciones. Acá podés abrir el siguiente hito y registrar tus hábitos, incluso los que van por separado.'
 button.type='button'
 button.textContent=goals?'Ver próximas acciones →':'Continuar con la guía →'
 button.onclick=()=>{
  if(goals){thetaSeePlan('actions');return}
  thetaJourneyPatch({seasonTour:'done'})
  cue.remove()
  paintJourney()
  if(!state.challengeChoice||GSTATE.cfg.challenge30?.from)queueMicrotask(thetaReturnSeason)
  else thetaRead()
 }
 cue.append(label,note,button)
 hub.querySelector('.homeSwitch').before(cue)
}

;
const identityMark='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAMAAABlApw1AAAA4VBMVEUQCwcMCAYpIheFbUGpi1I8MB6YeEPluGb80HX80Xn2z3k3LB1OQCmrkVfzyXP7zXTswG3mv3DtwnD7z3j1y3SLcUMhHBYVEQ1pUzLJpmH5zXP1ynXNoFRiTC57aULevHDuw3DZrWB1WjR8YThYRSuagE3zxnHvxHLvxXOHaDpeSy9GOCXtxHO6l1X90noaFhL+2ICrg0XdsWFQPieYg1Hxw2yxjlHVqFnInFI9MSFiTTDhsV46Lh/esF7Dlk3zx3O9kUyOcD5DNB1oUS61ikiXcz6jfEJwVi6RbjzRoE6iej8tpJ/jAAAZc0lEQVR42u1cDXua2BIWN4F2oQnYRmgDW0UaA9S64I3gB1zcqMn2//+gOzPnHEBjGtOPJL2PU8U0TeO8Z77emXOk0TjIQQ5ykIMc5CAHOchBDnKQgxzkIAc5yEEO8v8vEshvrX7zj6Pj3xaCJB3LyqvXfx6pvyUCqaG9OTnVFaP19t1Zu/G7YZBM6/2HD3pL13XDOLctp/k7QZCk9l8fX58aBiivd3S903V7Pa/5+6ivftJfXRhG/7JlGK0+oGidWW7PD34LK0hS+Kbz6vwz+M7lZasFPgR26HyyXNe1Aq358iM3GPz5pdXqoP4d0B6DQDf6A6sHALwgCNsvevGHve7fp4b++fyyc4m6GyAAoHXZBQP4kedpXtCUXqz6zbOPr070z6B4h+nfMoQoPgCI3VDTvNGLLVr/+fzqAhy+T47foqU30AhoB12GKFbOQg1s8BJNAJF7dPm6b+hXfXB8UhlWvcXyKDyV/hgAdMchOlH4IiP33QeKVqOv08obHATojl8qhg1BkNjeSAMnar+0yHXff3nL1OcXQ1e45xiKYij4Vexabqq44WikeZOXVnO/nHQwbTJNoWqhzzDBL9AIcPUt1+7LoYY2MF9Qzf2P8eUEko7e6vTJCAqpK9Q32BUBRFPXNsZggdHIeynsVGq+ufz7vKVDzjSYC5XaM6XZlX1vABZQbA0BaC8mjN9/0T/3r4jtML9n3iJAkPIC1HvXtWMIAoCgae2XYAJTkv9u9c/7l5dQtFq86DKvmSlK5UYCkG+lioJB8EJMYErel04f1e/3yX1QW71UtwRQfiFPbUWBICAEw5cQAPqfBEDX+/0WecpGEBtbAJSjaarEtkZhrM1fAIDB63NY/MsWJKDLPqMMCk/8Ze6pm8K2bKWrWAzAs2dSUzr7uwXJpwXMB2ygd1gJg0jmQazzDFRJFwpZAnQoBEY30p6ZEJmS9qWFwYv6wxMIELiRgvqzYFA2khFKrPgDJVOOwAJYjp+Zk0pt4xwdB4gnsGd66kaprLHp/AKAPIBLqo3ABhDK7ecOgA40jJ8/n77+gvL27dvT03dv312cn5ycXLw9vXh3/u7DxcX51dX51XmfAxgAgCyGIAifO5Oa0h+voWPvQPY/kj/Jnz7J8PyELzvlU8wA2HmWYRCACZ45k0raW9D98rLTN9rSwzKMFYKQJUkGQTAhHwo19fkAtD++7WDTe3n5WTWH5rdl2GiKNJRkEMVpiCbAOH62TCqNP3TOL3Win5gNv4kBfnz4kdY/68YZWiGgIAZO+lyZVPoLAwB8CJLQZ6/ZHEpS4x4IwLfNpqqhA0H4ZgqYIFF6IZPRM4WxFP4Jzt9B/kYF7GP3zV9zaaf+UvOvN++75D6zDOIgA+kqkdD/eaZcEJInoD9WL1S/1e/0L96ey2bj7vKbfxinfVYOBD2FNJTlJYBnMYH0Bksw6k8zB50amdbpYIf/HJ3W6tgMtQczZN1uwBIpJKJnyKRS75UOFK7fEtwHX1q68vpM2oyDodT7UFVj8CByIIgCCIIJqwQj7elbS2mCFFrXL8+hg9dp/oz9WKvz2WhvrX/74xadAO+BR5wo8oToEHrRk2dS6ej1ZwBwdX7eJ+6PLBRjoaWcTDdNIAUnJSPKRAAggiQbhCORiJ46k0rHVy10oL7eodkJehBWAyCib+UNAEPpj4uK0sWoPWWhJOkmiSf0f/JMKr051fvYQ/apgyfGT52A3jo/2gJw9G4jgpWMUCQ2mMANBYIn7u6l4/NO5+r8AoqwaL4Mlod0/XzQ2IzhNye1EMiwkuH6Z2AACIIyk06e2gAd4MtXHRYAbP0RA7RmfXsriAdXG+0AuBCon6BAEAgA4Wj4tAZo9S/7V+D3YmxFr7SJ1E+3AVzUmpmYUhAHgEEw4gieNIylo1PImf2rPm3eGYZS6o8A3n/DAjFTn5wITVAGwZNmUik80YEDIYtApxcmwBQEf/67BcCsADASlCRC/W4ZBESInswE0EbiCIiWX9dFx84nQcZ/7W0AFxWAhJa/9KCsqAzwdJlUCk9xgHIJjQCNTHSdxoZ8DmF00jsWKJNQjMrXYwDHWyWG9pMZ4JQ23VtGX8k6pDbDwBKqfn8QZ3Hdg1Bid1JFwRMRImkENazTgk7+8/m4e2VwKldOr4z0nhiIIQVlPAq4CexYrgCE4VB6KgNA9HYg6ccLWnK93EL9FgAswDEzgV1aIBnX9A+t4ydAIGmnmHGQ+LyT5Qvauqu2MTBQ7wDQqxDAOpCIGEAcqVYD4EX/SE9gADy8gV3YueHA4opti2p6PthtAfQglkd5IBOCrBYE4eQs934xAlPSaCPMgJx/InvxhWHcGR0OdhayjDsQ8Wix/nA5m9cAWMXg+tcikAKDj5/1fnfq132/tAB3oaHgpAPeCsz44osMyoOgHsVhtMz9X3cSx5Qa8kmH6KdhdM5l71NH2d6HudcCigDAdMeHjddcqyGY+8soX5m/CoHUtD8o2Llc4bmZ99PpYGMvVcidIK6IKDpRsiF2YjEfmiCOuVOADda/qDeQgtYJMTbsHluXZ1MrNu7ugcXK4D4uFCuiCogAwOeiBgB8qBgv8+WvKGmSdHaq8w0w8KETO7D8Hct/F0CjsgCmUb7wdgmABQHXX/WL5bLIi5+eTk2pPThl2rPmq+8H06ij3NU/U9J7YiCmXgybSduuuZAd8jyEGCbBGAAURX7zk8/ISmH8ASkPP3plnKSO5aFmWybAiU96L51m6vMotnkoJ1M1RNW5FWQAsFwO7MVP5BWmJPWgeacBKLBNPH9ouFNr2t3tQjuCOOPqJxwA099mvrQAABORiua9fEnyEwPBlIZvXkHtuurrxDv1lv5h7E2DnlHfhS/d5G4QG1x/8qGkCgIOIFJp/UMWCx5qXyCCQpN+lvt0T0HxVoc3XmAIw5pOPVnfXv2MNmAGO9Mo+n8sWhm7KmR2mlMQTCbMDHO5WEYYBssidX4KAqnXoVNLRJh1qmInR55lBWNlh8Tx7G4WIhrBY5hVMltkUttObWfOIoAiYe4yF8JstPwJBUEyj07RP1riwAyeY/poQQRME5Hca1UAg3gXAPw+N0JWMwGLBAqCkFlgMhktOYJimf+4CSQ1+cB4siHODehK/5NnTQN3e/FnuwGQC1UGSDLh/DbPRHY0Z/7DrvPbglkA3Cj60WGRNNU/cLqmc8YPVaw7DRwIAT6qzbby6B0AY/iRbgyPmExRRTF4D3qQnYeTOagvbDBa51AMlmO4/GgUQPNSJ/rU8raMCxlS0NQbG9mOszQ7ABRKl/kOp9M8jFObO1EOlYC7z4R8KfSLMaoPZlj/oAXeixMDhtBfaeldJwggCdnE7+v6x7vZ6BiXvVtPQsyDeBQDELmJ4TvhkQCZ6IYSKebSH0ql0qIay4oJoqKgAaYBhUCW3U1DO6iEkZVCa49XXH80gU1I5IlKOVTUM9WLGIJi9SP6/1M7JiNCWLkCGg36e2dGRoHJunW29RXvqsSQhbpZXEOQcK3FNU3tLApVXgs4LwpZOVj+EK1L71QqQ+l8tALQP/CODKytuFmX1fXHkxB3shDuZWRKVouAcv0ZmjTJr+chCwCBwC8iMENx+90AJPdqS3s6RtPzQH3AkFLOjBWgN7Pa6F/ZQeZm5TSo5v02z6HMEGmS+PN5KAgFXlUXKgFg+N5Ri9S869/QSJ5pDuTQaWAlMd9vpBo1mykMRxbvSKNKTNpnonalwovYC3lSmkThPKw3yNDiR9H3m0A60sXZkipUO0faFFPQ1PPx2xAFKPRlRn6EOHbUATaLyEr6wFworQgdBAK4kaNWtBRpUUCB/F1Ta1O6vorvWmDgOQ4DIDN+kDCKqeD6M5zJLi40y2Y0jrB57uc5iDlTXiSgforf6KmTKpahKAM1jZbud5mg3TVEG1vyBOM9lGByoMAb8L3SMr/Q2GG2w4WgDmCccArEPJ45TcoApD59hekokUPBKCie5160XEffYwJJZu4TZxXPUWKXEhCKlSisuuLEmdE0tAJOTna7kMInuswEdElTHgSunJAN0jxPCk+dTDi1xkgO5SiypO/gEDtaLX3gIQlCFwr8WcKXnS4xG/souM47LMA3hmuNMCfSLAEtLGJEhMFOb9SKVIAXhfI4enx3adpijhPHrJnCqhWRAYAHORACDACNORkKzEKYbWa7qARb/3//JR/KbOFI6Du5HXmyTQZI7RyMcDaZCzcimnpWPDoKJB8WjaKSNOP9oOIDh0CBQB7DWmcK369DZ+IOBwh2c6Gk3Newy9xpMwT2MrDQfQAAXOE10jgCEPyqt3zkyFf6R2eHYhShPeo/61oBqY9OZCslNch4s8tjeRedFjWgGqXUi0BaWMEC157pnxfpgOgpW38Q1V0+klAU5Y5EyZHBQ1LQHR6QhwKXbfeKUbnCdWf22gQwNMfljsxGJeBOBI/cnToFmYABKIrcV4+F+lSUo8c0l9LNVVZGaIyTKnuG+WYcWAgBq8CZkiTlVhEZCAI45l/sSKOJ+HHS/1+sAynXHl/dIFiU2iOAZS6rpQHQBtbqMRwiYa030z5WigV6SKycBVMuwTjmO71ixyurth9n+d0Y2B7o1iwAC2/34DePcyGIYcmqMskxGEF198+lUqSIkCM7jJ0cc6aiuCwE0I/yrDbh52EsRg7KfVlITCM4lWa1FxCkCSxN4Oegd56TAXCmIrMwmM/VY7SFOt13ziV5io1vF7NsnUUa5nzIMva0NIBbG00xA4hNeAzi8eaxP1yQcmPD3shAKU+la8jMQcRUR+1xIlGgCeaqyh0pnOx5vldS7dLg2AjKgTOgogUhwNS3IGdUP5KVphJtrxJtHr2U5FntdEQNA+qPjzxfYoPh5gWfpqBExQJNoE5U4UrqngFgV1soSdI984IeJcpsJkMMo/5ggahqDQVUkUWTxDjbOvDUq7sQMR7RBbCxBPgNMRQ0QQQEmvSPlmNGKkpmMd9P/3xj7AfdizfmG4u+Y1kWc6EiY81UUr6yGKaplWJtWcBRkmR79Ul5Rh0wbl0yASrO5qIRAvFV0v6Yc7t9LCANgdmKKENa4k29XmazNbZKABapknFaxv85ydhZoG6sbsZAQy2PRtSWndInI3Ag1OZ5K9CfmwARRCNmgvneLiSZEUtxjGUVFrB/bwmQ8P0HDvkPelAvKytpyocjzImSOE6yaPv0MTDbygBV/c15AGDmOSMAFir+NWKyjiJfndRkHwusE2ZX5FXJ0sHuxeW7KVkUWCTYzGS26MfL+Q47BtcFIM3ts8eNZqIktn3XBJxCQ96XwVXhIS+jSv31mptgru4JQPITRmnJuGvi/R6LVzvLFgEmIATgjDOuPQXLv9yFuviiJOHd49/SsT0TJYDagFQA4IUrXZMFwARMd7x+Xa/XrgqEVORR9WEKZxMXRFKV2vKIALi22ApyHYebwEozwejt8p8TannSRXPX8XVp6ObULIjsmVPwplXhdTwEoN2C+qA4rv8KXuRQnRwLTvGwBeS0ArBgwxMwgGhcLa6/Ne2VDp2KvS5Y+/Fq4eJ5mXs+PjAMr/1VZHMIIvsw5gZVy0L9Pe+aaU8g1qtV5DZVlWUidQ8A4xRXA3957pNJoXNM+QAhiYT+1lTeSInAysiVmnT/ILPRuOcDHPjPzX/p59nyp1x/EtcjAJof0fKv0QCrFZqAlTJ1HwBRisuR53YOv45KC3RKOQu7ruy4rmXhcxqVA+b6hilLno17AeBnaNSEzdQr9yfqCU/fI9EC9P2vX9crWZZXq5VsofLH6n4uxMlIuoT0SesfOLmd8mTpW6g/PG6svBqoJWLKlnRV9B72YJfG9qcgTOC5Ca+9eX39l9FgoVEQeKMerD7ovyL9V6sFRAESur0ArImLpxRQCGDqLWwx98vxhiguitVj1Ys4vcgs8NqUzIdEUhORQJn6y5K8ySwNgQnAd2R0nhVcb1drC8noHFndPgDw167pN+HyT61lyhvvZHDjujc3NwhgUfq/2PKlyyB9nw4GdjqA64BdBil7qaQsABgCBQtgxn087FQ9zRu5kEFXXG5vV36IlRj138eFllhSmC3RAD6+D6U8O7pxuVhRGb527eAPH0vMZuwTJjNqQ5Oqb2bFghXfMv8XJe9ZWvxtNW+1XpH7w/qvbhcLSxWyhwWWxcLj6w+NL9BD7qypvXBLKTjTKP3frlqbkmDb/FxQlglmS86f8AAufYiVXoDh8ij2Rjdr4f+3t/7twg+PmQH2qAOQDLSgFA97JAHAR9V7dMn5IDCpzfdL9UFjTrOzkm/bohOrqi8xCHIfQd96AoDnsQC+vV2Q/otAJQDzfSzQ86ZkRy8AFuRFCIC9Z9Hr9RAAXBfVdFnYoGwK6ucpN7vgsgdLRQrCxeHc+StyZ1YIMBFZCOAWAQAE/9YHPjrfD0BPC7j+OEF0WanEN7PHqDoggOu62pqoTmyU05IkqbU5iW3XAl4McDkBpRgQxDmKMPY4Am8BOQj097l4e8aAKeLIQ/93nKgcE+T22u2hE/Xg142plDL3TuzNsz9saJJsDCH4KJ2eon6VJSyKOIC17AQCgHYjrxa4+FzcY1z/PWJAm/Lf4DjIo1mOZuSoXA2/l1NTmNi5vLb5yH974laf4W40YXZam52gEABiP5FVWcDz5Vumvwtv2AMTTPYKYvgNgXAgx5OJJvK3E8ux8FegfZZB5VSHptrLs9lmrNo1LHXCyt0HjFnLocWyIv+Ry1oCioJr/n48cdxM5vP9AJAV0X2mzg2d/OIAlkx7yMp+BFX5zGuaw3a7PRw2PTlRstoRvjI9VXRDNHjc/yEj5GlFIggDcs+eVhoAOB3zIJG5R+q+FvBYDQ6mDhlAyNLHnAAiyxBtzeFw2G4CALiYw0lvUCX7japQ248sG2ARBAWNfngQEIf2vTIIvFFA3loisPYGwEuAE1icptBSpZEvL84WC/nMHTWHJlOeSRMwtDUww6zKrKkoEfXVrwywWYWZFwGCW3IAMsNoFLp+j7uPMMEeaVRzmPYObkIuOQKKA9lfAL11NVj79h1pgiup7iCbZXZ99J+m4iJA1HKQqMMIgfH/9crh7kMfDgUTUNl0iYO5070sgDvADrLQqeOs2YSMYRiD+n4AUbtDfQ7BbI9km3pGzJspV1/Mz9mLaCCrPIRFbB1h9/sVeCcvxXi3j9HI6nH1XevmxnLDvVyIRrcOPn067BKxQV9e+NM5aH+P+iWGpjWmalxuH6V26f4VjSCbFkJ/7IGxhQECTWxIYwC0kYcOdIMEGLvAG2cvAE4pa3JPZoJcHkGscml/AwVgDGU7SzamtxWFYOoD4y2EA/EkhBZYyese9yBAgG50zTzoGtSH5024BwDyflh/y3E5w4qQX4/QdYbDCsLwfjOYpmqNM6UeB9TBJ+lGC1aIJMRD+OtXCDFf5FG679BoROnHckB70MgK9rMAus+15cicoECntKl+mx7f8iWMhgXOXdIaBha/wm+W7CBNVBIh7IFXK18UAbx1FSQiBzzIukZ/sPAZPnzjgMCinwYDcP0LWRuaw7pQ9WIvTN1N5YUZmtYyyWwiHbnNkn9aT578XGIkRlhfsQdbOF4tDwGIG/Qe4dTX3p4xgP9phamtWC7CLfWHXMdvxQF7QDQs8gwdh2XPlA+A0HFQ/4im0BwA7x9lSEMjsgBDEHoCALIzz/lnDwtQvFy7lJsXobmlvkAw3LHu9b/Tz4EZbpZ0nqCcgJZuT8+iJBECgDvShAnwTzgCfZj+gMBzHr4PERtd3Vg+9hc71d94vYNhyM0joKIZ0oTPEItCjOGQR0QifHGAuKb5w2rlkgGqIAATkP4cgvawC7HJmwu8ZJf6O+CUS15HUvsBMIMTpf9yHrSM1gvfdbzrFXaTgkIIEwCBpirGuATzIgpf3mh6+1gAbXAj76V+FdXCh8oI2RDTPHYXPevaC1Usdmx2d9yLiiiquRB0YNh6cf2ZE2EUXHMPopHRHgCuLdd1QrPxGPXbvL7xP8NtBEOzIYZ0tW+1tcWy4HPQrwzAre94Wj0RhWAC8iE+cDH3iAHXmuyv/mZy5Y/2sL3PfwE4qrte8ihAF/JvV5ZWzlYIAEQB1x9p6h4AXCscNvg6mY8BIJRu33Whb2AAM9xCFWMzCDDA7Q1PQ1ppgVFQtmn7APDa1QmN4eOlvZmr9oFgqjc0R8cpir9wNz0IPyqtVY3ywwCaZu32RsOnETSDDxBYE18pyzwInYhnVshCD980oD7LH/5iCKWnohmub+UVA6BRNa70D0csrcL3wkfp/6ttwJeILVWj0R65aAJHTBcrAKHG2cU+d/DZ2lDhK2T+Ev2rz7sSEDSDv7hh+vMQEAh4RO/xYY4du0JDcyje5/udyrwPQd3kDbMdXge02p5W0z9kePa7O++3bhL3U93nnvu4mU0etBsmIGI32u++H08BwKwMcMcSjcZQZUFc/5T06BF3XvkWAlEdmFc9oOBGptlc/XoQDHfcEg3NoG0i8Pa+m+GDG3XDKvIejNISh/jSFP7Dv7Pbl5gZ6ggecxu3hxFseJV5JzkKfevJuP4/BX7TvP/GhhQNdTd63LHjPWRYcyyz7is7HHtofo9AUlLFbVceezdM82fI8JHf322GY1D/+HvuGWP+PBne/dvw20tfg9AAgvu9HyJ+Htk6rYangH7kk9BPrPzGCYvGQQ5ykIMc5CAHOchBDnKQgxzkIAc5yEF+jfwPzoxE2rcI5RcAAAAASUVORK5CYII='
// Only the encrypted backup format is accepted. Profiles stay on this origin.
const format='THE-GAME-PUBLIC-2',maxBytes=4*1024*1024
const to64=bytes=>{
 let out=''
 for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(out)
}
const from64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
async function backupKey(password,salt){
 const bytes=new TextEncoder().encode(password)
 const raw=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey'])
 bytes.fill(0)
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
function validPlan(data){
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
 const check=v=>{if(!v)throw Error('Copia incompleta o incompatible.')}
 function walk(v,depth){
  check(depth<40)
  if(v&&typeof v==='object')for(const [k,val] of Object.entries(v)){
   check(!['__proto__','constructor','prototype'].includes(k))
   walk(val,depth+1)
  }
 }
 walk(data,0)
 check(obj(data)&&Object.keys(data).length===3)
 const {tgc_goals:g,tgc_plan:p,tgc_data:d}=data
 check(obj(g)&&obj(p)&&obj(d)&&obj(g.cfg)&&obj(g.hab)&&Array.isArray(g.goals)&&Array.isArray(g.cust))
 for(const k of ['done','count','mis','xp','ev'])check(obj(p[k]))
 const ids=g.cfg.activeIds
 check(Array.isArray(ids)&&ids.length>=1&&ids.length<=3&&new Set(ids).size===ids.length&&ids.every(k=>['c','a','t'].includes(k)&&typeof g.cfg.ids?.[k]==='string'))
 const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x)&&!(x in Object.prototype)
 for(const a of g.goals){
  check(id(a.id)&&ids.includes(a.k)&&typeof a.name==='string'&&Array.isArray(a.ms))
  for(const m of a.ms)check(id(m.id)&&typeof m.title==='string'&&Array.isArray(m.req)&&m.req.every(id)&&Array.isArray(m.missions)&&m.missions.every(x=>id(x.id)&&typeof x.t==='string'))
 }
 for(const h of g.cust)check(id(h.id)&&ids.includes(h.k)&&typeof h.name==='string'&&Array.isArray(h.roots)&&h.roots.every(id))
 for(const h of g.cust)check(Array.isArray(d[h.id]?.hist))
 for(const ds of Object.values(p.count))check(Array.isArray(ds)&&ds.every(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)))
 return data
}
async function seal(data,password){
 if(password.trim().length<12)throw Error('Usá al menos 12 caracteres.')
 const plain=new TextEncoder().encode(JSON.stringify(data))
 if(plain.length>maxBytes)throw Error('El perfil supera los 4 MiB. No se generó el archivo.')
 validPlan(JSON.parse(new TextDecoder().decode(plain)))
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await backupKey(password,salt),plain)
 return JSON.stringify({format,salt:to64(salt),iv:to64(iv),data:to64(new Uint8Array(cipher))})
}
async function unseal(text,password){
 if(text.length>maxBytes*1.4)throw Error('Archivo demasiado grande.')
 const env=JSON.parse(text)
 if(env?.format!==format||typeof env.salt!=='string'||env.salt.length!==24||typeof env.iv!=='string'||env.iv.length!==16||typeof env.data!=='string')throw Error('Formato incorrecto.')
 const salt=from64(env.salt),iv=from64(env.iv),payload=from64(env.data)
 if(salt.length!==16||iv.length!==12||payload.length>maxBytes+16)throw Error('Tamaño incorrecto.')
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},await backupKey(password,salt),payload)
 return validPlan(JSON.parse(new TextDecoder().decode(plain)))
}
function backupPanel(){
 const q=betaPanel('Copia cifrada',`<div class="publicInfo"><p>El archivo incluye el plan, las notas y los registros de este perfil. Guardá tu frase en un lugar seguro. Si la perdés, no podemos recuperarla.</p>
 <label class="ed-f">Frase de respaldo · mínimo 12 caracteres<input id="pass1" type="password" maxlength="256" autocomplete="new-password"></label>
 <label class="ed-f">Repetí la frase<input id="pass2" type="password" maxlength="256" autocomplete="new-password"></label>
 <button class="ns-btn" id="saveEnc">Descargar copia cifrada</button>
 <p role="status" id="result"></p>
 <details class="hm-card"><summary>Restaurar en un perfil nuevo</summary>
 <p>Solo archivos .tg2 propios de esta beta. Tu perfil actual se conserva.</p>
 <label class="ed-f">Archivo<input id="file2" type="file" accept=".tg2"></label>
 <label class="ed-f">Frase del archivo<input type="password" maxlength="256" autocomplete="off" id="unlock"></label>
 <button class="ed-add" id="restoreEnc">Restaurar copia</button><p id="restoreStatus" role="status"></p></details></div>`)
 const field=q('#pass1'),rep=q('#pass2'),save=q('#saveEnc'),msg=q('#result'),restore=q('#restoreEnc'),status=q('#restoreStatus'),unlock=q('#unlock'),file=q('#file2')
 const sheetState=rmSheet
 save.onclick=async()=>{
  if(field.value!==rep.value){msg.textContent='Las frases no coinciden.';return}
  save.disabled=true;msg.textContent='Cifrando en este dispositivo…'
  try{
   const text=await seal({tgc_data:D,tgc_goals:GSTATE,tgc_plan:PSTATE},field.value)
   if(sheetState!==rmSheet)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.download='IDENTITY_'+today()+'.tg2'
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   field.value=rep.value='';msg.textContent='Revisá tus descargas para confirmar que se guardó el archivo .tg2.'
  }catch(e){msg.textContent=e.message||'No se pudo crear el respaldo.'}finally{save.disabled=false}
 }
 restore.onclick=async()=>{
  const f=file.files[0];if(!f||!f.name.toLowerCase().endsWith('.tg2')||!f.size||f.size>maxBytes*1.4||unlock.value.length<12){status.textContent='Elegí tu archivo .tg2 de hasta 5,6 MiB y escribí la frase.';return}
  restore.disabled=true;status.textContent='Verificando…'
  try{
   const data=await unseal(await f.text(),unlock.value)
   if(sheetState!==rmSheet)return
   const id=uid('p'),profilesNow=readProfiles()
   try{
    for(const [k,v] of Object.entries(data))nativeStore.setItem(profileKey+id+':'+k,JSON.stringify(v))
    profilesNow[id]='Copia · '+today()
    nativeStore.setItem(listKey,JSON.stringify(profilesNow))
   }catch{for(const k of Object.keys(data))nativeStore.removeItem(profileKey+id+':'+k);status.textContent='No hay espacio para restaurar el perfil.';return}
   unlock.value='';enterProfile(id)
  }catch{status.textContent='Frase incorrecta, archivo dañado o formato incompatible. Tus datos siguen intactos.'}finally{restore.disabled=false}
 }
}
function privacyPanel(){
 const q=betaPanel('Tus datos',`<div class="publicInfo">
 <p><strong>Beta pública 4.1.5 · New Year Edition · Solo para adultos.</strong> Probá con objetivos cotidianos. Evitá registrar datos sensibles, médicos, financieros o de otras personas.</p>
 <p><b>En tu navegador.</b> Tu plan, tus notas y tus registros se guardan localmente sin cifrar hasta que borres el perfil o los datos del sitio. Quien tenga acceso al navegador podrá verlos. Si usás navegación privada o borrás los datos, podés perder el progreso.</p>
 <p><b>En internet.</b> La app no envía tu plan al creador ni usa Google o rastreadores publicitarios. El alojamiento de GitHub Pages puede procesar datos técnicos, como la dirección IP, para servir y proteger el sitio.</p>
 <p><b>Estadísticas opcionales de este perfil.</b> Si aceptás, enviamos a Identity en ChatGPT Sites un día UTC y códigos de carga, apertura visible, visita, regreso, tiempo por tramos, etapas de la encuesta y guía, inscripción y avance del reto. Guardamos solo totales por día y origen. Los pasos se agrupan por fecha de inicio. Si falla la conexión, reintentamos los envíos durante un máximo de 48 horas. Al desactivar se descartan los pendientes. El alojamiento puede procesar la IP. Sin nombre, hábitos, metas, notas, respuestas ni identificadores de perfil. Al desactivar, se detienen los envíos y se conservan los totales anteriores.</p>
 <button class="ed-add" id="usageToggle">${measurement.enabled()?'Desactivar':'Activar'} estadísticas de uso</button>
 <p>Tu progreso queda en este navegador y no se sincroniza con el otro enlace. Para cambiar de enlace usá una copia cifrada.</p><p><b>Vos decidís.</b> Solo se cifran los archivos .tg2. Si copiás o compartís un resumen, revisá su contenido y el destino. La app no envía opiniones automáticamente.</p>
 <button class="ns-btn" id="copies">Copias cifradas</button><button class="ed-add" id="opinions">Opinar sobre la beta</button>
 <button class="ed-danger" id="erase">Borrar mis datos locales</button></div>`)
 q('#usageToggle').onclick=()=>{measurement.choose(!measurement.enabled());privacyPanel()}
 q('#copies').onclick=backupPanel;q('#opinions').onclick=feedbackPanel;q('#erase').onclick=erasePanel
}
function erasePanel(){
 const q=betaPanel('Borrar datos locales',`<div class="publicInfo"><p>Elegí qué borrar de este navegador. Cerrá las otras pestañas de la beta antes de seguir. Los archivos descargados se conservan.</p>
 <label class="ed-f">Alcance<select id="wipeScope"><option value="one">Solo este perfil · ${esc(readProfiles()[pid])}</option><option value="all">Todos los perfiles de esta beta</option></select></label>
 <p>No podrás deshacer esta acción. Para confirmar, escribí BORRAR.</p><label class="ed-f">Confirmación<input autocomplete="off" id="wipeText"></label><button disabled class="ed-danger" id="wipeNow">Borrar definitivamente</button><button class="ed-add" id="cancelWipe">Cancelar</button></div>`)
 const b=q('#wipeNow'),input=q('#wipeText')
 input.oninput=()=>b.disabled=input.value!=='BORRAR'
 q('#wipeScope').onchange=()=>{input.value='';b.disabled=true}
 q('#cancelWipe').onclick=rmHide
 b.onclick=()=>{
  if(input.value!=='BORRAR')return
  const all=q('#wipeScope').value==='all',remaining=readProfiles()
  const keys=Object.keys(nativeStore).filter(k=>k.startsWith(all?profileKey:prefix))
  keys.forEach(k=>nativeStore.removeItem(k))
  delete remaining[pid]
  if(!all&&Object.keys(remaining).length){nativeStore.setItem(listKey,JSON.stringify(remaining));enterProfile(Object.keys(remaining)[0]);return}
  nativeStore.removeItem(listKey);nativeStore.removeItem(profileKey);session.removeItem(profileKey);location.reload()
 }
}
function feedbackPanel(){
 const q=betaPanel('Tu experiencia',`<div class="publicInfo"><p>Toda crítica es bienvenida. Contá qué te confundió, qué mejorarías o qué te resultó útil. Compartí tu opinión con quien te invitó. No incluyas datos personales ni adjuntes tu copia.</p>
 <label class="ed-f">¿Qué querés contar?<select id="kind"><option>Primera impresión</option><option>Error</option><option>Idea</option><option>Balance de 7 días</option></select></label>
 <label class="ed-f">¿Qué te sirvió o dónde te trabaste?<textarea id="opinion" rows="4" maxlength="600"></textarea></label>
 <label class="ed-chk"><input type="checkbox" id="statsOpt"> Incluir únicamente totales de uso, sin nombres ni notas</label>
 <p id="statsPreview" class="ns-note"></p><button class="ns-btn" id="shareOpinion">Compartir opinión</button><button class="ed-add" id="copyOpinion">Copiar opinión</button><p role="status" id="statusOpinion"></p></div>`)
 const stats=activeKeys().length+' identidades · '+activeGoals().length+' objetivos · '+activeHabits().length+' hábitos · '+new Set(activeHabits().flatMap(h=>D[h.id]?.hist||[])).size+' días con registros de hábitos'
 const msg=q('#statusOpinion')
 q('#statsOpt').onchange=e=>q('#statsPreview').textContent=e.target.checked?stats:''
 const message=()=>['IDENTITY 4.1.5 · '+q('#kind').value,q('#opinion').value.trim(),q('#statsOpt').checked?stats:''].filter(Boolean).join('\n')
 q('#copyOpinion').onclick=()=>copyText(message(),ok=>msg.textContent=ok?'Copiado. Pegalo en un mensaje a quien te invitó.':'El navegador no permitió copiar.')
 if(!navigator.share)q('#shareOpinion').style.display='none'
 else q('#shareOpinion').onclick=async()=>{try{await navigator.share({text:message()})}catch(e){if(e.name!=='AbortError')msg.textContent='Probá copiar la opinión.'}}
}


const iconSets=[
 ['Estudio','📚 📖 ✍️ 🧠 💻 📊 🎓 🧮 🗣️ 🔬 🎧 📝'],
 ['Salud','💧 🥗 🛌 🧘 🌱 🪥 💊 🫖 🧴 🍎 🫀 🥑'],
 ['Movimiento','🏓 🏐 🏃 🏋️ 🚴 🏊 🥊 ⚽ 🏀 🎾 🥾 🛹'],
 ['Vida','🎸 🎨 ♟️ 📷 🐾 💬 🏠 💼 💰 🎯 ☀️ 🌙']
]
function cleanIcon(s){
 const v=String(s||'').trim().slice(0,32)
 return typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('es').segment(v)][0]?.segment||'':Array.from(v)[0]||''
}
function habitTitle(h){
 const icon=cleanIcon(GSTATE.hab[h.id]?.icon)
 return (icon?icon+' ':'')+h.name
}
function iconPickerHTML(id){
 const icon=cleanIcon(GSTATE.hab[id]?.icon)
 return `<details class="iconsPanel"><summary><span class="symbolPreview">${esc(icon)||'＋'}</span>Ícono del hábito <small>Cambiar</small></summary>
 <div class="symbolTools"><input id="customIcon" maxlength="32" placeholder="Pegá un emoji o símbolo" aria-label="Ícono personalizado" value="${esc(icon)}"><button type="button" id="noIcon">Sin ícono</button></div>
 ${iconSets.map(([name,items])=>`<h4>${name}</h4><div class="symbolGrid">${items.split(' ').map(x=>`<button type="button" aria-pressed="${icon===x}" data-symbol="${x}">${x}</button>`).join('')}</div>`).join('')}</details>`
}
function wireIconPicker(sheet){
 const input=sheet.querySelector('#customIcon'),p=sheet.querySelector('.iconsPanel')
 const show=()=>{
   const icon=cleanIcon(input.value)
   p.querySelector('.symbolPreview').textContent=icon||'＋'
   p.querySelectorAll('[data-symbol]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.symbol===icon)))
 }
 input.oninput=show
 input.onchange=()=>{input.value=cleanIcon(input.value);show()}
 p.onclick=e=>{
   const b=e.target.closest('[data-symbol],#noIcon');if(!b)return
   input.value=b.dataset.symbol||'';show();p.open=false
   p.querySelector('summary').focus({preventScroll:true})
 }
}
const homeNames={start:'Primeros pasos',habits:'Hábitos',monday:'Aviso del lunes',debt:'Penalidades',strategy:'Progreso estratégico',discipline:'Disciplina',diagnosis:'Diagnóstico',settings:'Ajustes'}
function homePrefs(cfg){
 const keys=Object.keys(homeNames),known=k=>keys.includes(k)
 return {order:[...new Set([...(Array.isArray(cfg?.order)?cfg.order.filter(known):[]),...keys])],hidden:Array.isArray(cfg?.hidden)?cfg.hidden.filter(known):['strategy','diagnosis']}
}
function arrangeHome(host){
 const pref=homePrefs(GSTATE.cfg.home)
 const cards=[...host.children]
 for(const id of pref.order){
   const el=cards.find(c=>c.dataset.home===id)
   if(!el)continue
   el.hidden=pref.hidden.includes(id)
   host.appendChild(el)
 }
}
function organizeHome(){
 let v=homePrefs(GSTATE.cfg.home)
 const q=betaPanel('Organizar inicio',`<p class="ns-desc">Identidades, Temporada y Tu día / Tu rutina siempre van primero. Podés ocultar o mover las demás tarjetas. Algunas aparecen solo cuando hay datos.</p>
 <div id="cardRows"></div><button class="ed-add" id="allCards">Restablecer orden y mostrar todo</button>
 <div class="lookFoot"><button class="ed-add" id="homeCancel">Cancelar</button><button class="ns-btn" id="homeSave">Guardar</button></div>`)
 const rows=q('#cardRows')
 function draw(){
   rows.innerHTML=v.order.map((key,i)=>{
     const shown=!v.hidden.includes(key),title=homeNames[key]
     return `<div class="orderLine" data-card="${key}"><button aria-pressed="${shown}" data-move="0"><i aria-hidden="true">${shown?'✓':''}</i>${title}</button><button data-move="-1" aria-label="Subir ${title}" ${i===0?'disabled':''}>↑</button><button data-move="1" aria-label="Bajar ${title}" ${i===v.order.length-1?'disabled':''}>↓</button></div>`
   }).join('')
 }
 draw()
 rows.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const key=b.parentElement.dataset.card,i=v.order.indexOf(key),delta=Number(b.dataset.move)
  if(!delta)v.hidden=v.hidden.includes(key)?v.hidden.filter(x=>x!==key):[...v.hidden,key]
  else{const j=i+delta;if(j<0||j>=v.order.length)return;[v.order[i],v.order[j]]=[v.order[j],v.order[i]]}
  draw()
  const el=rows.querySelector('[data-card="'+key+'"]')
  el.querySelector('[data-move="'+delta+'"]').focus({preventScroll:true})
  el.scrollIntoView({block:'nearest'})
 }
 q('#allCards').onclick=()=>{v=homePrefs({hidden:[]});draw()}
 q('#homeCancel').onclick=rmHide
 q('#homeSave').onclick=()=>{
  const prev=GSTATE.cfg.home;GSTATE.cfg.home=v
  try{db.setItem(GOALS_KEY,JSON.stringify(GSTATE))}catch{GSTATE.cfg.home=prev;return}
  saveGoals();rmHide();renderHome();window.scrollTo(0,0)
 }
}
let inFocus=false,focusScroll=0
let focusPane='map',focusEvents=''
let focusHelpAfterSetup=false
function openFocus(showHelp=false){
 if(inFocus)return
 focusPane='map';focusScroll=window.scrollY;inFocus=true
 document.body.classList.add('inFocus')
 document.getElementById('todayOnly').hidden=false;
 drawFocus();window.scrollTo(0,0)
 const intro=document.getElementById('focusIntro')
 intro.open=showHelp
 ;(showHelp?intro.querySelector('summary'):document.getElementById('endFocus')).focus({preventScroll:true})
}
function leaveFocus(){
 inFocus=false;document.body.classList.remove('inFocus')
 document.getElementById('todayOnly').hidden=true
 setTab(curTab,true);window.scrollTo(0,focusScroll)
}
function focusList(td){
 const mon=weekMonday(td)
 return activeHabits().filter(h=>{
  const d=D[h.id]
  if(!d||isOff(h.id,td))return false
  const freq=FREQ_NUM[rulesAt(h.id,td)?.f||h.f]||7
  if(freq===7||d.hist.includes(td))return true
  const available=datesInWeek(mon).filter(x=>!isOff(h.id,x)).length
  return d.hist.filter(x=>x>=mon&&x<td).length<Math.min(freq,available)
 })
}
function drawFocus(){
 if(!inFocus)return
 const td=today(),list=focusList(td),done=list.filter(h=>D[h.id].hist.includes(td)),remaining=list.filter(h=>!D[h.id].hist.includes(td))
 const ranked=nextActions(Infinity)
 const host=document.getElementById('todayOnly')
 const row=(h,checked)=>{
  const m=habMeta(h.id),goal=areaOf(m.goal),slot=GSTATE.cfg.slots?.find(x=>x.id===h.id&&x.date===td),v=D[h.id].entries?.[td]?.amount??(checked?m.target:0)
  return `<button class="focusRow" data-do="${esc(h.id)}"><span class="focusCheck" aria-hidden="true">${checked?'✓':''}</span><span>${esc(habitTitle(h))}<small>${slot?esc(slot.time)+' · ':''}${goal&&!goal.archived?esc(goal.name)+' · ':''}${isLocked(h.id)?'Bloqueado · ver penalidades':m.target?esc(v+' / '+m.target+' '+m.unit):checked?'Completado · tocar para revisar':esc(ID_CFG[h.k].label)}</small></span></button>`
 }
 const map=focusPane==='map',wasOpen=host.querySelector('#finishedMap')?.open
 const completed=activeMs().filter(m=>!m.locked&&((rmIsDone(m)&&(m.count?PSTATE.count[m.id]?.includes(td):PSTATE.done[planKey(m)]?.d===td))||m.missions.some(x=>PSTATE.mis[x.id]===td)))
 const history=completed.map(m=>{
  const names=m.missions.filter(x=>PSTATE.mis[x.id]===td).map(x=>x.t)
  return `<button class="focusRow" data-task="${esc(m.id)}"><span>✓</span><span>${esc(m.title)}<small>${esc([areaOf(m.area).name,rmIsDone(m)?'Hito completado':'Misiones de hoy',...names].join(' · '))}</small></span></button>`
 }).join('')

 const expanded=host.querySelector('#doneFocus')?.open,moreOpen=host.querySelector('#morePlan')?.open,showHelp=host.querySelector('#focusIntro')?.open
 host.innerHTML=`<div class="focusHead"><span>◎ Concentración</span><button id="endFocus">Salir</button></div>
 <p class="focusDate">${esc(fmtD(td))} · Temporada</p><h1>${esc(seasonNow()?.name||'Sin temporada')}</h1>
 <details id="focusIntro" ${showHelp?'open':''}>
  <summary>Cómo usar Concentración</summary>
  <ol>
   <li>En <b>Próximas acciones</b>, elegí un hito disponible. Abrilo para ver sus misiones y elegí una para empezar.</li>
   <li>Si hoy querés trabajar en una rutina, tocá <b>Hábitos</b> y elegí uno. Podés revisar lo registrado en <b>Completados hoy</b>.</li>
   <li>Tocá <b>Salir</b> cuando quieras volver a la vista completa.</li>
  </ol>
 </details>
 ${dailyRoutine()}
 <div id="focusTabs" role="group" aria-label="Vista de concentración"><button data-pane="map" aria-pressed="${map}">Próximas acciones</button><button data-pane="hab" aria-pressed="${!map}">Hábitos · ${done.length}/${list.length}</button></div>
 ${map?`${focusRanks(ranked)||'<p class="ns-note">Sin hitos pendientes disponibles.</p>'}
 ${history?`<details id="finishedMap" ${wasOpen?'open':''}><summary>Avances de hoy · ${completed.length}</summary>${history}</details>`:''}`:`
 ${list.length?'<h2>Constancia de hoy</h2>':'<p class="ns-note">Hoy no tenés hábitos programados.</p>'}
 ${list.length?`<div class="focusBar"><i style="width:${100*done.length/list.length}%"></i></div><p class="ns-note">${done.length} de ${list.length} hábitos completados</p>`:''}
 ${remaining.map(h=>row(h,false)).join('')}
 ${list.length&&!remaining.length?'<p class="ns-desc">Completaste tus hábitos de hoy.</p>':''}
 ${done.length?`<details id="doneFocus" ${expanded?'open':''}><summary>Completados hoy · ${done.length}</summary>${done.map(h=>row(h,true)).join('')}</details>`:''}`}`
 wireRut(host)
 host.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>{
  focusPane=b.dataset.pane;drawFocus()
  host.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 })
 if(moreOpen&&host.querySelector('#morePlan'))host.querySelector('#morePlan').open=true
 host.querySelector('#endFocus').onclick=leaveFocus

 host.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.do
   if(isLocked(id)&&!D[id].hist.includes(td))return openHabitDash(id)
   if(D[id].entries?.[td])return logDay(id)
   toggle(id);drawFocus()
 })
 host.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>rmOpenSheet(b.dataset.task))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawFocus()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inFocus&&!rmSheet&&!dash.k)leaveFocus()},true)
const milestones=[0,30,120,270,480]
const emblems=['🌱','🧭','🦊','🦉','🐉']
function rewardXP(){return Math.max(Number(PSTATE.bestProgress)||0,xpSum())}
function avatarMark(){return emblems.includes(GSTATE.cfg.avatar)?GSTATE.cfg.avatar:'◉'}
function showPlayer(){
 const el=document.getElementById('profileBtn')
 el.textContent=avatarMark()+' '+readProfiles()[pid]
}
function rewardPanel(){
 return `<details class="hm-card"><summary>Avatar y emblemas · ${rewardXP()} XP récord</summary><p class="ns-note">Elegí un emblema como avatar del perfil. Se desbloquean con Progress XP.</p><div class="avatarOptions">${['◉',...emblems].map((x,i)=>{
 const amount=milestones[i-1]||0
 return `<button data-emblem="${x}" ${rewardXP()<amount?'disabled':''} aria-label="Avatar ${x} · ${amount} XP">${x}<small>${i===0?'Original':amount?amount+' XP':'Libre'}</small></button>`
 }).join('')}</div></details>`
}
function levelNotice(label){
 if(failed||document.body.classList.contains('practicing'))return
 const el=document.getElementById('rankNotice')
 el.textContent='✦  '+label;el.hidden=false
 clearTimeout(el.timer);el.timer=setTimeout(()=>el.hidden=true,2500)
}
function celebrateHabit(id,prev,next){
 const a=getRank(prev,HABIT_RANKS),b=getRank(next,HABIT_RANKS)
 if(b.m>a.m)levelNotice('Nuevo rango · '+b.n)
}


let memoryOnly=false
function storage(key){
 try{const store=window[key];store.getItem('tg');return store}catch{
 memoryOnly=true;const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 }}
const session=storage('sessionStorage'),nativeStore=storage('localStorage'),profileKey='tg.public.v2:',listKey=profileKey+'profiles'
let failed=false
function warning(){
 failed=true
 const a=document.getElementById('save-error');a.hidden=false
 a.textContent='No se pudo guardar. Mantené esta pestaña abierta y descargá una copia desde Perfiles.'
}
function readProfiles(){return JSON.parse(nativeStore.getItem(listKey)||'{"base":"Mi perfil"}')}
const pid=[session.getItem(profileKey),nativeStore.getItem(profileKey)].find(k=>k&&Object.hasOwn(readProfiles(),k))||Object.keys(readProfiles())[0]
const prefix=profileKey+pid+':'
// Per-document state, never persisted. No request until the active profile opts in.
const startupCount=(()=>{
 let loaded=false,visible=false,ready=false,cohort
 function count(event){
   try{
    fetch('https://the-game-identidades.awaredough32.chatgpt.site/usage',{redirect:'error',method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({event,cohort}),keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})
   }catch{}
 }
 function sync(isReady=false){
   if(isReady)ready=true
   try{
    if(memoryOnly||location.hash==='#verificar-analitica'||JSON.parse(nativeStore.getItem(prefix+'usageV2')||'{}')?.allow!==true)return
    if(!loaded){loaded=true;cohort=new Date().toISOString().slice(0,10);count('loads415')}
    if(ready&&!visible&&!document.hidden){visible=true;count('ready415')}
   }catch{}
 }
 sync()
 return sync
})()
let db={getItem:k=>nativeStore.getItem(prefix+k),removeItem:k=>nativeStore.removeItem(prefix+k),setItem(k,v){
 try{nativeStore.setItem(prefix+k,v)}catch(e){warning();throw e}
}}
if(memoryOnly)warning()
window.addEventListener('storage',e=>{if(!e.key||e.key===listKey&&!Object.hasOwn(readProfiles(),pid)||e.key===prefix+'tgc_goals'&&e.newValue===null)location.reload()})
function enterProfile(id){nativeStore.setItem(profileKey,id);session.setItem(profileKey,id);location.reload()}
function betaPanel(title,html){
 rmSheet={beta:true}
 const el=document.getElementById('node-sheet')
 el.className='dash-sheet'
 el.innerHTML='<div class="dash-top"><div><div class="dash-kicker">IDENTITY 4.1.5</div><div class="ns-title" id="ns-title"></div></div><button id="ns-close" class="dash-close" aria-label="Cerrar">✕</button></div>'+html
 el.querySelector('#ns-title').textContent=title
 el.querySelector('#ns-close').onclick=rmHide
 el.scrollTop=0;rmShow()
 return s=>el.querySelector(s)
}
function profiles(){
 const all=readProfiles()
 const q=betaPanel('Perfiles locales',`<p class="ns-desc">Cada navegador guarda su propio progreso. Cualquiera que use este navegador puede abrir estos perfiles. No hay contraseña ni sincronización automática entre dispositivos.</p>
 ${Object.entries(all).map(([id,name])=>`<button class="ed-add" data-profile="${esc(id)}">${id===pid?'✓ ':''}${esc(name)}</button>`).join('')}
<button class="ns-btn" id="exportBeta">Copias cifradas</button>
 <label class="ed-f"><span>Modo de este perfil</span><select id="mode"><option value="soft">Flexible · sin penalidad automática</option><option value="normal">Equilibrado · sin bloqueo</option><option value="hard">Competitivo · bloqueo a las 3 deudas</option></select></label>
 <label class="ed-f"><span>Nombre del perfil</span><input maxlength="30" id="newName" value="${esc(all[pid])}"></label>
 <button class="ed-add" id="rename">Renombrar perfil actual</button>
 <button class="ed-add" id="create">Crear perfil vacío con ese nombre</button>
<button class="ed-add" id="yourPrivacy">Privacidad y borrado</button><p class="ed-msg" role="alert" id="profileError"></p>`)
 q('#mode').value=GSTATE.cfg.mode||'normal'
 q('#mode').onchange=e=>{GSTATE.cfg.mode=e.target.value;saveGoals();render();rmRefresh()}
 document.querySelectorAll('[data-profile]').forEach(b=>b.onclick=()=>b.dataset.profile===pid?rmHide():enterProfile(b.dataset.profile))
 q('#exportBeta').onclick=backupPanel;q('#yourPrivacy').onclick=privacyPanel
 const create=async op=>{
 try{
 const name=q('#newName').value.trim();if(!name)throw Error('Escribí un nombre.')
 const id=op==='rename'?pid:uid('p')
 const next=readProfiles();next[id]=name===all[pid]&&id!==pid?name+' · copia':name
 nativeStore.setItem(listKey,JSON.stringify(next));enterProfile(id)
 }catch(e){q('#profileError').textContent=e.message}
 }
 q('#rename').onclick=()=>create('rename');q('#create').onclick=()=>create('new')
}
function rulesAt(id,date){
 const m=GSTATE.hab[id]||{}
 return (m.rules||[]).filter(x=>x.from<=date).at(-1)
}
function changeRule(c,f,days,from){
 const m=habMeta(c.id)
 if(!m.rules)m.rules=[{from:'0001-01-01',f:c.f,days:null,rest:m.rest!==false}]
 m.rules=m.rules.filter(x=>x.from<from)
 m.rules.push({from,f,days})
 c.f=rulesAt(c.id,today()).f
}
// La guía orienta, pero nunca otorga XP por pulsar «Continuar».
let guideStep=0
function realGuide(){
 if(!guideStep||document.body.classList.contains('practicing'))return false
 const state=readJourney()
 return GSTATE.onboarded&&state.started&&!state.paused&&!state.finished
}
function realHint(text){
 return realGuide()?`<p class="realHint">${esc(text)}</p>`:''
}
// Posponer toda la operación, incluso la sincronización de contadores y rachas.
function thetaHitKind(t){
 if(t.count&&rmCount(t)+1<t.count)return 'repeat'
 return areaOf(t.area)?.ms.every(x=>x.id===t.id||rmIsDone(x))?'last':'milestone'
}
function checkEntry(label,commit,kind='habit'){
 const hit=kind==='milestone'||kind==='last'||kind==='repeat'
 if(!realGuide())return commit()
 const journey=readJourney(),key=hit?'hitConfirmed':'habitConfirmed'
 if(journey[key]||journey.first&&journey.first<today()||[...challengeActivity()].some(d=>d<today()))return commit()
 document.getElementById('realTitle').textContent=hit?'¿Ya cumpliste este hito?':'¿Ya hiciste esta acción?'
 document.getElementById('realWhy').textContent=hit?'El avance empieza con la acción. Marcá el hito solo si ya lo cumpliste. Si todavía te falta, volvé cuando estés listo.':'Marcá la casilla solo si ya lo hiciste. Cuando tengas un rato, podés empezar con apenas dos minutos.'
 document.getElementById('realLater').textContent='Volver por ahora'
 document.getElementById('realYes').textContent=hit?'Sí, cumplí el hito':'Sí, ya lo hice'
 if(kind==='last'){
  document.getElementById('realWhy').textContent='El avance empieza con la acción. Este es el último hito del mapa. Al marcarlo también completás el objetivo. Si te quedan etapas, volvé y sumalas con «＋ Hito».'
  document.getElementById('realYes').textContent='Sí, alcancé el objetivo'
 }
 if(kind==='repeat'){
  document.getElementById('realTitle').textContent='¿Ya hiciste esta repetición?'
  document.getElementById('realWhy').textContent='Sumá solo la práctica que ya hiciste. Podés volver cuando tengas tiempo.'
  document.getElementById('realYes').textContent='Sí, sumar una repetición'
 }
 const dialog=document.getElementById('realCheck')
 if(dialog.open)return
 const day=today()
 const yes=document.getElementById('realYes'),later=document.getElementById('realLater')
 document.getElementById('realAction').textContent=label
 function finish(save){
  if(!dialog.open)return
  yes.onclick=later.onclick=dialog.oncancel=null
  dialog.close()
  if(!save)return
  if(day!==today()){showToast('Cambió el día',0,'Revisá la fecha antes de registrar.');return}
  db.setItem("journeyV1",JSON.stringify({...readJourney(),[key]:true}))
  commit()
  queueMicrotask(paintJourney)
 }
 yes.onclick=()=>finish(true)
 later.onclick=()=>finish(false)
 dialog.oncancel=e=>{e.preventDefault();finish(false)}
 dialog.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()}
 dialog.showModal()
}
function logDay(id,ds=today()){
 const h=HABITS.find(x=>x.id===id),d=D[id],m=habMeta(id),entry=d.entries?.[ds]||{},done=d.hist.includes(ds)
 const q=betaPanel(habitTitle(h),`<label class="ed-f"><span>Fecha del registro</span><input id="day" type="date" max="${today()}" value="${ds}"></label>
 <div class="ed-row"><button id="yday" class="ed-add">Ayer</button><button id="now" class="ed-add">Hoy</button></div>
 <p class="ns-note">${done?'Completado':'Sin completar'} · ${esc(rulesAt(id,ds)?.f||h.f)}</p>
 ${m.target?`<label class="ed-f"><span>Cantidad · meta de ${m.target} ${esc(m.unit)}</span><input id="amount" type="number" min="0" step="any" value="${entry.amount??(done?m.target:0)}"></label><p id="percent" class="ns-note"></p>`:''}
 <label class="ed-f"><span>Calidad</span><select id="qual">${QUALITIES.filter(x=>!x.autoOnly).map(x=>`<option value="${x.id}" ${(d.qualityLog[ds]||'good')===x.id?'selected':''}>${x.label} · ${x.delta*dMult()} XP</option>`).join('')}</select></label>
 <label class="ed-f"><span>Nota del día</span><input id="note" maxlength="220" value="${esc(entry.note)}"></label>
 ${!done&&ds===today()?realHint(m.target?'Primero hacé el hábito. Anotá la cantidad real y guardá el registro. La guía avanza cuando alcanzás la meta.':'Primero hacé el hábito. Después tocá «Guardar registro» para avanzar en la guía.'):''}
 <button class="ns-btn" id="record">Guardar registro</button>
 ${done||d.entries?.[ds]?'<button class="ed-danger" id="clearDay">Quitar registro de este día</button>':''}
 <button class="ed-add" id="config">Editar hábito</button>
 <p class="ns-note">Últimos registros</p><div class="recent">${[...new Set([...d.hist,...Object.keys(d.entries||{})])].sort().reverse().slice(0,14).map(x=>`<button class="rules-btn" data-when="${esc(x)}">${fmtShort(x)}</button>`).join('')||'Todavía no hay registros.'}</div>`)
 thetaDock(document.getElementById('node-sheet'))
 q('#day').onchange=e=>{if(e.target.value&&e.target.value<=today())logDay(id,e.target.value);else e.target.value=ds}
 q('#yday').onclick=()=>logDay(id,addDays(today(),-1));q('#now').onclick=()=>logDay(id)
 q('#config').onclick=()=>rmOpenEdHab(id)
 document.querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>logDay(id,b.dataset.when))
 const amt=q('#amount')
 if(amt){amt.oninput=()=>q('#percent').textContent=Math.round(+amt.value/m.target*100)+' % de la meta · al llegar al 100 % suma a la racha';amt.oninput()}
 function commit(clear,confirmed=false){
 if(amt&&!clear&&(!amt.value||!amt.checkValidity())){amt.required=true;amt.reportValidity();return}
 const on=!clear&&(!amt||+amt.value>=m.target)
 if(!done&&on&&isLocked(id))return showToast(h.name,0,'Saldá una penalidad para continuar')
 if(!confirmed&&!done&&on&&(ds===today()||thetaFirstLog()))return checkEntry(habitTitle(h),()=>commit(false,true))
 const explain=on&&!done&&thetaFirstLog()
 const prev=JSON.stringify([D,PSTATE]),oldRankXP=habitXP(h),before=xpReader()(h.k)
 d.entries??={}
 if(clear)delete d.entries[ds];else d.entries[ds]={amount:amt?+amt.value:null,note:q('#note').value.trim(),target:m.target||0}
 d.hist=d.hist.filter(x=>x!==ds)
 if(on){d.hist.push(ds);d.hist.sort();d.qualityLog[ds]=q('#qual').value}else delete d.qualityLog[ds]
 if(ds===today())d.completedAt=on?Date.now():0
 if(on!==done)habSyncToChain(id,on,ds)
 if(ds<D._start)D._start=ds
 d.prevStreak=calcStreak(d.hist,h.f);d.best=Math.max(d.prevStreak,...d.hist.map(x=>calcStreak(d.hist,h.f,x)))
 for(const date of Object.keys(d.blunderLog||{}))if(date>=ds&&calcStreak(d.hist,rulesAt(id,date)?.f||h.f,date,id,true)>0){
 delete d.blunderLog[date];D._debts=(D._debts||[]).filter(x=>x.hid!==id||x.kind!=='break'||x.date!==date||x.paid)
 }
 saveData(D);savePlan();finishHabitChange();if(ds===today())celebrateHabit(id,oldRankXP,habitXP(h))
 if(explain)thetaDiscipline(h,before.d,ds)
 if(on&&!done)xpFeedback(h.k,before,'¡Hábito registrado!',d.prevStreak,q('#qual')?.value||'good',h.name)
 if(!failed&&!document.body.classList.contains('practicing')){
 const undo=document.getElementById('undo-day')
 clearTimeout(undo.timer);undo.hidden=false;undo.onclick=()=>{[D,PSTATE]=JSON.parse(prev);saveData(D);savePlan();undo.hidden=true;finishHabitChange()}
 undo.timer=setTimeout(()=>undo.hidden=true,7000)
 }
 }
 if(!done)thetaLogFields(q,amt)
 q('#record').onclick=()=>commit(false)
 if(q('#clearDay'))q('#clearDay').onclick=()=>commit(true)
}
function goalDetails(g,se,isNew){
  return `
    ${se?`<label class="ed-chk pickRow"><input id="ed-season" type="checkbox" ${se.pri.includes(g.id)?'checked':''}>Incluir en «${esc(se.name)}»</label>`:''}
    <details class="pathDetails" ${isNew?'':'open'}><summary>Meta, prioridad y fecha · Opcional</summary>
    <label class="ed-f"><span>Meta (cómo se ve cumplido)</span><input id="ed-goal" maxlength="90" value="${esc(g.goal)}" placeholder="Ej. Clases en marcha"></label>
    <label class="ed-f"><span>Contexto (opcional)</span><textarea id="ed-ctx" maxlength="500">${esc(g.ctx)}</textarea></label>
    <label class="ed-f"><span>Categoría estratégica</span><select id="ed-cat">${CAT_KEYS.map(c=>`<option value="${c}"${c===catOf(g)?' selected':''}>${CATS[c][1]}</option>`).join('')}</select></label>
    <div class="ed-row">
      <label class="ed-f"><span>Prioridad</span><select id="ed-prio">${[1,2,3].map(p=>`<option value="${p}"${p===g.prio?' selected':''}>${['','Alta','Media','Baja'][p]}</option>`).join('')}</select></label>
      <label class="ed-f"><span>Fecha límite</span><input id="ed-due" type="date" value="${esc(g.due)}"></label>
    </div>
    <p class="ns-note">La prioridad ordena tus acciones. La temporada se elige aparte.</p></details>`
}
function writeGoal(sheet,name,k,se,g=null){
    const isNew=!g
    const o=isNew?{id:uid('g'),ms:[],archived:false}:g;
    o.name=name;o.k=k;o.goal=sheet.querySelector('#ed-goal').value.trim();o.ctx=sheet.querySelector('#ed-ctx').value.trim();
    o.cat=sheet.querySelector('#ed-cat').value;o.prio=+sheet.querySelector('#ed-prio').value;o.due=sheet.querySelector('#ed-due').value||'';
    if(isNew){GSTATE.goals.push(o);GSTATE.cfg.thetaIntro=false}
    if(se){
     const include=sheet.querySelector('#ed-season').checked
     if(include&&!se.pri.includes(o.id))se.pri.push(o.id)
     if(!include)se.pri=se.pri.filter(id=>id!==o.id)
    }
    return o
}
function habitGoalForm(se){
  return `<button class="ed-add" type="button" id="eh-add-goal" aria-controls="eh-new-goal" aria-expanded="false">＋ Crear un objetivo</button>
  <section id="eh-new-goal" hidden aria-label="Nuevo objetivo asociado">
    <label class="ed-f"><span>Nombre del objetivo</span><input id="eh-goal-name" maxlength="60" autocomplete="off" placeholder="Ej. Correr 5 km" aria-describedby="eh-goal-help eh-goal-error"></label>
    <div id="eh-goal-error" role="alert"></div>
    <p class="ns-note" id="eh-goal-help">El hábito tendrá un contador en el Road map. La meta inicial es su frecuencia semanal y se puede editar.</p>
    ${goalDetails({goal:'',ctx:'',prio:2,due:''},se,true)}
  </section>`
}
function wireHabitGoal(sheet,identity){
  const q=id=>sheet.querySelector('#'+id)
  const add=q('eh-add-goal'),box=q('eh-new-goal'),field=q('eh-goal-name'),assoc=q('assoc'),error=q('eh-goal-error')
  function clear(){
    error.textContent=''
    field.removeAttribute('aria-invalid')
  }
  function refresh(){
    q('eh-save').textContent=box.hidden
      ?(identity.creating?'Crear identidad y hábito':'Crear hábito')
      :(identity.creating?'Crear identidad, objetivo y hábito':'Crear objetivo y hábito')
  }
  add.onclick=()=>{
    box.hidden=!box.hidden
    assoc.disabled=!box.hidden
    add.setAttribute('aria-expanded',String(!box.hidden))
    add.textContent=box.hidden?'＋ Crear un objetivo':'Cancelar nuevo objetivo'
    clear();refresh()
    if(!box.hidden)field.focus()
  }
  field.oninput=clear
  return {refresh,read(){
    if(box.hidden)return ''
    const name=field.value.trim()
    if(name&&name.length<=60)return name
    error.textContent=name?'Usá hasta 60 caracteres.':'Escribí el nombre del objetivo o cancelá el nuevo objetivo.'
    field.setAttribute('aria-invalid','true');field.focus()
    return null
  }}
}
function editFields(c,isNew,se,withinGoal=false){
 const m=isNew?{goal:rmSheet.goalId||"",kind:withinGoal?'linked':'maint'}:GSTATE.hab[c.id]||{},rule=m.rules?.at(-1)
 return `${!isNew?`<label class="ed-f"><span>Aplicar nueva frecuencia y descansos</span><select id="when"><option value="next">Desde el próximo lunes · ${fmtShort(addDays(weekMonday(today()),7))}</option><option value="today">Desde hoy</option></select></label>`:''}
 ${withinGoal?'':` <label class="ed-f"><span>Objetivo asociado · con contador</span><select id="assoc"><option value="">Sin objetivo</option>${GSTATE.goals.filter(x=>!x.archived||x.id===m.goal).map(x=>`<option value="${esc(x.id)}" ${x.id===m.goal?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
 ${isNew?habitGoalForm(se):''}
`}
 <details class="hm-card"><summary>Medición y descanso</summary>
 <div class="ed-row"><label class="ed-f"><span>Meta por día</span><input id="target" type="number" step="any" min="0" value="${m.target||''}" placeholder="Opcional"></label><label class="ed-f"><span>Unidad</span><input id="unit" maxlength="18" value="${esc(m.unit)}" placeholder="Minutos"></label></div>
 <label class="ed-chk"><input type="checkbox" id="customRest" ${rule?.days?'checked':''}> Personalizar días de descanso</label>
 <div class="days">${['D','L','M','X','J','V','S'].map((v,i)=>`<label><input type="checkbox" value="${i}" ${rule?.days?.includes(i)?'checked':''}><span>${v}</span></label>`).join('')}</div>
 <p class="ns-note">Marcá los días libres. Sin personalizar, se usa el descanso general.</p></details>
 <details class="hm-card"><summary>Tipo y penalidades</summary><label class="ed-f"><span>Tipo</span><select id="kind">${Object.entries(HAB_KINDS).map(([v,l])=>`<option value="${v}" ${m.kind===v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="ed-chk"><input id="noPen" type="checkbox" ${m.noPen?'checked':''}> Sin penalidades automáticas</label>
 ${[...RUT_HABS,SPORT_HAB].includes(c.id)?`<label class="ed-chk"><input type="checkbox" id="autoFreq" ${c.manual?'':'checked'}> Tomar frecuencia de la rutina</label>`:''}`
}
function wireEdit(sheet,c,isNew){
 const freqField=sheet.querySelector('#eh-f'),hint=sheet.querySelector('#thetaShields')
 if(freqField&&hint){
  const sync=()=>{const n=FREQ_NUM[freqField.value]||7,m=7-n;hint.textContent=m?'🛡 '+m+(m===1?' escudo':' escudos')+' por semana completa. Los días de descanso protegen tu racha sin sumar XP.':'Cada día que cumplís suma a tu racha. Sin escudos semanales.'}
  freqField.addEventListener('change',sync);sync()
 }

 const q=s=>sheet.querySelector(s),rule=GSTATE.hab[c.id]?.rules?.at(-1)
 if(rule)q('#eh-f').value=rule.f
 if(rule?.from>today()){q('#when').parentElement.insertAdjacentHTML('afterend','<p class="ns-note">Cambio programado para '+fmtShort(rule.from)+'. Frecuencia actual · '+esc(c.f)+'</p>')}
 if(q('#when')){
 const box=q('#when').parentElement,refresh=()=>{const v=q('#customRest').checked?[...sheet.querySelectorAll('.days input:checked')].map(x=>+x.value):null
 box.hidden=q('#eh-f').value===(rule?.f||c.f)&&JSON.stringify(v)===JSON.stringify(rule?.days??null)}
 sheet.querySelectorAll('#eh-f,#customRest,.days input').forEach(x=>x.addEventListener('change',refresh));refresh()
 }
 const sync=()=>{q('.days').hidden=!q('#customRest').checked;q('#eh-f').disabled=!!q('#autoFreq')?.checked}
 q('#customRest').onchange=sync;if(q('#autoFreq'))q('#autoFreq').onchange=sync;sync()
 if(isNew)return
 q('#recordDay').onclick=()=>logDay(c.id)
 q('#duplicate').onclick=()=>{
 const o={...c,id:uid('h_'),name:(c.name.slice(0,30)+' · copia'),roots:[]}
 delete o.parkedCounters;delete o.boundGoal;delete o.guideCounter
 GSTATE.cust.push(o);const {arch,rules,...m}=habMeta(c.id);GSTATE.hab[o.id]={...m}
 regHabit(o);saveGoals();saveData(D);render();rmRefresh();rmOpenEdHab(o.id)
 }
}

// ── HABITS ───────────────────────────────────────────────
let HABITS = [];
const RUT_HABS=['rut_train','rut_meals'];



const PARENTS={};

const ID_CFG={c:{label:'Mente'},a:{label:'Creatividad'},t:{label:'Cuerpo'}};
const ID_DEF={c:'Mente',a:'Creatividad',t:'Cuerpo'};

const HABIT_RANKS=[
  {n:'Inicio',m:0},{n:'Primera victoria',m:35},{n:'En proceso',m:75},
  {n:'Habito formado',m:165},{n:'Consistencia real',m:330},
  {n:'Mentalidad fuerte',m:500},{n:'Disciplina solida',m:750},
  {n:'Trascendencia',m:1250},{n:'Ascendido',m:1900},
];

const ID_RANKS=[
  {n:'Iniciado',m:0},{n:'Aprendiz',m:125},{n:'Practicante',m:400},
  {n:'Comprometido',m:1000},{n:'Disciplinado',m:2100},
  {n:'Maestro',m:3750},{n:'Ascendido',m:6000},
];

// ── QUALITY SYSTEM ───────────────────────────────────────
// Deltas son los puntos REALES. calcPoints los lee desde qualityLog.
// bonusPts ya no se usa para calidad — solo para penalizaciones de blunder.
const QUALITIES=[
  {id:'brilliant',symbol:'!!', label:'Brilliant',cls:'q-brilliant',delta:+3,color:'var(--q-brilliant)'},
  {id:'great',    symbol:'!',  label:'Great',    cls:'q-great',    delta:+2,color:'var(--q-great)'},
  {id:'good',     symbol:'!?', label:'Good',     cls:'q-good',     delta:+1,color:'var(--q-good)'},
  {id:'dubious',  symbol:'?!', label:'Dubious',  cls:'q-dubious',  delta:-1,color:'var(--q-dubious)'},
  {id:'mistake',  symbol:'?',  label:'Mistake',  cls:'q-mistake',  delta:-2,color:'var(--q-mistake)'},
  {id:'blunder',  symbol:'??', label:'Blunder',  cls:'q-blunder',  delta:-3,color:'var(--q-blunder)',autoOnly:true},
];
function getQuality(qid){return QUALITIES.find(q=>q.id===qid)||QUALITIES[2];}

const FREQ_NUM={'Diario':7,'6x/sem':6,'5x/sem':5,'4x/sem':4,'3x/sem':3,'2x/sem':2,'Semanal':1};

// ── UTILS ────────────────────────────────────────────────
function today(){return localStr(new Date())}
function localStr(d){
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function addDays(ds,n){const d=new Date(ds+'T12:00:00');d.setDate(d.getDate()+n);return localStr(d);}
function weekMonday(ds){
  const d=new Date(ds+'T12:00:00');
  const day=d.getDay();d.setDate(d.getDate()+(day===0?-6:1-day));return localStr(d);
}
function datesInWeek(mon){return Array.from({length:7},(_,i)=>addDays(mon,i));}

// ── STREAK ───────────────────────────────────────────────
// Para hábitos diarios: días consecutivos clásicos.
// Para hábitos no-diarios: días REALES de cumplimiento acumulados.
//   · Semana con cuota cumplida → sumar completions reales de esa semana
//   · Semana con cuota parcial cubierta por escudos → racha congelada (no suma, no rompe)
//   · Semana sin cuota y sin escudos → racha se rompe
// `ref` (opcional) = fecha de referencia 'YYYY-MM-DD'; permite reconstruir la racha de cualquier día pasado.
function calcStreak(hist,freqStr,ref,forcedId,excludeDay){
  if(!hist||!hist.length)return 0;
  const id=forcedId||hidOf(hist),rule=id&&rulesAt(id,ref||today()),start=rule?.from
  const freq=FREQ_NUM[rule?.f||freqStr]||7;
  const carry=()=>calcStreak(hist,freqStr,addDays(start,-1),id)
  const set=new Set(hist);
  const td=ref||today();if(excludeDay)set.delete(td);
  // Días libres (domingos) y pausas: no cuentan como falta ni cortan la racha
  const hid=id;
  const off=hid?(ds=>isOff(hid,ds)):(()=>false);

  if(freq===7){
    // Diario: días consecutivos (los días libres se saltean)
    let cur=new Date(td+'T12:00:00');
    if(!set.has(td))cur.setDate(cur.getDate()-1);
    let s=0;
    for(let i=0;i<1000;i++){
      const ds=localStr(cur);
      if(start&&ds<start)return s+carry()
      if(set.has(ds)){s++;cur.setDate(cur.getDate()-1);}
      else if(off(ds)){cur.setDate(cur.getDate()-1);}
      else break;
    }
    return s;
  }

  // No-diario: días reales acumulados; la cuota y los escudos se ajustan a los días disponibles de la semana
  let monday=weekMonday(td);
  let streak=0;
  for(let w=0;w<200;w++){
    if(start&&addDays(monday,6)<start)return streak+carry()
    const dates=datesInWeek(monday).filter(x=>!start||x>=start);
    const avail=dates.length-dates.filter(off).length;
    const required=Math.min(freq,avail);
    const shields=avail-required;
    const completions=dates.filter(d=>d<=td&&set.has(d)).length;
    if(w===0){
      const remaining=dates.filter(d=>d>td&&!off(d)).length;
      if(avail>0&&completions+remaining+shields<required)break;
      streak+=completions;
    }else{
      if(avail===0){
        // semana entera en pausa: congelada
      }else if(completions>=required){
        streak+=completions;
      }else if(completions>0&&completions+shields>=required){
        // el escudo cubre el faltante → racha congelada
      }else{
        break;
      }
    }
    monday=addDays(monday,-7);
  }
  return streak;
}

// ── SHIELDS ──────────────────────────────────────────────
function getShields(hist,freqStr){
  const freq=FREQ_NUM[freqStr]||7;
  if(freq===7)return null;
  const hid=hidOf(hist),off=hid?(ds=>isOff(hid,ds)):(()=>false);
  const set=new Set(hist),td=today();
  const mon=weekMonday(td),dates=datesInWeek(mon),idx=dates.indexOf(td);
  const avail=7-dates.filter(off).length,required=Math.min(freq,avail);
  const total=avail-required;
  const daysLeft=dates.slice(idx).filter(d=>!off(d)).length,completions=dates.slice(0,idx+1).filter(d=>set.has(d)).length;
  const remaining=Math.min(total,Math.max(0,daysLeft+completions-required));
  return{total,remaining,used:total-remaining,completions,freq:required};
}

// ── RANK HELPERS ─────────────────────────────────────────
function getRank(v,arr){let r=arr[0];for(const x of arr)if(v>=x.m)r=x;return r;}
function getNext(v,arr){for(const x of arr)if(v<x.m)return x;return null;}
function progress(v,cur,nxt){if(!nxt)return 100;return Math.max(0,Math.min(100,Math.round(((v-cur.m)/(nxt.m-cur.m))*100)));}

// ── POINTS ───────────────────────────────────────────────
// Fuente única de verdad: qualityLog. Cada día completado aporta su delta.
// Si no hay calidad registrada → Good (+5 XP con los valores iniciales) por defecto.
// blunderPts es EXCLUSIVO para penalizaciones automáticas de blunder.
// ptsAt reconstruye los puntos de un hábito a cualquier fecha `ref` (por defecto hoy).
// Base de las tendencias (hoy vs hace 7 días) y del dashboard de evolución.
function ptsAt(d,freqStr,ref){
  const r=ref||today();
  const s=calcStreak(d.hist,freqStr,r);
  const streakBonus=Math.floor(s/7)*3;
  const qLog=d.qualityLog||{};
  const qualityPts=(d.hist||[]).reduce((sum,date)=>{
    if(date>r)return sum;
    const qid=qLog[date];
    return sum+(qid?getQuality(qid).delta:1);
  },0);
  const bl=d.blunderLog||{};
  const blunderPts=Object.keys(bl).reduce((sum,date)=>date<=r?sum+bl[date]:sum,0);
  return streakBonus+qualityPts+blunderPts;
}
function calcPoints(d,freqStr){return ptsAt(d,freqStr);}

function habitPtsAt(id,ref){
  const h=HABITS.find(x=>x.id===id);
  return habitXP(h,ref);
}
function parentPtsAt(pid,ref){
  return HABITS.filter(h=>h.parent===pid).reduce((s,h)=>s+habitXP(h,ref),0);
}
// Tendencia: puntos hoy − puntos hace `days` días
const TREND_DAYS=7;
function trendOf(fnAt){
  const td=today();
  return fnAt(td)-fnAt(addDays(td,-TREND_DAYS));
}

// ── PARENT HELPERS ───────────────────────────────────────
function parentStreak(pid){
  const ch=HABITS.filter(h=>h.parent===pid);
  if(!ch.length)return 0;
  return Math.min(...ch.map(h=>calcStreak(D[h.id]?.hist||[],h.f)));
}
function parentPoints(pid){
  return HABITS.filter(h=>h.parent===pid)
    .reduce((s,h)=>s+calcPoints(D[h.id]||{hist:[],blunderPts:0,qualityLog:{}},h.f),0);
}

// ── STORAGE ──────────────────────────────────────────────
// v6 = RESET TOTAL de puntajes y rachas (clave nueva → arranca de cero).
function loadData(){
  try{const r=db.getItem('tgc_data');if(r)return JSON.parse(r);}catch(e){}
  return{};
}
function saveData(D){try{db.setItem('tgc_data',JSON.stringify(D));}catch(e){}}

// ── STATE ────────────────────────────────────────────────
let D=loadData();
const priorVisit=D._lastAutoCheck
let collapsed={c:false,a:false,t:false};
let collapsedSub={};
let activePicker=null;

// Fecha de inicio del sistema (primer uso tras el reset) — define el rango "Todo" del dashboard
if(!D._start)D._start=today();

HABITS.forEach(h=>{
  if(!D[h.id])D[h.id]={hist:[],best:0,completedAt:0,blunderLog:{},qualityLog:{}};
  if(!D[h.id].qualityLog)D[h.id].qualityLog={};
  if(!D[h.id].blunderLog)D[h.id].blunderLog={};   // {fecha: -3} — historial de blunders automáticos
  if(D[h.id].completedAt===undefined)D[h.id].completedAt=0;
});

function yesterday(){
  return addDays(today(),-1);
}

// ── AUTO-BLUNDER (lógica separada, no relacionada con calidad manual) ──
// Si la racha se rompió naturalmente (shields agotados / día sin completar):
//   · La racha ya es 0 en calcStreak — no hay que forzar nada
//   · Si racha previa ≥3 → descuento de 3 pts en blunderPts
//   · Si racha previa <3 → solo se reinicia, sin penalización
function checkAutoBlunders(){
  const td=today();
  if(D._lastAutoCheck===td)return;
  HABITS.forEach(h=>{
    const d=D[h.id];if(!d||counterPhase(h.id)||isArch(h.id))return;
    const prev=d.prevStreak||0;
    const cur=calcStreak(d.hist,h.f);
    if(penalties(h.id)&&prev>=3&&cur===0&&d.lastAutoBlunderDate!==td){
      d.blunderLog[td]=-3;
      d.lastAutoBlunderDate=td;
      d.lastAutoBlunderPrev=prev;
      d.lastAutoBlunderPenalty=true;
      addDebt(h.id,prev>=15?3:2,'break',`Corte de racha: perdiste ${prev} días`,td);
    }
    d.prevStreak=cur;
  });
  checkWeeklyDrops();
  D._lastAutoCheck=td;
  saveData(D);
}


// ── PENALIDADES (reglas autoimpuestas) ───────────────────
// Cada hábito tiene una penalidad temática; nivel 2 = doble y nivel 3 = triple de la base.
const DEBT_CAP=3;
let PENALTIES={};
// Criterio para marcar Brilliant (se muestra al elegir la calidad)
const BRILLIANT_CRIT={};
function penText(hid,l){const f=PENALTIES[hid];return f?f(l):'Penalidad pendiente';}
function debtsOf(hid){return (D._debts||[]).filter(x=>x.hid===hid);}
function pendingDebts(hid){return (D._debts||[]).filter(x=>!x.paid&&!suppressed(x.hid)&&!isArch(x.hid)&&(!hid||x.hid===hid));}
function penalties(id){return GSTATE.cfg.mode!=='soft'&&!GSTATE.hab[id]?.noPen}
function isLocked(hid){return penalties(hid)&&GSTATE.cfg.mode==='hard'&&pendingDebts(hid).length>=DEBT_CAP;}
function addDebt(hid,level,kind,why,wk){if(!penalties(hid))return;
  if(!D._debts)D._debts=[];
  const id=hid+'|'+kind+'|'+(wk||today());
  if(D._debts.some(x=>x.id===id))return;
  if(pendingDebts(hid).length>=DEBT_CAP)return; // tope: no se acumulan más de 3
  D._debts.push({id,hid,kind,level,date:today(),wk:wk||today(),why,paid:false});
}
function setDebtPaid(id,paid){
  const x=(D._debts||[]).find(y=>y.id===id);if(!x)return;
  x.paid=paid;x.paidAt=paid?today():null;
  saveData(D);refreshAll();
}
function weekPtsOf(d,mon){
  const set=new Set(d.hist);let t=0;
  datesInWeek(mon).forEach(ds=>{
    if(set.has(ds))t+=getQuality(d.qualityLog[ds]||'good').delta;
    if(d.blunderLog[ds])t+=d.blunderLog[ds];
  });
  return t;
}
// Cada lunes se evalúa la semana que cerró contra la anterior.
function checkWeeklyDrops(){
  const lastClosed=addDays(weekMonday(today()),-7);
  if(!D._wkChecked){D._wkChecked=lastClosed;return;}   // las penalidades cuentan desde ahora
  let w=addDays(D._wkChecked,7);
  while(w<=lastClosed){
    const prevM=addDays(w,-7);
    if(prevM>=D._start){
      HABITS.forEach(h=>{
        const d=D[h.id];if(!d||counterPhase(h.id)||isArch(h.id)||datesInWeek(w).some(x=>pauseOn(h.id,x)))return;
        const a=weekPtsOf(d,prevM),b=weekPtsOf(d,w);
        if(!(a>0&&b<a))return;
        const drop=(a-b)/a,lv=drop>=.5?3:drop>=.25?2:1;
        // corte de racha esa misma semana: vale solo la más alta
        const ex=(D._debts||[]).find(x=>x.hid===h.id&&x.kind==='break'&&x.date>=w&&x.date<=addDays(w,6));
        if(ex){if(!ex.paid&&ex.level<lv)ex.level=lv;return;}
        addDebt(h.id,lv,'drop',`Balance semanal ${a*dMult()} → ${b*dMult()} XP (−${Math.round(drop*100)}%)`,w);
      });
    }
    D._wkChecked=w;w=addDays(w,7);
  }
}
function refreshAll(){render();if(dash.k)renderDash();if(typeof curTab!=='undefined'&&curTab==='home')renderHome();}

function debtRowHTML(x,showName,k){
  const h=HABITS.find(y=>y.id===x.hid);
  return `<div class="debt-row${x.paid?' paid':''}" role="checkbox" aria-checked="${x.paid}" tabindex="0" data-did="${x.id}">
    <div class="debt-ck">${x.paid?'✓':''}</div>
    <div class="debt-main">
      <div class="debt-top">${showName?`<span class="debt-name">${esc(habitTitle(h))}</span>`:''}<span class="debt-lv l${x.level}">NV.${x.level}</span></div>
      <div class="debt-txt">${esc(penText(x.hid,x.level))}</div>
      <div class="debt-why">${x.why}${x.paid?' · saldada '+fmtShort(x.paidAt):''}</div>
    </div></div>`;
}
function wireDebtRows(root){
  root.querySelectorAll('.debt-row').forEach(r=>{
    const go=e=>{e.stopPropagation();const id=r.dataset.did,x=D._debts.find(y=>y.id===id);setDebtPaid(id,!x.paid);};
    r.addEventListener('click',go);
    r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e);}});
  });
}
function renderDebtPanel(){
  const host=document.getElementById('debt-panel');
  const pend=pendingDebts();
  document.getElementById('penaltyLabel').textContent='Penalidades · '+pend.length+' pendientes'
  if(!pend.length){
    host.innerHTML=`<div class="debt-h"><span>⚖ Penalidades</span></div><div class="debt-empty">Sin penalidades pendientes. Un corte de racha o una baja semanal genera una acá.</div>`;
    return;
  }
  const grp=activeKeys().map(k=>{
    const L=pend.filter(x=>HABITS.find(h=>h.id===x.hid)?.k===k);
    return L.length?`<div class="debt-grp ${k}">${esc(ID_CFG[k].label)}</div>`+L.map(x=>debtRowHTML(x,true,k)).join(''):'';
  }).join('');
  host.innerHTML=`<div class="debt-h"><span>⚖ Penalidades pendientes</span><b>${pend.length}</b></div>${grp}`;
  wireDebtRows(host);
}

// ── TOAST ────────────────────────────────────────────────
let toastTimer=null;
function showToast(name,streak,extra,q){if(failed){warning();return}
  document.getElementById('t-name').textContent=name;
  document.getElementById('t-streak').textContent=streak>0?streak+' días de racha':'';
  document.getElementById('t-rank').textContent=extra;
  const el=document.getElementById('toast');
  el.dataset.q=q||'';
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),3200);
}

// ── TOGGLE ───────────────────────────────────────────────
function toggle(id,confirmed=false){
  if(habMeta(id).target)return logDay(id)
  if(!confirmed&&!D[id].hist.includes(today())&&!isLocked(id)){
    const h=HABITS.find(x=>x.id===id)
    return checkEntry(habitTitle(h),()=>{toggle(id,true);drawFocus()})
  }
  if(D[id].entries)delete D[id].entries[today()]
  const td=today(),d=D[id],had=d.hist.includes(td);
  if(had){
    // Deshacer: solo borrar de hist y qualityLog — calcPoints recalcula solo
    d.hist=d.hist.filter(x=>x!==td);
    d.completedAt=0;
    if(d.qualityLog[td])delete d.qualityLog[td];
    activePicker=null;
    habSyncToChain(id,false);
  }else if(isLocked(id)){
    const h=HABITS.find(x=>x.id===id);
    activePicker=null;
    showToast(h.name,0,'🔒 Bloqueado: saldá una penalidad para seguir');
    openHabitDash(id);return;
  }else{
    habSyncToChain(id,true);
    applyQuality(id,'good');return;
  }
  saveData(D);render();
}

function applyQuality(id,qualityId){
  const td=today(),d=D[id],h=HABITS.find(x=>x.id===id);
  if(isLocked(id))return;
  const explain=curTab==='habits'&&thetaFirstLog()
  const oldRankXP=habitXP(h),before=xpReader()(h.k);
  if(!d.hist.includes(td)){
    d.hist.push(td);d.completedAt=Date.now();
    // sin recorte de 150 días: el dashboard necesita todo el historial
    d.hist.sort();
  }
  // Solo escribir en qualityLog — calcPoints lee de ahí directamente
  d.qualityLog[td]=qualityId;
  d.best=Math.max(d.best||0,calcStreak(d.hist,h.f));
  d.prevStreak=calcStreak(d.hist,h.f);
  activePicker=null;
  saveData(D);
  const q=getQuality(qualityId);
  const ns=calcStreak(d.hist,h.f);celebrateHabit(id,oldRankXP,habitXP(h));

  if(explain)thetaDiscipline(h,before.d,td)
  xpFeedback(h.k,before,h.name,ns,qualityId,getRank(habitXP(h),HABIT_RANKS).n);
  render();
}

function toggleSection(k){collapsed[k]=!collapsed[k];activePicker=null;render();}
function toggleSub(pid){collapsedSub[pid]=!collapsedSub[pid];activePicker=null;render();}

// ── QUALITY PICKER ───────────────────────────────────────
document.getElementById('guideFilter').oninput=e=>{
 const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const text=norm(e.target.value)
 let found=0
 document.querySelectorAll('#rules-panel details.gd-sec').forEach(d=>{
   d.hidden=!text.split(/\s+/).every(w=>norm(d.textContent).includes(w))
   if(!d.hidden)found++
 })
 document.getElementById('guideNone').hidden=found!==0
}
function toggleRules(){
  const p=document.getElementById('rules-panel'),b=document.getElementById('rules-btn');
  const open=p.classList.toggle('open');
  if(b)b.setAttribute('aria-expanded',String(open));
  if(open)p.scrollIntoView({behavior:'smooth',block:'start'});
}
function guideOpen(id){const d=document.getElementById(id);if(!d)return;const search=document.getElementById("guideFilter");search.value="";search.oninput({target:search});d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});}
function guideGo(t){
  toggleRules();
  if(t==='rut'){if(typeof rmOpenRut==='function')rmOpenRut();return;}
  const hb=document.getElementById('tb-'+t);
  setTab(hb&&!hb.hidden?t:'home');
  window.scrollTo({top:0,behavior:'smooth'});
}

function buildQualityPicker(id){
  const wrap=document.createElement('div');
  wrap.className='q-picker';
  wrap.onclick=e=>e.stopPropagation();

  const lbl=document.createElement('span');
  lbl.className='q-picker-lbl';lbl.textContent='Calidad';
  wrap.appendChild(lbl);

  const sep=document.createElement('div');sep.className='q-sep';wrap.appendChild(sep);

  QUALITIES.filter(q=>!q.autoOnly).forEach(q=>{
    const btn=document.createElement('div');
    btn.className=`q-opt q-opt-${q.id}`;
    btn.title=`${q.label} (${q.delta>0?'+':''}${q.delta*dMult()} XP)`;
    btn.textContent=q.symbol;
    btn.onclick=e=>{e.stopPropagation();applyQuality(id,q.id);};
    wrap.appendChild(btn);
  });

  const sep2=document.createElement('div');sep2.className='q-sep';wrap.appendChild(sep2);

  const cancel=document.createElement('span');
  cancel.className='q-cancel';cancel.textContent='✕';
  cancel.onclick=e=>{e.stopPropagation();activePicker=null;render();};
  wrap.appendChild(cancel);
  return wrap;
}

// ── QUALITY BADGE ────────────────────────────────────────
function qualityBadgeEl(qualityId){
  if(!qualityId||qualityId==='good')return null;
  const q=getQuality(qualityId);
  const el=document.createElement('span');
  el.className=`q-badge ${q.cls}`;
  el.title=q.label;
  el.textContent=q.symbol;
  return el;
}

// ── HABIT ROW ────────────────────────────────────────────
function habitRow(h,td,k,indented){
  const d=D[h.id]||{hist:[],best:0,tot:0,bonusPts:0,qualityLog:{}};
  const isDone=d.hist.includes(td);
  const s=calcStreak(d.hist,h.f);
  const pts=habitXP(h);
  const tr=trendOf(r=>habitXP(h,r));
  const rk=getRank(pts,HABIT_RANKS);
  const nxt=getNext(pts,HABIT_RANKS);
  const pr=progress(pts,rk,nxt);
  const sh=getShields(d.hist,h.f);
  const todayQ=isDone?d.qualityLog?.[td]:null;
  const showPicker=activePicker===h.id&&!isDone;

  const wrap=document.createElement('div');
  wrap.dataset.thetaHabit=h.id
  if(indented)wrap.style.marginLeft='20px';

  // Shields
  let shieldHTML='';
  if(sh){
    const icons=Array.from({length:sh.total},(_,i)=>
      `<span style="font-size:11px;opacity:${i<sh.remaining?1:0.18}">🛡</span>`
    ).join('');
    const lbl=(sh.remaining===0&&sh.completions<sh.freq)
      ?`<span style="font-size:10px;color:#e84040;font-weight:600">¡Hazlo ya!</span>`
      :`<span style="font-size:10px;color:var(--muted2)">${sh.completions}/${sh.freq} esta sem</span>`;
    shieldHTML=`<div style="display:flex;align-items:center;gap:3px;margin-top:3px;flex-wrap:wrap">${icons} ${lbl}</div>`;
  }

  // Blunder warning: show if blunder was detected today or yesterday
  const yd=yesterday();
  const blunderDate=d.lastAutoBlunderDate;
  let blunderHTML='';
  if(!isDone&&(blunderDate===td||blunderDate===yd)){
    const prevS=d.lastAutoBlunderPrev||0;
    const hadPenalty=d.lastAutoBlunderPenalty;
    const whenLabel=blunderDate===td?'hoy al abrir':'ayer';
    const penaltyLabel=hadPenalty?` · −${3*dMult()} XP`:'';
    blunderHTML=`<div style="
      display:flex;align-items:center;gap:5px;margin-top:4px;
      padding:4px 8px;border-radius:4px;
      background:rgba(232,64,64,0.1);border:1px solid rgba(232,64,64,0.25)">
      <span style="font-size:11px;color:var(--q-blunder)">??</span>
      <span style="font-size:10px;color:var(--q-blunder);font-weight:500">Blunder ${whenLabel} — racha de ${prevS}d perdida${penaltyLabel}</span>
    </div>`;
  }

  const npend=pendingDebts(h.id).length,locked=isLocked(h.id);
  const debtHTML=npend?`<div class="debt-chip${locked?' lock':''}">${locked?'🔒 Bloqueado · ':'⚖ '}${npend}/${DEBT_CAP} penalidad${npend>1?'es':''}</div>`:'';

  const item=document.createElement('div');
  item.className=`habit-item${isDone?' done '+k:''}${locked?' locked':''}`;

  const nameRow=document.createElement('div');
  nameRow.className='habit-name-row';
  const nameEl=document.createElement('span');
  nameEl.className='habit-name';nameEl.textContent=habitTitle(h);
  nameRow.appendChild(nameEl);
  const badge=qualityBadgeEl(todayQ);
  if(badge)nameRow.appendChild(badge);

  item.innerHTML=`
    <button type="button" class="checkbox ${isDone?'checked '+k:''}" role="checkbox" aria-checked="${isDone}" aria-label="${esc(habitTitle(h))}"></button>
    <div class="habit-info">
      <div class="habit-meta">
        <span style="opacity:0.7">${h.f}${esc(habLinkTxt(h.id))}</span>
        <span class="habit-rank-tag rank-tag-${k}">${rk.n}</span>
      </div>
      ${shieldHTML}
      ${blunderHTML}
      ${debtHTML}
    </div>
    <div class="habit-right" role="button" tabindex="0" aria-label="Ver dashboard de ${esc(habitTitle(h))}">
      <div class="habit-pts ${k}">${pts} <small>XP</small><span class="chev">›</span></div>
      ${trendBadge(tr,true)}
      ${s>0?`<div class="habit-streak">${s}d</div>`:''}
      ${pts>0&&nxt?`<div class="habit-streak-bar"><div class="habit-streak-fill streak-fill-${k}" style="width:${pr}%"></div></div>`:''}
    </div>
  `;
  // Insert name row at top of habit-info
  const info=item.querySelector('.habit-info');
  info.insertBefore(nameRow,info.firstChild);
  const meta=habMeta(h.id),amount=d.entries?.[today()]?.amount
  const goal=areaOf(meta.goal)
  let goalLink
  if(goal&&!goal.archived){
    const jump=document.createElement('button')
    jump.className='goalJump';jump.textContent='↗ '+goal.name
    jump.onclick=e=>{e.stopPropagation();goRoadmap(goal.id)}
    goalLink=jump
  }
  let editHabitButton
  for(const [label,fn] of [[meta.target?((amount??(isDone?meta.target:0))+'/'+meta.target+' '+meta.unit):'Registro',logDay],['Editar',rmOpenEdHab]]){
    const b=document.createElement('button');b.className='quickBtn';if(fn===logDay)b.dataset.recordHabit=h.id;b.textContent=label
    b.onclick=e=>{e.stopPropagation();fn(h.id)};if(fn===logDay)info.appendChild(b);else editHabitButton=b
  }

  item.addEventListener('click',e=>{
    if(e.target.closest('.habit-right')){e.stopPropagation();openHabitDash(h.id);return;}
    toggle(h.id);
  });
  const hr=item.querySelector('.habit-right');
  hr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openHabitDash(h.id);}});
  wrap.appendChild(item);
  const more=document.createElement('button')
  more.type='button';more.className='quickBtn moreHabit';more.textContent='•••'
  more.setAttribute('aria-label','Editar y ver más opciones de '+h.name);more.setAttribute('aria-expanded','false')
  const options=document.createElement('div');options.className='habitActions inlineOptions';options.hidden=true
  options.innerHTML='<button data-action="archive">Archivar</button><button data-action="delete">Eliminar</button>'
  options.insertBefore(editHabitButton,options.firstChild)
  if(goalLink)options.appendChild(goalLink)
  more.onclick=e=>{e.stopPropagation();options.hidden=!options.hidden;more.setAttribute('aria-expanded',String(!options.hidden))}
  options.onclick=e=>{if(e.target.dataset.action)manageHabit(e.target.dataset.action,[h.id])}
  info.appendChild(more);wrap.appendChild(options)
  if(showPicker){
    wrap.appendChild(buildQualityPicker(h.id));
    if(BRILLIANT_CRIT[h.id]){
      const c=document.createElement('div');c.className='q-crit';
      c.innerHTML=`<b>!! Brilliant</b> si: ${BRILLIANT_CRIT[h.id]}`;
      wrap.appendChild(c);
    }
  }
  return wrap;
}

// ── PARENT BLOCK ─────────────────────────────────────────
function renderParentBlock(parentId,k,td){
  const par=PARENTS[parentId];
  const children=activeHabits().filter(h=>h.parent===parentId);
  const sortedCh=[
    ...children.filter(h=>!D[h.id]?.hist?.includes(td)),
    ...children.filter(h=> D[h.id]?.hist?.includes(td))
               .sort((a,b)=>(D[b.id]?.completedAt||0)-(D[a.id]?.completedAt||0)),
  ];
  const ps=parentStreak(parentId);
  const ppts=parentPtsAt(parentId);
  const ptr=trendOf(r=>parentPtsAt(parentId,r));
  const prk=getRank(ppts,HABIT_RANKS);
  const pnxt=getNext(ppts,HABIT_RANKS);
  const ppr=progress(ppts,prk,pnxt);
  const dnKids=children.filter(h=>D[h.id]?.hist?.includes(td)).length;
  const isColl=collapsedSub[parentId];

  const wrap=document.createElement('div');
  wrap.style.marginBottom='4px';

  const pRow=document.createElement('div');
  pRow.style.cssText=`
    display:flex;align-items:center;gap:10px;padding:10px 12px;
    border-radius:7px;border:1px solid var(--c-border);
    background:var(--c-bg);cursor:pointer;margin-bottom:3px;
  `;
  pRow.innerHTML=`
    <div style="width:18px;height:18px;border-radius:4px;background:var(--c-bg);
      border:1.5px solid var(--c-fill);display:flex;align-items:center;
      justify-content:center;flex-shrink:0;font-size:10px;color:var(--c-text)">
      ${isColl?'▶':'▼'}
    </div>
    <div style="flex:1;min-width:0">
      <div style="font-family:'Playfair Display',serif;font-size:14px;font-weight:600;color:var(--c-text)">
        ${esc(par.name)}
        <span style="font-size:10px;font-weight:400;color:var(--muted2);
          margin-left:6px;font-family:'Inter',sans-serif">
          subgrupo · ${dnKids}/${children.length} hoy
        </span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;margin-top:3px">
        <span style="font-size:10px;color:var(--muted2)">racha mín:</span>
        <span style="font-size:11px;font-weight:500;padding:1px 6px;border-radius:3px;
          background:var(--c-bg);color:var(--c-text);border:1px solid var(--c-border)">
          ${prk.n}
        </span>
        ${ppts>0&&pnxt?`<div style="flex:1;max-width:60px;height:2px;
          background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden">
          <div style="width:${ppr}%;height:100%;background:var(--c-fill)"></div></div>`:''}
      </div>
    </div>
    <div class="p-right" role="button" tabindex="0" aria-label="Ver dashboard de ${esc(par.name)}" style="text-align:right;flex-shrink:0">
      <div style="font-family:'Playfair Display',serif;font-size:14px;
        font-weight:600;color:var(--c-text)">${ppts} <small>XP</small><span class="chev">›</span></div>
      ${trendBadge(ptr,true)}
      ${ps>0?`<div style="font-size:11px;color:var(--gold)">${ps}d</div>`:''}
    </div>
  `;
  pRow.addEventListener('click',e=>{
    if(e.target.closest('.p-right')){e.stopPropagation();openParentDash(parentId);return;}
    toggleSub(parentId);
  });
  pRow.querySelector('.p-right').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openParentDash(parentId);}});
  wrap.appendChild(pRow);
  if(!isColl)sortedCh.forEach(h=>wrap.appendChild(habitRow(h,td,k,true)));
  return wrap;
}

// ── TENDENCIAS + SPARKLINES ──────────────────────────────
function trendBadge(delta,small){
  const cls=delta>0?'up':delta<0?'down':'flat';
  const icon=delta>0?'▲':delta<0?'▼':'▬';
  const txt=delta>0?'+'+delta:delta<0?'−'+Math.abs(delta):'0';
  return `<span class="trend ${cls}${small?' sm':''}" title="Cambio en los últimos ${TREND_DAYS} días">${icon} ${txt}</span>`;
}

function dateRange(from,to){const out=[];let d=from;while(d<=to){out.push(d);d=addDays(d,1);}return out;}
function fmtD(ds){return new Date(ds+'T12:00:00').toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'});}
function fmtShort(ds){return new Date(ds+'T12:00:00').toLocaleDateString('es-AR',{day:'numeric',month:'short'});}
function sgn(n){return n>0?'+'+n:n<0?'−'+Math.abs(n):'0';}

// Mini gráfico: toda la serie atenuada + últimos 7 días en el color de la identidad
function sparkSVG(vals){
  const w=100,h=24,pad=2,n=vals.length;
  const mn=Math.min(...vals),mx=Math.max(...vals),flat=(mx===mn);
  const P=vals.map((v,i)=>[pad+i*(w-2*pad)/(n-1), flat?h/2:h-pad-((v-mn)/(mx-mn))*(h-2*pad)]);
  const path=a=>a.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  return `<svg class="id-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <path class="spark-all" vector-effect="non-scaling-stroke" d="${path(P)}"/>
    <path class="spark-recent" vector-effect="non-scaling-stroke" d="${path(P.slice(-(TREND_DAYS+1)))}"/>
  </svg>`;
}

// ── DASHBOARD POR IDENTIDAD ──────────────────────────────
let dash={type:'id',id:null,k:null,prev:null,range:'7',table:false};

function niceTicks(min,max,count){
  if(max<=min)max=min+1;
  const raw=(max-min)/count,mag=Math.pow(10,Math.floor(Math.log10(raw))),norm=raw/mag;
  const step=(norm<=1?1:norm<=2?2:norm<=5?5:10)*mag;
  const lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step,t=[];
  for(let v=lo;v<=hi+1e-9;v+=step)t.push(Math.round(v*1000)/1000);
  return t;
}

function dashDates(){
  const td=today();
  if(dash.range==='all')return dateRange(addDays(D._start||td,-1),td);
  return dateRange(addDays(td,-(dash.range==='30'?30:7)),td);
}

function openDash(k,only=false){dash.only=only;dash.metric=only?"d":"total";dash.type='id';dash.id=null;dash.k=k;dash.prev=null;showDash();}
function openParentDash(pid){dash.type='parent';dash.id=pid;dash.k=PARENTS[pid].k;dash.prev=null;showDash();}
function openHabitDash(id,fromDash){
  const h=HABITS.find(x=>x.id===id);if(!h)return;
  dash.prev=fromDash?{type:dash.type,id:dash.id,k:dash.k}:null;
  dash.type='habit';dash.id=id;dash.k=h.k;showDash();
}
function dashBack(){
  if(!dash.prev)return closeDash();
  Object.assign(dash,dash.prev,{prev:null});dash.table=false;renderDash();
  document.getElementById('dash-sheet').scrollTop=0;
}
function showDash(){
  dash.table=false;
  renderDash();
  const ov=document.getElementById('dash-overlay');
  ov.classList.add('open');ov.setAttribute('aria-hidden','false');
  document.body.classList.add('dash-open');
  const c=document.getElementById('dash-close');if(c)c.focus();
}
function closeDash(){
  const ov=document.getElementById('dash-overlay');
  ov.classList.remove('open');ov.setAttribute('aria-hidden','true');
  document.body.classList.remove('dash-open');
  dash.k=null;dash.prev=null;
}

function renderDash(){
  if(!dash.k)return;
  if(dash.type==='habit')return renderHabitDash();
  const k=dash.k,isP=dash.type==='parent';
  const td=today(),cfg=ID_CFG[k];
  const title=isP?PARENTS[dash.id].name:cfg.label;
  const read=xpReader(),whole=!isP&&!dash.only,metric=whole?dash.metric:'d'
  const label={p:'Progress XP',d:'Discipline XP',total:'XP total'}[metric]
  const valAt=isP?(ds=>parentPtsAt(dash.id,ds)):(ds=>read(k,ds)[metric])
  const summary=read(k,td)

  const sheet=document.getElementById('dash-sheet');
  sheet.className='dash-sheet '+k;
  const keepScroll=sheet.scrollTop;

  const dates=dashDates(),days=dates.slice(1);
  const vals=dates.map(valAt);
  const cur=vals[vals.length-1],delta=cur-vals[0];
  const hl=isP?HABITS.filter(h=>h.parent===dash.id):HABITS.filter(h=>h.k===k);
  const pS=isP?parentStreak(dash.id):0;
  const scale=isP?HABIT_RANKS:ID_RANKS,base=whole?summary.total:cur;
  const rk=getRank(base,scale),nxt=getNext(base,scale),pr=progress(base,rk,nxt);
  const rangeLbl=dash.range==='7'?'7 días':dash.range==='30'?'30 días':'desde el inicio';

  const doneOn=ds=>hl.filter(h=>D[h.id].hist.includes(ds)).length;
  const counts=days.map(doneOn);
  const activeDays=counts.filter(c=>c>0).length;
  let best={s:0,name:'—'};
  hl.filter(h=>!isArch(h.id)).forEach(h=>{const s=calcStreak(D[h.id].hist,h.f);if(s>best.s)best={s,name:h.name};});

  // calidades en el rango
  const qc={brilliant:0,great:0,good:0,dubious:0,mistake:0};let blunders=0;
  hl.forEach(h=>{const d=D[h.id];days.forEach(ds=>{
    if(d.hist.includes(ds)){const q=d.qualityLog[ds]||'good';if(qc[q]!==undefined)qc[q]++;}
    if(d.blunderLog[ds])blunders++;
  });});

  // hábitos: puntos actuales y cambio en el rango
  const rows=hl.map(h=>{
    const d=D[h.id];
    const ar=isArch(h.id);
    return{h:ar?Object.assign({},h,{name:h.name+' (archivado)'}):h,pts:habitXP(h,td),chg:habitXP(h,td)-habitXP(h,dates[0]),s:ar?0:calcStreak(d.hist,h.f)};
  }).sort((a,b)=>b.pts-a.pts||a.h.name.localeCompare(b.h.name));
  const maxPts=Math.max(1,...rows.map(r=>r.pts));

  const barDays=days.slice(-30);
  const fewData=days.length<3||vals.every(v=>v===0);

  const rankLine=nxt
    ?`<span>${rk.n} → ${nxt.n}</span><span>faltan ${nxt.m-base} XP</span>`
    :`<span>${rk.n}</span><span>rango máximo</span>`;

  sheet.innerHTML=`
    <div class="dash-top">
      <div>${isP?'<div class="dash-kicker">SUBGRUPO · '+cfg.label.toUpperCase()+'</div>':''}
        <div class="dash-eyebrow">${esc(title.toUpperCase())}</div>
        <div class="dash-hero">${cur}<span class="dash-unit"> ${label}</span></div>
        <div class="dash-sub">${whole||isP?'<span>'+rk.n+'</span>':''}${trendBadge(trendOf(valAt))}<span>vs hace ${TREND_DAYS} días</span></div>
      </div>
      <button class="dash-close" id="dash-close" aria-label="Cerrar dashboard">✕</button>
    </div>
    ${whole||isP?`<div class="dash-meter">
      <div class="dash-meter-row">${rankLine}</div>
      <div class="dash-meter-track"><div class="dash-meter-fill" style="width:${pr}%"></div></div>
    </div>`:''}
    ${whole?`<div class="xpBreakdown" role="group" aria-label="Tipo de XP">${[['total','Total'],['p','Progress'],['d','Discipline']].map(([id,name])=>`<button data-xp-view="${id}" aria-pressed="${metric===id}">${name}<b>${summary[id]} XP</b></button>`).join('')}</div><p class="ns-note">Tu rango usa la XP total de esta identidad en todas las temporadas.</p>`:''}
    <div class="dash-range" role="group" aria-label="Rango de tiempo">
      <button data-r="7" aria-pressed="${dash.range==='7'}">7 días</button>
      <button data-r="30" aria-pressed="${dash.range==='30'}">30 días</button>
      <button data-r="all" aria-pressed="${dash.range==='all'}">Todo</button>
    </div>

    <div class="dash-tiles">
      <div class="tile"><div class="tile-l">Cambio · ${rangeLbl}</div>
        <div class="tile-v">${delta>0?'▲':delta<0?'▼':'▬'} ${sgn(delta)}</div>
        <div class="tile-s">desde ${fmtShort(dates[0])}</div></div>
      <div class="tile"><div class="tile-l">Días activos</div>
        <div class="tile-v">${activeDays}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${days.length}</span></div>
        <div class="tile-s">con al menos 1 hábito</div></div>
      <div class="tile"><div class="tile-l">${isP?'Racha del grupo':'Mejor racha actual'}</div>
        <div class="tile-v">${isP?pS:best.s}d</div>
        <div class="tile-s">${isP?'mínima entre sus hábitos':(best.s>0?best.name:'sin racha aún')}</div></div>
      <div class="tile"><div class="tile-l">Hoy</div>
        <div class="tile-v">${doneOn(td)}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${hl.length}</span></div>
        <div class="tile-s">hábitos completados</div></div>
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Evolución · ${label}</span></div>
      <div class="chart-host" id="ch-line" tabindex="0" role="img"
        aria-label="Evolución de ${label} de ${esc(title)}: de ${vals[0]} a ${cur} XP en ${rangeLbl}. Usá las flechas para recorrer los días."></div>
      ${fewData?`<div class="dash-note">Todavía hay pocos datos: el gráfico se va armando a medida que pasan los días.</div>`:''}
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Hábitos completados por día</span><span style="text-transform:none;letter-spacing:0">${barDays.length} días</span></div>
      <div class="chart-host" id="ch-bars" tabindex="0" role="img"
        aria-label="Hábitos completados por día en ${esc(title)}. Usá las flechas para recorrer los días."></div>
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Discipline XP por hábito</span><span style="text-transform:none;letter-spacing:0">cambio en ${rangeLbl}</span></div>
      ${rows.map(r=>`<div class="dh-row link" role="button" tabindex="0" data-hid="${r.h.id}" aria-label="Ver dashboard de ${esc(r.h.name)}">
        <div class="dh-name">${esc(r.h.name)}</div>
        <div class="dh-meter"><i style="width:${Math.max(0,Math.round(r.pts/maxPts*100))}%"></i></div>
        <div class="dh-pts">${r.pts}</div>
        <div class="dh-tr">${trendBadge(r.chg,true)}</div>
        <div class="dh-go">›</div>
      </div>`).join('')}
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Calidad de ejecución</span><span style="text-transform:none;letter-spacing:0">${rangeLbl}</span></div>
      <div class="dq">
        ${QUALITIES.filter(q=>!q.autoOnly).map(q=>`<div class="dq-i${qc[q.id]?'':' zero'}"><span class="q-badge ${q.cls}">${q.symbol}</span>${qc[q.id]}</div>`).join('')}
        <div class="dq-i${blunders?'':' zero'}" title="Blunders automáticos"><span class="q-badge q-blunder">??</span>${blunders}</div>
      </div>
    </div>

    <div style="display:flex;justify-content:flex-end">
      <button class="dash-link" id="dash-tbl" aria-expanded="${dash.table}">${dash.table?'Ocultar tabla':'Ver como tabla'}</button>
    </div>
    ${dash.table?`<div class="dash-tablewrap"><table class="dash-table">
      <caption class="sr-only">XP de ${esc(title)} por día</caption>
      <thead><tr><th>Fecha</th><th>${label}</th><th>Cambio</th><th>Hábitos</th></tr></thead>
      <tbody>${dates.map((ds,i)=>`<tr><td>${fmtShort(ds)}</td><td>${vals[i]}</td><td>${i?sgn(vals[i]-vals[i-1]):'inicio'}</td><td>${i?doneOn(ds)+' / '+hl.length:'—'}</td></tr>`).reverse().join('')}</tbody>
    </table></div>`:''}
  `;

  // eventos
  sheet.querySelector('#dash-close').onclick=closeDash;
  sheet.querySelectorAll('.dash-range button').forEach(b=>b.onclick=()=>{dash.range=b.dataset.r;renderDash();});
  sheet.querySelectorAll('[data-xp-view]').forEach(b=>b.onclick=()=>{dash.metric=b.dataset.xpView;renderDash()})
  sheet.querySelector('#dash-tbl').onclick=()=>{dash.table=!dash.table;renderDash();};

  sheet.querySelectorAll('.dh-row[data-hid]').forEach(el=>{
    const go=()=>openHabitDash(el.dataset.hid,true);
    el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}};
  });
  drawLine(sheet.querySelector('#ch-line'),dates,vals,
    i=>i===0?'punto de partida':`${sgn(vals[i]-vals[i-1])} vs día anterior · ${counts[i-1]}/${hl.length} hábitos`,
    whole&&metric==='total'?nxt:null,' XP');
  drawBars(sheet.querySelector('#ch-bars'),barDays,counts.slice(-30),hl.length);
  sheet.scrollTop=keepScroll;
}

// ── DASHBOARD DE HÁBITO INDIVIDUAL ───────────────────────
function barPath(x,w,y0,y1,r){
  const up=y1<y0;r=Math.max(0,Math.min(r,Math.abs(y1-y0),w/2));
  const f=n=>n.toFixed(1);
  return up
    ?`M${f(x)},${f(y0)} L${f(x)},${f(y1+r)} Q${f(x)},${f(y1)} ${f(x+r)},${f(y1)} L${f(x+w-r)},${f(y1)} Q${f(x+w)},${f(y1)} ${f(x+w)},${f(y1+r)} L${f(x+w)},${f(y0)} Z`
    :`M${f(x)},${f(y0)} L${f(x)},${f(y1-r)} Q${f(x)},${f(y1)} ${f(x+r)},${f(y1)} L${f(x+w-r)},${f(y1)} Q${f(x+w)},${f(y1)} ${f(x+w)},${f(y1-r)} L${f(x+w)},${f(y0)} Z`;
}

// Barras con signo: un punto por día, coloreado por la calidad de ese día
function drawSigned(host,dates,earned){
  const W=Math.max(260,host.clientWidth||320),H=130,L=36,R=16,T=8,B=22;
  const pw=W-L-R,ph=H-T-B,n=earned.length;
  const vals=earned.map(e=>e?e.v:0);
  const ticks=niceTicks(Math.min(0,...vals),Math.max(3,...vals),3),lo=ticks[0],hi=ticks[ticks.length-1];
  const Y=v=>T+ph-(v-lo)/(hi-lo)*ph;
  const band=pw/n,bw=Math.min(24,Math.max(2,band-2)),cx=i=>L+i*band+band/2;
  let grid='';
  ticks.forEach(t=>{
    grid+=`<line x1="${L}" x2="${W-R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="${t===0?'var(--muted2)':'var(--grid)'}" stroke-width="1"/>`;
    grid+=`<text x="${L-6}" y="${(Y(t)+3).toFixed(1)}" text-anchor="end">${t}</text>`;
  });
  const bars=earned.map((e,i)=>e&&e.v!==0
    ?`<path class="bar" data-i="${i}" fill="${e.q.color}" d="${barPath(cx(i)-bw/2,bw,Y(0),Y(e.v),4)}"/>`:'').join('');
  const want=n<=2?[0,n-1]:[0,Math.floor((n-1)/2),n-1];
  const xl=[...new Set(want)].map(i=>`<text x="${cx(i).toFixed(1)}" y="${H-6}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${fmtShort(dates[i])}</text>`).join('');
  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}${bars}${xl}</svg>
    <div class="chart-tip"><div class="tip-d"></div><div class="tip-v"><span class="tip-key"></span><b></b></div><div class="tip-s"></div></div>`;
  const key=host.querySelector('.tip-key');
  wireHover(host,n,cx,i=>{
    host.querySelectorAll('.bar').forEach(b=>b.classList.toggle('hot',i!==null&&+b.dataset.i===i));
    if(i!==null&&earned[i])key.style.background=earned[i].q.color;else key.style.background='';
  },i=>({
    date:fmtD(dates[i]),
    value:earned[i]?sgn(earned[i].v)+' XP':'sin registro',
    sub:earned[i]?earned[i].q.symbol+' '+earned[i].q.label:'no cumplido'
  }),L,pw);
}

function weekStatus(set,freq,monday,isCurrent){
  const dates=datesInWeek(monday),comp=dates.filter(x=>set.has(x)).length,shields=7-freq;
  if(comp>=freq)return{comp,cls:'ok',txt:'Cuota cumplida'};
  if(isCurrent)return{comp,cls:'run',txt:'En curso'};
  if(comp>0&&comp+shields>=freq)return{comp,cls:'frz',txt:'Racha congelada'};
  return{comp,cls:'bad',txt:'Racha rota'};
}

function renderHabitDash(){
  const h=HABITS.find(x=>x.id===dash.id);if(!h)return closeDash();
  const k=h.k,d=D[h.id],td=today(),freq=FREQ_NUM[h.f]||7,set=new Set(d.hist);
  const sheet=document.getElementById('dash-sheet');
  sheet.className='dash-sheet '+k;
  const keepScroll=sheet.scrollTop;

  const dates=dashDates(),days=dates.slice(1);
  const pts=dates.map(ds=>habitXP(h,ds));
  const strk=dates.map(ds=>calcStreak(d.hist,h.f,ds));
  const cur=pts[pts.length-1],delta=cur-pts[0],s=strk[strk.length-1];
  const rk=getRank(cur,HABIT_RANKS),nxt=getNext(cur,HABIT_RANKS),pr=progress(cur,rk,nxt);
  const rangeLbl=dash.range==='7'?'7 días':dash.range==='30'?'30 días':'desde el inicio';
  const parent=h.parent?PARENTS[h.parent].name:null;

  // puntos ganados por día (calidad o blunder)
  const earnedAt=ds=>{
    if(set.has(ds)){const q=getQuality(d.qualityLog[ds]||'good');return{v:q.delta,q};}
    if(d.blunderLog[ds])return{v:d.blunderLog[ds],q:getQuality('blunder')};
    return null;
  };
  const earned=days.map((ds,i)=>{
    const raw=earnedAt(ds),v=pts[i+1]-pts[i]
    return raw||v?{v,q:raw?.q||{color:'var(--muted)',label:'Ajuste de racha',symbol:'·'}}:null
  });
  const comp=days.filter(ds=>set.has(ds)).length;
  const expected=Math.max(1,Math.round(days.length*freq/7));
  const pct=Math.min(100,Math.round(comp/expected*100));
  const qsum=days.reduce((a,ds)=>set.has(ds)?a+getQuality(d.qualityLog[ds]||'good').delta:a,0);
  const avg=comp?(Math.round(qsum*dMult()/comp*10)/10):null;

  // mejor racha histórica
  let bestS=0;
  if(d.hist.length)dateRange(d.hist.slice().sort()[0],td).forEach(ds=>{const v=calcStreak(d.hist,h.f,ds);if(v>bestS)bestS=v;});

  const qc={brilliant:0,great:0,good:0,dubious:0,mistake:0};let blunders=0;
  days.forEach(ds=>{if(set.has(ds)){const q=d.qualityLog[ds]||'good';if(qc[q]!==undefined)qc[q]++;}if(d.blunderLog[ds])blunders++;});

  // calendario: 5 semanas terminando en la actual
  const mon=weekMonday(td),calStart=addDays(mon,-28);
  const cal=dateRange(calStart,addDays(mon,6)).map(ds=>{
    const e=earnedAt(ds),fut=ds>td;
    const lbl=fmtD(ds)+(fut?'':e?' · '+e.q.symbol+' '+e.q.label+' ('+sgn(e.v)+')':' · no cumplido');
    const bg=e&&!fut?`background:${e.q.color};`:'';
    return `<button data-logday="${ds}" ${fut?"disabled":""} class="cal-c${fut?' fut':''}${ds===td?' today':''}${!e&&!fut?' miss':''}" style="${bg}" title="${lbl}" aria-label="${lbl}">${Number(ds.slice(-2))}</button>`;
  }).join('');

  // semanas (solo hábitos no diarios)
  let weeksHTML='';
  if(freq<7){
    const sh=getShields(d.hist,h.f);
    const rowsW=[0,1,2,3,4].map(w=>{
      const m=addDays(mon,-7*w),end=w===0?td:addDays(m,6),quota=Math.min(FREQ_NUM[rulesAt(h.id,end)?.f||h.f],datesInWeek(m).filter(x=>!isOff(h.id,x)).length),st=weekStatus(set,quota,m,w===0);
      return `<div class="wk-row"><span class="wk-d">Sem. ${fmtShort(m)}</span><span class="wk-n">${st.comp}/${quota}</span><span class="wk-s ${st.cls}">${st.txt}</span></div>`;
    }).join('');
    const icons=sh?Array.from({length:sh.total},(_,i)=>`<span style="font-size:13px;opacity:${i<sh.remaining?1:.18}">🛡</span>`).join(''):'';
    weeksHTML=`<div class="dash-card">
      <div class="dash-h"><span>Semanas · cuota ${freq}x</span><span style="text-transform:none;letter-spacing:0">escudos ${sh?sh.remaining+'/'+sh.total:''}</span></div>
      <div style="display:flex;gap:3px;margin-bottom:6px">${icons}</div>
      ${rowsW}
      <div class="dash-note">Los escudos congelan la racha una semana sin cuota completa, pero no suman días ni XP.</div>
    </div>`;
  }

  const pend=pendingDebts(h.id),paidL=debtsOf(h.id).filter(x=>x.paid).sort((a,b)=>(b.paidAt||'').localeCompare(a.paidAt||'')).slice(0,4);
  const lockedH=isLocked(h.id);
  const debtSection=`<div class="dash-card">
      <div class="dash-h"><span>⚖ Penalidades</span><span style="text-transform:none;letter-spacing:0">${pend.length}/${DEBT_CAP} pendientes</span></div>
      ${lockedH?`<div class="debt-lock"><span>🔒</span><span>Hábito bloqueado: no podés marcarlo ni sumar racha hasta saldar una penalidad. Los días que cumplas mientras tanto se pierden.</span></div>`:''}
      ${pend.length?pend.map(x=>debtRowHTML(x,false)).join(''):'<div class="debt-empty">Sin penalidades pendientes.</div>'}
      ${paidL.length?`<div class="debt-grp" style="color:var(--muted2)">Saldadas</div>`+paidL.map(x=>debtRowHTML(x,false)).join(''):''}
      <div class="debt-grp" style="color:var(--muted2)">Escala de este hábito</div>
      <div class="debt-scale">${[1,2,3].map(l=>`<div><span class="debt-lv l${l}">NV.${l}</span><span>${esc(penText(h.id,l))}</span></div>`).join('')}</div>
    </div>`;
  const fewData=comp===0;
  const rankLine=nxt?`<span>${rk.n} → ${nxt.n}</span><span>faltan ${nxt.m-cur} XP</span>`:`<span>${rk.n}</span><span>rango máximo</span>`;
  const hist=dates.map((ds,i)=>({ds,i})).reverse();

  sheet.innerHTML=`
    <div class="dash-top">
      <div>
        ${dash.prev?'<button class="dash-back" id="dash-back">‹ Volver</button>':''}
        <div class="dash-kicker">${esc(ID_CFG[k].label.toUpperCase())}${parent?' · '+parent.toUpperCase():''} · ${h.f.toUpperCase()}</div>
        <div class="dash-eyebrow">${esc(habitTitle(h))}</div>
        <div class="dash-hero">${cur}<span class="dash-unit"> XP</span></div>
        <div class="dash-sub"><span>${rk.n}</span>${trendBadge(trendOf(r=>habitXP(h,r)))}<span>vs hace ${TREND_DAYS} días</span></div>
      </div>
      <button class="dash-close" id="dash-close" aria-label="Cerrar dashboard">✕</button>
    </div>
    <div class="dash-meter">
      <div class="dash-meter-row">${rankLine}</div>
      <div class="dash-meter-track"><div class="dash-meter-fill" style="width:${pr}%"></div></div>
    </div>

    ${debtSection}

    <div class="dash-range" role="group" aria-label="Rango de tiempo">
      <button data-r="7" aria-pressed="${dash.range==='7'}">7 días</button>
      <button data-r="30" aria-pressed="${dash.range==='30'}">30 días</button>
      <button data-r="all" aria-pressed="${dash.range==='all'}">Todo</button>
    </div>

    <div class="dash-tiles">
      <div class="tile"><div class="tile-l">Cambio · ${rangeLbl}</div>
        <div class="tile-v">${delta>0?'▲':delta<0?'▼':'▬'} ${sgn(delta)}</div>
        <div class="tile-s">desde ${fmtShort(dates[0])}</div></div>
      <div class="tile"><div class="tile-l">Cumplimiento</div>
        <div class="tile-v">${comp}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${expected}</span></div>
        <div class="tile-s">${pct}% de lo esperado</div></div>
      <div class="tile"><div class="tile-l">Racha actual</div>
        <div class="tile-v">${s}d</div>
        <div class="tile-s">mejor: ${Math.max(bestS,s)}d</div></div>
      <div class="tile"><div class="tile-l">Calidad media</div>
        <div class="tile-v">${avg===null?'—':sgn(avg)}</div>
        <div class="tile-s">XP por cumplimiento</div></div>
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Evolución de Discipline XP</span></div>
      <div class="chart-host" id="ch-pts" tabindex="0" role="img"
        aria-label="Evolución de Discipline XP de ${esc(habitTitle(h))}: de ${pts[0]} a ${cur} en ${rangeLbl}. Usá las flechas para recorrer los días."></div>
      ${fewData?`<div class="dash-note">Todavía no hay cumplimientos en este período: el gráfico se arma a medida que lo completás.</div>`:''}
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Racha</span><span style="text-transform:none;letter-spacing:0">${freq<7?'días cumplidos acumulados':'días seguidos'}</span></div>
      <div class="chart-host" id="ch-strk" tabindex="0" role="img"
        aria-label="Evolución de la racha de ${esc(habitTitle(h))}: de ${strk[0]} a ${s} días. Usá las flechas para recorrer los días."></div>
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Cambio diario de XP</span><span style="text-transform:none;letter-spacing:0">${days.length} días</span></div>
      <div class="chart-host" id="ch-earn" tabindex="0" role="img"
        aria-label="Cambio diario de XP en ${esc(habitTitle(h))}, coloreados por calidad. Usá las flechas para recorrer los días."></div>
      <div class="dq" style="margin-top:10px">
        ${QUALITIES.filter(q=>!q.autoOnly).map(q=>`<div class="dq-i${qc[q.id]?'':' zero'}"><span class="q-badge ${q.cls}">${q.symbol}</span>${qc[q.id]}</div>`).join('')}
        <div class="dq-i${blunders?'':' zero'}" title="Blunders automáticos"><span class="q-badge q-blunder">??</span>${blunders}</div>
      </div>
    </div>

    <div class="dash-card">
      <div class="dash-h"><span>Últimas 5 semanas</span><span style="text-transform:none;letter-spacing:0">color = calidad</span></div>
      <div class="cal-h">${['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div>
      <div class="cal">${cal}</div><p class="ns-note">Tocá una fecha para editar el registro.</p><button id="dashEdit" class="ed-add">Editar hábito</button>
    </div>

    ${weeksHTML}

    <div style="display:flex;justify-content:flex-end">
      <button class="dash-link" id="dash-tbl" aria-expanded="${dash.table}">${dash.table?'Ocultar tabla':'Ver como tabla'}</button>
    </div>
    ${dash.table?`<div class="dash-tablewrap"><table class="dash-table">
      <caption class="sr-only">Historial diario de ${esc(habitTitle(h))}</caption>
      <thead><tr><th>Fecha</th><th>Calidad</th><th>XP día</th><th>Racha</th><th>Total</th></tr></thead>
      <tbody>${hist.map(({ds,i})=>{const e=i?earned[i-1]:null;return `<tr><td>${fmtShort(ds)}</td><td>${e?e.q.symbol:'—'}</td><td>${i?(e?sgn(e.v):'0'):'inicio'}</td><td>${strk[i]}d</td><td>${pts[i]}</td></tr>`;}).join('')}</tbody>
    </table></div>`:''}
  `;

  sheet.querySelector('#dash-close').onclick=closeDash;
  const bk=sheet.querySelector('#dash-back');if(bk)bk.onclick=dashBack;
  sheet.querySelectorAll('.dash-range button').forEach(b=>b.onclick=()=>{dash.range=b.dataset.r;renderDash();});
  sheet.querySelectorAll('[data-xp-view]').forEach(b=>b.onclick=()=>{dash.metric=b.dataset.xpView;renderDash()})
  sheet.querySelector('#dash-tbl').onclick=()=>{dash.table=!dash.table;renderDash();};
  wireDebtRows(sheet);

  sheet.querySelectorAll('[data-logday]').forEach(b=>b.onclick=()=>{closeDash();logDay(h.id,b.dataset.logday)})
  sheet.querySelector('#dashEdit').onclick=()=>{closeDash();rmOpenEdHab(h.id)}
  const subPts=i=>{
    if(i===0)return 'punto de partida';
    const e=earnedAt(dates[i]),diff=pts[i]-pts[i-1];
    return sgn(diff)+' vs día anterior · '+(e?e.q.symbol+' '+e.q.label:'no cumplido');
  };
  drawLine(sheet.querySelector('#ch-pts'),dates,pts,subPts,nxt,' XP');
  drawLine(sheet.querySelector('#ch-strk'),dates,strk,
    i=>i===0?'punto de partida':(strk[i]>strk[i-1]?'+'+(strk[i]-strk[i-1])+' · suma':strk[i]<strk[i-1]?'racha rota':'sin cambio'),
    null,'d',null);
  drawSigned(sheet.querySelector('#ch-earn'),days,earned);
  sheet.scrollTop=keepScroll;
}

// Crosshair + tooltip compartido (línea y barras): `info(i)` devuelve {date,value,sub}
function wireHover(host,n,xAt,onIdx,info,L,pw){
  const tip=host.querySelector('.chart-tip');
  let idx=null;
  const show=i=>{
    idx=i;onIdx(i);
    const o=info(i);
    tip.querySelector('.tip-d').textContent=o.date;
    tip.querySelector('.tip-v b').textContent=o.value;
    tip.querySelector('.tip-s').textContent=o.sub;
    tip.classList.add('show');
    const hw=host.clientWidth,tw=tip.offsetWidth;
    let x=xAt(i)+12;if(x+tw>hw)x=xAt(i)-tw-12;
    tip.style.left=Math.max(0,x)+'px';
  };
  const hide=()=>{idx=null;onIdx(null);tip.classList.remove('show');};
  const fromEvent=e=>{
    const r=host.getBoundingClientRect(),x=e.clientX-r.left;
    return Math.max(0,Math.min(n-1,Math.round(n>1?(x-L)/pw*(n-1):0)));
  };
  host.addEventListener('pointermove',e=>show(fromEvent(e)));
  host.addEventListener('pointerdown',e=>show(fromEvent(e)));
  host.addEventListener('pointerleave',hide);
  host.addEventListener('blur',hide);
  host.addEventListener('focus',()=>show(n-1));
  host.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();show(Math.max(0,(idx??n)-1));}
    else if(e.key==='ArrowRight'){e.preventDefault();show(Math.min(n-1,(idx??-1)+1));}
    else if(e.key==='Escape'){hide();}
  });
}

function drawLine(host,dates,vals,subAt,nxt,unit,thrLabel,series=[]){
  const W=Math.max(260,host.clientWidth||320),H=190,L=47,R=16,T=18,B=24;
  const pw=W-L-R,ph=H-T-B,n=vals.length;
  const limits=series.flatMap(row=>row.values)
  let mn=Math.min(0,...vals,...limits),mx=Math.max(1,...vals,...limits);
  if(nxt&&nxt.m<=Math.max(mx*1.8,mx+15))mx=Math.max(mx,nxt.m);
  const ticks=niceTicks(mn,mx,4),lo=ticks[0],hi=ticks[ticks.length-1];
  const X=i=>L+(n>1?i*pw/(n-1):pw/2),Y=v=>T+ph-(v-lo)/(hi-lo)*ph;
  const pts=vals.map((v,i)=>[X(i),Y(v)]);
  const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const base=Y(0);
  const area=line+` L${X(n-1).toFixed(1)},${base.toFixed(1)} L${X(0).toFixed(1)},${base.toFixed(1)} Z`;
  const last=pts[n-1];

  let grid='';
  ticks.forEach(t=>{
    grid+=`<line x1="${L}" x2="${W-R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="var(--grid)" stroke-width="1"/>`;
    grid+=`<text x="${L-6}" y="${(Y(t)+3).toFixed(1)}" text-anchor="end">${t}</text>`;
  });
  let thr='';
  if(nxt&&nxt.m>=lo&&nxt.m<=hi){
    const y=Y(nxt.m).toFixed(1);
    thr=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--gold)" stroke-width="1.5" opacity=".85"/>
         <text x="${L+4}" y="${Math.max(12,y-4)}">${thrLabel||nxt.n+' · '+nxt.m}</text>`;
  }
  const want=n<=2?[0,n-1]:[0,Math.floor((n-1)/3),Math.floor(2*(n-1)/3),n-1];
  const xl=[...new Set(want)].map((i,j,a)=>`<text x="${X(i).toFixed(1)}" y="${H-6}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${fmtShort(dates[i])}</text>`).join('');
  const color='var(--ik)';

  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
      ${grid}${thr}
      ${series.map((r,j)=>`<polyline points="${r.values.map((v,i)=>X(i)+','+Y(v)).join(' ')}" stroke="${r.color}" fill="none" stroke-width="2" stroke-linejoin="round" stroke-dasharray="${['none','6 2','2 2'][j]}"/>`).join('')}
      <path d="${area}" fill="${color}" opacity=".1"/>
      <path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${xl}
      <line id="cl" y1="${T}" y2="${T+ph}" stroke="var(--muted2)" stroke-width="1" style="display:none"/>
      <circle id="cd" r="4.5" fill="${color}" stroke="var(--bg3)" stroke-width="2" style="display:none"/>
      <circle id="ce" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" fill="${color}" stroke="var(--bg3)" stroke-width="2"/>
    </svg>
    <div class="chart-tip"><div class="tip-d"></div><div class="tip-v"><span class="tip-key"></span><b></b></div><div class="tip-s"></div></div>`;

  const cl=host.querySelector('#cl'),cd=host.querySelector('#cd'),ce=host.querySelector('#ce');
  wireHover(host,n,X,i=>{
    if(i===null){cl.style.display='none';cd.style.display='none';ce.style.display='';return;}
    cl.setAttribute('x1',X(i));cl.setAttribute('x2',X(i));cl.style.display='';
    cd.setAttribute('cx',X(i));cd.setAttribute('cy',Y(vals[i]));cd.style.display='';
    ce.style.display=(i===n-1)?'none':'';
  },i=>({
    date:fmtD(dates[i]),
    value:vals[i]+(unit||''),
    sub:subAt(i)
  }),L,pw);
}

function drawBars(host,dates,counts,total){
  const W=Math.max(260,host.clientWidth||320),H=120,L=36,R=16,T=8,B=22;
  const pw=W-L-R,ph=H-T-B,n=counts.length;
  const ticks=niceTicks(0,Math.max(1,total),2),hi=ticks[ticks.length-1];
  const Y=v=>T+ph-v/hi*ph;
  const band=pw/n,bw=Math.min(24,Math.max(2,band-2));
  const cx=i=>L+i*band+band/2;
  let grid='';
  ticks.forEach(t=>{
    grid+=`<line x1="${L}" x2="${W-R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" stroke="var(--grid)" stroke-width="1"/>`;
    grid+=`<text x="${L-6}" y="${(Y(t)+3).toFixed(1)}" text-anchor="end">${t}</text>`;
  });
  const r4=Math.min(4,bw/2);
  const bars=counts.map((c,i)=>{
    if(!c)return '';
    const x=cx(i)-bw/2,y=Y(c),h=Y(0)-y,r=Math.min(r4,h);
    return `<path class="bar" data-i="${i}" fill="var(--ik)" d="M${x.toFixed(1)},${(y+h).toFixed(1)} L${x.toFixed(1)},${(y+r).toFixed(1)} Q${x.toFixed(1)},${y.toFixed(1)} ${(x+r).toFixed(1)},${y.toFixed(1)} L${(x+bw-r).toFixed(1)},${y.toFixed(1)} Q${(x+bw).toFixed(1)},${y.toFixed(1)} ${(x+bw).toFixed(1)},${(y+r).toFixed(1)} L${(x+bw).toFixed(1)},${(y+h).toFixed(1)} Z"/>`;
  }).join('');
  const want=n<=2?[0,n-1]:[0,Math.floor((n-1)/2),n-1];
  const xl=[...new Set(want)].map(i=>`<text x="${cx(i).toFixed(1)}" y="${H-6}" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${fmtShort(dates[i])}</text>`).join('');

  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}${bars}${xl}</svg>
    <div class="chart-tip"><div class="tip-d"></div><div class="tip-v"><span class="tip-key"></span><b></b></div><div class="tip-s"></div></div>`;

  wireHover(host,n,cx,i=>{
    host.querySelectorAll('.bar').forEach(b=>b.classList.toggle('hot',i!==null&&+b.dataset.i===i));
  },i=>({
    date:fmtD(dates[i]),
    value:counts[i]+' / '+total,
    sub:'hábitos completados'
  }),L,pw);
}

document.getElementById('dash-overlay').addEventListener('click',e=>{if(e.target.id==='dash-overlay')closeDash();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dash.k)closeDash();});
let _rz=null;
window.addEventListener('resize',()=>{if(!dash.k)return;clearTimeout(_rz);_rz=setTimeout(renderDash,150);});

// ── RENDER ───────────────────────────────────────────────
function habAudit(){
  const all=[],miss=[];
  activeGoals().forEach(g=>g.ms.forEach(m=>{
    if(!m.count||m.locked)return;
    const lead=m.linked&&PTASK[m.linked]?PTASK[m.linked]:m;
    all.push(m);
    if(!habOfMs(lead))miss.push(m);
  }));
  return{all,miss};
}
function renderAudit(){
  const el=document.getElementById('hab-audit');if(!el)return;
  const a=habAudit();
  if(!a.miss.length){el.textContent='Road map ↔ hábitos: '+a.all.length+' de '+a.all.length+' contadores con hábito activo.';return;}
  el.innerHTML='Road map ↔ hábitos: '+(a.all.length-a.miss.length)+' de '+a.all.length+' con hábito activo. Sin hábito: '+a.miss.map(m=>esc(m.label)).join(', ')+'. <button type="button" class="hm-link" id="hab-fix">Activar</button>';
  el.querySelector('#hab-fix').onclick=()=>{
    a.miss.forEach(m=>{const lead=m.linked&&PTASK[m.linked]?PTASK[m.linked]:m;
      for(const hid in HAB_CHAIN){if(!isArch(hid))continue;const rs=habRootsAny(hid);if(rs.some(r=>chainOf(r).some(x=>x.id===lead.id)))habMeta(hid).arch=null;}});
    syncCustomHabits();saveGoals();render();
  };
}
function habRootsAny(hid){return (HAB_CHAIN[hid]||[]).map(id=>PTASK[id]).filter(Boolean);}
function render(){drawFocus();
  const td=today();
  renderAudit();
  const fmt=new Intl.DateTimeFormat('es-AR',{weekday:'long',day:'numeric',month:'long'}).format(new Date(today()+'T12:00:00'));
  document.getElementById('date-badge').textContent=fmt.charAt(0).toUpperCase()+fmt.slice(1);

  document.getElementById('identity-grid').innerHTML=identityCards(true)
  renderDebtPanel();renderRestBanner();
  const routine=document.getElementById('routineToday')
  routine.innerHTML=dailyRoutine();wireRut(routine)

  // Daily progress
  const AH=activeHabits();
  const done=AH.filter(h=>D[h.id]?.hist?.includes(td)).length;
  const pct=AH.length?Math.round((done/AH.length)*100):0;
  const freeDay=AH.length&&AH.every(h=>isOff(h.id,td));
  document.getElementById('daily-count').textContent=
    `${done}/${AH.length} — ${pct}%${pct===100?' — Perfecto!':''}${freeDay?' · Día libre':''}`;
  const dpf=document.getElementById('daily-pf');
  dpf.style.width=pct+'%';
  dpf.style.background=pct===100?'var(--lead-up)':'var(--lead-action)';

  // Habits
  const container=document.getElementById('habits-container');
  container.innerHTML='';
  document.querySelector('.daily-bar').style.display=AH.length?'':'none';
  if(!AH.length){container.innerHTML='<div class="rm-empty">No hay hábitos activos.<button class="ns-btn" data-go="cmd10">＋ Crear hábito</button><button class="ed-add" data-go="cmd11">Ver archivados y papelera</button></div>';return;}
  {const rc=document.createElement('div');rc.innerHTML=rutCardHTML();container.appendChild(rc.firstElementChild);wireRut(container);}
  activeKeys().forEach(k=>{
    const isC=collapsed[k];
    const sec=document.createElement('div');
    sec.className='section-header';
    sec.innerHTML=`
      <span class="section-title ${k}">${esc(ID_CFG[k].label)}</span>
      <span class="section-toggle">${isC?'mostrar ▼':'ocultar ▲'}</span>
    `;
    sec.addEventListener('click',()=>toggleSection(k));
    container.appendChild(sec);
    if(isC)return;

    const standalone=activeHabits().filter(h=>h.k===k&&!h.parent&&!RUT_HABS.includes(h.id));
    const sorted=[
      ...standalone.filter(h=>!D[h.id]?.hist?.includes(td)),
      ...standalone.filter(h=> D[h.id]?.hist?.includes(td))
                   .sort((a,b)=>(D[b.id]?.completedAt||0)-(D[a.id]?.completedAt||0)),
    ];
    sorted.forEach(h=>container.appendChild(habitRow(h,td,k,false)));
    Object.values(PARENTS).filter(p=>p.k===k&&activeHabits().some(h=>h.parent===p.id))
      .forEach(p=>container.appendChild(renderParentBlock(p.id,k,td)));
  });
}




// ══ PLAN: OBJETIVOS, HITOS Y ROAD MAP (v24) ═════════════════
// Los objetivos y hitos se editan desde la app (clave tgc_goals).
// El progreso (hecho, contadores, misiones) vive aparte en tgc_plan.
const PLAN_KEY='tgc_plan';
const GOALS_KEY='tgc_goals';
// Semilla: solo se usa la primera vez, para convertir tu Mapa en objetivos editables.
const SEED_AREAS=[];
function mkTask(id,area,label,title,desc,min,pri,req,o){return Object.assign({id,area,label,title,desc,min,pri,req},o||{});}
const SEED_TASKS=[];

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

const XP_DEF={mission:5,big:15,milestone:50,goal:100,disc:5};
function dMult(){const v=Math.round(+((GSTATE.cfg.xp||{}).disc));return v>=1?v:1;}
// ── Estructura editable: objetivos → hitos → misiones ─────
function seedGoals(){
  return{v:1,goals:SEED_AREAS.map(a=>({
    id:a.id,name:a.name,k:a.k,goal:a.goal,ctx:a.ctx,prio:2,due:'2027-01-22',archived:false,
    ms:SEED_TASKS.filter(t=>t.area===a.id).map(t=>({id:t.id,label:t.label,title:t.title,desc:t.desc,min:t.min,pri:t.pri,w:1,due:'',
      req:t.req.slice(),count:t.count||0,unit:t.unit||null,locked:!!t.locked,linked:t.linked||'',missions:[]}))
  }))};
}
function loadGoals(){
  let o=null;
  try{o=JSON.parse(db.getItem(GOALS_KEY)||'null');}catch(e){}
  if(!o||!Array.isArray(o.goals))o=seedGoals();
  o.goals.forEach(g=>{
    g.ms=Array.isArray(g.ms)?g.ms:[];
    if(!['c','a','t'].includes(g.k))g.k='c';
    g.prio=[1,2,3].includes(g.prio)?g.prio:2;g.due=g.due||'';g.archived=!!g.archived;
    g.name=g.name||'Objetivo';g.goal=g.goal||'';g.ctx=g.ctx||'';
    g.ms.forEach(m=>{m.req=Array.isArray(m.req)?m.req:[];m.missions=Array.isArray(m.missions)?m.missions:[];
      m.w=m.w>0?m.w:1;m.pri=[1,2,3].includes(m.pri)?m.pri:2;m.count=m.count>0?m.count:0;m.due=m.due||'';
      m.title=m.title||m.label||'Hito';m.label=m.label||m.title.slice(0,18);m.desc=m.desc||'';m.min=m.min||0;
      if(m.count&&!m.unit)m.unit=['vez','veces'];
      m.missions=m.missions.filter(x=>x&&x.t).map(x=>({id:x.id||uid('mi'),t:String(x.t),big:!!x.big}));});
  });
  o.hab=(o.hab&&typeof o.hab==='object')?o.hab:{};
  o.cfg=(o.cfg&&typeof o.cfg==='object')?o.cfg:{};
  const xc=(o.cfg.xp&&typeof o.cfg.xp==='object')?o.cfg.xp:{};
  o.cfg.xp={};Object.keys(XP_DEF).forEach(k=>{const v=Number(xc[k]);o.cfg.xp[k]=(isFinite(v)&&v>=0)?v:XP_DEF[k];});
  const rc=(o.cfg.rest&&typeof o.cfg.rest==='object')?o.cfg.rest:{};
  o.cfg.ids=(o.cfg.ids&&typeof o.cfg.ids==='object')?o.cfg.ids:{};
  o.notes=Array.isArray(o.notes)?o.notes.filter(x=>x&&x.id&&x.d).map(x=>({id:x.id,d:x.d,b:[0,1,2].includes(x.b)?x.b:0,t:String(x.t||''),url:x.url||''})):[];
  o.rut=(o.rut&&typeof o.rut==='object'&&o.rut.wk&&o.rut.ml)?o.rut:null;
  o.rlog=(o.rlog&&typeof o.rlog==='object'&&!Array.isArray(o.rlog))?o.rlog:{};
  o.cfg.rest={on:rc.on!==false,from:rc.from||today()};
  const mx=(o.cfg.matrix&&typeof o.cfg.matrix==='object')?o.cfg.matrix:{};
  o.cfg.matrix={dis:Math.max(1,Math.min(14,Math.round(+mx.dis||5))),prog:Math.max(1,Math.min(100,Math.round(+mx.prog||10)))};
  o.seasons=Array.isArray(o.seasons)?o.seasons.filter(x=>x&&x.from&&x.to).map(x=>{x.id=x.id||uid('s');x.name=x.name||'Temporada';x.dist=(x.dist&&typeof x.dist==='object')?x.dist:{econ:40,acad:30,pers:20,intl:10};x.pri=Array.isArray(x.pri)?x.pri:[];return x;}):[];
  o.cust=Array.isArray(o.cust)?o.cust.filter(x=>x&&x.id&&Array.isArray(x.roots)):[];
  o.trash=Array.isArray(o.trash)?o.trash:[];
  o.reviews=(o.reviews&&typeof o.reviews==='object'&&!Array.isArray(o.reviews))?o.reviews:{};
  o.pauses=Array.isArray(o.pauses)?o.pauses.filter(x=>x&&x.from):[];o.rec=Array.isArray(o.rec)?o.rec:[];
  return o;
}
// Fondo, acento y tres identidades. Las muestras son independientes por perfil.
const palettes=[
 ['Clásica','#16110b','#e2c45a','#7eb3e0','#d48aa6','#c9963a'],
 ['Océano','#091625','#63e0d2','#80bbff','#caa7ff','#ffaf7b'],
 ['Bosque','#0e1c18','#b5df87','#7cdbcf','#f7b6a1','#efcd75'],
 ['Órbita','#17132a','#cbb1ff','#8ddcf7','#ff98c6','#e7cf75'],
 ['Grafito','#131519','#e7e9f0','#97baff','#f3b4a0','#87d9c0'],
 ['Papel','#f7f4eb','#82421e','#265294','#943759','#21634a'],
 ['Aurora','#101b23','#9feebb','#85c8ff','#e7a0e7','#d3e885'],
 ['Coral','#25171e','#ffb09c','#9fd8f8','#f9a2bf','#e5cb90']
]
const skinStyles=['Clásico','Moderno','Compacto']
function validSkin(v){
 const p=palettes.find(a=>a[0]===v?.name)||palettes[0]
 return {name:p[0],style:skinStyles.includes(v?.style)?v.style:skinStyles[0],colors:p.slice(1).map((c,i)=>/^#[a-f\d]{6}$/i.test(v?.colors?.[i])?v.colors[i]:c)}
}
function rgbColor(h){return h.slice(1).match(/../g).map(x=>parseInt(x,16))}
function tintHex(a,b,p){
 const dest=rgbColor(b)
 return '#'+rgbColor(a).map((x,i)=>Math.round(x*(1-p)+dest[i]*p).toString(16).padStart(2,'0')).join('')
}
function lumHex(h){return rgbColor(h).reduce((a,x,i)=>{const s=x/255;return a+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4)},0)}
function contrastHex(a,b){const x=lumHex(a)+.05,y=lumHex(b)+.05;return Math.max(x/y,y/x)}
// Tinta del emblema en pantalla. La imagen instalada y el manifiesto quedan intactos.
function tintBrand(base,key){
 const low=rgbColor(base),high=rgbColor(key)
 // La luminancia de la roca conserva las facetas y la I en negativo.
 const slope=high.map((c,i)=>(c-low[i])/(255*.72))
 const rows=slope.map((gain,i)=>[.2126*gain,.7152*gain,.0722*gain,0,low[i]/255-.075*gain])
 return [...rows.flat(),0,0,0,1,0].map(n=>n.toFixed(6)).join(' ')
}
const themeSurfaces={
 'Clásica':['#f9e4bd','#2b2018'],
 'Océano':['#c0edea','#172d41'],
 'Bosque':['#d9e9bf','#21372c'],
 'Órbita':['#e2d5fa','#302744'],
 'Grafito':['#d6dae1','#252830'],
 'Papel':['#e8c59d','#eee7d9'],
 'Aurora':['#c2f1d6','#1e343c'],
 'Coral':['#ffd2c3','#402731']
}
function skinTokens({name,colors}){
 const [base,accent,...ids]=colors
 const preset=palettes.find(p=>p[0]===name)
 const light=lumHex(base)>.179,ink=light?'#000000':'#ffffff'
 function readable(c,on,end=ink){
   for(let i=0;i<=100;i+=2){
     const x=tintHex(c,end,i/100)
     if(on.every(b=>contrastHex(x,b)>=4.5))return x
   }
   return end
 }
 const standard=base===preset[1]&&accent===preset[2]
 const [lead,soft]=standard?themeSurfaces[name]:[
   tintHex(accent,'#ffffff',light ? .68 : .56),
   tintHex(base,light?'#ffffff':lumHex(base)>.08?'#000000':'#ffffff',.085)
 ]
 const panel=tintHex(base,soft,.53)
 const raised=standard?tintHex(soft,light?'#ffffff':ink,.045):tintHex(soft,light?'#ffffff':'#000000',.05)
 const surfaces=[base,panel,soft,raised]
 const visible=c=>readable(c,surfaces)
 const badgeInk=light?'#ffffff':'#000000'
 const key=visible(accent)
 const v={bg:base,bg2:panel,bg3:soft,bg4:raised,gold:key,gold2:key,'on-key':light?'#ffffff':'#000000','key-rgb':rgbColor(key).join(','),up:visible(light?'#126535':'#81d792'),down:visible(light?'#ad2635':'#ff9991')}
 // Los indicadores también se usan como fondo en el calendario.
 v['on-mark']=badgeInk
 v['field-edge']=visible(tintHex(base,ink,.58))
 v['chart-track']=tintHex(panel,key,.17)
 for(const [k,c] of Object.entries({'brilliant': '#22d1e3', 'great': '#5da0e8', 'good': '#5cb85c', 'dubious': '#e8c040', 'mistake': '#e87d20', 'blunder': '#e84040'}))v['q-'+k]=visible(c)
 // Texto y acciones sobre la tarjeta clara, independientes del fondo general.
 const dark='#000000',paper='#ffffff'
 const leadFields=[lead,tintHex(lead,paper,.32),tintHex(lead,dark,.06)]
 const onLead=c=>readable(c,leadFields,dark)
 const action=readable(light?accent:base,[...leadFields,paper],dark)
 Object.assign(v,{'lead':lead,'lead-field':leadFields[1],'lead-shade':leadFields[2],
   'lead-text':onLead(tintHex(action,dark,.34)),'lead-muted':onLead(tintHex(action,lead,.2)),
   'lead-key':onLead(accent),'lead-action':action,'lead-up':onLead('#205831'),'lead-down':onLead('#922920'),
   'lead-line':tintHex(lead,action,.26),'lead-edge':tintHex(lead,action,.55),'lead-grid':tintHex(lead,action,.18)})
 let adjusted=key!==accent.toLowerCase()
 for(const [i,k] of ['c','a','t'].entries()){
   const x=readable(ids[i],[...surfaces,tintHex(panel,ids[i],.09)])
   if(x!==ids[i].toLowerCase())adjusted=true
   for(const a of ['text','fill','color'])v[k+'-'+a]=x
   v[k+'-bg']=tintHex(panel,x,.09);v[k+'-border']=tintHex(base,x,.43)
   v['lead-'+k]=onLead(ids[i])
 }
 for(const [k,p] of [['border',.15],['border2',.28],['border3',.42],['grid',.18]])v[k]=tintHex(base,key,p)
 for(const [k,c] of [['muted',.74],['muted2',.63],['text',.93]])v[k]=visible(tintHex(base,ink,c))
 return {v,adjusted,light}
}
function applySkin(value){
 const skin=validSkin(value),{name,style,colors}=skin,root=document.documentElement
 const classic=name==='Clásica'&&colors.join()===palettes[0].slice(1).join()
 const {v,adjusted,light}=skinTokens(skin)
 root.dataset.skin=classic?'original':'custom'
 root.dataset.layout=['classic','modern','compact'][skinStyles.indexOf(style)]
 root.dataset.tone=light?'light':'dark'
 document.querySelector('meta[name=theme-color]').content=colors[0]
 if(!classic)document.getElementById('brandTone').setAttribute('values',tintBrand(colors[0],v.gold))
 // Clásica conserva sus tonos originales fuera de los paneles destacados.
 const tokens=Object.entries(v).filter(([k])=>!classic||k.startsWith('lead')||k.startsWith('q-')||['on-mark','field-edge','chart-track'].includes(k))
 document.getElementById('skinVars').textContent=':root[data-skin='+root.dataset.skin+']{color-scheme:'+(light?'light':'dark')+';'+tokens.map(([k,x])=>'--'+k+':'+x).join(';')+'}'
 return !classic&&adjusted
}
function appearance(){
 let draft=validSkin(GSTATE.cfg.appearance),avatar=avatarMark()
 const q=betaPanel('Apariencia',`<div class="lookBrand" aria-hidden="true"><img class="brandMark" src="${identityMark}" width="32" height="32" alt="">Identity</div><div class="lookSample"><div><span>VISTA PREVIA</span><b>Lectura</b></div><strong>15 / 20</strong><div class="lookTrack"><i></i></div><div class="lookIds">${activeKeys().map(k=>`<span style="color:var(--${k}-text)">● ${esc(ID_CFG[k].label)}</span>`).join('')}</div></div>
 <div class="lookHeading">Paleta</div><div class="lookOptions">${palettes.map(([n,b,a,...ids],i)=>`<button data-palette="${i}" ${i>=6&&rewardXP()<(i===6?30:120)?'disabled':''} style="background:${b};color:${a}"><span>${n}${i>=6&&rewardXP()<(i===6?30:120)?' 🔒 '+(i===6?30:120)+' XP':''}</span><span class="lookDots">${[a,...ids].map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`).join('')}</div>
 <div class="lookHeading">Estilo</div><div class="ed-seg" id="looks">${skinStyles.map(s=>`<button data-look="${s}">${s}</button>`).join('')}</div>
 <details class="hm-card"><summary>Elegir mis colores</summary><div class="pickColors">${['Fondo','Acento',...activeKeys().map(k=>ID_CFG[k].label)].map((s,i)=>`<label><input type="color" data-pick="${i<2?i:2+xpKeys.indexOf(activeKeys()[i-2])}" aria-label="${esc(s)}"><span>${esc(s)}</span></label>`).join('')}</div></details>
 ${rewardPanel()}<p class="ns-note" role="status" id="contrastNote"></p><button class="ed-add" id="resetLook">Volver al diseño original</button>
 <div class="lookFoot"><button class="ed-add" id="cancelLook">Cancelar</button><button class="ns-btn" id="saveLook">Guardar estilo</button></div>`)
 rmSheet.skin=true
 const all=s=>document.querySelectorAll('#node-sheet '+s)
 const draw=()=>{
   const adjusted=applySkin(draft)
   all('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',palettes[+b.dataset.palette].slice(1).join()===draft.colors.join()))
   all('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===draft.style))
   all('[data-emblem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.emblem===avatar)))
   all('[data-pick]').forEach(b=>b.value=draft.colors[+b.dataset.pick])
   q('#contrastNote').textContent=adjusted?'Ajustamos el contraste para que puedas leer los textos.':'La vista previa no cambia tu perfil hasta que guardes.'
 }
 all('[data-palette]').forEach(b=>b.onclick=()=>{const p=palettes[+b.dataset.palette];draft.name=p[0];draft.colors=p.slice(1);draw()})
 all('[data-look]').forEach(b=>b.onclick=()=>{draft.style=b.dataset.look;draw()})
 all('[data-emblem]').forEach(b=>b.onclick=()=>{avatar=b.dataset.emblem;draw()})
 all('[data-pick]').forEach(b=>b.oninput=()=>{draft.colors[+b.dataset.pick]=b.value;draw()})
 q('#resetLook').onclick=()=>{draft=validSkin(null);avatar='◉';draw()}
 q('#cancelLook').onclick=rmHide
 q('#saveLook').onclick=()=>{
   const prev=GSTATE.cfg.appearance,oldAvatar=GSTATE.cfg.avatar;GSTATE.cfg.avatar=avatar
   GSTATE.cfg.appearance=draft
   try{db.setItem(GOALS_KEY,JSON.stringify(GSTATE))}catch{GSTATE.cfg.appearance=prev;GSTATE.cfg.avatar=oldAvatar;return}
   saveGoals();showPlayer();rmHide();showToast('Apariencia',0,'Estilo guardado en este perfil')
 }
 draw()
}

let GSTATE=loadGoals();
applySkin(GSTATE.cfg.appearance);
function applyIds(){const i=GSTATE.cfg.ids||{};['c','a','t'].forEach(k=>{ID_CFG[k].label=(i[k]&&String(i[k]).trim())||ID_DEF[k];});}
applyIds();
function saveGoals(){try{db.setItem(GOALS_KEY,JSON.stringify(GSTATE));}catch(e){}xpSync();}
let PTASK={};
function reindex(){
  PTASK={};
  GSTATE.goals.forEach(g=>g.ms.forEach(m=>{m.area=g.id;PTASK[m.id]=m;}));
  GSTATE.goals.forEach(g=>g.ms.forEach(m=>{m.req=m.req.filter(r=>PTASK[r]&&r!==m.id);if(m.linked&&!PTASK[m.linked])m.linked='';}));
  Object.keys(GSTATE.hab).forEach(h=>{if(GSTATE.hab[h].goal&&!GSTATE.goals.some(g=>g.id===GSTATE.hab[h].goal))GSTATE.hab[h].goal='';});
}
reindex();
const planKey=t=>t.linked||t.id;
const areaOf=id=>GSTATE.goals.find(g=>g.id===id);
const activeGoals=()=>GSTATE.goals.filter(g=>!g.archived);
const activeMs=()=>activeGoals().reduce((a,g)=>a.concat(g.ms),[]);

// ── Estado de progreso: hecho, contadores, misiones, evidencias ──
function loadPlan(){
  let o=null;
  try{o=JSON.parse(db.getItem(PLAN_KEY)||'null');}catch(e){}
  if(!o||typeof o!=='object')o={};
  ['done','count','mis','ev','xp'].forEach(k=>{if(!o[k]||typeof o[k]!=='object')o[k]={};});
  return o;
}
let PSTATE=loadPlan();
xpSync();
try{if(!db.getItem(GOALS_KEY))saveGoals();}catch(e){}
function savePlan(){try{db.setItem(PLAN_KEY,JSON.stringify(PSTATE));}catch(e){}xpSync();}

function rmCount(t){return (PSTATE.count[t.id]||[]).length;}
function rmIsDone(t){
  if(t.locked)return true;
  if(t.count)return rmCount(t)>=t.count;
  return !!PSTATE.done[planKey(t)];
}
function rmFrac(t){return t.count?Math.min(1,rmCount(t)/t.count):(rmIsDone(t)?1:0);}
function rmStatus(t){
  if(rmIsDone(t))return 'done';
  return t.req.every(r=>!PTASK[r]||rmIsDone(PTASK[r]))?'avail':'lock';
}
function rmTasks(aid){const g=areaOf(aid);return g?g.ms:[];}
function wpct(L){
  const W=L.reduce((s,t)=>s+t.w,0);
  return W?Math.round(L.reduce((s,t)=>s+rmFrac(t)*t.w,0)/W*100):0;
}
function rmAreaProg(aid){const L=rmTasks(aid);return{done:L.filter(rmIsDone).length,total:L.length,pct:wpct(L)};}
function rmTotalPct(){return wpct(activeMs());}
function rmToggleDone(id){
  const t=PTASK[id],k=planKey(t);
  if(PSTATE.done[k])delete PSTATE.done[k];else PSTATE.done[k]={d:today(),t:Date.now()};
  savePlan();
}
function rmCountAdd(id,delta){
  const t=PTASK[id],hid=habOfMs(t),a=PSTATE.count[id]||(PSTATE.count[id]=[]);
  if(delta>0&&t.req&&rmStatus(t)==='lock'){showToast(t.title,0,'Completá los requisitos primero');return false}
  if(!hid){showToast(t.title,0,'Reactivá el hábito para registrar');return false}
  if(delta>0&&habChain(hid).some(m=>PSTATE.count[m.id]?.includes(today()))){
    showToast(t.title,0,'Hoy ya cuenta para este hábito');return false
  }
  if(delta<0&&a.length&&a[a.length-1]!==today()){
    showToast(t.title,0,'Editá ese día en el historial del hábito');return false
  }
  if(delta>0&&hid&&isLocked(hid)&&!D[hid].hist.includes(today())){showToast(HABITS.find(x=>x.id===hid).name,0,'🔒 Bloqueado: saldá una penalidad para seguir');return false;}
  if(delta>0&&a.length<t.count)a.push(today());else if(delta<0&&a.length)a.pop();
  savePlan();
  if(hid)habSyncFromChain(hid);
  if(delta>0&&a.length===t.count)counterReached(hid,t);
  return true;
}
function daysLeft(ds){return Math.round((new Date(ds+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);}
// ¿c depende (directa o indirectamente) de m?
function dependsOn(c,m,seen){
  seen=seen||{};if(seen[c.id])return false;seen[c.id]=1;
  return c.req.some(r=>r===m.id||(PTASK[r]&&dependsOn(PTASK[r],m,seen)));
}
// Orden estable para Inicio, Concentración, Road map y Revisión.
function nextActions(n,_x,mon=weekMonday(today())){
 const td=today(),se=seasonNow(),pl=plGet(mon),weekly=new Map(),goals=activeGoals()
 const list=goals.flatMap(g=>g.ms.map(m=>({m,g}))),byId=new Map(list.map(x=>[x.m.id,x]))
 for(const block of [1,2])for(const it of pl['b'+block]){
  const r=plResolve(it),target=byId.get(r?.hid)
  if(!target||r.done||rmIsDone(target.m))continue
  const seen=new Set()
  function add(m){
   if(seen.has(m.id)||rmIsDone(m))return
   seen.add(m.id)
   if(rmStatus(m)==='lock'){
    for(const id of m.req)if(byId.has(id))add(byId.get(id).m)
    return
   }
   const prior=weekly.get(m.id)
   const hint={block,priority:target.m.pri||2,part:m===target.m?(it.k==='x'?r.title:''):'Para desbloquear '+target.m.title}
   const item=prior||{block,priority:hint.priority,blocks:new Map()}
   item.priority=Math.min(item.priority,hint.priority)
   const parts=item.blocks.get(block)||new Set()
   if(hint.part)parts.add(hint.part)
   item.blocks.set(block,parts)
   weekly.set(m.id,item)
  }
  add(target.m)
 }
 const times=new Map()
 if(mon===weekMonday(td))for(const slot of localSchedule().filter(x=>x.k!=='h'&&x.date===td).sort(agendaSort)){
  const id=plResolve(slot).hid
  if(!times.has(id))times.set(id,[])
  times.get(id).push(slot.time+(slot.k==='x'?' '+slot.title:''))
 }
 const out=[]
 for(const {g,m} of list){
  const scheduled=times.get(m.id)
  const plan=weekly.get(m.id),due=m.due||g.due||'',urgent=!!due&&due<=td
  if(rmStatus(m)!=='avail'||m.count&&!plan&&!urgent&&!scheduled&&m.pri!==1)continue
  const pri=m.pri||2,priority=Math.min(pri,plan?.priority||pri)
  const unlock=list.filter(x=>!rmIsDone(x.m)&&x.m.req.includes(m.id)).length
  const score=[urgent?0:scheduled?1:2,plan?0:1,priority,g.prio||2,se?.pri.includes(g.id)?0:1,due||'9999',-(m.w||1),-unlock,plan?.block||3]
  const label=[scheduled?.join(' · '),'Prioridad '+['','alta','media','baja'][pri],plan?[...plan.blocks].map(([b,parts])=>['Bloque '+b,...parts].join(' · ')).join(' · '):'',priority<pri?'Desbloquea prioridad '+['','alta','media','baja'][priority]:'',due?(m.due?'':'Objetivo · ')+(due<td?'Vencido · ':due===td?'Hoy':'')+(due===td?'':fmtShort(due)):'',m.count?rmCount(m)+'/'+m.count:''].filter(Boolean).join(' · ')
  out.push({g,m,plan,urgent,scheduled,label,score})
 }
 return out.sort((a,b)=>{
  for(let i=0;i<a.score.length;i++)if(a.score[i]!==b.score[i])return a.score[i]<b.score[i]?-1:1
  return 0
 }).slice(0,n)
}
function frontActions(rows){
 const topPlan=rows.filter(x=>x.plan&&!x.urgent).slice(0,3)
 return rows.filter((x,i)=>x.urgent||x.scheduled||i<3||topPlan.includes(x))
}
function focusRanks(rows){
 const front=frontActions(rows)
 const extra=rows.filter(x=>!front.includes(x))
 const button=x=>`<button class="focusRow" data-task="${esc(x.m.id)}"><span aria-hidden="true">◇</span><span>${esc(x.m.title)}<small>${esc(x.g.name)} · ${esc(x.label)}</small></span></button>`
 return (front.length?'<h2>Prioridades del Road map</h2>':'')+front.map(button).join('')+(extra.length?`<details id="morePlan"><summary>Más acciones · ${extra.length}</summary>${extra.map(button).join('')}</details>`:'')
}
function roadActions(){
 const ranked=nextActions(activeMs().length),seen=new Set(ranked.map(x=>x.m.id))
 for(const g of activeGoals())for(const m of g.ms){
  if(m.count&&!seen.has(m.id)&&rmStatus(m)==='avail')
   ranked.push({m,g,label:'Contador · '+rmCount(m)+'/'+m.count})
 }
 return ranked
}
function nextAction(){return nextActions(1)[0]||null;}

// ── Pestañas ─────────────────────────────────────────────
let curTab='home';
const TAB_IDS=['home','roadmap','habits','stats','week'];
function syncTabs(){document.getElementById('tb-habits').hidden=false}
function tabOrder(){return TAB_IDS.filter(t=>!document.getElementById('tb-'+t).hidden);}
function setTab(name,noScroll){
  const usage=document.getElementById('usagePrompt')
  if(name!=='home'&&usage?.parentElement?.id==='tab-home')document.getElementById('helpTour').after(usage)
  document.querySelectorAll('.thetaRecordHint').forEach(el=>el.remove())
  const quick=document.getElementById("quickCreate")
  const planning=name==='home'||name==='roadmap'
  quick.textContent=planning?'＋ Objetivo':'＋ Hábito'
  quick.onclick=()=>{if(planning){if(curTab!=='roadmap')goRoadmap();if(realGuide())thetaGuideClick(()=>rmOpenEdGoal());else rmOpenEdGoal()}else thetaAddHabit()}
  syncCustomHabits();
  syncTabs();
  if(!tabOrder().includes(name))name='home';
  if(name==='home'&&curTab!=='home')thetaIdsOpen=true
  const previousTab=curTab
  curTab=name;try{db.setItem('lastTab',name)}catch{}
  TAB_IDS.forEach(t=>{
    document.getElementById('tab-'+t).hidden=(t!==name);
    const b=document.getElementById('tb-'+t);
    b.setAttribute('aria-selected',String(t===name));b.tabIndex=(t===name)?0:-1;
  });
  if(name==='home')renderHome();else if(name==='roadmap')renderRoadmap();else if(name==='stats')renderStats();else if(name==='week')renderWeek();else render();
  queueMicrotask(paintJourney)
  if(!noScroll&&previousTab!==name&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const panel=document.getElementById('tab-'+name)
    const offset=tabOrder().indexOf(name)>tabOrder().indexOf(previousTab)?34:-34
    panel.slideIn?.cancel()
    panel.slideIn=panel.animate?.([{transform:'translateX('+offset+'px)',opacity:.6},{transform:'translateX(0)',opacity:1}],{duration:245,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  if(!noScroll&&!document.body.classList.contains('practicing'))window.scrollTo(0,0);
}
function initTabs(){
  document.querySelectorAll('.tabbar [role=tab]').forEach(b=>{
    b.onclick=()=>setTab(b.dataset.tab);
    b.onkeydown=e=>{
      const order=tabOrder();let i=order.indexOf(curTab);
      if(e.key==='ArrowRight')i=(i+1)%order.length;else if(e.key==='ArrowLeft')i=(i+order.length-1)%order.length;else return;
      e.preventDefault();setTab(order[i]);document.getElementById('tb-'+order[i]).focus();
    };
  });
  setTab(db.getItem('lastTab')||'roadmap',true);
}

// ── Road map: pantalla ───────────────────────────────────
let rmArea=(function(){try{return db.getItem('tgc_rm_area')||'';}catch(e){return '';}})();
let rmShowArch=false;
function rmPick(id){rmArea=id;try{db.setItem('tgc_rm_area',id);}catch(e){}}
function dueLabel(ds,done){
  if(!ds)return '';
  const n=daysLeft(ds);
  return {txt:'vence '+fmtShort(ds)+(done?'':n<0?' · vencido':n===0?' · hoy':' · '+n+' d'),late:!done&&n<0};
}
function goalSupport(g){
 return activeHabits().filter(h=>GSTATE.hab[h.id]?.goal===g.id)
}
function practiceDates(g,from,to){
 const days=new Set()
 for(const h of goalSupport(g))for(const d of D[h.id]?.hist||[])if(d>=from&&d<=to)days.add(d)
 return days
}
function practiceDays(g,from,to){return practiceDates(g,from,to).size}
function supportCard(g){
 const habits=goalSupport(g)
 const free=activeHabits().filter(h=>!GSTATE.hab[h.id]?.goal&&!habChain(h.id)?.length)
 return `<section class="hm-card supportCard"><div class="dash-h"><span>Hábitos que sostienen tu objetivo</span></div>
 ${habits.map(h=>{
 const w=habWeek(h)
 return `<button class="hm-row" data-practice="${esc(h.id)}"><span class="hm-t">${esc(habitTitle(h))}</span><span class="hm-s">${w.n} d esta semana ›</span><span class="hm-d">${esc(h.f)}${isOff(h.id,today())?' · descanso o pausa':D[h.id]?.hist.includes(today())?' · hecho hoy':' · registrar'}</span></button>`
 }).join('')||'<p class="ns-note">¿Qué práctica te acercaría al próximo hito? Podés elegirla ahora o más adelante.</p>'}
 <div class="rm-actions"><button id="supportNew">＋ Hábito</button>${free.length?'<button id="supportLink">Vincular existente</button>':''}</div>
 ${g.ms.length&&readJourney().map?'<button type="button" id="repeatRoute" class="ed-add">Repasar hitos y contadores</button>':''}
 <div id="linkList" hidden><p class="ns-note">Al vincularlo se crea un contador desde hoy. La meta inicial es su frecuencia semanal. Podés editarla en el hito.</p>${free.map(h=>`<button class="hm-row" data-attach="${esc(h.id)}">${esc(habitTitle(h))}</button>`).join('')}</div></section>`
}
function wireSupport(host,g){
 const replay=host.querySelector('#repeatRoute')
 if(replay)replay.onclick=()=>{
  db.setItem('journeyV1',JSON.stringify({...readJourney(),started:true,paused:false,finished:false,map:false,route:null,linkGoal:null}))
  renderRoadmap();paintJourney();thetaRead()
 }
 host.querySelector('#supportNew').onclick=()=>rmOpenEdHab('',g.id)
 host.querySelectorAll('[data-practice]').forEach(b=>b.onclick=()=>logDay(b.dataset.practice))
 const link=host.querySelector('#supportLink'),list=host.querySelector('#linkList')
 if(link)link.onclick=()=>{list.hidden=!list.hidden;link.setAttribute('aria-expanded',String(!list.hidden))}
 list.querySelectorAll('[data-attach]').forEach(b=>b.onclick=()=>{
  const m=habMeta(b.dataset.attach)
  if(m.goal)return
  m.goal=g.id
  try{db.setItem(GOALS_KEY,JSON.stringify(GSTATE))}catch{m.goal='';return}
  syncCustomHabits();saveGoals();renderRoadmap()
 })
}
function renderRoadmap(){
  const host=document.getElementById('tab-roadmap');
  const goals=activeGoals();
  if(!goals.find(g=>g.id===rmArea)&&goals.length)rmPick(goals[0].id);
  const a=goals.find(g=>g.id===rmArea);
  const tot=rmTotalPct(),avail=activeMs().filter(t=>rmStatus(t)==='avail').length;
  const nx=roadActions().find(x=>x.g.id===a?.id),arch=GSTATE.goals.filter(g=>g.archived);
  const xp=xpSum(),lv=xpLevel(xp),td0=today(),mon0=weekMonday(td0),wkx=xpSum(e=>e.d>=mon0&&e.d<=td0);
  const dis=disciplineTotal(),disW=dis-disciplineTotal(addDays(mon0,-1));
  const points=`
    <div class="xp-cards">
      <button type="button" class="xp-card" id="xp-open" aria-label="Progress XP: ${xp}. Ver detalle y valores"><small>Progress XP · resultados</small><b>${xp}</b><span>Nv ${lv.n} · +${wkx} esta semana</span></button>
      <div class="xp-card"><small>Discipline XP · constancia</small><b>${dis}</b><span>${disW>=0?'+':''}${disW} esta semana</span></div>
    </div>
    `;
  const finished=goals.filter(g=>g.ms.length&&g.ms.every(rmIsDone))
  const doneSet=new Set(finished),pending=goals.filter(g=>!doneSet.has(g))
  const goalChips=(list,title)=>list.length?`<div class="mapList"><h3>${title} · ${list.length}</h3><div class="rm-chips" role="group" aria-label="${title}">${list.map(x=>{const p=rmAreaProg(x.id);return `<button type="button" class="rm-chip ${x.k}" data-area="${esc(x.id)}" aria-pressed="${x.id===rmArea}"><span class="top"><span class="rm-dot"></span><span class="nm">${esc(x.name)}</span><span class="ct">${p.done}/${p.total}</span></span><span class="mini"><i style="width:${p.pct}%"></i></span></button>`;}).join('')}</div></div>`:''
  const head=`<section class="mapPlan"><div class="rm-sum"><span>Avance del plan</span><span><b>${tot}%</b> · ${avail} paso${avail===1?'':'s'} disponible${avail===1?'':'s'}</span></div>
    <div class="rm-bar" style="--ik:var(--gold)"><i style="width:${tot}%"></i></div>
    ${nx?`<button type="button" class="rm-next" data-open="${esc(nx.m.id)}"><small>Siguiente acción</small>${esc(nx.m.title)}<span>${esc(nx.g.name)} · ${esc(nx.label)}${nx.m.min?' · ~'+nx.m.min+' min':''}</span></button>`:''}
    ${goalChips(pending,'Objetivos pendientes')}${goalChips(finished,'Completados')}</section>`;
  let body='';
  if(!a){
    body=`<div class="rm-empty">¿Qué cambio querés conseguir? Tocá ＋ Objetivo para empezar tu mapa.</div>`;
  }else{
    const ap=rmAreaProg(a.id),dl=dueLabel(a.due,a.ms.length&&a.ms.every(rmIsDone));
    body=`
    <div class="rm-sum"><span>${esc(a.name)} · ${esc(ID_CFG[a.k].label)}</span><span><b>${ap.pct}%</b> · ${ap.done}/${ap.total} hitos</span></div>
    <div class="rm-bar ${a.k}"><i style="width:${ap.pct}%"></i></div>
    ${dl?`<div class="rm-sum" style="margin-top:-6px"><span class="${dl.late?'':''}" style="${dl.late?'color:var(--down)':''}">${dl.txt}</span><span>Prioridad ${['','alta','media','baja'][a.prio]}</span></div>`:''}
    ${a.goal?`<p class="mapTarget">Meta · ${esc(a.goal)}</p>`:''}
    <div class="rm-actions"><button type="button" id="rm-newms">${a.ms.length?'＋ Hito':'＋ Primer hito'}</button><button type="button" id="rm-editgoal">Editar objetivo</button></div>
    ${a.ms.length?`<div class="rm-wrap ${a.k}" id="rm-graph"></div>
    <p class="rm-legend">Tocá un hito para ver sus misiones y registrar el resultado. ▶ indica que ya podés avanzar.</p>`
    :`<div class="rm-empty">¿Qué resultado concreto te indicaría que avanzaste? Tocá ＋ Primer hito.</div>`}`;
  }
  const archHTML=arch.length?`<div class="rm-arch"><button type="button" id="rm-archtg" aria-expanded="${rmShowArch}">Archivados (${arch.length}) ${rmShowArch?'▴':'▾'}</button>${rmShowArch?arch.map(g=>`<button type="button" class="row" data-arch="${esc(g.id)}"><span>${esc(g.name)}</span><small>${rmAreaProg(g.id).pct}%</small></button>`).join(''):''}</div>`:'';
  const counters=a?habCardHTML(a.ms.filter(m=>m.count&&!m.locked),'Hitos con contador'):''
  host.innerHTML=head+body+(a?supportCard(a):'')+(counters?`<details class="secondary"><summary>Hitos con contador</summary>${counters}</details>`:'')+points+archHTML;
  if(a)wireSupport(host,a)
  wireHabCard(host);
  host.querySelectorAll('.rm-chip[data-area]').forEach(b=>b.onclick=()=>{rmPick(b.dataset.area);renderRoadmap();queueMicrotask(paintJourney);});
  const nxb=host.querySelector('.rm-next');if(nxb)nxb.onclick=()=>rmOpenSheet(nxb.dataset.open);

  host.querySelector('#xp-open').onclick=rmOpenXp;
  const eg=host.querySelector('#rm-editgoal');if(eg)eg.onclick=()=>rmOpenEdGoal(a.id);
  const nm=host.querySelector('#rm-newms');if(nm)nm.onclick=()=>realGuide()?thetaGuideClick(()=>rmOpenEdMs(null)):rmOpenEdMs(null);
  const at=host.querySelector('#rm-archtg');if(at)at.onclick=()=>{rmShowArch=!rmShowArch;renderRoadmap();};
  host.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>rmOpenEdGoal(b.dataset.arch));
  if(a&&a.ms.length)rmDrawGraph();
}

function rmDrawGraph(){
  const host=document.getElementById('rm-graph');if(!host)return;
  const a=areaOf(rmArea);if(!a)return;
  const tasks=a.ms;
  const by=Object.fromEntries(tasks.map(t=>[t.id,t]));
  const inReq=t=>t.req.filter(r=>by[r]);
  const tierOf={},vis={};
  const tier=t=>{
    if(tierOf[t.id]!==undefined)return tierOf[t.id];
    if(vis[t.id])return 1;vis[t.id]=1;
    const ps=inReq(t);
    return tierOf[t.id]=ps.length?1+Math.max(...ps.map(r=>tier(by[r]))):1;
  };
  tasks.forEach(tier);
  const kids={};tasks.forEach(t=>inReq(t).forEach(r=>(kids[r]=kids[r]||[]).push(t.id)));
  const terms=tasks.filter(t=>!kids[t.id]);
  const gTier=1+Math.max(...terms.map(t=>tierOf[t.id]));
  const rows={};tasks.forEach(t=>(rows[tierOf[t.id]]=rows[tierOf[t.id]]||[]).push(t));
  const K=Math.max(...Object.values(rows).map(r=>r.length));
  const vw=Math.max(260,host.clientWidth||Math.min(window.innerWidth-24,560));
  const W=K>=7?Math.max(vw,K*58):vw;
  host.style.overflowX=W>vw?'auto':'hidden';host.style.overflowY='hidden';
  const cs=K>=5?38:44,TY=K>=5?90:96,Y0=64,nodeW=Math.max(40,Math.min(84,Math.floor(W/K)-2));
  host.style.setProperty('--cs',cs+'px');
  const x={};const lv=Object.keys(rows).map(Number).sort((p,q)=>p-q);
  const mean=(ids,def)=>ids.length?ids.reduce((s,id)=>s+(x[id]!==undefined?x[id]:W/2),0)/ids.length:def;
  lv.forEach(tr=>rows[tr].forEach((t,i)=>{x[t.id]=W*(i+1)/(rows[tr].length+1);}));
  for(let sweep=0;sweep<4;sweep++){
    lv.forEach(tr=>{const r=rows[tr];
      r.forEach(t=>{t._bc=mean(inReq(t).map(q=>q),x[t.id]);});
      r.sort((p,q)=>p._bc-q._bc);r.forEach((t,i)=>{x[t.id]=W*(i+1)/(r.length+1);});});
    lv.slice().reverse().forEach(tr=>{const r=rows[tr];
      r.forEach(t=>{t._bc=mean(kids[t.id]||[],x[t.id]);});
      r.sort((p,q)=>p._bc-q._bc);r.forEach((t,i)=>{x[t.id]=W*(i+1)/(r.length+1);});});
  }
  tasks.forEach(t=>{delete t._bc;});
  const top=t=>Y0+(tierOf[t.id]-1)*TY, out=t=>top(t)+cs+32;
  const gy=Y0+(gTier-1)*TY+4,H=gy+86;
  host.style.height=H+'px';
  let svg=`<svg width="${W}" height="${H}" aria-hidden="true"><defs>
    <marker id="rmah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="var(--gold)"/></marker>
    <marker id="rmad" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="var(--muted2)"/></marker></defs>`;
  const edge=(x1,y1,x2,y2,on)=>{
    const m=(y1+y2)/2;
    svg+=`<path d="M${x1.toFixed(1)},${y1} C${x1.toFixed(1)},${m} ${x2.toFixed(1)},${m} ${x2.toFixed(1)},${y2}" fill="none" stroke="${on?'var(--gold)':'var(--muted2)'}" stroke-width="${on?2.4:1.6}" ${on?'':'stroke-dasharray="4 4"'} marker-end="url(#${on?'rmah':'rmad'})"/>`;
  };
  tasks.forEach(t=>{
    const ps=inReq(t);
    if(!ps.length)edge(W/2,44,x[t.id],top(t)-3,true);
    ps.forEach(r=>edge(x[r],out(by[r]),x[t.id],top(t)-3,rmIsDone(by[r])));
  });
  terms.forEach(t=>edge(x[t.id],out(t),W/2,gy-3,rmIsDone(t)));
  svg+='</svg>';
  const stTxt={done:'hecho',avail:'disponible',lock:'bloqueado'};
  let html=svg+`<div class="rm-start" style="left:${W/2}px">START</div>`;
  tasks.forEach(t=>{
    const st=rmStatus(t),n=rmCount(t);
    const med=t.count
      ?`<span class="rm-med ring" style="--p:${Math.round(rmFrac(t)*100)}%"><span>${st==='done'?Q_SYM.good:n+'/'+t.count}</span>${st==='done'?'':'<i class="rm-qb">!?</i>'}</span>`
      :`<span class="rm-med">${st==='done'?(t.locked?'✓':Q_SYM[msQual(t)]):st==='avail'?'▶':'·'}</span>`;
    const aria=t.count?`${t.label}: ${n} de ${t.count}`:`${t.label}: ${stTxt[st]}`;
    html+=`<button type="button" class="rm-node ${st}${t.count?' cnt':''}${st==='done'&&!t.locked?' q-'+msQual(t):''}" data-id="${esc(t.id)}" style="left:${x[t.id].toFixed(1)}px;top:${top(t)}px;width:${nodeW}px" aria-label="${esc(aria)}">${med}<span class="rm-lbl">${esc(t.label)}</span>${t.count?'<span class="rm-tag">hábito</span>':''}</button>`;
  });
  const reached=tasks.every(rmIsDone),ap=rmAreaProg(a.id),gl=a.goal||a.name;
  html+=`<button type="button" class="rm-goal${reached?' ok':''}" style="top:${gy}px;left:${W/2}px;width:${Math.min(80*W/100,Math.max(220,vw*.8))}px" data-goal="1" aria-label="${esc('Meta: '+gl+'. '+ap.done+' de '+ap.total+' hitos')}">${reached?'!! ¡META!':'GOAL'}<small>${esc(gl)}</small></button>`;
  host.innerHTML=html;
  host.onclick=e=>{
    const n=e.target.closest('.rm-node');
    if(n){rmOpenSheet(n.dataset.id);return;}
    if(e.target.closest('.rm-goal'))rmOpenGoal();
  };
}

// ── Fichas y editores (hoja inferior) ────────────────────
let rmSheet=null;
function rmShow(){
  const ov=document.getElementById('node-overlay');
  ov.classList.add('open');ov.setAttribute('aria-hidden','false');
  document.body.classList.add('dash-open');
  const c=document.getElementById('ns-close');if(c){
    refreshBackLabel(document.getElementById('node-sheet'))
    c.focus({preventScroll:true})
  }
}
function rmHide(){
 const returnSeason=curTab==='home'&&!!(rmSheet?.season||document.querySelector('#node-sheet #challengeDate,#node-sheet #challengeBack'))
 if(rmSheet?.trialOffer&&!GSTATE.cfg.challenge30?.from){
  milestone(rmSheet.trialOffer===3?'trial_done':'trial_left');challengeEnroll(true);return
 }
 if(rmSheet?.introOffer){milestone('dismissed');window.scrollTo(0,0)}
 document.querySelectorAll('#node-sheet input[type=password]').forEach(el=>el.value='');if(pendingIdentity){if(document.getElementById('node-sheet').classList.contains('surveyStep'))return;startIdentities();return}drawFocus();
  if(rmSheet?.skin)applySkin(GSTATE.cfg.appearance)
  if(manager&&!rmSheet?.habs){showManager();return}
  const anchor=manager?.anchor
  manager=null
  if(anchor){const el=document.getElementById('hm-habs');if(el)window.scrollBy(0,el.getBoundingClientRect().top-anchor.y)}
  document.getElementById('node-sheet').onscroll=null
  const ov=document.getElementById('node-overlay');
  ov.classList.remove('open');ov.setAttribute('aria-hidden','true');
  if(!document.getElementById('dash-overlay').classList.contains('open'))document.body.classList.remove('dash-open');
  rmSheet=null;
  if(returnSeason)queueMicrotask(thetaReturnSeason)
  if(thetaHabitStep()||curTab==='habits'&&guideStep===2&&thetaFirstLog())queueMicrotask(thetaRead)
}
function rmOpenSheet(id){rmSheet={id};rmRenderSheet();rmShow();}
function rmOpenGoal(){rmSheet={goal:true};rmRenderSheet();rmShow();}
function rmOpenEdGoal(id){rmSheet={edGoal:true,id};rmRenderSheet();rmShow();}
function rmOpenEdMs(id,goalId){rmSheet={edMs:true,id,goalId};rmRenderSheet();rmShow();}
function rmRefresh(){
  queueMicrotask(paintJourney)
  syncCustomHabits();drawFocus();
  syncTabs();

  if(curTab==='stats')renderStats();
  if(curTab==='habits')render();
  if(curTab==='home')renderHome();
  if(curTab==='roadmap')renderRoadmap();
  if(curTab==='week')renderWeek();
  if(rmSheet&&(rmSheet.id||rmSheet.goal)&&!rmSheet.edGoal&&!rmSheet.edMs)rmRenderSheet();
}
function armBtn(btn,label,fn){
  let armed=false,tm=null;const orig=btn.textContent;
  btn.onclick=()=>{
    if(!armed){armed=true;btn.classList.add('armed');btn.textContent=label;clearTimeout(tm);tm=setTimeout(()=>{armed=false;btn.classList.remove('armed');btn.textContent=orig;},5000);return;}
    clearTimeout(tm);fn();
  };
}
function rmRenderSheet(){
  const sheet=document.getElementById('node-sheet');
  const keep=sheet.scrollTop;
  if(rmSheet.edGoal)return rmRenderEdGoal(sheet);
  if(rmSheet.edMs)return rmRenderEdMs(sheet);
  if(rmSheet.habs)return rmRenderHabs(sheet);
  if(rmSheet.edHab)return rmRenderEdHab(sheet);
  if(rmSheet.ids)return rmRenderIds(sheet);
  if(rmSheet.rut)return rmRenderRut(sheet);
  if(rmSheet.pl)return rmRenderPl(sheet);
  if(rmSheet.sn)return rmRenderSn(sheet);
  if(rmSheet.cs)return rmRenderCs(sheet);
  if(rmSheet.rutEd)return rmRenderRutEd(sheet);
  if(rmSheet.spEd)return rmRenderSpEd(sheet);
  if(rmSheet.welcome)return rmRenderWelcome(sheet);
  if(rmSheet.rest)return rmRenderRest(sheet);
  if(rmSheet.season)return rmRenderSeason(sheet);
  if(rmSheet.thr)return rmRenderThr(sheet);
  if(rmSheet.exp)return rmRenderExport(sheet);
  if(rmSheet.xp)return rmRenderXp(sheet);
  if(rmSheet.goal){
    const a=areaOf(rmArea),L=a.ms,ap=rmAreaProg(a.id),reached=L.length&&L.every(rmIsDone);
    const pend=L.filter(t=>!rmIsDone(t)).sort((p,q)=>(rmStatus(p)==='avail'?0:1)-(rmStatus(q)==='avail'?0:1));
    const hist=L.filter(t=>!t.locked&&!t.count&&PSTATE.done[planKey(t)]).sort((p,q)=>PSTATE.done[planKey(q)].t-PSTATE.done[planKey(p)].t).slice(0,8);
    const dl=dueLabel(a.due,reached);
    const lh=goalSupport(a),lw=lh.map(h=>({h,w:habWeek(h)}));
    sheet.className='dash-sheet '+a.k;
    sheet.innerHTML=`
      <div class="dash-top"><div><div class="dash-kicker">META · ${esc(a.name.toUpperCase())}</div><div class="ns-title" id="ns-title">${esc(a.goal||a.name)}</div></div>
      <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
      ${a.ctx?`<p class="ns-desc">${esc(a.ctx)}</p>`:''}
      <div class="ns-meta"><span class="ns-pill${reached?' ok':''}">${reached?'<span class="q-badge q-brilliant">!!</span> Meta alcanzada':ap.done+' de '+ap.total+' hitos'}</span><span class="ns-pill">${ap.pct}% del camino</span>${dl?`<span class="ns-pill${dl.late?' late':''}">${dl.txt}</span>`:''}<span class="ns-pill">Progress XP ${xpSum(e=>e.g===a.id)}</span></div>
      ${lw.length?`<div class="dash-h" style="margin-top:14px"><span>Hábitos que lo sostienen</span><span style="text-transform:none;letter-spacing:0">Discipline XP ${lw.reduce((s,x)=>s+x.w.pts,0)>=0?'+':''}${lw.reduce((s,x)=>s+x.w.pts,0)} esta semana</span></div>`+lw.map(x=>`<div class="ns-hist"><span>${esc(habitTitle(x.h))}</span><span>${x.w.n}/${x.w.of} esta semana</span></div>`).join(''):''}
      ${pend.length?`<div class="dash-h" style="margin-top:14px"><span>Lo que falta</span></div>`+pend.map(t=>`<button type="button" class="ns-req" data-open="${esc(t.id)}"><span class="ck"></span><span>${esc(t.title)}</span><small>${rmStatus(t)==='avail'?'disponible':'bloqueado'}</small></button>`).join(''):''}
      ${hist.length?`<div class="dash-h" style="margin-top:14px"><span>Historial de avances</span></div>`+hist.map(t=>`<div class="ns-hist"><span>${esc(t.title)}</span><span>${fmtShort(PSTATE.done[planKey(t)].d)}</span></div>`).join(''):''}
      <button class="ns-btn ghost" id="ns-editgoal">Editar objetivo</button>`;
    sheet.querySelector('#ns-editgoal').onclick=()=>rmOpenEdGoal(a.id);
  }else{
    const t=PTASK[rmSheet.id];
    if(!t){rmHide();return;}
    const a=areaOf(t.area),st=rmStatus(t),done=rmIsDone(t);
    const pri=['','Prioridad alta','Prioridad media','Prioridad baja'][t.pri],priCls=t.pri===1?'hi':t.pri===2?'mid':'';
    const dn=PSTATE.done[planKey(t)];
    const missing=t.req.filter(r=>PTASK[r]&&!rmIsDone(PTASK[r]));
    const followers=GSTATE.goals.reduce((acc,g)=>acc.concat(g.ms),[]).filter(x=>x.linked===t.id);
    const dl=dueLabel(t.due,done);
    sheet.className='dash-sheet '+a.k;
    let body='';
    if(t.locked){
      body=`<p class="ns-note">Ya estaba cumplido antes de empezar este plan.</p>`;
    }else if(t.count){
      const n=rmCount(t),arr=PSTATE.count[t.id]||[],last=arr[arr.length-1];
      const u=t.unit||['vez','veces'],un=n===1?u[0]:u[1];
      body=`<div class="ns-count"><button class="ns-minus" id="ns-minus" aria-label="Desmarcar hoy" ${last===today()?'':'disabled'}>−</button>
        <div><b>${n}/${t.count}</b><small>${esc(un)} hechas${last?' · última: '+fmtShort(last):''}</small></div></div>
        <button class="ns-btn" id="ns-plus" ${n>=t.count||habChain(habOfMs(t))?.some(x=>PSTATE.count[x.id]?.includes(today()))?'disabled':''}>${n>=t.count?'Completado':habChain(habOfMs(t))?.some(x=>PSTATE.count[x.id]?.includes(today()))?'Registrado hoy':'Sumar 1 '+esc(u[0])+' hecha'}</button>`;
    }else{
      body=done
        ?`<button class="ns-btn ghost" id="ns-toggle">Desmarcar</button>`
        :`<button class="ns-btn" id="ns-toggle">Marcar como hecho</button>`;
    }
    const pills=[
      `<span class="ns-pill ${done?'ok':''}">${t.locked?'Cumplido':t.count?(done?'Completado':'En curso'):done?'Hecho el '+fmtShort(dn.d):st==='avail'?'Disponible':'Bloqueado'}</span>`,
      t.count?`<span class="ns-pill hab">Hábito · +${dMult()} Discipline XP por repetición</span>`:'',
      (done&&!t.locked)?`<span class="ns-pill q"><span class="q-badge q-${msQual(t)}">${Q_SYM[msQual(t)]}</span> ${Q_LBL[msQual(t)]}</span>`:'',
      t.min?`<span class="ns-pill">~${t.min} min</span>`:'',
      t.w>1?`<span class="ns-pill">Peso ×${t.w}</span>`:'',
      (!t.locked&&!t.linked)?`<span class="ns-pill">+${GSTATE.cfg.xp.milestone*t.w} XP</span>`:'',
      dl?`<span class="ns-pill${dl.late?' late':''}">${dl.txt}</span>`:'',
      `<span class="ns-pill ${priCls}">${pri}</span>`
    ].join('');
    const reqs=t.req.length?`<div class="dash-h" style="margin-top:14px"><span>Requiere</span></div>`+t.req.map(r=>{
      const q=PTASK[r],ok=rmIsDone(q);
      return `<button type="button" class="ns-req${ok?' ok':''}" data-open="${esc(q.id)}"><span class="ck">${ok?'✓':''}</span><span>${esc(q.title)}</span><small>${q.area!==t.area?esc(areaOf(q.area).name):ok?'hecho':'pendiente'}</small></button>`;
    }).join(''):'';
    const mis=t.missions.length?`<div class="dash-h" style="margin-top:14px"><span>Misiones</span><span style="text-transform:none;letter-spacing:0">${t.missions.filter(m=>PSTATE.mis[m.id]).length}/${t.missions.length}</span></div>`+t.missions.map(m=>{const ok=!!PSTATE.mis[m.id];return `<button type="button" class="ns-mis${ok?' ok':''}" data-mis="${esc(m.id)}" aria-pressed="${ok}"><span class="ck">${ok?'✓':''}</span><span>${esc(m.t)}</span><small>+${m.big?GSTATE.cfg.xp.big:GSTATE.cfg.xp.mission} XP</small></button>`;}).join(''):'';
    const notes=[
      t.linked&&PTASK[t.linked]?`<p class="ns-note">Comparte estado con “${esc(PTASK[t.linked].title)}” (${esc(areaOf(PTASK[t.linked].area).name)}).</p>`:'',
      followers.length?`<p class="ns-note">Al marcarlo también se marca: ${followers.map(f=>'“'+esc(f.title)+'”').join(', ')}.</p>`:'',
      (!done&&st==='lock'&&!t.count&&missing.length)?`<p class="ns-warn">Todavía falta: ${missing.map(r=>esc(PTASK[r].label)).join(', ')}. Podés marcarlo igual.</p>`:''
    ].join('');
    sheet.innerHTML=`
      <div class="dash-top"><div><div class="dash-kicker">${esc(a.name.toUpperCase())} · ${esc(ID_CFG[a.k].label.toUpperCase())}</div><div class="ns-title" id="ns-title">${esc(t.title)}</div></div>
      <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
      ${t.desc?`<p class="ns-desc">${esc(t.desc)}</p>`:''}
      <div class="ns-meta">${pills}</div>
      ${!done&&!t.locked?realHint(t.count?'Hacé una repetición real antes de sumarla.':'El avance empieza con la acción. Marcá el hito solo cuando lo hayas cumplido. Si es el último y te queda camino, agregá otro antes de cerrar tu objetivo.'):''}
      ${reqs}${mis}${notes}
      <div class="dash-h" style="margin-top:14px"><span>Evidencia o resultado</span></div>
      <textarea class="ns-evid" id="ns-evid" placeholder="Opcional: dato, enlace o resultado que lo respalde" aria-label="Evidencia o resultado">${esc(PSTATE.ev[t.id]||'')}</textarea>
      ${body}
      <button class="ns-btn ghost" id="ns-edit" style="margin-top:10px">Editar hito</button>`;
    sheet.querySelector('#ns-edit').onclick=()=>rmOpenEdMs(t.id);
    sheet.querySelector('#ns-evid').oninput=e=>{const v=e.target.value.trim();if(v)PSTATE.ev[t.id]=v;else delete PSTATE.ev[t.id];savePlan();};
    sheet.querySelectorAll('[data-mis]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.mis,label=t.missions.find(x=>x.id===id)?.t||t.title
      if(PSTATE.mis[id]){delete PSTATE.mis[id];savePlan();rmRefresh();return}
      checkEntry(label,()=>{
        const before=xpReader()(a.k)
        PSTATE.mis[id]=today();savePlan();rmRefresh()
        xpFeedback(a.k,before,'¡Misión cumplida!',0,'good',label)
      },'milestone')
    });
  }
  sheet.querySelector('#ns-close').onclick=rmHide;
  sheet.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
    const q=PTASK[b.dataset.open];if(!q)return;
    rmSheet={id:q.id};
    if(q.area!==rmArea){rmPick(q.area);if(curTab==='roadmap')renderRoadmap();}
    rmRenderSheet();document.getElementById('node-sheet').scrollTop=0;});
  const tg=sheet.querySelector('#ns-toggle');
  if(tg)tg.onclick=()=>{
    const t=PTASK[rmSheet.id]
    if(rmIsDone(t)){rmToggleDone(t.id);rmRefresh();return}
    checkEntry(t.title,()=>{
      const before=xpReader()(areaOf(t.area).k);
      rmToggleDone(t.id);
      const a=areaOf(t.area),reached=a.ms.every(rmIsDone);
      rmHide();rmRefresh();
      const qq=reached?'brilliant':msQual(t);
      xpFeedback(a.k,before,reached?'¡Objetivo alcanzado!':'¡Hito cumplido!',0,qq,reached?(a.goal||a.name):t.title);
    },thetaHitKind(t))
  };
  const pl=sheet.querySelector('#ns-plus'),mn=sheet.querySelector('#ns-minus');
  if(pl&&rmSheet?.id){
    const current=PTASK[rmSheet.id],hid=current&&habOfMs(current)
    if(hid&&counterPhase(hid)==='done'&&habChain(hid).at(-1)===current&&!areaOf(current.area)?.archived){
      const again=document.createElement('button')
      again.type='button';again.className='ed-add';again.textContent='＋ Crear otro contador'
      again.onclick=()=>counterChoice(hid,current)
      pl.after(again)
    }
  }
  if(pl)pl.onclick=()=>{
    const t=PTASK[rmSheet.id]
    checkEntry(t.title,()=>{
    const k=areaOf(t.area).k,before=xpReader()(k);if(rmCountAdd(t.id,1)===false)return;
    xpFeedback(k,before,rmIsDone(t)?'¡Hito cumplido!':t.label,streakFor(t),'good',rmCount(t)+'/'+t.count);
    rmRefresh();
    },thetaHitKind(t))
  };
  if(mn)mn.onclick=()=>{rmCountAdd(rmSheet.id,-1);rmRefresh();};
  thetaDock(sheet)
  sheet.scrollTop=keep;
}

// ── Dos XP: Progress (resultados) y Discipline (constancia) ──
function xpAmt(e){const c=GSTATE.cfg.xp;return e.t==='ms'?c.milestone*(e.w||1):e.t==='goal'?c.goal:e.t==='big'?c.big:c.mission;}
// El registro de XP guarda cada logro una sola vez (clave única), así no se cobra dos veces.
function xpSync(){
  const want={},exist=new Set();
  GSTATE.goals.forEach(g=>{
    exist.add('goal:'+g.id);
    g.ms.forEach(m=>{
      exist.add('ms:'+m.id);
      if(!m.linked&&!m.locked&&rmIsDone(m)){
        const d=m.count?((PSTATE.count[m.id]||[]).slice(-1)[0]||today()):((PSTATE.done[planKey(m)]||{}).d||today());
        want['ms:'+m.id]={t:'ms',d,g:g.id,k:g.k,w:m.w};
      }
      m.missions.forEach(x=>{exist.add('mi:'+x.id);if(PSTATE.mis[x.id])want['mi:'+x.id]={t:x.big?'big':'mi',d:PSTATE.mis[x.id],g:g.id,k:g.k};});
    });
    if(g.ms.length&&g.ms.every(rmIsDone))want['goal:'+g.id]={t:'goal',d:(PSTATE.xp['goal:'+g.id]||{}).d||today(),g:g.id,k:g.k};
  });
  let ch=false;
  Object.keys(want).forEach(k=>{const o=PSTATE.xp[k],n=want[k];if(!o||o.t!==n.t||o.w!==n.w||o.g!==n.g||o.k!==n.k||o.d!==n.d){PSTATE.xp[k]=n;ch=true;}});
  Object.keys(PSTATE.xp).forEach(k=>{if(exist.has(k)&&!want[k]){delete PSTATE.xp[k];ch=true;}});
  const was=Number(PSTATE.bestProgress)||0,total=xpSum()
  if(total>was){PSTATE.bestProgress=total;ch=true;if(xpLevel(total).n>xpLevel(was).n&&document.readyState!=='loading')levelNotice('Nivel '+xpLevel(total).n)}
  if(ch)try{db.setItem(PLAN_KEY,JSON.stringify(PSTATE));}catch(e){}
}
function xpSum(f){return Object.values(PSTATE.xp).reduce((s,e)=>(!f||f(e))?s+xpAmt(e):s,0);}
function xpLevel(x){const n=Math.floor(Math.sqrt(x/30))+1;return{n,next:30*n*n};}
function repsUpTo(ref,unlinked){const r=ref||today(),sk=unlinked?linkedCounterIds():null;let n=0;Object.keys(PSTATE.count).forEach(id=>{if(sk&&sk.has(id))return;PSTATE.count[id].forEach(d=>{if(d<=r)n++;});});return n;}
// Reconstrucción histórica. No se escribe un segundo saldo en el perfil.
const xpKeys=['c','a','t']
function activeKeys(){
 const selected=GSTATE.cfg.activeIds
 if(!Array.isArray(selected))return xpKeys
 const keys=xpKeys.filter(k=>selected.includes(k))
 return keys.length?keys:xpKeys
}
function identityFor(k){const keys=activeKeys();return keys.includes(k)?k:keys[0]}
function habitXP(h,ref){return hptsAt(h,ref)*dMult()}
function independentReps(){
 const linked=new Set(Array.isArray(PSTATE.habitCounters)?PSTATE.habitCounters:[])
 for(const id of Object.keys(HAB_CHAIN)){
  for(const root of habRootsAny(id)){
   linked.add(root.id)
   chainOf(root).forEach(m=>linked.add(m.id))
  }
  if(id.startsWith('cx_'))linked.add(id.slice(3))
 }
 for(const c of [...habitBin().map(x=>x.c),...hiddenHabits()]){
  for(const id of c.roots||[]){
   linked.add(id)
   if(PTASK[id])chainOf(PTASK[id]).forEach(m=>linked.add(m.id))
  }
 }
 return Object.entries(PSTATE.count).filter(([id])=>!linked.has(id))
}
function practiceCount(ref){
 const habits=HABITS.reduce((sum,h)=>sum+(D[h.id]?.hist||[]).filter(date=>date<=ref).length,0)
 return independentReps().reduce((sum,[,dates])=>sum+dates.filter(date=>date<=ref).length,habits)
}
function xpReader(){
 const reps=independentReps()
 const events=Object.values(PSTATE.xp),unit=dMult()
 const byKey=xpKeys.map(k=>HABITS.filter(h=>h.k===k))
 const cache=new Map()
 return function read(k,ref=today()){
  const key=k+ref
  if(cache.has(key))return cache.get(key)
  const match=id=>k==='other'?!xpKeys.includes(id):id===k
  let p=0,d=0
  for(const e of events)if(match(e.k)&&(!e.d||e.d<=ref))p+=xpAmt(e)
  for(const h of byKey[xpKeys.indexOf(k)]||[])d+=habitXP(h,ref)
  for(const [id,dates] of reps){
   const identity=areaOf(PTASK[id]?.area)?.k||PSTATE.xp['ms:'+id]?.k
   if(match(identity))for(const date of dates)if(date<=ref)d+=unit
  }
  const value={p,d,total:p+d}
  cache.set(key,value);return value
 }
}
function xpFeedback(k,before,title,streak=0,quality='good',detail=''){
 if(document.body.classList.contains('practicing'))return
 const after=xpReader()(k),p=after.p-before.p,d=after.d-before.d
 const next=getRank(after.total,ID_RANKS),prev=getRank(before.total,ID_RANKS)
 const parts=[p?' '+sgn(p)+' XP de progreso':'',d?' '+sgn(d)+' XP de constancia':'',detail].filter(Boolean)
 if(next.m>prev.m){parts.push('Nuevo rango: '+next.n);levelNotice(ID_CFG[k].label+' · '+next.n)}
 showToast(title,streak,parts.join(' · ').trim()||'Registro guardado',quality)
}
function xpBalance(read,end,start){
 const rows=[]
 for(const k of [...activeKeys(),'other']){
  const now=read(k,end),prev=start?read(k,addDays(start,-1)):{p:0,d:0}
  const p=now.p-prev.p,d=now.d-prev.d
  if(k==='other'&&!p&&!d)continue
  rows.push({k,name:k==='other'?'Sin asignar':ID_CFG[k].label,p,d,total:p+d})
 }
 const p=rows.reduce((sum,r)=>sum+r.p,0),d=rows.reduce((sum,r)=>sum+r.d,0)
 return {rows,p,d,total:p+d}
}
function disciplineTotal(ref){return xpBalance(xpReader(),ref||today()).d}
function identityGraph(points,only){
 const values=points.flatMap(v=>only?[v.d]:[v.p,v.d])
 const lo=Math.min(...values),hi=Math.max(...values)
 const shape=key=>points.map((v,i)=>(i?'L':'M')+(2+i*96/(points.length-1)).toFixed(1)+','+(hi===lo?14:25-22*(v[key]-lo)/(hi-lo)).toFixed(1)).join(' ')
 return `<svg class="xpLines" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
 ${only?'':`<path d="${shape('p')}"/><path class="xpGap" d="${shape('d')}"/>`}
 <path class="${only?'':'xpDashed'}" d="${shape('d')}"/></svg>`
}
function identityCards(only=false){
 const td=today(),read=xpReader(),dates=dateRange(addDays(td,-14),td)
 const cards=activeKeys().map(k=>{
  const points=dates.map(ds=>read(k,ds)),v=read(k,td),name=esc(ID_CFG[k].label)
  const rank=getRank(v.total,ID_RANKS).n
  const num=only?v.d:v.total
  const habits=activeHabits().filter(h=>h.k===k)
  const done=habits.filter(h=>D[h.id]?.hist?.includes(td)).length
  const label=only?v.d+' Discipline XP':rank+', '+v.p+' Progress XP y '+v.d+' Discipline XP'
  return `<button type="button" class="xpMini" style="--idColor:var(--${k}-text);--idBg:var(--${k}-bg);--idBorder:var(--${k}-border)" data-go="chart" data-channel="${k}" data-discipline="${only}" aria-label="${name}, ${label}. Ver evolución">
    ${markSVG(markName(k),markStage(v.total),v.d,v.p)}<span class="xpName">${name}</span><strong>${num} <small>XP</small></strong>
    <span class="xpRank">${only?done+'/'+habits.length+' hoy':rank}</span>
    ${identityGraph(points,only)}
    ${only?'':`<span class="xpPair"><span>${v.p}</span><span>${v.d}</span></span>`}
  </button>`
 }).join('')
 return `<div class="xpStrip" style="grid-template-columns:repeat(${activeKeys().length},minmax(0,1fr))">${cards}</div><div class="xpLegend">${only?'Discipline XP':`<span>Progress XP</span><span>Discipline XP</span>`} · 14 días${only?'':`<button type="button" class="identityEdit" aria-label="Editar identidades" title="Editar identidades" data-go="cmd4"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5l4 4M4 20l4.8-1L21 6.8a2.83 2.83 0 0 0-4-4L4.9 15z"/></svg></button>`}</div>`
}
function balanceHTML(end,start){
 const read=xpReader(),period=xpBalance(read,end,start),all=start?xpBalance(read,end):period
 const format=n=>start?sgn(n):n
 const row=r=>`<tr><th scope="row" style="color:${xpKeys.includes(r.k)?'var(--'+r.k+'-text)':'var(--text)'}">${esc(r.name)}</th><td>${format(r.p)}</td><td>${format(r.d)}</td><td>${format(r.total)}</td></tr>`
 return `<section class="hm-card xpSummary"><div class="dash-h"><span>${start?'XP de la semana':'XP por identidad'}</span><span>${format(period.total)} XP</span></div>
 <table><thead><tr><th>Identidad</th><th>Progress</th><th>Discipline</th><th>Total</th></tr></thead><tbody>${period.rows.map(row).join('')}</tbody><tfoot>${row({...period,name:'Total'})}</tfoot></table>
 ${start?`<p class="ns-note">Acumulado al ${fmtShort(end)} · ${all.p} Progress + ${all.d} Discipline = <b>${all.total} XP</b></p>`:''}</section>`
}
function xpLabel(key){
  const id=key.slice(key.indexOf(':')+1);
  if(key.startsWith('ms:'))return PTASK[id]?PTASK[id].title:'Hito eliminado';
  if(key.startsWith('goal:'))return areaOf(id)?'Meta: '+areaOf(id).name:'Objetivo eliminado';
  for(const g of GSTATE.goals)for(const m of g.ms){const x=m.missions.find(q=>q.id===id);if(x)return x.t;}
  return 'Misión eliminada';
}
const XP_TXT={ms:'Hito',mi:'Misión',big:'Misión importante',goal:'Objetivo'};

// ── Hábitos ↔ objetivos ──────────────────────────────────
const HAB_KINDS={maint:'Mantenimiento',linked:'Vinculado a un objetivo',replace:'Reemplazo previsto'};
const HAB_NOTE={};
function habMeta(hid){return GSTATE.hab[hid]||(GSTATE.hab[hid]={goal:'',kind:HAB_NOTE[hid]?'replace':hid==='train'?'linked':'maint'});}
function habWeek(h){
  const d=D[h.id]||{hist:[],qualityLog:{},blunderLog:{}},mon=weekMonday(today());
  const n=datesInWeek(mon).filter(x=>d.hist.includes(x)).length;
  return{n,of:FREQ_NUM[h.f]||7,pts:habitXP(h,today())-habitXP(h,addDays(mon,-1))};
}

function rmOpenXp(){rmSheet={xp:true};rmRenderSheet();rmShow();}
function rmRenderXp(sheet){
  sheet.className='dash-sheet';
  const tot=xpSum(),lv=xpLevel(tot),c=GSTATE.cfg.xp;
  const rows=activeKeys().map(k=>`<div class="ns-hist"><span>${esc(ID_CFG[k].label)}</span><b>${xpSum(e=>e.k===k)} XP</b></div>`).join('');
  const last=Object.keys(PSTATE.xp).sort((p,q)=>(PSTATE.xp[q].d>PSTATE.xp[p].d?1:-1)).slice(0,8)
    .map(k=>{const e=PSTATE.xp[k];return `<div class="ns-hist"><span>${XP_TXT[e.t]} · ${esc(xpLabel(k))}</span><span>+${xpAmt(e)} · ${fmtShort(e.d)}</span></div>`;}).join('');
  const f=(id,l,v)=>`<label class="ed-f"><span>${l}</span><input id="${id}" type="number" inputmode="numeric" min="0" max="999" value="${v}"></label>`;
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">PROGRESS XP</div><div class="ns-title" id="ns-title">${tot} XP · Nivel ${lv.n}</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-desc">El Progress XP premia resultados: hitos, misiones y metas, una sola vez cada uno. El Discipline XP (hábitos) mide constancia y es aparte. Faltan ${lv.next-tot} XP para el nivel ${lv.n+1}.</p>
    <div class="dash-h"><span>Por identidad</span></div>${rows}
    ${last?`<div class="dash-h" style="margin-top:14px"><span>Últimos logros</span></div>${last}`:'<p class="ns-note">Todavía no hay logros: se suman al completar hitos o misiones.</p>'}
    <div class="dash-h" style="margin-top:14px"><span>Valores (editables)</span></div>
    <div class="ed-row">${f('xp-mi','Misión chica',c.mission)}${f('xp-big','Misión importante',c.big)}</div>
    <div class="ed-row">${f('xp-ms','Hito (× peso)',c.milestone)}${f('xp-goal','Objetivo completo',c.goal)}</div>
    <div class="ed-row">${f('xp-disc','Discipline XP por registro Good o repetición independiente',c.disc)}</div>
    <p class="ns-note">El valor base se multiplica por la calidad. Cada siete días de racha aportan tres veces la base. Al cambiar estos valores se recalculan el historial de XP y los rangos.</p>
    <div class="ed-msg" id="ed-msg" role="status"></div>
    <button class="ns-btn" id="xp-save">Guardar valores</button>
    <button type="button" class="ed-danger" id="xp-reset">Volver a los valores iniciales</button>`;
  sheet.querySelector('#ns-close').onclick=rmHide;refreshBackLabel(sheet);
  const apply=v=>{GSTATE.cfg.xp=v;saveGoals();rmRefresh();rmRenderXp(sheet);};
  sheet.querySelector('#xp-save').onclick=()=>{
    const n=id=>Math.max(0,Math.min(999,Math.round(+sheet.querySelector(id).value||0)));
    apply({mission:n('#xp-mi'),big:n('#xp-big'),milestone:n('#xp-ms'),goal:n('#xp-goal'),disc:Math.max(1,n('#xp-disc'))});
    const mg=sheet.querySelector('#ed-msg');mg.style.color='var(--up)';mg.textContent='Valores guardados.';
  };
  sheet.querySelector('#xp-reset').onclick=()=>apply(Object.assign({},XP_DEF));
  sheet.scrollTop=0;
}

// ── Archivo de hábitos, domingos libres y pausas (v26) ───
function isArch(hid){const m=GSTATE.hab[hid];return !!(m&&m.arch)||suppressed(hid);}
function hRef(hid,ref){const m=GSTATE.hab[hid],r=ref||today();return (m&&m.arch&&r>m.arch.on)?m.arch.on:r;}
function activeHabits(){return HABITS.filter(h=>!isArch(h.id)&&!counterPhase(h.id));}
function hptsAt(h,ref){return ptsAt(D[h.id]||{hist:[]},h.f,hRef(h.id,ref));}
function isRestDay(hid,ds){
  const rule=rulesAt(hid,ds)
  if(rule?.days)return rule.days.includes(new Date(ds+'T12:00:00').getDay())
  if(rule?.rest===false)return false
  const r=GSTATE.cfg.rest;
  if(!r.on||ds<r.from)return false;
  if(new Date(ds+'T12:00:00').getDay()!==0)return false;
  return habMeta(hid).rest!==false;
}
function pauseOn(hid,ds){return GSTATE.pauses.some(p=>(p.hid==='all'||p.hid===hid)&&ds>=p.from&&(!p.to||ds<=p.to));}
function isOff(hid,ds){return isRestDay(hid,ds)||pauseOn(hid,ds);}
function hidOf(hist){for(const h of HABITS){const d=D[h.id];if(d&&d.hist===hist)return h.id;}return '';}

// ── Descanso y recuperación ──────────────────────────────
const REC_CAUSES={
  cansancio:['Cansancio','Bajá la barra: hacé la versión mínima del hábito durante 3 días y cuidá el sueño.'],
  tiempo:['Falta de tiempo','Anclalo a algo que ya hacés (por ejemplo, después de cenar) y definí una versión de 5 minutos.'],
  viaje:['Viaje o vacaciones','Pausá el hábito mientras dure y retomalo con gracia al volver.'],
  examenes:['Exámenes','Dejá en pausa lo que no sea esencial hasta el examen y mantené solo los hábitos clave.'],
  motivacion:['Poca motivación','Marcá la versión mínima y recordá para qué sirve el hábito: empezar chico vale más que saltearlo.'],
  irreal:['Meta poco realista','Revisá el objetivo vinculado: achicá el hito o pausá el hábito en lugar de acumular fallas.'],
  olvido:['Se me olvidó','Poné un recordatorio con hora fija en el celular o en el calendario.']
};
function addPause(hid,from,to,why){GSTATE.pauses.push({id:uid('p'),hid,from,to:to||'',why:why||''});saveGoals();}
function rmOpenRest(){rmSheet={rest:true};rmRenderSheet();rmShow();}
function renderRestBanner(){
  const el=document.getElementById('rest-banner');if(!el)return;
  const td=today(),AH=activeHabits();
  const rs=AH.filter(h=>isRestDay(h.id,td)),ps=AH.filter(h=>pauseOn(h.id,td)&&!isRestDay(h.id,td));
  let t='';
  if(AH.length&&rs.length===AH.length)t='Hoy es día libre: nada se penaliza ni rompe racha. Si igual marcás un hábito, suma.';
  else if(rs.length)t='Día libre para: '+rs.map(h=>h.name).join(', ')+'.';
  if(ps.length)t+=(t?' ':'')+(ps.length===AH.length?'Todos los hábitos están en pausa hoy.':'En pausa hoy: '+ps.map(h=>h.name).join(', ')+'.');
  el.hidden=!t;el.textContent=t;
}
function rmRenderRest(sheet){
  sheet.className='dash-sheet';
  const td=today(),AH=activeHabits(),r=GSTATE.cfg.rest;
  const nm=id=>id==='all'?'Todos los hábitos':(HABITS.find(h=>h.id===id)||{name:id}).name;
  const live=GSTATE.pauses.filter(p=>!p.to||p.to>=td);
  const opts=AH.map(h=>`<option value="${h.id}">${esc(habitTitle(h))}</option>`).join('');
  const recs=GSTATE.rec.slice(-5).reverse().map(x=>`<div class="ns-hist"><span>${esc(nm(x.hid))} · ${esc((REC_CAUSES[x.cause]||['—'])[0])}</span><span>${esc(x.action)} · ${fmtShort(x.d)}</span></div>`).join('');
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">DESCANSO</div><div class="ns-title" id="ns-title">Descanso y recuperación</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <label class="ed-chk"><input type="checkbox" id="rs-on" ${r.on?'checked':''}> Domingos libres (desde el ${fmtShort(r.from)})</label>
    <p class="ns-note">Un domingo libre no cuenta como falta, no corta la racha ni genera penalidad. Si igual hacés el hábito, suma. Para que un hábito no descanse los domingos, desmarcalo en “Hábitos y objetivos”.</p>
    <div class="dash-h" style="margin-top:14px"><span>Pausas</span></div>
    ${live.length?live.map(p=>`<div class="ns-hist"><span>${esc(nm(p.hid))} · ${fmtShort(p.from)} → ${p.to?fmtShort(p.to):'sin fin'}${p.why?' · '+esc(p.why):''}</span><button type="button" class="ed-mx" data-endp="${esc(p.id)}" style="min-width:auto;padding:0 10px;min-height:32px;border-radius:8px;border:1px solid var(--border);background:var(--bg2);color:var(--muted);font:600 11px 'Inter',sans-serif;cursor:pointer">Terminar</button></div>`).join(''):'<p class="ns-note">No hay pausas activas ni programadas.</p>'}
    <div class="ed-row" style="margin-top:10px"><label class="ed-f"><span>Hábito</span><select id="ps-h"><option value="all">Todos los hábitos</option>${opts}</select></label>
    <label class="ed-f"><span>Motivo</span><select id="ps-why"><option>Vacaciones</option><option>Exámenes</option><option>Viaje</option><option>Otro</option></select></label></div>
    <div class="ed-row"><label class="ed-f"><span>Desde</span><input id="ps-from" type="date" min="${td}" value="${td}"></label>
    <label class="ed-f"><span>Hasta (opcional)</span><input id="ps-to" type="date" min="${td}"></label></div>
    <button class="ns-btn" id="ps-save" style="margin-top:0">Crear pausa</button>
    <div class="ed-msg" id="ed-msg" role="alert"></div>
    <div class="dash-h" style="margin-top:14px"><span>Recuperación</span></div>
    <p class="ns-note" style="margin-top:0">Si un hábito se te cayó, identificá la causa y retomalo sin cargas extra.</p>
    <div class="ed-row"><label class="ed-f"><span>Hábito</span><select id="rc-h">${opts}</select></label>
    <label class="ed-f"><span>Causa</span><select id="rc-c">${Object.keys(REC_CAUSES).map(k=>`<option value="${k}">${REC_CAUSES[k][0]}</option>`).join('')}</select></label></div>
    <p class="ns-desc" id="rc-s"></p><p class="ns-note" id="rc-d"></p>
    <div class="ed-row"><button type="button" class="ns-btn ghost" id="rc-grace" style="margin-top:0">Retomar con gracia (3 días)</button><button type="button" class="ns-btn ghost" id="rc-p7" style="margin-top:0">Pausar 7 días</button></div>
    ${recs?`<div class="dash-h" style="margin-top:14px"><span>Últimas recuperaciones</span></div>${recs}`:''}`;
  const q=s=>sheet.querySelector(s);
  q('#ns-close').onclick=rmHide;refreshBackLabel(sheet);
  q('#rs-on').onchange=e=>{GSTATE.cfg.rest.on=e.target.checked;saveGoals();render();};
  sheet.querySelectorAll('[data-endp]').forEach(b=>b.onclick=()=>{
    const p=GSTATE.pauses.find(x=>x.id===b.dataset.endp);if(!p)return;
    if(p.from>=td)GSTATE.pauses=GSTATE.pauses.filter(x=>x!==p);else p.to=addDays(td,-1);
    saveGoals();render();rmRenderRest(sheet);
  });
  q('#ps-save').onclick=()=>{
    const f=q('#ps-from').value,t=q('#ps-to').value,m=q('#ed-msg');
    if(!f||f<td){m.textContent='La pausa empieza hoy o más adelante.';return;}
    if(t&&t<f){m.textContent='La fecha final no puede ser anterior al inicio.';return;}
    addPause(q('#ps-h').value,f,t,q('#ps-why').value);render();rmRenderRest(sheet);
  };
  const upd=()=>{
    const c=q('#rc-c').value,hid=q('#rc-h').value;
    q('#rc-s').textContent=REC_CAUSES[c][1];
    const n=pendingDebts(hid).length;
    q('#rc-d').textContent=isLocked(hid)?'Este hábito está bloqueado (3 penalidades). Saldá una desde el panel de penalidades para desbloquearlo.':n?`Tiene ${n} penalidad${n>1?'es':''} pendiente${n>1?'s':''}.`:'No tiene penalidades pendientes.';
  };
  q('#rc-c').onchange=upd;q('#rc-h').onchange=upd;upd();
  const rec=(action,days)=>{
    const hid=q('#rc-h').value;
    addPause(hid,td,addDays(td,days-1),action==='Gracia'?'Retomar con gracia':'Pausa de recuperación');
    GSTATE.rec.push({d:td,hid,cause:q('#rc-c').value,action});
    if(GSTATE.rec.length>60)GSTATE.rec=GSTATE.rec.slice(-60);
    saveGoals();render();rmRenderRest(sheet);
  };
  q('#rc-grace').onclick=()=>rec('Gracia',3);
  q('#rc-p7').onclick=()=>rec('Pausa 7 d',7);
  sheet.scrollTop=0;
}
// El gestor mantiene el contexto al abrir una ficha y volver.
let manager=null
const habitBin=()=>GSTATE.habitBin??=[]
const hiddenHabits=()=>GSTATE.hiddenHabits??=[]
function suppressed(id){
 return !!GSTATE.habitBin?.some(x=>x.c.id===id)||!!GSTATE.hiddenHabits?.some(x=>x.id===id)
}
const hubNames={ids:'Identidades',habits:'Hábitos',steps:'Hitos',goals:'Objetivos',settings:'Ajustes'}
function hubHeader(){
 return `<div class="dash-top hubTop"><div class="ns-title" id="ns-title">Gestionar</div><button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button>
 <div class="hubTabs" role="group" aria-label="Qué querés gestionar">${Object.entries(hubNames).map(([key,title])=>`<button type="button" data-hub="${key}" aria-pressed="${manager.page===key}">${title}</button>`).join('')}</div></div>`
}
function hubSwitch(page,goalId){
 const m=manager
 if(m.page===page&&!goalId)return
 m.positions[m.page]=m.scroll
 m.page=page;m.scroll=m.positions[page]||0;m.multi=false;m.selected.clear();m.notice=''
 if(goalId){m.steps={goalId,search:''};m.scroll=0}
 showManager()
}
function hubRoad(sheet){
 const state=manager,steps=state.page==='steps',filters=state[state.page],all=GSTATE.goals
 const label=steps?'hito':'objetivo',goals=activeGoals()
 if(filters.goalId&&!goals.some(g=>g.id===filters.goalId))filters.goalId=''
 const group=()=>steps?goals.filter(g=>!filters.goalId||g.id===filters.goalId):all.filter(g=>!!g.archived===filters.archived)
 const tab=(a,title)=>`<button data-archive="${a}" aria-pressed="${filters.archived===a}">${title} <small>${all.filter(g=>!!g.archived===a).length}</small></button>`
 const options=goals.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')
 sheet.innerHTML=hubHeader()+(steps?(goals.length?`<label class="ed-f"><span>Objetivo</span><select id="hubGoal"><option value="">Todos los objetivos activos</option>${options}</select></label>`:''):`<div class="manageTabs">${tab(false,'Activos')}${tab(true,'Archivados')}</div>`)+`
 <div class="manageTools"><input id="hubSearch" type="search" aria-label="Buscar ${label}" placeholder="Buscar ${label}" value="${esc(filters.search)}"><button id="hb-new">＋ ${steps&&goals.length?'Hito':'Objetivo'}</button></div>
 <div role="status" class="manageNote">${esc(state.notice)}</div><div id="hubRows"></div>`
 const q=s=>sheet.querySelector(s)
 const norm=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function draw(){
  const query=norm(filters.search.trim())
  let html=''
  for(const g of group()){
   const rows=steps?g.ms:[g]
   for(const item of rows){
    const title=steps?item.title:g.name
    if(!norm(title+' '+g.name).includes(query))continue
    const progress=rmAreaProg(g.id)
    const priority=['','Alta','Media','Baja'][(steps?item.pri:g.prio)||2]
    const status=steps?(rmIsDone(item)?'Hecho':rmStatus(item)==='lock'?'Bloqueado':'Pendiente'):progress.done+'/'+progress.total+' hitos'
    const info=[steps?g.name:ID_CFG[g.k].label,status,'Prioridad '+priority.toLowerCase(),item.due?fmtShort(item.due):''].filter(Boolean).join(' · ')
    html+=`<section class="manageItem hubItem"><button class="manageName" data-edit="${esc(item.id)}"><b>${esc(title)}</b><small>${esc(info)}</small><span>Editar ›</span></button>${!steps&&!g.archived?`<button class="hubSteps" data-steps="${esc(g.id)}" aria-label="Ver hitos de ${esc(title)}">Hitos ›</button>`:''}</section>`
   }
  }
  q('#hubRows').innerHTML=html||`<p class="ns-desc">${query?'Sin coincidencias.':steps?goals.length?'Todavía no hay hitos. Tocá ＋ Hito para crear uno.':'Para crear un hito, primero creá un objetivo o restaurá uno archivado desde Objetivos.':filters.archived?'No hay objetivos archivados.':'Todavía no hay objetivos activos.'}</p>`
 }
 q('#ns-close').onclick=rmHide
 q('#hubSearch').oninput=e=>{filters.search=e.target.value;draw()}
 if(q('#hubGoal')){
  q('#hubGoal').value=filters.goalId
  q('#hubGoal').onchange=e=>{filters.goalId=e.target.value;draw()}
 }
 sheet.querySelectorAll('[data-archive]').forEach(b=>b.onclick=()=>{filters.archived=b.dataset.archive==='true';filters.search='';state.scroll=0;showManager()})
 q('#hubRows').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  state.scroll=sheet.scrollTop
  if(b.dataset.steps)return hubSwitch('steps',b.dataset.steps)
  if(steps)rmOpenEdMs(b.dataset.edit)
  else rmOpenEdGoal(b.dataset.edit)
 }
 q('#hb-new').onclick=()=>{
  state.scroll=sheet.scrollTop
  if(!steps||!goals.length)return rmOpenEdGoal()
  if(filters.goalId||goals.length===1)return rmOpenEdMs('',filters.goalId||goals[0].id)
  const pick=betaPanel('¿Para qué objetivo?',`<label class="ed-f"><span>Objetivo</span><select id="pickGoal">${options}</select></label><button id="nextStep" class="ns-btn">Continuar</button>`)
  pick('#nextStep').onclick=()=>rmOpenEdMs('',pick('#pickGoal').value)
 }
 draw()
 sheet.onscroll=()=>{if(rmSheet?.habs&&manager===state)state.scroll=sheet.scrollTop}
}

function rmOpenHabs(event,page='habits'){
 manager={page,positions:{},steps:{goalId:'',search:''},goals:{archived:false,search:''},anchor:event?.currentTarget?.id==='hm-habs'?{y:event.currentTarget.getBoundingClientRect().top}:null,view:'active',search:'',scroll:0,selected:new Set(),notice:'',multi:false}
 showManager()
}
function showManager(){
 rmSheet={habs:true}
 rmRenderSheet()
 document.querySelectorAll('#node-sheet [data-hub]').forEach(b=>b.onclick=()=>hubSwitch(b.dataset.hub))
 rmShow()
 document.getElementById('node-sheet').scrollTop=manager.scroll
}
function finishHabitChange(){
 const pos=window.scrollY
 rmSheet=null
 render();rmRefresh()
 if(manager)showManager()
 else rmHide()
 window.scrollTo(0,pos)
}
function manageHabit(action,ids){
 const bin=habitBin()
 const valid=ids.filter(id=>action==='recover'||action==='purge'?bin.some(x=>x.c.id===id):GSTATE.cust.some(c=>c.id===id))
 if(!valid.length)return
 const names=valid.map(id=>(GSTATE.cust.find(c=>c.id===id)||bin.find(x=>x.c.id===id).c).name)
 const subject=valid.length===1?'«'+names[0]+'»':valid.length+' hábitos'
 if(action==='delete'&&!confirm('¿Mover '+subject+' a la papelera?\nDejará de sumar XP. Podés restaurarlo con su historial. Su contador se aparta hasta que recuperes el hábito. Los demás hitos se conservan.'))return
 if(action==='purge'&&!confirm('¿Borrar definitivamente '+subject+' y su historial de este perfil? No se puede deshacer. También se elimina su contador apartado.'))return
 const before=JSON.stringify(GSTATE)
 const dataBefore=action==='purge'?JSON.stringify(D):null
 for(const id of valid){
   const m=habMeta(id),c=GSTATE.cust.find(x=>x.id===id)
   if(action==='archive')m.arch={on:today(),to:'Archivado por vos'}
   if(action==='restore'){
     if(m.arch&&m.arch.on<today())GSTATE.pauses.push({id:uid('p'),hid:id,from:m.arch.on,to:addDays(today(),-1),why:'Archivado'})
     m.arch=null
     if(c.roots.length&&c.roots.every(r=>!PTASK[r]))c.roots=[]
   }
   if(action==='delete'){
     bin.push({c,on:today(),index:GSTATE.cust.indexOf(c)})
     GSTATE.cust.splice(GSTATE.cust.indexOf(c),1)
   }
   if(action==='recover'||action==='purge'){
     const [item]=bin.splice(bin.findIndex(x=>x.c.id===id),1)
     if(action==='recover'){
       if(!m.arch&&item.on<today())GSTATE.pauses.push({id:uid('p'),hid:id,from:item.on,to:addDays(today(),-1),why:'En la papelera'})
       GSTATE.cust.splice(item.index,0,item.c)
     }else{
       if(item.c.roots.length||[...RUT_HABS,SPORT_HAB].includes(id))hiddenHabits().push({id,roots:item.c.roots})
       delete GSTATE.hab[id];delete D[id]
       GSTATE.pauses=GSTATE.pauses.filter(p=>p.hid!==id)
       D._debts=(D._debts||[]).filter(x=>x.hid!==id)
     }
   }
 }
 try{
   db.setItem(GOALS_KEY,JSON.stringify(GSTATE))
   if(dataBefore)db.setItem('tgc_data',JSON.stringify(D))
 }catch{
   GSTATE=JSON.parse(before);reindex()
   if(dataBefore){D=JSON.parse(dataBefore);try{db.setItem(GOALS_KEY,before)}catch{}}
   return
 }
 if(action==='delete')for(const id of valid){
   const index=HABITS.findIndex(h=>h.id===id)
   if(index>=0)HABITS.splice(index,1)
   delete HAB_CHAIN[id];delete PENALTIES[id]
 }
 if(action==='recover'||action==='restore'){
   GSTATE.cust.forEach(regHabit)
   const order=new Map(GSTATE.cust.map((c,i)=>[c.id,i]))
   HABITS.sort((a,b)=>order.get(a.id)-order.get(b.id))
 }
 saveGoals()
 const verb={archive:'Archivado',delete:'En la papelera',restore:'Activo de nuevo',recover:'Recuperado',purge:'Borrado definitivo'}[action]
 if(manager){manager.notice=verb+' · '+subject;manager.selected.clear();manager.multi=false}
 finishHabitChange()
 if(!manager)showToast(subject,0,verb+' · Gestionar hábitos')
}
function refreshBackLabel(sheet){
 const b=sheet.querySelector('#ns-close')
 if(manager&&b&&!rmSheet?.habs){b.textContent='‹ Volver';b.classList.add('backToList');b.setAttribute('aria-label','Volver a '+hubNames[manager.page])}
}
function rmRenderHabs(sheet){
 const state=manager
 sheet.className='dash-sheet manager'
 if(state.page==='ids')return rmRenderIds(sheet)
 if(state.page==='settings'){
   const entries=[['Apariencia',appearance],['Organizar inicio',organizeHome],['Descanso y recuperación',rmOpenRest],['Mi rutina',rmOpenRut],['Valores de XP',rmOpenXp],['Umbrales del diagnóstico',openThresholds]]
   sheet.innerHTML=hubHeader()+entries.map(([label],i)=>`<button type="button" class="hm-row" data-setting="${i}"><span class="hm-t">${label}</span><span aria-hidden="true">›</span></button>`).join('')
   sheet.querySelector('#ns-close').onclick=rmHide
   sheet.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>entries[+b.dataset.setting][1]())
   return
 }
 if(state.page!=='habits')return hubRoad(sheet)
 const lists={active:activeHabits(),arch:HABITS.filter(h=>isArch(h.id)),bin:habitBin().map(x=>x.c)}
 const labels={active:'Activos',arch:'Archivados',bin:'Papelera'}
 const actions={active:[['edit','Editar'],['archive','Archivar'],['delete','Eliminar']],arch:[['restore','Reactivar'],['delete','Eliminar']],bin:[['recover','Recuperar'],['purge','Borrar para siempre']]}
 const buttons=multi=>actions[state.view].filter(([a])=>!multi||a!=='edit').map(([a,label])=>`<button type="button" data-action="${a}">${label}</button>`).join('')
 const help={active:'Archivar conserva tu XP. Eliminar mueve el hábito a la papelera.',arch:'Los hábitos archivados conservan su XP y dejan de generar penalidades.',bin:'Los hábitos en la papelera no suman XP. Podés recuperarlos hasta que los borres definitivamente.'}
 sheet.innerHTML=hubHeader()+`
 <div class="manageTabs">${Object.keys(lists).map(k=>`<button data-list="${k}" aria-pressed="${k===state.view}">${labels[k]} <small>${lists[k].length}</small></button>`).join('')}</div>
 <div class="manageTools"><input id="filterHab" aria-label="Buscar hábito" type="search" placeholder="Buscar hábito" value="${esc(state.search)}"><button id="hb-new">＋ Nuevo</button></div>
 <details class="moreSettings"><summary>Descansos y XP</summary><div class="habitActions"><button id="goRest">Descansos</button><button id="goXp">Valores de XP</button></div></details>
 <div class="manageHelp"><p>${help[state.view]}</p><button id="selectHab">${state.multi?'Cancelar':'Seleccionar'}</button></div>
 <div role="status" class="manageNote">${esc(state.notice)}</div>
 <div id="manageRows"></div>
 ${state.view==='active'&&!state.multi?counterHistory():''}
 ${state.multi?`<div id="batchActions" class="habitActions"><strong></strong>${buttons(true)}</div>`:''}`
 const q=s=>sheet.querySelector(s)
 q('#ns-close').onclick=rmHide
 sheet.querySelectorAll('[data-counter-history]').forEach(b=>b.onclick=()=>rmOpenSheet(b.dataset.counterHistory))
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const count=()=>{
   if(!state.multi)return
   q('#batchActions strong').textContent=state.selected.size+' sel.'
   sheet.querySelectorAll('#batchActions button').forEach(b=>b.disabled=!state.selected.size)
 }
 function rows(){
   const results=lists[state.view].filter(h=>norm(h.name).includes(norm(state.search.trim())))
   q('#manageRows').innerHTML=results.map(h=>{
     const meta=habMeta(h.id)
     const desc=state.view==='arch'?habitXP(h,today())+' XP conservada':state.view==='bin'?(meta.arch?'Vuelve a Archivados':'Vuelve a Activos'):ID_CFG[h.k].label+' · '+h.f
     return `<section class="manageItem" data-id="${esc(h.id)}"><button class="manageName" data-action="${state.multi?'pick':state.view==='active'?'log':'none'}" ${state.multi?'aria-pressed="'+state.selected.has(h.id)+'"':state.view==='active'?'':'disabled'}><b>${esc(habitTitle(h))}</b><small>${esc(desc)}</small></button>${state.multi?'':'<div class="habitActions">'+buttons(false)+'</div>'}</section>`
   }).join('')||`<p class="ns-desc">${state.search?'Sin coincidencias.':({active:'No tenés hábitos activos. Creá uno o reactivá uno archivado.',arch:'No hay hábitos archivados.',bin:'La papelera está vacía.'})[state.view]}</p>`
   count()
 }
 rows()
 sheet.onscroll=()=>{if(rmSheet?.habs&&manager===state)state.scroll=sheet.scrollTop}
 q('#filterHab').oninput=e=>{state.search=e.target.value;rows()}

 q('#goRest').onclick=rmOpenRest
 q('#goXp').onclick=rmOpenXp
 q('.moreSettings').open=!!state.options
 q('.moreSettings').ontoggle=e=>{if(e.target.isConnected)state.options=e.target.open}
 q('#hb-new').onclick=()=>rmOpenEdHab('')
 q('#selectHab').onclick=()=>{state.multi=!state.multi;state.selected.clear();state.notice='';showManager()}
 sheet.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{
   Object.assign(state,{view:b.dataset.list,scroll:0,search:'',notice:'',multi:false});state.selected.clear();showManager()
 })
 function handle(e){
   const b=e.target.closest('button[data-action]');if(!b)return
   const a=b.dataset.action,id=b.closest('[data-id]')?.dataset.id
   state.scroll=sheet.scrollTop;state.notice=''
   if(a==='pick'){
     if(state.selected.has(id))state.selected.delete(id);else state.selected.add(id)
     b.setAttribute('aria-pressed',state.selected.has(id));count();return
   }
   if(a==='edit')return rmOpenEdHab(id)
   if(a==='log')return logDay(id)
   if(a!=='none')manageHabit(a,id?[id]:[...state.selected])
 }
 q('#manageRows').onclick=handle
 if(state.multi)q('#batchActions').onclick=handle
 sheet.scrollTop=state.scroll
}

// ── Temporadas, Inicio y diagnóstico (v28) ───────────────
const CATS={econ:['Trabajo','Trabajo y dinero'],acad:['Estudio','Estudio y carrera'],pers:['Personal','Salud y desarrollo personal'],intl:['Aventura','Viajes, proyectos y otros']};
const CAT_DEF={};
const CAT_KEYS=['econ','acad','pers','intl'];
function catOf(g){return CATS[g.cat]?g.cat:(CAT_DEF[g.id]||'pers');}
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);}
function seasonNow(){
  const td=today(),L=GSTATE.seasons;
  return L.find(x=>td>=x.from&&td<=x.to)||L.slice().sort((a,b)=>a.from<b.from?1:-1)[0]||null;
}
function seasonShares(se){
  const sum=CAT_KEYS.reduce((s,c)=>s+(+se.dist[c]||0),0);
  const o={};CAT_KEYS.forEach(c=>{o[c]=sum?(+se.dist[c]||0)/sum:.25;});return o;
}
function doneDateOf(m){
  if(m.locked)return '';
  if(m.count){const a=PSTATE.count[m.id]||[];return rmIsDone(m)?(a[a.length-1]||''):'';}
  const v=PSTATE.done[planKey(m)];return v&&v.d?v.d:'';
}
function expectedMs(se){
  const ids=new Set(se.pri);const out=[];
  activeGoals().forEach(g=>g.ms.forEach(m=>{if(!m.locked&&ids.has(g.id))out.push(m);}));
  return out;
}
function seasonStats(se){
  const td=today(),end=se.to<td?se.to:td;
  const inW=d=>d>=se.from&&d<=se.to;
  const xp={},reps={},eff={};CAT_KEYS.forEach(c=>{xp[c]=0;reps[c]=0;});
  Object.keys(PSTATE.xp).forEach(k=>{const e=PSTATE.xp[k];if(!inW(e.d))return;const g=areaOf(e.g);xp[g?catOf(g):'pers']+=xpAmt(e);});
  let msWin=0;
  GSTATE.goals.forEach(g=>g.ms.forEach(m=>{
    (PSTATE.count[m.id]||[]).forEach(d=>{if(inW(d))reps[catOf(g)]++;});
    const dd=doneDateOf(m);if(dd&&inW(dd)&&!m.linked)msWin++;
  }));
  let tot=0;CAT_KEYS.forEach(c=>{eff[c]=xp[c]+reps[c];tot+=eff[c];});
  const exp=expectedMs(se),prev=addDays(se.from,-1);
  return{xp,reps,eff,tot,exp:exp.length,expDone:exp.filter(rmIsDone).length,msWin,
    gain:Math.round((planPctAt(end)-planPctAt(prev))*10)/10,disc:disciplineTotal(end)-disciplineTotal(prev),
    xpTot:CAT_KEYS.reduce((s,c)=>s+xp[c],0),repsTot:CAT_KEYS.reduce((s,c)=>s+reps[c],0)};
}
// ── Diagnóstico disciplina × progreso ────────────────────
function msFracAt(t,ds){
  if(t.locked)return 1;
  if(t.count)return Math.min(1,(PSTATE.count[t.id]||[]).filter(d=>d<=ds).length/t.count);
  const v=PSTATE.done[planKey(t)];return v&&v.d<=ds?1:0;
}
function goalPctAt(g,ds){
  const W=g.ms.reduce((s,t)=>s+t.w,0);
  return W?g.ms.reduce((s,t)=>s+msFracAt(t,ds)*t.w,0)/W*100:0;
}
function goalDates(g,from,to,includePractice=false){
  const set=includePractice?practiceDates(g,from,to):new Set();
  g.ms.forEach(m=>{
    (PSTATE.count[m.id]||[]).forEach(d=>set.add(d));
    if(!m.linked&&!m.locked&&!m.count){const v=PSTATE.done[m.id];if(v&&v.d)set.add(v.d);}
    m.missions.forEach(x=>{const d=PSTATE.mis[x.id];if(d)set.add(d);});
  });
  return [...set].filter(d=>d>=from&&d<=to);
}
function goalActiveDays(g,from,to,includePractice=false){
  return goalDates(g,from,to,includePractice).length;
}
const DIAG_DAYS=14;
const DIAG={
  start:['Tu punto de partida','Registrá un avance o practicá un hábito vinculado para empezar.'],
  sparse:['Pocos datos recientes','Para volver a medir el ritmo, registrá actividad en tres días distintos dentro de dos semanas.'],
  early:['Primeros registros','Sumá actividad en tres días distintos para ver tu primera lectura.'],
  sample:['Tres días o más con actividad','¿Qué te ayudó a volver? Probá repetirlo en tu próxima sesión.'],
  week:['Una semana de recorrido','Revisá qué práctica te acercó a un hito y elegí cuál sostener.'],
  ok:['Progreso sostenible','Constancia y avance al mismo tiempo. Seguí así.'],
  busy:['Constancia sostenida','Hay constancia. Revisá qué falta para demostrar el próximo avance.'],
  irr:['Avance irregular','Avanzás, pero sin constancia: asegurá un ritmo mínimo semanal.'],
  building:['En marcha','Ya registraste actividad. Elegí el próximo paso que puedas repetir.'],
  stuck:['Sin actividad','Elegí un paso pequeño para retomar este objetivo.'],
  done:['Completado','Meta alcanzada.']
};
function diagOf(g){
  const td=today(),from=addDays(td,-(DIAG_DAYS-1)),cfg=GSTATE.cfg.matrix;
  const pct=goalPctAt(g,td),delta=pct-goalPctAt(g,addDays(from,-1)),days=goalActiveDays(g,from,td,true);
  const stage=thetaStage(thetaEvidence(g,td),days);
  const hiD=days>=cfg.dis,hiP=delta>=cfg.prog;
  const st=g.ms.length&&g.ms.every(rmIsDone)?'done':stage!=='full'?stage:hiD&&hiP?'ok':hiD?'busy':hiP?'irr':days||delta>0?'building':'stuck';
  let pace='';
  if(st!=='done'&&g.due){
    const left=daysBetween(td,g.due);
    if(left<0)pace='Venció el '+fmtShort(g.due)+' con '+Math.round(pct)+'% de avance.';
    else if(stage==='full'){const wk=Math.max(left,1)/7,need=(100-pct)/wk,cur=delta/(DIAG_DAYS/7);
      pace='Vas a '+(Math.round(cur*10)/10)+' pp/sem; para llegar al '+fmtShort(g.due)+' necesitás '+(Math.round(need*10)/10)+' pp/sem.';}
  }
  return{stage,g,pct:Math.round(pct),delta:Math.round(delta*10)/10,days,st,pace};
}
function diagSVG(items){
  const cfg=GSTATE.cfg.matrix,Wd=320,Hd=230,L=34,R=10,T=10,B=26,pw=Wd-L-R,ph=Hd-T-B;
  const ymax=Math.max(30,Math.ceil(Math.max(cfg.prog*2,...items.map(i=>i.delta))/10)*10);
  const X=d=>L+d/DIAG_DAYS*pw,Y=v=>T+ph-Math.min(v,ymax)/ymax*ph;
  const tx=X(cfg.dis),ty=Y(cfg.prog),colr={c:'var(--c-fill)',a:'var(--a-fill)',t:'var(--t-fill)'};
  let s=`<svg viewBox="0 0 ${Wd} ${Hd}" class="dg" role="img" aria-label="Matriz de disciplina y progreso por objetivo">`;
  s+=`<rect x="${tx}" y="${T}" width="${L+pw-tx}" height="${ty-T}" style="fill:rgba(92,184,92,.10)"/>`;
  s+=`<rect x="${L}" y="${ty}" width="${tx-L}" height="${T+ph-ty}" style="fill:rgba(232,64,64,.07)"/>`;
  s+=`<line x1="${tx}" y1="${T}" x2="${tx}" y2="${T+ph}" style="stroke:var(--border3)" stroke-dasharray="3 3"/><line x1="${L}" y1="${ty}" x2="${L+pw}" y2="${ty}" style="stroke:var(--border3)" stroke-dasharray="3 3"/>`;
  s+=`<rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="none" style="stroke:var(--border)"/>`;
  s+=`<text x="${L+pw-4}" y="${T+12}" text-anchor="end">Sostenible</text><text x="${L+4}" y="${T+12}">Irregular</text><text x="${L+pw-4}" y="${T+ph-5}" text-anchor="end">Ocupado, estancado</text><text x="${L+4}" y="${T+ph-5}">Estancado</text>`;
  s+=`<text x="${L+pw/2}" y="${Hd-6}" text-anchor="middle">Disciplina: días con actividad (últimos ${DIAG_DAYS})</text>`;
  s+=`<text x="10" y="${T+ph/2}" text-anchor="middle" transform="rotate(-90 10 ${T+ph/2})">Progreso (pp)</text>`;
  items.forEach(i=>{
    const cx=X(i.days),cy=Y(i.delta);
    s+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" style="fill:${colr[i.g.k]};stroke:var(--bg)" stroke-width="2"/><text x="${cx.toFixed(1)}" y="${(cy+3.5).toFixed(1)}" text-anchor="middle" style="fill:var(--on-mark);font-weight:700">${i.n}</text>`;
  });
  return s+'</svg>';
}
// ── Versión personalizable: hábitos propios, identidades, ejemplo, reinicio ──
function rmOpenEdHab(id,goalId=""){if(manager?.multi){manager.multi=false;manager.selected.clear()}rmSheet={edHab:true,id:id||'',goalId};rmRenderSheet();rmShow();}
// Both editors keep the identity local until the parent form passes validation.
function identityChoice(prefix,k,isNew){
  const habit=prefix==='eh',noun=habit?'hábito':'objetivo'
  let creating=false,field,error
  const keys=activeKeys()
  const slot=isNew&&xpKeys.find(x=>!keys.includes(x)&&!Object.hasOwn(manager?.idDraft||{},x))
  const html=`
    <div class="ed-f"><span>Identidad</span><div class="ed-seg" id="${prefix}-k">${keys.map(x=>`<button type="button" data-k="${x}" aria-pressed="${x===k}">${esc(ID_CFG[x].label)}</button>`).join('')}</div></div>
    ${isNew?(slot?`<button type="button" id="${prefix}-add-id" class="ed-add" aria-expanded="false" aria-controls="${prefix}-new-id">＋ Crear otra identidad</button>
    <div id="${prefix}-new-id" hidden style="--identity:var(--${slot}-text)">
      <label class="ed-f"><span>Nueva identidad</span><input id="${prefix}-identity" maxlength="22" autocomplete="off" placeholder="Ej. Deportista" aria-describedby="${prefix}-id-help ${prefix}-id-error"></label>
      <p class="ns-note" id="${prefix}-id-help">${habit?'Este hábito sumará XP a la nueva identidad.':'Los hitos de este objetivo sumarán XP a la nueva identidad.'} Tus otras identidades se mantienen.${habit&&rmSheet.goalId?' El objetivo anterior queda sin vincular.':''}</p>
      <div id="${prefix}-id-error" role="alert"></div>
    </div>`:`<p class="ns-note">${keys.length===3?'Ya tenés 3 de 3 identidades. Elegí una o revisalas en Gestionar → Identidades.':'Hay cambios pendientes en Gestionar → Identidades. Guardalos antes de agregar otra.'}</p>`):''}`
  function bind(sheet,onChange){
    const q=id=>sheet.querySelector('#'+prefix+'-'+id)
    const add=q('add-id')
    field=q('identity')
    error=q('id-error')
    const buttons=sheet.querySelectorAll('#'+prefix+'-k button')
    let priorGoal=''
    const examples=()=>{if(isNew&&realGuide())thetaFormExample(sheet,prefix,creating?field.value:ID_CFG[k].label)}
    examples()
    function selectIdentity(next,create=false){
      if(habit&&creating!==create){
        if(create){
          priorGoal=sheet.querySelector('#assoc').value
          sheet.querySelector('#assoc').value=''
        }else if(!sheet.querySelector('#assoc').value)sheet.querySelector('#assoc').value=priorGoal
      }
      creating=create
      k=next
      sheet.className='dash-sheet '+(creating?slot:k)
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(!creating&&btn.dataset.k===k)))
      q('msg').textContent=''
      examples()
      if(!add)return
      add.setAttribute('aria-expanded',String(creating))
      add.textContent=creating?'Cancelar nueva identidad':'＋ Crear otra identidad'
      q('new-id').hidden=!creating
      q('save').textContent=creating?'Crear identidad y '+noun:'Crear '+noun
      onChange?.()
      error.textContent=''
      field.removeAttribute('aria-invalid')
      if(creating)field.focus()
    }
    buttons.forEach(b=>b.onclick=()=>selectIdentity(b.dataset.k))
    if(add){
      add.onclick=()=>selectIdentity(k,!creating)
      field.oninput=()=>{examples();error.textContent='';field.removeAttribute('aria-invalid')}
    }
  }
  function commit(){
    if(creating){
      const label=field.value.trim().replace(/\s+/g,' ')
      const normalized=v=>v.trim().replace(/\s+/g,' ').normalize().toLocaleLowerCase('es')
      const duplicate=keys.some(x=>[ID_CFG[x].label,manager?.idDraft?.[x]||''].some(v=>normalized(v)===normalized(label)))
      if(!label||label.length>22||duplicate){
        error.textContent=!label?'Escribí un nombre para la identidad.':duplicate?'Esa identidad ya existe. Elegila arriba o usá otro nombre.':'Usá hasta 22 caracteres.'
        field.setAttribute('aria-invalid','true');field.focus();return
      }
      k=slot
      GSTATE.cfg.ids={...GSTATE.cfg.ids,[slot]:label}
      GSTATE.cfg.activeIds=xpKeys.filter(x=>keys.includes(x)||x===slot)
      if(manager?.idDraft){
        for(const x of keys)if(!Object.hasOwn(manager.idDraft,x))manager.idDraft[x]=ID_CFG[x].label
        manager.idDraft[slot]=label
      }
      applyIds()
    }
    return k
  }
  return {html,bind,commit,get creating(){return creating}}
}
function habitDetails(c,isNew,se,withinGoal=false){
  return `
    <label class="ed-f"><span>Frecuencia</span><select id="eh-f">${Object.keys(FREQ_NUM).map(f=>`<option value="${f}"${f===c.f?' selected':''}>${f==='Diario'?'Todos los días':f==='Semanal'?'1 vez por semana':f.replace('x/sem',' veces por semana')}</option>`).join('')}</select></label>
    <p class="ns-note" id="thetaShields" aria-live="polite"></p>
    ${editFields(c,isNew,se,withinGoal)}
    <label class="ed-f"><span>Penalidad si cortás la racha</span><input id="eh-pen" maxlength="90" value="${esc(c.pen||'')}" placeholder="Ej. 10 min extra del hábito, sin celular"></label></details>`
}
function readHabit(sheet){
    const name=sheet.querySelector('#eh-name').value.trim();
    if(!name||name.length>40){sheet.querySelector('#eh-msg').textContent=name?'Usá hasta 40 caracteres.':'Poné un nombre al hábito.';sheet.querySelector('#eh-name').focus();return;}

    const q=s=>sheet.querySelector(s),f=q('#eh-f').value
    const days=q('#customRest').checked?[...sheet.querySelectorAll('.days input:checked')].map(x=>+x.value):null
    if(days?.length===7||!q('#target').checkValidity()){q('#eh-msg').textContent='Revisá la meta y dejá al menos un día activo.';return}
    return {name,f,days}
}
function writeHabit(sheet,draft,k,linkedGoal,c=null){
    const {name,f,days}=draft,q=s=>sheet.querySelector(s),isNew=!c
    const o=isNew?{id:uid('h_'),roots:[]}:c
    const m=habMeta(o.id),last=m.rules?.at(-1)
    if(isNew){o.f=f;GSTATE.cfg.thetaIntro=false}
    if(f!==(last?.f||o.f)||JSON.stringify(days)!==JSON.stringify(last?.days??null)){
      changeRule(o,f,days,!isNew&&q('#when').value==='next'?addDays(weekMonday(today()),7):today())
    }
    Object.assign(m,{icon:cleanIcon(q('#customIcon').value),target:+q('#target').value,unit:q('#unit').value.trim()||'unidades',goal:linkedGoal?.id||q('#assoc').value,kind:q('#kind').value,noPen:q('#noPen').checked})
    if(q('#autoFreq'))o.manual=!q('#autoFreq').checked
    o.name=name;o.k=k;o.pen=sheet.querySelector('#eh-pen').value.trim();
    if(isNew)GSTATE.cust.push(o);
    regHabit(o)
    return o
}
function goalHabitForm(){
  return `<button class="ed-add" id="ed-add-habit" type="button" aria-controls="ed-new-habit" aria-expanded="false">＋ Crear un hábito</button>
  <section id="ed-new-habit" aria-label="Nuevo hábito asociado" hidden>
    <label class="ed-f"><span>Nombre del hábito</span><input id="eh-name" maxlength="40" placeholder="Ej. Trotar 15 minutos" aria-describedby="ed-habit-help eh-msg"></label>
    <p class="ns-note" id="ed-habit-help">Se crea un contador en este objetivo. La meta inicial es la frecuencia semanal y podés editarla en el hito.</p>
    ${iconPickerHTML()}
    ${habitDetails({f:'Diario'},true,null,true)}
    <div class="ed-msg" id="eh-msg" role="alert"></div>
  </section>`
}
function wireGoalHabit(sheet,identity){
  const q=id=>sheet.querySelector('#'+id)
  const button=q('ed-add-habit'),panel=q('ed-new-habit')
  let initialized=false
  function refresh(){
    const count=q('ed-steps-list').childElementCount
    if(count){
      const parts=identity.creating?['identidad','objetivo']:['objetivo']
      parts.push(count===1?'1 hito':count+' hitos')
      if(!panel.hidden)parts.push('hábito')
      q('ed-save').textContent='Crear '+parts.slice(0,-1).join(', ')+' y '+parts.at(-1)
      return
    }
    q('ed-save').textContent=panel.hidden
      ?(identity.creating?'Crear identidad y objetivo':'Crear objetivo')
      :(identity.creating?'Crear identidad, objetivo y hábito':'Crear objetivo y hábito')
  }
  button.onclick=()=>{
    panel.hidden=!panel.hidden
    button.setAttribute('aria-expanded',String(!panel.hidden))
    button.textContent=panel.hidden?'＋ Crear un hábito':'Cancelar nuevo hábito'
    q('eh-msg').textContent=''
    refresh()
    if(panel.hidden)return
    if(!initialized){
      wireEdit(sheet,{},true)
      wireIconPicker(sheet)
      initialized=true
    }
    q('eh-name').focus()
  }
  return {refresh,read:()=>panel.hidden?null:readHabit(sheet)}
}
function rmRenderEdHab(sheet){
  const isNew=!rmSheet.id;
  const c=isNew?{name:'',k:areaOf(rmSheet.goalId)?.k||activeKeys()[0],f:'Diario',pen:'',roots:[]}:GSTATE.cust.find(x=>x.id===rmSheet.id);
  if(!c){rmHide();return;}
  const identity=identityChoice('eh',c.k,isNew),se=isNew?seasonNow():null
  sheet.className='dash-sheet '+c.k;
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">${isNew?'NUEVO HÁBITO':'EDITAR HÁBITO'}</div><div class="ns-title" id="ns-title">${isNew?'Hábito':esc(c.name)}</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    ${isNew?'<p class="ns-note"><b>Regla de los 2 minutos</b> · Elegí una primera acción de dos minutos o menos que puedas repetir incluso en un día difícil.</p>':''}<label class="ed-f"><span>Nombre</span><input id="eh-name" maxlength="40" value="${esc(c.name)}" placeholder="Ej. Meditar, Leer, Entrenar"></label>
    ${iconPickerHTML(c.id)}
    ${identity.html}
    ${habitDetails(c,isNew,se)}
    ${c.roots&&c.roots.length?'<p class="ns-note">Este hábito está vinculado a un contador del road map: marcarlo allá o acá es lo mismo.</p>':''}
    <div class="ed-msg" id="eh-msg" role="alert"></div>
    ${isNew?'':`<div class="habitActions"><button type="button" id="recordDay">Historial</button><button id="duplicate">Duplicar</button></div>
    <div class="habitActions"><button id="eh-arch">Archivar</button><button id="eh-del" data-action="delete">Eliminar</button></div>`}
    <button class="ns-btn" id="eh-save">${isNew?'Crear hábito':'Guardar cambios'}</button>`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  thetaDock(sheet)
  const inlineGoal=isNew?wireHabitGoal(sheet,identity):null
  identity.bind(sheet,inlineGoal?.refresh)
  wireEdit(sheet,c,isNew);wireIconPicker(sheet);
  if(isNew&&realGuide()){
    const icon=sheet.querySelector('.iconsPanel')
    sheet.querySelector('#assoc').closest('label').before(icon)
    thetaExtra(sheet,icon,sheet.querySelector('#eh-pen').closest('details'),'Ícono, objetivo y más opciones')
  }
  sheet.querySelector('#eh-save').onclick=()=>{
    const draft=readHabit(sheet)
    if(!draft)return
    const {name}=draft
    const goalName=inlineGoal?.read()
    if(goalName===null)return
    const k=identity.commit()
    if(!k)return
    const linkedGoal=goalName?writeGoal(sheet,goalName,k,se):null
    const firstGuided=isNew&&!manager&&thetaHabitStep()
    const created=writeHabit(sheet,draft,k,linkedGoal,isNew?null:c)
    if(firstGuided)db.setItem("journeyV1",JSON.stringify({...readJourney(),firstHabit:created.id}))
    if(firstGuided)collapsed[k]=false
    if(linkedGoal)reindex()
    const notice=linkedGoal?'Hábito vinculado a «'+linkedGoal.name+'»':isNew?'Hábito creado':'Cambios guardados'
    saveData(D);saveGoals();if(manager){manager.notice=notice+' · '+name;finishHabitChange()}
    else{rmHide();render();rmRefresh();if(isNew&&curTab!=='roadmap')setTab('habits')}
    if(firstGuided)queueMicrotask(thetaRead)
    else if(!manager)showToast(name,0,identity.creating&&!linkedGoal?'Hábito creado · '+ID_CFG[k].label:notice);
  };
  if(!isNew){
    sheet.querySelector('#eh-arch').onclick=()=>manageHabit('archive',[c.id])
    sheet.querySelector('#eh-del').onclick=()=>manageHabit('delete',[c.id])
  }
  sheet.scrollTop=0;
}
function rmOpenIds(){rmOpenHabs(null,'ids')}
let pendingIdentity=false, identityDraft=null, pendingPath=null
function startIdentities(){
 pendingIdentity=true
 rmSheet={welcome:true}
 rmRenderSheet()
 rmShow()
}
function rmRenderWelcome(sheet){rmRenderIds(sheet,true)}
function rmRenderIds(sheet,first=false){
 const draft=first?(identityDraft??={c:''}):(manager.idDraft??=Object.fromEntries(activeKeys().map(k=>[k,ID_CFG[k].label])))
 const used=new Set([...GSTATE.goals,...GSTATE.cust,...habitBin().map(x=>x.c),...Object.values(PSTATE.xp)].map(x=>x.k))
 const examples={c:'Lector curioso',a:'Docente creativo',t:'Deportista constante'}
 const keys=()=>xpKeys.filter(k=>Object.hasOwn(draft,k))
 const read=first?null:xpReader()
 sheet.className=first?'dash-sheet':'dash-sheet manager'
 sheet.innerHTML=(first?`<div class="dash-top"><div><div class="dash-kicker">TU PERFIL</div><div class="ns-title" tabindex="-1" id="ns-title">¿Qué identidad querés construir?</div></div></div>
 <p class="ns-desc">Elegí una para empezar. Podés cambiarla o sumar dos más en Gestionar.</p>`:hubHeader()+`<div class="idIntro"><b>¿En quién querés convertirte?</b><small id="idCount"></small></div>`)+`
 <form id="idForm"><div id="idFields"></div>
 ${first?`<div class="pathChips">${starters.map(([name],i)=>`<button type="button" data-starter="${i}">${name}</button>`).join('')}</div>`:''}
 <button type="button" class="ed-add" id="idAdd">＋ Agregar otra identidad</button>
 <p class="ed-msg" role="alert" id="idError"></p>
 <button type="submit" class="ns-btn">${first?'Armar mi camino →':'Guardar identidades'}</button></form>
 ${first?`<button type="button" class="ed-add install-link" data-go="install" aria-haspopup="dialog">Cómo instalar la app</button><button class="ed-add" id="recoverProfile">Abrir perfil o restaurar una copia</button><div class="publicNote">Beta pública para adultos · Sin cuenta. Abrila en tu navegador habitual. Los datos quedan aquí, sin cifrar. Evitá información sensible. Hacé copias cifradas para no perderlos.<button type="button" class="publicLink" data-go="cmd1">Privacidad y copias</button></div>`:`<p class="ns-note">Tocá un nombre para editarlo. Tu XP se conserva. Solo podés quitar identidades sin objetivos, hábitos ni historial.</p><button type="button" id="id-def">Restaurar nombres originales</button>`}`
 const q=s=>sheet.querySelector(s)
 function paint(focus){
  const list=keys()
  if(!first)q('#idCount').textContent=list.length+' de 3'
  q('#idFields').innerHTML=list.map((k,i)=>`<div class="identityInput" style="--identity:var(--${k}-text)"><label class="ed-f"><span>Identidad ${i+1}${first?'':`<small aria-hidden="true">${read(k).total} XP</small>`}</span><input data-id="${k}" required maxlength="22" autocomplete="off" value="${esc(draft[k])}" placeholder="Ej. ${examples[k]}"></label>${list.length>1&&!used.has(k)?`<button type="button" aria-label="Quitar identidad ${i+1}" data-remove="${k}" title="Quitar identidad">−</button>`:''}</div>`).join('')
  q('#idAdd').style.display=list.length===3?'none':''
  q('#idError').textContent=''
  sheet.querySelectorAll('[data-id]').forEach(el=>el.oninput=()=>{draft[el.dataset.id]=el.value;q('#idError').textContent=''})
  sheet.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{delete draft[b.dataset.remove];paint()})
  if(focus)q('[data-id="'+focus+'"]').focus()
 }
 q('#idAdd').onclick=()=>{const k=xpKeys.find(x=>!Object.hasOwn(draft,x));if(k){draft[k]='';paint(k)}}
 if(first){q('#recoverProfile').onclick=profiles;sheet.querySelectorAll('[data-starter]').forEach(b=>b.onclick=()=>{draft[keys()[0]]=starters[b.dataset.starter][0];paint()})}
 else{
  q('#ns-close').onclick=rmHide
  q('#id-def').onclick=()=>{keys().forEach(k=>draft[k]=ID_DEF[k]);paint()}
 }
 q('#idForm').onsubmit=e=>{
  e.preventDefault()
  const names=new Set(),ids={}
  for(const k of keys()){
   const name=draft[k].trim().replace(/\s+/g,' '),value=name.normalize().toLocaleLowerCase('es')
   if(!name||names.has(value)){
    q('#idError').textContent=name?'Elegí un nombre diferente para cada identidad.':'Escribí el nombre de tu identidad.'
    q('[data-id="'+k+'"]').focus();return
   }
   names.add(value);ids[k]=name
  }
  if(first&&!GSTATE.goals.length&&!GSTATE.cust.length){GSTATE.cfg.homeMode='essential';if(!GSTATE.cfg.home)GSTATE.cfg.home=homePrefs()}
  GSTATE.cfg.ids=ids;GSTATE.cfg.activeIds=keys();GSTATE.onboarded=true
  if(!first){manager.idDraft=null;manager.scroll=0}
  pendingIdentity=false;identityDraft=null
  applyIds();saveGoals();finishHabitChange()
  if(!first){
   const notice=document.querySelector('#idForm .ns-btn')
   if(notice){notice.textContent='✓ Guardado';setTimeout(()=>notice.textContent='Guardar identidades',1500)}
  }
  if(first){
   const plan=pendingPath
   if(plan)plan.identity=ids[keys()[0]]
   pendingPath=null
   setTab('home')
   if(focusHelpAfterSetup){focusHelpAfterSetup=false;rmHide();openFocus(true)}
   else quickPath(plan)
  }
 }
 paint();sheet.scrollTop=0
 if(first)q('#ns-title').focus({preventScroll:true})
}
// Run the normal renderers and handlers with disposable stores. Restore references,
// not a serialized profile, so a practice run cannot overwrite saved progress.
function rehearsalStore(){
 const map=new Map()
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}
}
function livePractice({values,end,tip,edit,exit,previous,finish},resume){
 const original={db,D,GSTATE,PSTATE,PTASK,HABITS,HAB_CHAIN,PENALTIES,RUT,collapsed,activePicker,rmArea,curTab,wkOff,calDay,pendingIdentity,panels:{...homePanels},scroll:window.scrollY}
 const el=s=>document.querySelector(s)
 const coach=document.createElement('aside')
 coach.id='practiceCoach'
 coach.setAttribute('aria-label','Práctica guiada')
 coach.innerHTML=`<div class="pcTop"><span id="pcStep"></span><button id="pcExit">Saltar</button></div>
 <div id="pcText" role="status" tabindex="-1"></div>
 <div class="pcTools"><button id="pcBack">‹ Atrás</button><button id="pcHint" aria-expanded="false">Pista</button>${edit?'<button id="pcEdit">Borrador</button>':''}<button id="pcNext">Seguir →</button></div>
 <div id="pcMeter" aria-hidden="true"><i></i></div><div id="pcHelp" hidden></div>`
 const control=new AbortController(),opts={capture:true,signal:control.signal}
 let index=0,history=resume?.history||[],busy=false,closed=false,targets=[],focus=[],block=1,raf,scrolledIndex=-1
 const stages=[
  [1,'#tab-home .allIdentityXP','Esta es tu identidad. Tocá Seguir para ver tu objetivo.','Cada color distingue una identidad. Sus dos líneas muestran resultados y constancia.'],
  [1,'#tab-home .seasonHub','La temporada reúne tus objetivos actuales. Tocá Seguir para organizar tu día.','Desde Editar selección podés cambiar los objetivos visibles sin perder su progreso.'],
  [1,'#reserveSlot','En Tu día, tocá el botón resaltado «Reservar tiempo».',tip,true],
  [1,'#slotSave','Elegí una hora y tocá «Guardar horario».','La actividad ya está elegida. Solo se reserva dentro de esta práctica.',true],
  [1,'#tb-roadmap','¡Agendado! Tocá la pestaña Road map.','El mapa organiza los pasos de cada objetivo.',true],
  [2,'#tab-roadmap .rm-next','Un hito es un paso concreto hacia tu meta. Tocá «Siguiente acción».','Los nodos del mapa también abren el detalle de cada hito.',true],
  [2,'#ns-toggle','Es una simulación. Tocá «Marcar como hecho» para seguir.','Un hito deja constancia de un resultado concreto.',true],
  [2,'#tab-roadmap #rm-graph','¡Primer hito listo! Mirá qué paso se habilitó.','Los requisitos de cada hito determinan cuándo queda disponible.'],
  [2,'#tb-habits','Tocá Hábitos para registrar tu práctica.','Buscá el símbolo de verificación en la barra de pestañas.',true],
  [3,'#habits-container [data-record-habit]','En la tarjeta del hábito, tocá «Registro».','También podés marcar la casilla para registrar el día en un toque.',true],
  [3,'#record','En este ensayo, tocá «Guardar registro» para seguir. No suma XP reales.','En tu perfil podés corregir la fecha, elegir la calidad y agregar una nota.',true],
  [3,'#tb-stats','¡Registro listo! Tocá Estadísticas.','La barra de progreso diario muestra los hábitos completados.',true],
  [4,'#tab-stats .dash-tiles .tile:nth-child(1),#tab-stats .dash-tiles .tile:nth-child(2)','¿Qué XP mide tu constancia? Tocá su tarjeta.','Progress XP mide los hitos. Discipline XP mide la constancia en tus hábitos.',true],
  [4,'#tb-week','¡Exacto! Tocá Revisión para planificar.','Desde aquí también podés comparar rachas y semanas.',true],
  [5,'#tab-week .dash-tiles','Compará tus hitos y hábitos de esta semana.','Las flechas junto a las fechas permiten consultar semanas anteriores.'],
  [5,'#tab-week [data-pl-add]','En Previsión, tocá «Agregar» en uno de los dos bloques.','Elegí en qué parte de la semana vas a trabajar en el hito pendiente.',true],
  [5,'#node-sheet button[data-id]','Tocá el hito pendiente para sumarlo al bloque.','La previsión ayuda a ordenar las próximas acciones en Concentración.',true],
  [5,'#tab-week [data-pl-open]','¡Semana planificada! Tocá Resumen para terminar.','En tu perfil real, Gestionar reúne identidades, hábitos, hitos y objetivos.']
 ]
 const pages=['Inicio','Road map','Hábitos','Estadísticas','Revisión']
 function clearMarks(){
  for(const n of document.querySelectorAll('.pcMark'))n.classList.remove('pcMark')
  for(const n of document.querySelectorAll('[data-pc-inert]')){n.inert=false;n.removeAttribute('data-pc-inert')}
 }
 function restrict(root,allowed){
  for(const child of root.children){
   if(child.inert||allowed.includes(child)||child.tagName==='SCRIPT')continue
   if(allowed.some(n=>child.contains(n)))restrict(child,allowed)
   else{child.inert=true;child.dataset.pcInert=''}
  }
 }
 function place(){
  if(closed)return
  const h=coach.offsetHeight+4
  document.body.style.setProperty('--coachH',h+'px')
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(()=>{
   if(closed)return
   const bar=el('.tabbar')
   let node=focus[0]
   if(!node)return
   if(bar.contains(node)){
    const button=node.getBoundingClientRect()
    if(button.top>=h-6&&button.bottom<=window.innerHeight){
     const context={4:'#panel-day',8:'#rm-graph',11:'.daily-bar',13:'#tab-stats .dash-tiles'}
     node=context[index]?el(context[index]):null
    }else node=bar
   }
   if(!node)return
   const sheet=node.closest('#node-sheet')
   const rect=node.getBoundingClientRect()
   const mobile=getComputedStyle(bar).position==='fixed'
   const top=sheet?sheet.getBoundingClientRect().top+(sheet.querySelector('.dash-top')?.offsetHeight||0)+10:h+(mobile||node===bar?10:bar.offsetHeight+12)
   const low=sheet?sheet.getBoundingClientRect().bottom-12:window.innerHeight-(mobile?bar.offsetHeight+12:12)
   const gap=Math.max(0,low-top)
   const visible=rect.top>=top-2&&Math.min(rect.bottom,rect.top+gap)<=low+2
   if(!visible&&scrolledIndex!==index){
    scrolledIndex=index
    const diff=rect.top-top-Math.max(0,(gap-rect.height)/2)
    const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
    if(sheet)sheet.scrollBy({top:diff,behavior})
    else window.scrollBy({top:diff,behavior})
   }
  })
 }
 function close(next){
  if(closed)return
  closed=true;cancelAnimationFrame(raf);control.abort();observer.disconnect();clearMarks()
  coach.remove();document.body.classList.remove('practicing');document.body.style.removeProperty('--coachH')
  if(rmSheet)rmHide()
  ;({D,GSTATE,PSTATE,PTASK,HABITS,HAB_CHAIN,PENALTIES,RUT,collapsed,activePicker,rmArea,wkOff,calDay}=original)
  Object.assign(homePanels,original.panels)
  try{
   applyIds();showPlayer()
   for(const id of ['home','roadmap','stats','week'])el('#tab-'+id).replaceChildren()
   render();setTab(original.curTab,true)
   window.scrollTo(0,original.scroll)
  }finally{db=original.db;pendingIdentity=original.pendingIdentity}
  next()
 }
 function restore(snap){
  if(rmSheet)rmHide()
  ;({GSTATE,D,PSTATE,block}=JSON.parse(snap))
  reindex();setTab(index<=4?'home':index<=8?'roadmap':index<=11?'habits':index<=13?'stats':'week')
  if(index===3)planSlot()
  if(index===6)rmOpenSheet(GSTATE.goals[0].ms[0].id)
  if(index===10)logDay(HABITS[0].id)
  if(index===16){rmSheet={pl:true,b:block,mon:weekMonday(today())};rmRenderSheet();rmShow()}
 }
 function step(n,back=false){
  clearMarks();index=n;busy=false;scrolledIndex=-1
  if(back)restore(history[n])
  else history[n]=JSON.stringify({GSTATE,D,PSTATE,block})
  const [page,selector,copy,hint,interactive]=stages[n]
  if(n===3){
   el('#slotRef').value=String(agendaOptions(true).findIndex(o=>o.k==='h'))
   el('#slotAt').value='18:00'
   el('#slotDay').disabled=true;el('#slotRef').disabled=true
   el('#node-sheet .ns-note').textContent='Ensayo temporal · No se guardará en tu perfil.'
  }
  targets=[...document.querySelectorAll(selector)]
  focus=targets.slice()
  if(!targets.length)throw Error('Missing practice control '+selector)
  if(n===12)for(const node of targets){node.tabIndex=0;node.setAttribute('role','button')}
  if(n===3)focus.unshift(el('#slotAt'))
  if(n===10)focus.unshift(el('#qual'))
  focus.forEach(node=>node.classList.add('pcMark'))
  el('#pcStep').textContent='Ensayo sin guardar · '+(n+1)+'/'+stages.length+' · '+pages[page-1]
  coach.scrollTop=0
  el('#pcMeter i').style.width=((n+1)/stages.length*100)+'%'
  const message=el('#pcText')
  message.textContent=copy
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   message.animate?.([{transform:'translateY(-4px)',opacity:.75},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'})
   if(interactive)for(const target of targets)target.animate?.([{outlineOffset:'2px'},{outlineOffset:'6px'},{outlineOffset:'2px'}],{duration:620,easing:'ease-in-out'})
  }
  el('#pcHelp').textContent=hint;el('#pcHelp').hidden=true
  el('#pcHint').setAttribute('aria-expanded','false')
  el('#pcNext').hidden=!!interactive
  el('#pcNext').textContent=n===17?'Resumen →':'Seguir →'
  restrict(document.body,[coach,...focus])
  el('#pcText').focus({preventScroll:true})
  place()
 }
 function back(){
  if(index===0)return close(previous)
  try{step(index-1,true)}catch(err){recover(err)}
 }
 function onward(){
  if(index<17)return step(index+1)
  const day={hour:GSTATE.cfg.slots[0].time,block}
  close(()=>finish(day,()=>livePractice({values,end,tip,edit,exit,previous,finish},{history})))
 }
 function click(e){
  if(coach.contains(e.target))return
  if(!busy&&focus.some(n=>n.contains(e.target)&&!targets.includes(n)))return
  const node=targets.find(n=>n.contains(e.target))
  if(!node||busy||!stages[index][4]){e.preventDefault();e.stopImmediatePropagation();return}
  if(index===12&&node===targets[0]){
   el('#pcText').textContent='Progress XP mide resultados como el hito. Buscá la otra tarjeta.'
   return
  }
  if(index===15)block=Number(node.dataset.plAdd)
  busy=true
  const current=index
  setTimeout(()=>{
   if(closed||current!==index)return
   if(current===3&&!GSTATE.cfg.slots?.length){busy=false;return}
   if(current===6&&!rmIsDone(GSTATE.goals[0].ms[0])){busy=false;return}
   if(current===10&&!D[HABITS[0].id]?.hist.includes(today())){busy=false;return}
   if(current===16&&!plGet(weekMonday(today()))['b'+block].length){busy=false;return}
   if(current===16&&rmSheet)rmHide()
   try{onward()}catch(err){recover(err)}
  },0)
 }
 function recover(err){
  console.error(err)
  close(previous)
 }
 function key(e){
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();back();return}
  if(e.key==='Tab'||coach.contains(e.target))return
  if(e.target.closest('.tabbar')&&e.key.startsWith('Arrow')){e.preventDefault();e.stopImmediatePropagation()}
  if(index===12&&targets.includes(e.target)&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
 }
 const observer=new ResizeObserver(place)
 try{
  pendingIdentity=false;rmHide()
  db=rehearsalStore();HABITS=[];HAB_CHAIN={};PENALTIES={};RUT={wk:{},ml:{},notes:[]}
  D={_start:today()};PTASK={};PSTATE=loadPlan();GSTATE=loadGoals()
  collapsed={};activePicker=null;wkOff=0;calDay='hoy'
  Object.assign(homePanels,{daily:'day',season:'goals'})
  Object.assign(GSTATE.cfg,{ids:{c:values[0]},activeIds:['c'],home:homePrefs({hidden:['strategy','discipline','diagnosis','monday']})})
  applyIds();ensureSeason()
  const g=addPath('c',values[1],values[2],values[3],seasonNow(),end)
  reindex();rmPick(g.id)
  document.body.append(coach);document.body.classList.add('practicing')
  el('#profileBtn').textContent='Práctica'
  el('#pcExit').onclick=()=>close(exit)
  el('#pcBack').onclick=back
  el('#pcNext').onclick=()=>{try{onward()}catch(err){recover(err)}}
  el('#pcHint').onclick=()=>{
   const help=el('#pcHelp');help.hidden=!help.hidden
   el('#pcHint').setAttribute('aria-expanded',String(!help.hidden));place()
   coach.scrollTop=help.hidden?0:coach.scrollHeight
  }
  if(edit)el('#pcEdit').onclick=()=>close(edit)
  window.addEventListener('click',click,opts)
  window.addEventListener('keydown',key,opts)
  window.addEventListener('resize',place,opts)
  observer.observe(coach)
  if(resume)step(17,true)
  else{setTab('home');step(0)}
 }catch(err){recover(err)}
}

const starters=[
 ['Lector curioso','Terminar un libro','Leer el primer capítulo','Leer 10 minutos'],
 ['Estudiante','Aprobar el próximo parcial','Resolver un simulacro','Repasar 15 minutos'],
 ['Deportista','Correr 5 km','Completar el primer kilómetro','Caminar 10 minutos']
]
// Local, disposable practice. Only an explicitly accepted identity enters the draft.
const tourRoutes=[
 {problem:'Dejo lo importante para después',tool:'Concentración',title:'Empecemos por una acción pequeña',question:'¿Qué te frena al momento de empezar?',options:[
  ['No sé por dónde arrancar','En Concentración, elegí una acción de dos minutos. Si vas a estudiar, probá con leer la primera consigna.'],
  ['Siempre aparece algo más urgente','En Tu día, reservá diez minutos para tu prioridad antes de llenar el resto de la agenda.'],
 ],help:'En <b>Concentración</b> vas a elegir una primera acción y reservarle un rato. Por ejemplo, si venís postergando estudiar, podés empezar por leer la primera consigna.',result:'Cuando te cueste arrancar, abrí Concentración y dedicá dos minutos a la primera acción.'},
 {problem:'Tengo demasiados pendientes',tool:'Tu día',title:'Elijamos qué merece tu tiempo hoy',question:'¿Qué hace que se te acumulen los pendientes?',options:[
  ['Me cuesta decidir qué va primero','Elegí una tarea que acerque un objetivo y ponela primero en Tu día. Dejá el resto para revisarlo después.'],
  ['Armo un plan, pero el día cambia','Reservá un bloque corto en Tu día. Si aparece un imprevisto, mové el bloque a otro horario que sí puedas cumplir.'],
 ],help:'En <b>Tu día</b> vas a ver qué tenés previsto y elegir qué hacer primero. Podés reservarle un horario a esa acción y moverlo si cambia tu día.',result:'En Tu día podés mover una actividad de hora sin cambiar la fecha límite del objetivo.'},
 {problem:'Empiezo y después abandono',tool:'Hábitos',title:'Busquemos un ritmo que puedas sostener',question:'¿En qué momento solés perder el ritmo?',options:[
  ['El hábito me exige demasiado','Reducí el hábito a una versión fácil de repetir. Diez páginas pueden convertirse en una sola y podés registrar esa versión en Hábitos.'],
  ['Si paso un día sin hacerlo, me cuesta retomar','Elegí la próxima ocasión realista para repetir el hábito. Registrá ese día en Hábitos y retomá desde ahí.'],
 ],help:'En <b>Hábitos</b> vas a registrar una acción corta que puedas repetir. Si el ritmo te queda grande, podés ajustar la frecuencia y retomar con tu historial.',result:'Si perdés el ritmo, ajustá la frecuencia en Gestionar → Hábitos. Podés retomar sin empezar de cero.'},
 {problem:'Me esfuerzo y no veo avances',tool:'Road map',title:'Hagamos visible tu avance',question:'¿Qué te cuesta ver de tu progreso?',options:[
  ['Mi meta está demasiado lejos','En Road map, elegí un hito que puedas alcanzar pronto. Si querés correr 5 km, probá primero con completar 1 km.'],
  ['Hago cosas, pero no sé si me acercan a mi meta','Elegí una evidencia concreta para tu próximo hito. Si estudiás para un parcial, resolver un simulacro te da algo que podés revisar.'],
 ],help:'En <b>Road map</b> vas a definir un hito que te muestre cuánto avanzaste. Por ejemplo, si querés correr 5 km, completar el primer kilómetro ya te da una señal concreta.',result:'Si un hito te queda lejos, dividilo en misiones más pequeñas en el Road map.'}
]
// The short flow creates a real path; the existing long guide remains a sandbox.
const fastExamples=[
 ['Lectura','Lector','Leer 12 libros este año','Leer las primeras 10 páginas','Leer 10 páginas'],
 ['Estudio','Estudiante','Aprobar el próximo parcial','Repasar una consigna','Estudiar 15 minutos'],
 ['Deporte','Deportista constante','Completar una carrera de 5 km','Caminar cinco minutos','Caminar 10 minutos'],
 ['Carrera profesional','Profesional activo','Completar una certificación','Elegir el primer curso','Aprender 15 minutos'],
 ['Idiomas','Aprendiz de idiomas','Mantener una conversación en otro idioma','Elegir un tema de conversación','Practicar 10 minutos'],
 ['Emprendimiento','Emprendedor','Validar una idea de negocio','Escribir el problema que quiero resolver','Investigar 10 minutos'],
 ['Creatividad','Artista constante','Terminar una pieza creativa','Hacer un primer boceto','Crear 10 minutos'],
 ['Organización','Persona organizada','Organizar mi semana','Elegir tres prioridades','Planificar 5 minutos']
]
function identityIntroduction(){
 return `<p class="launchLead">Elegí quién querés ser. Identity te ayuda a convertir esa idea en una acción para hoy y a ver cómo avanzás semana a semana.</p>
 <section class="ascentDemo" aria-label="Ejemplo de lectura">
 <div class="ascentTitle"><img class="brandMark" src="${identityMark}" width="52" height="52" alt=""><div><small>IDENTIDAD · EJEMPLO</small><strong>Quiero ser lector</strong></div></div>
 <dl><dt>Objetivo</dt><dd>Leer 12 libros este año</dd><dt>Primer hito</dt><dd>Terminar el primer libro</dd><dt>Hábito</dt><dd>Leer 10 páginas al día</dd></dl>
 <details><summary>Probar la misión de hoy</summary><p>Imaginá que leíste tus primeras 10 páginas.</p>
 <label><input type="checkbox"> Leí mis 10 páginas</label>
 <p class="demoDone" role="status">¡Primer día registrado! Repetir el hábito suma XP de disciplina. Al terminar el libro, marcá el hito para ganar XP de progreso.</p>
 <small>Práctica sin cambios en tu perfil.</small></details></section>
 <details class="methodSources"><summary>¿Cómo sé si estoy avanzando?</summary><p>En Revisión, compará los días que practicaste con los hitos que alcanzaste. Si diez páginas te cuestan, probá con dos mañana. Si ya te resulta fácil, subí el desafío.</p>${document.getElementById('methodSources').innerHTML}</details>`
}
function chooseStart(draft=[]){
 pendingIdentity=true
 const q=betaPanel('Convertite en quien querés ser',`
  ${identityIntroduction()}
  <button type="button" id="startFast" class="ns-btn launchPrimary">Crear mi primera misión</button>
  <p class="ns-note launchNote">Inicio rápido · Elegí un ejemplo o creá tu plan. Después podés sumarte a Identity 30 desde Inicio.</p>
  <button type="button" id="startFull" class="ed-add">Prefiero el tutorial completo</button>
  <p class="ns-note">Podés practicar los 18 pasos cuando quieras. El ensayo no cambia tu perfil.</p>
  <button class="ed-add" id="startRestore">Abrir perfil o restaurar una copia</button>
  <button type="button" class="ed-add install-link" data-go="install" aria-haspopup="dialog">Cómo instalar la app</button>
  <small class="ns-note">Beta para adultos · Sin cuenta. Volvé con este mismo enlace y navegador para encontrar tu progreso.</small>`)
 startHeader(q,'BIENVENIDA','Saltar',startIdentities)
 q('#startFast').onclick=()=>{if(typeof measurement!=='undefined')measurement.once('quick');fastStart(draft)}
 q('#startFull').onclick=()=>{if(typeof measurement!=='undefined')measurement.once('guided');runTour(true,()=>chooseStart(draft))}
 q('#startRestore').onclick=profiles
}
function startHeader(q,label,action,handler){
 document.getElementById('node-sheet').classList.add('tour')
 q('.dash-kicker').textContent='IDENTITY · '+label
 const button=q('#ns-close')
 button.classList.add('tourExit')
 button.textContent=action
 button.setAttribute('aria-label',action)
 button.onclick=handler
 q('#ns-title').tabIndex=-1
 q('#ns-title').focus({preventScroll:true})
}
// A short rehearsal has no profile references after its labels are copied.
function tryMission(step,habit,goal,weight=1,auto=false){
 const title=step||'Tu primer hito'
 const routine=habit||'Tu hábito'
 const target=goal||'Tu objetivo'
 const p=xpAmt({t:'ms',w:weight}),d=dMult()
 function draw(i){
  const headings=['Tu próximo paso','Probá tu hábito','Probá tu hito','Así se ve tu avance']
  const action=['Probar sin guardar','Marcar hábito en práctica','Marcar hito en práctica',auto?'Conocer el reto de 30 días':'Volver a mi plan']
  const n=i>2&&step?p:0,disc=i>1&&habit?d:0
  const total=habit&&step?3:2
  const stage=i===3?total:i===2&&!habit?1:i
  const q=betaPanel(headings[i],`
   <div class="trialBox">
    <div class="trialLabel">${i?'PRÁCTICA · '+stage+' DE '+total:'PRÓXIMAS ACCIONES'}</div>
    <h2>${esc(i===3?'Tu recorrido':i===2?title:routine)}</h2>
    <p>${i===3?'Los hábitos suman Discipline XP. Los hitos suman Progress XP.':i===2?'Imaginá que alcanzaste este resultado para «'+esc(target)+'». Podés conectar varios hitos en el Road map.':'Imaginá que hiciste tu hábito. En Hábitos lo marcás con la casilla junto al nombre.'}</p>
    ${i?`<div class="trialXP" role="status"><div>Progreso<b>+${n} XP</b></div><div>Disciplina<b>+${disc} XP</b></div></div>`:''}
    ${i===3?'<p>Cuando tengas tiempo, hacé tu acción real y marcala en Hábitos.</p>':''}
   </div>
   <p class="ns-note">Simulación sin guardar. Tu misión, tus XP, tus rachas y tu reto quedan intactos.</p>
   <button class="ns-btn" id="trialNext">${action[i]}</button>
   <button class="ed-add" id="trialExit">${i===3?'Repetir práctica':i?'Salir de la práctica':'Ir a mi plan'}</button>`)
  q('.dash-kicker').textContent=i?'IDENTITY · SIMULACIÓN':'IDENTITY · PLAN LISTO'
  if(auto)rmSheet.trialOffer=i
  const leave=()=>{
   if(auto&&!GSTATE.cfg.challenge30?.from){
    milestone(i===3?'trial_done':'trial_left')
    challengeEnroll(true)
    return
   }
   rmHide();if(realGuide())thetaRead()
  }
  q('#ns-close').onclick=leave
  q('#trialNext').onclick=()=>i===3?leave():draw(i===1&&!step?3:i+1)
  q('#trialExit').onclick=()=>i===3?draw(habit?1:2):leave()
  q('#ns-title').tabIndex=-1
  q('#ns-title').focus({preventScroll:true})
 }
 draw(habit?1:2)
}
function fastStart(draft,back=null){
 const se=seasonNow()
 const q=betaPanel('Tu primer camino',`
 <p class="ns-desc">Elegí un ejemplo o escribí tu idea. Empezá con algo pequeño que puedas hacer hoy.</p>
 <div class="pathChips fastChips">${fastExamples.map(([name],i)=>`<button type="button" data-fast="${i}">${name}</button>`).join('')}</div>
 <form id="fastForm" autocomplete="off">
 <label class="ed-f"><span>Identidad · ¿Quién querés ser?</span><input id="fastId" required maxlength="22" placeholder="Ej. Estudiante"></label>
 <label class="ed-f"><span>Objetivo · ¿Qué querés lograr?</span><input id="fastGoal" required maxlength="60" placeholder="Ej. Aprobar el próximo parcial"></label>
 <label class="ed-f"><span>Primera acción · ¿Qué podés hacer hoy?</span><input id="fastStep" required maxlength="60" placeholder="Ej. Repasar una consigna"></label>
 <label class="ed-f"><span>Hábito · Opcional, para repetir cada día</span><input id="fastHabit" maxlength="36" placeholder="Ej. Estudiar 15 minutos"></label>
 <p class="ns-note">Tu acción será un hito real. Cuando la completes, ganás XP de progreso. No necesitás terminar todo tu objetivo hoy.</p>
 <p class="ed-msg" id="fastError" role="alert"></p>
 <button type="submit" class="ns-btn">Crear mi primera misión</button>
 </form>
 <p class="ns-note">Después podés sumar hábitos, identidades y fechas desde la vista completa.</p>`)
 const fields=['#fastId','#fastGoal','#fastStep','#fastHabit'].map(q)
 const fill=values=>{fields.forEach((el,i)=>el.value=values[i]||'');q('#fastError').textContent=''}
 fill(draft)
 if(back)document.getElementById('node-sheet').classList.add('surveyStep')
 startHeader(q,back?'REVISÁ TU PLAN':'INICIO RÁPIDO','Atrás',()=>(back||chooseStart)(fields.map(el=>el.value)))
 fastExamples.forEach((row,i)=>q('[data-fast="'+i+'"]').onclick=()=>fill(row.slice(1)))
 q('#fastForm').onsubmit=e=>{
  e.preventDefault()
  if(GSTATE.onboarded)return
  const values=fields.map(el=>el.value.trim())
  const missing=values.slice(0,3).indexOf('')
  if(missing!==-1){q('#fastError').textContent='Completá este campo para seguir.';fields[missing].focus();return}
  const [identity,name,step,habit]=values
  if(!GSTATE.cfg.home)GSTATE.cfg.home=homePrefs()
  GSTATE.cfg.homeMode='essential'
  GSTATE.cfg.ids={c:identity};GSTATE.cfg.activeIds=['c']
  applyIds()
  // A small action must not falsely complete the larger objective.
  const end=name.toLocaleLowerCase('es')===step.toLocaleLowerCase('es')?'':name
  const g=addPath('c',name,step,habit,se,end)
  GSTATE.cfg.dailyMission={day:today(),id:g.ms[0].id}
  GSTATE.onboarded=true
  pendingIdentity=false;identityDraft=null;pendingPath=null
  reindex();saveData(D);saveGoals();rmPick(g.id);rmHide();afterBulk();setTab('home')
  if(back)milestone('plan_saved')
  tryMission(step,habit,name,1,!!back)
 }
}
function runTour(first=false,backToStart=null,gradual=false){
 if(first)pendingIdentity=true
 let route=0,topic=0,answerIndex=null
 const exit=()=>first?startIdentities():rmHide()
 function screen(n,title,content,back,step=n,total=2){
  const q=betaPanel(title,`${step<=total?`<div class="tourTrack" aria-hidden="true"><i style="width:${100*step/total}%"></i></div>`:''}${content}
  <div class="tourNav">${back?'<button id="tourBack">‹ Atrás</button>':''}</div>`)
  const sheet=document.getElementById('node-sheet')
  sheet.classList.add('tour')
  q('.dash-kicker').textContent='IDENTITY · '+(n===8?'FIN DE LA PRÁCTICA':'PREGUNTA '+n+' DE 2')
  const close=q('#ns-close')
  close.classList.add('tourExit');close.textContent=n===8?'Cerrar':'Saltar'
  close.setAttribute('aria-label',n===8?'Cerrar guía':'Saltar tutorial')
  close.onclick=exit
  if(gradual){close.style.display='none';sheet.classList.add('surveyStep')}
  if(back)q('#tourBack').onclick=back
  q('#ns-title').tabIndex=-1;q('#ns-title').focus({preventScroll:true})
  return q
 }
 function problem(){
  const ask=gradual&&typeof measurement!=='undefined'&&measurement.pending()
  const q=screen(1,'¿Qué te está costando últimamente?',`
   <div class="firstWelcome"><img class="brandMark" src="${identityMark}" width="48" height="48" alt="">
    <div><strong>Identity <small>by nidea</small></strong><p>${gradual?'New Year Edition · Identity 30':'Convertite en quien querés ser, un paso a la vez.'}</p></div></div>
   ${gradual?`<div class="nyIntro"><b>${today()<='2027-01-01'?'Del 1 al 30 de enero':'Tu reto de 30 días'}</b><span>Una acción por día para convertirte en quien querés ser. Al terminar el ensayo, decidís si te sumás.</span></div>`:''}
   <div class="tourOptions">${tourRoutes.map((r,i)=>`<button data-problem="${i}">${r.problem}</button>`).join('')}</div>
   <p class="ns-note">${gradual?'Dos preguntas para elegir por dónde empezar. Después vas a practicar sin afectar tus puntos.':'Tu respuesta orienta la práctica. Si tocás Saltar, '+(first?'pasás a elegir tu identidad':'volvés a tu perfil')+'.'}</p>
   <button type="button" class="ed-add" id="focusShortcut" ${gradual?'hidden style="display:none"':''}>Solo quiero concentrarme</button>
   ${ask?`<div id="surveyChoice" class="usageAsk"><b>¿Compartís estadísticas opcionales?</b><p>Enviamos a Identity en ChatGPT Sites solo el día, cargas, aperturas visibles y etapas de uso, tiempo por tramos, regreso, guía y reto. Sin respuestas, nombres, metas ni identificadores personales. Podés cambiarlo en Tus datos.</p><div><button id="surveyNo">No, gracias</button><button id="surveyYes">Aceptar</button></div></div>`:''}
   <details class="methodSources"><summary>¿Cómo funciona Identity?</summary>${document.querySelector('#rules-panel .gamePromise').outerHTML}</details>
   ${first?'<button type="button" class="ed-add install-link" data-go="install" aria-haspopup="dialog">Cómo instalar la app</button><button class="ed-add" id="tourRecover">Abrir perfil o restaurar una copia</button><small class="ns-note">Beta para adultos · Tu plan queda en este navegador.</small>':''}`,backToStart)
  if(ask){
   const decide=allow=>{
    measurement.choose(allow,true)
    if(allow)measurement.stage('survey')
    q('#surveyChoice').hidden=false
    q('#surveyChoice').textContent=measurement.enabled()?'Gracias. Podés desactivarlas en Tus datos.':'Estadísticas desactivadas.'
   }
   q('#surveyYes').onclick=()=>decide(true)
   q('#surveyNo').onclick=()=>decide(false)
  }
  if(gradual&&typeof measurement!=='undefined')measurement.stage('survey')
  if(first)q('#tourRecover').onclick=profiles
  q('#focusShortcut').onclick=()=>focusLesson(problem)
  tourRoutes.forEach((_,i)=>q('[data-problem="'+i+'"]').onclick=()=>{route=i;answerIndex=null;followup()})
 }
 function focusLesson(back){
  const q=screen(8,'Empezá con Concentración',`
   <p class="ns-desc">Si hoy querés hacer una sola cosa, empezá por acá. Concentración reúne tus próximos pasos y hábitos en una sola vista.</p>
   <ol class="focusLesson">
    <li>En <b>Próximas acciones</b>, abrí un hito y elegí una misión concreta.</li>
    <li>Si preferís trabajar en tu rutina, tocá <b>Hábitos</b> y marcá lo que hagas hoy.</li>
    <li>Tocá <b>Salir</b> cuando quieras volver a la vista completa.</li>
   </ol>
   ${first?'<p class="ns-note">Elegí una identidad para abrir tu vista de Concentración.</p>':''}
   <button type="button" id="tourTryFocus" class="ns-btn">${first?'Elegir identidad y abrir Concentración':'Abrir Concentración'}</button>`,back)
  q('.dash-kicker').textContent='IDENTITY · CONCENTRACIÓN'
  q('#tourTryFocus').onclick=()=>{
   if(first)focusHelpAfterSetup=true
   exit()
   if(!first)openFocus(true)
  }
 }
 function followup(){
  if(gradual&&typeof measurement!=='undefined')measurement.stage('question_two')
  const {title,help,question,options}=tourRoutes[route]
  const q=screen(2,question,`
   <div class="tourAdvice"><h3>${title}</h3><p>${help}</p></div>
   <div class="tourOptions">${options.map(([label],i)=>`<button type="button" data-answer="${i}">${label}</button>`).join('')}</div>
   <button type="button" class="ed-add" id="skipFollowup">${gradual?'Otra situación':'Prefiero ir a la práctica'}</button>`,problem)
  options.forEach((_,i)=>q('[data-answer="'+i+'"]').onclick=()=>{answerIndex=i;subject()})
  q('#skipFollowup').onclick=()=>{answerIndex=null;subject()}
 }
 const draft=['','','','']
 let position=0
 const helpNotes=[
  'Completá «Quiero ser una persona…». Elegí una cualidad o un rol que te gustaría sostener incluso cuando cambie tu temporada.',
  'Buscá un resultado que puedas reconocer. Si querés emprender, podrías elegir conseguir tu primer cliente.',
  'Pensá en algo que puedas terminar antes de alcanzar el objetivo. Por ejemplo, tener una propuesta lista para enviar.',
  'Elegí una acción tan pequeña que puedas repetirla en un día complicado. La frecuencia se puede ajustar después en Gestionar.'
 ]
 const prompts=[
  ['¿En quién querés convertirte?','Identidad','Emprendedor',22],
  ['¿Qué querés lograr?','Objetivo','Conseguir mi primer cliente',60],
  ['¿Qué mostraría tu primer avance?','Primer hito','Preparar una propuesta',60],
  ['¿Qué podés repetir cada día?','Hábito diario','Contactar a una persona',36]
 ]
 function hint(note){
  return `<details class="walkHelp personalHint"><summary>¿Necesitás una pista?</summary><div>${note}</div></details>`
 }
 function personal(i){
  position=i
  const [title,label,example,limit]=prompts[i]
  const q=screen(2,title,`
   ${i?`<p class="personalContext">${prompts[i-1][1]} · ${esc(draft[i-1])}</p>`:''}
   <form id="personalForm">
   <label class="ed-f"><span>${label}</span><input id="personalValue" value="${esc(draft[i])}" placeholder="Ej. ${example}" maxlength="${limit}" autocomplete="off" required></label>
   ${hint(helpNotes[i])}
   <div class="ed-msg" role="alert" id="personalError"></div>
   <button class="ns-btn" type="submit">${i===3?(gradual?'Revisar mi plan':'Practicar con mi camino'):'Continuar →'}</button>
   </form>
   ${i===1?`<div class="personalSamples"><p class="ns-note">¿Preferís un plan listo con tu identidad?</p><div class="pathChips">${['Lectura','Estudio','Deporte'].map((s,j)=>`<button data-plan="${j}">${s}</button>`).join('')}</div></div>`:''}
   <button id="showExamples" class="ed-add">Ver ejemplos completos</button>
   ${i===0?'<p class="ns-note">Tu borrador se conserva mientras sigas en este tutorial.</p>':''}`,()=>i?personal(i-1):subject(),i+1,prompts.length)
  q('.dash-kicker').textContent='MI CAMINO · '+(i+1)+' DE 4'
  const field=q('#personalValue')
  field.oninput=()=>{draft[i]=field.value;q('#personalError').textContent=''}
  q('#showExamples').onclick=subject
  if(i===1)starters.forEach((a,j)=>q('[data-plan="'+j+'"]').onclick=()=>{topic=j;if(gradual)review([draft[0],...a.slice(1)]);else practice([draft[0],...a.slice(1)],true)})
  q('#personalForm').onsubmit=e=>{
   e.preventDefault()
   const v=field.value.trim().replace(/\s+/g,' ')
   if(!v||v.length>limit||i===2&&v.toLowerCase()===draft[1].toLowerCase()){
    q('#personalError').textContent=!v?'Escribí una idea o elegí un ejemplo.':v.length>limit?'Usá hasta '+limit+' caracteres.':'Elegí un paso previo a tu meta.'
    field.focus();return
   }
   draft[i]=v
   if(i<3)personal(i+1)
   else if(gradual)review(draft.slice());else practice(draft.slice())
  }
 }
 function review(values){
  if(typeof measurement!=='undefined')measurement.stage('plan_review')
  fastStart(values,fields=>{draft.splice(0,4,...fields);position=0;subject()})
 }
 function subject(){
  if(gradual){
   if(typeof measurement!=='undefined')measurement.stage('answers')
   const r=tourRoutes[route],tip=r.options[answerIndex]?.[1]||r.help
   const q=screen(2,'¿Qué querés empezar hoy?',`
    <div class="tourAdvice"><h3>${r.title}</h3><p>${tip}</p></div>
    <p class="ns-desc">Elegí quién querés ser. Vamos a convertir esa idea en una acción y un hábito, paso a paso.</p>
    <button id="ownPath" class="ns-btn">${draft.some(Boolean)?'Retomar mi plan':'Crear mi plan paso a paso'}</button>
    <div class="sampleDivider">O elegí un ejemplo que puedas adaptar</div>
    <div class="tourOptions">${fastExamples.map(([label,id,goal,step],i)=>`<button data-path="${i}">${label}<small>${step}</small></button>`).join('')}</div>`,followup)
   q('.dash-kicker').textContent='IDENTITY · TU PRIMER PLAN'
   q('#ownPath').onclick=()=>personal(position)
   fastExamples.forEach((a,i)=>q('[data-path="'+i+'"]').onclick=()=>review(a.slice(1)))
   return
  }
  const {title,help,options}=tourRoutes[route]
  const answer=options[answerIndex]
  const q=screen(2,'¿Qué camino querés probar?',`
  <div class="tourAdvice">
    ${answer?`<p class="tourAnswer">Elegiste «${answer[0]}»</p>`:''}
    <h3>${answer?'Probá este primer paso':title}</h3>
    <p>${answer?answer[1]:help}</p>
  </div>
  <p class="ns-desc">Tu identidad es quién querés ser. Probá con un ejemplo o armá tu camino. El ensayo no cambia tu perfil ni suma XP.</p>
  <button id="ownPath" class="ns-btn">${draft.some(v=>v.trim())?'Retomar mi borrador':'Crear mi propio camino'}</button>
  <div class="sampleDivider">Tocá un ejemplo para practicar</div>
  <div class="tourOptions">${starters.map((a,i)=>`<button data-topic="${i}">${a[0]}<small>${a[1]}</small></button>`).join('')}</div>`,followup)
  q('.dash-kicker').textContent='IDENTITY · TU PRÁCTICA'
  q('#ownPath').onclick=()=>personal(position)
  starters.forEach((_,i)=>q('[data-topic="'+i+'"]').onclick=()=>{topic=i;practice()})
 }
 function practice(custom=null,template=false){
  const values=custom||starters[topic]
  const [identity,goal,step,habit]=values.map(esc)
  const end=custom&&!template?values[1]:['Llegar a la última página','Obtener una nota aprobatoria','Completar los 5 km'][topic]
  const last=esc(end)
  const tiny=custom&&!template?'hacer la parte más fácil de tu hábito':['Abrir el libro y leer un párrafo','Leer la primera consigna','Preparar las zapatillas'][topic]
  let day,review
  const tip=tourRoutes[route].options[answerIndex]?.[1]||[
   'Empezá por algo de dos minutos. Por ejemplo, '+tiny.toLowerCase()+'.',
   'De todos tus pendientes, elegí uno para hoy.',
   'Buscá un horario que también te sirva mañana.',
   'Reservá tiempo para una acción que te acerque a tu meta.'
  ][route]
  function guideTopics(q){
   // Keep the existing reference guide available without its live profile actions.
   const help=q('#tourHelp')
   document.querySelectorAll('#rules-panel details.gd-sec').forEach(section=>{
    const heading=section.querySelector('summary').textContent.trim()
    const item=document.createElement('details'),label=document.createElement('summary'),text=document.createElement('div')
    label.textContent=heading
    const copy=section.querySelector('.gd-body')?.cloneNode(true)
    if(!copy)return
    copy.querySelectorAll('br').forEach(br=>br.replaceWith('\n'))
    copy.querySelectorAll('p,li').forEach(p=>p.append('\n'))
    text.textContent=copy.textContent.trim()
    item.append(label,text);help.append(item)
   })
  }
  function summary(){
   if(typeof measurement!=='undefined')measurement.once('finished')
   const q=screen(8,'Así fue tu práctica',`<div class="tourDemo"><small>${identity} · ${goal}</small>
    <b>1 práctica a las ${day.hour} · 1 de 2 hitos</b>
    ${custom?`<p>${habit} ✓<br>${step} ✓</p>`:''}
    <p>Bloque ${day.block} · ${last}</p></div>
    <p class="ns-note">El horario, los registros y la XP del ensayo se descartan.</p>
    <p class="ns-desc"><b>${tourRoutes[route].problem}</b><br>${tourRoutes[route].result}</p>
    ${first?'<p class="ns-note">Ahora confirmá tu identidad. Después podés editar el plan antes de crearlo.</p>':''}
    <button class="ns-btn" id="tourFinish">${custom?'Revisar mi camino':first?'Usar esta identidad':'Abrir '+tourRoutes[route].tool}</button>
    <button class="ed-add" id="tourFree">${first?'Elegir otra identidad':'Volver a la app'}</button>
    ${!custom&&draft.some(v=>v.trim())?'<button class="ed-add" id="resumePath">Retomar mi borrador</button>':''}
    <div class="tourReview"><p><b>⚙ Gestionar</b> reúne tus identidades, hábitos, hitos, objetivos y ajustes. Para ocuparte de una sola acción, abrí <b>Concentración</b> desde Inicio.</p><b>¿Te quedó alguna duda?</b>
    <p>En <b>Guía y reglas</b> podés profundizar y ver cómo se arma un proyecto por etapas. Si preferís ver solo qué hacer hoy, probá <b>Concentración</b>.</p>
    <div class="pathChips"><button id="tourRead">Consultar guía</button><button id="tourFocus">Aprender Concentración</button><button id="tourMapExample">Ver un Road map completo</button><button id="tourRestart">Repetir tutorial</button></div>
    <p>Toda crítica es bienvenida. Encontrás <b>Opinar sobre la beta</b> al pie de la app.</p>
    <button class="ed-add" id="tourFeedback">Opinar sobre la beta</button></div>`,()=>review())
   if(!custom&&draft.some(v=>v.trim()))q('#resumePath').onclick=()=>personal(position)
   q('#tourRestart').onclick=problem
   q('#tourFeedback').onclick=feedbackPanel
   q('#tourFocus').onclick=()=>focusLesson(summary)
   q('#tourMapExample').onclick=()=>{
    screen(8,'Un proyecto por etapas',document.getElementById('roadmap-example').innerHTML,summary)
   }
   q('#tourRead').onclick=()=>{
    const read=screen(8,'Guía y reglas',`<div class="walkHelp" id="tourHelp"></div>`)
    guideTopics(read)
    read('.dash-kicker').textContent='IDENTITY · CONSULTA'
    const back=read('#ns-close')
    back.textContent='Volver';back.setAttribute('aria-label','Volver al resumen');back.onclick=summary
   }
   q('#tourFree').onclick=exit
   q('#tourFinish').onclick=()=>{
    const plan=custom?{identity:values[0],goal:values[1],step:values[2],habit:values[3],end}:null
    if(first){pendingPath=plan;identityDraft={c:values[0]};startIdentities();return}
    if(plan){quickPath(plan);return}
    rmHide()
    if(route===0){openFocus();return}
    if(route===1)homePanels.daily='day'
    setTab(['home','home','habits','roadmap'][route])
   }
  }
  livePractice({values,end,tip,exit,
   previous:custom?()=>personal(position):subject,
   edit:custom||draft.some(v=>v.trim())?()=>personal(custom&&!template?0:position):null,
   finish:(result,back)=>{day=result;review=back;summary()}
  })
 }
 problem()
}
function quickPath(input){
 const plan=input?.identity&&typeof input.goal==='string'?input:null
 const keys=activeKeys(),se=seasonNow()
 const samples=[...starters,
 ['Profesional activo','Completar una certificación','Elegir el primer curso','Aprender 15 minutos'],
 ['Aprendiz de idiomas','Conversar en otro idioma','Elegir un tema','Practicar 10 minutos'],
 ['Emprendedor','Validar una idea de negocio','Definir el problema','Investigar 10 minutos'],
 ['Artista constante','Terminar una pieza creativa','Hacer un boceto','Crear 10 minutos'],
 ['Persona organizada','Organizar mi semana','Elegir tres prioridades','Planificar 5 minutos']]
 const sampleNames=['Lectura','Estudio','Deporte','Carrera profesional','Idiomas','Emprendimiento','Creatividad','Organización']
 const match=plan&&keys.find(k=>ID_CFG[k].label.normalize().toLowerCase()===plan.identity.normalize().toLowerCase())
 const extra=plan&&!match&&keys.length<3?xpKeys.find(k=>!keys.includes(k)):null
 const q=betaPanel(GSTATE.goals.length?'Crear un camino':'Tu primer camino',`
 <label class="ed-f"><span>Identidad</span><select id="pathId">${extra?`<option value="${extra}">＋ Crear identidad · ${esc(plan.identity)}</option>`:plan&&!match?'<option value="">Elegí una de tus tres identidades</option>':''}${keys.map(k=>`<option value="${k}" ${match===k?'selected':''}>${esc(ID_CFG[k].label)}</option>`).join('')}</select></label>
 <div class="ns-note">${plan?(match||extra?'Revisá el borrador antes de crear el camino. Tus ensayos no se registran.':'Ya usás tres identidades. Elegí una para vincular el plan sin cambiar su nombre.'):'Escribí tu plan o elegí un ejemplo editable.'}</div>
 ${plan?'<button class="ed-add" id="restorePlan">Restaurar mi borrador</button>':''}
 <div class="pathChips">${sampleNames.map((s,i)=>`<button type="button" data-sample="${i}">${s}</button>`).join('')}</div>
 <form id="pathForm">
 <label class="ed-f"><span>Objetivo · ¿Qué querés lograr?</span><input id="pathGoal" maxlength="60" required placeholder="Ej. Terminar un libro"></label>
 <label class="ed-f"><span>Primer hito · ¿Cómo vas a ver el avance?</span><input id="pathStep" maxlength="60" placeholder="Ej. Leer el primer capítulo"></label>
 <label class="ed-f"><span>Hito final · Opcional</span><input id="pathEnd" maxlength="60" placeholder="Ej. Llegar a la última página"></label>
 <label class="ed-f"><span>Hábito diario · Opcional</span><input id="pathHabit" maxlength="36" placeholder="Ej. Leer 10 minutos"></label>
 <p class="ns-note">Solo necesitás el objetivo. ${se?'Si lo sumás a la temporada, también aparece en Inicio. ':''}Podés editarlo después en Gestionar.</p>
 <div class="ed-msg" id="pathError" role="alert"></div>
 ${se?`<button type="submit" class="ns-btn" id="withSeason">Crear en «${esc(se.name)}»</button>`:''}
 <button type="submit" class="${se?'ed-add':'ns-btn'}">Crear solo en Road map</button>
 </form>`)
 const fields=['#pathGoal','#pathStep','#pathHabit'].map(q)
 function fill(i){
  fields.forEach((f,j)=>f.value=samples[i][j+1])
  q('#pathEnd').value=['Llegar a la última página','Obtener una nota aprobatoria','Completar los 5 km','Obtener el certificado','Mantener una conversación','Revisar la validación','Publicar o mostrar la pieza','Revisar mi semana'][i]
 }
 samples.forEach((a,i)=>{
  q('[data-sample="'+i+'"]').onclick=()=>fill(i)
  if(a[0]===ID_CFG[keys[0]].label&&!GSTATE.goals.length)fill(i)
 })
 if(plan){
  const restore=()=>{
   fields[0].value=plan.goal;fields[1].value=plan.step;fields[2].value=plan.habit;q('#pathEnd').value=plan.end
  }
  restore();q('#restorePlan').onclick=restore
 }
 q('#pathForm').onsubmit=e=>{
  e.preventDefault()
  const [name,step,habit]=fields.map(f=>f.value.trim()),k=q('#pathId').value
  if(!k){q('#pathError').textContent='Elegí una identidad para guardar el camino.';return}
  if(!name||activeGoals().some(g=>g.k===k&&g.name.toLowerCase()===name.toLowerCase())){
   q('#pathError').textContent=name?'Ya tenés ese objetivo. Cambiá el nombre o abrilo en Road map.':'Escribí tu objetivo.'
   fields[0].focus();return
  }
  if(habit&&activeHabits().some(h=>h.name.toLowerCase()===habit.toLowerCase())){
   q('#pathError').textContent='Ese hábito ya existe. Dejá el campo vacío y vinculalo en Gestionar.'
   fields[2].focus();return
  }
  const end=q('#pathEnd').value.trim()
  if(end&&end.toLowerCase()===step.toLowerCase()){
   q('#pathError').textContent='El hito final se repite. Cambialo o dejalo vacío.'
   q('#pathEnd').focus();return
  }
  if(extra&&k===extra){
   GSTATE.cfg.ids[k]=plan.identity;GSTATE.cfg.activeIds=[...keys,k];applyIds()
  }
  const g=addPath(k,name,step,habit,e.submitter?.id==='withSeason'?se:null,end)
  reindex();saveData(D);saveGoals();rmPick(g.id);rmHide();afterBulk()
  if(se?.pri.includes(g.id)){homePanels.season='goals';setTab('home');renderHome()}
  else goRoadmap(g.id)
  showToast(name,0,'Camino creado')
 }
}
function addPath(k,name,step,habit,se,end){
 const g={id:uid('g'),name,k,goal:'',ctx:'',prio:2,due:'',archived:false,cat:'pers',ms:[]}
 for(const title of [step,end].filter(Boolean)){
  const milestone={id:uid('m'),label:title.slice(0,22),title,desc:'',min:0,pri:2,w:1,due:'',req:g.ms.map(m=>m.id),count:0,unit:null,locked:false,linked:'',missions:[]}
  g.ms.push(milestone)
 }
 GSTATE.goals.push(g)
 if(habit){
  const c={id:uid('h_'),k,name:habit,f:'Diario',pen:'',roots:[]}
  GSTATE.cust.push(c);regHabit(c);habMeta(c.id).goal=g.id
 }
 if(se)se.pri.push(g.id)
 return g
}
function pickSeason(se){
 const goals=activeGoals()
 const q=betaPanel('Objetivos de temporada',`<p class="ns-desc">Elegí qué aparece en <b>${esc(se.name)}</b>. Si desmarcás un objetivo, queda en Road map con su progreso y XP.</p>
 ${goals.length?`<div id="seasonChoices">${goals.map(g=>`<label class="ed-chk pickRow"><input type="checkbox" value="${esc(g.id)}" ${se.pri.includes(g.id)?'checked':''}><span>${esc(g.name)}<small>${esc(ID_CFG[g.k].label)}${g.id.startsWith('ex_')?' · Ejemplo original':''}</small></span></label>`).join('')}</div>
 <button class="ed-add" id="clearPicks">Desmarcar todos</button>
 <div class="lookFoot"><button class="ns-btn" id="savePicks">Guardar selección</button></div>`:'<p class="ns-note">Todavía no tenés objetivos activos.</p>'}`)
 if(!goals.length)return
 const rows=[...q('#seasonChoices').querySelectorAll('input')]
 q('#clearPicks').onclick=()=>rows.forEach(i=>i.checked=false)
 q('#savePicks').onclick=()=>{
  se.pri=rows.filter(i=>i.checked).map(i=>i.value)
  homePanels.season='goals';saveGoals();rmHide();rmRefresh()
 }
}
function afterBulk(){render();rmRefresh();}

// ── Rutina del día · Cuerpo y alma (v41) ─────────────────
let RUT={wk:{},ml:{},notes:[]};
const RUT_NAME={};
function rutNorm(){
  Object.keys(RUT_NAME).forEach(k=>delete RUT_NAME[k]);
  for(let d=0;d<7;d++){
    const w=RUT.wk[d];
    if(w)w.blocks.forEach((b,bi)=>b.ex.forEach((e,ei)=>{if(!e[2])e[2]='w'+d+'_'+bi+'_'+ei;RUT_NAME[e[2]]=e[0];}));
    const m=RUT.ml[d]||(RUT.ml[d]={name:'',it:[]});
    m.it.forEach((x,i)=>{if(!x[2])x[2]='m'+d+'_'+i;});
  }
}
function rutSnapshot(){return {wk:RUT.wk,ml:RUT.ml,notes:RUT.notes,post:(typeof POST!=='undefined')?{warm:POST.warm,R:POST.R,reset:POST.reset}:null};}
let RUT_DEF='';
function rutLoad(){
  rutNorm();
  RUT_DEF=JSON.stringify(rutSnapshot());
  const g=GSTATE.rut;if(!g)return;
  RUT.wk=g.wk;RUT.ml=g.ml;if(Array.isArray(g.notes))RUT.notes=g.notes;
  if(g.post&&typeof POST!=='undefined'){POST.warm=g.post.warm;POST.R=g.post.R;POST.reset=g.post.reset;}
  rutNorm();
}
const rutNeed=n=>Math.ceil(n*2/3);
const rutDow=ds=>new Date(ds+'T12:00:00').getDay();
function rutRL(ds){const r=GSTATE.rlog;const o=r[ds]||(r[ds]={});o.ex=o.ex||{};o.kg=o.kg||{};o.ml=o.ml||{};o.po=o.po||{};o.sp=o.sp||{};return o;}
function rutIds(d){const w=RUT.wk[d],o=[];if(w)w.blocks.forEach(b=>b.ex.forEach(e=>o.push(e[2])));return o;}
function rutMealIds(d){return RUT.ml[d]?RUT.ml[d].it.map(x=>x[2]):[];}
rutLoad();

function rutStat(ds){
  const d=rutDow(ds),ex=rutIds(d),ml=rutMealIds(d),r=GSTATE.rlog[ds]||{};
  return{d,name:RUT.wk[d]?RUT.wk[d].name:null,exN:ex.length,exD:ex.filter(i=>r.ex&&r.ex[i]).length,mlN:ml.length,mlD:ml.filter(i=>r.ml&&r.ml[i]).length};
}
function rutLastKg(id,before){
  const ds=Object.keys(GSTATE.rlog).filter(x=>x<before&&GSTATE.rlog[x].kg&&GSTATE.rlog[x].kg[id]>0).sort();
  return ds.length?GSTATE.rlog[ds[ds.length-1]].kg[id]:null;
}
// ── Tu deporte: rutinas editables (v55) ──────────────────
const SPORT_HAB='rut_sport';

let spOpen=null,spEdI=0,spDraft=null;
const lc1=t=>t.charAt(0).toLowerCase()+t.slice(1);
function sports(){return Array.isArray(GSTATE.sports)?GSTATE.sports:[];}
function spMin(S){return S.blocks.reduce((a,b)=>a+(+b.min||0),0);}
function depStart(){return (GSTATE.dep&&GSTATE.dep.start)||weekMonday(today());}
function depWeek(S,ds){const N=(S.foc||[]).length;if(!N)return 0;const n=Math.floor(daysBetween(depStart(),weekMonday(ds))/7);return n<0?1:(n%N)+1;}
function depEnsure(){if(!GSTATE.dep)GSTATE.dep={start:weekMonday(today()),log:{}};if(!GSTATE.dep.log)GSTATE.dep.log={};return GSTATE.dep;}
function depLogW(mon){const d=depEnsure();return d.log[mon]||(d.log[mon]={});}
function depSL(ds,id){const r=GSTATE.rlog[ds];return (r&&r.sp&&r.sp[id])||{};}
function depDone(ds,id){const S=sports().find(x=>x.id===id);if(!S||!S.blocks.length)return false;const l=depSL(ds,id);return S.blocks.every(b=>l[b.id]);}
function depDoneN(ds,id){const S=sports().find(x=>x.id===id);if(!S)return 0;const l=depSL(ds,id);return S.blocks.filter(b=>l[b.id]).length;}
function spFields(S){return S.fields&&S.fields.length?S.fields:[{k:'n_'+S.id,l:'¿Cómo te fue esta semana?',t:'s'}];}
function spHabName(){const h=HABITS.find(x=>x.id===SPORT_HAB);return h?h.name:'Deporte';}
function depHTML(ds,r,isTd,dis,mon){
  const L=sports(),lg=((GSTATE.dep&&GSTATE.dep.log)||{})[mon]||{};
  const head=`<div class="dash-h" style="margin-top:16px"><span>Tu deporte</span><button type="button" class="hm-link" id="sp-edit">✎ ${L.length?'Editar':'Armar'}</button></div>`;
  if(!L.length)return head+`<p class="ns-note">Armá la rutina de tu deporte: sesiones con bloques (calentamiento, técnica, juego…), tiempos y un foco por semana. Una sesión completa cuenta para el hábito ${esc(spHabName())}.</p>`;
  const seg=`<div class="ed-seg" style="margin:8px 0 4px;flex-wrap:wrap">`+L.map(S=>{
    const dn=depDoneN(ds,S.id);
    return `<button type="button" data-spk="${esc(S.id)}" style="min-width:30%" aria-pressed="${spOpen===S.id}">${esc(S.name)}<br><small>${spMin(S)} min · ${dn}/${S.blocks.length}${S.blocks.length&&dn===S.blocks.length?' ✓':''}</small></button>`;
  }).join('')+`</div>`;
  const S=L.find(x=>x.id===spOpen);let body='';
  if(S){
    const l=depSL(ds,S.id),n=depWeek(S,ds),dn=depDoneN(ds,S.id);
    if(n&&S.foc[n-1])body+=`<p class="ns-note" style="margin:8px 0 4px"><b>Foco · semana ${n} de ${S.foc.length}:</b> ${esc(S.foc[n-1])}</p>`;
    body+=S.blocks.map(b=>`<div class="rut-row"><button type="button" class="rut-ck" data-spb="${esc(S.id)}:${esc(b.id)}" aria-pressed="${!!l[b.id]}" aria-label="Marcar ${esc(b.t)}"${dis}>✓</button><div class="rut-tx"><b>${esc(b.t)}${b.min?' · '+(+b.min)+' min':''}</b>${(b.d||b.ok||b.es)?`<small>${esc(b.d||'')}${b.ok?'<br>Va bien si '+esc(lc1(b.ok)):''}${b.es?(b.ok?' ':'<br>')+'Si cuesta: '+esc(lc1(b.es)):''}</small>`:''}</div></div>`).join('');
    if(isTd&&S.blocks.length)body+=`<button type="button" class="ed-add" data-spall="${esc(S.id)}">${dn===S.blocks.length?'Desmarcar sesión':'Marcar sesión completa'}</button>`;
    if(S.note)body+=`<p class="ns-note">${esc(S.note)}</p>`;
    body+=`<div class="dash-h" style="margin-top:10px"><span>Cierre de la semana · ${esc(S.name)}</span></div>`+spFields(S).map(f=>`<label class="ed-f"><span>${esc(f.l)}</span><input ${f.t==='n'?'type="number" inputmode="numeric" min="0"':'type="text" maxlength="160"'} data-dl="${esc(f.k)}" value="${lg[f.k]==null?'':esc(String(lg[f.k]))}"></label>`).join('');
  }else body=`<p class="ns-note">Elegí un deporte para ver su sesión. Completar una sesión cuenta como ${esc(spHabName())}.</p>`;
  return head+seg+body;
}
function ensureSportHab(){
  if(suppressed(SPORT_HAB)||SPORT_HAB==='train'||!sports().length)return;
  const n=Math.max(1,Math.min(7,sports().length)),f=n===1?'Semanal':n+'x/sem';
  let c=GSTATE.cust.find(x=>x.id===SPORT_HAB);
  if(!c){c={id:SPORT_HAB,name:'Deporte',k:identityFor('t'),f,pen:'',roots:[]};GSTATE.cust.push(c);regHabit(c);}
  else{if(!c.manual&&c.f!==f)changeRule(c,f,rulesAt(c.id,today())?.days||null,today());regHabit(c);}
  saveGoals();
}
function spSanitize(list){
  const cl=(t,n)=>String(t==null?'':t).trim().slice(0,n);
  return list.slice(0,8).map(S=>({
    id:S.id||uid('sp'),name:cl(S.name,40)||'Mi deporte',
    foc:(Array.isArray(S.foc)?S.foc:[]).map(x=>cl(x,300)).filter(Boolean).slice(0,12),
    note:cl(S.note,400),fields:S.fields&&S.fields.length?S.fields:undefined,
    blocks:(S.blocks||[]).filter(b=>cl(b.t,60)).slice(0,12).map(b=>({id:b.id||uid('b'),t:cl(b.t,60),min:Math.max(0,Math.min(180,parseInt(b.min,10)||0)),d:cl(b.d,400),ok:cl(b.ok,160),es:cl(b.es,160)}))
  }));
}
function rmOpenSpEd(){spDraft=JSON.parse(JSON.stringify(sports()));spEdI=0;document.getElementById('node-sheet').scrollTop=0;rmSheet={spEd:true};rmRenderSheet();rmShow();}
function rmRenderSpEd(sheet){
  const keep=sheet.scrollTop;sheet.className='dash-sheet t';
  const L=spDraft,S=L[spEdI];
  const blk=(b,i)=>`<div style="border:1px solid var(--border);border-radius:10px;padding:10px;margin:8px 0">
    <label class="ed-f"><span>Bloque ${i+1}</span><input type="text" maxlength="60" data-bf="t" data-bi="${i}" value="${esc(b.t)}"></label>
    <label class="ed-f"><span>Minutos</span><input type="number" inputmode="numeric" min="0" max="180" data-bf="min" data-bi="${i}" value="${b.min||''}"></label>
    <label class="ed-f"><span>Qué hacés</span><textarea maxlength="400" data-bf="d" data-bi="${i}">${esc(b.d||'')}</textarea></label>
    <label class="ed-f"><span>Va bien si… (opcional)</span><input type="text" maxlength="160" data-bf="ok" data-bi="${i}" value="${esc(b.ok||'')}"></label>
    <label class="ed-f"><span>Si cuesta… (opcional)</span><input type="text" maxlength="160" data-bf="es" data-bi="${i}" value="${esc(b.es||'')}"></label>
    <div class="ed-seg"><button type="button" data-mv="${i}:-1" aria-label="Subir bloque"${i===0?' disabled':''}>↑ Subir</button><button type="button" data-mv="${i}:1" aria-label="Bajar bloque"${i===S.blocks.length-1?' disabled':''}>↓ Bajar</button><button type="button" data-rm="${i}">Quitar</button></div></div>`;
  sheet.innerHTML=`<div class="dash-top"><div><div class="dash-kicker">TU DEPORTE</div><div class="ns-title" id="ns-title">Mis deportes</div></div><button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-note">Armá una sesión por deporte con bloques y tiempos. Completar todos los bloques de una sesión cuenta como ${esc(spHabName())}.</p>
    <div class="ed-seg" style="flex-wrap:wrap;margin-bottom:8px">${L.map((x,i)=>`<button type="button" data-si="${i}" style="min-width:30%" aria-pressed="${i===spEdI}">${esc(x.name||'Deporte')}</button>`).join('')}${L.length<8?'<button type="button" id="sp-new" style="min-width:30%">＋ Deporte</button>':''}</div>
    ${S?`<label class="ed-f"><span>Nombre del deporte</span><input type="text" maxlength="40" id="sp-name" value="${esc(S.name)}"></label>
    <label class="ed-f"><span>Foco por semana (una línea por semana, opcional)</span><textarea id="sp-foc" maxlength="1500">${esc((S.foc||[]).join('\n'))}</textarea></label>
    <label class="ed-f"><span>Nota de la sesión (opcional)</span><textarea id="sp-note" maxlength="400">${esc(S.note||'')}</textarea></label>
    <div class="dash-h" style="margin-top:12px"><span>Bloques · ${spMin(S)} min</span></div>
    ${S.blocks.map(blk).join('')}
    ${S.blocks.length<12?'<button type="button" class="ed-add" id="sp-addb">＋ Agregar bloque</button>':''}
    <button type="button" class="ed-danger" id="sp-del">Quitar este deporte</button>`:'<p class="ns-note">Todavía no cargaste ningún deporte. Tocá ＋ Deporte.</p>'}
    <button type="button" class="ns-btn" id="sp-save">Guardar</button>`;
  const q=s=>sheet.querySelector(s),qa=s=>sheet.querySelectorAll(s);
  const redraw=()=>rmRenderSpEd(sheet);
  q('#ns-close').onclick=()=>{rmOpenRut();};
  qa('[data-si]').forEach(b=>b.onclick=()=>{spEdI=+b.dataset.si;redraw();});
  const nw=q('#sp-new');if(nw)nw.onclick=()=>{L.push({id:uid('sp'),name:'Mi deporte',foc:[],note:'',blocks:[{id:uid('b'),t:'Entrada en calor',min:5,d:'',ok:'',es:''},{id:uid('b'),t:'Trabajo principal',min:20,d:'',ok:'',es:''},{id:uid('b'),t:'Vuelta a la calma',min:5,d:'',ok:'',es:''}]});spEdI=L.length-1;redraw();};
  if(S){
    q('#sp-name').oninput=e=>{S.name=e.target.value;};
    q('#sp-foc').oninput=e=>{S.foc=e.target.value.split('\n');};
    q('#sp-note').oninput=e=>{S.note=e.target.value;};
    qa('[data-bf]').forEach(i=>i.oninput=()=>{S.blocks[+i.dataset.bi][i.dataset.bf]=i.value;});
    qa('[data-mv]').forEach(b=>b.onclick=()=>{const [i,d]=b.dataset.mv.split(':').map(Number),j=i+d;if(j<0||j>=S.blocks.length)return;[S.blocks[i],S.blocks[j]]=[S.blocks[j],S.blocks[i]];redraw();});
    qa('[data-rm]').forEach(b=>b.onclick=()=>{S.blocks.splice(+b.dataset.rm,1);redraw();});
    const ab=q('#sp-addb');if(ab)ab.onclick=()=>{S.blocks.push({id:uid('b'),t:'Nuevo bloque',min:5,d:'',ok:'',es:''});redraw();};
    armBtn(q('#sp-del'),'Tocar de nuevo: se quita el deporte',()=>{L.splice(spEdI,1);spEdI=0;redraw();});
  }
  q('#sp-save').onclick=()=>{
    GSTATE.sports=spSanitize(L);
    if(!GSTATE.sports.some(x=>x.id===spOpen))spOpen=null;
    ensureSportHab();saveGoals();rutSync();rmRefresh();rmOpenRut();
    showToast('Tu deporte',0,'Cambios guardados');
  };
  sheet.scrollTop=keep;
}
function rutHab(hid,on){
  if(isArch(hid)||counterPhase(hid)||suppressed(hid))return false;
  const d=D[hid];if(!d)return false;const td=today(),has=d.hist.includes(td);
  if(on&&!has){
    if(isLocked(hid)){showToast(HABITS.find(h=>h.id===hid).name,0,'🔒 Bloqueado: saldá una penalidad para seguir');return false;}
    habSyncToChain(hid,true);applyQuality(hid,'good');return true;
  }
  if(!on&&has){toggle(hid);return true;}
  return false;
}
function rutSync(){
  const td=today(),st=rutStat(td),r=rutRL(td);
  if(st.exN){
    const full=st.exD>=st.exN;
    if(full&&!r.mvAuto){if(rutHab(RUT_HABS[0],true))r.mvAuto=true;}
    else if(!full&&r.mvAuto){rutHab(RUT_HABS[0],false);r.mvAuto=false;}
  }
  const ok=st.mlN>0&&st.mlD>=rutNeed(st.mlN);
  if(ok&&!r.mlAuto){if(rutHab(RUT_HABS[1],true))r.mlAuto=true;}
  else if(!ok&&r.mlAuto){rutHab(RUT_HABS[1],false);r.mlAuto=false;}
  const tr=sports().some(S=>depDone(td,S.id));
  if(tr&&!r.tAuto){if(rutHab(SPORT_HAB,true))r.tAuto=true;}
  else if(!tr&&r.tAuto){rutHab(SPORT_HAB,false);r.tAuto=false;}
  saveGoals();
}
function rutCardHTML(){
  if(!Object.keys(RUT.wk).length&&!Object.keys(RUT.ml).some(k=>RUT.ml[k].it.length))return `<button type="button" class="hm-card hm-season rut-card"><small>Mi rutina</small><b>Armá tu rutina</b><span>Cargá tus sesiones de pesas y tus comidas y vas a ver acá lo que toca hoy.</span></button>`;
  const s=rutStat(today()),tot=s.exN+s.mlN,dn=s.exD+s.mlD,pct=tot?Math.round(dn/tot*100):0;
  return `<button type="button" class="hm-card hm-season rut-card"><small>Hoy · Mi rutina</small><b>${s.name?esc(s.name):'Día de descanso'}</b>
    <span>${s.exN?'Entrenamiento '+s.exD+'/'+s.exN+' · ':''}Comidas ${s.mlD}/${s.mlN}${s.exN?'':' · hoy no toca pesas'}</span>
    <div class="rm-bar" style="--ik:var(--t-fill);margin:8px 0 2px"><i style="width:${pct}%"></i></div></button>`;
}
function wireRut(host){host.querySelectorAll('.rut-card').forEach(b=>b.onclick=rmOpenRut);}
let rutSel=null;
function rmOpenRut(){rutSel=null;document.getElementById('node-sheet').scrollTop=0;rmSheet={rut:true};rmRenderSheet();rmShow();}
function rmRenderRut(sheet){
  const keep=sheet.scrollTop;
  sheet.className='dash-sheet t';
  const td=today(),mon=weekMonday(td),sel=rutSel==null?daysBetween(mon,td):rutSel;
  const ds=addDays(mon,sel),isTd=ds===td,dw=rutDow(ds),W=RUT.wk[dw],M=RUT.ml[dw]||{name:'',it:[]};
  const r=GSTATE.rlog[ds]||{ex:{},kg:{},ml:{},po:{}};r.ex=r.ex||{};r.kg=r.kg||{};r.ml=r.ml||{};r.po=r.po||{};
  const nm=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const dis=isTd?'':' disabled';
  const stt=rutStat(ds);
  const hs=id=>{const h=HABITS.find(x=>x.id===id);return h?calcStreak(D[id].hist,h.f):0;};
  const exHTML=W?W.blocks.map((b,bi)=>`<div class="dash-h"><span>${esc(b.t)}</span></div>`+b.ex.map((e,ei)=>{
    const id=e[2],last=rutLastKg(id,ds),kg=r.kg[id];
    return `<div class="rut-row"><button type="button" class="rut-ck" data-ex="${id}" aria-pressed="${!!r.ex[id]}" aria-label="Marcar ${esc(e[0])}"${dis}>✓</button><div class="rut-tx"><b>${esc(e[0])}</b><small>${esc(e[1])}${last?' · última vez '+last+' kg':''}</small></div><input class="rut-kg" data-kg="${id}" type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" value="${kg>0?kg:''}" aria-label="Peso usado en ${esc(e[0])}"${dis}></div>`;
  }).join('')).join(''):`<p class="ns-note">Hoy no toca pesas. Descansá: el músculo crece mientras recuperás.</p>`;
  const depH=depHTML(ds,r,isTd,dis,mon);
  // progreso
  const wk=datesInWeek(mon).filter(x=>x<=td),ses=wk.filter(x=>{const s=rutStat(x);return s.exN&&s.exD>=s.exN;}).length,pl=wk.filter(x=>{const s=rutStat(x);return s.mlN>0&&s.mlD>=rutNeed(s.mlN);}).length;
  const prog={};Object.keys(GSTATE.rlog).sort().forEach(x=>{const k=GSTATE.rlog[x].kg||{};Object.keys(k).forEach(id=>{if(k[id]>0&&RUT_NAME[id]){const p=prog[id]||(prog[id]={first:k[id],best:0});p.last=k[id];p.best=Math.max(p.best,k[id]);}});});
  const progHTML=Object.keys(prog).length?Object.keys(prog).map(id=>{const p=prog[id],dif=Math.round((p.last-p.first)*10)/10;return `<div class="ns-hist"><span>${esc(RUT_NAME[id])}</span><b>${p.last} kg <small style="font-weight:400;color:var(--muted)">(mejor ${p.best}${dif?' · '+(dif>0?'+':'')+dif+' desde el inicio':''})</small></b></div>`;}).join(''):'<p class="ns-note">Anotá el peso que usás en cada ejercicio y acá vas a ver cómo subís.</p>';
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">MI RUTINA</div><div class="ns-title" id="ns-title">Rutina del día</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <div class="ed-seg" id="rut-days" style="margin-bottom:10px">${nm.map((n,i)=>`<button type="button" data-s="${i}" aria-pressed="${i===sel}">${n}${RUT.wk[(i+1)%7]?' •':''}${addDays(mon,i)===td?'<br><small>hoy</small>':''}</button>`).join('')}</div>
    <div class="ns-meta"><span class="ns-pill">${W?esc(W.name):'Descanso'}</span><span class="ns-pill">Racha entreno ${hs(RUT_HABS[0])} d · plan ${hs(RUT_HABS[1])} d</span></div>
    ${isTd?'':'<p class="ns-note">Estás viendo otro día: solo se registra el de hoy.</p>'}
    ${!Object.keys(RUT.wk).length&&!Object.keys(RUT.ml).some(k=>RUT.ml[k].it.length)?'<p class="ns-note">Todavía no cargaste tu rutina. Tocá “Editar mi rutina” (abajo) para armar tus sesiones de pesas y tu plan de comidas.</p>':''}
    <div class="dash-h" style="margin-top:12px"><span>Entrenamiento${W?' · '+stt.exD+'/'+stt.exN:''}</span></div>
    ${exHTML}
    ${W&&isTd?`<button type="button" class="ed-add" id="rut-allex">${stt.exD>=stt.exN?'Desmarcar entrenamiento':'Marcar entrenamiento completo'}</button><p class="ns-note">Al marcar todos los ejercicios cuenta como una sesión de Entrenar (rutina).</p>`:''}
    ${depH}
    <div class="dash-h" style="margin-top:16px"><span>Alimentación · ${stt.mlD}/${stt.mlN}</span></div>
    ${stt.mlN?`<p class="ns-note" style="margin:0 0 4px">${esc(M.name||'Comidas de hoy')}. Cuenta como cumplido con al menos ${rutNeed(stt.mlN)} comidas.</p>`:'<p class="ns-note">No hay comidas cargadas para este día. Podés agregarlas en “Editar mi rutina”.</p>'}
    ${M.it.map((m,i)=>{const id=m[2];return `<div class="rut-row"><button type="button" class="rut-ck" data-ml="${id}" aria-pressed="${!!r.ml[id]}" aria-label="Marcar ${esc(m[0])}"${dis}>✓</button><div class="rut-tx"><b>${esc(m[0])}</b><small>${esc(m[1])}</small></div></div>`;}).join('')}
    ${isTd&&stt.mlN?`<button type="button" class="ed-add" id="rut-allml">${stt.mlD>=stt.mlN?'Desmarcar comidas':'Marcar todas las comidas'}</button>`:''}
    <div class="dash-h" style="margin-top:16px"><span>Mi progreso</span><span style="text-transform:none;letter-spacing:0">semana: ${ses}/${Object.keys(RUT.wk).length} sesiones · plan ${pl}/${wk.length} días</span></div>
    ${progHTML}
    <div class="dash-h" style="margin-top:16px"><span>Notas</span></div>
    ${RUT.notes.map(n=>`<p class="ns-note" style="margin:0 0 4px">• ${esc(n)}</p>`).join('')}
    <button type="button" class="ns-btn" id="rut-edit" style="margin-top:14px">✎ Editar mi rutina</button>`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  sheet.querySelector('#rut-edit').onclick=rmOpenRutEd;
  sheet.querySelectorAll('#rut-days button').forEach(b=>b.onclick=()=>{rutSel=+b.dataset.s;rmRenderRut(sheet);});
  const after=()=>{rutSync();rmRefresh();rmRenderRut(sheet);};
  function markGroup(group,ids,required,hid,label,one,sport){
    const current=sport?depSL(td,sport):r[group]
    const selected=one==null?ids:[one]
    const remove=selected.every(id=>current[id])
    const apply=()=>{
      const log=rutRL(td)
      if(sport)depEnsure()
      const values=sport?(log.sp[sport]??={}):log[group]
      for(const id of selected){if(remove)delete values[id];else values[id]=1}
      after()
    }
    const count=ids.filter(id=>current[id]).length
    if(!remove&&count<required&&(one==null||count+1>=required)&&!D[hid]?.hist.includes(td))return checkEntry(label,apply)
    apply()
  }
  const exercise=id=>markGroup('ex',rutIds(dw),stt.exN,RUT_HABS[0],W?.name||'Ejercicios',id)
  const meals=id=>markGroup('ml',rutMealIds(dw),rutNeed(stt.mlN),RUT_HABS[1],M.name||'Comidas',id)
  sheet.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>exercise(b.dataset.ex))
  sheet.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>meals(b.dataset.ml))
  const ae=sheet.querySelector('#rut-allex');if(ae)ae.onclick=()=>exercise()
  const am=sheet.querySelector('#rut-allml');if(am)am.onclick=()=>meals()
  sheet.querySelectorAll('[data-kg]').forEach(i=>i.onchange=()=>{const l=rutRL(td),v=parseFloat(String(i.value).replace(',','.'));if(v>0)l.kg[i.dataset.kg]=v;else delete l.kg[i.dataset.kg];saveGoals();rmRenderRut(sheet);});
  const spe=sheet.querySelector('#sp-edit');if(spe)spe.onclick=rmOpenSpEd;
  sheet.querySelectorAll('[data-spk]').forEach(b=>b.onclick=()=>{spOpen=spOpen===b.dataset.spk?null:b.dataset.spk;rmRenderRut(sheet);});
  function sportBlock(key,id){
    const sport=sports().find(x=>x.id===key)
    if(sport)markGroup('sp',sport.blocks.map(b=>b.id),sport.blocks.length,SPORT_HAB,sport.name,id,key)
  }
  sheet.querySelectorAll('[data-spb]').forEach(b=>b.onclick=()=>{
    const p=b.dataset.spb.indexOf(':')
    sportBlock(b.dataset.spb.slice(0,p),b.dataset.spb.slice(p+1))
  })
  sheet.querySelectorAll('[data-spall]').forEach(b=>b.onclick=()=>sportBlock(b.dataset.spall))
  sheet.querySelectorAll('[data-dl]').forEach(i=>i.onchange=()=>{const lg=depLogW(mon),f=i.dataset.dl,v=String(i.value).trim();if(v==='')delete lg[f];else lg[f]=i.type==='number'?Math.max(0,parseInt(v,10)||0):v.slice(0,160);saveGoals();});
  sheet.scrollTop=keep;
}

// ── Editor de la rutina (v44) ────────────────────────────
let rutDraft=null,rutEdTab='gym',rutEdI=0,rutEdR='warm';
const rutClone=o=>JSON.parse(JSON.stringify(o));
function rutFixDraft(){for(let d=0;d<7;d++)if(!rutDraft.ml[d])rutDraft.ml[d]={name:'',it:[]};if(!Array.isArray(rutDraft.notes))rutDraft.notes=[];}
function rmOpenRutEd(){rutDraft=rutClone(rutSnapshot());rutFixDraft();rutEdTab='gym';rutEdI=0;rutEdR='warm';document.getElementById('node-sheet').scrollTop=0;rmSheet={rutEd:true};rmRenderSheet();rmShow();}
function rutSanitize(dr){
  const cl=l=>(l||[]).map(e=>[String(e[0]||'').trim(),String(e[1]||'').trim(),e[2]||uid('x')]).filter(e=>e[0]);
  const wk={};
  Object.keys(dr.wk).forEach(d=>{const w=dr.wk[d];const blocks=(w.blocks||[]).map(b=>({t:String(b.t||'').trim()||'Ejercicios',ex:cl(b.ex)})).filter(b=>b.ex.length);if(blocks.length)wk[d]={name:String(w.name||'').trim()||'Entrenamiento',blocks};});
  const ml={};for(let d=0;d<7;d++){const m=dr.ml[d]||{name:'',it:[]};ml[d]={name:String(m.name||'').trim(),it:cl(m.it)};}
  const out={wk,ml,notes:(dr.notes||[]).map(n=>String(n).trim()).filter(Boolean),post:null};
  if(dr.post){out.post={warm:cl(dr.post.warm),reset:cl(dr.post.reset),R:{}};Object.keys(dr.post.R).forEach(k=>{out.post.R[k]=cl(dr.post.R[k]);});}
  return out;
}
function rmRenderRutEd(sheet){
  const keep=sheet.scrollTop,dr=rutDraft;sheet.className='dash-sheet t';
  const hasPost=!!dr.post,nm=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],d=(rutEdI+1)%7;
  const attr=v=>esc(v==null?'':String(v));
  const inp=(f,k,v,ph,cls)=>`<input class="re-in ${cls||''}" data-f="${f}" data-k="${k}" maxlength="90" value="${attr(v)}" placeholder="${esc(ph)}">`;
  const acts=(k)=>`<span class="re-act"><button type="button" data-mv="${k}:-1" aria-label="Subir">↑</button><button type="button" data-mv="${k}:1" aria-label="Bajar">↓</button><button type="button" data-rm="${k}" aria-label="Quitar">✕</button></span>`;
  const rows=(list,pre,p1,p2)=>list.map((e,i)=>`<div class="re-ex">${inp('n',pre+':'+i,e[0],p1)}<div class="re-l2">${inp('s',pre+':'+i,e[1],p2)}${acts(pre+':'+i)}</div></div>`).join('');
  let body='';
  if(rutEdTab==='gym'){
    const W=dr.wk[d];
    body=W?`<label class="ed-f"><span>Nombre de la sesión</span>${inp('wname','w',W.name,'Ej. Pecho y bíceps')}</label>`
      +W.blocks.map((b,bi)=>`<div class="re-block"><div class="re-bh">${inp('bt','b:'+bi,b.t,'Grupo (ej. Pecho)')}<span class="re-act"><button type="button" data-mv="b:${bi}:-1" aria-label="Subir">↑</button><button type="button" data-mv="b:${bi}:1" aria-label="Bajar">↓</button><button type="button" data-rm="b:${bi}" aria-label="Quitar bloque">✕</button></span></div>${rows(b.ex,'g:'+bi,'Ejercicio','Series y repeticiones (ej. 4×10)')}<button type="button" class="ed-add" data-add="g:${bi}">＋ Ejercicio</button></div>`).join('')
      +`<button type="button" class="ed-add" data-add="b">＋ Grupo muscular</button><button type="button" class="ed-danger" data-rm="day">Quitar la sesión de este día</button>`
      :`<p class="ns-note">Este día no tiene pesas (descanso).</p><button type="button" class="ns-btn" data-add="day">＋ Crear sesión para este día</button>`;
  }else if(rutEdTab==='meals'){
    const M=dr.ml[d];
    body=`<label class="ed-f"><span>Título del día</span>${inp('mname','m',M.name,'Ej. Lunes · día de entreno')}</label>`+rows(M.it,'m','Comida (ej. Desayuno)','Qué comer')+`<button type="button" class="ed-add" data-add="m">＋ Comida</button>`
      +`<label class="ed-f" style="margin-top:14px"><span>Notas generales (una por línea)</span><textarea class="re-in" data-f="notes" rows="4">${esc((dr.notes||[]).join('\n'))}</textarea></label>`;
  }else{
    const keys=['warm',...Object.keys(dr.post.R),'reset'],lab=k=>k==='warm'?'Calentamiento':k==='reset'?'Reset diario':'Rutina '+k;
    const list=rutEdR==='warm'?dr.post.warm:rutEdR==='reset'?dr.post.reset:dr.post.R[rutEdR];
    body=`<div class="re-seg" id="re-rt">${keys.map(k=>`<button type="button" data-rt="${k}" aria-pressed="${k===rutEdR}">${lab(k)}</button>`).join('')}</div>`+rows(list,'p:'+rutEdR,'Ejercicio','Series y repeticiones')+`<button type="button" class="ed-add" data-add="p:${rutEdR}">＋ Ejercicio</button><p class="ns-note">El calendario de 4 semanas (qué rutina toca cada día) es fijo; acá editás los ejercicios de cada rutina.</p>`;
  }
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">EDITAR</div><div class="ns-title" id="ns-title">Mi rutina</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar sin guardar">✕</button></div>
    <div class="re-seg" id="re-tabs"><button type="button" data-tab="gym" aria-pressed="${rutEdTab==='gym'}">Pesas</button><button type="button" data-tab="meals" aria-pressed="${rutEdTab==='meals'}">Comidas</button>${hasPost?`<button type="button" data-tab="post" aria-pressed="${rutEdTab==='post'}">Postura</button>`:''}</div>
    ${rutEdTab==='post'?'':`<div class="re-seg" id="re-days">${nm.map((n,i)=>`<button type="button" data-day="${i}" aria-pressed="${i===rutEdI}">${n}${rutEdTab==='gym'&&dr.wk[(i+1)%7]?' •':''}${rutEdTab==='meals'&&dr.ml[(i+1)%7].it.length?' •':''}</button>`).join('')}</div>`}
    ${body}
    <div class="ed-msg" id="re-msg" role="alert"></div>
    <button class="ns-btn" id="re-save">Guardar rutina</button>
    <button type="button" class="ed-danger" id="re-def">${RUT_DEF&&JSON.parse(RUT_DEF).wk&&Object.keys(JSON.parse(RUT_DEF).wk).length?'Restaurar la rutina original':'Vaciar toda la rutina'}</button>`;
  const q=x=>sheet.querySelector(x),qa=x=>sheet.querySelectorAll(x);
  const listOf=path=>{const p=path.split(':');if(p[0]==='g')return dr.wk[d].blocks[+p[1]].ex;if(p[0]==='m')return dr.ml[d].it;return p[1]==='warm'?dr.post.warm:p[1]==='reset'?dr.post.reset:dr.post.R[p[1]];};
  const idxOf=path=>+path.split(':').pop();
  const redraw=()=>rmRenderRutEd(sheet);
  q('#ns-close').onclick=()=>{rmOpenRut();};
  qa('#re-tabs button').forEach(b=>b.onclick=()=>{rutEdTab=b.dataset.tab;redraw();});
  qa('#re-days button').forEach(b=>b.onclick=()=>{rutEdI=+b.dataset.day;redraw();});
  qa('#re-rt button').forEach(b=>b.onclick=()=>{rutEdR=b.dataset.rt;redraw();});
  qa('input.re-in,textarea.re-in').forEach(i=>i.oninput=()=>{
    const f=i.dataset.f,k=i.dataset.k,v=i.value;
    if(f==='wname')dr.wk[d].name=v;else if(f==='mname')dr.ml[d].name=v;else if(f==='notes')dr.notes=v.split('\n');
    else if(f==='bt')dr.wk[d].blocks[+k.split(':')[1]].t=v;
    else{const e=listOf(k)[idxOf(k)];if(e)e[f==='n'?0:1]=v;}
  });
  qa('[data-add]').forEach(b=>b.onclick=()=>{
    const a=b.dataset.add,blank=()=>['','',uid('x')];
    if(a==='day')dr.wk[d]={name:'',blocks:[{t:'',ex:[blank()]}]};
    else if(a==='b')dr.wk[d].blocks.push({t:'',ex:[blank()]});
    else listOf(a+(a.startsWith('m')?'':'')+':x').push(blank());
    redraw();
  });
  qa('[data-rm]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.rm;
    if(k==='day')delete dr.wk[d];
    else if(k.startsWith('b:'))dr.wk[d].blocks.splice(+k.split(':')[1],1);
    else listOf(k).splice(idxOf(k),1);
    redraw();
  });
  qa('[data-mv]').forEach(b=>{
    const parts=b.dataset.mv.split(':'),dir=+parts.pop(),k=parts.join(':');
    b.onclick=()=>{
      const arr=k.startsWith('b:')?dr.wk[d].blocks:listOf(k),i=idxOf(k),j=i+dir;
      if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];redraw();
    };
  });
  q('#re-save').onclick=()=>{
    const out=rutSanitize(dr);
    RUT.wk=out.wk;RUT.ml=out.ml;RUT.notes=out.notes;
    if(out.post&&typeof POST!=='undefined'){POST.warm=out.post.warm;POST.R=out.post.R;POST.reset=out.post.reset;}
    GSTATE.rut=out;rutNorm();ensureRutHabits();saveGoals();rutSync();rmRefresh();rmOpenRut();
    showToast('Rutina',0,'Cambios guardados');
  };
  armBtn(q('#re-def'),'Tocar de nuevo: se descarta lo editado',()=>{rutDraft=JSON.parse(RUT_DEF);rutFixDraft();redraw();});
  sheet.scrollTop=keep;
}

function ensureRutHabits(){
  const nW=Object.keys(RUT.wk).length,nM=Object.keys(RUT.ml).filter(d=>RUT.ml[d].it.length).length;
  const fr=n=>n>=7?'Diario':n===1?'Semanal':n+'x/sem';
  [[RUT_HABS[0],'Entrenar (rutina)',nW,fr(Math.max(1,nW))],[RUT_HABS[1],'Plan de alimentación',nM,'Diario']].forEach(([id,name,n,f])=>{
    if(suppressed(id))return;
    let c=GSTATE.cust.find(x=>x.id===id);
    if(n&&!c){c={id,name,k:identityFor('t'),f,pen:'',roots:[]};GSTATE.cust.push(c);regHabit(c);}
    else if(c){if(!c.manual&&c.f!==f)changeRule(c,f,rulesAt(c.id,today())?.days||null,today());regHabit(c);const m=habMeta(id);if(!n&&!m.arch)m.arch={on:today(),to:'Sin rutina'};else if(n&&m.arch&&m.arch.to==='Sin rutina')m.arch=null;}
  });
  saveGoals();
}


// ── Previsión semanal, notas y estado para Claude (v46) ──
const PL_MAX=5;
function plGet(mon){const r=GSTATE.reviews[mon];return (r&&r.pl&&Array.isArray(r.pl.b1)&&Array.isArray(r.pl.b2))?r.pl:{b1:[],b2:[]};}
function plSet(mon){const r=GSTATE.reviews[mon]||(GSTATE.reviews[mon]={});if(!r.pl||!Array.isArray(r.pl.b1)||!Array.isArray(r.pl.b2))r.pl={b1:[],b2:[]};return r.pl;}
function plResolve(it){
  if(it.k==='m'){const m=PTASK[it.id];return m?{title:m.title,g:areaOf(m.area),done:rmIsDone(m),hid:m.id}:null;}
  for(const g of GSTATE.goals)for(const m of g.ms){const x=m.missions.find(q=>q.id===it.id);if(x)return{title:x.t,g,done:!!PSTATE.mis[x.id],hid:m.id};}
  return null;
}
function plPool(pl){
  const used=new Set([...pl.b1,...pl.b2].map(x=>x.id)),out=[];
  activeGoals().forEach(g=>{
    const items=[];
    g.ms.forEach(m=>{
      if(m.locked||m.linked)return;const T=PTASK[m.id];if(!T)return;const dn=rmIsDone(T);
      if(!m.count&&!dn&&!used.has(m.id))items.push({k:'m',id:m.id,t:m.title});
      if(!dn)m.missions.forEach(x=>{if(!PSTATE.mis[x.id]&&!used.has(x.id))items.push({k:'x',id:x.id,t:x.t});});
    });
    if(items.length)out.push({g,items});
  });
  return out;
}
function plBlockHTML(pl,b,label){
  const L=pl['b'+b];
  return `<div class="pl-sub">${label}</div>`+L.map((it,i)=>{
    const r=plResolve(it);if(!r)return '';
    return `<div class="pl-it${r.done?' done':''}"><button type="button" class="hm-row" data-pl-open="${esc(r.hid)}"><span class="hm-t">${r.done?'✓ ':''}${esc(r.title)}</span><span class="hm-s">${esc(r.g.name)}</span></button><button type="button" class="pl-x" data-pl-rm="${b}:${i}" aria-label="Quitar de la previsión">✕</button></div>`;
  }).join('')+(L.length<PL_MAX?`<button type="button" class="pl-add" data-pl-add="${b}">＋ Agregar al ${label}</button>`:'');
}
function plHTML(mon){
  const pl=plGet(mon),empty=!pl.b1.length&&!pl.b2.length;
  return `<div class="dash-h" style="margin-top:14px"><span>Previsión de la semana</span>${empty?'<button type="button" class="hm-link" id="pl-sug">Sugerir</button>':''}</div>
    <p class="ns-note" style="margin-top:0">Elegí hitos o misiones para cada bloque. Aparecerán en Concentración y Próximas acciones durante esa semana.</p>
    ${plBlockHTML(pl,1,'Bloque 1')}${plBlockHTML(pl,2,'Bloque 2')}`;
}
function snHTML(mon){
  const days=datesInWeek(mon),L=GSTATE.notes.filter(n=>days.includes(n.d)).sort((a,b)=>b.d.localeCompare(a.d));
  return `<div class="dash-h" style="margin-top:14px"><span>Notas de la semana</span><button type="button" class="hm-link" id="sn-add">＋ Nota</button></div>`+
    (L.length?L.map(n=>`<button type="button" class="hm-row" data-sn="${esc(n.id)}"><span class="hm-t">${esc(n.t.length>90?n.t.slice(0,88)+'…':n.t)}${/^https:\/\//.test(n.url)?' 📎':''}</span><span class="hm-s">${fmtShort(n.d)}${n.b?' · Bloque '+n.b:''}</span></button>`).join(''):'<p class="ns-note">Anotá en una línea qué hiciste o dónde quedaste, y pegá el enlace web si hay.</p>');
}
function wirePl(host,mon){
  host.querySelectorAll('[data-pl-add]').forEach(b=>b.onclick=()=>{rmSheet={pl:true,b:+b.dataset.plAdd,mon};rmRenderSheet();rmShow();});
  host.querySelectorAll('[data-pl-rm]').forEach(b=>b.onclick=()=>{const[x,i]=b.dataset.plRm.split(':');plSet(mon)['b'+x].splice(+i,1);saveGoals();renderWeek();});
  host.querySelectorAll('[data-pl-open]').forEach(b=>b.onclick=()=>{const m=PTASK[b.dataset.plOpen];if(m)rmOpenSheet(m.id);});
  const sg=host.querySelector('#pl-sug');if(sg)sg.onclick=()=>{const pl=plSet(mon),a=nextActions(Infinity,false,mon).filter(x=>!x.m.count).slice(0,6);a.slice(0,3).forEach(x=>pl.b1.push({k:'m',id:x.m.id}));a.slice(3,6).forEach(x=>pl.b2.push({k:'m',id:x.m.id}));saveGoals();renderWeek();};
  const sa=host.querySelector('#sn-add');if(sa)sa.onclick=()=>{rmSheet={sn:true,id:'',mon};rmRenderSheet();rmShow();};
  host.querySelectorAll('[data-sn]').forEach(b=>b.onclick=()=>{rmSheet={sn:true,id:b.dataset.sn,mon};rmRenderSheet();rmShow();});
  const cs=host.querySelector('#rv-cs');if(cs)cs.onclick=()=>{rmSheet={cs:true};rmRenderSheet();rmShow();};
}
function rmRenderPl(sheet){
  const mon=rmSheet.mon,b=rmSheet.b,pl=plGet(mon),pool=plPool(pl);
  sheet.className='dash-sheet';
  sheet.innerHTML=`<div class="dash-top"><div><div class="dash-kicker">PREVISIÓN</div><div class="ns-title" id="ns-title">Bloque ${b}</div></div><button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-desc">Tocá lo que quieras mover en este bloque (${pl['b'+b].length}/${PL_MAX}). Podés elegir hitos o misiones.</p>
    ${pool.map(x=>`<div class="dash-h" style="margin-top:12px"><span>${esc(x.g.name)}</span></div>`+x.items.map(i=>`<button type="button" class="hm-row" data-k="${i.k}" data-id="${esc(i.id)}"><span class="hm-t">${i.k==='x'?'· ':''}${esc(i.t)}</span><span class="hm-s">${i.k==='x'?'misión':'hito'}</span></button>`).join('')).join('')||'<p class="ns-note">No hay nada pendiente para elegir.</p>'}`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  sheet.querySelectorAll('[data-id]').forEach(btn=>btn.onclick=()=>{
    const p=plSet(mon);if(p['b'+b].length>=PL_MAX)return;
    p['b'+b].push({k:btn.dataset.k,id:btn.dataset.id});saveGoals();
    if(p['b'+b].length>=PL_MAX){rmHide();}else{rmRenderSheet();}
    renderWeek();
  });
}
function rmRenderSn(sheet){
  const isNew=!rmSheet.id,n=isNew?{id:'',d:today(),b:0,t:'',url:''}:GSTATE.notes.find(x=>x.id===rmSheet.id);
  if(!n){rmHide();return;}
  let bb=n.b;
  sheet.className='dash-sheet';
  sheet.innerHTML=`<div class="dash-top"><div><div class="dash-kicker">${isNew?'NUEVA NOTA':'EDITAR NOTA'}</div><div class="ns-title" id="ns-title">Nota</div></div><button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <label class="ed-f"><span>Qué hiciste o dónde quedaste</span><textarea id="sn-t" maxlength="300">${esc(n.t)}</textarea></label>
    <label class="ed-f"><span>Día</span><input type="date" id="sn-d" value="${esc(n.d)}"></label>
    <div class="ed-f"><span>Bloque</span><div class="ed-seg" id="sn-b">${[[0,'Ninguno'],[1,'Bloque 1'],[2,'Bloque 2']].map(x=>`<button type="button" data-b="${x[0]}" aria-pressed="${x[0]===bb}">${x[1]}</button>`).join('')}</div></div>
    <label class="ed-f"><span>Enlace web (opcional)</span><input id="sn-u" type="url" inputmode="url" maxlength="300" value="${esc(n.url)}" placeholder="https://…"></label>
    <div class="ed-msg" id="sn-m" role="alert"></div>
    <button class="ns-btn" id="sn-save">${isNew?'Guardar nota':'Guardar cambios'}</button>
    ${isNew?'':'<button type="button" class="ed-danger" id="sn-del">Eliminar nota</button>'}`;
  const q=x=>sheet.querySelector(x);
  q('#ns-close').onclick=rmHide;
  sheet.querySelectorAll('#sn-b button').forEach(b=>b.onclick=()=>{bb=+b.dataset.b;sheet.querySelectorAll('#sn-b button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
  q('#sn-save').onclick=()=>{
    const t=q('#sn-t').value.trim(),d=q('#sn-d').value,u=q('#sn-u').value.trim();
    if(!t){q('#sn-m').textContent='Escribí una línea.';return;}
    if(!d){q('#sn-m').textContent='Elegí el día.';return;}
    if(u&&!/^https:\/\//.test(u)){q('#sn-m').textContent='El enlace tiene que empezar con https://';return;}
    const o=isNew?{id:uid('nt')}:n;Object.assign(o,{d,b:bb,t,url:u});
    if(isNew)GSTATE.notes.push(o);
    saveGoals();rmHide();renderWeek();
  };
  const dl=q('#sn-del');if(dl)armBtn(dl,'Tocar de nuevo: se elimina',()=>{GSTATE.notes=GSTATE.notes.filter(x=>x.id!==n.id);saveGoals();rmHide();renderWeek();});
  sheet.scrollTop=0;
}
function claudeState(){
  const td=today(),mon=weekMonday(td),se=seasonNow(),o=[];
  o.push('# Estado de IDENTITY · '+td+' (semana del '+mon+')');
  const xpWeek=xpBalance(xpReader(),td,mon)
  o.push('XP de la semana · '+sgn(xpWeek.total)+' XP',...xpWeek.rows.map(r=>r.name+' · Progress '+sgn(r.p)+' · Discipline '+sgn(r.d)+' · Total '+sgn(r.total)))
  if(se)o.push('Temporada: '+se.name+' ('+se.from+' → '+se.to+')');
  o.push('\n## Objetivos');
  activeGoals().forEach(g=>{
    const p=rmAreaProg(g.id),pend=g.ms.filter(m=>!rmIsDone(m)&&!m.locked).slice(0,4).map(m=>m.title);
    o.push('- '+g.name+(se&&se.pri.includes(g.id)?' [prioritario]':'')+': '+p.pct+'% ('+p.done+'/'+p.total+' hitos)'+(g.due?' · fecha '+g.due:'')+(pend.length?'\n  Pendiente: '+pend.join('; '):''));
  });
  o.push('\n## Hábitos esta semana');
  activeHabits().forEach(h=>{const w=habWeek(h);o.push('- '+h.name+': '+w.n+'/'+w.of);});
  try{const lg=((GSTATE.dep&&GSTATE.dep.log)||{})[mon]||{};
    if(sports().length){o.push('\n## Deporte');sports().forEach(S=>{const ses=datesInWeek(mon).filter(d=>depDone(d,S.id)).length,n=depWeek(S,td);o.push('- '+S.name+': '+ses+' sesión(es) completas esta semana'+(n?' · semana '+n+' de '+S.foc.length:''));spFields(S).forEach(f=>{if(lg[f.k]!=null&&lg[f.k]!=='')o.push('  '+f.l+': '+lg[f.k]);});});}}catch(e){}
  const pl=plGet(mon),L=(b)=>pl['b'+b].map(plResolve).filter(Boolean).map(r=>'- '+(r.done?'[hecho] ':'')+r.title+' ('+r.g.name+')');
  o.push('\n## Previsión de la semana','Bloque 1:',...(L(1).length?L(1):['- (vacío)']),'Bloque 2:',...(L(2).length?L(2):['- (vacío)']));
  const rv=GSTATE.reviews[mon]||{};
  if(rv.won||rv.adj||rv.focus)o.push('\n## Reflexión',(rv.won?'Funcionó: '+rv.won:''),(rv.adj?'Ajustar: '+rv.adj:''),(rv.focus?'Foco: '+rv.focus:''));
  const nt=GSTATE.notes.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,6);
  if(nt.length)o.push('\n## Notas recientes',...nt.map(n=>'- '+n.d+(n.b?' B'+n.b:'')+': '+n.t+(n.url?' '+n.url:'')));
  o.push('\n## Próximas acciones sugeridas',...nextActions(5,false).map(x=>'- '+x.m.title+' ('+x.g.name+')'));
  return o.filter(x=>x!=='').join('\n');
}
function rmRenderCs(sheet){
  sheet.className='dash-sheet';
  sheet.innerHTML=`<div class="dash-top"><div><div class="dash-kicker">RESUMEN</div><div class="ns-title" id="ns-title">Copiar mi estado</div></div><button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-desc">Copiá este resumen para guardarlo o pegarlo en un chat con tu asistente de IA, y retomá tu semana sin perder el hilo.</p>
    <textarea class="ns-evid" id="cs-txt" readonly aria-label="Estado" style="min-height:260px;font-family:monospace;font-size:12px">${esc(claudeState())}</textarea>
    <div class="ed-msg" id="cs-m" role="alert" style="color:var(--up)"></div>
    <button class="ns-btn" id="cs-copy">Copiar estado</button>`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  sheet.querySelector('#cs-copy').onclick=()=>copyText(sheet.querySelector('#cs-txt').value,ok=>{sheet.querySelector('#cs-m').textContent=ok?'Copiado.':'No se pudo copiar: seleccioná el texto y copialo.';});
}
function mondayHTML(){
  const td=today();if(td!==weekMonday(td)||GSTATE.monDis===td)return '';
  const pl=plGet(td);if(pl.b1.length||pl.b2.length)return '';
  return `<div class="hm-card mon-card"><small style="font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold2)">Es lunes</small><b style="display:block;font:600 18px 'Playfair Display',serif">Revisá la semana</b><p class="ns-note" style="margin:4px 0 8px">Mirá cómo te fue y armá la previsión de los dos bloques.</p><button type="button" class="ns-btn" id="mon-go" style="margin-top:0">Ir a Revisión</button><button type="button" class="mon-x" id="mon-x" aria-label="Descartar por hoy">✕</button></div>`;
}
function wireMonday(host){
  const g=host.querySelector('#mon-go');if(g)g.onclick=()=>{wkOff=0;setTab('week');};
  const x=host.querySelector('#mon-x');if(x)x.onclick=()=>{GSTATE.monDis=today();saveGoals();renderHome();};
}


let calDay='hoy'
function repaintAgenda(){if(curTab==='home')renderHome();if(inFocus)drawFocus()}
function linkedLabel(ref){
 if(!ref)return ''
 if(ref.k==='h'){const h=activeHabits().find(h=>h.id===ref.id);return h?habitTitle(h):''}
 const x=plResolve(ref)
 return x&&!x.g.archived?x.title:''
}
function agendaOptions(includeHitos=false){
 const opts=[]
 for(const g of activeGoals())for(const m of g.ms){
  if(rmStatus(m)!=='avail')continue
  if(includeHitos)opts.push({k:'m',id:m.id,title:g.name+' · '+m.title})
  for(const x of m.missions)if(!PSTATE.mis[x.id])opts.push({k:'x',id:x.id,title:g.name+' · '+x.t})
 }
 for(const h of activeHabits())opts.push({k:'h',id:h.id,title:'Hábito · '+habitTitle(h)})
 return opts
}
function rowMarkup(x,i){
 const when=x.date?(x.date<today()?'Vencido · ':'')+(x.date===today()?'Hoy':fmtShort(x.date)):'Sin fecha'
 return `<button type="button" class="agendaRow" data-agenda="${i}"><span>${esc(x.title)}</span><small>${esc([when,x.time,x.source].filter(Boolean).join(' · '))}</small></button>`
}
function agendaSort(a,b){return ((a.date||'9999')+(a.time||'99:99')).localeCompare((b.date||'9999')+(b.time||'99:99'))}
function localSchedule(){
 const td=today(),rows=[]
 for(const slot of GSTATE.cfg.slots||[]){
  const title=linkedLabel(slot)
  if(!title||slot.date<td||slot.k==='h'&&D[slot.id]?.hist.includes(slot.date)||slot.k!=='h'&&(plResolve(slot).done||rmStatus(PTASK[plResolve(slot).hid])!=='avail'))continue
  rows.push({...slot,title,source:'Mi plan'})
 }
 return rows
}
function planSlot(slot){
 const choices=agendaOptions(true)
 if(!choices.length)return goRoadmap()
 const q=betaPanel('Reservar tiempo',`<p class="ns-note">Se guarda en IDENTITY. Tus fechas límite quedan intactas.</p>
 <label class="ed-f">Actividad<select id="slotRef">${choices.map((o,i)=>`<option value="${i}" ${slot?.id===o.id?'selected':''}>${esc(o.title)}</option>`).join('')}</select></label>
 <div class="ed-row"><label class="ed-f">Día<input type="date" min="${today()}" id="slotDay" required value="${esc(slot?.date||addDays(today(),calDay==='man'?1:0))}"></label><label class="ed-f">Hora<input id="slotAt" required type="time" value="${esc(slot?.time||'09:00')}"></label></div>
 <button class="ns-btn" id="slotSave">Guardar horario</button>${slot?'<button class="ed-add" id="unslot">Quitar horario</button>':''}`)
 function commit(add){
  const a=choices[+q('#slotRef').value],date=q('#slotDay').value,time=q('#slotAt').value
  if(add&&(!q('#slotDay').reportValidity()||!q('#slotAt').reportValidity()))return
  const list=(GSTATE.cfg.slots||[]).filter(x=>x!==slot&&x.uid!==slot?.uid&&x.date>=today()&&!(add&&a.id===x.id&&date===x.date))
  if(add)list.push({uid:uid('s'),k:a.k,id:a.id,date,time})
  GSTATE.cfg.slots=list;saveGoals();rmHide();repaintAgenda()
 }
 q('#slotSave').onclick=()=>commit(true)
 if(slot)q('#unslot').onclick=()=>commit(false)
}
function agendaRows(){
 const td=today(),tom=addDays(td,1),end=addDays(td,6),slots=localSchedule()
 const rows=[...slots]
 const scheduled=(id,date)=>slots.some(x=>x.id===id&&x.date===date)
 for(const m of activeMs()){
  if(!m.due||rmStatus(m)!=='avail'||scheduled(m.id,m.due))continue
  rows.push({k:'m',id:m.id,date:m.due,title:m.title,source:'Hito · '+areaOf(m.area).name})
 }
 if(calDay==='hoy'||calDay==='tar')for(const h of focusList(td)){
  if(!D[h.id].hist.includes(td)&&!scheduled(h.id,td))rows.push({k:'h',id:h.id,date:td,title:habitTitle(h),source:'Hábito'})
 }
 return rows.filter(x=>calDay==='tar'?x.source!=='Calendar':calDay==='man'?x.date===tom:calDay==='week'?x.date>=td&&x.date<=end:x.date&&(x.date===td||x.date<td&&x.source!=='Calendar')).sort(agendaSort)
}
function openAgendaRow(x){
 if(!x)return
 if(x.uid){
  const q=betaPanel(x.title,`<p class="ns-desc">${esc(fmtShort(x.date))} · ${esc(x.time)}</p><button id="slotOpen" class="ns-btn">${x.k==='h'?'Ver hábito':'Abrir hito'}</button><button id="slotEdit" class="ed-add">Modificar horario</button>`)
  q('#slotEdit').onclick=()=>planSlot(x)
  q('#slotOpen').onclick=()=>{rmHide();if(x.k==='h'&&x.date>today())return openHabitDash(x.id);openAgendaRow({...x,uid:null})}
  return
 }
 if(x.k==='h')return logDay(x.id)
 const m=plResolve(x);if(m){rmPick(m.g.id);rmOpenSheet(m.hid)}
}
let displayedAgenda=[]
function calCardHTML(){
 displayedAgenda=agendaRows()
 return `<section class="hm-card agendaCard" aria-label="Tu día">
 <div class="agendaTabs">${[['hoy','Hoy'],['man','Mañana'],['week','7 días'],['tar','Pendientes']].map(([k,v])=>`<button data-view="${k}" aria-pressed="${calDay===k}">${v}</button>`).join('')}</div>
 <div class="agendaList">${displayedAgenda.map(rowMarkup).join('')||'<p class="ns-note">Sin actividades para esta vista.</p>'}</div>
 <div class="rm-actions"><button id="reserveSlot">${agendaOptions(true).length?'＋ Reservar tiempo':'Abrir Road map'}</button></div>
 </section>`
}
function wireCal(host){
 host.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{calDay=b.dataset.view;renderHome()})
 host.querySelectorAll('[data-agenda]').forEach(b=>b.onclick=()=>openAgendaRow(displayedAgenda[+b.dataset.agenda]))
 host.querySelector('#reserveSlot').onclick=()=>planSlot()
}
function goRoadmap(gid){if(gid)rmPick(gid);setTab('roadmap');}
const homePanels={season:'actions',daily:'day'}
const expandedPanels=new Set()
function homeSwitch(section,label,panels){
 const active=homePanels[section]
 return `<div class="homeSwitch" role="group" aria-label="${label}">${panels.map(([key,name])=>`<button type="button" data-switch="${key}" aria-controls="panel-${key}" aria-pressed="${active===key}">${name}</button>`).join('')}</div>`
}
function wirePanels(host){
 host.querySelectorAll('[data-season-habit]').forEach(b=>b.onclick=()=>logDay(b.dataset.seasonHabit))
 const edit=host.querySelector('#editPicks')
 if(edit)edit.onclick=()=>pickSeason(seasonNow())
 host.querySelector('#newPath').onclick=quickPath
 host.querySelectorAll('[data-switch]').forEach(btn=>btn.onclick=()=>{
  const card=btn.closest('[data-home]'),which=btn.dataset.switch
  homePanels[card.dataset.home]=which
  card.querySelectorAll('[data-switch]').forEach(b=>{
   b.setAttribute('aria-pressed',String(b===btn))
   card.querySelector('#panel-'+b.dataset.switch).hidden=b!==btn
  })
 })
 host.querySelectorAll('[data-more]').forEach(d=>d.ontoggle=()=>{
   if(!d.isConnected)return
   if(d.open)expandedPanels.add(d.dataset.more)
   else expandedPanels.delete(d.dataset.more)
 })
 host.querySelectorAll('[data-goal-edit]').forEach(b=>b.onclick=()=>rmOpenEdGoal(b.dataset.goalEdit))
}
function seasonList(rows,id,noun){
 if(rows.length<=2)return rows.join('')
 return rows.slice(0,2).join('')+`<details class="seasonMore" data-more="${id}" ${expandedPanels.has(id)?'open':''}><summary><span>Ver ${rows.length-2} ${rows.length===3?noun[0]:noun[1]} más</span><span>Mostrar menos</span></summary>${rows.slice(2).join('')}</details>`
}
function seasonHabits(td){
 const items=activeHabits().map(h=>{
  const done=!!D[h.id]?.hist?.includes(td),off=isOff(h.id,td)
  const status=done?'✓ Hecho':off?'Descanso':'Registrar ›'
  return {sort:done?2:off?1:0,row:`<button type="button" class="hm-row habitToday" data-season-habit="${esc(h.id)}"><span>${esc(habitTitle(h))}<small>${esc(ID_CFG[h.k]?.label||'')} · ${esc(rulesAt(h.id,td)?.f||h.f)}</small></span><b>${status}</b></button>`}
 })
 if(!items.length)return ''
 const rows=items.sort((a,b)=>a.sort-b.sort).map(x=>x.row)
 return '<div class="seasonLabel">Hábitos de hoy · '+items.filter(x=>x.sort===2).length+'/'+items.length+'</div>'+seasonList(rows,'seasonHabits',['hábito','hábitos'])
}
function seasonCard(se,td){
 const {seasonal,pri}=homeGoalSelection(GSTATE.goals,se,td)
 const goals=pri.map(g=>{
   const p=rmAreaProg(g.id),dl=dueLabel(g.due,g.ms.length&&g.ms.every(rmIsDone))
   return `<div class="seasonGoal"><button class="hm-row" data-g="${esc(g.id)}">
    <span class="hm-t"><span class="rm-dot" style="--ik:var(--${g.k}-fill)"></span>${esc(g.name)}<strong>${p.total?p.pct+'%':''}</strong></span>
    <span class="hm-s">Prioridad ${['','alta','media','baja'][g.prio||2]}${seasonal.has(g.id)?' · En temporada':''}${!p.total?' · Sin hitos':''}${dl?' · '+dl.txt:''}</span>
    ${p.total?`<div class="rm-bar ${g.k}"><i style="width:${p.pct}%"></i></div>`:''}</button>
    <button class="seasonPen" data-goal-edit="${esc(g.id)}" aria-label="Editar objetivo ${esc(g.name)}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/></svg></button></div>`
 })
 const scoped=roadActions().filter(x=>!se||seasonal.has(x.g.id))
 const actions=scoped.map((x,i)=>`<button type="button" class="hm-row${i===0?' seasonLead':''}"   data-m="${esc(x.m.id)}"><span class="hm-t">${esc(x.m.title)}</span><span class="hm-s">${esc(x.g.name)}</span><span class="hm-d">${esc(x.label)}${x.m.min?' · ~'+x.m.min+' min':''}</span></button>`)
 let cover='<button class="seasonCover" id="hm-newseason"><span><small>Temporada</small><b>Crear temporada ＋</b></span></button>'
 if(se){
  const total=Math.max(1,daysBetween(se.from,se.to)+1),el=Math.max(0,Math.min(total,daysBetween(se.from,td)+1)),left=Math.max(0,daysBetween(td,se.to))
  const pct=Math.round(el/total*100),st=seasonStats(se)
  const timing=td>se.to?'Terminada':td<se.from?'Próxima temporada':'Día '+el+' de '+total+' · '+(left===0?'Último día':left===1?'Falta 1 día':'Faltan '+left+' días')
  cover=`<button type="button" class="seasonCover" id="hm-season" aria-label="Editar temporada y ver balance de ${esc(se.name)}">
   <span><small>Temporada · Editar ›</small><b>${esc(se.name)}</b>
   <span>${fmtShort(se.from)} – ${fmtShort(se.to)}</span><span>${timing}</span></span>
   <span class="seasonDial" style="--elapsed:${pct}%"><strong>${pct}%</strong>Tiempo</span></button>
   <div class="seasonStats"><span><b>${st.expDone}/${st.exp}</b> hitos previstos</span><span>XP del período <b>${sgn(st.xpTot+st.disc)}</b></span></div>`
 }
 return `<section data-home="season" class="hm-card seasonHub" aria-label="Temporada">
 ${cover}
 ${se?.destination?'<p class="seasonDestination"><b>Destino</b> · '+esc(se.destination)+'</p>':''}
 ${homeSwitch('season','Plan de temporada',[['goals','Objetivos'],['actions','Próximas acciones']])}
 <div id="panel-goals" ${homePanels.season==='goals'?'':'hidden'}>
 ${seasonList(goals,'goals',['objetivo','objetivos'])||(se?'<p class="ns-note">Elegí qué objetivos querés ver esta temporada.</p>':'')}
 <div class="pathChips">${se&&activeGoals().length?`<button id="editPicks">${pri.length?'Editar selección':'Elegir objetivos'}</button>`:''}<button id="newPath">＋ Crear camino</button></div>
 </div>
 <div id="panel-actions" ${homePanels.season==='actions'?'':'hidden'}>
 ${actions.length?'<div class="seasonLabel">Siguiente paso · '+fmtShort(td)+'</div>':''}
 ${seasonList(actions,'actions',['acción','acciones'])||'<p class="ns-note">Sin hitos pendientes en esta selección.</p>'}
 ${canCompleteDaily(scoped[0]?.m)?'<button class="ed-add" id="seasonCheck" data-step="'+esc(scoped[0].m.id)+'">Marcar «'+esc(scoped[0].m.title)+'» como hecho</button>':''}
 ${seasonHabits(td)}
 <button class="ed-add" id="trialAgain">Practicar sin guardar</button>
 <button class="hm-link seasonLink" id="hm-exp">Exportar a Notion ›</button></div>
 ${thetaSeasonChallenge(se,td)}
 <div class="homeTools"><button id="homeMode" aria-pressed="${essentialHome()}">${essentialHome()?'Vista completa':'Vista esencial'}</button><button data-go="cmd13">◎ Concentración</button><button data-go="cmd14">Organizar inicio</button></div>
 </section>`
}
function dailyCard(){
 return `<section data-home="daily" class="hm-card dailyHub" aria-label="Agenda y rutina">
 ${homeSwitch('daily','Vista diaria',[['day','Tu día'],['routine','Tu rutina']])}
 <div id="panel-routine" ${homePanels.daily==='routine'?'':'hidden'}>${dailyRoutine()}</div>
 <div id="panel-day" ${homePanels.daily==='day'?'':'hidden'}>${calCardHTML()}</div></section>`
}
function dailyRoutine(){
 const td=today(),s=rutStat(td)
 const parts=[s.exN?'Ejercicios '+s.exD+'/'+s.exN:'',s.mlN?'Comidas '+s.mlD+'/'+s.mlN:'',...sports().map(x=>x.name+' '+depDoneN(td,x.id)+'/'+x.blocks.length)].filter(Boolean)
 const title=s.name?'Tu rutina · '+s.name:'Tu rutina'
 return `<button class="rut-card dailyRoutine"><span><b>${esc(title)}</b><small>${esc(parts.join(' · ')||(Object.keys(RUT.wk).length?'Día de descanso':'Configurar ejercicios, deporte y comidas'))}</small></span><span aria-hidden="true">›</span></button>`
}

function homeGoalSelection(goals,se){
 const seasonal=new Set(se?.pri||[])
 const pri=goals.filter(g=>!g.archived&&seasonal.has(g.id)).sort((a,b)=>(a.prio||2)-(b.prio||2)||(a.due||'9999').localeCompare(b.due||'9999'))
 return {seasonal,pri}
}
// A view preference, not a separate data model. Existing profiles stay complete.
function essentialHome(){return GSTATE.cfg.homeMode==='essential'&&!document.body.classList.contains('practicing')}
function dailyMission(td){
 const saved=GSTATE.cfg.dailyMission
 const valid=m=>m&&!m.locked&&areaOf(m.area)&&!areaOf(m.area).archived
 const pinned=saved?.day===td&&PTASK[saved.id]
 if(valid(pinned)&&(rmIsDone(pinned)||rmStatus(pinned)==='avail'))return {m:pinned,g:areaOf(pinned.area)}
 // Celebrate work already completed today, even if it was registered in another view.
 const done=activeMs().find(m=>valid(m)&&!m.count&&!m.linked&&PSTATE.done[planKey(m)]?.d===td)
 if(done)return {m:done,g:areaOf(done.area)}
 return roadActions()[0]||null
}
function canCompleteDaily(m){
 return !!m&&!m.locked&&!m.linked&&!m.count&&!m.missions.length&&rmStatus(m)==='avail'&&!areaOf(m.area)?.archived
}
function wireDailyMission(host,td){
 const q=s=>host.querySelector(s)
 const switchMode=()=>{GSTATE.cfg.homeMode=essentialHome()?'full':'essential';saveGoals();renderHome();q('#homeMode')?.focus({preventScroll:true})}
 if(q('#homeMode'))q('#homeMode').onclick=switchMode
 if(q('#trialAgain'))q('#trialAgain').onclick=thetaPractice
 const quick=q('#seasonCheck')
 if(quick)quick.onclick=()=>{
  const m=PTASK[quick.dataset.step]
  if(!canCompleteDaily(m)||td!==today())return
  checkEntry(m.title,()=>{
   if(!canCompleteDaily(m)||td!==today())return
   const before=xpReader()(areaOf(m.area).k)
   rmToggleDone(m.id);rmRefresh()
   xpFeedback(areaOf(m.area).k,before,'¡Hito cumplido!',0,'great',m.title)
  },thetaHitKind(m))
 }
}
function challengeSummary(ch,td,events){
 const days=Array.from({length:30},(_,i)=>addDays(ch.from,i))
 const active=days.filter(d=>d<=td&&events.has(d))
 const elapsed=days.filter(d=>d<=td).length
 return {days,active,elapsed,remaining:30-elapsed,ended:td>days[29]}
}
function challengeActivity(){
 const dates=new Set()
 // Use the existing source of truth, including mission-only progress.
 Object.values(PSTATE.done).forEach(v=>{if(v?.d)dates.add(v.d)})
 Object.values(PSTATE.count).forEach(raw=>{if(Array.isArray(raw))raw.forEach(d=>dates.add(d))})
 Object.values(PSTATE.mis).forEach(d=>dates.add(d))
 HABITS.forEach(h=>(D[h.id]?.hist||[]).forEach(d=>dates.add(d)))
 return dates
}
const ascentAwards=[[1,'Primer paso'],[3,'En movimiento'],[7,'Primera semana'],[15,'Mitad del ascenso'],[21,'Constancia'],[30,'La cima']]
function ascentState(st){
 const n=st.active.length,day=st.elapsed
 const pioneer=st.days[0]==='2027-01-01'&&n>0
 const final=st.ended||day===30
 const advice=final?'¿Qué hábito querés mantener el próximo mes?':!day?'Elegí una acción que puedas repetir incluso en un día ocupado.':day<=3?'Empezá con una acción de dos minutos.':day<=7?'Probá repetir tu hábito después de algo que ya hacés.':day<=14?'Si perdiste un día, retomá con un paso más chico.':day<=21?'Revisá qué te ayudó a avanzar y ajustá la dificultad.':'Elegí un horario que puedas sostener después del reto.'
 const earned=ascentAwards.filter(([goal])=>n>=goal)
 return {n,pioneer,final,advice,earned,next:ascentAwards[earned.length]}
}
function ascentMeter(n){
 return `<div class="challengeTrack" role="progressbar" aria-label="Días con avance" aria-valuemin="0" aria-valuenow="${n}" aria-valuemax="30"><i style="width:${n/30*100}%"></i></div>`
}
function ascentBadges(a){
 return `<div class="ascentAwards" role="list" aria-label="Insignias del reto">${ascentAwards.map(([goal,name])=>`<div role="listitem" class="${goal<=a.n?'won':''}"><b>${goal<=a.n?'✓ ':''}${goal} ${goal===1?'día':'días'}</b>${name}</div>`).join('')}</div>${a.pioneer?'<p class="ascentPioneer">✦ Identity Pioneer 2027 · Primera edición</p>':''}`
}
function challengeCard(td){
 const ch=GSTATE.cfg.challenge30
 if(!ch?.from)return `<section class="hm-card challengeCard"><div class="challengeIntro"><div><span class="challengeKicker">IDENTITY 30 · RETO DE 30 DÍAS</span><h2>Un día, un paso.</h2><p>Registrá una acción por día y desbloqueá seis insignias. Podés retomar aunque faltes.</p></div><button id="challengeOpen" class="ed-add">Sumarme al reto</button></div></section>`
 const st=challengeSummary(ch,td,challengeActivity()),a=ascentState(st),activity=new Set(st.active)
 const status=st.ended?'Finalizado':!st.elapsed?'Desde '+fmtShort(ch.from):'Día '+st.elapsed+' de 30'
 const grid=st.days.map((d,i)=>`<span class="challengeDay ${activity.has(d)?'hit':d===td?'current':d<td?'past':''}" title="${fmtShort(d)}" aria-label="Día ${i+1}: ${activity.has(d)?'con actividad':d>td?'pendiente':'sin actividad'}">${activity.has(d)?'✓':i+1}</span>`).join('')
 const last=a.earned.at(-1)
 return `<section class="hm-card challengeCard" aria-label="Reto de 30 días"><div class="challengeTop"><span class="challengeKicker">IDENTITY 30 · ${esc(status)}</span><button id="challengeOpen" class="hm-link">${a.final?'Ver mi tarjeta':'Ver reto'}</button></div><h2>${a.n}<small> / 30 días con avance</small></h2>${ascentMeter(a.n)}<div class="challengeGrid">${grid}</div>
 ${last?`<p class="ascentPioneer">✦ ${esc(last[1])} · ${a.earned.length}/6 insignias</p>`:''}
 <p>${activity.has(td)?'Hoy ya diste un paso. ':''}${a.final?a.advice:a.next?'Próxima insignia: '+a.next[1]+' · '+a.next[0]+(a.next[0]===1?' día con avance.':' días con avance.'):''}</p></section>`
}
function challengePanel(){
 const td=today(),ch=GSTATE.cfg.challenge30
 if(!ch?.from)return challengeEnroll()
 const st=challengeSummary(ch,td,challengeActivity()),a=ascentState(st)
 const q=betaPanel('Identity 30',`<div class="ascentTitle"><img class="brandMark" src="${identityMark}" width="56" height="56" alt=""><div><small>${fmtShort(ch.from)} – ${fmtShort(st.days[29])}</small><strong>${a.n} de 30 días con avance</strong></div></div>
 ${ascentMeter(a.n)}<p class="ns-desc">${a.advice}</p>
 ${a.final?'<div id="ascentResult"></div>':''}
 ${ascentBadges(a)}
 <p class="ns-note">Cada fecha con un hábito, misión, repetición o hito registrado suma un día. No tienen que ser consecutivos. Las insignias reflejan tus registros actuales y no modifican tus XP.</p>
 <button class="ns-btn" id="challengeFocus">Ir a Concentración</button><button class="ed-add" id="challengeBack">Volver</button>${st.ended?'<button class="ed-add" id="challengeRestart">Comenzar otro reto</button>':'<button class="ed-danger" id="challengeLeave">Salir del reto</button>'}`)
 document.getElementById('node-sheet').classList.add('challengeSheet')
 if(a.final)ascentResult(q('#ascentResult'),a)
 q('#challengeFocus').onclick=()=>{rmHide();openFocus()}
 q('#challengeBack').onclick=rmHide
 if(st.ended)q('#challengeRestart').onclick=challengeEnroll
 else armBtn(q('#challengeLeave'),'Confirmar salida del reto',()=>{delete GSTATE.cfg.challenge30;saveGoals();rmHide();rmRefresh()})
}
function ascentResult(host,a){
 host.innerHTML='<canvas width="1080" height="1350" role="img" aria-label="Tarjeta de resultados de Identity 30"></canvas><p class="ns-note">Solo compartís los totales y las insignias de esta tarjeta. Guardala antes de iniciar otro reto.</p><button class="ns-btn">Compartir tarjeta</button><a class="ed-add" download="Identity-30.png">Descargar PNG</a><p role="status"></p>'
 const canvas=host.querySelector('canvas'),c=canvas.getContext('2d'),link=host.querySelector('a'),button=host.querySelector('button'),status=host.querySelector('[role=status]')
 // Capturar la paleta al abrir la tarjeta. Solo se exportan los totales y las insignias.
 const root=document.documentElement,style=getComputedStyle(root)
 const tone=key=>style.getPropertyValue('--'+key).trim()
 const bg=tone('bg'),gold=tone('gold'),ink=tone('text'),paper=tone('lead'),key=tone('lead-text')
 const custom=root.dataset.skin==='custom'
 const label=(str,y,size,color=ink,font='sans-serif')=>{c.fillStyle=color;c.font='500 '+size+'px '+font;c.fillText(str,540,y,940)}
 c.fillStyle=bg;c.fillRect(0,0,1080,1350);c.textAlign='center'
 c.fillStyle=paper
 if(c.roundRect){c.beginPath();c.roundRect(70,516,940,272,44);c.fill()}
 else c.fillRect(70,516,940,272)
 label('I D E N T I T Y   3 0',135,46,gold)
 label(a.n+' / 30',672,162,key,'Georgia')
 label('días con avance',742,48,key)
 label(a.earned.length+' de 6 insignias',852,42,gold)
 a.earned.forEach(([,name],i)=>{c.textAlign='center';c.fillStyle=ink;c.font='36px sans-serif';c.fillText(name,i%2?775:305,925+Math.floor(i/2)*60,440)})
 if(a.pioneer)label('✦ Identity Pioneer 2027',1150,42,gold)
 label('by nidea',1255,36)
 button.disabled=true;link.hidden=true
 const icon=new Image()
 function ready(){
  try{link.href=canvas.toDataURL('image/png');link.hidden=false}
  catch{status.textContent='Tu navegador no pudo generar el PNG. Podés guardar una captura de la tarjeta.'}
  button.disabled=false
  if(!navigator.share||!navigator.canShare)button.hidden=true
 }
 icon.onload=()=>{
  c.drawImage(icon,385,196,310,310)
  if(custom){
   // Aplicar la misma matriz del emblema de la cabecera al PNG.
   const matrix=tintBrand(bg,gold).split(' ').map(Number)
   let pixels
   try{pixels=c.getImageData(385,196,310,310)}catch{ready();return}
   const data=pixels.data
   for(let i=0;i<data.length;i+=4){
    const r=data[i],g=data[i+1],b=data[i+2]
    for(let j=0;j<3;j++){
     const p=j*5
     data[i+j]=matrix[p]*r+matrix[p+1]*g+matrix[p+2]*b+matrix[p+4]*255
    }
   }
   c.putImageData(pixels,385,196)
  }
  ready()
 }
 icon.onerror=()=>{label('Identity',420,118,gold,'Georgia');ready()}
 icon.src='./icons/identity-nidea-512.png'
 button.onclick=async()=>{
  try{
   const file=new File([await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))],'Identity-30.png',{type:'image/png'})
   if(!navigator.canShare({files:[file]}))throw Error()
   await navigator.share({files:[file],title:'Identity 30'})
  }catch(e){if(e.name!=='AbortError')status.textContent='Descargá el PNG para compartirlo desde tu galería.'}
 }
}
function challengeEnroll(intro=false){
 const askMetrics=measurement.pending?.()===true
 intro=intro===true
 milestone('offer')
 const td=today(),launch=td<='2027-01-01',q=betaPanel('Identity 30 · Un día, un paso',`<div class="ascentTitle"><img class="brandMark" src="${identityMark}" width="48" height="48" alt=""><div><small>30 DÍAS · 6 INSIGNIAS</small><strong>¿Te sumás al reto?</strong></div></div>
 ${intro?`<div class="nyIntro"><b>Tu plan ya está guardado</b><span>${esc(dailyMission(td)?.m?.title||'Elegí una acción pequeña para hoy')}. La práctica no suma puntos.</span></div>`:''}
 <p class="ns-desc">Registrá una misión o un hábito real por día. Cada fecha cuenta una vez. Si faltás, podés retomar sin empezar de cero.</p>
 ${launch?'<p class="ascentPioneer">✦ Primera edición · 1 al 30 de enero de 2027</p><p class="ns-note">Empezá el 1 de enero y registrá al menos un día de avance para recibir Identity Pioneer 2027. También podés elegir otra fecha.</p>':''}
 ${ascentBadges({n:0})}
 <p class="ns-note">Las seis insignias se desbloquean por días con avance. El día 30 recibís tu tarjeta personal, con cualquier resultado.</p><label class="ed-f"><span>Fecha de inicio</span><input type="date" id="challengeDate" min="${td}" value="${launch?'2027-01-01':td}" required></label><p class="ns-note">Participación privada y opcional. Podés salir cuando quieras sin perder el plan ni tus registros.</p>${askMetrics?'<label class="ns-note" style="display:flex;gap:8px;align-items:center;padding:10px 0"><input id="challengeMetrics" type="checkbox" style="width:21px;height:21px;flex-shrink:0">Opcional al sumarme. Compartir totales de visitas, tiempo por tramos, guía y reto por día y versión en Sites. Sin nombres ni respuestas. Se cambia en Tus datos.</label>':''}<p id="challengeError" class="ed-msg" role="alert"></p><button class="ns-btn" id="joinChallenge">Sumarme al reto</button><button class="ed-add" id="challengeCancel">${intro?'Seguir con mi plan sin el reto':'Ahora no'}</button>`)
 document.getElementById('node-sheet').classList.add('challengeSheet')
 if(intro){
  q('.dash-kicker').textContent='IDENTITY · NEW YEAR EDITION'
  rmSheet.introOffer=true
  q('#ns-title').tabIndex=-1;q('#ns-title').focus({preventScroll:true})
 }
 measurement.stage('enroll_screen')
 q('#joinChallenge').onclick=()=>{
  const input=q('#challengeDate'),from=input.value
  if(!from||from<td||!input.checkValidity()){q('#challengeError').textContent='Elegí una fecha de inicio válida, desde hoy.';return}
  const se=seasonNow()
  if(askMetrics&&q('#challengeMetrics')?.checked&&measurement.pending()){
    measurement.choose(true)
    measurement.stage('enroll_screen')
  }
  GSTATE.cfg.challenge30={from,seasonId:se?.id}
  thetaJourneyPatch({challengeChoice:'joined'})
  saveGoals()
  if(intro)rmSheet.introOffer=false
  milestone('accepted')
  measurement.stage('challenge_join')
  rmHide();rmRefresh();if(intro)window.scrollTo(0,0)
  if(curTab==='home')queueMicrotask(thetaReturnSeason)
  showToast(from>td?'¡Reto programado!':'¡Reto iniciado!',0,'Comienza el '+fmtShort(from),'good')
 }
 if(!intro&&curTab==='home'){
  const field=q('#challengeDate').closest('label')
  q('.ns-desc').after(field)
  field.insertAdjacentHTML('afterend','<p class="ns-note">El reto cuenta 30 días desde la fecha elegida. La guía también reconoce lo que ya hiciste antes. Si tu temporada termina antes, tu reto continúa.</p>')
  thetaDock(document.getElementById('node-sheet'))
 }
 q('#challengeCancel').onclick=()=>{
  if(!intro&&curTab==='home'&&!GSTATE.cfg.challenge30?.from){rmHide();thetaDeferChallenge();return}
  if(intro){rmSheet.introOffer=false;milestone('declined')}
  rmHide();if(intro)window.scrollTo(0,0)
 }
}
function openThresholds(){rmSheet={thr:true};rmRenderSheet();rmShow()}
function strategyCard(se){
 if(!se)return ''
    const st=seasonStats(se),sh=seasonShares(se);
    return `<div data-home="strategy" class="hm-card"><div class="dash-h"><span>Progreso estratégico</span><span style="text-transform:none;letter-spacing:0">${rmTotalPct()}% del plan</span></div>`+CAT_KEYS.map(c=>{
      const a=st.tot?Math.round(st.eff[c]/st.tot*100):0,t=Math.round(sh[c]*100);
      return `<div class="dist"><div class="dist-l"><span>${CATS[c][0]}</span><span>${a}% <small>de ${t}%</small></span></div><div class="dist-b"><i style="width:${a}%"></i><b style="left:${t}%"></b></div></div>`;
    }).join('')+`<div class="dash-note">Esfuerzo real (Progress XP + repeticiones) contra el reparto previsto (marca blanca). Son prioridades, no obligaciones.</div></div>`;
}
function diagnosisCard(thresholdId='hm-thr'){
  // diagnóstico
  const items=activeGoals().filter(g=>g.ms.length).map(diagOf).map((d,i)=>Object.assign(d,{n:i+1}));
  const mature=items.filter(i=>i.stage==='full'&&i.st!=='done');
  const hint=items.some(i=>i.stage!=='full'&&i.st!=='done')?'<p class="ns-note">El ritmo de cada objetivo se evalúa desde el día 14 de su primer registro, con actividad en al menos 3 de los últimos 14 días.</p>':'';
  return `<div data-home="diagnosis" class="hm-card"><div class="dash-h"><span>Diagnóstico</span><button type="button" class="hm-link" id="${thresholdId}" ${mature.length?"":"hidden"}>Umbrales</button></div>`+(items.length?hint+(mature.length?diagSVG(mature):'')+
    items.map(i=>`<button type="button" class="hm-row dgrow" data-g="${esc(i.g.id)}"><span class="hm-t"><span class="dgn" style="background:var(--${i.g.k}-fill)">${i.n}</span>${esc(i.g.name)}</span><span class="hm-s ${i.st}">${DIAG[i.st][0]}</span><span class="hm-d">${i.pct}% · ${i.stage==='full'?(i.delta>=0?'+':'')+i.delta+' pp en 14 d · ':''}${i.days} día${i.days===1?'':'s'} con actividad en los últimos 14 días</span>${i.st==='done'?'':`<span class="hm-d">${DIAG[i.st][1]}</span>`}${i.pace?`<span class="hm-d">${i.pace}</span>`:''}</button>`).join('')
    :'<p class="ns-note">Todavía no hay objetivos con hitos para diagnosticar.</p>')+`</div>`;
}
function renderHome(){
  const host=document.getElementById('tab-home'),td=today(),se=seasonNow();
  let html='';
  if(!GSTATE.goals.length&&!HABITS.length)html+=`<div data-home="start" class="hm-card"><div class="dash-h"><span>Cómo empezar</span></div><p class="ns-note" style="margin:0 0 8px">Elegí un objetivo que te acerque a quien querés ser. Elegí un hito que demuestre tu avance y un hábito que lo sostenga.</p><button type="button" class="ns-btn" id="em-goal">＋ Crear objetivo</button><button type="button" class="ed-add" id="em-hab">＋ Crear hábito</button><button type="button" class="ed-add" id="em-ex">Ver caminos de ejemplo</button></div>`;
  const essential=essentialHome(),showMission=GSTATE.onboarded&&!document.body.classList.contains('practicing')
  const ids=thetaHomeIds()
  host.classList.toggle('essentialHome',essential)
  html=ids+seasonCard(se,td)+dailyCard()+html
  html+=mondayHTML().replace('class="hm-card','data-home="monday" class="hm-card');
  const linkedCard=habCardHTML(activeMs().filter(m=>m.count&&!m.locked&&!rmIsDone(m)&&rmStatus(m)!=='lock').slice(0,8),'Hábitos');
  const pendD=pendingDebts();
  if(pendD.length)html+=`<div data-home="debt" class="hm-card"><div class="dash-h"><span>⚖ Penalidades pendientes</span><span>${pendD.length}</span></div><div id="hm-debts">${pendD.map(x=>debtRowHTML(x,true,'')).join('')}</div><p class="ns-note">Tocá una para marcarla como saldada.</p></div>`;
  // progreso estratégico
  if(se){
    html+=strategyCard(se)
    const wk=weekMonday(td),reps=repsUpTo(td)-repsUpTo(addDays(wk,-1)),disW=disciplineTotal()-disciplineTotal(addDays(wk,-1));
    const ev=wkEvents();const act=datesInWeek(wk).filter(d=>d<=td&&ev[d]&&(ev[d].tasks.length||ev[d].habits.length)).length;
    html+=`<div data-home="discipline" class="hm-card"><div class="dash-h"><span>Disciplina</span></div><div class="dash-tiles" style="margin:0">
      <div class="tile"><div class="tile-l">Discipline XP</div><div class="tile-v">${disciplineTotal()}</div><div class="tile-s">${disW>=0?'+':''}${disW} esta semana</div></div>
      <div class="tile"><div class="tile-l">Repeticiones</div><div class="tile-v">${reps}</div><div class="tile-s">esta semana</div></div>
      <div class="tile"><div class="tile-l">Días con avance</div><div class="tile-v">${act}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${Math.max(1,datesInWeek(wk).filter(d=>d<=td).length)}</span></div><div class="tile-s">esta semana</div></div>
      <div class="tile"><div class="tile-l">Domingo</div><div class="tile-v" style="font-size:16px">${GSTATE.cfg.rest.on?'Libre':'Activo'}</div><div class="tile-s">no penaliza</div></div></div></div>`;
  }
  html+=diagnosisCard()
  html+=`<details data-home="settings" class="hm-card quietSettings"><summary>Ajustes</summary><button class="hm-row" data-go="cmd0"><span class="hm-t">Apariencia</span><span class="hm-s">Paleta, estilo y colores por identidad</span></button><button type="button" class="hm-row" id="hm-habs"><span class="hm-t">Gestionar hábitos</span><span class="hm-s">Editar, archivar, eliminar o recuperar</span></button><button type="button" class="hm-row" id="hm-rest"><span class="hm-t">Descanso y recuperación</span><span class="hm-s">Domingos libres, pausas y retomar</span></button><button type="button" class="hm-row" id="hm-ids"><span class="hm-t">Mis identidades</span><span class="hm-s">${activeKeys().map(x=>esc(ID_CFG[x].label)).join(' · ')}</span></button><button type="button" class="hm-row" id="hm-gg"><span class="hm-t">Opinar sobre la beta</span><span class="hm-s">Enviar sugerencias o informar un error</span></button><button type="button" class="hm-row" id="hm-rut"><span class="hm-t">Mi rutina</span><span class="hm-s">Pesas, comidas y plan del día</span></button><button type="button" class="hm-row" id="hm-ex"><span class="hm-t">Crear un camino</span><span class="hm-s">Elegí un ejemplo o armá tu propio plan</span></button><button type="button" class="hm-row" id="hm-reset"><span class="hm-t">Borrar mis datos locales</span><span class="hm-s">Un perfil o todos los de esta beta</span></button></details>`;

 const singles=activeHabits().filter(h=>!habChain(h.id)?.length)
 if(linkedCard||singles.length)html+='<div data-home="habits">'+linkedCard+(singles.length?'<div class="hm-card"><div class="dash-h"><span>Hábitos diarios y semanales</span></div>'+singles.map(h=>{
 const m=habMeta(h.id),d=D[h.id],v=d?.entries?.[td]?.amount||0
 return `<button class="hm-row" data-local="${esc(h.id)}"><span class="hm-t">${esc(habitTitle(h))}</span><span>${d?.hist.includes(td)?'✓':isOff(h.id,td)?'Descanso':m.target?esc(v+' / '+m.target):'Registro'}</span></button>`
 }).join('')+'</div>':'')+'</div>'
  const usage=document.getElementById('usagePrompt')
  if(usage&&host.contains(usage))document.getElementById('helpTour').after(usage)
  host.innerHTML=html;arrangeHome(host);thetaHome(host);wirePanels(host);thetaWireIds(host);if(showMission){wireDailyMission(host,td);thetaWireSeason(host)}
  if(essential&&showMission&&usage)host.querySelector('.seasonHub').after(usage)
  host.querySelectorAll('[data-local]').forEach(b=>b.onclick=()=>logDay(b.dataset.local))
  const q=s=>host.querySelector(s);
  wireHabCard(host);wireRut(host);wireMonday(host);wireCal(host);
  const hd=q('#hm-debts');if(hd)wireDebtRows(hd);
  const ex=q('#hm-exp');if(ex)ex.onclick=rmOpenExport;
  q('#hm-habs').onclick=rmOpenHabs;q('#hm-rest').onclick=rmOpenRest;q('#hm-ids').onclick=rmOpenIds;q('#hm-gg').onclick=feedbackPanel;q('#hm-rut').onclick=rmOpenRut;
  q('#hm-ex').onclick=quickPath;
  q('#hm-reset').onclick=erasePanel;
  const eg=q('#em-goal');if(eg)eg.onclick=()=>{goRoadmap();rmOpenEdGoal()};
  const eh=q('#em-hab');if(eh)eh.onclick=()=>rmOpenEdHab('');
  const ee=q('#em-ex');if(ee)ee.onclick=quickPath;
  const hs=q('#hm-season');if(hs)hs.onclick=()=>rmOpenSeason(se.id);
  const ns=q('#hm-newseason');if(ns)ns.onclick=()=>rmOpenSeason('new');
  host.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>goRoadmap(b.dataset.g));
  host.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=PTASK[b.dataset.m];if(m)rmOpenSheet(m.id);});
  const th=q('#hm-thr');if(th)th.onclick=openThresholds;
}
// ── Hojas: temporada y umbrales ──────────────────────────
function rmOpenSeason(id){rmSheet={season:id};rmRenderSheet();rmShow();}
function rmRenderThr(sheet){
  sheet.className='dash-sheet';const c=GSTATE.cfg.matrix;
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">DIAGNÓSTICO</div><div class="ns-title" id="ns-title">Umbrales</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-desc">La matriz mira los últimos ${DIAG_DAYS} días de cada objetivo. Disciplina es alta si hubo actividad (repetición, misión o hito) en al menos este número de días; progreso es alto si el avance del objetivo llegó a estos puntos porcentuales.</p>
    <div class="ed-row"><label class="ed-f"><span>Días con actividad</span><input id="th-d" type="number" inputmode="numeric" min="1" max="14" value="${c.dis}"></label>
    <label class="ed-f"><span>Avance (puntos porcentuales)</span><input id="th-p" type="number" inputmode="numeric" min="1" max="100" value="${c.prog}"></label></div>
    <button class="ns-btn" id="th-save">Guardar</button>`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  sheet.querySelector('#th-save').onclick=()=>{
    const d=Math.max(1,Math.min(14,Math.round(+sheet.querySelector('#th-d').value||5))),p=Math.max(1,Math.min(100,Math.round(+sheet.querySelector('#th-p').value||10)));
    GSTATE.cfg.matrix={dis:d,prog:p};saveGoals();rmHide();rmRefresh();
  };
}
function rmRenderSeason(sheet){
  const isNew=rmSheet.season==='new';
  const cur=isNew?null:GSTATE.seasons.find(x=>x.id===rmSheet.season);
  if(!isNew&&!cur){rmHide();return;}
  const base=seasonNow(),td=today();
  const se=cur||{id:'',name:'Temporada '+(GSTATE.seasons.length+1),from:base&&base.to>=td?addDays(base.to,1):td,to:addDays(base&&base.to>=td?addDays(base.to,1):td,41),
    dist:base?Object.assign({},base.dist):{econ:40,acad:30,pers:20,intl:10},pri:[]};
  const goals=activeGoals();
  let bal='';
  if(cur){
    const st=seasonStats(cur),sh=seasonShares(cur);
    const others=GSTATE.seasons.filter(x=>x!==cur).sort((a,b)=>a.from<b.from?1:-1);
    bal=`<div class="dash-h" style="margin-top:16px"><span>Balance de resultados</span></div>
      ${CAT_KEYS.map(c=>{const a=st.tot?Math.round(st.eff[c]/st.tot*100):0,t=Math.round(sh[c]*100);return `<div class="dist"><div class="dist-l"><span>${CATS[c][1]}</span><span>${a}% <small>de ${t}%</small></span></div><div class="dist-b"><i style="width:${a}%"></i><b style="left:${t}%"></b></div></div>`;}).join('')}
      <div class="ns-hist"><span>Hitos esperados completados</span><b>${st.expDone}/${st.exp}</b></div>
      <div class="ns-hist"><span>Hitos completados en la temporada</span><b>${st.msWin}</b></div>
      <div class="ns-hist"><span>Avance del plan</span><b>${st.gain>=0?'+':''}${st.gain} pp</b></div>
      <div class="ns-hist"><span>Progress XP · repeticiones</span><b>${st.xpTot} · ${st.repsTot}</b></div>
      <div class="ns-hist"><span>Discipline XP</span><b>${st.disc>=0?'+':''}${st.disc}</b></div>
      ${others.length?`<div class="dash-h" style="margin-top:14px"><span>Comparación con otras temporadas</span></div>`+others.map(o=>{const s2=seasonStats(o);return `<button type="button" class="hm-row" data-s="${esc(o.id)}"><span class="hm-t">${esc(o.name)}</span><span class="hm-s">${s2.xpTot} XP · ${s2.repsTot} rep. · ${s2.msWin} hitos · ${s2.gain>=0?'+':''}${s2.gain} pp</span></button>`;}).join(''):''}`;
  }
  sheet.className='dash-sheet';
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">${isNew?'NUEVA TEMPORADA':'TEMPORADA'}</div><div class="ns-title" id="ns-title">${isNew?'Temporada':esc(se.name)}</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    ${thetaSeasonPending()?'<p class="guideRoute">Elegí el período y los objetivos que querés priorizar. Tu destino es el resultado que querés poder mostrar al cierre.</p>':''}
    <label class="ed-f"><span>Nombre</span><input id="se-name" maxlength="50" value="${esc(se.name)}"></label>
    <div class="ed-row"><label class="ed-f"><span>Inicio</span><input id="se-from" type="date" value="${esc(se.from)}"></label><label class="ed-f"><span>Fin</span><input id="se-to" type="date" value="${esc(se.to)}"></label></div>
    <label class="ed-f"><span>Mi destino al cierre</span><input id="se-destination" maxlength="140" value="${esc(se.destination||'')}" placeholder="Ej. Tener una canción lista para tocar"></label>
    <details class="pathDetails"><summary>Reparto del esfuerzo (%) · Opcional</summary>
    <div class="ed-row">${CAT_KEYS.slice(0,2).map(c=>`<label class="ed-f"><span>${CATS[c][0]}</span><input class="se-d" data-c="${c}" type="number" inputmode="numeric" min="0" max="100" value="${se.dist[c]}"></label>`).join('')}</div>
    <div class="ed-row">${CAT_KEYS.slice(2).map(c=>`<label class="ed-f"><span>${CATS[c][0]}</span><input class="se-d" data-c="${c}" type="number" inputmode="numeric" min="0" max="100" value="${se.dist[c]}"></label>`).join('')}</div>
    <p class="ns-note" style="margin-top:-6px">Son prioridades, no obligaciones: no hace falta que sumen 100.</p></details>
    <div class="dash-h" style="margin-top:6px"><span>Objetivos de la temporada</span></div>
    ${goals.map(g=>`<label class="ed-chk"><input type="checkbox" class="se-p" value="${esc(g.id)}" ${se.pri.includes(g.id)?'checked':''}> ${esc(g.name)}</label>`).join('')}
    <p class="ns-note">Solo se incluyen los objetivos marcados y sus hitos. Desmarcarlos conserva su historial en Road map.</p>
    <div class="ed-msg" id="ed-msg" role="alert"></div>
    <button class="ns-btn" id="se-save">${isNew?'Crear temporada':'Guardar cambios'}</button>
    ${bal}
    ${isNew?'':`<button type="button" class="ns-btn ghost" id="se-new" style="margin-top:14px">＋ Nueva temporada</button>${GSTATE.seasons.length>1?'<button type="button" class="ed-danger" id="se-del">Eliminar temporada</button>':''}`}`;
  const q=s=>sheet.querySelector(s);
  q('#ns-close').onclick=rmHide;
  const guided=thetaSeasonPending()&&curTab==='home'&&(!base||base.id===se.id)
  if(guided){
    const optional=q('.pathDetails')
    const lastGoal=[...sheet.querySelectorAll('.se-p')].at(-1)?.closest('label')
    if(optional&&lastGoal)lastGoal.nextElementSibling.after(optional)
    const selected=sheet.querySelector('.se-p:checked')
    if(!selected){
      const suggested=[...sheet.querySelectorAll('.se-p')].find(x=>x.value===rmArea)||q('.se-p')
      if(suggested)suggested.checked=true
    }
    q('#se-destination').classList.add('thetaPoint')
    const suggestDestination=()=>thetaSuggest(q('#se-destination'),thetaFor(areaOf(q('.se-p:checked')?.value)?.k||activeKeys()[0]).after)
    sheet.querySelectorAll('.se-p').forEach(el=>el.addEventListener('change',suggestDestination))
    suggestDestination()
    q('#se-save').textContent='Guardar y volver a Temporada'
    thetaDock(sheet)
  }
  q('#se-save').onclick=()=>{
    const name=q('#se-name').value.trim(),f=q('#se-from').value,t=q('#se-to').value,m=q('#ed-msg');
    if(!name){m.textContent='Poné un nombre a la temporada.';return;}
    if(!f||!t||t<f){m.textContent='Revisá las fechas: el fin no puede ser anterior al inicio.';return;}
    if(guided&&!sheet.querySelector('.se-p:checked')){m.textContent='Elegí al menos un objetivo de tu mapa para esta temporada.';return}
    const dist={};sheet.querySelectorAll('.se-d').forEach(i=>{dist[i.dataset.c]=Math.max(0,Math.min(100,Math.round(+i.value||0)));});
    const o=cur||{id:uid('s')};
    Object.assign(o,{name,destination:q('#se-destination').value.trim(),from:f,to:t,dist,pri:[...sheet.querySelectorAll('.se-p:checked')].map(c=>c.value)});
    if(!cur)GSTATE.seasons.push(o);
    if(guided)thetaJourneyPatch({seasonId:o.id,seasonTour:'start'})
    saveGoals();rmHide();rmRefresh()
    if(guided)queueMicrotask(()=>thetaSeePlan('goals'))
    showToast(name,0,isNew?'Temporada creada':'Temporada guardada');
  };
  sheet.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>rmOpenSeason(b.dataset.s));
  const nw=q('#se-new');if(nw)nw.onclick=()=>rmOpenSeason('new');
  const dl=q('#se-del');if(dl)armBtn(dl,'Tocar de nuevo: se elimina la temporada',()=>{GSTATE.seasons=GSTATE.seasons.filter(x=>x!==cur);saveGoals();rmHide();rmRefresh();});
  sheet.scrollTop=0;
}
function ensureSeason(){
  if(GSTATE.seasonInit)return;GSTATE.seasonInit=true;
  if(!GSTATE.seasons.length){const t=today();GSTATE.seasons.push({id:'s1',name:'Mi primera temporada',from:t,to:addDays(t,41),dist:{econ:25,acad:25,pers:25,intl:25},pri:[]});}
  saveGoals();
}

// ── Estética de ajedrez en el road map (v29) ─────────────
const Q_SYM={brilliant:'!!',great:'!',good:'!?'},Q_LBL={brilliant:'Brilliant',great:'Great',good:'Good'};
function msQual(m){
  if(m.count)return 'good';
  const g=areaOf(m.area),term=g&&!g.ms.some(x=>x.req.includes(m.id));
  return (m.w>=3||(term&&m.req.length))?'brilliant':'great';
}
function isSun(ds){return GSTATE.cfg.rest.on&&ds>=GSTATE.cfg.rest.from&&new Date(ds+'T12:00:00').getDay()===0;}
function chainOf(m){
  if(m.singleHabit)return [m];
  const g=areaOf(m.area),seen=new Set([m.id]),q=[m];
  while(q.length){const c=q.pop();g.ms.forEach(x=>{if(x.count&&!x.singleHabit&&!seen.has(x.id)&&(c.req.includes(x.id)||x.req.includes(c.id))){seen.add(x.id);q.push(x);}});}
  return g.ms.filter(x=>seen.has(x.id));
}
function chainDates(m){const s=new Set();chainOf(m).forEach(x=>(PSTATE.count[x.id]||[]).forEach(d=>s.add(d)));return s;}
function streakOf(set,ref){
  const td=ref||today();let d=td,n=0;
  if(!set.has(d))d=addDays(d,-1);
  while(true){if(set.has(d))n++;else if(!isSun(d))break;d=addDays(d,-1);if(n>800)break;}
  return n;
}
function bestStreak(set){
  const all=[...set].sort();if(!all.length)return 0;
  let best=0,run=0,x=all[0];const td=today();
  while(x<=td){if(set.has(x))run++;else if(!isSun(x))run=0;if(run>best)best=run;x=addDays(x,1);}
  return best;
}
let HAB_CHAIN={};
function habRoots(hid){return (HAB_CHAIN[hid]||[]).map(id=>PTASK[id]).filter(Boolean);}
function habChain(hid){
  if(isArch(hid))return null;
  const seen=new Set(),out=[];
  habRoots(hid).forEach(r=>chainOf(r).forEach(x=>{if(!seen.has(x.id)){seen.add(x.id);out.push(x);}}));
  return out.length?out:null;
}
function streakFor(m){const hid=habOfMs(m);if(hid){const h=HABITS.find(x=>x.id===hid);return calcStreak(D[hid].hist,h.f);}return streakOf(chainDates(m));}
function habOfMs(m){if(m?.linked&&PTASK[m.linked]?.count)m=PTASK[m.linked];for(const hid in HAB_CHAIN){const ch=habChain(hid);if(ch&&ch.some(x=>x.id===m.id))return hid;}return null;}
function linkedCounterIds(){const o=new Set(Array.isArray(PSTATE.habitCounters)?PSTATE.habitCounters:[]);for(const hid in HAB_CHAIN){const ch=habChain(hid);if(ch)ch.forEach(x=>o.add(x.id));}return o;}
function chainActiveMs(ch){return ch.find(x=>!rmIsDone(x)&&rmStatus(x)!=='lock')||null;}
function habMark(hid){
  const d=D[hid],h=HABITS.find(x=>x.id===hid),td=today();if(!d||d.hist.includes(td))return;
  d.hist.push(td);d.hist.sort();d.completedAt=Date.now();d.qualityLog[td]='good';
  d.best=Math.max(d.best||0,calcStreak(d.hist,h.f));d.prevStreak=calcStreak(d.hist,h.f);saveData(D);
}
function habUnmark(hid){const d=D[hid],td=today();if(!d)return;d.hist=d.hist.filter(x=>x!==td);d.completedAt=0;if(d.qualityLog[td])delete d.qualityLog[td];saveData(D);}
function habSyncFromChain(hid){
  const ch=habChain(hid);if(!ch)return;
  const td=today(),reps=ch.some(x=>(PSTATE.count[x.id]||[]).includes(td)),done=D[hid].hist.includes(td);
  if(reps&&!done){habMark(hid);habSyncToChain(hid,true);}else if(!reps&&done)habUnmark(hid);
}
function habSyncToChain(hid,on,td=today()){
  const ch=habChain(hid);if(!ch)return;
  if(on){
    if(ch.some(m=>PSTATE.count[m.id]?.includes(td)))return
    const c=chainActiveMs(ch)
    if(!c)return
    ;(PSTATE.count[c.id]??=[]).push(td)
    PSTATE.count[c.id].sort()
    if(td===today())counterReached(hid,c)
  }else ch.forEach(x=>{if(PSTATE.count[x.id])PSTATE.count[x.id]=PSTATE.count[x.id].filter(d=>d!==td);});
  savePlan();
}
// Completion is derived from the plan. Undo and goal edits need no second flag.
function counterPhase(hid){
  const ch=habChain(hid)
  if(!ch)return ''
  if(ch.every(rmIsDone))return 'done'
  return chainActiveMs(ch)?'':'waiting'
}
function counterNext(t){
  return areaOf(t.area)?.ms.find(m=>m.count&&m.req.includes(t.id)&&rmStatus(m)==='avail')
}
function extendCounter(hid,t,total){
  const g=areaOf(t.area),c=GSTATE.cust.find(h=>h.id===hid)
  if(!c||!g||g.archived||PTASK[t.id]!==t||habOfMs(t)!==hid||counterPhase(hid)!=='done'||!Number.isInteger(total)||total<1||total>99)return
  const stage=habChain(hid).length+1
  const title=c.name+' · '+stage
  const m={id:uid('m'),area:g.id,title,label:c.name.slice(0,13)+' · '+stage,desc:'',min:0,w:1,pri:t.pri||2,due:'',linked:'',locked:false,missions:[],count:total,unit:t.unit||['vez','veces'],req:[t.id],singleHabit:true}
  g.ms.push(m);c.roots.push(m.id);reindex();regHabit(c)
  try{db.setItem(GOALS_KEY,JSON.stringify(GSTATE))}
  catch{g.ms.pop();c.roots.pop();reindex();regHabit(c);return}
  saveGoals();syncCustomHabits()
  return m
}
function counterChoice(hid,t){
  if(!t||!hid||counterPhase(hid)!=='done'||document.body.classList.contains('practicing'))return
  const h=HABITS.find(x=>x.id===hid),g=areaOf(t.area)
  if(!h||!g||g.archived||document.getElementById('counterChoice')?.open)return
  const dlg=document.createElement('dialog')
  dlg.id='counterChoice';dlg.setAttribute('aria-labelledby','counterTitle')
  dlg.innerHTML=`<small>ROAD MAP · ${rmCount(t)}/${t.count}</small>
    <h2 id="counterTitle">¡Completaste ${esc(h.name)}!</h2>
    <p>El hábito sale de tu lista diaria. Podés verlo en Gestionar → Hábitos → Completados. Conservás tu historial.</p>
    <button class="ns-btn" type="button" id="endHabit" autofocus>Finalizar hábito</button>
    <button class="ed-add" type="button" id="beginNext">＋ Crear otro contador</button>
    <form hidden><label for="nextTotal">Repeticiones de la próxima etapa</label>
      <input id="nextTotal" type="number" inputmode="numeric" min="1" max="99" step="1" required value="${Math.min(99,t.count)}">
      <p>Seguís con el mismo hábito desde cero.${D[hid]?.hist.includes(today())?' Tu próxima marca cuenta desde mañana.':''}${g.ms.every(rmIsDone)?' El objetivo volverá a estar pendiente.':''}</p>
      <button class="ns-btn" type="submit">Empezar nueva etapa</button><p role="alert"></p>
    </form>`
  document.body.appendChild(dlg)
  const q=s=>dlg.querySelector(s)
  dlg.onclose=()=>dlg.remove()
  q('#endHabit').onclick=()=>dlg.close()
  q('#beginNext').onclick=()=>{q('#beginNext').hidden=true;q('form').hidden=false;q('input').focus();q('input').select()}
  q('form').onsubmit=e=>{
    e.preventDefault()
    const m=extendCounter(hid,t,Number(q('input').value))
    if(!m){q('[role=alert]').textContent='No se pudo guardar la etapa. Revisá el contador e intentá de nuevo.';return}
    dlg.close()
    if(rmSheet?.habs&&manager){manager.view='active';manager.search='';showManager()}
    else if(rmSheet?.id===t.id)rmSheet.id=m.id
    rmRefresh()
    showToast(h.name,0,'Nueva etapa · 0/'+m.count)
  }
  dlg.showModal()
}
function counterReached(hid,t){
  if(!t||!rmIsDone(t)||typeof document==='undefined'||document.body.classList.contains('practicing'))return
  queueMicrotask(()=>{
    if(PTASK[t.id]!==t||!rmIsDone(t)||habOfMs(t)!==hid||document.body.classList.contains('practicing'))return
    const next=chainActiveMs(habChain(hid))||counterNext(t)
    if(next)showToast('¡Nueva etapa desbloqueada!',0,next.title+' · '+rmCount(next)+'/'+next.count)
    else if(counterPhase(hid)==='done')counterChoice(hid,t)
    else showToast(t.title,0,'Etapa completada. La siguiente espera sus requisitos.')
  })
}
function counterHistory(){
 const done=[],waiting=[]
 for(const h of HABITS){
   const phase=counterPhase(h.id)
   if(!phase)continue
   const chain=habChain(h.id),t=phase==='done'?chain.at(-1):chain.find(x=>!rmIsDone(x))
   const list=phase==='done'?done:waiting
   list.push(`<button type="button" class="hm-row" data-counter-history="${esc(t.id)}"><span>${esc(h.name)}</span><span>${rmCount(t)}/${t.count} ›</span></button>`)
 }
 return [[done,'Completados'],[waiting,'Esperando requisitos']].map(([list,title])=>list.length?`<details class="moreSettings"><summary>${title} · ${list.length}</summary>${list.join('')}</details>`:'').join('')
}

function habLinkTxt(hid){const ch=habChain(hid);if(!ch)return '';const c=chainActiveMs(ch)||ch[ch.length-1];return ' · Road map: '+c.label+' '+rmCount(c)+'/'+c.count;}
// Todo contador del road map tiene su hábito (los que no están en el catálogo se crean solos)
function regHabit(c){
  if(suppressed(c.id))return;
  const rule=rulesAt(c.id,today());if(rule)c.f=rule.f
  const h=HABITS.find(x=>x.id===c.id);
  if(h){h.name=c.name;h.k=c.k;h.f=c.f;}else HABITS.push({id:c.id,name:c.name,k:c.k,f:c.f,dyn:true});
  HAB_CHAIN[c.id]=c.roots||[];
  if(!D[c.id])D[c.id]={hist:[],best:0,completedAt:0,blunderLog:{},qualityLog:{}};
  D[c.id].qualityLog=D[c.id].qualityLog||{};D[c.id].blunderLog=D[c.id].blunderLog||{};
  PENALTIES[c.id]=l=>c.pen?`${c.pen}${l>1?' (×'+l+')':''}`:`${l} ${l>1?'sesiones extra':'sesión extra'} de ${c.name}`;
}
// Each explicit counter has its own habit. Older multi-stage chains stay together.
function reconcileCounters(td){
  let changed=false,plan=false
  const owners=new Set()
  const members=r=>chainOf(r).map(m=>m.id)
  const goalOf=id=>GSTATE.goals.find(g=>g.id===id)
  const participants=[...GSTATE.cust,...habitBin().map(x=>x.c)]
  for(const c of participants){
    const meta=habMeta(c.id)
    if(!Array.isArray(c.parkedCounters)&&c.parkedCounters)delete c.parkedCounters
    let roots=c.roots.map(id=>PTASK[id]).filter(m=>m?.count)
    if(roots.length!==c.roots.length){
      if(!roots.length){meta.goal='';delete c.guideCounter}
      c.roots=roots.map(m=>m.id);changed=true
    }
    if(roots.length&&!meta.goal&&!c.boundGoal){meta.goal=roots[0].area;changed=true}
    // A detached counter is kept with the habit, including its editable target.
    // Its dated repetitions stay under their original plan key.
    const archived=isArch(c.id)
    if(roots.length&&(archived||c.boundGoal!==undefined&&meta.goal!==c.boundGoal)){
      const ids=new Set(roots.flatMap(members))
      for(const g of GSTATE.goals){
        const items=g.ms.filter(m=>ids.has(m.id))
        if(!items.length)continue
        const deps=GSTATE.goals.flatMap(a=>a.ms).filter(m=>!ids.has(m.id)&&m.req.some(id=>ids.has(id))).map(m=>[m.id,m.req.filter(id=>ids.has(id))])
        ;(c.parkedCounters??=[]).push({goal:g.id,items,deps,roots:c.roots.filter(id=>items.some(m=>m.id===id))})
        g.ms=g.ms.filter(m=>!ids.has(m.id))
      }
      roots=[];c.roots=[];delete c.guideCounter;delete c.boundGoal
      reindex();changed=true
    }
    if(archived)continue
    if(roots.length){
      if(!roots.some(m=>m.area===meta.goal)){meta.goal=roots[0].area;changed=true}
      if(c.boundGoal!==meta.goal){c.boundGoal=meta.goal;changed=true}
      for(const r of roots){
        for(const id of members(r))owners.add(id)
        if(r.autoName&&r.title===r.autoName&&r.title!==c.name){
          r.title=r.autoName=c.name;r.label=c.name.slice(0,18);changed=true
        }
      }
    }
  }
  for(const c of GSTATE.cust){
    const meta=habMeta(c.id)
    const g=goalOf(meta.goal)
    if(!g||g.archived||isArch(c.id)||c.roots.length)continue
    const idx=c.parkedCounters?.findIndex(p=>p?.goal===g.id&&Array.isArray(p.items)&&Array.isArray(p.roots)&&Array.isArray(p.deps))
    if(idx>=0){
      const [p]=c.parkedCounters.splice(idx,1)
      g.ms.push(...p.items);c.roots=p.roots
      reindex()
      for(const [id,refs] of p.deps){
        const child=PTASK[id]
        if(child)for(const ref of refs)if(PTASK[ref]&&!child.req.includes(ref)&&!dependsOn(PTASK[ref],child))child.req.push(ref)
      }
    }else{
      const matches=g.ms.filter(m=>m.count&&!m.locked&&!m.linked&&!owners.has(m.id)&&m.title.trim().toLowerCase()===c.name.trim().toLowerCase())
      let r=matches.length===1?matches[0]:null
      if(!r){
        const id=uid('m')
        r={id,area:g.id,title:c.name,autoName:c.name,label:c.name.slice(0,18),w:1,pri:2,desc:'',due:'',min:0,linked:'',locked:false,req:[],missions:[],unit:['vez','veces'],count:FREQ_NUM[rulesAt(c.id,td)?.f||c.f]||7,singleHabit:true}
        g.ms.push(r);PTASK[id]=r
      }
      c.roots=[r.id]
    }
    c.boundGoal=g.id
    for(const id of c.roots){
      const r=PTASK[id],chain=chainOf(r)
      chain.forEach(x=>owners.add(x.id))
      if(D[c.id]?.hist.includes(td)&&!chain.some(x=>PSTATE.count[x.id]?.includes(td))){
        const target=chainActiveMs(chain)
        if(target){(PSTATE.count[target.id]??=[]).push(td);plan=true}
      }
    }
    changed=true
  }
  if(plan)savePlan()
  return changed
}

function syncCustomHabits(){
  if(syncCustomHabits.busy)return;syncCustomHabits.busy=true;
  try{
    let ch=false;const td=today();
    const reg=regHabit;
    ch=reconcileCounters(td)
    for(const hid of Object.keys(HAB_CHAIN))if(!GSTATE.cust.some(c=>c.id===hid))delete HAB_CHAIN[hid]
    GSTATE.cust.forEach(reg);
    const covered=new Set();
    for(const c of [...habitBin().map(x=>x.c),...hiddenHabits()]){
      for(const r of c.roots||[])if(PTASK[r])chainOf(PTASK[r]).forEach(x=>covered.add(x.id))
    }
    Object.keys(HAB_CHAIN).forEach(hid=>(HAB_CHAIN[hid]||[]).forEach(r=>{const m=PTASK[r];if(m)chainOf(m).forEach(x=>covered.add(x.id));}));
    activeGoals().forEach(g=>g.ms.forEach(m=>{
      if(!m.count||(m.linked&&PTASK[m.linked]?.count)||covered.has(m.id))return;
      const chn=chainOf(m);chn.forEach(x=>covered.add(x.id));
      const root=chn.find(x=>!x.req.some(r=>chn.some(y=>y.id===r)))||chn[0];
      if(suppressed('cx_'+root.id))return;
      const previous=GSTATE.cust.find(h=>h.id==='cx_'+root.id)
      if(previous&&!previous.roots.length&&!habMeta(previous.id).goal&&!isArch(previous.id)){
        previous.roots=[root.id];previous.boundGoal=g.id;habMeta(previous.id).goal=g.id;reg(previous);ch=true;return
      }
      const c={id:previous?uid('h_'):'cx_'+root.id,boundGoal:g.id,name:(root.title||root.label).replace(/\s+(I|II|III)$/,'')||root.title,k:g.k,f:root.count>=20?'Diario':'4x/sem',roots:[root.id]};
      GSTATE.cust.push(c);reg(c);
      const hm=habMeta(c.id);hm.kind='linked';hm.goal=g.id;
      const d=D[c.id],ds=new Set();chn.forEach(x=>(PSTATE.count[x.id]||[]).forEach(e=>ds.add(e)));
      ds.forEach(e=>{if(!d.hist.includes(e)){d.hist.push(e);d.qualityLog[e]='good';}});d.hist.sort();
      d.prevStreak=calcStreak(d.hist,c.f);d.best=Math.max(d.best||0,d.prevStreak);ch=true;
    }));
    GSTATE.cust.forEach(c=>{if(c.roots.length&&c.roots.every(r=>!PTASK[r])){const hm=habMeta(c.id);if(!hm.arch){hm.arch={on:td,to:'El contador ya no existe'};ch=true;}}});
    const paired=new Set(Array.isArray(PSTATE.habitCounters)?PSTATE.habitCounters:[])
    for(const c of GSTATE.cust)for(const r of habRoots(c.id))for(const m of chainOf(r))paired.add(m.id)
    if(paired.size!==(PSTATE.habitCounters||[]).length){
      PSTATE.habitCounters=[...paired];savePlan()
    }
    if(ch){saveData(D);saveGoals()}
  }finally{syncCustomHabits.busy=false;}
}
function habPlus(id,confirmed=false){
  const t=PTASK[id];if(!t||!t.count||rmCount(t)>=t.count)return;
  if(!confirmed)return checkEntry(t.title,()=>habPlus(id,true),thetaHitKind(t))
  const k=areaOf(t.area).k,before=xpReader()(k);if(rmCountAdd(id,1)===false)return;
  const n=rmCount(t);
  xpFeedback(k,before,n>=t.count?'¡Hito cumplido!':t.label,streakFor(t),'good',n+'/'+t.count);
  rmRefresh();
}
function habCardHTML(list,title){
  if(!list.length)return '';
  return `<div class="hm-card habcard"><div class="dash-h"><span>${title||'Hábitos'}</span><span style="text-transform:none;letter-spacing:0">+${dMult()} Discipline XP por repetición</span></div>`+list.map(m=>{
    const n=rmCount(m),st=rmStatus(m),u=m.unit||['vez','veces'],g=areaOf(m.area);
    return `<div class="hab-row${st==='lock'?' lock':''}"><button type="button" class="hab-info" data-open="${esc(m.id)}"><span class="hab-t">${esc(cleanIcon(GSTATE.hab[habOfMs(m)]?.icon))} ${esc(m.title)}</span><small>${esc(g?g.name:'')} · ${n}/${m.count} ${esc(m.count===1?u[0]:u[1])}${st==='lock'?' · bloqueado':''}${(()=>{const k=st==='lock'?0:streakFor(m);return k>=2?' · <b class="stk">racha '+k+' d</b>':'';})()}</small><div class="rm-bar" style="--ik:var(--q-good);margin:5px 0 0"><i style="width:${Math.round(rmFrac(m)*100)}%"></i></div></button>${st==='done'?'<span class="q-badge q-good">!?</span>':`<button type="button" class="hab-plus" ${st==="lock"||habChain(habOfMs(m))?.some(x=>PSTATE.count[x.id]?.includes(today()))?"disabled":""} data-plus="${esc(m.id)}" aria-label="Sumar una repetición: ${esc(m.title)}">${PSTATE.count[m.id]?.includes(today())?"✓":"+1"}</button>`}</div>`;
  }).join('')+`</div>`;
}
function wireHabCard(host){
  host.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>habPlus(b.dataset.plus));
  host.querySelectorAll('.hab-info[data-open]').forEach(b=>b.onclick=()=>rmOpenSheet(b.dataset.open));
}
// ── Exportar próximas acciones (Notion) ──────────────────
let expOpt={n:5,mis:true,min:true};
function exportMarkdown(){
  const se=seasonNow(),td=today(),L=nextActions(60,false).slice(0,expOpt.n);
  let o='## Próximas acciones · IDENTITY ('+fmtShort(td)+')\n';
  if(se)o+='Temporada: '+se.name+' ('+fmtShort(se.from)+' → '+fmtShort(se.to)+')\n';
  o+='\n';
  if(!L.length)return o+'_No hay hitos disponibles._\n';
  L.forEach(x=>{
    o+='- [ ] '+x.m.title+' — '+x.g.name+(expOpt.min&&x.m.min?' · ~'+x.m.min+' min':'')+(x.m.due||x.g.due?' · límite '+fmtShort(x.m.due||x.g.due):'')+'\n';
    if(expOpt.mis)x.m.missions.filter(q=>!PSTATE.mis[q.id]).forEach(q=>{o+='  - [ ] '+q.t+'\n';});
  });
  return o;
}
function copyText(txt,cb){
  const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();cb(ok);};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>cb(true),fb);else fb();
}
function rmOpenExport(){rmSheet={exp:true};rmRenderSheet();rmShow();}
function rmRenderExport(sheet){
  sheet.className='dash-sheet';
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">NOTION</div><div class="ns-title" id="ns-title">Exportar próximas acciones</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    <p class="ns-desc">Copiá la lista y pegala en tu página semanal de Notion: se convierte en to-dos. IDENTITY marca la dirección; la planificación fina queda en Notion y los bloques en Calendar.</p>
    <div class="ed-row"><label class="ed-f"><span>Cantidad</span><select id="ex-n">${[3,5,8,12].map(n=>`<option value="${n}"${n===expOpt.n?' selected':''}>${n} acciones</option>`).join('')}</select></label></div>
    <label class="ed-chk"><input type="checkbox" id="ex-mis" ${expOpt.mis?'checked':''}> Incluir misiones pendientes</label>
    <label class="ed-chk"><input type="checkbox" id="ex-min" ${expOpt.min?'checked':''}> Incluir tiempo estimado y fecha</label>
    <textarea class="ns-evid" id="ex-txt" readonly aria-label="Lista en formato Markdown" style="min-height:190px;font-family:monospace;font-size:12px">${esc(exportMarkdown())}</textarea>
    <div class="ed-msg" id="ed-msg" role="alert" style="color:var(--up)"></div>
    <button class="ns-btn" id="ex-copy">Copiar para Notion</button>`;
  const q=s=>sheet.querySelector(s),upd=()=>{expOpt={n:+q('#ex-n').value,mis:q('#ex-mis').checked,min:q('#ex-min').checked};q('#ex-txt').value=exportMarkdown();};
  q('#ns-close').onclick=rmHide;
  ['#ex-n','#ex-mis','#ex-min'].forEach(s=>q(s).onchange=upd);
  q('#ex-copy').onclick=()=>{upd();copyText(q('#ex-txt').value,ok=>{q('#ed-msg').textContent=ok?'Copiado. Pegalo en Notion.':'No se pudo copiar: tocá el texto, seleccionalo y copialo.';if(!ok)q('#ex-txt').select();});};
}
// ── Estadísticas ─────────────────────────────────────────
function activityDates(){
  const s=new Set();
  Object.keys(PSTATE.done).forEach(k=>{const v=PSTATE.done[k];if(v&&v.d)s.add(v.d);});
  Object.keys(PSTATE.count).forEach(id=>PSTATE.count[id].forEach(d=>s.add(d)));
  Object.keys(PSTATE.mis).forEach(id=>{if(PSTATE.mis[id])s.add(PSTATE.mis[id]);});
  HABITS.forEach(h=>(D[h.id]&&D[h.id].hist||[]).forEach(d=>s.add(d)));
  return s;
}
function streaks(){
  const s=activityDates(),td=today();
  let cur=0,d=td;
  if(!s.has(d)&&!isSun(d))d=addDays(d,-1);
  while(true){if(s.has(d))cur++;else if(!isSun(d))break;d=addDays(d,-1);if(cur>400)break;}
  let best=0,run=0;const all=[...s].sort();
  if(all.length){let x=all[0];while(x<=td){if(s.has(x))run++;else if(!isSun(x))run=0;if(run>best)best=run;x=addDays(x,1);}}
  return{cur,best,d30:dateRange(addDays(td,-29),td).filter(x=>s.has(x)).length};
}
function qualCounts(){
  const o={brilliant:0,great:0,good:0,meta:activeGoals().filter(g=>g.ms.length&&g.ms.every(rmIsDone)).length};
  GSTATE.goals.forEach(g=>g.ms.forEach(m=>{if(m.locked||m.linked)return;if(m.count){o.good+=rmCount(m);}else if(rmIsDone(m))o[msQual(m)]++;}));
  return o;
}
function hitDates(){
 const dates=new Map()
 for(const m of Object.values(PTASK)){
   if(m.locked)continue
   const key=planKey(m)
   const d=m.count?[...(PSTATE.count[m.id]||[])].sort()[m.count-1]:PSTATE.done[key]?.d
   if(d)dates.set(key,d)
 }
 return [...dates.values()]
}
function renderStats(){
  const host=document.getElementById('tab-stats'),td=today();
  const xp=xpSum(),lv=xpLevel(xp),dis=disciplineTotal(),sk=streaks(),qc=qualCounts();
  const act=activeGoals(),allMs=act.reduce((s,g)=>s+g.ms.length,0),doneMs=act.reduce((s,g)=>s+g.ms.filter(rmIsDone).length,0);
  const reps=practiceCount(td);
  const readStats=xpReader(),dates=dateRange(addDays(td,-59),td)
  const series=activeKeys().map(k=>({name:ID_CFG[k].label,color:'var(--'+k+'-text)',values:dates.map(d=>readStats(k,d).total)}))
  let html=`<section class="statsTop"><div class="dash-h"><span>Esfuerzo acumulado</span><span>60 días</span></div>
    <strong class="totalXP">${xpBalance(readStats,td).total} XP</strong>
    <div class="trendPlot"><div class="chart-host" id="st-chart" style="--ik:var(--text)" tabindex="0" role="img" aria-label="XP acumulada total y por identidad durante 60 días"></div>
    <div class="trendLabels"><span>Total</span>${series.map(row=>`<span style="color:${row.color}">${esc(row.name)}</span>`).join('')}</div></div>
    <div class="dash-note">Progress XP + Discipline XP · Tocá el gráfico para comparar.</div>
    <div class="dash-tiles">
    <div class="tile"><div class="tile-l">Progress XP</div><div class="tile-v">${xp}</div><div class="tile-s">Nivel ${lv.n}</div></div>
    <div class="tile"><div class="tile-l">Discipline XP</div><div class="tile-v">${dis}</div><div class="tile-s">${reps} ${reps===1?'registro':'registros'}</div></div>
    <div class="tile"><div class="tile-l">Hitos</div><div class="tile-v">${doneMs}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${allMs}</span></div><div class="tile-s">${rmTotalPct()}% del plan</div></div>
    <div class="tile"><div class="tile-l">Racha de actividad</div><div class="tile-v">${sk.cur}<span style="font-size:13px;color:var(--muted2);font-weight:500"> d</span></div><div class="tile-s">mejor ${sk.best} · domingos no cortan</div></div></div>
    </section>${balanceHTML(td)}<div class="hm-card"><div class="dash-h"><span>Calidad de jugadas</span></div>
      <div class="qrow"><span class="q-badge q-brilliant">!!</span><span>Brilliant · hitos cercanos a la meta</span><b>${qc.brilliant}</b></div>
      <div class="qrow"><span class="q-badge q-brilliant big">!!</span><span>Brilliant grande · metas alcanzadas</span><b>${qc.meta}</b></div>
      <div class="qrow"><span class="q-badge q-great">!</span><span>Great · hitos completados</span><b>${qc.great}</b></div>
      <div class="qrow"><span class="q-badge q-good">!?</span><span>Good · repeticiones de hábitos</span><b>${qc.good}</b></div></div>
`;
  // semanas
  const mon=weekMonday(td),wk=[];
  for(let i=7;i>=0;i--){const f=addDays(mon,-7*i),t=addDays(f,6);
    let h=0;GSTATE.goals.forEach(g=>g.ms.forEach(m=>{const dd=doneDateOf(m);if(dd&&dd>=f&&dd<=t&&!m.linked&&!m.count)h++;}));
    wk.push({f,h,r:repsUpTo(t)-repsUpTo(addDays(f,-1)),x:xpSum(e=>e.d>=f&&e.d<=t)});}
  const mx=Math.max(1,...wk.map(w=>w.x));
  html+=`<div class="hm-card"><div class="dash-h"><span>Últimas 8 semanas</span></div>`+wk.map(w=>`<div class="wkrow"><span>${fmtShort(w.f)}</span><div class="rm-bar" style="--ik:var(--gold);margin:0"><i style="width:${Math.round(w.x/mx*100)}%"></i></div><small>${w.x} XP · ${w.h} hitos · ${w.r} rep.</small></div>`).join('')+`</div>`;
  const seenC=new Set(),chains=[];
  GSTATE.goals.forEach(g=>{if(g.archived)return;g.ms.forEach(m=>{if(!m.count||m.locked||seenC.has(m.id))return;const ch=chainOf(m);ch.forEach(x=>seenC.add(x.id));const ds=chainDates(m);if(!ds.size)return;const hh=habOfMs(m);chains.push({name:hh?HABITS.find(x=>x.id===hh).name:(ch.length>1?ch[0].label.replace(/\s+(I|II|III)$/,''):m.label),g:g.name,cur:streakFor(m),best:hh?Math.max(D[hh].best||0,bestStreak(ds)):bestStreak(ds)});});});
  chains.sort((a,b)=>b.cur-a.cur||b.best-a.best);
  html+=`<div class="hm-card"><div class="dash-h"><span>Rachas de hábitos</span><span style="text-transform:none;letter-spacing:0">domingos libres no cortan</span></div>`+(chains.length?chains.map(c=>`<div class="ns-hist"><span>${esc(c.name)} <small style="color:var(--muted2)">· ${esc(c.g)}</small></span><b>${c.cur} d <small style="color:var(--muted2);font-weight:400">mejor ${c.best}</small></b></div>`).join(''):'<p class="ns-note">Cuando sumes repeticiones, acá aparece la racha de cada hábito.</p>')+`</div>`;
  // por objetivo
  const dg=act.filter(g=>g.ms.length).map(diagOf);
  html+=`<div class="hm-card"><div class="dash-h"><span>Por objetivo</span></div>`+dg.map(i=>{
    const g=i.g,x=xpSum(e=>e.g===g.id),rp=g.ms.reduce((s,m)=>s+rmCount(m),0),dn=g.ms.filter(rmIsDone).length;
    return `<button type="button" class="hm-row" data-g="${esc(g.id)}"><span class="hm-t"><span class="rm-dot" style="--ik:var(--${g.k}-fill)"></span>${esc(g.name)}</span><span class="hm-s ${i.st}">${DIAG[i.st][0]}</span><span class="hm-d">${i.pct}% · ${dn}/${g.ms.length} hitos · ${x} XP · ${rp} rep. · ${i.days} d activos (14 d)</span><div class="rm-bar ${g.k}" style="margin:6px 0 0"><i style="width:${i.pct}%"></i></div></button>`;}).join('')+`</div>`;
  // temporada
  const se=seasonNow();
  if(se){const st=seasonStats(se),sh=seasonShares(se);
    html+=`<div class="hm-card"><div class="dash-h"><span>${esc(se.name)}</span><button type="button" class="hm-link" id="st-season">Detalle</button></div>`+CAT_KEYS.map(c=>{const a=st.tot?Math.round(st.eff[c]/st.tot*100):0,t=Math.round(sh[c]*100);return `<div class="dist"><div class="dist-l"><span>${CATS[c][1]}</span><span>${a}% <small>de ${t}%</small></span></div><div class="dist-b"><i style="width:${a}%"></i><b style="left:${t}%"></b></div></div>`;}).join('')+`<div class="ns-hist"><span>Hitos completados en la temporada</span><b>${st.msWin}</b></div><div class="ns-hist"><span>Avance del plan</span><b>${st.gain>=0?'+':''}${st.gain} pp</b></div></div>`;}
  // identidades
  host.innerHTML=html;
  host.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>goRoadmap(b.dataset.g));
  const ss=host.querySelector('#st-season');if(ss)ss.onclick=()=>rmOpenSeason(se.id);
  const vals=dates.map(d=>xpBalance(readStats,d).total)
  drawLine(host.querySelector('#st-chart'),dates,vals,i=>[(i===0?'Inicio de la ventana':sgn(vals[i]-vals[i-1])+' XP ese día'),...series.map(r=>r.name+' '+r.values[i])].join(' · '),null,' XP',null,series);
}
// ── Revisión semanal ─────────────────────────────────────
function weekGoalStats(g,f,t){
  let h=0,r=0;g.ms.forEach(m=>{const dd=doneDateOf(m);if(dd&&dd>=f&&dd<=t&&!m.linked&&!m.count)h++;(PSTATE.count[m.id]||[]).forEach(d=>{if(d>=f&&d<=t)r++;});});
  return{h,r,days:goalActiveDays(g,f,t),practice:practiceDays(g,f,t)};
}
function reviewHTML(mon){
  const sun=addDays(mon,6),td=today(),end=sun<td?sun:td,se=seasonNow();
  const rv=(GSTATE.reviews[mon])||{};
  const rows=activeGoals().filter(g=>g.ms.length||goalSupport(g).length).map(g=>{const s=weekGoalStats(g,mon,end);return {g,s};});
  const still=rows.filter(x=>se&&se.pri.includes(x.g.id)&&!x.s.h&&!x.s.r&&!x.s.days&&!x.s.practice).map(x=>x.g.name);
  const nx=nextActions(5,false,mon);
  return `<div class="hm-card"><div class="dash-h"><span>Revisión de la semana</span></div>
    ${rows.length?`<details class="reviewGoals"><summary>Detalle por objetivo · ${rows.length}</summary>
    ${rows.map(x=>`<button type="button" class="hm-row" data-g="${esc(x.g.id)}"><span class="hm-t"><span class="rm-dot" style="--ik:var(--${x.g.k}-fill)"></span>${esc(x.g.name)}</span><span class="hm-s">${x.s.h?'Hitos logrados':x.s.r||x.s.days?'En marcha':x.s.practice?'Práctica registrada':'Sin registro'}</span><span class="hm-d">${x.s.h} hito${x.s.h===1?'':'s'} · ${x.s.r} ${x.s.r===1?'repetición':'repeticiones'} · ${x.s.days} d en el mapa${goalSupport(x.g).length?' · '+x.s.practice+' d de práctica':''}</span></button>`).join('')||'<p class="ns-note">Agregá un hito o vinculá un hábito para revisar tu avance.</p>'}
    </details>`:''}
    ${still.length?`<p class="ns-warn" style="margin-top:10px">Prioritarios sin movimiento esta semana: ${still.map(esc).join(', ')}. ¿Cambia la estrategia o falta constancia?</p>`:`<p class="ns-note">${rows.length?rows.filter(x=>x.s.days||x.s.practice||x.s.r||x.s.h).length+' de '+rows.length+' objetivos con actividad esta semana.':'Todavía no hay objetivos con hitos o hábitos vinculados.'}</p>`}
    ${plHTML(mon)}
    ${snHTML(mon)}
    <div class="dash-h" style="margin-top:14px"><span>Reflexión</span></div>
    <label class="ed-f"><span>¿Qué resultado logré y qué hábito me ayudó?</span><textarea class="ns-evid rv" data-f="won" maxlength="600">${esc(rv.won||'')}</textarea></label>
    <label class="ed-f"><span>¿Qué ajusto?</span><textarea class="ns-evid rv" data-f="adj" maxlength="600">${esc(rv.adj||'')}</textarea></label>
    <label class="ed-f"><span>Próximo hito y hábito que voy a sostener</span><textarea class="ns-evid rv" data-f="focus" maxlength="600">${esc(rv.focus||'')}</textarea></label>
    <div class="dash-h" style="margin-top:14px"><span>Compartir</span><span style="display:flex;gap:12px;justify-content:flex-end"><button type="button" class="hm-link" id="rv-cs">Copiar mi estado</button><button type="button" class="hm-link" id="rv-exp">Notion</button></span></div>
    <details class="nextList"><summary>Próximas acciones</summary>${nx.length?nx.map(x=>`<button type="button" class="hm-row" data-m="${esc(x.m.id)}"><span class="hm-t">${esc(x.m.title)}</span><span class="hm-s">${esc(x.g.name)}</span><span class="hm-d">${esc(x.label)}${x.m.min?' · ~'+x.m.min+' min':''}</span></button>`).join(''):'<p class="ns-note">No hay hitos disponibles.</p>'}</details></div>`;
}

// ── Editor de objetivo ───────────────────────────────────
function firstStepsHTML(){
  return `<section class="goalSteps" aria-label="Primeros hitos">
    <div id="ed-steps" hidden>
      <p class="ns-note">Un hito es un avance concreto hacia tu objetivo. Si querés correr 5 km, el primero podría ser correr 1 km sin parar.</p>
      <div id="ed-steps-list"></div>
      <label class="ed-chk" id="ed-order" hidden><input type="checkbox" id="ed-sequential">Desbloquear cada hito al completar el anterior</label>
      <div id="ed-steps-error" role="alert"></div>
    </div>
    <button type="button" class="ed-add" id="ed-add-step" aria-controls="ed-steps">＋ Agregar un hito</button>
  </section>`
}
function wireFirstSteps(sheet,refresh){
  const q=id=>sheet.querySelector('#'+id)
  const rows=[],add=q('ed-add-step'),notice=q('ed-steps-error')
  const clear=()=>{notice.textContent=''}
  function update(){
    clear()
    q('ed-steps').hidden=!rows.length
    q('ed-order').hidden=rows.length<2
    if(rows.length<2)q('ed-sequential').checked=false
    rows.forEach(({row,remove},i)=>{
      row.querySelector('span').textContent='Hito '+(i+1)
      remove.setAttribute('aria-label','Quitar hito '+(i+1))
      row.querySelector('details summary').setAttribute('aria-label','Prioridad y fecha del hito '+(i+1))
    })
    add.textContent=rows.length?'＋ Agregar otro hito':'＋ Agregar un hito'
    refresh()
  }
  add.onclick=()=>{
    const row=document.createElement('div')
    row.className='goalStep'
    row.innerHTML=`<div class="stepTitle"><label class="ed-f"><span></span>
      <input type="text" maxlength="100" placeholder="Ej. Correr 1 km sin parar" aria-describedby="ed-steps-error"></label>
      <button type="button" class="ed-add">Quitar</button></div>
      <details><summary>Prioridad y fecha · Opcional</summary>
        <div class="ed-row"><label class="ed-f"><span>Prioridad</span><select><option value="1">Alta</option><option value="2" selected>Media</option><option value="3">Baja</option></select></label>
        <label class="ed-f"><span>Fecha límite</span><input type="date"></label></div>
      </details>`
    const input=row.querySelector('input'),remove=row.querySelector('button')
    const item={row,input,remove}
    input.oninput=()=>{input.removeAttribute('aria-invalid');clear()}
    remove.onclick=()=>{
      const index=rows.indexOf(item)
      if(index<0)return
      rows.splice(index,1);row.remove();update()
      ;(rows[index]?.input||rows[index-1]?.input||add).focus()
    }
    rows.push(item)
    q('ed-steps-list').appendChild(row)
    if(realGuide()){
      const ex=thetaExample(sheet.querySelector('#ed-k [aria-pressed=true]')?.textContent||q('ed-identity')?.value)
      input.placeholder='Ej. '+(rows.length===1?ex.step:rows.length===2?ex.parallel:ex.after)
    }
    update();input.focus()
  }
  return ()=>{
    const list=[]
    for(const {row,input} of rows){
      const title=input.value.trim()
      if(!title||title.length>100){
        notice.textContent='Escribí el título del hito '+(list.length+1)+' o quitalo para continuar.'
        input.setAttribute('aria-invalid','true');input.focus()
        return null
      }
      const date=row.querySelector('input[type=date]')
      if(!date.checkValidity()){
        row.querySelector('details').open=true
        date.reportValidity();return null
      }
      const previous=list.at(-1)
      list.push({id:uid('m'),title,label:title.slice(0,18),desc:'',w:1,pri:+row.querySelector('select').value,
        due:date.value||'',req:previous&&q('ed-sequential').checked?[previous.id]:[],
        count:0,unit:null,locked:false,missions:[],min:0,linked:''})
    }
    return list
  }
}
function rmRenderEdGoal(sheet){
  const isNew=!rmSheet.id,se=seasonNow();
  const g=isNew?{name:'',k:(realGuide()&&activeHabits().find(x=>x.id===readJourney().firstHabit)?.k)||activeKeys()[0],goal:'',ctx:'',prio:2,due:'',archived:false,ms:[]}:areaOf(rmSheet.id);
  if(!g){rmHide();return;}
  const identity=identityChoice('ed',g.k,isNew)
  sheet.className='dash-sheet '+g.k;
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">${isNew?'NUEVO OBJETIVO':'EDITAR OBJETIVO'}</div><div class="ns-title" id="ns-title">${isNew?'Objetivo':esc(g.name)}</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    ${isNew?realHint('Pensá en un logro que te entusiasme y merezca varias etapas. ¿Qué te daría orgullo haber conseguido dentro de unos meses?'):''}
    <label class="ed-f"><span>Nombre</span><input id="ed-name" maxlength="60" value="${esc(g.name)}" placeholder="Ej. Publicar mi primer libro"></label>
    ${identity.html}
    ${goalDetails(g,se,isNew)}
    ${isNew?firstStepsHTML()+goalHabitForm():''}
    <div class="ed-msg" id="ed-msg" role="alert"></div>
    <button class="ns-btn" id="ed-save">${isNew?'Crear objetivo':'Guardar cambios'}</button>
    ${isNew?'':`<button type="button" class="ed-danger" id="ed-arch">${g.archived?'Restaurar objetivo':'Archivar objetivo'}</button>
    <button type="button" class="ed-danger" id="ed-del">Eliminar objetivo</button>`}`;
  sheet.querySelector('#ns-close').onclick=rmHide;
  thetaDock(sheet)
  const inlineHabit=isNew?wireGoalHabit(sheet,identity):null
  const readSteps=isNew?wireFirstSteps(sheet,inlineHabit.refresh):null
  identity.bind(sheet,inlineHabit?.refresh)
  if(isNew)thetaExtra(sheet,sheet.querySelector('#ed-season')?.closest('label')||sheet.querySelector('#ed-goal').closest('details'),sheet.querySelector('#ed-new-habit'),'Fecha, primeros hitos y hábito asociado')
  sheet.querySelector('#ed-save').onclick=()=>{
    const name=sheet.querySelector('#ed-name').value.trim();
    if(!name){sheet.querySelector('#ed-msg').textContent='Poné un nombre al objetivo.';return;}
    const steps=readSteps?readSteps():[]
    if(!steps)return
    const habit=inlineHabit?inlineHabit.read():null
    if(habit===undefined)return
    const k=identity.commit()
    if(!k)return
    const o=writeGoal(sheet,name,k,se,isNew?null:g)
    if(isNew)o.ms=steps
    if(habit){
      writeHabit(sheet,habit,k,o)
      saveData(D)
    }
    saveGoals();reindex();
    if(manager){
     if(isNew){manager.goals.archived=false;manager.goals.search='';manager.scroll=0}
     if(habit)manager.notice='Objetivo creado con el hábito «'+habit.name+'»'
     if(manager.page==='steps')manager.steps.goalId=o.id
    }else rmPick(o.id);
    rmHide();rmRefresh();
    if(isNew&&curTab==='roadmap'&&realGuide())queueMicrotask(thetaRead)
    showToast(name,0,habit?'Hábito vinculado · '+habit.name:identity.creating?'Objetivo creado · '+ID_CFG[k].label:isNew?'Objetivo creado':'Cambios guardados');
  };
  const ar=sheet.querySelector('#ed-arch');
  if(ar)ar.onclick=()=>{g.archived=!g.archived;saveGoals();if(g.archived&&rmArea===g.id){const n=activeGoals()[0];if(n)rmPick(n.id);}else if(!g.archived)rmPick(g.id);rmHide();rmRefresh();showToast(g.name,0,g.archived?'Objetivo archivado':'Objetivo restaurado');};
  const dl=sheet.querySelector('#ed-del');
  if(dl)armBtn(dl,'Tocar de nuevo: se borra el objetivo y sus hitos',()=>{
    const nm=g.name;
    GSTATE.goals=GSTATE.goals.filter(x=>x!==g);saveGoals();reindex();
    const n=activeGoals()[0];if(rmArea===g.id&&n)rmPick(n.id);
    rmHide();rmRefresh();showToast(nm,0,'Objetivo eliminado');
  });
  sheet.scrollTop=0;
}

// ── Editor de hito ───────────────────────────────────────
function rmRenderEdMs(sheet){
  const isNew=!rmSheet.id;
  const t=isNew?null:PTASK[rmSheet.id];
  if(!isNew&&!t){rmHide();return;}
  const g=isNew?areaOf(rmSheet.goalId||rmArea):areaOf(t.area);
  if(!g){rmHide();return;}
  const m=t||{title:'',label:'',desc:'',w:1,due:'',req:[],count:0,unit:['vez','veces'],locked:false,missions:[],min:0};
  let type=m.count?'count':'simple';
  const cand=g.ms.filter(x=>x!==t&&!(t&&dependsOn(x,t)));
  const cross=m.req.filter(r=>PTASK[r]&&PTASK[r].area!==g.id);
  const u=m.unit||['vez','veces'];
  const mrow=(id,txt,big)=>`<div class="ed-mis"><input class="ed-m" data-id="${esc(id)}" data-big="${big?1:0}" maxlength="120" value="${esc(txt)}" placeholder="Misión" aria-label="Misión"><button type="button" class="ed-big" aria-pressed="${!!big}" aria-label="Misión importante" title="Importante">!</button><button type="button" class="ed-mx" aria-label="Quitar misión">✕</button></div>`;
  sheet.className='dash-sheet '+g.k;
  sheet.innerHTML=`
    <div class="dash-top"><div><div class="dash-kicker">${isNew?'NUEVO HITO':'EDITAR HITO'} · ${esc(g.name.toUpperCase())}</div><div class="ns-title" id="ns-title">${isNew?'Hito':esc(m.title)}</div></div>
    <button class="dash-close" id="ns-close" aria-label="Cerrar">✕</button></div>
    ${isNew&&!cand.length?realHint('Elegí un resultado que puedas comprobar. Después podés sumar pasos y conectarlos con flechas.'):''}
    <label class="ed-f"><span>Título</span><input id="ms-title" maxlength="100" value="${esc(m.title)}" placeholder="Ej. Conseguir el primer alumno"></label>
    <label class="ed-f"><span>Prioridad del hito</span><select id="ms-pri">${[1,2,3].map(v=>`<option value="${v}" ${v===(m.pri||2)?'selected':''}>${['','Alta','Media','Baja'][v]}</option>`).join('')}</select></label>
    <label class="ed-f"><span>Nombre corto (para el mapa)</span><input id="ms-label" maxlength="22" value="${esc(isNew?'':m.label)}" placeholder="Ej. Primer alumno"></label>
    <label class="ed-f"><span>Descripción (opcional)</span><textarea id="ms-desc" maxlength="400">${esc(m.desc)}</textarea></label>
    <div class="ed-row">
      <label class="ed-f"><span>Peso</span><select id="ms-w">${[[1,'Normal'],[2,'Importante ×2'],[3,'Clave ×3'],[5,'Crítico ×5']].map(([v,l])=>`<option value="${v}"${v===m.w?' selected':''}>${l}</option>`).join('')}</select></label>
      <label class="ed-f"><span>Fecha límite</span><input id="ms-due" type="date" value="${esc(m.due)}"></label>
    </div>
    <div class="ed-f"><span>Tipo</span><div class="ed-seg" id="ms-type"><button type="button" data-t="simple" aria-pressed="${type==='simple'}">Hito simple</button><button type="button" data-t="count" aria-pressed="${type==='count'}">Contador</button></div></div>
    <div id="ms-countbox" ${type==='count'?'':'hidden'}>
    <p class="ns-note">Este contador también aparece en Hábitos. Cada día cuenta una sola vez, marques donde marques.</p>
      <div class="ed-row"><label class="ed-f"><span>Cantidad total</span><input id="ms-count" type="number" inputmode="numeric" min="1" max="99" value="${m.count||5}"></label>
      <label class="ed-f"><span>Unidad (singular)</span><input id="ms-u1" maxlength="20" value="${esc(u[0])}"></label>
      <label class="ed-f"><span>Plural</span><input id="ms-u2" maxlength="20" value="${esc(u[1])}"></label></div>
    </div>
    <div id="ms-lockbox" ${type==='simple'?'':'hidden'}><label class="ed-chk"><input type="checkbox" id="ms-locked" ${m.locked?'checked':''}> Ya cumplido antes de empezar</label></div>
    <div class="dash-h" style="margin-top:6px"><span>Requiere (antes de este hito)</span></div>
    ${cand.length?cand.map(x=>`<label class="ed-chk"><input type="checkbox" class="ms-req" value="${esc(x.id)}" ${m.req.includes(x.id)?'checked':''}> ${esc(x.title)}</label>`).join(''):'<p class="ns-note">No hay otros hitos disponibles como requisito.</p>'}
    ${cross.length?`<p class="ns-note">También requiere de otros objetivos (se mantiene): ${cross.map(r=>esc(PTASK[r].title)).join(', ')}.</p>`:''}
    <div class="dash-h" style="margin-top:12px"><span>Misiones (opcional · “!” = importante)</span></div>
    <div id="ms-mlist">${m.missions.map(x=>mrow(x.id,x.t,x.big)).join('')}</div>
    <button type="button" class="ed-add" id="ms-addm">＋ Misión</button>
    <div class="ed-msg" id="ed-msg" role="alert"></div>
    <button class="ns-btn" id="ed-save">${isNew?'Crear hito':'Guardar cambios'}</button>
    ${isNew?'':'<button type="button" class="ed-danger" id="ed-del">Eliminar hito</button>'}`;
  const q=s=>sheet.querySelector(s);
  q('#ns-close').onclick=rmHide;
  if(isNew&&realGuide()){
    thetaRequirements(sheet,g)
    if(!cand.length){
      thetaSuggest(q('#ms-title'),thetaFor(g.k).step)
      const requirements=q('#ms-lockbox').nextElementSibling
      requirements.hidden=true
      requirements.nextElementSibling.hidden=true
    }
    q('#ms-label').placeholder='Una versión breve del título'
    thetaExtra(sheet,q('#ms-pri').closest('label'),q('#ms-due').closest('.ed-row'),'Prioridad, descripción y fecha')
    thetaExtra(sheet,q('#ms-mlist').previousElementSibling,q('#ms-addm'),'Misiones opcionales')
  }
  thetaDock(sheet)
  sheet.querySelectorAll('#ms-type button').forEach(b=>b.onclick=()=>{
    type=b.dataset.t;sheet.querySelectorAll('#ms-type button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    q('#ms-countbox').hidden=(type!=='count');q('#ms-lockbox').hidden=(type!=='simple');
  });
  if(isNew&&cand.length)thetaStepCoach(sheet,g)
  const wireX=r=>{r.querySelector('.ed-mx').onclick=()=>r.remove();const bb=r.querySelector('.ed-big'),ii=r.querySelector('input');bb.onclick=()=>{const on=ii.dataset.big!=='1';ii.dataset.big=on?'1':'0';bb.setAttribute('aria-pressed',String(on));};};
  sheet.querySelectorAll('.ed-mis').forEach(wireX);
  q('#ms-addm').onclick=()=>{const d=document.createElement('div');d.innerHTML=mrow('','',false);const r=d.firstChild;q('#ms-mlist').appendChild(r);wireX(r);r.querySelector('input').focus();};
  q('#ed-save').onclick=()=>{
    const title=q('#ms-title').value.trim();
    if(!title){q('#ed-msg').textContent='Poné un título al hito.';return;}
    let cnt=0;
    if(type==='count'){cnt=Math.round(+q('#ms-count').value);if(!(cnt>=1&&cnt<=99)){q('#ed-msg').textContent='La cantidad tiene que estar entre 1 y 99.';return;}}
    const o=isNew?{id:uid('m'),pri:2,min:0,linked:''}:t;
    o.title=title;o.label=q('#ms-label').value.trim()||title.slice(0,18);o.desc=q('#ms-desc').value.trim();
    o.pri=+q('#ms-pri').value;o.w=+q('#ms-w').value;o.due=q('#ms-due').value||'';
    if(cnt&&!o.count)o.singleHabit=true;
    o.count=cnt;o.unit=cnt?[(q('#ms-u1').value.trim()||'vez'),(q('#ms-u2').value.trim()||'veces')]:null;
    o.locked=type==='simple'&&q('#ms-locked').checked;
    o.req=[...sheet.querySelectorAll('.ms-req:checked')].map(c=>c.value).concat(cross);
    o.missions=[...sheet.querySelectorAll('.ed-m')].map(i=>({id:i.dataset.id||uid('mi'),t:i.value.trim(),big:i.dataset.big==='1'})).filter(x=>x.t);
    if(isNew){
      g.ms.push(o)
      if(realGuide()&&!readJourney().map&&g.ms.length>1)db.setItem('journeyV1',JSON.stringify({...readJourney(),route:g.id,linkGoal:null}))
    }
    saveGoals();reindex();
    if(manager){
      if(isNew){manager.steps.search='';manager.scroll=0}
      rmHide();rmRefresh();showToast(title,0,isNew?'Hito creado':'Cambios guardados');return
    }
    if(isNew&&curTab==='roadmap'&&realGuide()){
      rmPick(g.id);rmHide();rmRefresh();queueMicrotask(thetaRead);return
    }
    rmSheet={id:o.id};rmRefresh();rmRenderSheet();
    document.getElementById('node-sheet').scrollTop=0;
  };
  const dl=q('#ed-del');
  if(dl)armBtn(dl,'Tocar de nuevo: se borra el hito',()=>{
    const id=t.id,nm=t.title;
    g.ms=g.ms.filter(x=>x!==t);
    GSTATE.goals.forEach(gg=>gg.ms.forEach(x=>{x.req=x.req.filter(r=>r!==id);if(x.linked===id)x.linked='';}));
    saveGoals();reindex();rmHide();rmRefresh();showToast(nm,0,'Hito eliminado');
  });
  sheet.scrollTop=0;
}

// ── Semana: progreso en el tiempo ────────────────────────
let wkOff=0;
function wkEvents(){
  const ev={};
  const get=d=>ev[d]||(ev[d]={tasks:[],habits:[]});
  Object.keys(PSTATE.done).forEach(k=>{const t=PTASK[k],v=PSTATE.done[k];if(t&&v&&v.d)get(v.d).tasks.push({title:t.label,area:t.area,k:areaOf(t.area).k,t:v.t||0});});
  Object.keys(PSTATE.count).forEach(id=>{const t=PTASK[id];if(!t)return;PSTATE.count[id].forEach(d=>get(d).tasks.push({title:t.label+' +1',area:t.area,k:areaOf(t.area).k,t:0,rep:true,counterId:id}));});
  HABITS.forEach(h=>(D[h.id]&&D[h.id].hist||[]).forEach(d=>get(d).habits.push({name:h.name,k:h.k})));
  return ev;
}
function planPctAt(ds){
  let s=0;
  let W=0;
  activeMs().forEach(t=>{
    W+=t.w;
    if(t.locked){s+=t.w;return;}
    if(t.count){s+=t.w*Math.min(1,(PSTATE.count[t.id]||[]).filter(d=>d<=ds).length/t.count);return;}
    const v=PSTATE.done[planKey(t)];if(v&&v.d<=ds)s+=t.w;
  });
  return W?Math.round(s/W*1000)/10:0;
}
function renderWeek(){
  const host=document.getElementById('tab-week'),td=today(),ev=wkEvents();
  const mon=addDays(weekMonday(td),wkOff*7),days=datesInWeek(mon),pmon=addDays(mon,-7),pdays=datesInWeek(pmon);
  const cnt=(ds,key)=>ds.reduce((s,d)=>s+((ev[d]&&ev[d][key])?ev[d][key].length:0),0);
  const steps=ds=>ds.reduce((n,d)=>n+(ev[d]?.tasks.filter(x=>!x.rep).length||0),0);
  const rc=ds=>ds.reduce((s,d)=>s+(ev[d]?ev[d].tasks.filter(x=>x.rep&&!D[habOfMs(PTASK[x.counterId])]?.hist?.includes(d)).length:0),0);
  const tk=steps(days),tkp=steps(pdays),hb=cnt(days,'habits')+rc(days),hbp=cnt(pdays,'habits')+rc(pdays);
  const act=days.filter(d=>ev[d]&&(ev[d].tasks.length||ev[d].habits.length)).length;
  const areas=new Set();days.forEach(d=>ev[d]&&ev[d].tasks.forEach(x=>areas.add(x.area)));
  const isCur=wkOff===0;
  const planEnd=isCur?td:days[6]
  const oldest=Object.keys(ev).filter(d=>d<=planEnd).sort()[0]
  const planStart=[addDays(planEnd,-59),[oldest||planEnd,addDays(planEnd,-6)].sort()[0]].sort()[1]
  const label=fmtShort(days[0])+' – '+fmtShort(days[6])+(isCur?' · esta semana':'');
  const dayHTML=days.map(ds=>{
    const e=ev[ds]||{tasks:[],habits:[]},fut=ds>td;
    const rp=e.tasks.filter(x=>x.rep).length,hn=e.habits.length+rc([ds]);
    const items=e.tasks.slice().sort((p,q)=>p.t-q.t).map(x=>`<div class="wk-item"><span class="wk-dot ${x.k}"></span><span>${esc(x.title)}</span><small>${esc(areaOf(x.area).name)}</small></div>`).join('');
    return `<div class="wk-day${ds===td?' today':''}${fut?' fut':''}">
      <div class="wk-dh"><b>${fmtD(ds)}</b><span>${fut?'':(e.tasks.length-rp)+' paso'+((e.tasks.length-rp)===1?'':'s')+' · '+hn+' hábito'+(hn===1?'':'s')}</span></div>
      ${items||(fut?'':'<div class="wk-empty">Sin pasos del plan registrados.</div>')}
      ${(fut||!activeHabits().length)?'':`<div class="wk-hab"><span>Hábitos ${hn}/${Math.max(activeHabits().length,hn)}</span><div class="rm-bar" style="--ik:var(--gold)"><i style="width:${Math.round(hn/Math.max(activeHabits().length,hn,1)*100)}%"></i></div></div>`}
    </div>`;
  }).join('');
  const areaRows=activeGoals().map(a=>{const p=rmAreaProg(a.id);return `<div class="row"><span>${esc(a.name)}</span><div class="rm-bar ${a.k}"><i style="width:${p.pct}%"></i></div><span>${p.pct}%</span></div>`;}).join('');
  host.innerHTML=`
    <div class="wk-nav">
      <button type="button" id="wk-prev" aria-label="Semana anterior">‹</button>
      <strong>${label}</strong>
      <button type="button" id="wk-next" aria-label="Semana siguiente" ${isCur?'disabled':''}>›</button>
    </div>
    <div class="dash-card planTrend">
      <div class="planHeader"><b>Avance del plan en el tiempo</b><strong>${planPctAt(planEnd)}%</strong></div>
      <div class="chart-host wk-chart" id="wk-chart" style="--ik:var(--gold)" tabindex="0" role="img" aria-label="Avance acumulado del plan hasta ${fmtShort(planEnd)}. Usá las flechas para recorrer los días."></div>
      <div class="dash-note">${fmtShort(planStart)} – ${fmtShort(planEnd)} · Tocá la curva para ver cómo sumaron tus hitos y las repeticiones de tus contadores.</div>
    </div>
    <div class="dash-tiles reviewTiles">
      <div class="tile"><div class="tile-l">Pasos del plan</div><div class="tile-v">${tk}</div><div class="tile-s">${trendBadge(tk-tkp,true)} vs semana anterior</div></div>
      <div class="tile"><div class="tile-l">Hábitos y repeticiones</div><div class="tile-v">${hb}</div><div class="tile-s">${trendBadge(hb-hbp,true)} vs semana anterior</div></div>
      <div class="tile"><div class="tile-l">Días con avance</div><div class="tile-v">${act}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / 7</span></div><div class="tile-s">algún paso o hábito</div></div>
      <div class="tile"><div class="tile-l">Áreas tocadas</div><div class="tile-v">${areas.size}<span style="font-size:13px;color:var(--muted2);font-weight:500"> / ${activeGoals().length}</span></div><div class="tile-s">del plan</div></div>
    </div>

    ${balanceHTML(isCur?td:days[6],mon)}
    <details class="weekDays"><summary>Días de actividad · ${act} de 7</summary>${dayHTML}</details>
    ${isCur?`<section class="weekAnalysis"><h3>Situación actual</h3>${strategyCard(seasonNow())}${diagnosisCard('weekThresholds')}</section>`:''}
    ${reviewHTML(mon)}
    <details class="dash-card wk-areas secondary"><summary>Avance por área</summary>${areaRows}</details>`;
  const thresholds=host.querySelector('#weekThresholds');if(thresholds)thresholds.onclick=openThresholds
  host.querySelectorAll('.rv').forEach(t=>t.oninput=()=>{const r=GSTATE.reviews[mon]||(GSTATE.reviews[mon]={});r[t.dataset.f]=t.value;saveGoals();});
  const re=host.querySelector('#rv-exp');if(re)re.onclick=rmOpenExport;
  wirePl(host,mon);
  host.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>goRoadmap(b.dataset.g));
  host.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=PTASK[b.dataset.m];if(m)rmOpenSheet(m.id);});
  document.getElementById('wk-prev').onclick=()=>{wkOff--;renderWeek();};
  document.getElementById('wk-next').onclick=()=>{if(wkOff<0){wkOff++;renderWeek();}};
  const dates=dateRange(planStart,planEnd),vals=dates.map(planPctAt)
  drawLine(document.getElementById('wk-chart'),dates,vals,i=>{
    if(!i)return 'Punto de partida'
    const delta=Math.round((vals[i]-vals[i-1])*10)/10
    return delta>0?'+'+delta+' puntos de avance':'Sin cambios ese día'
  },null,'%')

}

// Anonymous daily totals only. Never pass application data to this endpoint.
function milestone(event){
 if(!document.body.classList.contains('practicing'))measurement.stage(event)
}
const measurement=(()=>{
 const key=prefix+'usageV2'
 // New scope requires a fresh opt-in. Preserve an earlier refusal.
 const refused=()=>{try{return JSON.parse(nativeStore.getItem(prefix+'usageV1')||'{}')?.allow===false}catch{return false}}
 const read=()=>{try{return JSON.parse(nativeStore.getItem(key)||'{}')||{}}catch{return {}}}
 const write=value=>{try{nativeStore.setItem(key,JSON.stringify(value));return true}catch{return false}}
 let began=null,elapsed=0,hiddenAt=0,interval,firstPage=false
 const day=()=>new Date().toISOString().slice(0,10)
 // Only fixed event names and UTC dates leave the device. The retry list
 // belongs to this local profile and is discarded immediately on opt-out.
 const outKey=key+'.pending414'
 const sending=new Set()
 let opened=false
 const events=new Set('active joined returned s15 s30 s60 s180 s300 s600 quick guided finished invited replay survey question_two answers plan_review plan_saved trial_done trial_left offer accepted declined dismissed first_action second_day guide1 guide2 guide3 guide4 guide5 guide6 guide7 guide8 paused completed challenge_join challenge_day challenge_week opens enrollments emblem_screen habit_created goal_created milestone_created season_set enroll_screen new_enrolled day_one_return'.split(' '))
 function queue(){
   try{
     const now=Date.parse(day())
     return JSON.parse(nativeStore.getItem(outKey)||'[]').filter(x=>events.has(x.event)&&/^\d{4}-\d{2}-\d{2}$/.test(x.cohort)&&now-Date.parse(x.queued)<172800000&&now-Date.parse(x.cohort)<34*86400000).slice(-80)
   }catch{return []}
 }
 function storeQueue(list){
   try{nativeStore.setItem(outKey,JSON.stringify(list.slice(-80)))}catch{}
 }
 function remove(item){
   storeQueue(queue().filter(x=>x.event!==item.event||x.cohort!==item.cohort))
 }
 function post(event,cohort){
   return fetch('https://the-game-identidades.awaredough32.chatgpt.site/usage',{redirect:'error',method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({event,cohort}),keepalive:true,referrerPolicy:'no-referrer'})
 }
 function deliver(item){
   const {event,cohort}=item,id=event+cohort
   if(sending.has(id)||read().allow!==true)return
   sending.add(id)
   post(event,cohort)
    .then(r=>{if(r.status===204||r.status===400)remove(item)})
    .catch(()=>{}).finally(()=>sending.delete(id))
 }
 function retry(){
   if(read().allow!==true||document.hidden)return
   const list=queue()
   storeQueue(list)
   for(const item of list)deliver(item)
 }
 function send(event,cohort){
   if(!events.has(event)||!/^\d{4}-\d{2}-\d{2}$/.test(cohort)||read().allow!==true)return
   const item={event,cohort,queued:day()},list=queue()
   if(!list.some(x=>x.event===event&&x.cohort===cohort))storeQueue([...list,item])
   deliver(item)
 }
 function pending(){return !memoryOnly&&typeof read().allow!=='boolean'&&!refused()}
 function stage(event){
   const data=read()
   if(data.allow!==true||!data.first||data[event])return
   if(event==='challenge_join'){
     data.challenge_join=true
     if(write(data)){
       send('enrollments',day())
       if(daysBetween(data.first,day())<=30){
         send('challenge_join',data.first)
         if(data.survey)send('new_enrolled',data.first)
       }
     }
     return
   }
   if(daysBetween(data.first,day())>30)return
   // Never infer onboarding from existing records or count events before consent.
   if(event!=='survey'&&!data.survey&&!event.startsWith('challenge_')&&event!=='enroll_screen')return
   if(event==='survey'&&data.existing)return
   if((event==='challenge_day'||event==='challenge_week')&&!data.challenge_join)return
   if(event!=='survey'&&event!=='enroll_screen'&&!event.startsWith('challenge_')&&!data.plan_saved&&
      !['question_two','answers','emblem_screen','plan_review','plan_saved'].includes(event))return
   data[event]=true
   if(write(data))send(event,data.first)
 }
 function once(event){
   const data=read()
   if(data.allow!==true||!data.first)return
   if(event==='invited'||event==='replay'){
     if(data[event]===day())return
     data[event]=day()
     if(write(data))send(event,data[event])
     return
   }
   if(data[event]||daysBetween(data.first,day())>7)return
   data[event]=true
   if(write(data))send(event,data.first)
 }
 function active(){
   const data=read(),now=day()
   if(document.hidden||data.allow!==true)return
   if(typeof startupCount==='function')startupCount()
   if(!opened){opened=true;send('opens',now)}
   if(data.last===now)return
   const debut=!data.first
   if(debut)data.first=now
   data.last=now
   if(!write(data))return
   send('active',now)
   if(debut){
     send('joined',now)
     firstPage=true;began=performance.now();elapsed=0
     interval=setInterval(tick,1000)
    }else if(now>data.first){
     once('returned')
     if(daysBetween(data.first,now)===1)once('day_one_return')
   }
 }
 const thresholds=[15,30,60,180,300,600]
 function stop(){clearInterval(interval);firstPage=false;began=null}
 function tick(){
   if(!firstPage||began===null)return
   if(!read().allow){stop();return}
   const seconds=(elapsed+performance.now()-began)/1000
   for(const n of thresholds)if(seconds>=n)once('s'+n)
   if(seconds>=600)stop()
 }
 function visibility(){
   if(document.hidden){
     if(began!==null){tick();if(firstPage){elapsed+=performance.now()-began;began=null;hiddenAt=Date.now()}}
   }else{
     if(hiddenAt&&Date.now()-hiddenAt>=1800000)stop()
     if(firstPage&&began===null)began=performance.now()
     active()
   }
 }
 function choose(allow,intro=false){
   if(!allow){stop();storeQueue([])}
   const data=read()
   if(!write({...data,allow,existing:data.existing??(allow?!intro:undefined)}))return
   try{nativeStore.setItem(prefix+'usageV1',JSON.stringify({allow:false}))}catch{}
   document.querySelectorAll('.usageAsk').forEach(node=>node.hidden=true)
   if(allow){
     active()
     if(!document.getElementById('welcomeBack').hidden)once('invited')
   }
 }
 function init(){
   const holder=document.getElementById('usagePrompt')
   if(pending()&&!document.getElementById('idTrial')?.open&&!document.getElementById('surveyChoice')&&!document.querySelector?.('.surveyStep')){
     holder.hidden=false
   }
   document.getElementById('usageYes').onclick=()=>choose(true)
   document.getElementById('usageNo').onclick=()=>choose(false)
   document.addEventListener('visibilitychange',()=>{visibility();retry()})
   window.addEventListener('pagehide',()=>{tick();stop()})
   window.addEventListener('storage',e=>{if(e.key===key&&!read().allow){stop();storeQueue([])}})
   window.addEventListener('online',retry)
   retry()
   setInterval(retry,60000)
   active()
 }
 return {init,choose,once,stage,pending,probe:()=>post('check',day()),enabled:()=>read().allow===true}
})()

// Explicit diagnostic only. It never opts a profile in or records a visit.
if(typeof location!=='undefined'&&location.hash==='#verificar-analitica'){
 const check=document.createElement('dialog')
 check.className='productDialog'
 check.innerHTML='<h2>Comprobar conexión</h2><p>Enviar una prueba técnica con el día UTC a Sites. No activa las estadísticas ni cuenta como visita del reto.</p><p role="status"></p><button class="ns-btn">Probar conexión</button><button class="ed-add">Cerrar</button>'
 document.body.append(check)
 const [test,close]=check.querySelectorAll('button'),result=check.querySelector('[role=status]')
 close.onclick=()=>{check.close();check.remove()}
 test.onclick=async()=>{
  test.disabled=true;result.textContent='Comprobando…'
  try{
   const res=await measurement.probe()
   result.textContent=res.status===204?'Conexión confirmada · prueba separada de la campaña.':'Respuesta del servidor '+res.status
  }catch{result.textContent='No se pudo confirmar la conexión.'}
  finally{test.disabled=false}
 }
 window.addEventListener('load',()=>Promise.resolve(window.identitySplashDone).then(()=>check.showModal()))
}

let agendaDate=today()
function publicRefresh(){if(document.body.classList.contains('practicing')||document.hidden)return;if(agendaDate!==today()){agendaDate=today();rmRefresh()}else repaintAgenda()}
setInterval(()=>{if(today()!==agendaDate)publicRefresh()},60000)
document.addEventListener('visibilitychange',publicRefresh)
showPlayer()
ensureSeason();
syncCustomHabits();
ensureRutHabits();
checkAutoBlunders();
render();
document.getElementById('hab-open').onclick=rmOpenHabs;
document.getElementById('rest-open').onclick=rmOpenRest;
initTabs();
// Only calendar days and prompt choices, scoped to this local profile.
function returnVisit(prev,legacy,date){
 const recent=Array.isArray(prev?.days)?prev.days:[]
 const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&daysBetween(d,date)>=0
 const days=[...new Set([...recent,legacy].filter(valid))].sort()
 const last=days.at(-1)
 const first=valid(prev?.first)?prev.first:last||date
 const shown=valid(prev?.shown)?prev.shown:''
 const sparse=daysBetween(first,date)>=7&&days.filter(d=>daysBetween(d,date)<14).length<=2
 const invite=Boolean(last&&last!==date&&!prev?.off&&(!shown||daysBetween(shown,date)>=21)&&(daysBetween(last,date)>=3||sparse))
 return {invite,state:{first,days:[...new Set([...days.filter(d=>daysBetween(d,date)<14),date])],shown,off:!!prev?.off}}
}
// Product releases are monotonic and independent of profile and backup schema versions.
const RELEASES=[
 {id:53,version:'4.1.5',date:'2 ene 2027',title:'Inicio de la app',items:['Si compartís estadísticas, distinguimos cuándo carga la app y cuándo se ve la interfaz. Solo sumamos totales por día y plataforma. Podés cambiar tu elección en Tus datos.']},
 {id:52,version:'4.1.4',date:'2 ene 2027',title:'Estadísticas opcionales',items:['Podés ayudarnos a detectar dónde se traba la guía. Tu elección se respeta y podés cambiarla en Tus datos. No compartimos tus respuestas, hábitos ni objetivos.']},
 {id:51,version:'4.1.3',date:'2 ene 2027',title:'Cuando completás un contador',items:['El hábito pasa a la siguiente etapa o sale de tu lista diaria. Podés crear otro contador al terminar o desde Gestionar → Hábitos → Completados.']},
 {id:50,version:'4.1.2',date:'2 ene 2027',title:'Un hábito, un contador',items:['Vincular un hábito a un objetivo crea un contador editable en el Road map. Cada día cuenta una vez desde cualquiera de las dos vistas. Los hábitos sin objetivo siguen independientes.']},
 {id:49,version:"4.1.1",date:"1 ene 2027",title:"Identity en tu pantalla de inicio",items:["Tocá Instalar Identity para tener tu reto a mano. También podés seguir desde el navegador."]},
 {id:48,version:'4.1.0',date:'1 ene 2027',title:'Tu temporada, en un solo lugar',items:['En Inicio → Temporada → Próximas acciones podés ver tus hitos y registrar hábitos, incluso sin objetivo.','Desplegá tu identidad para ver cómo evoluciona. El calendario del reto de 30 días se abre con un toque.','En Revisión vas a encontrar primero el avance de tu plan. Para repasar la guía, tocá ¿Perdido?']},
 {id:47,version:'4.0.5',date:'30 dic 2026',title:'Tus primeros hitos en Nuevo objetivo',items:['Tocá «Agregar un hito» para sumar los primeros pasos sin salir del formulario. Podés elegir prioridad, fecha y si se desbloquean en orden.']},
 {id:46,version:'4.0.4',date:'30 dic 2026',title:'Sumá un hábito a tu nuevo objetivo',items:['En Nuevo objetivo, tocá «Crear un hábito». Elegí la frecuencia y guardá ambos juntos. El hábito aparecerá en Hábitos y en el Road map del objetivo.']},
 {id:45,version:'4.0.3',date:'30 dic 2026',title:'Creá un objetivo desde tu hábito',items:['En Nuevo hábito, tocá «Crear un objetivo» debajo de Objetivo asociado. Al guardar, ambos quedan vinculados a la misma identidad.']},
 {id:44,version:'4.0.2',date:'30 dic 2026',title:'Nueva identidad al crear un objetivo',items:['En Nuevo objetivo, tocá «Crear otra identidad». Podés guardar las dos cosas juntas sin perder lo que escribiste.']},
 {id:43,version:'4.0.1',date:'30 dic 2026',title:'Una identidad para cada hábito',items:['En Nuevo hábito, tocá «Crear otra identidad» para sumar una sin salir del formulario.','Por ejemplo, podés guardar Entrenar con Deportista y mantener tus lecturas en Lector.']},
 {id:42,version:'4.0',date:'30 dic 2026',title:'New Year Edition · Identity 30',items:['Ahora podés sumarte al reto al terminar la práctica o desde Inicio. Tu plan actual se conserva.','Un día con una acción real suma un día de avance. Si faltás, retomá cuando puedas.','Podés compartir estadísticas de los pasos de la guía y del reto. Decidilo en Tus datos.']},
 {id:41,version:'3.9',date:'29 dic 2026',title:'Nuevo diseño y guía paso a paso',items:['La bienvenida, el logo y el reto Identity 30 se adaptan a tu apariencia.','La guía distingue el ensayo de una acción real. Si marcás algo muy rápido, podés confirmar o volver sin guardar.','Gestionar reúne los ajustes. En Hábitos, tocá ••• para editar o ir al objetivo.','Compará identidades en Estadísticas y ocho semanas de XP e hitos en Revisión.']},
 {id:39,version:'3.8',date:'26 dic 2026',title:'Un paso a la vez',items:['Los perfiles nuevos empiezan con dos preguntas y una práctica sin guardar.','Tu guía avanza con tus registros y te acompaña al volver otro día. Podés retomarla desde Guía.']},
 {id:38,version:'3.7',date:'26 dic 2026',title:'Practicá tu primera misión',items:['Desde Inicio, elegí Practicar sin guardar para probar una misión y un hábito sin cambiar tus registros.']},
 {id:36,version:'3.6',date:'26 dic 2026',title:'Identity 30 · Un día, un paso',items:['Sumate desde Inicio. Desbloqueá seis insignias por días con avance y compartí tu tarjeta el día 30.','La primera edición empieza el 1 de enero. Probá la misión de lectura en la introducción.']},
 {id:35,version:'3.5',date:'26 dic 2026',title:'Identity by nidea',items:['Al abrir la app verás la montaña dorada y la firma «by nidea».']},
 {id:34,version:'3.4',date:'26 dic 2026',title:'Una nueva forma de abrir Identity',items:['Pantalla de arranque con el símbolo de la montaña y la I; transición breve y suave.']},
 {id:33,version:'3.3',date:'26 dic 2026',title:'Actualizaciones sin perder tu progreso',items:['Identity comprueba nuevas versiones al abrir la app y mientras está en uso.','Podés actualizar desde el aviso o buscar actualizaciones manualmente. El icono de una app instalada puede tardar en renovarse.']},
 {id:32,version:'3.2',date:'26 dic 2026',title:'La montaña de Identity',items:['Nuevo símbolo: una montaña dorada con la I tallada en negativo.','El mismo icono en todas las ediciones. Tu progreso y tus configuraciones se conservan.']},
 {id:31,version:'3.1',date:'25 dic 2026',title:'THE GAME ahora es Identity',items:[
 'Nueva identidad de marca: Identity, un producto de nidea. Tu progreso y enlace siguen siendo los mismos.',
 'Nueva introducción: cómo conectar identidades, objetivos, hábitos, evidencia y XP para avanzar de forma sostenible.',
 'Novedades al entrar y acceso permanente al historial; si llevás poco avance, te ofrecemos la introducción directamente.']},
 {id:30,version:'3.0',date:'25 dic 2026',title:'Reto de 30 días y motivación',items:[
 'Reto opcional de 30 días, sin cambiar tu temporada ni agregar penalidades.',
 'XP real al completar acciones, ascensos de rango y ocho plantillas de inicio.']},
 {id:29,version:'2.9',date:'19 dic 2026',title:'Primeros pasos más simples',items:[
 'Inicio rápido con una misión real, vista esencial y tutorial completo en un entorno de práctica.']}
]
function newsUnread(seen,releases=RELEASES){return releases.filter(r=>r.id>(Number(seen)||0))}
function introDue({date,first,lastVisit,dates,shown,off}){
 if(off||!first||!lastVisit||lastVisit===date||daysBetween(first,date)<3)return false
 if(shown&&daysBetween(shown,date)<7)return false
 const recent=[...dates].filter(d=>d<=date&&daysBetween(d,date)<14)
 if(recent.includes(date))return false
 const last=recent.sort().at(-1)
 return (daysBetween(lastVisit,date)>=3&&(!last||daysBetween(last,date)>=3))||
 (daysBetween(first,date)>=7&&recent.length<=2)
}
function initProductNews(){
 const dialog=document.getElementById('newsDialog'),button=document.getElementById('newsLaunch'),key=prefix+'newsSeen'
 const read=()=>{try{return nativeStore.getItem(key)}catch{return null}}
 const refresh=()=>{button.classList.toggle('unread',newsUnread(read()).length>0);button.setAttribute('aria-label',newsUnread(read()).length?'Novedades sin leer':'Novedades')}
 const open=automatic=>{
  const seen=read(),unread=new Set(newsUnread(seen).map(r=>r.id))
  document.getElementById('newsHeading').textContent=automatic?'Qué hay de nuevo':'Novedades de Identity'
  document.getElementById('newsEntries').innerHTML=RELEASES.map(r=>`<article class="releaseEntry"><div class="releaseMeta">Beta ${esc(r.version)} · ${esc(r.date)}${unread.has(r.id)?' · Nuevo':''}</div><h3>${esc(r.title)}</h3><ul>${r.items.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></article>`).join('')
  const invite=document.getElementById('newsChallenge')
  if(invite){
   invite.hidden=!GSTATE.onboarded||!!GSTATE.cfg?.challenge30?.from
   invite.onclick=()=>{autoIntroPending=false;dialog.close();challengePanel()}
  }
  if(!dialog.open)dialog.showModal()
 }
 dialog.addEventListener('close',()=>{
  try{nativeStore.setItem(key,String(RELEASES[0].id))}catch{}
  refresh()
  maybeAutoIntro()
 })
 document.getElementById('closeNews').onclick=()=>dialog.close()
 document.getElementById('newsGuide').onclick=()=>{autoIntroPending=false;dialog.close();if(GSTATE.onboarded)replayGuide();else runTour(true,null,true)}
 button.onclick=()=>open(false)
 refresh()
 if(GSTATE.onboarded&&!rmSheet&&!document.querySelector('dialog[open]')&&newsUnread(read()).length)open(true)

}
let autoIntroPending=false
function maybeAutoIntro(){
 if(!autoIntroPending||document.hidden||document.getElementById('newsDialog').open||document.getElementById('install-guide').open||rmSheet||document.body.classList.contains('practicing'))return
 autoIntroPending=false
 const dialog=document.getElementById('introDialog')
 document.getElementById('returnMethod').innerHTML=identityIntroduction()
 document.getElementById('welcomeBack').hidden=true
 try{nativeStore.setItem(prefix+'introShown',today())}catch{}
 dialog.showModal()
}
function initReturningIntro(){
 const dialog=document.getElementById('introDialog')
 document.getElementById('introDismiss').onclick=()=>{dialog.close();setTab('home')}
 document.getElementById('introTutorial').onclick=()=>{dialog.close();measurement.once('replay');replayGuide()}
 document.getElementById('introFocus').onclick=()=>{dialog.close();setTab('home');openFocus()}
}
function initReturnInvite(legacy){
 const card=document.getElementById('welcomeBack'),key=prefix+'returnV1'
 const read=()=>{try{return JSON.parse(nativeStore.getItem(key)||'{}')||{}}catch{return {}}}
 const write=value=>{try{nativeStore.setItem(key,JSON.stringify(value))}catch{}}
 const close=off=>{
   if(card.hidden)return
   card.hidden=true
   const prior=read()
   write({...prior,shown:today(),off:off||!!prior.off})
 }
 function visit(){
   if(memoryOnly||document.hidden||document.body.classList.contains('practicing'))return
   const prev=read(),date=today()
   if(prev.days?.at?.(-1)===date){maybeAutoIntro();return}
   const {invite,state}=returnVisit(prev,legacy,date)
   const lastVisit=prev.days?.at?.(-1)||legacy
   const due=GSTATE.onboarded&&introDue({date,first:prev.first||lastVisit,lastVisit,dates:challengeActivity(),shown:nativeStore.getItem(prefix+'introShown'),off:prev.off})
   legacy=null
   card.hidden=!(invite&&GSTATE.onboarded)
   if(!card.hidden){state.shown=date;measurement.once('invited')}
   write(state)
   if(due&&document.getElementById('journey').hidden&&!readJourney().paused&&!readJourney().finished){autoIntroPending=true;measurement.once('invited');maybeAutoIntro()}
 }
 document.getElementById('backTour').onclick=()=>{measurement.once('replay');close(false);replayGuide()}
 document.getElementById('backContinue').onclick=()=>{close(false);setTab('home');openFocus()}
 document.getElementById('backMute').onclick=()=>close(true)
 for(const id of ['helpTour','repeatTour'])document.getElementById(id).addEventListener('click',()=>close(false))
 document.addEventListener('visibilitychange',visit)
 window.addEventListener('pageshow',visit)
 visit()
}
function readJourney(){
 try{return JSON.parse(db.getItem('journeyV1')||'{}')||{}}catch{return {}}
}
function paintJourney(){

 const box=document.getElementById('journey')
 if(!box||document.body.classList.contains('practicing'))return
 const state=readJourney(),td=today()
 if(GSTATE.onboarded&&typeof measurement!=='undefined'&&measurement.enabled()){
  const activity=challengeActivity(),dates=[...activity].filter(d=>d<=td)
  if(activeHabits().length)measurement.stage('habit_created')
  if(activeGoals().length)measurement.stage('goal_created')
  if(activeGoals().some(g=>g.ms?.length))measurement.stage('milestone_created')
  if(state.seasonId)measurement.stage('season_set')
  if(dates.length)measurement.stage('first_action')
  if(dates.length>=2)measurement.stage('second_day')
  const ch=GSTATE.cfg.challenge30
  if(ch?.from){
   const count=challengeSummary(ch,td,activity).active.length
   if(count)measurement.stage('challenge_day')
   if(count>=7)measurement.stage('challenge_week')
  }
 }
 const save=patch=>{db.setItem('journeyV1',JSON.stringify({...readJourney(),...patch}));paintJourney()}
 if(!GSTATE.onboarded||state.paused||state.finished){
  if(guideStep){thetaPoint(null);document.querySelectorAll('.thetaReturn,.thetaRecordHint,.thetaDiscipline').forEach(x=>x.remove())}
  guideStep=0;box.hidden=true;box.dataset.key='';return}
 const days=[...challengeActivity()].filter(d=>d<=td)
 if(!state.started&&days.length>=7){box.hidden=true;return}
 if(!state.started){state.started=true;state.first=td;db.setItem('journeyV1',JSON.stringify(state))}
 const h=activeHabits().find(x=>x.id===state.firstHabit)||activeHabits()[0],m=dailyMission(td)?.m
 const logged=HABITS.some(x=>D[x.id]?.hist?.some(d=>d<=td))
 function show(n,title,desc,label,go,alternate,other){
  if(typeof measurement!=='undefined'&&!rmSheet)measurement.stage('guide'+n)
  guideStep=n
  const key=JSON.stringify([td,n,title,desc,label,m?.id,h?.id,curTab,rmArea,alternate,n===4?areaOf(rmArea)?.ms.length:null])
  if(!box.hidden&&box.dataset.key===key)return
  document.querySelectorAll('.thetaReturn,.thetaRecordHint,.thetaDiscipline').forEach(x=>x.remove())
  box.dataset.key=key;box.hidden=false
  box.innerHTML=`<header><strong>GUÍA · ${n} DE 8</strong><button type="button" id="pauseJourney">Pausar guía</button></header>
   <progress aria-label="Etapas completadas de la guía" value="${n-1}" max="8"></progress>
   <div aria-live="polite"><h2>${esc(title)}</h2><p>${esc(desc)}</p></div>
   <button type="button" class="ns-btn" id="journeyNext">${esc(label)}</button>
   ${alternate?'<button type="button" class="thetaAlt">'+esc(alternate)+'</button>':''}`
  box.querySelector('#pauseJourney').onclick=()=>{if(typeof measurement!=='undefined')measurement.stage('paused');save({paused:true});document.getElementById('helpTour').focus()}
  box.querySelector('#journeyNext').onclick=go
  if(alternate)box.querySelector('.thetaAlt').onclick=other
  if(!rmSheet)thetaRead()
 }
 function visit(n,tab,name,title,desc,flag){
  const here=curTab===tab
  show(n,title,desc,here?'Mostrar el gráfico':'Ir a '+name,()=>{
   if(!here){setTab(tab);return}
   thetaVisit(tab)
  },here?(flag==='finished'?'Terminar la guía':'Continuar a Revisión'):null,()=>{
   if(flag==='finished'&&typeof measurement!=='undefined')measurement.stage('completed')
   save({[flag]:true});setTab(flag==='finished'?'home':'week')
   if(flag==='finished')showToast('Guía completada',0,'Volvé a Temporada → Próximas acciones.','good')
  })
 }
 const habits=curTab==='habits',map=curTab==='roadmap'
 const quick=()=>thetaPoint(document.getElementById('quickCreate'))
 if(!h&&!logged){
  if(curTab==='home'&&GSTATE.cfg.thetaIntro){box.hidden=true;box.dataset.key='';return}
  return show(1,'Tu primer hábito',habits?'Elegí una acción de dos minutos. Tocá «＋ Hábito» junto a Novedades. Para crear otro, volvé a esta pestaña.':'Elegí algo chico que puedas repetir incluso en un día difícil.',habits?'Mostrar ＋ Hábito':'Ir a Hábitos →',habits?quick:()=>setTab('habits'))
 }
 if(!logged){
  const measured=habMeta(h.id).target
  return show(2,habitTitle(h),'Dos minutos alcanzan para empezar. Cada registro suma Discipline XP. Después podés vincularlo a un objetivo. '+(measured?'Tocá la casilla y anotá la cantidad real. Al alcanzar la meta avanzás en la guía.':'Cuando lo hayas hecho, marcá la casilla junto al nombre para continuar.'),habits?'Mostrar la casilla':'Ir a Hábitos →',habits?()=>thetaFindRecord(h):()=>setTab('habits'),'Practicar sin guardar',thetaPractice)
 }
 if(state.restDay===td)return show(3,'Listo por hoy','Guardamos tu avance en este navegador. Mañana retomamos desde acá.','Seguir ahora',()=>save({restDay:null}))
 const goals=activeGoals(),chosen=goals.find(g=>g.id===rmArea)||goals[0]
 const toMap=()=>goRoadmap(chosen?.id)
 const add=()=>{if(!document.getElementById('rm-newms'))toMap();thetaPoint(document.getElementById('rm-newms'))}
 if(!chosen)return show(3,'¿Qué te daría orgullo lograr?',(state.restDay&&state.restDay<td?'¡Qué bueno que volviste! ':'')+'El hábito es lo que repetís. El objetivo es lo que querés lograr. En el mapa, tocá «＋ Objetivo».',map?'Mostrar ＋ Objetivo':'Ir al Road map →',map?quick:toMap,'Retomar mañana',thetaDoneToday)
 if(!chosen.ms.length&&(!state.map||!goals.some(g=>g.ms.length)))return show(4,'Un primer hito para «'+chosen.name+'»','Un hito es un resultado intermedio. Elegí uno que puedas comprobar. Después podés conectar varios.',map?'Mostrar ＋ Primer hito':'Ir al Road map →',map?add:toMap,'Practicar sin guardar',thetaPractice)
 if(!state.map)return thetaRoute(chosen,h,state,show,save,map&&rmArea===chosen.id,toMap)
 const se=seasonNow(),home=curTab==='home'
 const goHome=()=>setTab('home')
 if(!state.seasonId&&!state.stats&&!state.challengeChoice){
  return show(5,'Dale un plazo a tu plan','Una temporada reúne los objetivos que querés priorizar durante un período. Elegí hasta dónde querés llegar con «'+chosen.name+'».',home?'Configurar mi temporada':'Ir a Temporada en Inicio',home?()=>rmOpenSeason(se?.id||'new'):goHome)
 }
 if(state.seasonId&&state.seasonTour!=='done'&&!state.stats){
  return show(5,'Tu plan vive en Temporada','En Inicio podés revisar tus objetivos y elegir qué hacer hoy.','Mostrar mis objetivos',()=>thetaSeePlan('goals'),'Ver próximas acciones',()=>thetaSeePlan('actions'))
 }
 if(!state.challengeChoice&&!GSTATE.cfg.challenge30?.from&&!state.stats){
  milestone('offer')
  return show(6,'Un reto dentro de tu temporada','Tu temporada marca el destino. El reto te invita a practicar 30 días. Podés sumarte ahora o más adelante.',home?'Ver inscripción en Temporada':'Ir a Temporada',home?thetaReturnSeason:goHome,'Ahora no',thetaDeferChallenge)
 }
 if(days.length<3){
  const ready=h&&!D[h.id]?.hist?.includes(td)&&!isOff(h.id,td)
  const todayDone=days.includes(td)
  const detail=todayDone?'Hoy ya cuenta. Volvé otro día para desbloquear Estadísticas.':'Con tres días de práctica desbloqueás Estadísticas. Pueden ser días separados.'
  return show(7,days.length+' de 3 días con actividad',detail+' Volvé a Temporada para ver tus próximos pasos y hábitos.','Ver próximas acciones',()=>thetaSeePlan('actions'),ready?'Mostrar la casilla':'Ver mi mapa',ready?()=>thetaFindRecord(h):toMap)
 }
 if(!state.stats)return visit(7,'stats','Estadísticas','Ya tenés '+days.length+' días de actividad','Mirá cómo creció tu Discipline XP. Tocá el gráfico para comparar tu constancia con el progreso de tus objetivos.','stats')
 return visit(8,'week','Revisión','Revisá tu semana','Tocá la curva para ver cuándo avanzaste. El diagnóstico de cada objetivo se completa cuando hay suficiente historial.','finished')
}
document.getElementById('resumeJourney').onclick=()=>{
 toggleRules()
 db.setItem('journeyV1',JSON.stringify({...readJourney(),started:true,paused:false,finished:false,...(readJourney().finished?{map:false,stats:false,linkGoal:null,route:null,seasonTour:'start'}:{})}))
 setTab('home');paintJourney()
}
for(const event of ['click','submit','visibilitychange','change'])document.addEventListener(event,()=>queueMicrotask(paintJourney))
window.addEventListener('pageshow',paintJourney)
function replayGuide(){
 if(document.getElementById('rules-panel').classList.contains('open'))toggleRules()
 const q=betaPanel('Guía de Identity','<p class="ns-desc">Retomá la guía con tu plan actual o practicá sin guardar cambios. Podés crear otro perfil desde Perfiles.</p><button class="ns-btn" id="thetaResume">Retomar guía</button><button class="ed-add" id="thetaWalk">Practicar sin guardar</button>')
 q('#thetaResume').onclick=()=>{db.setItem('journeyV1',JSON.stringify({...readJourney(),started:true,paused:false,finished:false,map:false,stats:false,seasonTour:'start',restDay:null}));rmHide();setTab('home')}
 q('#thetaWalk').onclick=()=>activeHabits().length||activeGoals().length?thetaPractice():runTour()
}
document.getElementById('repeatTour').onclick=replayGuide
document.getElementById('helpTour').onclick=replayGuide
if(!GSTATE.onboarded){
 if(!GSTATE.goals.length&&!HABITS.length&&!Object.keys(GSTATE.cfg.ids).length)thetaStart()
 else{GSTATE.onboarded=true;saveGoals()}
}
paintJourney()
initReturningIntro()
Promise.resolve(window.identitySplashDone).then(()=>{initProductNews();initReturnInvite(priorVisit);measurement.init();startupCount(true)})
let _rw=window.innerWidth;
window.addEventListener('resize',()=>{
  if(document.body.classList.contains('practicing'))return
  const w=window.innerWidth;if(w===_rw)return;_rw=w;
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  if(curTab==='roadmap')rmDrawGraph();else if(curTab==='week')renderWeek();
});
const installGuide=document.getElementById('install-guide')
document.getElementById('close-install-guide').onclick=()=>installGuide.close()
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('realCheck').open&&!installGuide.open&&!document.getElementById('newsDialog').open&&!document.getElementById('introDialog').open&&rmSheet)rmHide();});
document.getElementById('node-overlay').addEventListener('click',e=>{if(e.target.id==='node-overlay')rmHide();});
document.addEventListener('click',e=>{const u=document.getElementById('undo-day');if(e.target!==u)u.hidden=true},true)
document.addEventListener('click',event=>{
 const b=event.target.closest('button[data-go]')
 if(!b||b.disabled)return
 switch(b.dataset.go){
 case 'install':{installGuide.showModal();break}
 case 'chart':if(activeKeys().includes(b.dataset.channel))openDash(b.dataset.channel,b.dataset.discipline==='true');break
 case 'cmd0':{appearance();break}
 case 'cmd1':{privacyPanel();break}
 case 'cmd2':{toggleRules();break}
 case 'cmd3':{profiles();break}
 case 'cmd4':{rmOpenIds();break}
 case 'cmd5':{toggleRules();rmOpenIds();break}
 case 'cmd6':{toggleRules();goRoadmap();break}
 case 'cmd7':{toggleRules();setTab('week');break}
 case 'cmd8':{feedbackPanel();break}
 case 'cmd9':{backupPanel();break}
 case 'cmd10':{thetaAddHabit();break}
 case 'cmd11':{rmOpenHabs();manager.view=habitBin().length?"bin":"arch";showManager();break}
 case 'cmd12':{rmOpenEdGoal();break}
 case 'cmd13':{openFocus();break}
 case 'cmd14':{organizeHome();break}
 case 'focus-help':{if(document.getElementById('rules-panel').classList.contains('open'))toggleRules();openFocus(true);break}
 }
})
