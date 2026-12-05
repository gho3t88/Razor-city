// Shared dimensions for routing, parking, street furniture and regression checks.
export const ROAD={limit:36,lanes:[-11,10.5],parkZ:13.25,maxWidth:2.15,maxLength:4.7,clearance:.20,vehicleHeight:2.8};
export const parkingSlots=[{x:-28,z:ROAD.parkZ},{x:0,z:ROAD.parkZ},{x:28,z:ROAD.parkZ}];
export const lampSlots=[...[-32,-24,-16,-8,0,8,16,24,32].map(x=>({x,z:Math.abs(x)<=8?16.5:15.2})),...[-32,-16,-8,0,8,16,32].map(x=>({x,z:-13.9}))];
export function wrapRoad(x){const span=2*ROAD.limit;return ((x+ROAD.limit)%span+span)%span-ROAD.limit;}
export function laneSweep(z,width=ROAD.maxWidth,length=ROAD.maxLength){return {minX:-ROAD.limit-length/2,maxX:ROAD.limit+length/2,minZ:z-width/2,maxZ:z+width/2};}
export function overlap(a,b,margin=ROAD.clearance){return a.minX<b.maxX+margin&&a.maxX>b.minX-margin&&a.minZ<b.maxZ+margin&&a.maxZ>b.minZ-margin;}
export function clearanceIssues(footprints){const issues=[];for(const f of footprints)for(const z of ROAD.lanes)if(overlap(laneSweep(z),f))issues.push({name:f.name,lane:z});return issues;}
export function circularGap(a,b){const d=Math.abs(wrapRoad(a)-wrapRoad(b));return Math.min(d,ROAD.limit*2-d);}
