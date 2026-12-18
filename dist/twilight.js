let twilight;
const squeezes=[.027,.291,.555];
// A section at depth v left the fruit sqrt(v) flight times ago.
// Flux at release sets its radius, and gravity stretches the stream.
function juiceSection(t,v){
  const age=Math.sqrt(v),released=t-.094*age;
  const flux=ease(.026,.072,released)*(1-ease(.106,.146,released));
  const neck=ease(.27,.83,age)*(.42+.76*(1-flux));
  const radius=(.003+.012*flux)*(1+neck*Math.sin(246*released+1.4*age))/Math.sqrt(1+3.4*age);
  return {radius:Math.max(0,radius),flux,drift:.025*age*Math.sin(134*released+2.3*age)*Math.sin(Math.PI*age)};
}
function pourJuice(t,x,y,floor,U){
  const head=clamp((t-.026)/.094)**2,tail=clamp((t-.146)/.094)**2;
  if(floor<=y)return;
  // The last ligaments break into drops when the neck can no longer
  // support a continuous jet. Advance each by its own time of release.
  for(let j=0;j<12;j++){
    const [a,b,c]=dust[150+j],release=.125+.042*(j+a)/12;
    const age=(t-release)/.094;
    if(age<=0||age>=1)continue;
    const X=x+U*(.017*Math.sin(134*release)+.047*(b-.5))*age;
    const Y=y+(floor-y)*age*age,r=U*(.002+.006*c);
    ctx.save();ctx.globalAlpha=ease(0,.2,age);
    ctx.beginPath();ctx.ellipse(X,Y,r,r*(1.7-.53*age),0,0,TAU);
    ctx.fillStyle='#ff9c15';ctx.fill();dot(X-.23*r,Y-.45*r,.46*r,'#ffefa9');
    ctx.restore();
  }
  if(head<=tail)return;
  const left=[],right=[],shine=[];
  for(let j=0;j<=38;j++){
    const v=tail+(head-tail)*j/38;
    const {radius,flux,drift}=juiceSection(t,v);
    const r=U*radius*Math.sqrt(flux);
    const a=x+drift*U,b=y+v*(floor-y);
    left.push([a-r,b]);right.push([a+r,b]);shine.push([a-r*.55,b]);
  }
  const path=new Path2D();
  for(const [a,b] of left.concat(right.reverse()))path.lineTo(a,b);
  path.closePath();
  ctx.save();ctx.globalAlpha=.91;
  ctx.fillStyle=gradient(x-U*.012,0,x+U*.012,0,'#dc6817','#ffca3b','#ff9a06','#d15a0c');
  ctx.fill(path);ctx.clip(path);
  const shineLine=new Path2D();
  for(const [a,b] of shine)shineLine.lineTo(a,b);
  trace(shineLine,.6+.0023*U,'#fff7bfbd');
  ctx.restore();
}
function sunset(p,still){
  const U=unit(),exit=ease(.809,.968,p);
  const {x,y,W,H}=photo('blue',still?1:1+.046*p,.485,.73);
  const horizon=y+.73*H,cx=w*.482;
  let pressure=0,fill=0;
  for(const start of squeezes){
    const t=p-start;
    pressure+=ease(0,.095,t)*(1-ease(.117,.218,t));
    // Each pulse reaches the horizon after the fruit starts to compress.
    fill+=ease(.093,.32,t)/3;
  }
  if(fill>0){
    twilight??=arrivalPlate(art.dusk,(a,b)=>{
      const wave=.016*Math.sin(26*a+12*b)+.013*Math.cos(17*b-14*a);
      const rise=b<.73?(.73-b)*1.08:(b-.73)*1.87;
      return .081+rise+.29*(a-.482)**2+wave;
    },.142);
    ctx.save();ctx.globalAlpha=ease(0,.135,fill);
    ctx.drawImage(twilight(fill),x,y,W,H);ctx.restore();
  }
  if(!still){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<225;i++){
      const [a,b,c,d]=dust[i],depth=b*b;
      const shine=Math.max(0,Math.sin(25*p+23*b+9*d))**5;
      if(shine<.03)continue;
      ctx.globalAlpha=.42*shine*(1-.62*depth);
      ctx.fillStyle=fill>.42?'#ffc480':'#bceafa';
      ctx.fillRect(w*a+U*.023*Math.sin(11*p+i),horizon+(h-horizon)*depth,U*(.002+.029*c),.55+depth);
    }
    ctx.restore();
  }
  const sun=beat(8),fruit=clamp(sun*2.34),tension=ease(0,.183,fruit)*(1-ease(.24,.52,fruit));
  pressure+=tension*(1-.83*pressure);
  const width=U*(.473-.045*fill);
  // Let drops outlive the squeeze without following the fruit offscreen.
  const Y=h*.358+U*.018*pressure-h*.61*exit;
  const outlet=Y-width*.053;
  const angle=-.094+.13*pressure+.038*fill;
  if(sun<1)citrusSun(sun,cx,horizon,U);
  for(const start of squeezes){
    const t=p-start;
    if(t<.026||t>.272)continue;
    const origin=outlet+h*.61*exit;
    const fall=horizon-origin;
    pourJuice(t,cx,origin,horizon,U);
    // Light spreading across the horizon starts at the impact point.
    const hit=ease(.119,.15,t)*(1-ease(.151,.251,t));
    if(hit>0){
      ctx.save();ctx.globalCompositeOperation='screen';
      ctx.translate(cx,horizon);ctx.scale(1,.132);
      const age=clamp((t-.119)/.132);
      ctx.globalAlpha=hit*(1-age);
      ctx.strokeStyle='#ffeaba';ctx.lineWidth=U*.009;
      ctx.beginPath();ctx.arc(0,0,U*.34*Math.sqrt(age),0,TAU);ctx.stroke();
      ctx.globalAlpha=.88*hit;
      glow(0,0,U*(.081+.39*ease(.113,.255,t)),'#ffac3b');
      for(let j=0;j<11;j++){
        const [a,b,c]=dust[j];
        ctx.globalAlpha=hit*(1-a)*.7;
        ctx.fillStyle='#ffe1ae';
        ctx.fillRect(U*(b-.56)*.19,U*a*.53,U*(.009+.057*c),U*.009);
      }
      ctx.restore();
    }
    if(!still&&t>.12){
      // Short secondary droplets emerge from the actual landing point.
      for(let j=0;j<19;j++){
        const [a,b,c]=dust[j+82],u=(t-.12-a*.038)/.092;
        if(u<0||u>1)continue;
        ctx.save();ctx.globalAlpha=(1-u)*.92;
        dot(cx+(b-.5)*U*.28*u,horizon-U*(.032+.18*c)*u*(1-u),U*(.00087+.002*b),'#ffe89e');
        ctx.restore();
      }
    }
    for(let i=0;i<28;i++){
      const [a,b,c,d]=dust[i],age=(t-.021-a*.107)/(.095+.028*c);
      if(age<0||age>=1)continue;
      const X=cx+U*((b-.5)*(.024+.173*age)+.021*age*Math.sin(7*d));
      const r=U*(.004+.013*d)*ease(0,.08,age);
      const dropY=origin+fall*age**1.87;
      ctx.drawImage(art.juice,276,1998,139,148,X-r/2,dropY,r,r*(1+.71*age));
    }
  }
  if(fruit<1){
    ctx.save();
    pourJuice(fruit*.294,cx,outlet,horizon,U);
    for(let i=0;i<100;i++){
      const [a,b,c,d]=dust[i+15],q=(fruit-.047-.268*a)/(.364+.09*b);
      if(q<=0||q>=1)continue;
      const dx=(b-.5)*(.027+.19*q);
      const X=cx+dx*U,Z=outlet+(horizon-outlet)*q*q;
      ctx.globalAlpha=.9*ease(0,.12,q);
      ctx.beginPath();ctx.ellipse(X,Z,U*(.001+.004*c),U*(.003+.012*d)*(.75+q),-dx,0,TAU);
      ctx.fillStyle=i%3?'#ffb019':'#fff19e';ctx.fill();
    }
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){
      const age=(fruit-.394-.066*i)/.402;
      if(age<=0||age>=1)continue;
      ctx.globalAlpha=.93*Math.sin(Math.PI*age);
      ctx.lineWidth=U*.004*(1-age)+.5;ctx.strokeStyle='#ffae39';
      ctx.beginPath();ctx.ellipse(cx,horizon+U*.009*i,U*.405*age,U*.046*age,0,0,TAU);ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(cx,Y);ctx.rotate(angle);
  figurine(art.squeeze,clamp(pressure)*15,4,448,324,width,.5,.916);
  ctx.restore();
  if(p<.814)spot(8,cx,Y-width*.254,width*(.93-.18*pressure),width*.59);
}
// Both handles pivot around the same rivet, closing opposite jaws.
function pressPunch(x,y,L,pressure){
  ctx.save();ctx.translate(x,y);ctx.scale(L,L);
  ctx.translate(.266,.035);
  for(const side of [-1,1]){
    ctx.save();ctx.rotate(side*.141*pressure);
    ctx.beginPath();
    ctx.rect(-.45,0,.45,side*.5);
    ctx.rect(0,0,.7,-side*.5);
    ctx.clip();
    prop('punch',0,0,1,0,.35,.55);ctx.restore();
  }
  ctx.save();ctx.beginPath();ctx.arc(0,0,.074,0,TAU);ctx.clip();
  prop('punch',0,0,1,0,.35,.55);ctx.restore();ctx.restore();
}
// Walk around Orion, crossing the three belt stars from west to east.
const orion=[[-.182,-.20],[.029,-.286],[.15,-.16],[.06,-.015],
  [.171,.236],[-.141,.286],[-.042,.051],[.01,.018]];
