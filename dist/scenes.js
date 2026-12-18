const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
const art={};
const TAU=2*Math.PI;
let w,h,dpr;
function size(){
  const mobile=matchMedia('(pointer:coarse)').matches;
  const limit=mobile?2100000:3400000;
  w=canvas.clientWidth; h=canvas.clientHeight;
  dpr=Math.min(devicePixelRatio,2,Math.sqrt(limit/(w*h)));
  if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
  if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function dot(x,y,r,col){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();
}
function rand(i){
  const f=Math.sin(i*152.37+42.14)*37871.373;
  return f-Math.floor(f);
}
const dust=Array.from({length:1800},(_,i)=>[rand(i),rand(i+2000),rand(i+4000),rand(i+6000)]);
