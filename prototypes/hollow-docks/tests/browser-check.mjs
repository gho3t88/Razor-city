import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4178','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4178')).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1000,height:700}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4178');
 await page.waitForFunction(()=>window.__hollowDocks?.sceneReady,{},{timeout:30000});
 const trafficBefore=await page.evaluate(()=>window.__hollowDocks.trafficState().vehicles[0].x);
 await page.waitForFunction(x=>Math.abs(window.__hollowDocks.trafficState().vehicles[0].x-x)>.3,trafficBefore,{timeout:30000});
 await page.getByRole('button',{name:'Jax',exact:true}).click();
 assert.equal(await page.locator('#selection').textContent(),'Jax');
 const before=await page.evaluate(()=>window.__hollowDocks.crewPosition(1));
 const target=await page.evaluate(()=>window.__hollowDocks.screenPoint(5,-3));
 await page.mouse.click(target.x,target.y);
 await page.waitForFunction(b=>Math.abs(window.__hollowDocks.crewPosition(1).x-b.x)>.4,before,{timeout:30000});
 await page.screenshot({path:'day-preview.png'});
 await page.getByRole('button',{name:'Inspect crew',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.inspectState().inspecting),true);
 assert.ok(await page.evaluate(()=>window.__hollowDocks.inspectState().distance<8));
 for(const [i,name] of ['Switch','Jax','Mina'].entries()){
   await page.getByRole('button',{name,exact:true}).click();
   assert.equal(await page.evaluate(()=>window.__hollowDocks.inspectState().selected),i);
   assert.equal(await page.evaluate(j=>window.__hollowDocks.crewProfile(j).name,i),name);
   await page.screenshot({path:name.toLowerCase()+'-preview.png'});
 }
 await page.getByRole('button',{name:'District view',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.inspectState().inspecting),false);
 await page.getByRole('button',{name:'Night',exact:true}).click();
 await page.getByRole('button',{name:'Day',exact:true}).waitFor();
 await page.getByRole('button',{name:'High',exact:true}).click();
 await page.getByRole('button',{name:'Low',exact:true}).waitFor();
 await page.getByRole('button',{name:'Rotate',exact:true}).click();
 await page.screenshot({path:'night-preview.png'});
 await page.getByRole('button',{name:'Rain',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>window.__hollowDocks.weatherState()),{wet:true,night:true,high:false,rainVisible:true,puddlesVisible:true});
 await page.screenshot({path:'rain-preview.png'});
 await page.getByRole('button',{name:'Clear',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.weatherState().rainVisible),false);
 await page.getByRole('button',{name:'Combat demo',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState().round),1);
 await page.waitForFunction(()=>!window.__hollowDocks.trafficState().running);
 await page.getByRole('button',{name:'Rival 1 · 100 HP',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState().units[0].ammo),3);
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState().units[0].ap),1);
 await page.getByRole('button',{name:'Reload',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState().units[0].ammo),4);
 await page.screenshot({path:'combat-preview.png'});
 await page.getByRole('button',{name:'End turn',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState().round),2);
 await page.getByRole('button',{name:'Exit encounter',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.combatState()),null);
 const outside=await page.evaluate(()=>window.__hollowDocks.crewPosition(0));
 await page.getByRole('button',{name:'Enter HQ',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.interiorState().active),true);
 await page.waitForFunction(()=>!window.__hollowDocks.trafficState().running);
 assert.equal(await page.getByRole('button',{name:'Combat demo',exact:true}).isDisabled(),true);
 for(const [name,id] of [['Planning table','planning'],['Storage','storage'],['Office','office'],['Crew lounge','lounge']]){
   await page.getByRole('button',{name,exact:true}).click();
   assert.equal(await page.evaluate(()=>window.__hollowDocks.interiorState().station),id);
 }
 await page.screenshot({path:'headquarters-preview.png'});
 await page.getByRole('button',{name:'Exit HQ',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.__hollowDocks.interiorState().active),false);
 assert.deepEqual(await page.evaluate(()=>window.__hollowDocks.crewPosition(0)),outside);
 await page.waitForFunction(()=>window.__hollowDocks.trafficState().running);
 await page.setViewportSize({width:393,height:760});
 await page.getByRole('button',{name:'Reset view'}).click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:'mobile-preview.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS WebGL initialization, crew movement, night mode, graphics setting, camera controls, crew inspection and mobile viewport');
}finally{await browser?.close();server.kill();}
