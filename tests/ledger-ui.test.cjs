const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),mock=require('./mock-bridge.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--single-process','--no-zygote']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}),errors=[];
 p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const D=Date;window.Date=class extends D{constructor(...args){super(...(args.length?args:['2026-12-12T12:00:00']));}};
 if(sessionStorage.testdb)return;
 const data=[];
 for(let m=1;m<=12;m++)for(let i=1;i<=m%6+6;i++)data.push({id:'r'+m+'-'+i,date:'2026-'+String(m).padStart(2,'0')+'-'+String(i).padStart(2,'0'),start:'18:00',end:(20+i%3)+':00',nextDay:false,break:15,type:i%4?'工作日':'休息日',note:''});
 sessionStorage.testdb=JSON.stringify(data);
 const book={};for(let m=1;m<12;m++)book['2026-'+String(m).padStart(2,'0')]={salary:1200000,hours:17400,work:150,rest:200,holiday:300,goal:200000,used:0,mask:0};
 sessionStorage.preferences=JSON.stringify({book,theme:'light',font:'system',animation:false,rounding:1,cycleDay:1,split:false});
 });
 await p.addInitScript(mock);await p.goto('file://'+path.resolve('app/src/main/assets/index.html'));
 const shot=name=>p.screenshot({path:'docs/screens/'+name+'.png'});
 await p.click('#payRules');await p.fill('#wlused','60');await p.check('#leave1');await p.click('#paySave');
 await p.reload();assert.equal(await p.innerText('#leaveValue'),'+1.75 h');
 await shot('home');await p.click('#payRules');await shot('pay');await p.click('#closePanel');
 await p.click('#report');await shot('annual');await p.click('#yearCsv');assert.equal((await p.evaluate(()=>testExport.csv)).split('\r\n').length,14);
 await p.click('#yearExcel');require('fs').writeFileSync('build/annual.xlsx',Buffer.from(await p.evaluate(()=>window.excel),'base64'));
 await p.pdf({path:'build/report.pdf',format:'A4'});await p.click('#closePanel');await p.click('#languageToggle');await shot('english');
 for(const width of [320,360,430]){
  await p.setViewportSize({width,height:760});
  for(const id of ['payRules','report']){
   await p.click('#'+id);assert.ok(await p.evaluate(()=>{const s=document.querySelector('#panel .sheet');return s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1;}));await p.click('#closePanel');
  }
 }
 await p.click('#runClock');await p.reload();assert.equal(await p.innerText('#runClock'),'Stop');
 await p.evaluate(()=>{sessionStorage.timer=JSON.stringify({start:Date.now()-3600000,end:0});window.nativeResume();});
 await p.click('#runClock');await p.click('#save');assert.equal(await p.innerText('#runClock'),'Start');assert.deepEqual(errors,[]);
 console.log('PASS: ledger persistence, layout, reports, clock review and save');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
