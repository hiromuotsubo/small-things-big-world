const clamp=v=>Math.min(1,Math.max(0,v));
function ease(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
const count=12;
const wrap=(n,m=1)=>((n%m)+m)%m;
function frame(v,reduced=false){
  const time=wrap(Math.round(v*count*1e9),count*1e9)/1e9;
  const id=Math.floor(time),fraction=time-id;
  const phase=clamp((fraction-.055)/.89);
  const before=fraction<.055,after=fraction>.945;
  const fade=reduced?0:before?.5*(1-ease(0,.055,fraction)):after?.5*ease(.945,1,fraction):0;
  return {id,fraction,p:reduced?Math.round(phase*2)/2:phase,fade,
    neighbor:wrap(id+(before?-1:after?1:0),count),neighborPhase:before?1:0};
}
if(typeof module!=='undefined')module.exports={frame,clamp,ease,count,wrap};
