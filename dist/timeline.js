const clamp = v => Math.min(1, Math.max(0, v));
function ease(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
const count=12;
function frame(v,reduced=false){
  const time=clamp(v)*count;
  const id=Math.min(count-1,Math.floor(time));
  const fraction=time-id;
  const phase=clamp((fraction-.045)/.91);
  const before=id>0&&fraction<.045;
  const after=id<count-1&&fraction>.955;
  const fade=reduced?0:before?.5*(1-ease(0,.045,fraction)):after?.5*ease(.955,1,fraction):0;
  return {id,fraction,p:reduced?Math.round(phase*2)/2:phase,fade,
    neighbor:before?id-1:after?id+1:id};
}
if(typeof module!=='undefined')module.exports={frame,clamp,ease,count};
