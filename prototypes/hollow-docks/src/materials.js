import * as T from 'three';
export const pbrStatus={loaded:0,failed:0,total:12};
const loader=new T.TextureLoader();
export function applyPhotographicMaterials(materials,renderer){
 const tasks=[];
 for(const [name,material] of Object.entries(materials)){
  const repeat=material.map.repeat.clone();
  for(const [kind,field] of [['color','map'],['normal','normalMap'],['roughness','roughnessMap']]){
   tasks.push(loader.loadAsync(import.meta.env.BASE_URL+'art/pbr/'+name+'-'+kind+'.jpg').then(texture=>{
    texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.copy(repeat);
    texture.colorSpace=kind==='color'?T.SRGBColorSpace:T.NoColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    if(kind==='color')material.map.dispose();
    material[field]=texture;material.needsUpdate=true;pbrStatus.loaded++;
   }).catch(error=>{pbrStatus.failed++;console.warn('Photographic map unavailable',name,kind,error);}));
  }
  material.normalScale.set(.7,.7);
 }
 return Promise.all(tasks);
}
