// WORLD-001B: outer terrain grid; original core [0..128] x [0..142] is untouched.
export const NX=128,NZ=142,PAD=24,STEP=2.5;
export const xs=[-24,-12,0,32,64,96,128,140,152];
export const zs=[-24,-12,0,36,72,108,142,154,166];
export function offsetAt(i){if(i<0)return -56+i*STEP;if(i>NX)return 56+(i-NX)*STEP;const u=i/NX*2-1;return Math.sign(u)*(Math.abs(u)*20+Math.abs(u)**3*36)}
export function zAt(j){if(j<0)return 26-j*STEP;if(j>NZ)return -49-(j-NZ)*STEP;const k=j/NZ;return 26-k*(53+22*k)}
export function core(i,j){return i>=0&&i<=NX&&j>=0&&j<=NZ}
export function outerTiles(){const tiles=[];for(let a=0;a<xs.length-1;a++)for(let b=0;b<zs.length-1;b++){const i0=xs[a],i1=xs[a+1],j0=zs[b],j1=zs[b+1];if(core(i0,j0)&&core(i1,j1))continue;tiles.push({i0,i1,j0,j1})}return tiles}
export function lodFor(distance,previous){if(previous==='near'&&distance<35)return 'near';if(previous==='far'&&distance>=29&&distance<78)return 'far';if(previous==='off'&&distance>=70)return 'off';return distance<32?'near':distance<74?'far':'off'}