// At intermediate aspect ratios Rigel would fall directly on the lamp.
// Move the whole figure, including the punch and the expanding star.
function starPosition(i,width,height){
  const aspect=width/height;
  const lift=ease(.46,.69,aspect)*(1-ease(.95,1.49,aspect));
  const scale=Math.min(.98*height,width*1.38)*(1-.063*lift);
  const x=width*(.484-.078*lift),y=height*(.419-.052*lift);
  return [x+scale*orion[i][0],y+scale*orion[i][1]];
}
function stars(p,still){
  const U=unit();
  const nightFrame=photo('night',1,.676,.75);
  const cycle=Math.min(orion.length,p*9.6),exit=ease(.781,.872,p);
  const position=i=>starPosition(i,w,h);
  const step=Math.min(orion.length-1,Math.floor(cycle)),f=cycle-step;
  const [A,B]=position(step),[C,D]=position(Math.min(step+1,orion.length-1));
  const travel=ease(.45,1,f),x=A+(C-A)*travel,y=B+(D-B)*travel;
  const pressure=ease(0,.26,f)*(1-ease(.29,.47,f));
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<790;i++){
    const [a,b,c,d]=dust[i];
    ctx.globalAlpha=(.15+.48*d)*ease(0,.35,p-a*.55)*(still?1:.81+.19*Math.sin(24*p+i));
    dot(w*b,h*.68*c,U*(.0004+.00128*d**2),'#cde4ff');
  }
  ctx.globalAlpha=1;
  for(let i=0;i<orion.length;i++){
    const [X,Y]=position(i),time=p*9.6-i-.22;
    if(time<=0)continue;
    const size=U*(.012-.007*ease(.21,1.22,time))*ease(0,.17,time)*[1.32,.76,.98,.89,1.42,1,.94,.88][i];
    const light=ctx.createRadialGradient(X,Y,0,X,Y,size*6);
    light.addColorStop(0,'#fff9ce');light.addColorStop(.16,i===0?'#ff9864cc':'#addbffbf');
    light.addColorStop(1,i===0?'#ff782200':'#508bff00');
    dot(X,Y,size*6,light);dot(X,Y,size,'#fffdea');
    const t=time/1.4;
    if(t>1)continue;
    ctx.save();ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1-ease(.7,1,t);
    ctx.translate(X+U*.065*Math.sin(t*7),Y+h*.95*t*t);
    ctx.rotate(t*7);ctx.scale(1,.08+.9*Math.abs(Math.cos(t*16)));
    dot(0,0,U*.010,'#dcbc82');dot(0,-1,U*.0092,'#284583');ctx.restore();
  }
  ctx.restore();
  if(!still){
    // The harbour lantern spills a slender, broken path across the water.
    const {x,y,W,H}=nightFrame;
    ctx.save();ctx.globalCompositeOperation='screen';
    const lamp=x+.6715*W,beam=(.45+.55*Math.cos(15*p)**8);
    ctx.globalAlpha=.49*beam;glow(lamp,y+.658*H,.053*U,'#ffce7f');
    for(let j=0;j<39;j++){
      const [a,b,c]=dust[j],v=.875+.125*a;
      ctx.globalAlpha=beam*(1-a)*(.46+.4*Math.sin(j+26*p));
      ctx.fillStyle='#ffcf8a';ctx.fillRect(lamp+U*(b-.5)*.09*a,y+H*v,U*(.004+.025*c),1.3);
    }
    ctx.restore();
  }
  constellation(p,still,position,nightFrame,U);
  if(exit<1){
    ctx.save();ctx.translate(x+exit*w,y-exit*h*.32);
    ctx.rotate(.19*Math.sin(1.45*step+1.45*travel)+.39*exit);
    pressPunch(0,0,U*.48,pressure);ctx.restore();
  }
}

