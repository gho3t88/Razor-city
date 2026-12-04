import * as T from 'three';

// Batched decorative geometry stays outside the playable street corridor.
export function createAtmosphere(scene, road, water) {
  let seed=4271;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const object=new T.Object3D();
  function batch(specs,material,geometry=new T.BoxGeometry(1,1,1),shadow=true) {
    const mesh=new T.InstancedMesh(geometry,material,specs.length);
    specs.forEach(([x,y,z,w,h,d,ry=0],i)=>{
      object.position.set(x,y,z);object.scale.set(w,h,d);object.rotation.set(0,ry,0);
      object.updateMatrix();mesh.setMatrixAt(i,object.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh);return mesh;
  }
  const metal=new T.MeshStandardMaterial({color:0x4b5357,roughness:.78,metalness:.3});
  const stone=new T.MeshStandardMaterial({color:0x85837a,roughness:.94});
  const posts=[],rails=[],seams=[],vents=[],stains=[],windows=[];
  // Waterfront railing, curb expansion joints, drain covers and roof ducts.
  for(let x=-38;x<=38;x+=2.5){posts.push([x,.8,-22.65,.09,1.1,.09]);if(x<36)rails.push([x+1.25,1.3,-22.65,2.5,.065,.065]);}
  for(let x=-35;x<=35;x+=2.1)for(const z of [-15,15])seams.push([x,.206,z,.025,.008,2.8]);
  for(let x=-31;x<=31;x+=6.2)for(const z of [-13.2,13.2]){stains.push([x,.018,z,.52,.012,.42]);for(let j=-2;j<=2;j++)rails.push([x+j*.085,.026,z,.027,.012,.36]);}
  for(const [x,z,h] of [[-25,-4,6.5],[25,-4,7.3],[-10,-18,5.4],[12,-18,4.9],[-24,18,5.7],[24,18,5.5]]){
    for(let i=0;i<3;i++){vents.push([x-2+i*2,h+.38,z+1,.8,.36,.8]);rails.push([x-2+i*2,h+.57,z+1,.9,.07,.9]);}
    for(let i=0;i<4;i++)windows.push([x-3+i*2,h*.68,z+(Math.abs(z)===4?7.68:2.68),.35,.65,.045]);
  }
  batch(posts,metal);batch(rails,metal);batch(seams,stone,undefined,false);batch(vents,metal);batch(stains,metal,undefined,false);
  const warm=new T.MeshStandardMaterial({color:0x9b8768,emissive:0xffba76,emissiveIntensity:.04,roughness:.65});
  batch(windows,warm,undefined,false);
  // A distant port skyline gives the scene a horizon rather than a bare edge.
  const skyline=[];
  for(let i=0;i<22;i++){const height=4+rand()*14;skyline.push([-65+i*6.1,height/2-1,-67-rand()*8,3+rand()*4,height,4+rand()*5]);}
  batch(skyline,new T.MeshStandardMaterial({color:0x56666b,roughness:1}),undefined,false);
  // Puddle highlights are stylized material overlays, not planar reflections.
  const puddleMaterial=new T.MeshStandardMaterial({color:0x657b85,roughness:.18,metalness:.25,transparent:true,opacity:.55,depthWrite:false});
  const puddleSpecs=Array.from({length:35},()=>[rand()*66-33,.023,(rand()>.5?1:-1)*(10+rand()*2.6),.5+rand()*2,.01,.3+rand()*.75,rand()*Math.PI]);
  const puddles=batch(puddleSpecs,puddleMaterial,new T.CylinderGeometry(.5,.5,1,14),false);puddles.visible=false;
  const count=700, positions=new Float32Array(count*6), drops=[];
  for(let i=0;i<count;i++)drops.push({x:rand()*78-39,y:rand()*25,z:rand()*53-25,speed:12+rand()*9});
  const rainGeo=new T.BufferGeometry();const attribute=new T.BufferAttribute(positions,3);attribute.setUsage(T.DynamicDrawUsage);rainGeo.setAttribute('position',attribute);
  const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc2d6e1,transparent:true,opacity:.32,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
  let wet=false,night=false,high=true;
  const originalRoadColor=road.color.clone(),originalWaterColor=water.color.clone();
  function apply(){
    rain.visible=wet;puddles.visible=wet;road.roughness=wet?.24:.68;
    road.color.copy(originalRoadColor).multiplyScalar(wet?.64:1);
    water.roughness=wet?.42:.29;water.color.copy(originalWaterColor).multiplyScalar(wet?.8:1);
    warm.emissiveIntensity=night?1.8:.04;
    rainGeo.setDrawRange(0,(high?count:240)*2);
  }
  function setWeather(value){wet=Boolean(value);apply();}
  function setNight(value){night=Boolean(value);apply();}
  function setQuality(value){high=Boolean(value);apply();}
  function update(dt){
    if(!wet)return;
    for(let i=0;i<(high?count:240);i++){const p=drops[i];p.y-=p.speed*dt;p.x+=dt*1.3;if(p.y<.05){p.y=22+rand()*3;p.x=rand()*78-39;p.z=rand()*53-25;}const k=i*6;positions.set([p.x,p.y,p.z,p.x+.09,p.y-.55,p.z+.035],k);}
    attribute.needsUpdate=true;
  }
  apply();return {setWeather,setNight,setQuality,update,state:()=>({wet,night,high,rainVisible:rain.visible,puddlesVisible:puddles.visible})};
}
