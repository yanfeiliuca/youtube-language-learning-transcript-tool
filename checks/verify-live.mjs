import { chromium, webkit } from 'playwright';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base = new URL(process.env.SHIPSITE_URL).origin;
const chrome = process.env.SHIPSITE_BROWSER === 'chromium';
const browser = await (chrome?chromium:webkit).launch();
const controls=[],downloads=[],overflow=[],consoleErrors=[],failedRequests=[],realInput=[];
const report={controls,downloads,overflow,consoleErrors,failedRequests,realInput};
const ok=(name,detail)=>controls.push({name,detail,ok:true});
const lines=['Buenas tardes, ¿cómo te ha ido?', 'Apenas he llegado a la estación.','¿A qué hora sale el tren?', '¿Disculpe?\nEl de las siete ya salió.', 'Me gustaría comprar dos billetes.', '¿Para hoy o para mañana?', 'Para hoy, por favor.', '¿De ida y vuelta?', 'Solo ida, gracias.', 'El próximo sale del andén cuatro.'];
function stamp(sec){return new Date(sec*1000).toISOString().slice(11,19)+',000'}
const lesson=Array.from({length:160},(_,i)=>`${i+1}\n${stamp(i*6)} --> ${stamp(i*6+5)}\n${lines[i%10]}`).join('\n\n');
const data=(name,source)=>({name,mimeType:'text/plain',buffer:Buffer.from(source)});
function wav(){
 const bytes=8000*2*60, b=Buffer.alloc(bytes+44);
 b.write('RIFF');b.writeUInt32LE(bytes+36,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(bytes,40);
 for(let i=0;i<bytes/2;i++)b.writeInt16LE(Math.sin(i*.35)*1000,i*2+44);
 return {name:'timing.wav',mimeType:'audio/wav',buffer:b};
}
async function run(phone){
 const mode=phone?'phone':'desktop';
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone});
 page.setDefaultTimeout(15000);
 if(phone)await page.addInitScript(()=>{delete Navigator.prototype.gpu});
 page.on('console',m=>{if(m.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(m.text()))consoleErrors.push(m.text())});
 page.on('pageerror',e=>consoleErrors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failedRequests.push(r.status()+' '+r.url())});
 page.on('requestfailed',r=>{if(r.url().startsWith(base))failedRequests.push(r.failure().errorText+' '+r.url())});
 const loc=s=>page.locator(s), btn=name=>page.getByRole('button',{name,exact:true});
 const measure=async state=>{if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) overflow.push(mode+state)};
 const fit=async (...items)=>{for(const item of items){await item.waitFor();assert(await item.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && r.width>0}),String(item)+' outside screen')}};
 await page.goto(base+'/'); await page.waitForLoadState('networkidle');
 const sub=loc('[data-tool-input=subtitle]'),clip=loc('[data-tool-input=clip]'),start=loc('[data-tool-primary]'),more=loc('.ss-tool-more summary');
 await fit(start,more); await measure('start');
 let fixtures,started=Date.now();
 if(chrome&&!phone){
  const manifest=JSON.parse(await readFile(process.env.SHIPSITE_FIXTURES,'utf8'));
  const assigned=manifest.assignments.filter(a=>a.tool==='cue-sheet');
  fixtures=assigned.map(a=>a.fixture);
  const file=id=>path.join(process.cwd(),manifest.dir,manifest.fixtures[assigned.find(a=>a.input===id).fixture].file);
  started=Date.now(); await sub.setInputFiles(file('subtitle'));await more.click();await clip.setInputFiles(file('clip'));
  await start.click();await loc('[data-error=invalid-subtitle] [role=alert]').waitFor({timeout:480000});
  assert.equal(await loc('[data-error=invalid-subtitle] [role=alert]').innerText(),'No timed lines found. Choose another SRT or VTT file.');ok('PDF recovery','PDF has no timed captions; prompts for SRT/VTT');
 }else{
  await start.press('Enter');await loc('[data-error=missing-subtitle]').waitFor();
  await more.click();await clip.setInputFiles(wav());
 }
 await sub.setInputFiles(data('viaje.srt',lesson));await more.click();await fit(start);await start.click();
 const choice=loc('[data-cue]');await choice.first().waitFor();assert.equal(await choice.count(),160);
 await choice.first().press('Space');await choice.nth(3).check();await fit(btn('Practise selected lines'));await btn('Practise selected lines').click();
 const rows=loc('[data-worksheet] article');await rows.first().waitFor();assert.equal(await rows.count(),2);
 assert.equal(await rows.nth(1).locator('p').first().textContent(),lines[3]);
 await measure('sheet');await fit(rows.first(),btn('Download worksheet'),btn('Print worksheet'),btn('Change selection'));
 ok('import and select',mode+' 2 of 160, verbatim multiline');
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
 if(fixtures)assert(Math.abs(await loc('video').evaluate(v=>v.duration)-52)<3);
 for(const i of [0,1]){
  const button=rows.nth(i).locator('button');await button.click();
  await page.waitForFunction(n=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>n+.08&&v.currentTime<n+5},i*18);
  assert.equal(await button.innerText(),'Pause');await button.press('Enter');
  await page.waitForFunction(()=>document.querySelector('video').paused);await button.getByText('Play line').or(rows.nth(i).getByRole('button',{name:'Play line'})).first().waitFor();
  ok('play and pause',mode+' seek to '+i*18+'s');
 }
 const mark=rows.first().locator('input');await mark.check();await mark.uncheck();await mark.press('Space');assert(await mark.isChecked());
 const download=page.waitForEvent('download');await btn('Download worksheet').click();const d=await download;
 assert.match(d.suggestedFilename(),/\.txt$/);const bytes=await readFile(await d.path());const text=bytes.toString('utf8');
 assert(text.startsWith('Practice worksheet\n\n[x] 00:00:00,000 – 00:00:05,000\n'+lines[0]));assert(text.includes('[ ] 00:00:18,000 – 00:00:23,000\n'+lines[3]));assert(!text.includes(lines[1]));assert.equal(text.match(/Review note:/g)?.length,2);
 downloads.push({name:'worksheet',ok:true,type:'text/plain UTF-8',bytes:bytes.length});
 if(fixtures)realInput.push({tool:'cue-sheet',fixtures,ok:true,finished:true,seconds:(Date.now()-started)/1000,detail:'PDF correctly rejected; recovered with timed SRT, sought and paused MP4, checked worksheet text'});
 await page.evaluate(()=>{window.print=()=>window.printRequested=true});await btn('Print worksheet').click();assert(await page.evaluate(()=>window.printRequested));
 await page.emulateMedia({media:'print'});assert(await loc('.print-note').first().isVisible());await page.emulateMedia({media:'screen'});
 await btn('Change selection').click();assert(await choice.first().isChecked());await choice.first().uncheck();await btn('Practise selected lines').click();assert.equal(await rows.count(),1);
 await btn('Choose another file').click();assert.equal(await clip.evaluate(e=>e.files.length),0);
 await sub.setInputFiles(data('jour.vtt','WEBVTT\n\n00:01.500 --> 00:03.800\nBonne journée !'));await start.click();await choice.check();await btn('Practise selected lines').click();assert.match(await rows.innerText(),/Bonne journée !/);
 ok('mark, print, edit and restart',mode+' prompts visible on paper; WebVTT accepted');
 for(const route of ['contact','privacy','cookies','terms','refund','pricing']){
  await page.goto(base+'/'+route+'/');await page.waitForLoadState('networkidle');await measure(route);
  if(route==='contact'){
   await loc('[name=email]').fill('worksheet-check@example.com');await loc('[name=message]').fill('Preview form verification only. No reply needed.');await btn('Send message').click();await loc('[data-shipsite-status]').filter({hasText:'Message received'}).waitFor();assert.equal(await loc('[name=message]').inputValue(),'');ok('contact',mode+' saved and cleared');
  }
 }
 await page.close();
}
try{await run(false);if(chrome)await run(true)}catch(e){console.error(e.stack);controls.push({name:'flow',ok:false,detail:e.message.slice(0,220)})}finally{await browser.close()}
console.log('VERIFY_LIVE '+JSON.stringify(report));
if(controls.some(c=>!c.ok)||consoleErrors.length||failedRequests.length||overflow.length)process.exitCode=1;
