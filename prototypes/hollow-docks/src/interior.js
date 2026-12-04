import * as T from 'three';
export function createInterior({scene,camera,controls,people,status,selected,resetCamera,canEnter,onStation=()=>{},onExit=()=>{}}){
 const $=id=>document.getElementById(id),root=new T.Group();root.position.set(0,0,125);root.visible=false;scene.add(root);
 const materials={floor:0x66615a,wall:0x827c6d,wood:0x604a36,steel:0x3d464b,cloth:0x494c3f,glass:0x47616c,screen:0x263f43,brass:0xa28d5e};
 const mats=Object.fromEntries(Object.entries(materials).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.83})]));
 const geo=new T.BoxGeometry(1,1,1);
 function box(x,y,z,w,h,d,m){const o=new T.Mesh(geo,mats[m]);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;root.add(o);return o;}
 box(0,-.12,0,16,.24,12,'floor');
 box(0,1.8,-6,16,3.6,.22,'wall');box(-8,1.8,0,.22,3.6,12,'wall');box(8,1.8,0,.22,3.6,12,'wall');
 for(let x=-6;x<=6;x+=3){box(x,2,-5.85,1.8,1.3,.12,'glass');box(x,2,-5.75,.08,1.3,.10,'steel');}
 for(let x=-7;x<=7;x+=2)box(x,.02,0,.035,.025,11.7,'steel');
 for(const x of [-7.7,7.7])for(let z=-5;z<=5;z+=3)box(x,1.8,z,.26,3.6,.26,'steel');
 box(0,.8,-2.8,3.2,.14,1.7,'wood');
 for(const x of [-1.35,1.35])for(const z of [-3.45,-2.15])box(x,.35,z,.13,.7,.13,'steel');
 box(0,.89,-2.8,2.6,.025,1.2,'screen');
 for(let x=-1;x<=1;x+=.5)box(x,.91,-2.8,.025,.018,1,'brass');
 for(let z=-3.2;z<=-2.4;z+=.4)box(0,.91,z,2.4,.018,.025,'brass');
 for(const x of [-1,1])for(const z of [-4.1,-1.5]){box(x,.46,z,.55,.12,.55,'cloth');box(x,.83,z+(z<-3?-.25:.25),.55,.65,.12,'cloth');for(const dx of [-.22,.22])for(const dz of [-.22,.22])box(x+dx,.22,z+dz,.055,.44,.055,'steel');}
 for(let z=-4;z<=1;z+=2.5){for(const y of [.3,1.1,1.9]){box(-6.8,y,z,1.6,.1,1.8,'steel');for(let k=0;k<2;k++)box(-6.8,y+.29,z-.45+k*.9,1,.48,.65,'wood');}for(const x of [-7.55,-6.05])for(const dz of [-.85,.85])box(x,1.15,z+dz,.09,2.3,.09,'steel');}
 box(5.8,.85,-3.6,2.5,.15,1.1,'wood');box(4.8,.4,-3.6,.4,.8,.95,'steel');box(6.8,.4,-3.6,.4,.8,.95,'steel');
 box(6,.99,-3.7,.65,.12,.35,'steel');box(6,1.4,-3.95,.9,.6,.12,'screen');box(6,1.08,-3.95,.12,.3,.12,'steel');
 box(6,.32,2.8,2.5,.64,.95,'cloth');box(6,.95,3.2,2.5,.75,.25,'cloth');for(const x of [4.8,7.2])box(x,.67,2.8,.23,.55,.95,'cloth');
 box(6,.42,1.2,1.6,.12,.75,'wood');
 for(const [x,z] of [[-5,-3],[0,-2],[5,-3],[0,4]]){const l=new T.PointLight(0xffd6a2,28,15,2);l.position.set(x,3.5,z);root.add(l);}
 const ambient=new T.HemisphereLight(0xd2dce2,0x6f6050,1.5);root.add(ambient);
 const spots=[{id:'planning',name:'Planning table',x:0,z:-.8,description:'Review the district and plan crew operations.'},{id:'storage',name:'Storage',x:-4.7,z:0,description:'Inspect the headquarters stockroom.'},{id:'office',name:'Office',x:4.3,z:-1.9,description:'Review headquarters business records.'},{id:'lounge',name:'Crew lounge',x:4.6,z:2.2,description:'A place for the crew to regroup.'}];
 const buttons=$('interior-spots');let active=false,station=null,snapshot=[],hiddenObjects=[],oldFog=null,oldBg=null;
 function visit(id){if(!active)return false;const s=spots.find(s=>s.id===id);if(!s)return false;station=id;onStation(id);const p=people[selected()];p.root.position.set(s.x,0,125+s.z);p.root.rotation.y=Math.PI;status(s.description);$('interior-info').textContent=s.name+' — '+s.description;for(const b of buttons.children)b.setAttribute('aria-pressed',String(b.dataset.station===id));return true;}
 for(const s of spots){const b=document.createElement('button');b.textContent=s.name;b.dataset.station=s.id;b.setAttribute('aria-pressed','false');b.onclick=()=>visit(s.id);buttons.append(b);}
 function enter(){
  if(!canEnter())return false;resetCamera();snapshot=people.map(p=>({position:p.root.position.clone(),rotation:p.root.rotation.y,visible:p.root.visible}));
  const crewRoots=new Set(people.map(p=>p.root));hiddenObjects=scene.children.filter(o=>o!==root&&!crewRoots.has(o)).map(o=>[o,o.visible]);for(const [o] of hiddenObjects)o.visible=false;
  oldFog=scene.fog;oldBg=scene.background;scene.fog=null;scene.background=new T.Color(0x171b20);
  root.visible=true;active=true;station=null;
  people.forEach((p,i)=>{p.target=null;p.root.visible=i<3;if(i<3)p.root.position.set((i-1)*1.3,0,129);});
  controls.target.set(0,0,125);camera.position.set(13,15,143);controls.minDistance=5;controls.maxDistance=42;controls.update();
  $('interior').textContent='Exit HQ';$('interior-panel').hidden=false;$('combat').disabled=true;$('inspect').disabled=true;$('night').disabled=true;$('weather').disabled=true;
  $('interior-info').textContent='Hollow Freight headquarters — choose a station.';status('Inside headquarters. Select a crew member and a station.');
  return true;
 }
 function exit(){
  if(!active)return;onExit();active=false;root.visible=false;station=null;
  for(const [o,v] of hiddenObjects)o.visible=v;scene.fog=oldFog;scene.background=oldBg;
  people.forEach((p,i)=>{p.root.position.copy(snapshot[i].position);p.root.rotation.y=snapshot[i].rotation;p.root.visible=snapshot[i].visible;p.target=null;});
  $('interior').textContent='Enter HQ';$('interior-panel').hidden=true;for(const id of ['combat','inspect','night','weather'])$(id).disabled=false;
  for(const b of buttons.children)b.setAttribute('aria-pressed','false');
  resetCamera();status('Returned to Hollow Docks.');
 }
 $('interior').onclick=()=>active?exit():enter();
 return {active:()=>active,visit,exit,reset:()=>{if(active){controls.target.set(0,0,125);camera.position.set(13,15,143);controls.update();}},snapshot:()=>({active,station})};
}
