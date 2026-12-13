/* Visual replay of already settled regional trade; never mutates resources. */
(function(global){
'use strict';
function record(region,trade){
 if(!Number.isInteger(region.trades)||region.trades<1||!Number.isInteger(trade.day)||![trade.foodId,trade.woodId].every(i=>Number.isInteger(i)&&i>=0&&i<=3)||trade.foodId===trade.woodId||![trade.food,trade.wood].every(v=>Number.isInteger(v)&&v>0))throw Error('Invalid trade');
 const log=region.caravanLog??(region.caravanLog=[]);
 if(log.some(e=>e.id===region.trades))return;
 log.push({id:region.trades,day:trade.day,foodId:trade.foodId,woodId:trade.woodId,food:trade.food,wood:trade.wood});
 if(log.length>48)log.splice(0,log.length-48);
}
function recent(region,day){return (region.caravanLog??[]).filter(e=>e.day<=day&&day-e.day<2).map(e=>({...e}));}
global.LWECaravanLog=Object.freeze({record,recent});
})(globalThis);
