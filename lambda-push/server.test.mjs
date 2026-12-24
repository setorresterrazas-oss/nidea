// Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createService,validate,readyJobs} from './server.mjs';
const sub={endpoint:'https://fcm.googleapis.com/fcm/send/example',keys:{p256dh:'A'.repeat(87),auth:'B'.repeat(22)}};
const now=Date.now(), job={id:'2026-12-19',at:now-1000,title:'Lambda',body:'Prueba'};
test('validate rejects arbitrary targets, duplicate and excessive jobs',()=>{
 assert.equal(validate({subscription:sub,jobs:[job]},now).jobs.length,1);
 assert.throws(()=>validate({subscription:{...sub,endpoint:'https://127.0.0.1/x'},jobs:[]}));
 assert.throws(()=>validate({subscription:sub,jobs:[job,job]}));
 assert.throws(()=>validate({subscription:sub,jobs:[{...job,at:now+8*86400000}]}));
});
test('due only, no repeat and no stale alert',()=>{
 assert.deepEqual(readyJobs({jobs:[job,{...job,id:'future',at:now+1},{...job,id:'stale',at:now-31*60000}],sent:{}},now),[job]);
 assert.deepEqual(readyJobs({jobs:[job],sent:{[job.id]:now}},now),[]);
});
test('authenticated subscription, cancellation, dedup and origin restriction',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lambda-')),token='a'.repeat(40),sent=[];
 const {server,tick}=createService({token,publicKey:'public',origin:'https://example.com',file:join(dir,'data.json'),send:async(s,p)=>sent.push(p)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const request=(path,method='GET',body,auth=true,origin='https://example.com')=>fetch(url+path,{method,headers:{Origin:origin,...(auth?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 try{
  assert.equal((await request('/v1/config','GET',null,false)).status,401);
  assert.equal((await request('/v1/config','GET',null,true,'https://bad.com')).status,403);
  assert.equal((await request('/v1/schedule','PUT',{subscription:sub,jobs:[job]})).status,200);
  await tick();await tick();assert.equal(sent.length,1);
  await request('/v1/schedule','PUT',{subscription:sub,jobs:[job]});await tick();assert.equal(sent.length,1);
  await request('/v1/schedule','DELETE');await tick();assert.equal(sent.length,1);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
