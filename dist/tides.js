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


function surf(p,still){
  const extrude=ease(.018,.493,p),ride=ease(.55,.992,p),lift=ease(.475,.645,p);
  const focus=still?.61:.18+.68*extrude-.29*ease(.47,.6,p)+.36*ride;
  stage('paste',focus,still?1:1+.084*ride);
  // Follow the centre of the raised mint stripe, starting at the flat surface.
  const crest=t=>{
    const a=Math.min(1,t/.677),b=clamp((t-.677)/.323);
    return [884*a+363*Math.sin(1.74*b),645-422*ease(.04,.972,a)+287*(1-Math.cos(b*1.57))];
  };
  const [X,Y]=crest(extrude);
  if(extrude<1){
    ctx.save();
    ctx.drawImage(art.paste,1361,0,306,743,0,0,1672,743);
    if(extrude>0){
      const cut=new Path2D();
      // Taper towards the foot of the breaking wave, ending under the nozzle.
      const curl=ease(.54,.84,extrude);
      const wall=Math.min(940,X+22);
      cut.moveTo(-5,-10);cut.lineTo(wall,-10);cut.lineTo(wall,Y-49);
      cut.bezierCurveTo(wall+96,Y+55,wall-96,551,wall+324*curl,756);
      cut.lineTo(-5,756);cut.closePath();
      if(extrude>.59){
        for(let i=83;i<=140*extrude;i++){
          const t=i/140,[x,y]=crest(t);
          const r=116-35*ease(.8,1,t);
          cut.moveTo(x+r,y);cut.arc(x,y,r,0,0+TAU);
        }
      }
      ctx.clip(cut);ctx.drawImage(art.paste,0,0,1672,941);
    }
    ctx.restore();
  }
  if(lift<1){
    const x=X+39+lift*900,y=Y-37-lift*596;
    const neck=new Path2D();neck.moveTo(X,Y);neck.quadraticCurveTo(X+48,Y,x,y);
    if(lift<.093&&p>.01){
      const k=(1-lift/.093)*ease(.01,.091,p);
      trace(neck,91*k,'#def4e9');trace(neck,35*k,'#50cdbf');
    }
    prop('tube',x,y,904,-.46+.26*extrude,.035,.51,1-.18*extrude);
  }
  if(ride>0){
    const x=577+860*ride,y=436+290*ease(0,.74,ride)+11*Math.sin(ride*10);
    const tilt=.43-.54*ease(.23,.8,ride);
    ctx.save();ctx.globalAlpha=ease(0,.089,ride);
    ground(x,y,74,tilt);
    prop('surfer',x,y,138+29*ride,tilt,.54,.94);
    spray(x-56,y-52*tilt,836,p,1,ease(0,.2,ride));
    ctx.restore();
  }
  ctx.restore();
}
