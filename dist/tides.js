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
  photo('port',still?1:1+.15*p,.38+.35*p,.62);
  const bladeX=w*.407-U*.9*away,bladeY=h*.293-U*.51*away;
  const width=U*.68;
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
    const x=w*.407+origin+U*(b-.5)*.08+w*(.37+.61*c)*age**1.55;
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

function surf(p,still){
  const U=unit(),squeeze=ease(.035,.68,p),ride=ease(.22,1,p);
  const follow=ease(.59,.89,p);
  const focus=(.22+.719*squeeze)*(1-follow)+(.26+.55*ride)*follow;
  const {x,y,W,H}=photo('swell',still?1:1+.19*ride,focus,.46);
  const crest=t=>[x+W*(.142+.685*t),y+H*(.464-.134*Math.sin(Math.PI*t)+.015*Math.sin(t*12)+.028*t**5)];
  const front=.044+.949*squeeze;
  const [X,Y]=crest(front),lift=ease(.64,.87,p);
  const tubeWidth=U*.54;
  const nozzleX=X+.027*U+lift*w*.65,nozzleY=Y-.047*U-lift*h*.45;
  ctx.save();
  const ridge=curve(crest,Math.max(0,front-.27),front);
  const crumble=ease(.57,.82,p);
  ctx.globalAlpha=1-crumble;
  trace(ridge,U*.046,'#2c999993');trace(ridge,U*.039,'#f2fff9');
  trace(ridge,U*.014,'#9cddd5');
  ctx.translate(0,-.008*U);trace(ridge,U*.008,'#ffffffcc');ctx.restore();
  if(lift<.28){
    const tail=new Path2D();tail.moveTo(X,Y);
    tail.quadraticCurveTo(X+.026*U,Y,nozzleX,nozzleY);
    ctx.save();trace(tail,.041*U*(1-lift/.28),'#dcfffa');
    trace(tail,.012*U*(1-lift/.28),'#85dacf');ctx.restore();
    prop('tube',nozzleX,nozzleY,tubeWidth,-.4,.039,.527,1-.29*squeeze);
  }
  ctx.save();
  for(let i=0;i<950;i++){
    const [a,b,c,d]=dust[i],lag=front-a;
    if(lag<0)continue;
    const age=ease(0,.15,lag+lift*.7);
    const [px,py]=crest(a);
    ctx.globalAlpha=(.55+.44*b)*age;
    dot(px+U*.04*(c-.5),py+U*age*((d-.5)*.08+.06*Math.sin(a*41+p*10)*b),
      U*(.0012+.007*c*c),'#f4ffff');
  }
  ctx.restore();
  const sx=Math.max(w*.18,Math.min(w*.81,x+W*(.249+ride*.555))),sy=y+H*(.562-.082*Math.sin(ride*TAU)+.135*ride);
  const B=U*(.097+.102*ride);
  const tilt=.20-.29*Math.cos(ride*TAU);
  shade(sx,sy+U*.005,B*.6,B*.068,tilt,.58);
  spray(sx-.4*B,sy-.29*B*tilt,U,p,1,ease(.01,.18,ride));
  prop('surfer',sx,sy,B,tilt,.5,.94);
}
