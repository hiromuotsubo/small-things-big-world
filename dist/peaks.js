// A single shaft runs along X. All transverse offsets are projected from
// the same rotating section. The four tines go behind the coils edge-on.
function windFork(angle,length,sway,endX,tension){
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
  woundPasta(angle,length,sway,tension);
  ctx.restore();
}
// The upper arm rotates first. Pivot the forearm about the moving elbow
// rather than rotating the sleeve and glove together about the shoulder.
function sleeve(path,shoulder,elbow,upper,bend,artwork){
  const [x,y]=shoulder,[a,b]=elbow;
  ctx.save();
  ctx.translate(x,y);ctx.rotate(upper);ctx.translate(-x,-y);
  ctx.translate(a,b);ctx.rotate(bend);ctx.translate(-a,-b);
  ctx.clip(new Path2D(path));ctx.drawImage(artwork,0,0);ctx.restore();
}
function reachPose(p,still){
  const hold=ease(.199,.369,p)*(1-ease(.906,.987,p));
  const front=ease(.246,.389,p)*(1-ease(.89,.968,p));
  const lift=still?0:ease(.13,.28,p)*(1-ease(.7,.839,p));
  return {hold,front,look:lift,leg:ease(.29,.434,p)*(1-ease(.837,.976,p))};
}
function rescue(p,still){
  const U=unit(),drop=ease(.035,.394,p),pull=ease(.45,.83,p);
  ctx.fillStyle=gradient(0,0,0,h,'#8fb9bf','#bad0c8','#e4ccaa');
  ctx.fillRect(0,0,w,h);
  const ledge=w*.42,top=h*.515,base=h*.803,travel=ease(.582,.865,p);
  const footX=w*(.64-.306*travel),size=U*.167;
  const footY=base-(base-top)*pull-U*.063*Math.sin(Math.PI*ease(.45,.903,p));
  const gripX=footX+size*.17,gripY=footY-size*.94;
  ctx.save();
  const track=still?0:ease(.16,.478,p)*(1-ease(.627,.922,p));
  const focus=footX*.73+w*.135;
  ctx.translate(focus,h*.177);ctx.scale(1+.154*track,1+.154*track);ctx.translate(-focus,-h*.177);
  const scale=Math.min(U*.815,w*.79)/1254;
  const sway=U*(.044*Math.sin(p*10)*(1-ease(.19,.45,p))-.054*Math.sin(TAU*travel));
  const home=h*.337;
  const {length,offset}=winch(p,drop,pull,base,top,size,home,gripY);
  const wind=still?1:beat(2),tug=Math.sin(15*wind)*Math.exp(-4*wind)*(1-wind);
  const tension=ease(.37,.468,p)*(1-ease(.871,.943,p));
  // A short recoil takes up slack, with the grip remaining at the strand tip.
  const recoil=still?0:Math.sin(55*(p-.39))*Math.exp(-17*Math.max(0,p-.39))*tension;
  const ax=gripX+sway+U*(.045*tug+.018*recoil),ay=home+offset;
  if(p<.897)spot(2,ax,ay-167*scale,525*scale,342*scale);
  ctx.save();ctx.translate(ax,ay);ctx.scale(scale,scale);
  windFork(length/(154*scale),length/scale,(gripX-ax)/scale,(w-ax)/scale+570,tension);
  ctx.restore();
  const rockW=Math.max(w*.47,h*.71);
  prop('ledge',ledge,top,rockW,0,.978,.087);
  prop('ledge',w*.551,base,Math.max(w*.56,h*.44),0,.06,.128);
  // Use the same climber throughout. Reach up, load the rope, let the
  // boots trail behind, then put the weight back on the rear boot.
  const hang=ease(.45,.54,p)*(1-ease(.817,.9,p));
  const {hold,front,look,leg}=reachPose(p,still);
  // The load trails the fork during acceleration and swings past it on braking.
  const lag=travel-ease(.63,.913,p);
  const swing=still?0:hang*(.185*Math.sin(travel*TAU)-.56*lag-.09*tug+.1*recoil);
  const landing=still?0:ease(.856,.903,p)*(1-ease(.903,.98,p));
  const k=size/604;
  if(footX>w*.551||footX<ledge){
    ctx.save();ctx.globalAlpha=1-hang;
    const bank=footX>ledge?base:top;
    ground(gripX-164*k,bank,U*.042);
    shade(gripX-76*k,bank+2*k,112*k,14*k,-.035,.7*(1-leg));ctx.restore();
  }
  if(!still&&p>.899){
    ctx.save();
    for(let j=0;j<24;j++){
      const [a,b,c,d]=dust[320+j],f=(p-.899-.016*a)/(.045+.038*d);
      if(f<=0||f>=1)continue;
      ctx.globalAlpha=.73*(1-f);
      dot(gripX-164*k+(b-.5)*size*.7*f,top-size*.35*c*f*(1-f),
        size*(.004+.009*d),j%3?'#d5aa71':'#ffde94');
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(gripX,gripY);ctx.rotate(swing);
  // The sole at y=630 is stationary while the knees absorb the landing.
  const squash=.947-.036*landing-.026*(1-hold);
  ctx.scale(k,k);ctx.translate(-304,-630+.94*604);
  ctx.translate(0,630);ctx.scale(1,squash);ctx.translate(0,-630);
  const kick=hang*Math.sin(6.7*pull+.5);
  function part(path,x,y,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
    ctx.clip(new Path2D(path));ctx.drawImage(art.climber,0,0);ctx.restore();
  }
  const rest=1-leg;
  const backAngle=1.53*(1-hold),frontAngle=1.46*(1-front);
  const far=(path,bend)=>sleeve(path,[193,166],[261,129],backAngle,bend,art.climber);
  const near=(path,bend)=>sleeve(path,[169,196],[283,200],frontAngle,bend,art.climber);
  far('M191 149L224 137L264 105L288 128L251 170L193 167Z',0);
  far('M228 106L268 18L263 0H346V65L275 148L244 135Z',-.49*(1-hold));
  // Turn toward the landing before either hand lets go.
  part('M0 148L94 148L161 138L190 151L207 180L198 302L190 351L201 393L169 410H0Z',0,0,0);
  part('M69 63L183 42L232 105L198 138L167 159L99 162Z',151,145,.23*(1-look)-.041*hang);
  near('M136 179L202 158L284 175L305 202L273 235L136 240Z',0);
  near('M246 182L281 158L300 136L316 82L338 70H380V205L270 229L249 214Z',-.64*(1-front));
  // Compose the thigh and shin rotations so the knee stays connected.
  ctx.save();ctx.translate(161,387);ctx.rotate(.116*kick);ctx.translate(-161,-387);
  part('M98 385H202L237 474L167 490Z',0,0,0);
  part('M82 472L213 449L234 476L221 639H38Z',188,470,.33*kick+.105*tug*hang);
  ctx.restore();
  ctx.save();ctx.translate(166,370);ctx.rotate(1.21*rest-.088*kick);ctx.translate(-166,-370);
  part('M117 367L175 323L278 250H322L313 322L217 393L148 410Z',0,0,0);
  part('M245 286L287 251H355L394 480L242 477Z',298,303,-.973*rest-.285*hang+.119*kick);
  ctx.restore();ctx.restore();ctx.restore();
}

// Model space for the jar is 836 by 470.5. The neck, contents and lip
// travel together, but gravity and the snowbank stay in world space.
// A table of cumulative discharge. The same grains leave the neck,
// travel through the air, then land. Seeking never advances a clock.
const discharge=(()=>{
  const rate=[],sum=[0],N=1000;
  for(let i=0;i<=N;i++){
    const p=i/N;
    rate[i]=ease(.131,.30,p)*(1-ease(.514,.824,p))*
      (.91+.045*Math.sin(p*42)+.045*Math.sin(p*74)+.105*ease(.70,.755,p));
    if(i)sum[i]=sum[i-1]+(rate[i-1]+rate[i])*.5;
  }
  const sample=(arr,p)=>{
    const i=clamp(p)*N,j=Math.min(N-1,Math.floor(i));
    return arr[j]+(arr[j+1]-arr[j])*(i-j);
  };
  return {rate:p=>sample(rate,p),total:p=>sample(sum,p)/sum[N]};
})();
const flightTime=.092;
function pouring(p){
  const tip=ease(.015,.774,p);
  const tilt=.042-.498*tip+.036*ease(.85,1,p);
  const X=499+33*tip,Y=178-72*tip;
  const flow=discharge.rate(p),out=discharge.total(p);
  const settle=discharge.total(p-flightTime);
  const s=.87,dy=148-49*Math.sqrt(flow)+11*ease(.61,.765,p);
  const x=X+s*(-6*Math.cos(tilt)-dy*Math.sin(tilt));
  const y=Y+s*(-6*Math.sin(tilt)+dy*Math.cos(tilt));
  return {tip,tilt,X,Y,flow,out,settle,s,x,y};
}

// Profiles are in the original half-size jar coordinates. Solve for
// depth at fixed area so the uphill end retreats as the jar rotates.
function snowBed(p,tilt,out,flow){
  const travel=out*226+ease(.02,.22,p)*25;
  const slope=-.53+.39*ease(.02,.37,p)-.35*Math.tan(tilt)*ease(.26,.6,p);
  const lip=301-83*Math.sqrt(flow)-103*ease(.31,.693,p);
  const rows=[];
  for(let i=0;i<=256;i++){
    const x=332+i*2,u=x+travel;
    const bed=x<465?379-.0046*(420-x)**2:370-.213*Math.max(0,x-537);
    const ceiling=Math.max(12,103-(x-540)*.36,142-(x-475)*1.04);
    const rough=4.3*Math.sin(.065*u+Math.sin(u*.037))+
      2.15*Math.sin(.219*u)+1.24*Math.sin(.51*u)+0.59*Math.sin(1.167*u+Math.cos(.31*u));
    const neck=1-ease(421,616,x);
    const y=(x-566)*slope+neck*(lip-210+(.50-slope)*(421-x)*.32)
      +rough*(1-.86*ease(.91,1,out));
    rows.push({x,y,bed,ceiling});
  }
  let lo=-100,hi=540;
  for(let pass=0;pass<15;pass++){
    const middle=(lo+hi)/2;
    let area=0;
    for(const row of rows)area+=Math.max(0,row.bed-Math.max(row.ceiling,row.y+middle));
    if(area>50700*(1-out))lo=middle;else hi=middle;
  }
  for(const row of rows)row.y=Math.max(row.ceiling,row.y+hi);
  return rows;
}
let powderTile;
function powderTexture(){
  // A tile assembled from different areas of the original white powder.
  const c=document.createElement('canvas');c.width=640;c.height=600;
  const g=c.getContext('2d');
  g.drawImage(art.drift,680,570,230,210,0,0,640,600);
  for(let i=0;i<670;i++){
    const x=rand(i+24)*640,y=rand(i+731)*600,r=35+rand(i+6729)*51;
    for(const dx of [0,x>320?-640:640]){
      if(x+dx+r>0&&x+dx-r<640)g.drawImage(flecks,i%4*96,0,96,96,x+dx-r,y-r,r*2,r*2);
    }
  }
  return c;
}
function drawPowder(p,tilt,out,flow){
  if(out>=1)return;
  flecks??=snowClumps();powderTile??=powderTexture();
  const rows=snowBed(p,tilt,out,flow);
  const region=new Path2D();
  for(const r of rows)region.lineTo(r.x,r.y);
  for(let i=rows.length-1;i>=0;i--)region.lineTo(rows[i].x,Math.max(rows[i].y,rows[i].bed));
  region.closePath();
  ctx.save();ctx.clip(region);
  // Keep the glass threads in place when the powder behind them moves.
  ctx.clip(new Path2D('M343 197Q367 66 473 101L553 63L839 -10V333L538 383L487 357Q433 399 388 355Q351 333 343 197'));
  ctx.globalAlpha=1-.13*ease(.34,.56,p)-.87*ease(.55,.693,p);
  ctx.drawImage(art.drift,0,0,836,470.5);ctx.globalAlpha=1;
  const offset=226*out+25*ease(.02,.22,p);
  function conveyor(alpha,travel,drop){
    ctx.globalAlpha=alpha;
    for(let i=0;i<3;i++)ctx.drawImage(powderTile,320-travel+i*320,94+drop,320,300);
    ctx.globalAlpha=1;
  }
  ctx.save();
  ctx.clip(new Path2D('M341 277 Q351 134 442 104 C521 116 526 286 466 358 Q430 394 383 351Z'));
  conveyor(.86,offset,35*out);
  ctx.fillStyle=gradient(360,350,485,185,'#ffffff1a','#fcfaff00','#5a72934d','#22416580');
  ctx.fillRect(330,87,195,310);
  ctx.restore();
  // The uppermost grains run over the more compact, shaded core.
  ctx.save();
  ctx.clip(new Path2D('M572 0H841V326L558 390Q655 285 572 0'));
  const edge=new Path2D();
  for(const r of rows)edge.lineTo(r.x,r.y+9+2*Math.sin(r.x*.159));
  edge.lineTo(844,-80);edge.lineTo(332,-80);edge.closePath();
  ctx.clip(edge);
  ctx.globalAlpha=.22*(1-ease(.51,.63,p));
  for(let i=0;i<3;i++)ctx.drawImage(powderTile,318-offset+i*320,0,320,375);
  ctx.restore();
  ctx.restore();
  // Individual soft crumbs break up the skyline of the sliding bed.
  ctx.save();
  for(let i=0;i<225;i++){
    const [a,b,c,d]=dust[i+200],xx=344+wrap(a-offset/497)*497;
    if(xx<370||(xx>503&&xx<606))continue;
    const row=rows[Math.floor((xx-332)/2)],yy=row.y;
    const alpha=ease(0,24,row.bed-yy)*ease(0,26,yy-row.ceiling)*
      (xx<510?ease(370,399,xx)*(1-ease(475,503,xx)):.6*ease(606,628,xx));
    if(!alpha)continue;
    const r=1.3+4.2*b;
    ctx.globalAlpha=alpha*(.55+.4*c);
    ctx.drawImage(flecks,i%4*96,0,96,96,xx-r,yy-r+r*d*.6,2*r,2*r);
  }
  ctx.restore();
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
function ski(p,still,entry=1){
  const {tip,tilt,X,Y,flow,out,settle,s}=pouring(p);
  const run=ease(.294,.895,p),fall=ease(.56,.738,p);
  stage('slope',still?.32:.59-.456*run,still?1:1+.059*run);
  ctx.scale(2,2);
  ctx.save();ctx.beginPath();ctx.rect(0,0,836,470.5);ctx.clip();
  ctx.save();
  const approach=1-entry;
  ctx.translate(454*approach,-96*approach);
  shade(735,370,300,52,-.11,entry*(.36-.24*tip));
  ctx.save();ctx.translate(X,Y);ctx.rotate(tilt);ctx.scale(s,s);ctx.translate(-420,-222);
  ctx.clip(new Path2D('M320 213 C320 135 354 89 394 75 L426 58 Q450 46 482 56 Q500 25 549 16 L665 -2 L836 -2 L836 305 L610 368 Q568 379 545 370 C523 380 501 383 491 383 Q466 399 413 384 C366 365 322 289 322 213Z'));
  ctx.drawImage(art.empty,0,0,836,470.5);
  drawPowder(p,tilt,out,flow);
  ctx.restore();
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
  if(p>.131 && p<.824+flightTime){
    flecks??=snowClumps();
    // Sample the emitting mouth at the time each grain left it.
    const path=[];
    for(let i=0;i<=96;i++){
      const t=i/96,q=p-flightTime*t,j=pouring(q);
      const wide=Math.sqrt(j.flow);
      const bottom=399-41*discharge.total(q);
      const distance=j.x-(375+36*j.tip);
      path.push({x:j.x-distance*t-15*t*(1-t),
        y:j.y+(bottom-j.y)*(.29*t+.71*t*t),wide});
    }
    for(let i=0;i<1540;i++){
      const [a,b,c,d]=dust[i],t=wrap(a+p/flightTime),u=t*96,k=Math.floor(u);
      const j=path[k],next=path[k+1],f=u-k;
      const wide=j.wide+f*(next.wide-j.wide);
      if(wide<.012)continue;
      const x0=j.x+f*(next.x-j.x),y0=j.y+f*(next.y-j.y);
      const taper=(1-ease(.86,1,t))*ease(.035,.39,wide);
      const spread=(b-.5)*(.19+.81*wide);
      if(i<390){
        const inner=(1-ease(0,.36,t))*wide*d*(1-ease(.56,.715,p));
        const px=x0+38*inner+spread*(52+35*t);
        const py=y0-48*inner+(d-.5)*(12+13*t);
        const r=(10+22*c)*(.11+.89*wide);
        ctx.globalAlpha=taper*.86;
        ctx.drawImage(flecks,i%4*96,0,96,96,px-r,py-r,2*r,2*r);
      }else{
        const tx=x0+spread*(54+95*t)-25*c*Math.sin(Math.PI*t);
        const ty=y0-18*d*Math.sin(Math.PI*t)+22*(c-.5)-23*d*(1-t)*wide;
        ctx.globalAlpha=taper*wide*(.28+.66*c)*ease(0,.145,t);
        dot(tx,ty,.19+d**3*1.55,b>.28?'#fafdff':'#e3eeff');
      }
    }
    ctx.globalAlpha=1;
  }
  if(!still&&p>.131+flightTime&&p<.994){
    // Trace each rebound back to its own discharge time and pile height.
    for(let i=0;i<175;i++){
      const [a,b,c,d]=dust[i+870],life=.031+.04*d,age=wrap(a+p/life);
      const born=p-flightTime-life*age,j=pouring(born);
      if(j.flow<.015)continue;
      const drift=(b-.58)*(48+74*age)*Math.sqrt(j.flow);
      const y=399-41*discharge.total(born)+.0028*drift*drift-86*c*age*(1-age);
      ctx.globalAlpha=j.flow*(1-age)*.83;
      dot(375+36*j.tip+drift,y,.38+1.44*d*d,'#f8fdff');
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  const rx=358-218*run,ry=367+49*run-11*Math.sin(Math.PI*run);
  const edge=still?0:Math.sin(TAU*run)*Math.sin(Math.PI*run);
  const size=51+32*run+3*edge;
  const cut=still?0:ease(.317,.478,p)*(1-ease(.566,.67,p));
  if(cut>0){
    ctx.save();
    for(let i=0;i<92;i++){
      const [a,b,c,d]=dust[i],age=wrap(a+p*8);
      ctx.globalAlpha=cut*(1-age)*.85;
      dot(rx+size*(.19+age*(.38+c)),ry-size*(.04+age*(1-age)*b*1.17)+5*age,
        .39+1.35*d,'#f1f8ff');
    }
    ctx.restore();
  }
  const hop=still?0:Math.sin(Math.PI*ease(.665,.756,p))*size*.056;
  ground(rx,ry,size*(.56+.13*fall)-hop,-.18+.13*edge);
  ctx.save();
  const pitch=ease(.644,.676,p);
  if(pitch<1){
    ctx.globalAlpha=1-pitch;
    ctx.save();ctx.translate(rx,ry+4*fall);ctx.rotate(-.19+1.37*fall+.15*edge);
    ctx.scale(size/440,size/440);ctx.translate(-242,-365);
    // Separate edge, boots and jacket. Keep both bindings on the board.
    const lean=still?0:edge*.152+.15*fall,flex=still?0:cut*.109;
    ctx.save();ctx.clip(new Path2D('M0 319H440V393H0Z'));ctx.drawImage(art.rider,0,0);ctx.restore();
    ctx.save();ctx.translate(264,342);ctx.transform(1,0,-lean,1-flex,0,0);ctx.translate(-264,-342);
    ctx.clip(new Path2D('M128 182H291L413 343H201Z'));ctx.drawImage(art.rider,0,0);ctx.restore();
    ctx.translate(216+lean*142,200+flex*142);ctx.rotate(lean*.68);ctx.translate(-216,-200);
    const rider=art.rider,brace=still?0:ease(.545,.648,p);
    const arm=lean*1.42,reach=arm-.42*brace;
    sleeve('M221 44H330L315 151L225 115Z',[227,88],[305,105],arm,0,rider);
    sleeve('M301 67H425V184L294 121Z',[227,88],[305,105],arm,.42*brace-.54*lean,rider);
    sleeve('M53 146L116 85L169 138L99 196L68 203Z',[120,120],[78,171],-reach,0,rider);
    sleeve('M0 168L64 141L106 172L66 284H0Z',[120,120],[78,171],-reach,.94*lean+.19*brace,rider);
    sleeve('M113 101L203 61L242 85L271 196L165 205L135 232L119 179L146 157L99 108Z',
      [0,0],[0,0],0,0,rider);
    sleeve('M81 0H226L228 77L189 110L136 118L87 86Z',
      [161,98],[0,0],-.87*lean+.098*brace,0,rider);
    ctx.restore();
  }
  if(pitch>0){
    ctx.globalAlpha=pitch;
    prop('tumble',rx,ry+9*fall-hop,size*1.2,.79*(1-fall)-.084-hop*.012,.5,.91);
  }
  ctx.restore();
  if(!still&&pitch>0&&pitch<1){
    const veil=4*pitch*(1-pitch);
    for(let i=0;i<23;i++){
      const [a,b,c]=dust[i];
      ctx.globalAlpha=.63*veil;
      glow(rx+(a-.42)*size*.92,ry-(b*.37+.26*pitch)*size,
        size*(.13+.22*c),'#f2f9ff');
    }
    ctx.globalAlpha=1;
  }
  const crash=.84*ease(.602,.667,p)*(1-ease(.709,.905,p));
  for(let i=0;i<970&&crash;i++){
    const [a,b,c,d]=dust[i],f=clamp((p-.602-a*.084)/(.149+.089*b));if(f<=0||f>=1)continue;
    ctx.globalAlpha=crash*(1-f)*(.34+d*.64);
    dot(rx+161*(b-.4)*f,ry-214*c*f*(1-f)+6,.38+d*d*2.37,b>.23?'#ffffff':'#e3edff');
  }
  ctx.restore();
}
