function rescue(p,still){
  const U=unit(),drop=ease(.04,.41,p),pull=ease(.45,.93,p),land=ease(.88,.96,p);
  ctx.fillStyle=gradient(0,0,0,h,'#8fb9bf','#bad0c8','#e4ccaa');
  ctx.fillRect(0,0,w,h);
  const ledge=w*.42,top=h*.44,base=h*.803;
  const footX=w*(.64-.295*ease(.49,.95,p));
  const size=U*.167;
  const footY=base-(base-top)*pull-U*.085*Math.sin(Math.PI*pull);
  const gripX=footX+size*.17,gripY=footY-size*.94;
  const D=Math.min(U*.575,w*.637),scale=D/1254;
  const sway=U*.044*Math.sin(p*10)*(1-ease(.21,.49,p));
  const ax=gripX+sway,ay=Math.min(h*.266,gripY-U*.054)-h*.45*ease(.915,1,p);
  const endY=ay+(gripY+U*.032-ay)*(.13+.87*drop)*(1-ease(.91,1,p));
  // The strand and coil are two regions of the very same photograph.
  ctx.save();ctx.translate(ax,ay);ctx.scale(scale,scale);
  const shaft=Math.max(0,(w-ax)/scale-656);
  ctx.drawImage(art.noodle,1220,70,29,200,649,-290,shaft+140,200);
  ctx.drawImage(art.noodle,0,0,1254,360,-598,-360,1254,360);
  const length=Math.max(0,(endY-ay)/scale);
  if(length>0){
    ctx.transform(1,0,-sway/scale/(length+1),1,0,0);
    ctx.drawImage(art.noodle,555,358,90,896,-43,-2,90,length+2);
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
  if(p<.624){
    prop('rider',x,y,size,-.19+.97*fall,.55,.93);
  }else{
    prop('tumble',x,y+18*fall,size*1.2,.79*(1-fall)-.084,.5,.91);
  }
  ctx.restore();
  const crash=.69*ease(.535,.656,p)*(1-ease(.69,.938,p));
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
