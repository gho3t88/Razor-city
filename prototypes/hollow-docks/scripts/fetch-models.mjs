import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../public/art/models/',import.meta.url);
const assets=['covered_car','street_lamp_02','fire_hydrant','security_camera_02','rollershutter_window_01','metal_trash_can'];
const manifest=[];
async function download(url){
 if(url.protocol!=='https:'||url.hostname!=='dl.polyhaven.org')throw Error('Unexpected asset origin: '+url);
 const res=await fetch(url,{signal:AbortSignal.timeout(90000)});
 if(!res.ok)throw Error('Model download failed: '+url+' '+res.status);
 return Buffer.from(await res.arrayBuffer());
}
for(const id of assets){
 const dir=new URL(id+'/',root);await mkdir(dir,{recursive:true});
 const source=new URL('https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/'+id+'/'+id+'_1k.gltf');
 let doc;const local=new URL('model.gltf',dir),record=new URL('source.json',dir);
 try{const cached=JSON.parse(await readFile(record,'utf8'));doc=JSON.parse(await readFile(local,'utf8'));for(const f of cached.files){const b=await readFile(new URL(f.name,dir));if(createHash('sha256').update(b).digest('hex')!==f.sha256)throw Error('Cache checksum mismatch');}manifest.push(cached);continue;}catch{}
 doc=JSON.parse((await download(source)).toString('utf8'));
 if(doc.asset?.version!=='2.0'||!doc.meshes?.length)throw Error('Invalid glTF: '+id);
 const files=[];
 for(const [type,items] of [['buffer',doc.buffers??[]],['image',doc.images??[]]]){
  for(const [i,item] of items.entries()){
   if(!item.uri||item.uri.startsWith('data:'))continue;
   const url=new URL(item.uri,source),ext=url.pathname.split('.').pop().toLowerCase();
   if(!['bin','jpg','jpeg','png','webp'].includes(ext))throw Error('Unexpected model resource type: '+ext);
   const name=type+'-'+i+'.'+ext;
   // Poly Haven's glTF package uses a local textures/ folder, while the CDN
   // hosts the texture files separately under Models/jpg or Models/png.
   const candidates=[url];
   if(type==='image'){
    const basename=url.pathname.split('/').pop();
    candidates.push(new URL('https://dl.polyhaven.org/file/ph-assets/Models/'+(ext==='jpeg'?'jpg':ext)+'/1k/'+id+'/'+basename));
    candidates.push(new URL('https://dl.polyhaven.org/file/ph-assets/Textures/'+(ext==='jpeg'?'jpg':ext)+'/1k/'+id+'/'+basename));
   }
   let bytes,actualURL;
   for(const candidate of candidates){try{bytes=await download(candidate);actualURL=candidate;break;}catch(e){console.warn(String(e));}}
   if(!bytes)throw Error('Missing model dependency '+id+'/'+item.uri);
   await writeFile(new URL(name,dir),bytes);
   files.push({name,source:actualURL.href,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
   item.uri=name;
  }
 }
 const bytes=Buffer.from(JSON.stringify(doc));await writeFile(local,bytes);
 files.push({name:'model.gltf',source:source.href,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 const entry={id,license:'CC0-1.0',assetPage:'https://polyhaven.com/a/'+id,files};
 await writeFile(record,JSON.stringify(entry,null,2));manifest.push(entry);
 console.log('Bundled '+id+' ('+files.reduce((a,f)=>a+f.bytes,0)+' bytes)');
}
// Public-domain vehicle meshes, with all textures embedded in the GLB.
const vehicles=[
 ['sedan90','1990s-family-sedan','9d427c92b969bace14d6a8feaa822a13d56051478535ccf874cef4186a0c63f4'],
 ['minivan90','1990s-minivan','4ec63afd0831f2f2ed65b74b0bc8330a47564b020a3c85cb00cc7fc95ceb8ace']
];
for(const [id,slug,hash] of vehicles){
 const dir=new URL(id+'/',root);await mkdir(dir,{recursive:true});
 const source='https://cdn.mint.gg/owned-artifacts/'+hash;
 const path=new URL('model.glb',dir);
 let bytes;
 try{bytes=await readFile(path);}catch{
  const res=await fetch(source,{signal:AbortSignal.timeout(90000)});
  if(!res.ok)throw Error('Vehicle download failed: '+id+' '+res.status);
  bytes=Buffer.from(await res.arrayBuffer());
 }
 if(bytes.length<20||bytes.length>8*1024*1024||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid vehicle GLB '+id);
 const jsonLength=bytes.readUInt32LE(12);
 const doc=JSON.parse(bytes.toString('utf8',20,20+jsonLength));
 if(!doc.meshes?.length||doc.buffers?.some(b=>b.uri)||doc.images?.some(i=>i.uri))throw Error('Vehicle must be self-contained '+id);
 await writeFile(path,bytes);
 manifest.push({id,license:'CC0-1.0',assetPage:'https://mint.gg/free-3d-models/'+slug,files:[{name:'model.glb',source,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}]});
 console.log('Bundled '+id+' ('+bytes.length+' bytes)');
}
await writeFile(new URL('manifest.json',root),JSON.stringify(manifest,null,2));
