(function(root){
'use strict';
const C=typeof module==='object'?require('./core.js'):root.Overtime;
const S=typeof module==='object'?require('./settlement.js'):root.Settlement;
const keys=['work','rest','holiday'];
// Currency and hours are hundredths. Leave is in whole minutes.
function compute(types,p){
 const minutes=C.TYPES.map(t=>types[t]||0);
 const cash=minutes.map((m,i)=>p.mask&(1<<i)?0:Math.round(p.salary*m*p[keys[i]]/(60*p.hours)));
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const pay=sum(cash),earned=sum(minutes.map((m,i)=>p.mask&(1<<i)?m:0));
 return {minutes,cash,pay,earned,used:p.used,net:earned-p.used,rate:p.salary*100/p.hours,
 effective:(p.salary+pay)*100/(p.hours+sum(minutes)*100/60)};
}
function year(records,p,month){
 const y=month.slice(0,4),all=S.entries(records,p),book=p.book||{};
 const rows=Array.from({length:12},(_,i)=>{
  const key=y+'-'+String(i+1).padStart(2,'0'),range=S.bounds(key,p.cycleDay||1);
  const s=S.aggregate(all.filter(r=>r.date>=range.from&&r.date<=range.to));
  return {key,total:s.total,data:book[key]?compute(s.types,book[key]):null};
 });
 let balance=0;
 for(const key of Object.keys(book).sort()){
  if(key>month)break;
  const range=S.bounds(key,p.cycleDay||1);
  const row=rows.find(r=>r.key===key);
  if(row)balance+=row.data.net;
  else {
   const types=S.aggregate(all.filter(r=>r.date>=range.from&&r.date<=range.to)).types;
   balance+=compute(types,book[key]).net;
  }
 }
 return {rows,balance,total:rows.reduce((n,r)=>n+r.total,0),pay:rows.reduce((n,r)=>n+(r.data?r.data.pay:0),0),missing:rows.filter(r=>r.total&&!r.data).length};
}
function shifts(from,mode,on,off){
 const start=C.epoch(from,'00:00'),out=[];
 if(mode==='cycle'&&![on,off].every(n=>Number.isInteger(n)&&n>=1&&n<=31))throw Error('cycle');
 let saturday=0;
 for(let i=0;i<31;i++){
  const ms=start+i*C.DAY,date=C.dateString(ms),day=new Date(ms).getUTCDay();
  if(date.slice(0,7)!==from.slice(0,7))break;
  if(mode==='cycle'?i%(on+off)<on:(day>0&&day<6)||(mode==='alt'&&day===6&&saturday++%2===0))out.push(date);
 }
 return out;
}
const api={compute,year,keys,shifts};
if(typeof module==='object')module.exports=api;else root.Ledger=api;
})(typeof window==='undefined'?globalThis:window);
