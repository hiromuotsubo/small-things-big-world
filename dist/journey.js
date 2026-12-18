// Measured upper edges of the exposed corrugations, in the 1672px plate.
const steps=[894,825,760,699,639,583,530,481,436,393,352,312,274,238,203,174];
// Only the leader reaches the pennant. The others keep climbing below.
const summitStart=.78;
function climbTime(p,delay){
  return delay===0?clamp(p/summitStart):p;
}
function summitPose(p){
  // Frames 189–482 belong to the other two walkers, never blend across them.
  const t=clamp((p-summitStart)/(1-summitStart));
  return t===0||t===1?188:Math.max(483,482+46*t);
}
function stairPosition(p,delay){
  return ease(.156+delay,Math.min(.998,.946+delay*.17),p)*Math.round(15-delay*14);
}
function footfall(i,f,sign){
  const moving=(i%2?1:-1)===sign;
  const shift=moving?ease(.025,.91,f):0;
  const start=steps[moving?Math.max(0,i-1):i];
  const end=steps[i+1];
  return {level:start+(end-start)*shift,rise:Math.sin(shift*Math.PI),moving};
}
// Project the gait into the stair plane. Each boot owns its contact
// position, independent of the changing width and lean of the torso.
function stairGait(p,delay,side,scale,still){
  const u=stairPosition(p,delay),last=Math.round(15-delay*14);
  const i=Math.min(last-1,Math.floor(u)),f=u-i,lead=i%2?1:-1;
  const rest=ease(.947+delay*.109,1,p);
  const Y=steps[i]+(steps[i+1]-steps[i])*ease(.06,.98,f);
  const breadth=y=>(87-.045*(894-y))*scale;
  const lane=y=>1000-(122+.558*y)*(1-side)+.124*(y-174)*(1-side);
  const B=breadth(Y),stride=still?0:Math.sin(Math.PI*f)*lead;
  const load=still?0:Math.sin(Math.PI*ease(0,.88,f));
  const feet=[-1,1].map(sign=>{
    const step=footfall(i,f,sign);
    const finish=step.moving?0:rest;
    const level=step.level+(steps[i+1]-step.level)*finish;
    const knee=still?0:step.rise+Math.sin(Math.PI*finish);
    const fx=lane(level)+sign*.198*breadth(level);
    return {fx,level,fy:level-knee*B*.094,sign,knee};
  });
  const [l,r]=feet.map(foot=>foot.fy);
  const support=.5*(l+r)-.045*Math.hypot(l-r,B*.15);
  const compression=still?0:.058*Math.sin(Math.PI*ease(0,.42,f));
  const hip=support-B*(.765+.056*load-compression+.094*rest);
  const x=lane(Y)-load*lead*B*.072;
  return {feet,hip,x,B,stride,i,f,rest};
}
function pennant(p,unfold){
  const line=t=>Math.sin(t*6-p*39)*6*t;
  const cloth=curve(t=>[-63*t*unfold,line(t)+6*t],0,1,18);
  for(let i=18;i>=0;i--){
    const t=i/18;
    cloth.lineTo(-63*t*unfold,line(t)+29-23*t);
  }
  cloth.closePath();
  ctx.fillStyle=gradient(-63*unfold,0,0,0,'#a72112','#f44218','#cf260d','#ff5b2b','#9f210e');
  ctx.fill(cloth);ctx.clip(cloth);ctx.globalCompositeOperation='multiply';
  ctx.drawImage(art.plain,503,600,65,36,-64,-5,65,36);
}
function stairs(p,still,showFlag=true){
  const lead=climbTime(p,0);
  const open=ease(0,.76,p);
  // Settle the camera when both feet land, including the tall phone crop.
  const camera=p+(1-summitStart)*ease(.48,summitStart,p);
  const follow=.307+.223*ease(.19,.97,camera);
  // Keep the free end just inside the portrait crop during the peel.
  const focus=follow+.072*ease(1,.55,w/h)*(1-ease(.45,.74,p));
  stage('carton',still?.5:focus,still?1:1+.045*Math.min(1,camera),ease(.15,.91,camera));
  // A continuous kraft liner recedes up the true corrugated cross-section.
  const y=813-846*open;
  const edge=Y=>Math.max(332,878-Y*.558);

  // Occlusion follows the measured tread noses. Narrow in the distance.
  for(const level of steps){
    if(level<y+6)continue;
    const left=edge(level)+9,right=1002,depth=3+level*.009;
    ctx.save();ctx.globalAlpha=ease(8,47,level-y);
    ctx.fillStyle=gradient(0,level-2,0,level+depth,'#fff4c754','#6b330438','#40160208');
    ctx.fillRect(left,level-2,right-left,depth+2);
    ctx.fillStyle=gradient(left,0,right,0,'#371a1050','#44270600','#491d0000','#46220044');
    ctx.fillRect(left,level,right-left,depth*2);
    ctx.restore();
  }
  if(open<1){
    ctx.save();
    // Leave the fixed liner alone beyond the right seam. Its shadow
    // belongs to the original flap and fades in only as that flap rises.
    // The tip is part of the photograph. Keep it opaque as it rises
    // behind the roll, hinged to the cut on the right.
    const rise=ease(270,134,y);
    ctx.globalAlpha=1-ease(.935,1,rise);
    const peel=new Path2D();
    peel.moveTo(-10,-10);peel.lineTo(1680,-10);
    peel.lineTo(1680,951);peel.lineTo(1030,951);
    for(let i=0;i<=48;i++){
      const f=i/48;
      peel.lineTo(1030+7*(rand(i)-.5)+3*Math.sin(15*f),951+(y-951)*f);
    }
    for(let i=101;i>=0;i--){
      peel.lineTo(i*10.2,y+rand(i)*13+6*Math.sin(i*.27));
    }
    peel.closePath();
    ctx.clip(peel);
    ctx.drawImage(art.plain,0,0,1672,941);

    ctx.restore();
    if(rise>0&&rise<1){
      ctx.save();
      ctx.translate(1028,225);
      ctx.globalAlpha=ease(0,.135,rise)*(1-ease(.935,1,rise));
      ctx.transform(1,0,.36*(1-rise),.13+.87*rise,0,0);
      ctx.translate(-1028,-225);
      ctx.clip(new Path2D('M798 179L804 161L863 150L884 135L961 98L1057 68L1107 51L1129 40L1153 41L1152 85L1141 162L1040 163L1025 221L967 183L885 171Z'));
      ctx.drawImage(art.carton,0,0,1672,941);
      ctx.restore();
    }
    if(y>161){
      const a=edge(y)+rise*42,b=1008-97*rise*rise;
      ctx.save();ctx.globalAlpha=ease(161,206,y);
      const curl=(34+Math.sqrt(open)*39)*(1-.66*rise*rise);
      const wind=(813-y)/(curl*.46);
      // Show the spiral at the free end and a contact shadow under the roll.
      shade((a+b)/2,y+11,(b-a)*.58,curl*.39,-.01,.58);
      const lip=t=>[a+(b-a)*t,y+5+9*Math.sin(5*t)+5*rand(~~(90*t))];
      const rim=curve(lip,0,1,120);
      trace(rim,8,'#60300fab');trace(rim,5.6,'#f6cb8c');
      for(let j=0;j<156;j++){
        const [m,n,r]=dust[j+41], [x,v]=lip(m);
        trace(curve(t=>[x+(n-.4)*t*12,v+t*(2+7*r*r)],0,1,2),.47+n,j%3?'#ffe2abc9':'#68330d98');
      }
      const flap=curve(lip,0,1,120);
      flap.lineTo(b+4,y-curl*.63);
      flap.quadraticCurveTo((a+b)*.5,y-curl*1.25,a+9,y-curl*.58);flap.closePath();
      ctx.shadowOffsetY=7;ctx.shadowBlur=11;ctx.shadowColor='#391606b0';
      ctx.fillStyle=gradient(0,y-curl,0,y+11,'#915126','#e5b47d','#ffdcad','#dbab75','#b77c41','#91512c');
      ctx.fill(flap);ctx.shadowColor='transparent';
      ctx.save();ctx.clip(flap);
      // Project the actual kraft fibres over the curved face. The paper
      // travels with the roll, foreshortened along both tangents.
      const surface=t=>y-curl+(curl+21)*(.5-.5*Math.cos(Math.PI*t));
      const sourceY=204+.69*(y-150);
      ctx.globalCompositeOperation='multiply';ctx.globalAlpha*=.59;
      for(let i=0;i<16;i++){
        const top=surface(i/16),bottom=surface((i+1)/16);
        ctx.drawImage(art.plain,a-2,sourceY+i*curl*.105,b-a+8,curl*.105,
          a-2,top,b-a+8,bottom-top+.05);
      }
      ctx.globalCompositeOperation='source-over';
      for(let i=0;i<92;i++){
        const [m,n,r]=dust[i],x=a+(b-a)*m,v=y+5+9*Math.sin(5*m)+5*rand(~~(90*m));
        trace(curve(t=>[x+5*t*n,v-6*r*t],0,1,2),.9,i%3?'#ffe5b1a8':'#54250884');
      }
      ctx.restore();
      ctx.save();ctx.translate(b,y-.235*curl);ctx.rotate(.13);
      ctx.scale(.39,1);ctx.fillStyle=gradient(0,-curl*.36,0,curl*.36,'#553419','#a46936','#66340e');
      ctx.beginPath();ctx.ellipse(0,0,curl*.36,curl*.36,0,0,TAU);ctx.fill();
      ctx.rotate(-wind);
      const spiral=curve(t=>[Math.cos(t*14)*curl*t*.33,Math.sin(t*14)*curl*t*.33]);
      trace(spiral,5,'#371b0d');trace(spiral,3,'#edc58d');trace(spiral,1,'#fff0b8');
      ctx.restore();
      ctx.restore();
    }
  }
  // Reserve room underneath the lowest boot for the portrait caption.
  if(phoneFrame()){
    // Continue the last full tread under the caption at native resolution.
    // The exposed edges run diagonally left as they approach the viewer.
    const tr=ctx.getTransform(),bottom=(h*dpr-tr.f)/tr.d;
    ctx.save();ctx.translate(0,940);ctx.transform(1,0,-.39,1,0,0);
    for(let y=0,step=74;y<bottom-940;y+=step,step+=4){
      ctx.drawImage(art.carton,0,870,1672,71,0,y,1672,step+1);
    }
    ctx.restore();
  }else extendGround('#c28a55');
  // The summit pennant unfurls as the first boot reaches the last tread.
  if(lead>.78){
    const lift=ease(.78,.92,lead),unfold=ease(.852,.98,lead);
    ctx.save();ctx.translate(809,174);
    shade(11,0,22,3,0,.66*lift);
    ctx.rotate(-.1*lift);
    const mast=gradient(-2,0,3,0,'#673317','#ffd795','#8a481e','#402719');
    ctx.fillStyle=mast;ctx.fillRect(-2,-81*lift,4,81*lift);
    if(showFlag&&unfold>0){
      ctx.translate(0,-78*lift);
      pennant(p,unfold);
    }
    ctx.restore();
  }
  for(const [delay,side,scale,base] of [[0,.36,1,0],[.16,.69,.84,189],[.33,.44,.94,354]]){
    const walk=climbTime(p,delay);
    if(walk<delay+.156)continue;
    const {feet,hip,x,B,i,f}=stairGait(walk,delay,side,scale,false);
    const k=B/290;
    ctx.save();
    // Enter over the lower edge, already carrying weight on the first step.
    const enter=ease(delay+.156,delay+.203,walk);
    if(!still)ctx.translate(-11*(1-enter),86*(1-enter));
    ctx.globalAlpha=ease(0,.27,enter);
    // A broad cast shadow on the tread, then the two sharper sole contacts.
    for(const {fx,level,knee} of feet){
      shade(fx+B*.19,level-2,B*.45,B*.091,-.055,.44-.19*knee);
      shade(fx,level,B*.18,B*.047,0,.83*(1-knee));
    }
    const summit=Math.min(.998,.946+delay*.17);
    const frame=delay===0&&walk===1?summitPose(still?1:p):
      base+12*(i+f)+8*clamp((walk-summit)/(1-summit));
    ctx.translate(x,hip);
    figurine(art.stride,frame,23,72,132,745*k*72/132,.5,.45);
    ctx.restore();
    if(!still&&i>0&&f<.48){
      ctx.save();ctx.globalAlpha=.46*(1-f/.48);
      for(let j=0;j<6;j++){
        const [a,b,c]=dust[i*7+j];
        dot(x+B*((a-.5)*(.41+f)),steps[i]-B*c*f*(.52-f),.8+1.4*b,'#ffe1a1');
      }
      ctx.restore();
    }
  }
  ctx.restore();
  lens(.098,.086);
}

