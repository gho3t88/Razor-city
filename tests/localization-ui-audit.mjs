import ts from "typescript";
import fs from "node:fs";
const dir="src/components/razor";
let total=0;
for(const file of fs.readdirSync(dir).filter(f=>f.endsWith(".tsx"))){
 const path=dir+"/"+file;
 const source=ts.createSourceFile(path,fs.readFileSync(path,"utf8"),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const gaps=new Set();
 function walk(node){
  if(ts.isJsxText(node)){
    const s=node.getText(source).replace(/\s+/g," ").trim();
    if(/[a-zA-Z]{2,}/.test(s)&&!/^(RAZOR|CITY|RAZOR CITY|SWITCH|HOLLOW HARBOR|XP|VS|N ↑)$/.test(s))gaps.add("text: "+s);
  }
  if(ts.isJsxAttribute(node)&&["aria-label","title","label","detail","placeholder","alt"].includes(node.name.getText(source))&&node.initializer&&ts.isStringLiteral(node.initializer)&&node.initializer.text.trim())gaps.add(node.name.getText(source)+": "+node.initializer.text);
  ts.forEachChild(node,walk);
 }
 walk(source);
 if(gaps.size){total+=gaps.size;console.error(file+"\n"+[...gaps].map(s=>"  "+s).join("\n"));}
}

if(total)throw new Error(`${total} untranslated static JSX entries`);
console.log("PASS no untranslated static JSX or accessibility attributes in game components");
