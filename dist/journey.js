// The first tread is underneath the curl until p=.155. Do not start a
// step until the paper can support it. The sound score uses this same gait.
function stairPosition(p,delay){
  return ease(.156+delay,.946+delay*.35,p)*(15-delay*14);
}
function stairs(p,still){
  const open=ease(0,.76,p);
  stage('carton',still?.5:.307+.223*ease(.19,.97,p),still?1:1+.045*p,ease(.15,.91,p));
  // A continuous kraft liner recedes up the true corrugated cross-section.
  const y=998-1021*open;
  const edge=Y=>Math.max(332,878-Y*.558);

  if(open<1){
    ctx.save();
    // Cover the full shadow of the flap until the tear reaches it.
    const peel=new Path2D();
    peel.moveTo(-10,-10);peel.lineTo(1680,-10);
    for(let i=165;i>=0;i--){
      peel.lineTo(i*10.2,y+rand(i)*13+6*Math.sin(i*.27));
    }
    peel.closePath();ctx.clip(peel);
    ctx.drawImage(art.plain,0,0,1672,941);

    ctx.restore();
    if(y>150){
      const a=edge(y),b=1008;
      ctx.save();ctx.globalAlpha=ease(150,235,y);
      const flap=curve(t=>[a+(b-a)*t,y+5+9*Math.sin(5*t)+6*rand(~~(90*t))]);
      flap.lineTo(b+3,y-28);flap.quadraticCurveTo((a+b)*.5,y-49,a+9,y-23);flap.closePath();
      ctx.shadowOffsetY=7;ctx.shadowBlur=11;ctx.shadowColor='#391606b0';
      ctx.fillStyle=gradient(0,y-38,0,y+11,'#b37b46','#f5d3a6','#dfb077','#986534');
      ctx.fill(flap);ctx.restore();
    }
  }
  const steps=[916,849,781,716,654,597,541,491,443,399,356,316,279,242,210,183];
  for(const [delay,side,scale] of [[0,.36,1],[.16,.69,.84],[.33,.44,.94]]){
    if(p<delay+.156)continue;
    const u=stairPosition(p,delay),i=Math.min(14,Math.floor(u));
    const f=u-i,lift=Math.sin(Math.PI*f);
    const Y=steps[i]+(steps[i+1]-steps[i])*ease(.05,.95,f);
    const x=edge(Y)+(1000-edge(Y))*side+lift*(i%2?3:-3);
    const B=(74-.039*(920-Y))*scale;
    ctx.save();ctx.globalAlpha=ease(delay+.156,delay+.204,p);
    ground(x,Y,B*(.58+.13*lift),-.17);
    if(side>.5)ctx.filter='hue-rotate(172deg) saturate(.65)';
    const stride=still?0:lift*(i%2?1:-1);
    // Rise over the lip, lean toward the supporting boot, settle on contact.
    ctx.translate(x,Y-lift*B*.089);
    ctx.rotate(stride*.045);
    // Support each boot independently below the hem. The hip stays joined
    // while the trailing knee bends to clear the next corrugation.
    const hip=-B*.79;
    ctx.save();ctx.beginPath();ctx.rect(-B,-3*B,2*B,3*B+hip+.6);ctx.clip();
    prop('hiker',0,0,B,0,.5,.958);ctx.restore();
    for(const side of [-1,1]){
      ctx.save();ctx.beginPath();ctx.rect(side<0?-B:0,hip,B,B*1.3);ctx.clip();
      ctx.translate(0,hip);
      ctx.scale(1,1-.205*Math.max(0,stride*side));
      prop('hiker',0,-hip,B,0,.5,.958);
      ctx.restore();
    }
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
  const steer=clamp((x-(a+c)/2)/11)-clamp(((a+c)/2-x)/11);
  return {x,y,u,drive,facing,steer,dx,dy};
}
function road(p,still){
  const laid=ease(0,.836,p);
  const {drive,u,x:carX,y:carY,facing,steer,dx,dy}=drivePose(p);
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
    const sign=dx<0?-1:1;
    const wide=B*(1-.39*facing),alpha=ctx.globalAlpha;
    const front=ease(.41,.91,facing);
    const roll=still?0:.045*steer+.009*Math.sin(49*u)*(1-front);
    const pitch=Math.atan2(dy,Math.abs(dx))*.32*(1-front);
    shade(x+.135*B,y+.01*B,wide*.77,B*(.112+.07*front),sign*pitch,.53);
    shade(x,y,wide*.51,.08*B,sign*pitch,.84);
    ctx.translate(x,y);ctx.rotate(roll);
    if(front<1){
      ctx.save();ctx.scale(sign,1);ctx.rotate(pitch);
      ctx.globalAlpha=alpha*(1-ease(.62,.91,facing));
      prop('van',0,0,wide,0,.5,.96,B/wide);
      const spin=payout(u).length/(58*.085);
      if(!still)for(const side of [-1,1]){
        const cx=wide*(side*.257-.008),cy=-.073*B;
        for(let i=0;i<3;i++){
          const angle=spin+i*TAU/3;
          dot(cx+wide*.03*Math.cos(angle),cy+B*.03*Math.sin(angle),B*.008,'#ffecc3bd');
        }
      }
      ctx.restore();
    }
    if(front>0){
      ctx.globalAlpha=alpha*front;
      prop('headon',0,0,B*.535,0,.5,.98,.92);
    }
    ctx.restore();
  }
  ctx.restore();
}

let carpet;
// Every flake is a maple leaf from the instant it clears the blade.
function autumn(p,still){
  const color=ease(.16,.96,p),turn=ease(0,.791,p);
  stage('brass',still?.47:.79-.45*ease(.015,.41,p)+.1*color,still?1:1+.052*color);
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
    const t=(p-birth)/(.185+.064*c);
    if(t<=0||t>1)continue;
    const X=857+223*c,Y=530-.234*(X-857);
    const air=Math.sin(Math.PI*t),open=ease(0,.077,t);
    const x=X+(115+1190*b-X)*(.46*t+.54*ease(0,1,t))
      -air*(207+142*c)+air*79*Math.sin(7*t+c*5);
    const y=Y+(729+208*d-Y)*(.26*t+.74*t*t)-(142+182*a)*air;
    const size=(31+51*d)*open;
    ctx.save();
    ctx.globalAlpha=1-ease(.945,1,t);
    if(t<.13)shade(x+12,y+18,size*.73,size*.38,-.2,.46*(1-t/.13));
    if(t>.68)shade(x+(1-t)*size,729+208*d,size*(.82-.32*t),size*.128,0,.54*ease(.68,.98,t));
    prop('leaf',x,y,size,-.26+(b-.5)*7*t+.93*Math.sin(t*10+i)*air,.52,.52,
      (.41+.59*Math.abs(Math.cos(8*t+b)))*(1-.71*ease(.821,1,t)));
    ctx.restore();
  }
  ctx.restore();
}
