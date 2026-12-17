function swallow(x,y,L,phase,angle,spread){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(L,L);
  const flap=Math.sin(phase);
  for(const sign of [-1,1]){
    ctx.save();ctx.scale(spread,sign*spread);
    ctx.fillStyle=sign>0?'#452f25':'#221d20';
    ctx.beginPath();ctx.moveTo(-.13,0);
    ctx.quadraticCurveTo(-.04,-.19-.13*flap,-.38,-.57-.34*flap);
    ctx.quadraticCurveTo(.16,-.43-.18*flap,.17,.04);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.fillStyle=gradient(0,-.07,0,.12,'#16131c','#412619','#a06f46');
  ctx.beginPath();ctx.ellipse(0,0,.25,.082,0,0,TAU);ctx.fill();
  dot(.175,-.034,.071,'#291c1b');
  ctx.beginPath();ctx.moveTo(.18,-.076);ctx.lineTo(.34,-.042);ctx.lineTo(.19,.01);ctx.fill();
  ctx.beginPath();ctx.moveTo(-.1,0);ctx.lineTo(-.48,.113);ctx.lineTo(-.3,0);ctx.lineTo(-.48,-.09);ctx.fill();
  ctx.restore();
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
    const born=.61*a,age=(p-born)/(.45+d*.31);
    if(age<0||age>1)continue;
    const spread=ease(.14,.29,age);
    const origin=.102*U*Math.cos(26*born);
    const x=w*.51+origin+U*(b-.5)*.08+w*(.37+.61*c)*age**1.55;
    const y=h*.293-.28*origin+U*.081+h*(.323*ease(0,.43,age)-(.27+.51*d)*ease(.32,1,age)+(b-.5)*.27*age);
    const size=U*(.016+.072*b*spread)*(1-.74*age);
    ctx.save();ctx.globalAlpha=ease(0,.06,age)*(1-ease(.88,1,age));
    if(spread<1){
      ctx.save();ctx.translate(x,y);ctx.rotate(8*age+i);
      ctx.fillStyle='#41251b';ctx.fillRect(-size*.44,-size*.24,size*.83,size*.45);ctx.restore();
    }
    if(spread>0)swallow(x,y,size,age*39+c*13,.81-1.35*ease(.18,.6,age),spread);
    ctx.restore();
  }
}


