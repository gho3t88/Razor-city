import * as T from 'three';
import {ROAD} from './road-layout.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const modelStatus={loaded:0,failed:0,total:8,instances:0,triangles:0};
const loader=new GLTFLoader(),cache=new Map();
const binaryModels=new Set(['sedan90','minivan90']);
function load(id){
 if(!cache.has(id))cache.set(id,loader.loadAsync(import.meta.env.BASE_URL+'art/models/'+id+(binaryModels.has(id)?'/model.glb':'/model.gltf')).then(g=>{
  g.scene.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(g.scene),size=bounds.getSize(new T.Vector3());
  if(bounds.isEmpty()||![size.x,size.y,size.z].every(Number.isFinite)||Math.max(size.x,size.y,size.z)<=0)throw Error('Invalid model bounds: '+id);
  let triangles=0;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  modelStatus.loaded++;
  return {scene:g.scene,bounds,size,triangles};
 }).catch(e=>{modelStatus.failed++;console.warn('Model unavailable:',id,e);return null;}));
 return cache.get(id);
}
export function placeModel(id,parent,{x=0,y=0,z=0,width,height,length,angle=0,replace=[],vehicle=false}={}){
 return load(id).then(asset=>{
  if(!asset)return false;
  const wrapper=new T.Group(),model=asset.scene.clone(true);
  const center=asset.bounds.getCenter(new T.Vector3());
  // Normalize local origin to footprint center and ground, keeping authored proportions.
  model.position.sub(new T.Vector3(center.x,asset.bounds.min.y,center.z));
  let scale=height?height/asset.size.y:length?length/Math.max(asset.size.x,asset.size.z):width/asset.size.x;
  if(vehicle){const long=Math.max(asset.size.x,asset.size.z),wide=Math.min(asset.size.x,asset.size.z);scale=Math.min(scale,ROAD.maxWidth/wide,ROAD.maxLength/long,ROAD.vehicleHeight/asset.size.y);if(asset.size.x>asset.size.z){const alignment=new T.Group();alignment.rotation.y=Math.PI/2;alignment.add(model);wrapper.add(alignment);}else wrapper.add(model);}else wrapper.add(model);
  if(!Number.isFinite(scale)||scale<=0)return false;
  wrapper.scale.setScalar(scale);wrapper.rotation.y=angle;
  wrapper.position.set(x,y,z);parent.add(wrapper);
  for(const o of replace)o.visible=false;
  modelStatus.instances++;modelStatus.triangles+=asset.triangles;
  return true;
 });
}
