import assert from "node:assert/strict";
import {languages, rows, resolveLanguage, translate, translateMessage, formatTranslation} from "../src/lib/localization-catalog";
assert.equal(languages.length,11);
assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
for(const row of rows){
  assert.equal(row.length,languages.length,row[0]);
  for(const value of row) assert.ok(value.trim(),row[0]);
  for(const lang of languages) assert.equal(translate(lang,row[0]),row[languages.indexOf(lang)]);
}
assert.equal(resolveLanguage("es-MX"),"es");
assert.equal(resolveLanguage("pt_BR"),"pt");
assert.equal(resolveLanguage("zh-Hans-CN"),"zh");
assert.equal(resolveLanguage("ja-JP"),"ja");
assert.equal(resolveLanguage("xx-XX"),"en");
assert.equal(translate("de","unknown key"),"unknown key");
assert.equal(translate("es","Market"),"Mercado");
assert.equal(translate("ja","Welcome to Razor City"),"Razor Cityへようこそ");
console.log("Localization catalog passed: "+rows.length+" keys, "+languages.length+" locales");

for(const row of rows){
 const placeholders=(s:string)=>[...s.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(m=>m[1]).sort();
 for(const value of row) assert.deepEqual(placeholders(value),placeholders(row[0]),row[0]);
}
assert.equal(formatTranslation("ja","Buy {quantity} {product} for {price}?",{quantity:5,product:"Test",price:"$20"}),"Testを5個、$20で購入しますか？");
assert.equal(formatTranslation("en","Week {week} results",{week:3}),"Week 3 results");

assert.equal(translateMessage("es","Bought 12 Yellow Dust for $240."),"Compraste 12 de Yellow Dust por $240.");
assert.equal(translateMessage("ja","Boss, we've got 2 wounded. Get them patched up before the next week."),"ボス、負傷者が2人いる。来週までに治療してくれ。");
assert.equal(translateMessage("en","Bought 12 Yellow Dust for $240."),"Bought 12 Yellow Dust for $240.");
assert.equal(translateMessage("de","Unrecognized sentence."),"Unrecognized sentence.");