// The nozzle lays down a ribbon first. Compression raises a travelling
// ridge, then the fast lip runs ahead and curls over the slower water.
function breaker(p){
  return {
    lay:ease(.019,.324,p),release:ease(.306,.459,p),
    swell:ease(.311,.611,p),curl:ease(.473,.681,p),
    breakFoam:ease(.585,.677,p),ride:ease(.669,.996,p)
  };
}
// Project overlapping, softly edged cross-sections along the spine of
// the wave. They are sampled from the flat gel so the stripe and the
// fine highlights stay together even before the overhang is visible.
let gelAtlas;
function sampleGel(){
  const a=document.createElement('canvas');a.width=1024;a.height=128;
  const g=a.getContext('2d');
  for(let i=0;i<32;i++){
    const x=i*31;
    g.drawImage(art.flat,x,580,32,139,i*32,0,32,128);
  }
  g.globalCompositeOperation='destination-in';
  for(let i=0;i<32;i++){
    const x=i*32;
    const grad=g.createLinearGradient(x,0,x+32,0);
    grad.addColorStop(0,'#fff0');grad.addColorStop(.27,'#fff');
    grad.addColorStop(.73,'#fff');grad.addColorStop(1,'#fff0');
    g.save();g.beginPath();g.rect(x,0,32,128);g.clip();g.fillStyle=grad;g.fillRect(x,0,32,128);g.restore();
  }
  const fade=g.createLinearGradient(0,0,0,128);
  for(const [v,c] of [[0,0],[.14,0],[.25,1],[.81,1],[.98,0],[1,0]])
    fade.addColorStop(v,'rgba(255,255,255,'+c+')');
  g.fillStyle=fade;g.fillRect(0,0,1024,128);
  return a;
}
function cubicPoint(a,b,c,d,t){
  const v=1-t;
  return a.map((n,j)=>n*v**3+3*t*v*(b[j]*v+c[j]*t)+d[j]*t**3);
}
function mintRidge(swell,curl){
  const cx=548+232*swell+127*curl,top=657-437*swell;
  const shoulder=650+10*swell;
  const reach=1177+66*curl,lip=top+399*swell*(1-curl)+280*curl;
  const left=[[-52,shoulder],[363,shoulder-8*swell],[cx-342,top],[cx,top]];
  const right=[left[3],[cx+(reach-cx)*.765,top],[reach-64*(1-swell)+82*curl,lip-145*swell],[reach,lip]];
  const back=new Path2D();
  back.moveTo(...left[0]);
  for(const segment of [left,right])back.bezierCurveTo(...segment.slice(1).flat());
  const sea=new Path2D(back);
  sea.bezierCurveTo(reach-245*curl,lip-305*curl,reach-517*curl+24,705,1506,697);
  sea.lineTo(1506,748);sea.lineTo(-52,748);sea.closePath();
  ctx.save();ctx.clip(sea);
  ctx.fillStyle=gradient(0,top,0,748,'#c7f5e6','#49d7bd','#03a8a0','#45decd','#55d4c400');
  ctx.fillRect(-52,top-4,1580,756-top);
  for(let i=0;i<85;i++){
    const f=i/85;
    const stria=new Path2D();
    stria.moveTo(cx+f*375-190,top+7);
    stria.bezierCurveTo(cx-141+f*144,top+89,cx-512+429*f,703,85+1419*f,728);
    trace(stria,2+34*rand(i+90),i%4===0?'#f2fff515':'#04695708');
  }
  ctx.globalAlpha*=.93*ease(.17,.79,swell);
  ctx.drawImage(art.paste,0,0,1672,941);
  ctx.restore();
  gelAtlas??=sampleGel();
  const point=t=>t<.626?cubicPoint(...left,t/.626):cubicPoint(...right,(t-.626)/.374);
  const N=198;
  for(let i=N;i>=0;i--){
    const t=i/N,[x,y]=point(t),[a,b]=point(t+.0001);
    const radius=57+swell*(52+25*Math.sin(5*t))-24*curl*ease(.83,1,t);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x));
    // Round off the nose with progressively narrower sections, using
    // the tangent of the incoming stripe rather than a separate cap.
    if(i===N){
      for(let n=15;n>=1;n--){
        const u=n/16;
        const r=radius*Math.sqrt(1-u*u);
        ctx.save();ctx.translate(radius*u,0);
        ctx.rotate(.47*u*curl);
        ctx.drawImage(gelAtlas,31*32,0,32,128,-9,-r*1.32,18,r*2.64);
        ctx.restore();
      }
    }
    const j=Math.floor(t*31);
    const f=t*31-j;
    ctx.drawImage(gelAtlas,32*j,0,32,128,-23,-radius*1.32,46,radius*2.64);
    if(j<31){
      ctx.globalAlpha*=f;
      ctx.drawImage(gelAtlas,32*(j+1),0,32,128,-23,-radius*1.32,46,radius*2.64);
    }
    ctx.restore();
  }
}
function surf(p,still){
  const {lay,release,swell,curl,breakFoam,ride}=breaker(p);
  const focus=still?.53:.045+.82*lay-.52*swell+.505*ride;
  stage('paste',focus,still?1:1+.045*ride);
  if(breakFoam<1){
    // Reserve the final photograph for the actual break, at native scale.
    ctx.drawImage(art.flat,1341,0,331,941,0,0,1672,941);
    ctx.save();ctx.globalAlpha=ease(0,.316,p);
    ctx.drawImage(art.flat,0,719,1672,222,0,719,1672,222);ctx.restore();
    const x=88+1131*lay;
    const y=646-8*Math.sin(3*Math.PI*lay)-103*release;
    const angle=-.267+.103*lay-.29*release;
    const contact=ease(.004,.067,p);
    if(contact>0){
      ctx.save();
      const end=x+14+115*release;
      const front=new Path2D();
      front.moveTo(-1,0);front.lineTo(end-103,0);
      front.lineTo(end-103,588);front.bezierCurveTo(end-25,588,end,618,end,657);
      front.quadraticCurveTo(end,696,end-51,717);front.lineTo(end-51,719);
      front.lineTo(-1,719);front.closePath();ctx.clip(front);
      ctx.globalAlpha=contact*(1-ease(0,.14,swell));
      ctx.drawImage(art.flat,0,0,1672,941);ctx.restore();
    }
    if(swell>0){
      ctx.save();ctx.globalAlpha=ease(0,.155,swell);
      mintRidge(swell,curl);
      ctx.restore();
    }
    if(release<1){
      const px=x+681*release,py=y-414*release;
      prop('tube',px,py,995,angle,.036,.53,1-.144*lay);
      // Neck of paste sits inside the oval lip. Close the bead before lifting.
      if(contact>0&&release<.113){
        ctx.save();
        ctx.globalAlpha=contact*(1-ease(0,.082,release));
        ctx.beginPath();ctx.moveTo(px-11,py-42);
        ctx.bezierCurveTo(px+12,py-42,px+24,py+37,px+6,py+42);
        ctx.lineTo(px-82,py+54);ctx.lineTo(px-82,py-39);ctx.closePath();
        ctx.clip();ctx.drawImage(art.flat,0,0,1672,941);
        ctx.restore();
      }
    }
    if(breakFoam>0){
      ctx.save();ctx.globalAlpha=breakFoam;
      ctx.drawImage(art.paste,0,0,1672,941);ctx.restore();
    }
  }
  if(ride>0){
    const x=574+844*ride,y=438+284*ease(0,.74,ride)+9*Math.sin(ride*10);
    const tilt=.43-.54*ease(.23,.8,ride);
    ctx.save();ctx.globalAlpha=ease(0,.089,ride);
    ground(x,y,74,tilt);
    prop('surfer',x,y,138+29*ride,tilt,.54,.94);
    spray(x-56,y-52*tilt,836,p,1,ease(0,.2,ride));
    ctx.restore();
  }
  ctx.restore();
}
