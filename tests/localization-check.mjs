import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
const server=await createServer({server:{host:"127.0.0.1",port:5186}});
await server.listen();
const browser=await chromium.launch();
try {
 const page=await browser.newPage({locale:"es-MX",viewport:{width:390,height:844}});
 const errors=[]; page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:5186");
 const selector=page.getByTestId("language-selector");
 await page.getByRole("button",{name:"Toma los muelles",exact:true}).waitFor();
 assert.equal(await page.locator("html").getAttribute("lang"),"es");
 assert.equal(await selector.locator("option").count(),12);
 await selector.selectOption("en");
 await page.getByRole("button",{name:"Take the docks",exact:true}).click();
 await page.getByRole("button",{name:"Skip tutorial",exact:true}).click();
 await page.getByRole("button",{name:"Game options",exact:true}).click();
 const snapshot=()=>page.evaluate(()=>localStorage.getItem("razor-city-save-v1"));
 const before=await snapshot(); assert.ok(before);
 await selector.selectOption("de");
 await page.getByRole("heading",{name:"SPIELOPTIONEN",exact:true}).waitFor();
 assert.equal(await page.locator("html").getAttribute("lang"),"de");
 assert.equal(await snapshot(),before,"Locale changes must not alter game save");
 for(const code of ["es","pt","de","fr","tr","ru","id","ja","ko","zh","en"]){
   await selector.selectOption(code);
   assert.equal(await page.locator("html").getAttribute("lang"),code==="zh"?"zh-Hans":code);
   assert.ok(await selector.isVisible());
   for (const viewport of [{width:320,height:568},{width:393,height:760},{width:852,height:393}]) {
     await page.setViewportSize(viewport);
     assert.ok(await selector.isVisible(),code+" language control");
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,code+" horizontal overflow");
   }
   await page.setViewportSize({width:390,height:844});
 }
 await selector.selectOption("ja");
 await page.reload();
 await page.getByTestId("language-selector").waitFor();
 assert.equal(await page.getByTestId("language-selector").inputValue(),"ja");
 assert.equal(await page.locator("html").getAttribute("lang"),"ja");
 await page.getByTestId("language-selector").selectOption("en");
 await page.getByRole("button",{name:/^Continue/}).click();
 await page.getByRole("button",{name:"Game options",exact:true}).waitFor();
 assert.deepEqual(errors,[]);
 console.log("PASS automatic locale, 11 language switches, save protection and preference persistence");
} finally {await browser.close();await server.close();}
