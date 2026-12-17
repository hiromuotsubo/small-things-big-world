const clamp=v=>Math.min(1,Math.max(0,v));
function ease(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
const count=11;
const wrap=(n,m=1)=>((n%m)+m)%m;
// Longer distances for actions with a second camera or several distinct beats.
const distances=[1,1.38,1.19,.79,1.32,.91,.82,.88,1.46,1.09,1.21];
const stops=[0];
for(const distance of distances)stops.push(stops.at(-1)+distance);
const total=stops.at(-1);
const seam=.105;
function address(i,t=0){return (stops[i]+t*distances[i])/total}
function locate(v,reduced=false){
  const x=wrap(v)*total;
  let i=0;
  while(i<count-1&&x>=stops[i+1])i++;
  const within=x-stops[i],duration=distances[i];
  // All joins have the same physical length on both sides of a boundary.
  const u=within<seam?within:duration-within<seam?1+within-duration:
    seam+(within-seam)*(1-2*seam)/(duration-2*seam);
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
if(typeof module!=='undefined')module.exports={address,locate,seam,total,distances,frame,clamp,ease,count,wrap};
