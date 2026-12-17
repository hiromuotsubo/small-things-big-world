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


// Keep the rolled tip and the mint stripe intact. The flat-water plate and
// crest share their horizon, so no cut ever passes through the paste.
let crestPlate;
function makeCrest(){
  const layer=document.createElement('canvas');
  layer.width=1672;layer.height=941;
  const g=layer.getContext('2d');
  g.drawImage(art.paste,0,0,1672,941);
  g.globalCompositeOperation='destination-in';
  for(const args of [[1330,0,1640,0],[0,106,0,0],[0,716,0,860]]){
    const mask=g.createLinearGradient(...args);
    mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000');
    g.fillStyle=mask;g.fillRect(0,0,1672,941);
  }
  return layer;
}
// Sample the white and mint bands from the same crest. Feather the far
// end into the wave and seat the rounded near end inside the threaded lip.
let bead;
function makeBead(){
  const c=document.createElement('canvas');c.width=240;c.height=128;
  const g=c.getContext('2d');
  g.drawImage(art.paste,804,136,210,163,0,0,240,128);
  g.globalCompositeOperation='source-atop';
  const rim=g.createLinearGradient(0,0,0,128);
  ['#16413c66','#ffffffe0','#faffef00','#0528268a'].forEach((color,i)=>rim.addColorStop([0,.19,.49,1][i],color));
  g.fillStyle=rim;g.fillRect(0,0,240,128);
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(0,0,240,0);
  fade.addColorStop(0,'#0000');fade.addColorStop(.79,'black');fade.addColorStop(1,'black');
  g.fillStyle=fade;g.fillRect(0,0,240,128);
  return c;
}
function surf(p,still){
  const extrude=ease(.028,.47,p),rise=ease(.19,.59,p),ride=ease(.59,.99,p);
  const lift=ease(.405,.592,p),touch=ease(0,.061,p);
  const focus=still?.53:.05+.73*extrude-.48*rise+.55*ride;
  stage('paste',focus,still?1:1+.056*ride);
  const sx=.22+.78*extrude,sy=.087*touch+.246*extrude+.667*rise;
  if(rise<1){
    ctx.drawImage(art.paste,1370,0,300,748,0,0,1672,748);
    if(sy>0){
      crestPlate??=makeCrest();
      ctx.drawImage(crestPlate,0,694*(1-sy),1672*sx,941*sy);
    }
  }
  if(lift<1){
    const x=1223*sx+lift*842,y=694-363*sy-84+41*touch-523*lift;
    const angle=-.48+.265*extrude;
    prop('tube',x,y,985,angle,.036,.53,1-.16*extrude);
    const flow=ease(.02,.075,p)*(1-ease(.405,.451,p));
    if(flow>0){
      bead??=makeBead();
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flow,flow*(1-.19*extrude));
      ctx.clip(new Path2D('M0 -40C19 -34 22 35 0 42C-80 48 -136 77 -204 38Q-221 -21 -200 -64C-120 -50 -120 -44 0 -40Z'));
      ctx.drawImage(bead,-124,-67,148,142);ctx.restore();
    }
  }
  if(ride>0){
    const x=577+860*ride,y=436+284*ease(0,.74,ride)+9*Math.sin(ride*10);
    const tilt=.43-.54*ease(.23,.8,ride);
    ctx.save();ctx.globalAlpha=ease(0,.089,ride);
    ground(x,y,74,tilt);
    prop('surfer',x,y,138+29*ride,tilt,.54,.94);
    spray(x-56,y-52*tilt,836,p,1,ease(0,.2,ride));
    ctx.restore();
  }
  ctx.restore();
}
