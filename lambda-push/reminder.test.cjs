// Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','lambda-reminders.js'),'utf8');
const fakeDate='2026-12-19',st={enabled:true,streak:true,weekly:true,daily:true,private:true,time:'00:00'};
const data={daily:{hist:['2026-12-16','2026-12-17','2026-12-18']},weekly:{hist:['2026-12-15']},off:{hist:[]}};
const habits=[{id:'daily',name:'Estudio',f:'Diario'},{id:'weekly',name:'Deporte',f:'3x/sem'},{id:'off',name:'Descanso',f:'Diario'}];
let off=new Set(['off']),locked=new Set(),stored=JSON.stringify(st);
const addDays=(ds,n)=>{const d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const c={window:{},db:{getItem:k=>k==='lambda_reminders_v1'?stored:null,setItem:(k,v)=>{if(k==='lambda_reminders_v1')stored=v}},nativeStore:{getItem:()=>null},document:{hidden:false,addEventListener(){},getElementById(){return {querySelector:()=>null,firstElementChild:{insertAdjacentHTML(){}}}}},navigator:{},location:{search:''},URLSearchParams,URL,Date,setInterval(){},setTimeout(){},clearTimeout(){},curTab:'home',inFocus:false,rmSheet:null,today:()=>fakeDate,weekMonday:()=> '2026-12-14',datesInWeek:mon=>Array.from({length:7},(_,i)=>addDays(mon,i)),addDays,D:data,activeHabits:()=>habits,activeGoals:()=>[],FREQ_NUM:{Diario:7,'3x/sem':3},rulesAt:()=>null,isOff:id=>off.has(id),isLocked:id=>locked.has(id),calcStreak:(hist)=>hist.length,habitTitle:h=>h.name,activityDates:()=>new Set(),esc:s=>String(s),pid:'base'};
c.window=c;c.window.addEventListener=()=>{};vm.createContext(c);vm.runInContext(src,c);
assert.match(c.lambdaReminderBanner(),/3 días/);assert.doesNotMatch(c.lambdaReminderBanner(),/Estudio/);
data.daily.hist.push(fakeDate);
assert.doesNotMatch(c.lambdaReminderBanner(),/3 días/);
assert.match(c.lambdaReminderBanner(),/cuota semanal/);
data.daily.hist.pop();off.add('daily');
assert.doesNotMatch(c.lambdaReminderBanner(),/3 días/);
off.add('weekly');assert.equal(c.lambdaReminderBanner(),'');
off.delete('daily');locked.add('daily');assert.equal(c.lambdaReminderBanner(),'');
console.log('Alert logic: daily streak, privacy, completed habit, weekly quota, rest and lock: PASS');
