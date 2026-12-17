// A single shaft runs along X. All transverse offsets are projected from
// the same rotating section. The four tines go behind the coils edge-on.
function windFork(angle,length,sway,endX){
  const c=Math.cos(angle),s=Math.sin(angle),r=Math.hypot(101*c,14*s);
  const steel=(y,t)=>gradient(0,y-t,0,y+t,
    '#433e3c','#f6f2e8','#938d87','#4c4544','#272425','#6b6462','#e7ded9','#302b29');
  ctx.save();
  ctx.translate(0,-167);
  const shaft=new Path2D();
  shaft.moveTo(-173,-r);
  shaft.lineTo(219,-r);
  shaft.bezierCurveTo(345,-r,306,-22,488,-22);
  shaft.lineTo(endX,-29);shaft.lineTo(endX,29);shaft.lineTo(488,22);
  shaft.bezierCurveTo(306,22,345,r,219,r);shaft.lineTo(-173,r);shaft.closePath();
  ctx.fillStyle=steel(0,24+5*Math.cos(angle*2));ctx.fill(shaft);
  ctx.save();ctx.clip(shaft);
  for(let i=0;i<24;i++){
    ctx.globalAlpha=1-i/24;
    ctx.fillStyle=steel(0,r+2);ctx.fillRect(286+i*4,-115,4.5,230);
  }
  ctx.globalAlpha=1;ctx.fillRect(-185,-115,471,230);
  ctx.fillStyle=gradient(209,0,455,0,'#2c1a08a6','#fffcf996','#f6fbff00','#29252966','#29252900');
  ctx.fillRect(200,-115,261,230);
  for(let i=0;i<480;i++){
    const [a,b,d]=dust[i];
    ctx.fillStyle=i%2?'#ffffff49':'#120e0c4d';
    ctx.fillRect(170+470*a,2*r*(b-.5),1+d*39,1);
  }
  ctx.restore();
  trace(shaft,2.5,'#252224');
  for(let i=0;i<4;i++){
    const j=(s<0?3-i:i)-1.5;
    const y=60*j*c,z=60*j*s,tip=-393+z*.165,dy=22*s;
    const t=Math.hypot(12*c,7*s);
    const tine=new Path2D();
    tine.moveTo(-160,y-t);
    tine.bezierCurveTo(-255,y-t,tip,y-11,tip,y);
    tine.bezierCurveTo(tip,y+10,-258,y+t,-160,y+t);
    ctx.save();ctx.transform(1,dy/(tip+160),0,1,0,160*dy/(tip+160));
    // Use the same section-normal for the reflected strip and the steel edge.
    ctx.fillStyle=steel(y,t);ctx.fill(tine);trace(tine,1.7,'#322b27');ctx.restore();
  }
  // A bed of pasta hides the roots of the tines. The winding rotates
  // around it. The leading strand rolls off tangent to the nearest turn.
  const gold=gradient(0,-155,0,155,'#985115','#fab72f','#c47c12','#803500');
  const bed=new Path2D();bed.roundRect(-198,-148,403,296,90);
  ctx.fillStyle=gold;ctx.fill(bed);
  const dx=angle*7;
  for(let i=-4;i<=4;i++){
    const a=angle+i*1.7;
    const center=i*43+9*Math.sin(a);
    const radius=139+9*Math.cos(a)+7*Math.cos(i);
    const side=t=>{
      const u=Math.PI*(t-.5);
      return [center+9*Math.sin(u+a)+18*Math.sin(u)+(14+i*2)*Math.cos(u+a*.19+angle*.81),
        radius*Math.sin(u)+4*Math.sin(a)];
    };
    const arc=curve(side,0,1,36);
    trace(arc,51,'#70380080');trace(arc,47,'#ad6007');
    trace(arc,42,'#ef9b13');trace(arc,33,'#f8b31f');
    trace(arc,26,'#ffbf2a');
    ctx.save();ctx.translate(-6,-1);
    trace(arc,10,'#ffde6355');trace(arc,3,'#fff7b46b');ctx.restore();
    // A strip of the same semolina texture as the free end follows each
    // changing turn. Shadow the receding side of its circular section.
    for(let j=0;j<25;j++){
      const u=(j+.5)/25,[x,y]=side(u),[xx,yy]=side(u+.005);
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(x-xx,yy-y));
      ctx.globalAlpha=.94*Math.sin(Math.PI*u)**.46;
      const sample=780+320*Math.sin(a-u*3);
      ctx.drawImage(art.noodle,555,sample,90,25,-43,-12,90,25);
      ctx.restore();
    }
  }
  // Material coordinates travel continuously over the top of the winding.
  for(let i=0;i<390;i++){
    const [a,b,d]=dust[i],v=TAU*a+angle;
    const j=i%9-4,q=angle+j*1.7;
    const y=(139+9*Math.cos(q)+7*Math.cos(j))*Math.sin(v)+4*Math.sin(q);
    if(Math.cos(v)<0)continue;
    const x=j*43+9*Math.sin(q)+9*Math.sin(v+q)+18*Math.sin(v)+(14+2*j)*Math.cos(v+q*.19+angle*.81);
    dot(x-7+19*(b-.5),y,.4+1.65*d,'#fff7c67d');
  }
  // Coil to free end: sample the actual strand, with its round cap. The
  // tangent changes smoothly as slack is taken up and the hiker swings.
  ctx.save();
  ctx.transform(1,0,sway/(length+167),1,0,0);
  const exposed=length+167;
  const root=curve(t=>[(-37+dx*.6)*(1-t)**2,-139+139*t]);
  trace(root,44,'#b56e0c');trace(root,39,'#f3a717');trace(root,30,'#ffc638');
  ctx.drawImage(art.noodle,555,416,90,786,-43,0,90,exposed-40);
  for(let i=0;i<12;i++){
    const y=i*10-110;
    ctx.save();ctx.globalAlpha=ease(0,8,i);
    ctx.drawImage(art.noodle,555,306+10*i,90,12,-43+(-37+dx*.6)*(y/139)**2,y,90,12);
    ctx.restore();
  }
  ctx.drawImage(art.noodle,555,1202,90,52,-43,exposed-40,90,52);
  ctx.restore();ctx.restore();
}
function rescue(p,still){
  const U=unit(),drop=ease(.035,.394,p),pull=ease(.45,.83,p),land=ease(.898,.905,p);
  ctx.fillStyle=gradient(0,0,0,h,'#8fb9bf','#bad0c8','#e4ccaa');
  ctx.fillRect(0,0,w,h);
  const ledge=w*.42,top=h*.44,base=h*.803,travel=ease(.582,.865,p);
  const footX=w*(.64-.306*travel),size=U*.167;
  const footY=base-(base-top)*pull-U*.12*Math.sin(Math.PI*ease(.45,.903,p));
  const gripX=footX+size*.17,gripY=footY-size*.94;
  const scale=Math.min(U*.68,w*.72)/1254;
  const sway=U*(.044*Math.sin(p*10)*(1-ease(.19,.45,p))-.054*Math.sin(TAU*travel));
  const home=Math.min(h*.303,top-size*.80);
  const ax=gripX+sway,ay=home-U*.077*pull-h*.45*ease(.943,1,p);
  const reach=gripY+U*.025-home+U*.077*pull;
  const length=reach*(.118+.882*drop)*(1-ease(.92,.993,p))/scale;
  ctx.save();ctx.translate(ax,ay);ctx.scale(scale,scale);
  windFork(length/154,length,-sway/scale,(w-ax)/scale+570);
  ctx.restore();
  const rockW=Math.max(w*.47,h*.71);
  prop('ledge',ledge,top,rockW,0,.978,.087);
  prop('ledge',w*.551,base,Math.max(w*.56,h*.44),0,.06,.128);
  const hold=ease(.383,.39,p)*(1-land);
  ctx.save();
  ctx.globalAlpha=(1-ease(.446,.525,p))+ease(.819,.903,p);
  ground(footX,base-(base-top)*travel,U*.048);
  ctx.globalAlpha=hold;
  prop('climber',gripX,gripY,size*.615,.083*Math.sin(travel*TAU),.755,.055);
  ctx.globalAlpha=1-hold;prop('hiker',footX,footY,size*.473,0,.5,.99);ctx.restore();
}

