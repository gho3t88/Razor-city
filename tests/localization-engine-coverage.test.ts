import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import ts from "typescript";
import {rows,languages,translateMessage} from "../src/lib/localization-catalog";
const keys=new Set(rows.map(row=>row[0]));
const files=readdirSync("src/game").filter(name=>name.endsWith(".ts"));
const missing:string[]=[];
let checked=0;
for(const file of files){
 const path="src/game/"+file;
 const source=ts.createSourceFile(path,readFileSync(path,"utf8"),ts.ScriptTarget.Latest,true);
 function visit(node:ts.Node){
   // Literal validation errors and player-facing content properties must exist in every pack.
   let value:string|undefined;
   if(ts.isCallExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==="fail"&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0]))value=node.arguments[0].text;
   if(ts.isPropertyAssignment(node)&&ts.isIdentifier(node.name)&&["error","blurb","description","reply"].includes(node.name.text)&&ts.isStringLiteral(node.initializer))value=node.initializer.text;
   if(value&&value.trim()){checked++;if(!keys.has(value))missing.push(path+": "+value);}
   ts.forEachChild(node,visit);
 }
 visit(source);
}
assert.deepEqual(missing,[],"Untranslated literal engine messages");
assert.equal(translateMessage("de","Escape failed. $200 and 3 unreserved units lost. You got back to your starting block."),"Flucht gescheitert. $200 und 3 unreservierte Einheiten verloren. Zurück im Startviertel.");
for(const lang of languages.filter(l=>l!=="en"))assert.notEqual(translateMessage(lang,"Bought 12 Yellow Dust for $240."),"Bought 12 Yellow Dust for $240.");
console.log("PASS fixed game-engine message coverage: "+checked+" source messages");
