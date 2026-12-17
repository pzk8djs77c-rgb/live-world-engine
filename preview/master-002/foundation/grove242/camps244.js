export const camps=[[27,-27],[-32.25,31.6]];
export const pads=[2.36,2.42];
export const campRadius=3.3;
export const campDistance=(x,z)=>Math.min(...camps.map(p=>Math.hypot(x-p[0]-.6,z-p[1])));
