// Five bank angles. Phase 24 of each row has fully extended primaries.
function wingPose(phase,bank,glide){
  const row=Math.round(2+2*Math.max(-1,Math.min(1,bank)));
  const wave=wrap(phase,TAU)/TAU;
  // Coast into an extended pose via the nearest level stroke.
  const eased=wave-Math.round(wave);
  const folded=wrap(Math.round(eased*(1-ease(.12,.81,glide))*24),24);
  return 25*row+(glide>.82?24:folded);
}
function swallow(x,y,L,phase,angle,spread,glide=0,bank=.56*Math.sin(1.9*angle)){
  if(spread<0||L<.2)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  // Frames 125–150 unroll the same two ribbons into the neutral wing pose.
  const t=spread<1?125+25*spread:wingPose(phase,bank,glide);
  figurine(art.swallow,t,13,96,164,1.02*L,.54,.5);
  ctx.restore();
}
// One curled shaving takes the long route under the flock and banks
// towards the viewer. Match the leading stroke at the moment of release.
function flyby(t,width,height,U){
  const origin=.102*U*Math.cos(26*.51);
  const arc=ease(0,.57,t);
  return {x:width*.51+origin+(.68*width-origin)*t**2.76,
    y:height*.293-.28*origin+U*.081+height*(.384*arc-.44*ease(.47,1.13,t))};
}
function shaving(x,y,size,angle,alpha){
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
  ctx.scale(size,size);
  const chip=new Path2D('M-.43 -.21Q-.14 -.12 .29 -.28Q.54 -.16 .4 .13Q.29 .32 -.32 .26Q-.52 .1 -.43 -.21Z');
  ctx.clip(chip);
  ctx.drawImage(art.chocolate,125,189,96,73,-.5,-.3,1,.6);
  ctx.fillStyle=gradient(0,-.28,0,.29,'#190d0bbd','#ffbd855e','#481a0b3c','#210d06bd','#ffa76b7d');
  ctx.fill(chip);ctx.restore();
}
// The first five strokes carve the bar. Scatter releases along the
// moving blade rather than sampling the same place on successive passes.
function releaseTime(i){
  const pass=i%5,slot=Math.floor(i/5);
  return (pass*Math.PI+.31+2.48*(slot+.09+.81*wrap(i*.754877666+.29))/6)/26;
}
function chocolateWear(p){
  let cut=ease(.498,.519,p)*2;
  for(let i=0;i<30;i++){
    const hit=releaseTime(i);
    cut+=ease(hit-.011,hit+.006,p);
  }
  return cut/32;
}
// Keep the squares and their bevels at full scale. Move the broken
// cross-section up the bar and discard the chocolate in front of it.
function chocolateBar(x,y,U,cut){
  const dx=154*cut,dy=-84*cut;
  const scale=U*.29/603;
  ctx.save();ctx.translate(x,y);ctx.rotate(.1);ctx.scale(scale,scale);
  ctx.translate(-301-dx*.5,-385-dy*.5);
  const front=new Path2D('M-210 171L33 176L109 231L113 254L124 262L129 251L235 323L239 368L242 450H-210Z');
  ctx.save();ctx.translate(dx,dy);
  const remainder=new Path2D('M-220 -10H617V450H-220Z');
  remainder.addPath(front);
  ctx.clip(remainder,'evenodd');
  ctx.drawImage(art.chocolate,-dx,-dy);
  ctx.restore();
  ctx.translate(dx,dy);
  ctx.clip(new Path2D('M-8 169L35 173L114 227L119 248L125 249L129 245L241 319L245 451H-8Z'));
  ctx.drawImage(art.chocolate,0,0);
  ctx.restore();
}
function flightPath(i,age,width,height,U){
  const [a,b,c,d]=dust[i+93],[lane,wind,lift,pace]=dust[257+i];
  const origin=.102*U*Math.cos(26*releaseTime(i));
  const drop=ease(0,.29+.2*b,age);
  const arc=Math.sin(Math.PI*age),veer=ease(.03,.48,age);
  const distance=(.61+.58*pace)*age**1.66;
  const drift=(lane-.5)*.64*veer+(.03+.10*d)*arc*Math.sin(7*age+a*TAU);
  const x=width*.51+origin+U*((wind-.5)*.14+drift)+width*distance;
  const y=height*.293-.28*origin+U*.081+height*((.127+.21*c)*drop
    -(.32+.41*lift)*ease(.24+.22*wind,1,age)+.056*arc*Math.sin(age*9+d*TAU));
  return {x,y};
}
// In portrait, keep the terracotta roof visible at the end of the pan.
function harbourFrame(width,height,p,still){
  const W=Math.max(width,height*829/463)*(still?1:1+.07*p),H=W*463/829;
  const anchor=.38+(.35-.23*ease(1.45,.78,width/height))*p;
  return {anchor,x:(width-W)*anchor+W*.457,y:(height-H)*.42+H*.724};
}
function flight(p,still){
  const U=unit(),away=ease(.64,.93,p);
  photo('port',still?1:1+.07*p,harbourFrame(w,h,p,still).anchor,.42);
  ctx.fillStyle=gradient(0,0,0,h*.74,'#abcddd','#bdd7e5','#d8e3dca8','#eedac400');
  ctx.fillRect(0,0,w,h*.74);
  lens(.125);
  const bladeX=w*.51-U*.9*away,bladeY=h*.293-Math.max(U*.51,h*.336)*away;
  const width=U*.846;
  prop('grater',bladeX,bladeY,width,0,.326,.56);
  const cut=chocolateWear(p),stroke=.102*U*Math.cos(26*Math.min(p,5*Math.PI/26));
  shade(bladeX+stroke,bladeY-.28*stroke,U*(.153-.039*cut),U*.04,-.29,.85);
  chocolateBar(bladeX+stroke,bladeY-.28*stroke,U,cut);
  for(let i=0;i<30;i++){
    const [a,b,c,d]=dust[i+93];
    const age=(p-releaseTime(i))/(.41+d*.29);
    if(age<0||age>1)continue;
    const open=.23+.095*c,spread=ease(.052+.06*b,open,age);
    const {x,y}=flightPath(i,age,w,h,U),next=flightPath(i,age+.004,w,h,U);
    const size=U*(.041+.056*b*ease(.03,.38,age))*(1-.65*age);
    const strokeAge=Math.max(0,age-open);
    const glide=ease(.37+.14*a,.59+.12*a,age)*(1-ease(.71,.88,age));
    const wing=strokeAge*(29+23*c);
    const bank=(.84-.31*c)*Math.sin(8*age+TAU*b)*ease(0,.14,strokeAge);
    const angle=Math.atan2(next.y-y,Math.max(.001*w,next.x-x));
    ctx.save();ctx.globalAlpha=ease(0,.045,age)*(1-ease(.86,1,age));
    swallow(x,y+size*.074*Math.sin(wing)*(1-glide),size,wing,
      (.86+.51*Math.sin(13*age+i))*(1-spread)+angle*spread,spread,glide,bank);
    ctx.restore();
  }
  if(!still&&p>.51){
    const t=(p-.51)/.49,at=u=>flyby(u,w,h,U);
    const {x,y}=at(t),next=at(t+.002);
    const angle=Math.atan2(next.y-y,next.x-x);
    const open=ease(.105,.42,t),glide=ease(.57,.69,t)*(1-ease(.81,.93,t));
    const size=U*(.078+.134*ease(.03,.77,t));
    const bank=.97*Math.sin(5.5*t-.4)*ease(.42,.58,t);
    ctx.save();ctx.globalAlpha=ease(0,.042,t);
    swallow(x,y,size,Math.max(0,t-.42)*37,angle-.86*(1-open),open,glide,bank);
    ctx.restore();
  }
}