// The last piece of paper lights the belt. Two paths race up the shoulders
// and down to the feet, then the light travels back to the lighthouse.
const threads=[[7,6,0],[7,3,0],[6,0,.17],[3,2,.17],[6,5,.17],[3,4,.17],[0,1,.49],[2,1,.49]];
function diffraction(x,y,r,angle,tint){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.fillStyle=tint;
  for(let j=0;j<4;j++){
    ctx.rotate(Math.PI*.5);
    ctx.beginPath();ctx.moveTo(0,r*.115);
    ctx.quadraticCurveTo(r*.076,0,r*(j%2?.8:1.2),0);
    ctx.quadraticCurveTo(r*.076,0,0,-r*.115);ctx.fill();
  }
  ctx.restore();
}
function constellation(p,still,position,frame,U){
  const t=clamp((p-.773)/.178);
  if(!t)return;
  const bloom=ease(0,.71,t),pulse=still?0:Math.sin(Math.PI*ease(.26,1,t));
  const [X,Y]=position(7);
  ctx.save();ctx.globalCompositeOperation='screen';
  // A broken band of distant, unresolved stars. Confine it to the sky.
  ctx.beginPath();ctx.rect(0,0,w,Math.min(h*.82,frame.y+.85*frame.H));ctx.clip();
  const sky=a=>Y+h*(.59*(X/w-a)+.053*Math.sin(8*a));
  for(let j=0;j<24;j++){
    const [a,b,c]=dust[j],u=j/23;
    ctx.globalAlpha=bloom*(.029+.067*c);
    glow(w*u,sky(u)+h*.12*(b-.5),U*(.21+.19*a),j%3?'#6989ee':'#f0a3c3');
  }
  for(let j=0;j<1180;j++){
    const [a,b,c,d]=dust[j],y=sky(a)+h*.48*(b-.5)*c;
    const visible=1-ease(.57,.726,y/h);
    if(!visible||y<0)continue;
    ctx.globalAlpha=visible*bloom*(.2+.68*d**3);
    dot(a*w,y,Math.max(.42,U*(.00029+.00155*d**8)),j%6?'#c5ddff':'#ffe1a4');
  }
  for(const [i,j,delay] of threads){
    const [x,y]=position(i),[u,v]=position(j);
    const progress=ease(delay,delay+(i===7?.2:.34),t);
    if(!progress)continue;
    const at=k=>[x+(u-x)*k,y+(v-y)*k];
    const end=at(progress),path=curve(at,0,progress,1);
    ctx.globalAlpha=bloom*(.51+.23*pulse);
    trace(path,Math.max(.8,.0014*U),'#c8e4ff');
    if(progress===1||still)continue;
    ctx.globalAlpha=.91*Math.sin(progress*Math.PI);
    trace(curve(at,Math.max(0,progress-.31),progress,1),Math.max(1.4,.0021*U),
      gradient(...at(progress-.31),...end,'#ffd99500','#fff5b2'));
    glow(...end,.024*U,'#ffc177');dot(...end,.003*U,'#fff');
  }
  for(let j=0;j<8;j++){
    const [x,y]=position(j),a=ease(j===7?0:.23,j===7?.26:.8,t);
    const power=j===7?1.48:j===0||j===4?1.12:.69;
    const r=U*power*(.034+.018*pulse),warm=j===0||j===7;
    ctx.globalAlpha=a*.55;
    glow(x,y,r*2.4,warm?'#ff892c':'#638bf5');
    ctx.globalAlpha=.95*a;
    diffraction(x,y,r,-.14,warm?'#fff1bb':'#e7faff');
  }
  ctx.restore();
  // Match the lamp and its glints to the cropped plate in portrait too.
  const lamp=frame.x+frame.W*.6715,level=frame.y+.66*frame.H;
  const light=ease(.64,.96,t);
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=light*.66;
  glow(lamp,level,.12*U,'#ff9761');
  diffraction(lamp,level,.038*U,0,'#ffedb4');
  for(let j=0;j<64;j++){
    const [a,b,c]=dust[j],z=frame.y+frame.H*(.868+.132*a);
    ctx.globalAlpha=light*(1-a)*(.17+.48*c);
    ctx.fillStyle='#ffdb96';
    ctx.fillRect(lamp+U*((b-.5)*(.035+.115*a)-.016*c),z,U*.034*c,1.3);
  }
  ctx.restore();
}

