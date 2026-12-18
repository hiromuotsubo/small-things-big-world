function swallow(x,y,L,phase,angle,spread,glide=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(L,L);
  // Project the downstroke, with the wrist trailing the shoulder.
  const flap=(1-glide)*Math.sin(phase+.18*Math.sin(2*phase));
  const tip=(1-glide)*Math.sin(phase-.84),bank=.33*Math.sin(1.9*angle);
  for(const sign of [-1,1]){
    const reach=.34*Math.cos(.84*flap+bank*sign)+.078*flap;
    const wing=.39*Math.cos(.97*tip+bank*sign);
    const sweep=.28+.092*(flap-tip)-.12*glide;
    ctx.save();ctx.scale(spread,sign*spread);
    ctx.fillStyle=gradient(0,0,0,-reach-wing,sign>0?'#583725':'#372424','#241b1c','#0e111b');
    ctx.beginPath();ctx.moveTo(-.13,0);
    ctx.quadraticCurveTo(-.14,-reach*.58,-.095,-reach);
    ctx.quadraticCurveTo(-.14,-reach-wing*.29,-sweep,-reach-wing);
    ctx.quadraticCurveTo(.071,-reach-wing*.55,.087,-reach);
    ctx.quadraticCurveTo(.18,-reach*.42,.17,.04);
    ctx.closePath();ctx.fill();
    if(L>36){
      ctx.clip();
      ctx.fillStyle=gradient(0,0,0,-reach-wing,'#c8915f00','#eac9a557','#0c132730','#bfc8d650');
      ctx.fillRect(-.6,-1,1,1);
      for(let i=0;i<7;i++){
        const s=i/6;
        trace(curve(t=>[.07-.18*s-t*(s*.16+sweep*.52),
          -reach*.73-t*(.25*reach+wing*(.4+.68*s))],0,1,6),.008,'#d5e5ef44');
      }
    }
    ctx.restore();
  }
  ctx.fillStyle=gradient(0,-.07,0,.12,'#16131c','#412619','#a06f46');
  ctx.beginPath();ctx.ellipse(0,0,.25,.082,0,0,TAU);ctx.fill();
  if(L>36){
    ctx.fillStyle=gradient(0,-.09,0,.086,'#0a1829','#344c5d','#182431','#392823');
    ctx.beginPath();ctx.ellipse(0,0,.231,.083,0,0,TAU);ctx.fill();
    dot(.163,.009,.061,'#b5421c');
  }
  dot(.175,-.034,.071,'#191c25');
  ctx.beginPath();ctx.moveTo(.18,-.076);ctx.lineTo(.34,-.042);ctx.lineTo(.19,.01);ctx.fill();
  ctx.beginPath();ctx.moveTo(-.1,0);ctx.lineTo(-.48,.113);ctx.lineTo(-.3,0);ctx.lineTo(-.48,-.09);ctx.fill();
  if(L>36){
    dot(.202,-.049,.021,'#0e0d10');dot(.208,-.057,.008,'#fff2ca');
    trace(curve(t=>[-.21-.21*t,.026+.064*t]),.013,'#b7d2e188');
  }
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
      swallow(x,y+size*.15*Math.sin(wing),size,wing,.81-1.35*ease(.18,.6,age)+.09*Math.sin(13*age+i),spread,glide);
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
    if(open>0)swallow(x,y,size,t*32,angle,open,glide);
  }
}
