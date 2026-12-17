const clamp = v => Math.min(1, Math.max(0, v));
function ease(a,b,v){
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
function frame(v, reduced=false){
  const time=clamp(v)*3;
  const id=Math.min(2, Math.floor(time));
  const fraction=time-id;
  const phase=clamp((fraction-.055)/.89);
  return {id, fraction, p:reduced?Math.round(phase*2)/2:phase,
    fade:reduced?0:Math.max(id?1-ease(0,.055,fraction):0,id<2?ease(.945,1,fraction):0)};
}
if(typeof module!=='undefined') module.exports={frame,clamp,ease};
