// Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { readFileSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const DAY=86400000;
const allowedHosts=new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','wns2-par02p.notify.windows.com']);
const empty=()=>({subscription:null,jobs:[],sent:{},testAt:0});
export function validate(payload,now=Date.now()){
  const s=payload?.subscription;
  if(!s||typeof s.endpoint!=='string'||s.endpoint.length>2048)throw Error('subscription');
  const u=new URL(s.endpoint);
  if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowedHosts.has(u.hostname))throw Error('endpoint');
  if(!s.keys||!(/^[A-Za-z0-9_-]{80,100}$/.test(s.keys.p256dh||''))||!(/^[A-Za-z0-9_-]{20,30}$/.test(s.keys.auth||'')))throw Error('keys');
  if(!Array.isArray(payload.jobs)||payload.jobs.length>7)throw Error('jobs');
  const seen=new Set();
  const jobs=payload.jobs.map(j=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(j.id)||seen.has(j.id)||!Number.isFinite(j.at)||j.at<now-20*60000||j.at>now+7*DAY||typeof j.title!=='string'||j.title.length>100||typeof j.body!=='string'||j.body.length>300)throw Error('job');
    seen.add(j.id);return {id:j.id,at:j.at,title:j.title,body:j.body};
  });
  return {subscription:{endpoint:s.endpoint,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}},jobs};
}
export function readyJobs(state,now=Date.now()){
  return state.jobs.filter(j=>j.at<=now&&j.at>=now-30*60000&&!state.sent[j.id]).sort((a,b)=>a.at-b.at);
}
function authorized(req,token){
 const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+token);
 return a.length===b.length&&timingSafeEqual(a,b);
}
async function readJSON(req){
 let body='',n=0;for await(const c of req){n+=c.length;if(n>18000)throw Error('body');body+=c;}
 return JSON.parse(body);
}
export function createService({token,publicKey,origin,file,send}){
 if(typeof token!=='string'||token.length<32||!publicKey||!origin)throw Error('Set LAMBDA_TOKEN (32+ chars), VAPID_PUBLIC_KEY and APP_ORIGIN');
 const dir=dirname(file);mkdirSync(dir,{recursive:true,mode:0o700});
 let state=empty();
 try{state={...empty(),...JSON.parse(readFileSync(file,'utf8'))}}catch(e){if(e.code!=='ENOENT')throw e;}
 let busy=false;
 function save(){const tmp=file+'.tmp';writeFileSync(tmp,JSON.stringify(state),{mode:0o600});renameSync(tmp,file);}
 async function tick(){
  if(busy||!state.subscription)return;busy=true;
  try{
   for(const j of readyJobs(state)){
    if(!state.subscription||!state.jobs.some(x=>x.id===j.id&&x.at===j.at)||state.sent[j.id])continue;
    // Mark before network delivery: do not duplicate uncertain deliveries after restart.
    state.sent[j.id]=Date.now();save();
    const sub=state.subscription;
    try{await send(sub,{title:j.title,body:j.body,tag:'lambda-'+j.id});}
    catch(e){if([404,410].includes(e.statusCode)&&state.subscription===sub){state.subscription=null;state.jobs=[];save();break;}}
   }
   const now=Date.now();state.jobs=state.jobs.filter(j=>j.at>=now-30*60000&&!state.sent[j.id]);for(const k in state.sent)if(state.sent[k]<now-8*DAY)delete state.sent[k];save();
  }finally{busy=false;}
 }
 const server=http.createServer(async(req,res)=>{
  const reply=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  if(req.headers.origin===origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');}
  else if(req.headers.origin)return reply(403,{error:'origin'});
  if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET, PUT, DELETE, POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.writeHead(204);return res.end();}
  if(!authorized(req,token))return reply(401,{error:'unauthorized'});
  try{
   if(req.url==='/v1/config'&&req.method==='GET')return reply(200,{publicKey});
   if(req.url==='/v1/schedule'&&req.method==='PUT'){
    const next=validate(await readJSON(req));state={...state,...next};save();return reply(200,{ok:true});
   }
   if(req.url==='/v1/schedule'&&req.method==='DELETE'){state=empty();save();return reply(200,{ok:true});}
   if(req.url==='/v1/test'&&req.method==='POST'){
    if(!state.subscription)return reply(409,{error:'not paired'});
    if(Date.now()-state.testAt<60000)return reply(429,{error:'wait one minute'});
    state.testAt=Date.now();save();
    await send(state.subscription,{title:'THE GAME · Lambda',body:'Prueba push desde tu servicio privado.',tag:'lambda-remote-test'});return reply(200,{ok:true});
   }
   return reply(404,{error:'not found'});
  }catch{return reply(400,{error:'invalid request or delivery failed'});}
 });
 return {server,tick};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const webpush=(await import('web-push')).default;
 const {LAMBDA_TOKEN,VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY,VAPID_SUBJECT,APP_ORIGIN,PORT=8080,DATA_FILE='./data/lambda.json'}=process.env;
 webpush.setVapidDetails(VAPID_SUBJECT||'https://setorresterrazas-oss.github.io',VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY);
 const {server,tick}=createService({token:LAMBDA_TOKEN,publicKey:VAPID_PUBLIC_KEY,origin:APP_ORIGIN,file:resolve(DATA_FILE),send:(sub,payload)=>webpush.sendNotification(sub,JSON.stringify(payload),{TTL:900,timeout:10000,urgency:'normal'})});
 server.listen(Number(PORT),'0.0.0.0',()=>console.log('Lambda push ready'));
 setInterval(()=>tick().catch(()=>console.error('Lambda scheduler error')),30000).unref();
}
