// Project four tines about the handle axis. The steel flattens in profile,
// while the wound noodles keep their round section and take up the slack.
function windFork(angle,shaft){
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const profile=Math.hypot(cos,.285*sin),handle=.52+.48*profile;
  ctx.save();ctx.translate(0,-186);
  ctx.drawImage(art.noodle,1220,70,29,200,503,-92*handle,shaft+289,200*handle);
  // Separate the flat bowl from the rounder handle.
  ctx.drawImage(art.noodle,820,0,434,340,222,-174*profile,434,340*profile);
  for(const i of (sin<0?[3,2,1,0]:[0,1,2,3])){
    const r=(i-1.5)*60,depth=sin*r;
    const dy=cos*r-4;
    const thickness=21+6*profile+depth*.023;
    ctx.drawImage(art.noodle,208,76+60*i-20,152,40,
      -390-depth*.16,dy-thickness*.5,200+depth*.16,thickness);
  }
  // The highlighted ridges travel over the front as successive loops turn.
  ctx.save();
  ctx.translate(0,186);
  ctx.drawImage(art.noodle,383,0,437,355,-215,-360,437,355);
  for(let i=0;i<3;i++){
    const phase=angle+i*TAU/3,dx=29*Math.sin(phase);
    ctx.save();
    ctx.translate(-141+141*i+dx, -188+12*Math.cos(phase));
    ctx.rotate(-.19*Math.cos(phase));
    const sw=47+12*Math.cos(phase+1);
    ctx.beginPath();ctx.roundRect(-sw/2,-154,sw,308,sw/2);ctx.clip();
    ctx.drawImage(art.noodle,575,625+172*Math.sin(phase),46,324,-sw/2,-154,sw,308);
    ctx.restore();
  }
  ctx.restore();ctx.restore();
}
function rescue(p,still){
  const U=unit(),drop=ease(.04,.41,p),pull=ease(.45,.93,p),land=ease(.88,.96,p);
  ctx.fillStyle=gradient(0,0,0,h,'#8fb9bf','#bad0c8','#e4ccaa');
  ctx.fillRect(0,0,w,h);
  const ledge=w*.42,top=h*.44,base=h*.803;
  const footX=w*(.64-.295*ease(.575,.925,p));
  const size=U*.167;
  const footY=base-(base-top)*pull-U*.117*Math.sin(Math.PI*pull);
  const gripX=footX+size*.17,gripY=footY-size*.94;
  const D=Math.min(U*.696,w*.693),scale=D/1254;
  const sway=U*.044*Math.sin(p*10)*(1-ease(.21,.49,p));
  const ax=gripX+sway,ay=Math.min(h*.281,gripY-U*.054)-h*.45*ease(.943,1,p);
  const reach=gripY+U*.032-Math.min(h*.281,gripY-U*.054);
  const endY=ay+reach*(.13+.87*drop)*(1-ease(.923,.993,p));
  // The strand and coil are two regions of the very same photograph.
  ctx.save();ctx.translate(ax,ay);ctx.scale(scale,scale);
  const shaft=Math.max(0,(w-ax)/scale-656);
  const length=Math.max(0,(endY-ay)/scale);
  // One full turn takes up a circumference of spaghetti in model space.
  const slack=(base-size*.94+U*.032-h*.281)/scale*.13;
  const angle=(slack-length)/159;
  windFork(angle,shaft);
  if(length>0){
    ctx.transform(1,0,-sway/scale/(length+1),1,0,0);
    // Free end stays rounded and the diameter remains constant.
    const cap=Math.min(42,length),run=length-cap+22;
    ctx.drawImage(art.noodle,555,400,90,762,-43,-29,90,run+8);
    ctx.drawImage(art.noodle,555,1212,90,42,-43,length-cap,90,cap);
  }
  ctx.restore();
  const rockW=Math.max(w*.47,h*.71);
  prop('ledge',ledge,top,rockW,0,.978,.087);
  prop('ledge',w*.551,base,Math.max(w*.56,h*.44),0,.06,.128);
  if(pull<.04||pull>.96)ground(footX,footY,U*.048);
  ctx.save();ctx.globalAlpha=1-land;
  prop('climber',gripX,gripY,size*.615,.082*Math.sin(p*18)*pull,.755,.055);
  ctx.globalAlpha=land;prop('hiker',footX,footY,size*.473,0,.5,.99);ctx.restore();
}