// Turn the cut face of the fruit into a backlit sun. The horizon
// occludes the lower limb and the reflected light breaks up on the waves.
function citrusSun(t,x,y,U){
  if(t<=.17)return;
  const lift=ease(.17,.51,t)*(1-ease(.64,.985,t));
  const r=.135*U,cy=y+r*(1.08-2.36*lift);
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,w,y);ctx.clip();
  ctx.globalAlpha=lift;ctx.globalCompositeOperation='screen';
  glow(x,cy,3.28*r,'#ffb40b');
  ctx.globalCompositeOperation='source-over';
  ctx.beginPath();ctx.arc(x,cy,r,0,TAU);ctx.clip();
  ctx.fillStyle=gradient(x,cy-r,x,cy+r,'#fff9bf','#ffae14','#fe5611');ctx.fill();
  ctx.globalCompositeOperation='screen';
  ctx.drawImage(art.squeeze,13,163,420,125,x-r,cy-r,r*2,r*2);
  ctx.globalCompositeOperation='source-over';
  ctx.lineWidth=r*.062;ctx.strokeStyle='#fff6b3';ctx.stroke();
  ctx.restore();
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let j=0;j<290;j++){
    const [a,b,c,d]=dust[900+j],depth=a*a;
    const width=r*(.07+d*.46)*(.36+depth);
    const X=x+r*((b-.5)*(1.4+depth)+.12*Math.sin(41*t+26*a));
    ctx.globalAlpha=lift*(.33+.52*Math.sin(29*t+509*c)**2)*(1-depth*.72);
    ctx.fillStyle=j%2?'#ff9123':'#ffed80';
    ctx.fillRect(X-width*.5,y+depth*(h-y),width,.6+depth*U*.006);
  }
  ctx.restore();
}