// Model space for the jar is 836 by 470.5. The neck, contents and lip
// travel together, but gravity and the snowbank stay in world space.
function pouring(p){
  const tip=ease(.015,.774,p);
  const tilt=.092-.548*tip+.036*ease(.85,1,p);
  const X=456+54*tip,Y=193-93*tip;
  const flow=ease(.129,.295,p)*(1-ease(.655,.86,p));
  const out=.6*ease(.137,.6,p)+.4*ease(.388,.86,p);
  const settle=.6*ease(.19,.658,p)+.4*ease(.447,.923,p);
  const s=1.07,dy=123-30*flow+21*out;
  const x=X+s*(-12*Math.cos(tilt)-dy*Math.sin(tilt));
  const y=Y+s*(-12*Math.sin(tilt)+dy*Math.cos(tilt));
  return {tip,tilt,X,Y,flow,out,settle,s,x,y};
}
// Each clump has a diffuse boundary and a grainy centre. Keep the
// source patches in a small atlas so scrolling never allocates a texture.
let flecks,bankLayer;
function snowClumps(){
  const atlas=document.createElement('canvas');
  atlas.width=384;atlas.height=96;
  const g=atlas.getContext('2d');
  for(let i=0;i<4;i++){
    g.save();g.translate(i*96,0);
    g.drawImage(art.drift,511+i*63,729-i*16,123,123,0,0,96,96);
    const soft=g.createRadialGradient(48,48,11,48,48,48);
    soft.addColorStop(0,'#fff');soft.addColorStop(1,'#fff0');
    g.globalCompositeOperation='destination-in';g.fillStyle=soft;
    g.beginPath();g.rect(0,0,96,96);g.clip();g.fillRect(0,0,96,96);g.restore();
  }
  return atlas;
}
function ski(p,still){
  const {tip,tilt,X,Y,flow,out,settle,s,x,y}=pouring(p);
  const run=ease(.294,.895,p),fall=ease(.56,.738,p);
  stage('slope',still?.32:.584-.45*run,still?1:1+.059*run);
  ctx.scale(2,2);
  ctx.save();ctx.beginPath();ctx.rect(0,0,836,470.5);ctx.clip();
  shade(721,372,354,48,-.11,.57-.36*tip);
  ctx.save();ctx.translate(X,Y);ctx.rotate(tilt);ctx.scale(s,s);ctx.translate(-420,-222);
  ctx.clip(new Path2D('M320 213 C320 135 354 89 394 75 L426 58 Q450 46 482 56 Q500 25 549 16 L665 -2 L836 -2 L836 305 L610 368 Q568 379 545 370 C523 380 501 383 491 383 Q466 399 413 384 C366 365 322 289 322 213Z'));
  ctx.drawImage(art.empty,0,0,836,470.5);
  // The free surface moves down the whole barrel, then the neck empties.
  if(out<1){
    ctx.save();
    const profile=curve(t=>{
      const a=303+536*t;
      const neck=ease(566,421,a);
      const surface=108-.171*(a-570)+out*(273+.05*(a-570));
      const mouth=301-148*ease(.044,.31,p)+229*ease(.35,.873,p);
      const noise=4*Math.sin(41*t+out*9)+2*Math.sin(123*t+out*33)+rand(Math.floor(t*155))*3;
      return [a,surface*(1-neck)+mouth*neck+noise];
    },0,1,155);
    profile.lineTo(839,455);profile.lineTo(304,455);profile.closePath();
    ctx.clip(profile);
    ctx.clip(new Path2D('M343 197Q367 66 473 101L553 63L839 -10V333L538 383L487 357Q433 399 388 355Q351 333 343 197'));
    ctx.drawImage(art.drift,0,0,836,470.5);ctx.restore();
  }
  ctx.restore();
  if(settle>0){
    ctx.save();
    ctx.globalAlpha=ease(0,.22,settle);
    const W=836*(.36+.64*Math.sqrt(settle)),H=470.5*(.14+.86*settle);
    bankLayer??=arrivalPlate(art.bank,(a,b)=>{
      const top=.727+1.19*(a-.52)**2;
      return Math.max(top-b,a-.869,.184-a);
    },.022)(0);
    ctx.drawImage(bankLayer,412-W*.5,403-H*403/470.5,W,H);
    ctx.restore();
  }
  if(flow>0){
    flecks??=snowClumps();
    const head=ease(.128,.209,p);
    // Carry loose grains across the lip from the inner surface. Offset
    // the origin along the tilted bed so the stream has no flat seam.
    const bedDepth=flow*(1-ease(.47,.76,p));
    const bottom=399-41*settle;
    const wide=Math.sqrt(flow);
    const sprayX=375+36*tip;
    for(let i=0;i<390;i++){
      const [a,b,c,d]=dust[i];
      const t=wrap(a+p*4.9)*head;
      const inner=(1-ease(0,.45,t))*bedDepth*d;
      const px=x+44*inner+(sprayX-x)*t-19*Math.sin(Math.PI*t)+(b-.5)*(53+33*t)*wide;
      const py=y-47*inner+(bottom-y)*(.28*t+.72*t*t)+9*(d-.5);
      const r=(10+21*c)*wide;
      ctx.globalAlpha=(1-ease(.82,1,t))*.85;
      ctx.drawImage(flecks,i%4*96,0,96,96,px-r,py-r,2*r,2*r);
    }
    for(let i=0;i<1150;i++){
      const [a,b,c,d]=dust[i],t=wrap(a+p*6.8)*head;
      const offset=(b-.5)*(60+93*t)*wide;
      const tx=x+(sprayX-x)*t+offset-23*c*Math.sin(Math.PI*t);
      const ty=y+(bottom-y)*(.3*t+.7*t*t)-16*d*Math.sin(Math.PI*t);
      ctx.globalAlpha=flow*(1-t*t)*(.28+.66*c);
      dot(tx,ty,.19+d**3*1.65,b>.28?'#fafdff':'#e3eeff');
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  const rx=358-218*run,ry=367+49*run-11*Math.sin(Math.PI*run);
  const size=51+32*run;
  ground(rx,ry,size*.56,-.18);
  ctx.save();
  const pitch=ease(.633,.686,p);
  if(pitch<1){
    ctx.globalAlpha=1-pitch;
    prop('rider',rx,ry+4*fall,size,-.19+1.37*fall,.55,.93);
  }
  if(pitch>0){
    ctx.globalAlpha=pitch;
    prop('tumble',rx,ry+9*fall,size*1.2,.79*(1-fall)-.084,.5,.91);
  }
  ctx.restore();
  const crash=.84*ease(.553,.652,p)*(1-ease(.709,.954,p));
  for(let i=0;i<970&&crash;i++){
    const [a,b,c,d]=dust[i],f=(a+p*3.45)%1;
    ctx.globalAlpha=crash*(1-f)*(.34+d*.64);
    dot(rx+193*(b-.45)*f,ry+f*(f*146-234*c)+6,.44+d*d*3.2,b>.23?'#ffffff':'#e3edff');
  }
  ctx.restore();
}