// The drifts on the slope arrive after the powder slips out of the glass.
// Use two fixed registrations and a granular angle-of-repose field.
function powderMask(){
  const layer=document.createElement('canvas'),mask=document.createElement('canvas');
  layer.width=1672;layer.height=941;mask.width=600;mask.height=338;
  const g=layer.getContext('2d'),m=mask.getContext('2d');
  const alpha=m.createImageData(600,338),time=new Float32Array(600*338);
  for(let i=0;i<time.length;i++){
    const x=(i%600)/600,y=Math.floor(i/600)/338;
    const noise=.018*Math.sin(38*x+9*y)*Math.sin(25*y+3*x)+.009*Math.sin(x*115+y*33)+.02*(rand(i)-.5);
    if(x>.64+.036*Math.cos(4*(y-.27))){
      time[i]=-Math.max(.0001,.14+(y+.34*x-.344)*1.03+noise);
    }else{
      // Follow the lower rim of the jar, with a fan spreading out from the mouth.
      const distance=Math.max(0,.531-x);
      const height=.29+distance*1.21+.05*Math.sin(24*x+y*5);
      const transit=distance*1.27+Math.abs(y-height)*.57+noise;
      time[i]=Math.max(0,transit-.38*ease(.28,.475,x)-.28*ease(.43,.57,x));
    }
  }
  return p=>{
    const drain=.48*ease(.035,.354,p)+.35*ease(.252,.581,p)+.17*ease(.623,.87,p);
    for(let i=0;i<time.length;i++){
      const t=time[i];
      alpha.data[i*4+3]=255*(t<0?1-ease(-t-.036,-t+.023,drain):t===0?1:ease(t-.054,t+.086,p));
    }
    m.putImageData(alpha,0,0);
    g.globalCompositeOperation='copy';g.drawImage(art.drift,0,0);
    g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,1672,941);
    return layer;
  };
}
let powder;
function ski(p,still){
  const run=ease(.07,.83,p),fall=ease(.53,.706,p);
  stage('empty',still?.5:.64-.45*run,still?1:1+.093*run);
  powder??=powderMask();
  ctx.drawImage(powder(p),0,0);
  const x=646-304*run,y=734-43*Math.sin(run*Math.PI)+64*run;
  const size=101+60*run;
  ground(x,y,size*.56,-.18);
  ctx.save();
  const pitch=ease(.6,.653,p);
  if(pitch<1){
    ctx.globalAlpha=1-pitch;
    prop('rider',x,y+8*fall,size,-.19+1.37*fall,.55,.93);
  }
  if(pitch>0){
    ctx.globalAlpha=pitch;
    prop('tumble',x,y+18*fall,size*1.2,.79*(1-fall)-.084,.5,.91);
  }
  ctx.restore();
  const crash=.89*ease(.535,.626,p)*(1-ease(.69,.938,p));
  for(let i=0;i<1350;i++){
    const [a,b,c,d]=dust[i],f=(a+p*3.45)%1;
    const cloud=i<770,amount=cloud?crash:ease(.08,.28,p)*(1-ease(.53,.8,p));
    if(!amount)continue;
    const X=cloud?x+374*(b-.45)*f:887-980*f*p+197*(b-.5);
    const Y=cloud?y+f*(f*295-493*c)+14:464+505*f*p-86*c*Math.sin(f*Math.PI);
    ctx.globalAlpha=amount*(1-f)*(.34+d*.64);
    dot(X,Y,1+d*d*(cloud?10:5),b>.23?'#ffffff':'#e3edff');
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
