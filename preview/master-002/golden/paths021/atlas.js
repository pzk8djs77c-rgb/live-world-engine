import {createSheet} from './sheet.js'
export function install(options){
 const {params}=options
 const map=params.get('map021c')!=='0'?createSheet(options):null
 let auto=params.get('atlas')==='1'
 window.addEventListener('pagehide',e=>{if(!e.persisted)map?.dispose()})
 return {frame(){if(auto){auto=false;map?.open()}}}
}
