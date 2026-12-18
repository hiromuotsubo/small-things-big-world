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
  if(spread<=0||L<.2)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  const t=wingPose(phase,bank,glide);
  const length=L*(.76+.24*spread);
  ctx.scale(1,spread);
  ctx.globalAlpha*=ease(0,.21,spread);
  figurine(art.swallow,t,13,96,164,1.02*length,.54,.5);
  ctx.restore();
}
// One curled shaving takes the long route under the flock and banks
// towards the viewer. Match the leading stroke at the moment of release.
function flyby(t,width,height,U){
  const origin=.102*U*Math.cos(26*.51);
  const arc=ease(0,.57,t);
  return {x:width*.51+origin+(.68*width-origin)*t**2.76,
    y:height*.293-.28*origin+U*.081+height*(.4*arc-.44*ease(.47,1.13,t))};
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
function flight(p,still){
  const U=unit(),away=ease(.64,.93,p);
  photo('port',still?1:1+.07*p,.38+.35*p,.42);
  ctx.fillStyle=gradient(0,0,0,h*.74,'#abcddd','#bdd7e5','#d8e3dca8','#eedac400');
  ctx.fillRect(0,0,w,h*.74);
  const bladeX=w*.51-U*.9*away,bladeY=h*.293-U*.51*away;
  const width=U*.846;
  prop('grater',bladeX,bladeY,width,0,.326,.56);
  const stroke=.102*U*Math.cos(26*p);
  shade(bladeX+stroke,bladeY-.28*stroke,U*.153,U*.04,-.29,.85);
  prop('chocolate',bladeX+stroke,bladeY-.28*stroke,U*(.29-.067*p),.1,.5,.88);
  for(let i=0;i<43;i++){
    const [a,b,c,d]=dust[i];
    // A shaving breaks free on a stroke, never on a motionless plate.
    const strokeIndex=Math.floor(a*5);
    const born=(strokeIndex*Math.PI+.47+b*2.18)/26,age=(p-born)/(.45+d*.31);
    if(age<0||age>1)continue;
    const spread=ease(.14,.29,age);
    const origin=.102*U*Math.cos(26*born);
    const x=w*.51+origin+U*(b-.5)*.08+w*(.37+.61*c)*age**1.55;
    const y=h*.293-.28*origin+U*.081+h*(.323*ease(0,.43,age)-(.27+.51*d)*ease(.32,1,age)+(b-.5)*.27*age);
    const size=U*(.016+.072*b*spread)*(1-.74*age);
    ctx.save();ctx.globalAlpha=ease(0,.06,age)*(1-ease(.88,1,age));
    if(spread<1){
      shaving(x,y,size,8*age+i,1-spread);
    }
    if(spread>0){
      const glide=ease(.43,.59,age)*(1-ease(.67,.78,age));
      const wing=age*39+c*13;
      const bank=(.68-.32*c)*Math.sin(8*age+.72*b);
      // The outside birds bank later and stay a little nearer the viewer.
      swallow(x,y+size*.074*Math.sin(wing)*(1-glide),size*(1+.2*d),wing,
        .94-1.51*ease(.18,.6,age)+.09*Math.sin(13*age+i),spread,glide,bank);
    }
    ctx.restore();
  }
  if(!still&&p>.51){
    const t=(p-.51)/.49,at=u=>flyby(u,w,h,U);
    const {x,y}=at(t),next=at(t+.002);
    const angle=Math.atan2(next.y-y,next.x-x);
    const open=ease(.16,.31,t),glide=ease(.47,.68,t)*(1-ease(.8,.93,t));
    const size=U*(.033+.128*ease(.18,.85,t));
    if(open<1)shaving(x,y,size,8*t,ease(0,.07,t)*(1-open));
    const bank=.97*Math.sin(5.5*t-.4);
    if(open>0)swallow(x,y,size,t*32,angle,open,glide,bank);
  }
}
