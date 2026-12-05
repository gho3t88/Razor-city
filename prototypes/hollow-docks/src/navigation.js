// Prototype-only street network. Routes stay within the clear road corridor.
export const bounds={minX:-17,maxX:17,minZ:-12,maxZ:12};
export function streetTarget(x,z){return {x:Math.max(bounds.minX,Math.min(bounds.maxX,x)),z:Math.max(bounds.minZ,Math.min(bounds.maxZ,z))};}
export function stepToward(current,target,step){const dx=target.x-current.x,dz=target.z-current.z,d=Math.hypot(dx,dz);if(d<=step)return {x:target.x,z:target.z,done:true};return {x:current.x+dx/d*step,z:current.z+dz/d*step,done:false};}
