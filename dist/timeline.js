const clamp=v=>Math.min(1,Math.max(0,v));
function ease(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
const wrap=(n,m=1)=>((n%m)+m)%m;
// Allow more scroll distance for actions with several distinct beats.
const actions=[.79,.99,.98,.745,.91,.7,.765,.67,.88,1.19];
const joins=actions.map((_,i)=>i===0?.204:[2,5,6,7].includes(i)?.134:.12);
const leadIn=i=>joins[wrap(i-1,actions.length)];
const distances=actions.map((n,i)=>leadIn(i)+n+joins[i]);
const count=distances.length;
const stops=[0];
for(const distance of distances)stops.push(stops.at(-1)+distance);
const total=stops.at(-1);
const seam=.105;
function address(i,t=0){return (stops[i]+t*distances[i])/total}
function sceneAddress(i,p=0){return (stops[i]+leadIn(i)+actions[i]*clamp(p))/total}
function locate(v,reduced=false){
  const x=wrap(v)*total;
  let i=0;
  while(i<count-1&&x>=stops[i+1])i++;
  const within=x-stops[i],duration=distances[i];
  // Both sides of a join share the same travel, independent of action length.
  const start=leadIn(i),end=joins[i];
  const u=within<start?seam*within/start:duration-within<end?1-seam*(duration-within)/end:
    seam+(within-start)*(1-2*seam)/actions[i];
  return frame((i+u)/count,reduced);
}
function frame(v,reduced=false){
  const time=wrap(Math.round(v*count*1e9),count*1e9)/1e9;
  const id=Math.floor(time),fraction=time-id;
  const phase=clamp((fraction-seam)/(1-2*seam));
  const before=fraction<seam,after=fraction>1-seam;
  const fade=reduced?0:before?.5*(1-ease(0,seam,fraction)):after?.5*ease(1-seam,1,fraction):0;
  return {id,fraction,p:reduced?Math.round(phase*2)/2:phase,fade,
    neighbor:wrap(id+(before?-1:after?1:0),count),neighborPhase:before?1:0};
}
if(typeof module!=='undefined')module.exports={sceneAddress,joins,address,locate,seam,total,distances,frame,clamp,ease,count,wrap};