const routePoints=[[1260,416],[1212,450],[1110,464],[944,470],[825,480],[745,504],[725,529],
  [767,555],[893,587],[986,620],[1019,649],[1003,675],[926,707],[762,731],[574,752],
  [404,782],[263,837],[162,922],[93,1007]];
function bend(t){
  const k=clamp(t)*(routePoints.length-1),i=Math.min(routePoints.length-2,Math.floor(k)),f=k-i;
  return [0,1].map(j=>{
    const a=routePoints[Math.max(0,i-1)][j],b=routePoints[i][j],
      c=routePoints[i+1][j],d=routePoints[Math.min(routePoints.length-1,i+2)][j];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)));
  });
}
// Cross sections of the far and near shoulders in camera space. Correct
// for perspective by dividing projected travel by the local tape width.
const roadEdges=[
  [1184,400,1339,427],[1150,434,1297,474],[1101,443,1121,493],
  [936,445,950,497],[792,454,863,506],[668,472,827,517],[619,528,824,529],
  [670,579,850,541],[815,611,956,557],[877,634,1102,594],[896,648,1159,653],
  [876,665,1135,734],[811,676,983,772],[726,684,791,795],[530,696,613,823],
  [313,711,509,856],[111,763,445,897],[-63,878,390,961],[-140,1028,373,1062]
];
const reelSamples=[0];
for(let i=1;i<roadEdges.length;i++){
  const [x,y]=routePoints[i], [a,b]=routePoints[i-1];
  const distance=Math.hypot(x-a,3.7*(y-b));
  reelSamples.push(reelSamples[i-1]+distance/(1+.051*i+.006*i*i));
}
function payout(t){
  const k=clamp(t)*(reelSamples.length-1),j=Math.min(reelSamples.length-2,Math.floor(k));
  const length=reelSamples[j]+(reelSamples[j+1]-reelSamples[j])*(k-j);
  const radius=Math.sqrt(215**2-4.2*length);
  return {length,radius,angle:-2*length/(215+radius)};
}
function tapeRoll(t){
  const {angle,radius,length}=payout(t);
  ctx.save();
  // The contact patch stays fixed as material comes off the roll.
  const scale=radius/215;
  ctx.translate(1193,446);ctx.scale(scale,scale);ctx.translate(-1193,-446);
  ctx.save();
  ctx.clip(new Path2D('M1160 446Q1205 435 1194 301C1189 162 1254 13 1330 14L1458 15C1580 21 1572 450 1406 446L1317 433L1302 459Z'));
  ctx.drawImage(art.ribbon,0,0,1672,941);ctx.restore();
  ctx.save();ctx.translate(1435,231);ctx.rotate(.135);ctx.scale(.474,1);
  // Turn the face about its spindle. The inner wall is stationary in
  // projection, so its cast shadow must never spin with the label.
  const face=new Path2D();
  face.ellipse(0,0,211,213,0,0,TAU);
  face.ellipse(9,3,165,163,0,0,TAU,true);
  ctx.clip(face,'evenodd');
  ctx.save();ctx.rotate(angle);
  ctx.save();ctx.scale(1/.474,1);ctx.rotate(-.135);
  ctx.drawImage(art.ribbon,-1435,-231,1672,941);ctx.restore();
  ctx.fillStyle='#f4e6c9';ctx.fillRect(-11,-215,22,59);
  ctx.fillStyle='#b8321a';ctx.fillRect(-9,-209,18,23);
  ctx.fillStyle='#4430218c';ctx.fillRect(-1,164,2,51);
  ctx.restore();
  ctx.fillStyle=gradient(-182,-116,171,132,'#fff5de46','#27130725','#23150c59');
  ctx.fillRect(-225,-225,450,450);
  ctx.restore();
  // Thread ridges on the fabric move downwards towards the tangent.
  ctx.save();ctx.clip(new Path2D('M1341 17Q1192 75 1196 312L1196 383L1326 388Q1316 114 1445 16Z'));
  for(let i=0;i<105;i++){
    const a=wrap(i/105+length/565),y=382*a;
    const x=1195+137*(1-ease(0,.75,a))**2;
    ctx.fillStyle=i%13===0?'#29190f32':'#fff4dd1f';
    ctx.fillRect(x,y,135,.9);
  }
  ctx.restore();ctx.restore();
  // As the reel gets smaller, ease its tangent back to the full tape width
  // before it meets the fixed section on the grass.
  for(let y=346;y<434;y+=4){
    const k=scale+(1-scale)*ease(346,416,y);
    const srcY=446+(y-446)/k;
    ctx.drawImage(art.ribbon,1160,srcY,177,4.5/k,1193-33*k,y,177*k,4.5);
  }
}
// Project a wheelbase along the curve, rather than flipping a side view
// on the single frame where the tangent changes sign.
function drivePose(p){
  const drive=ease(.173,1,p),along=.044+.956*drive;
  const u=along<=.7?along:.7+.13*(1-Math.exp(-((along-.7)/.13)));
  const [x,y]=bend(u),[a,b]=bend(u-.023),[c,d]=bend(u+.023);
  const dx=c-a,dy=d-b;
  const facing=ease(.14,.88,dy*2.4/Math.hypot(dx,dy*2.4));
  // Signed change of direction in ground space. Use the wheelbase, not
  // screen X acceleration, to bank away from the inside of each corner.
  const turn=Math.atan2(3.7*((x-a)*(d-y)-(y-b)*(c-x)),
    (x-a)*(c-x)+3.7**2*(y-b)*(d-y));
  const steer=Math.tanh(1.7*turn);
  return {x,y,u,drive,facing,steer,dx,dy};
}
// Integrate ground travel in tyre radii. The van grows as it approaches
// the camera, so distance on the screen alone cannot set wheel phase.
const wheelTravel=[0];
for(let i=1;i<=720;i++){
  const u=i/720,[x,y]=bend(u),[a,b]=bend(u-1/720);
  const radius=.09*(58+112*(u-1/1440)**2);
  wheelTravel.push(wheelTravel[i-1]+Math.hypot(x-a,3.7*(y-b))/radius);
}
function wheelPhase(u){
  const v=clamp(u)*720,i=Math.min(719,Math.floor(v));
  return wheelTravel[i]+(wheelTravel[i+1]-wheelTravel[i])*(v-i);
}
function chassis(p){
  // Sample the recent curve in road coordinates, also when scrubbing back.
  const load=t=>drivePose(p-t).steer;
  const roll=.19*load(0)+.41*load(.011)+.34*load(.022)+.18*load(.033)-.12*load(.056);
  return ease(.175,.32,p)*(1-ease(.84,1,p))*Math.max(-1,Math.min(1,roll));
}
function road(p,still){
  const laid=ease(0,.836,p);
  const {drive,u,x:carX,y:carY,dx,dy}=drivePose(p);
  const follow=clamp((carX/1672-.5)*1.78+.5);
  const lead=ease(.156,.336,p);
  stage('bare',still?.71:.99+(clamp(.252+.682*follow)-.99)*lead,still?1:1+.021*drive,ease(.16,.77,u));
  extendGround('#756e3c');
  ctx.beginPath();ctx.rect(0,0,1672,941);ctx.clip();
  // Project the cast shadow from the shrinking reel onto the unlit grass.
  const r=payout(laid).radius/215;
  ctx.save();
  ctx.translate(1399,437);ctx.scale(r,r);
  ctx.fillStyle=gradient(0,-56,0,81,'#2919046b','#2117069e','#24140700');
  ctx.beginPath();ctx.moveTo(-109,-9);
  ctx.lineTo(33,-86);ctx.quadraticCurveTo(261,-49,433,14);
  ctx.lineTo(422,106);ctx.quadraticCurveTo(97,46,-109,15);
  ctx.closePath();ctx.fill();
  shade(40,-14,189,63,-.07,.59);ctx.restore();
  shade(1418,443,145,28,-.048,.74);
  tapeRoll(laid);
  const n=laid*(roadEdges.length-1),k=Math.min(roadEdges.length-2,Math.floor(n));
  const edge=roadEdges[k].map((v,j)=>v+(n-k)*(roadEdges[k+1][j]-v));
  const strip=new Path2D();
  for(let i=0;i<=k;i++)strip.lineTo(roadEdges[i][0],roadEdges[i][1]);
  strip.lineTo(edge[0],edge[1]);strip.lineTo(edge[2],edge[3]);
  for(let i=k;i>=0;i--)strip.lineTo(roadEdges[i][2],roadEdges[i][3]);
  strip.closePath();
  ctx.save();ctx.clip(strip);ctx.drawImage(art.ribbon,0,0,1672,941);ctx.restore();
  if(laid>.012&&laid<1){
    const tip=new Path2D();
    tip.moveTo(edge[0],edge[1]);tip.lineTo(edge[2],edge[3]);
    ctx.save();ctx.clip(strip);ctx.globalAlpha=ease(.012,.09,laid);
    trace(tip,7,'#3b261779');trace(tip,3,'#ffeed5be');ctx.restore();
  }
  if(p>.173){
    const x=carX,y=carY,B=58+112*u**2;
    ctx.save();ctx.globalAlpha=ease(.173,.254,p);
    projectVan(x,y,B,dx,dy,still?0:chassis(p),wheelPhase(u));
    ctx.restore();
  }
  ctx.restore();
  lens(.124);
}

