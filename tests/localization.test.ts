import assert from "node:assert/strict";
import {languages, rows, resolveLanguage, translate} from "../src/lib/localization-catalog";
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
