import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const directory=new URL('../public/art/pbr/',import.meta.url);
await mkdir(directory,{recursive:true});
const materials={brick:'factory_brick',asphalt:'asphalt_02',concrete:'concrete_floor_02',roof:'corrugated_iron'};
const entries=[];
for(const [surface,asset] of Object.entries(materials)){
 for(const [kind,suffix] of [['color','diff'],['normal','nor_gl'],['roughness','rough']]){
  const url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+asset+'/'+asset+'_'+suffix+'_1k.jpg';
  const file=surface+'-'+kind+'.jpg';
  const dest=new URL(file,directory);
  let bytes;
  try{bytes=await readFile(dest);}catch{
   const response=await fetch(url,{signal:AbortSignal.timeout(60000)});
   if(!response.ok)throw Error('Asset download failed: '+url+' '+response.status);
   bytes=Buffer.from(await response.arrayBuffer());
  }
  if(bytes.length<1000||bytes[0]!==255||bytes[1]!==216)throw Error('Not a JPEG: '+url);
  await writeFile(dest,bytes);
  entries.push({file,source:url,assetPage:'https://polyhaven.com/a/'+asset,license:'CC0-1.0',sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length});
 }
}
await writeFile(new URL('manifest.json',directory),JSON.stringify(entries,null,2));
console.log('Bundled '+entries.length+' offline CC0 texture maps ('+entries.reduce((sum,e)=>sum+e.bytes,0)+' bytes).');