// The two takes have different sky exposures. Key only the sage backdrop
// on decode, before either plate is resampled for the camera or leaf mask.
const sage=[173,182,126];
function matchBackdrop(data){
  const [R,G,B]=sage;
  for(let i=0;i<data.length;i+=4){
    const r=data[i],g=data[i+1],b=data[i+2];
    // Exclude brass, foliage and the pencil. Feather mixed edge pixels
    // (including sky visible through tiny gaps in the branches).
    if(g<154||g>211||g-r< -12||g-r>29||g-b<31||g-b>76)continue;
    const d=(g-183)**2/361+(g-r-9)**2/169+(g-b-54)**2/169;
    if(d>=2.5)continue;
    if(d<=1){data[i]=R;data[i+1]=G;data[i+2]=B;continue}
    const t=(2.5-d)/1.5,k=t*t*(3-2*t);
    data[i]+=k*(R-r);data[i+1]+=k*(G-g);data[i+2]+=k*(B-b);
  }
}
// A pair of plates and the portrait overscan must share one backdrop.
const backdrops={
  carton:[146,210,216],bare:[254,211,98],brass:sage
};
function studioKey(data,colour){
  if(colour===sage)return matchBackdrop(data);
  const blue=colour===backdrops.carton;
  for(let i=0;i<data.length;i+=4){
    const r=data[i],g=data[i+1],b=data[i+2];
    // Cyan never occurs in the kraft paper. Keep the amber key tighter
    // around the tape to retain the warm tones on the grass and spool.
    const mix=blue?ease(12,47,g-r)*ease(143,191,g)*ease(-22,-4,b-g):
      ease(232,250,r)*ease(184,200,g)*ease(137,114,b)*ease(55,79,b);
    if(!mix)continue;
    for(let k=0;k<3;k++)data[i+k]+=(colour[k]-data[i+k])*mix;
  }
}
function preparePlate(name,image){
  const type=({plain:'carton',carpet:'brass',ribbon:'bare'})[name]||name;
  const colour=backdrops[type];
  if(!colour)return image;
  const c=document.createElement('canvas');
  c.width=image.width;c.height=image.height;
  const g=c.getContext('2d');
  g.drawImage(image,0,0);
  // Keep the grass and tabletop outside the key entirely.
  const rows=Math.round(c.height*({bare:.5,carton:1,brass:.855})[type]);
  const sky=g.getImageData(0,0,c.width,rows);
  studioKey(sky.data,colour);
  g.putImageData(sky,0,0);
  return c;
}
// Take up the same length per revolution, starting at the first leaf.
function pencilFeed(p){return clamp((p-.012)/.74)}
function pencilEnd(feed){
  const length=364-258*feed;
  ctx.save();ctx.translate(1367,298);ctx.rotate(-.401);
  ctx.fillStyle='rgb('+sage+')';
  ctx.fillRect(length,-14,440,166);
  // The foreshortened hexagonal back is a cut through the lacquer.
  ctx.translate(length,65);
  const face=new Path2D();
  for(let i=0;i<6;i++){
    const a=feed*3.25*TAU+i*TAU/6;
    face.lineTo(16*Math.cos(a),59*Math.sin(a));
  }
  face.closePath();
  ctx.fillStyle=gradient(-12,-55,9,54,'#ff976c','#b72218','#661007','#380705');
  ctx.beginPath();ctx.ellipse(0,0,18,64,0,0,TAU);ctx.fill();
  ctx.fillStyle=gradient(0,-59,6,59,'#ffe7ae','#da995b','#9c4d21');ctx.fill(face);
  trace(face,2,'#8b210b');
  ctx.fillStyle='#361b15';ctx.beginPath();ctx.ellipse(0,0,4.9,19,0,0,TAU);ctx.fill();
  ctx.restore();
}
let carpet;
// Every flake is a maple leaf from the instant it clears the blade.
function autumn(p,still){
  const color=ease(.16,.96,p),turn=pencilFeed(p);
  // Cover fractional edge pixels at the foot of the plate on 4:3 screens.
  ctx.fillStyle='rgb('+sage.join(',')+')';ctx.fillRect(0,0,w,h);
  const follow=.49*ease(.97,.59,w/h)*ease(.32,.78,p);
  stage('brass',still?.47:.79-.45*ease(.015,.41,p)+.1*color+follow,still?1:1+.052*color);
  ctx.save();
  ctx.clip(new Path2D('M1357 311L1672 167V303L1398 425Q1355 395 1357 311'));
  ctx.translate(1367,298);ctx.rotate(-.401);
  for(let i=0;i<6;i++){
    const t=wrap(turn*3.25+i/6+.5)*TAU-Math.PI;
    const a=65+61*Math.sin(Math.max(-Math.PI/2,t-.524));
    const b=65+61*Math.sin(Math.min(Math.PI/2,t+.524));
    if(Math.abs(t)>2.094)continue;
    ctx.fillStyle=Math.sin(t)<-.3?'#fff4db55':'#49050744';
    ctx.fillRect(-40,a,440,b-a);
    ctx.fillStyle='#ffcf9582';ctx.fillRect(-40,a,440,2);
  }
  ctx.restore();
  pencilEnd(turn);
  if(p>.152){
    carpet??=arrivalPlate(art.carpet,(x,y,i)=>{
      const patches=.036*Math.sin(51*x+16*y)*Math.cos(42*y)+.08*(rand(i)-.5);
      return .259+Math.abs(x-.31)*.59+Math.abs(y-.794)*.42+patches+.217*ease(.71,.43,y);
    },.064);
    ctx.save();ctx.beginPath();ctx.rect(0,531,1672,410);ctx.clip();
    ctx.drawImage(carpet(p),0,0);ctx.restore();
  }
  const tint=[148-68*color,146-111*color,82-56*color];
  extendGround('#'+tint.map(n=>Math.round(n).toString(16).padStart(2,'0')).join(''));
  for(let i=0;i<163;i++){
    const [a,b,c,d]=dust[i],birth=.012+.74*(i/163+.005*a);
    const age=(p-birth)/(.185+.064*c);
    if(age<=0||age>1.34)continue;
    const t=Math.min(1,age),land=ease(1,1.34,age);
    const flutter=Math.sin(Math.PI*land);
    const X=857+223*c,Y=530-.234*(X-857);
    const air=Math.sin(Math.PI*t),open=ease(0,.077,t);
    const x=X+(115+1190*b-X)*(.46*t+.54*ease(0,1,t))
      -air*(207+142*c)+air*79*Math.sin(7*t+c*5)+land*(b-.5)*31;
    const y=Y+(729+208*d-Y)*(.26*t+.74*t*t)-(142+182*a)*air-flutter*(6+10*a);
    const size=(31+51*d)*open;
    ctx.save();
    ctx.globalAlpha=1-ease(.48,1,land);
    if(t<.13)shade(x+12,y+18,size*.73,size*.38,-.2,.46*(1-t/.13));
    if(t>.68)shade(x+(1-t)*size,729+208*d,size*(.82-.32*t),size*.128,0,.54*ease(.68,.98,t));
    prop('leaf',x,y,size,-.26+(b-.5)*7*t+.93*Math.sin(t*10+i)*air+flutter*.19,.52,.52,
      (.41+.59*Math.abs(Math.cos(8*t+b)))*(1-.71*ease(.821,1,t)+.11*flutter));
    ctx.restore();
  }
  ctx.restore();
  lens(.127);
}

