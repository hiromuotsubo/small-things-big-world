// Measured upper edges of the exposed corrugations, in the 1672px plate.
const steps=[894,825,760,699,639,583,530,481,436,393,352,312,274,238,203,174];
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
function stairs(p,still){
  const open=ease(0,.76,p);
  stage('carton',still?.5:.307+.223*ease(.19,.97,p),still?1:1+.045*p,ease(.15,.91,p));
  // A continuous kraft liner recedes up the true corrugated cross-section.
  const y=paperY(p);
  const phase=still?1:beat(3),bendTab=Math.sin(phase*Math.PI);
  if(y>145)spot(3,(Math.max(332,878-y*.558)+1008)/2,y-22,Math.min(350,1040-Math.max(332,878-y*.558)),92);
  const edge=Y=>Math.max(332,878-Y*.558);

  if(open<1){
    ctx.save();
    // Leave the fixed liner alone beyond the right seam. Its shadow
    // belongs to the original flap and fades in only as that flap rises.
    const cover=ease(147,221,y);
    ctx.globalAlpha=cover;
    const peel=new Path2D();
    peel.moveTo(-10,-10);peel.lineTo(1680,-10);
    peel.lineTo(1680,951);peel.lineTo(1030,951);peel.lineTo(1030,y);
    for(let i=101;i>=0;i--){
      peel.lineTo(i*10.2,y+rand(i)*13+6*Math.sin(i*.27));
    }
    peel.closePath();
    ctx.clip(peel);
    ctx.drawImage(art.plain,0,0,1672,941);

    ctx.restore();
    if(y>150){
      const a=edge(y),b=1008;
      ctx.save();ctx.globalAlpha=ease(150,235,y);
      const curl=38+27*Math.sin(Math.PI*open)+25*bendTab;
      // Show the spiral at the free end and a contact shadow under the roll.
      shade((a+b)/2,y+11,(b-a)*.58,curl*.39,-.01,.58);
      const flap=curve(t=>[a+(b-a)*t,y+5+9*Math.sin(5*t)+5*rand(~~(90*t))]);
      flap.lineTo(b+4,y-curl*.63);
      flap.quadraticCurveTo((a+b)*.5,y-curl*1.25,a+9,y-curl*.58);flap.closePath();
      ctx.shadowOffsetY=7;ctx.shadowBlur=11;ctx.shadowColor='#391606b0';
      ctx.fillStyle=gradient(0,y-curl,0,y+11,'#915126','#e5b47d','#ffdcad','#dbab75','#b77c41','#91512c');
      ctx.fill(flap);ctx.shadowColor='transparent';
      ctx.save();ctx.clip(flap);
      for(let i=0;i<295;i++){
        const [m,n,r]=dust[i],v=wrap(n+open*5);
        ctx.fillStyle=i%3?'#49301242':'#ffefc992';
        ctx.fillRect(a+(b-a)*m,y-curl*v,1+r*6,.6+1.2*r);
      }
      ctx.restore();
      ctx.save();ctx.translate(b,y-.235*curl);ctx.rotate(.13);
      ctx.scale(.32,1);ctx.fillStyle='#8e552c';
      ctx.beginPath();ctx.ellipse(0,0,curl*.36,curl*.36,0,0,TAU);ctx.fill();
      trace(curve(t=>[Math.cos(t*12)*curl*t*.33,Math.sin(t*12)*curl*t*.33]),3,'#edc58d');
      ctx.restore();
      if(phase<1)for(let i=0;i<46;i++){
        const [m,n,r,k]=dust[i],v=(phase-.31*k)/.69;
        if(v<=0||v>=1)continue;
        ctx.save();ctx.globalAlpha=Math.sin(v*Math.PI);
        ctx.translate(a+(b-a)*m+70*(r-.5)*v,y+v*(70+180*n)-141*v*(1-v));
        ctx.rotate(i+9*v);ctx.fillStyle=i%2?'#fcd9a1':'#b97943';
        ctx.fillRect(-4,-2,2+10*n,1+3*k);ctx.restore();
      }
      ctx.restore();
    }
  }
  for(const [delay,side,scale] of [[0,.36,1],[.16,.69,.84],[.33,.44,.94]]){
    if(p<delay+.156)continue;
    const u=stairPosition(p,delay),i=Math.min(Math.round(15-delay*14)-1,Math.floor(u));
    const f=u-i,lift=Math.sin(Math.PI*f);
    const stepX=Y=>edge(Y)+(1000-edge(Y))*side;
    // A boot remains on the same tread through the entire opposite stride.
    const lead=i%2?1:-1,load=ease(.06,.98,f);
    const Y=steps[i]+(steps[i+1]-steps[i])*load;
    const B=(78-.042*(894-Y))*scale;
    const stride=still?0:lift*lead;
    const x=stepX(Y)-stride*B*.051;
    ctx.save();
    // Enter over the lower edge, already carrying weight on the first step.
    const enter=ease(delay+.156,delay+.203,p);
    if(!still)ctx.translate(-11*(1-enter),86*(1-enter));
    ctx.globalAlpha=ease(0,.27,enter);
    const feet=[-lead,lead].map(sign=>{
      const {level,rise}=footfall(i,f,sign);
      const breadth=(78-.042*(894-level))*scale;
      const fx=stepX(level)+sign*.135*breadth;
      const knee=still?0:rise;
      shade(fx+breadth*.05,level,breadth*.225,breadth*.058,0,.71*(1-knee));
      return {fx,fy:level-knee*B*.085,sign,knee};
    });
    const hip=(feet[0].fy+feet[1].fy)*.5-B*(.875+.028*lift),k=B/290;
    if(side>.5)ctx.filter='hue-rotate(172deg) saturate(.65)';
    for(const {fx,fy,sign,knee} of feet){
      // Pivot the two leg segments separately, ending exactly at the sole.
      const left=sign<0,src=left?52:143,sw=left?94:91,sole=left?592:573;
      const hx=x+sign*.126*B,kneeX=(hx+fx)*.5+sign*B*(.04*lift+.107*knee);
      const kneeY=(hip+fy)*.5-.068*B*knee;
      function limb(x0,y0,x1,y1,row,last){
        ctx.save();ctx.translate(x0,y0);
        ctx.transform(k,0,(x1-x0)/(last-row),(y1-y0)/(last-row),0,0);
        ctx.drawImage(art.hiker,src,row,sw,last-row+8,-sw/2,0,sw,last-row+8);ctx.restore();
      }
      limb(hx,hip,kneeX,kneeY,316,426);
      // Keep the boot rigid while the knee flexes over the next tread.
      const boot=left?494:501,length=(sole-boot)*k;
      const ankle=fx-sign*knee*B*.037;
      limb(kneeX,kneeY,ankle,fy-length,426,boot);
      ctx.save();ctx.translate(ankle,fy-length);
      ctx.rotate(-sign*knee*.22);ctx.scale(k,k);
      ctx.drawImage(art.hiker,src,boot,sw,sole-boot+7,-sw/2,0,sw,sole-boot+7);
      ctx.restore();
    }
    ctx.translate(x,hip+15*k);ctx.rotate(stride*.073);
    ctx.scale(k,k);ctx.translate(-145,-334);
    const arm=(left,angle)=>{
      ctx.save();const pivot=left?70:220;
      ctx.translate(pivot,172);ctx.rotate(angle);ctx.translate(-pivot,-172);
      ctx.clip(new Path2D(left?'M0 112H86L56 250L61 332H0Z':'M205 117H290V328H222L225 237Z'));
      ctx.drawImage(art.hiker,0,0);ctx.restore();
    };
    arm(true,-.22*stride+.06*lift);arm(false,-.22*stride-.06*lift);
    ctx.clip(new Path2D('M47 0H238V180L222 234L226 336L58 343L62 250L45 198Z'));
    ctx.drawImage(art.hiker,0,0);ctx.restore();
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
  // Signed change of direction in ground space. Use the wheelbase, not
  // screen X acceleration, to bank away from the inside of each corner.
  const turn=Math.atan2(3.7*((x-a)*(d-y)-(y-b)*(c-x)),
    (x-a)*(c-x)+3.7**2*(y-b)*(d-y));
  const steer=Math.tanh(1.7*turn);
  return {x,y,u,drive,facing,steer,dx,dy};
}
function road(p,still){
  const laid=ease(0,.836,p);
  const {drive,u,x:carX,y:carY,steer,dx,dy}=drivePose(p);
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
    projectVan(x,y,B,dx,dy,still?0:steer,payout(u).length);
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

// Orthographic miniature. Resolve the same 3-D wheelbase into the road,
// the roof, the visible side and the front at every steering angle.
function vanAxes(dx,dy){
  const heading=Math.atan2(Math.max(0,dy)*3.7,dx);
  const c=Math.cos(heading),s=Math.sin(heading);
  return {c,s,depth:.27};
}
function projectVan(x,y,B,dx,dy,steer,travel){
  const {c,s,depth}=vanAxes(dx,dy);
  const half=.487,across=.218,tall=.504;
  const foot=depth*(Math.abs(c)*across+s*half);
  const pitch=-s*steer*.102;
  shade(x+B*.134,y,B*(.68-.25*s),B*(.12+.12*s),depth*c*s,.44);
  shade(x,y-B*.015,B*(.53-.22*s),B*(.075+.07*s),depth*c*s,.8);
  ctx.save();ctx.translate(x,y);ctx.scale(B,B);
  const point=(a,b,z)=>[c*a-s*b+pitch*z,depth*(s*a+c*b)-z-foot*.46];
  const side=c>=0?1:-1;
  for(const a of [-.267,.255])for(const b of [-.18,.18]){
    const [X,Y]=point(a,b,0);
    shade(X,Y+.006,.137,.035,c*s*.28,.82);
    ctx.fillStyle='#291f18';
    ctx.beginPath();ctx.ellipse(X,Y-.051,.045+.046*Math.abs(c),.052,0,0,TAU);ctx.fill();
  }
  // Rounded corners join the photographic planes with a painted shell.
  const corners=[[-.432,-.182],[.418,-.182],[.418,.182],[-.432,.182]];
  const roof=corners.map(([u,v])=>point(u,v,tall-.026));
  for(const [i,j] of [[1,2],side===1?[2,3]:[0,1]]){
    const shell=new Path2D();
    for(const [index,z] of [[i,.097],[j,.097],[j,tall-.072],[j,tall-.018],[i,tall-.018],[i,tall-.072]]){
      const [u,v]=corners[index];shell.lineTo(...point(u*(z>.45?1:1.07),v*(z>.45?1:1.15),z));
    }
    shell.closePath();
    ctx.fillStyle=gradient(0,-tall-foot*.46,0,-.06-foot*.46,'#e5cca6','#c1a283','#b18f6f','#951e16','#ae2116','#70180d');ctx.fill(shell);
  }
  const top=new Path2D();for(const a of roof)top.lineTo(...a);top.closePath();
  ctx.fillStyle=gradient(0,-tall-.18,0,-tall+.06,'#faebcc','#ead8b8','#b49976');ctx.fill(top);
  trace(top,.012,'#b5956e');
  // Use the curved enamel and skylight from the roof photograph.
  ctx.save();ctx.clip(top);
  ctx.transform(c,depth*s,-s,depth*c,...point(0,0,tall-.026));
  ctx.drawImage(art.headon,106,35,225,136,-.434,-.184,.858,.368);
  ctx.fillStyle=gradient(-.4,-.15,.44,.15,'#552d1019','#fff3ca16','#fff8e599');
  ctx.fillRect(-.44,-.2,.88,.4);ctx.restore();
  // Both wheels rotate about axles on the visible side plane.
  if(Math.abs(c)>.001){
    ctx.save();
    ctx.transform(c,depth*s,-pitch,1,...point(0,side*across,0));
    ctx.drawImage(art.van,0,26,627,330,-.509,-tall-.013,1.018,.537);
    const shift=.29*Math.sin(Math.atan2(s,c)*3);
    const glint=gradient(shift-.18,-.45,shift+.18,-.32,'#0000','#fffee54d','#0000');
    ctx.fillStyle=glint;ctx.fillRect(-.376,-.433,.72,.089);
    for(const center of [-.27,.249]){
      ctx.save();ctx.translate(center,-.086);ctx.rotate(travel/5.2);
      for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);dot(.032,0,.007,'#f9ddad')}
      ctx.restore();
    }
    ctx.restore();
  }
  if(s>.001){
    ctx.save();
    ctx.transform(s,-depth*c,-pitch,1,...point(half-.034,0,0));
    // The bumper is ahead of the front axle. Tyres are on the axle.
    ctx.drawImage(art.headon,25,170,390,352,-.233,-tall+.012,.466,.425);
    ctx.fillStyle=gradient(-.23,0,.23,0,'#30110636','#ffffff05','#170b0438');
    ctx.fillRect(-.19,-.24,.38,.14);
    ctx.fillStyle=gradient(-.18,0,.18,0,'#0001','#ffeccc29','#0002');
    ctx.fillRect(-.172,-.346,.344,.119);
    ctx.restore();
  }
  ctx.restore();
}