// Orthographic miniature. Resolve the same 3-D wheelbase into the road,
// the roof, the visible side and the front at every steering angle.
function vanAxes(dx,dy){
  const heading=Math.atan2(Math.max(0,dy)*3.7,dx);
  const c=Math.cos(heading),s=Math.sin(heading);
  return {c,s,depth:.27};
}
function turnFrame(c,s){
  const f=Math.atan2(s,c)*80/Math.PI;
  const i=Math.min(79,Math.max(0,Math.floor(f)));
  return {i,mix:clamp(f-i)};
}
function projectVan(x,y,B,dx,dy,steer,phase){
  const {c,s,depth}=vanAxes(dx,dy),{i,mix}=turnFrame(c,s);
  const axles=[-.267,.252];
  shade(x+B*.134,y,B*(.68-.25*s),B*(.12+.12*s),depth*c*s,.44);
  shade(x,y-B*.015,B*(.53-.22*s),B*(.075+.07*s),depth*c*s,.8);
  ctx.save();ctx.translate(x,y);ctx.scale(B,B);
  for(const a of axles)for(const b of [-.18,.18]){
    shade(c*a-s*b,depth*(s*a+c*b),.121,.035,c*s*.28,.76+.19*Math.sign(b)*steer);
    shade(c*a-s*b,depth*(s*a+c*b),.067,.018,c*s*.28,.93);
  }
  const W=1.24,H=W*144/176;
  function yaw(row){
    const tile=n=>paintModel(art.turn,n%9*176,(row*9+Math.floor(n/9))*144,176,144,-W/2,-H*.707,W,H,.13*c);
    if(mix<1)tile(i);
    if(mix>0){ctx.save();ctx.globalAlpha*=mix;tile(i+1);ctx.restore()}
  }
  if(Math.abs(steer)<1)yaw(0);
  if(steer){
    ctx.save();ctx.globalAlpha*=Math.abs(steer);yaw(steer<0?1:2);ctx.restore();
  }
  if(Math.abs(c)>.23){
    ctx.globalAlpha*=ease(.23,.63,Math.abs(c));
    for(const a of axles){
      const b=Math.sign(c)*.223;
      ctx.save();ctx.translate(c*a-s*b,depth*(s*a+c*b)-.088);
      // Rotate in the wheel plane before projecting the sidewall into view.
      ctx.transform(c,depth*s,0,.963,0,0);ctx.rotate(phase);
      for(let j=0;j<9;j++){
        dot(.044,0,.0066,'#443529');
        ctx.rotate(TAU/9);ctx.fillStyle='#cbbea673';ctx.fillRect(.066,-.003,.014,.006);
      }
      dot(.024,0,.009,'#fff3cf');
      ctx.restore();
    }
  }
  ctx.restore();
}
