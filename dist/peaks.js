// The neck is the local origin. A gravity-aligned fill lies behind the glass.
function sandBottle(x,y,L,tilt,drain){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(L,L);
  prop('bottle',0,0,1,0,.968,.5);
  ctx.save();
  ctx.beginPath();ctx.roundRect(-.9,-.153,.726,.31,.039);
  ctx.rect(-.206,-.084,.191,.17);ctx.clip();
  ctx.fillStyle=gradient(0,-.16,0,.16,'#c1c4c5','#e0e5e5','#c7ced1','#85887e');
  ctx.fillRect(-1,-.2,1,.4);
  ctx.drawImage(art.bottle,38,22,413,78,-.91,-.158,.75,.32);
  ctx.save();ctx.rotate(-tilt);
  const level=-.018-.48*Math.sin(tilt)+.244*drain;
  // Fine grains settle on a nearly level surface before the next pour.
  ctx.translate(0,level);ctx.rotate(.12*Math.sin(tilt));
  ctx.fillStyle=gradient(0,0,0,.32,'#fff8da','#e9d3ae','#d0ba99','#baa887');
  ctx.fillRect(-1.2,0,1.6,1.3);
  ctx.globalAlpha=.62;ctx.globalCompositeOperation='multiply';
  ctx.drawImage(art.bottle,64,136,362,58,-1,0,1.32,.5);
  ctx.restore();
  ctx.globalAlpha=.19;prop("bottle",0,0,1,0,.968,.5);ctx.globalAlpha=1;
  ctx.fillStyle=gradient(0,-.156,0,.16,'#65554450','#ffffff70','#ffffff08','#fff1df0c','#53473442');
  ctx.fillRect(-1,-.16,1,.32);ctx.restore();ctx.restore();
}
function ski(p,still){
  const U=unit(),run=ease(.24,1,p);
  photo('slope',still?1:1+.15*run,.4+.3*run);
  const tilt=-.09+.60*ease(0,.29,p)-.67*ease(.63,.88,p);
  const x=w*.39-w*.67*ease(.74,1,p),y=h*.31+U*.07*Math.sin(tilt);
  const L=Math.min(w*.449,U*.51);
  const route=t=>[w*(.39+.53*t-.057*Math.sin(8*t)),h*(.473+.31*t+.043*Math.sin(8*t))];
  const formed=ease(.16,.92,p);
  ctx.save();
  if(formed>0){
    const path=curve(route,0,formed);
    trace(path,.045*U,'#91785622');trace(path,.04*U,'#fff7df79');
    trace(path,.025*U,'#fffdfa9c');
  }
  if(run>0){
    for(const offset of [-1,1]){
      trace(curve(t=>{const [a,b]=route(t);return [a,b+offset*.005*U]},0,run),.0028*U,'#5d688b80');
    }
  }
  const flow=ease(.075,.21,p)*(1-ease(.605,.74,p));
  for(const [a,b,c,d] of dust){
    const f=(a+p*6)%1;
    const height=h*.473-y;
    ctx.globalAlpha=flow*(.48+.51*b);
    dot(x+U*(.069*f+(c-.5)*(.039+.046*f)-.04*f*f),y+height*f*f+L*.036*(b-.5),
      U*(.00074+d*.00195),b>.4?'#fffaf0':'#e1c79e');
  }
  ctx.restore();
  shade(w*.4,h*.476,L*.18,L*.029,0,flow*.35);
  sandBottle(x,y,L,tilt,ease(.12,.77,p));
  const [sx,sy]=route(run),direction=1;
  const B=U*(.075+.137*run);
  shade(sx+B*.16,sy+B*.019,.71*B,.091*B,.065,.44);
  spray(sx,sy,U,p,direction,ease(.03,.21,run));
  ctx.save();ctx.translate(sx,sy);
  ctx.scale(direction,1);prop('skier',0,0,B,.146+.23*Math.cos(8*run),.51,.96);
  ctx.restore();
}

function rescue(p,still){
  const U=unit(),drop=ease(.04,.41,p),pull=ease(.45,.93,p),land=ease(.88,.96,p);
  photo('canyon',still?1:1+.1*pull,.28);
  const ledge=w*.42,top=h*.44,base=h*.803;
  const footX=w*(.64-.295*ease(.49,.95,p));
  const size=U*.167;
  const footY=base-(base-top)*pull-U*.085*Math.sin(Math.PI*pull);
  const gripX=footX+size*.17,gripY=footY-size*.94;
  const ax=gripX+U*.035*Math.sin(p*9)*(1-land),ay=h*.183-h*.5*ease(.91,1,p);
  const D=Math.min(U*.62,w*.52);
  const endY=ay+(gripY-ay)*(.13+.87*drop)*(1-ease(.91,1,p));
  const endX=gripX+U*.058*Math.sin(13*p)*(1-drop);
  const slack=1-ease(.36,.48,p);
  // Extruded pasta strand, curved while unweighted and taut under the climber.
  ctx.save();
  const line=curve(t=>[ax+(endX-ax)*t+U*.041*Math.sin(t*7)*Math.sin(Math.PI*t)*slack,
    ay+(endY-ay)*t]);
  trace(line,U*.018,'#984507');trace(line,U*.015,'#fabc3f');
  ctx.translate(-.003*U,0);trace(line,U*.005,'#fff39b');ctx.restore();
  const angle=-.032+.075*Math.sin(p*11);
  ctx.save();ctx.translate(ax,ay);ctx.rotate(angle);
  const H=D*art.fork.height/art.fork.width;
  const extra=Math.max(0,w-ax-D*.62);
  ctx.drawImage(art.fork,556,0,18,art.fork.height,D*.68,-H*.52,extra+D*.1,H);
  prop('fork',0,0,D,0,.28,.52,1-.115*Math.sin(drop*Math.PI));
  ctx.restore();
  const rockW=Math.max(w*.47,h*.71);
  prop('ledge',ledge,top,rockW,0,.978,.087);
  prop('ledge',w*.551,base,Math.max(w*.56,h*.44),0,.06,.128);
  shade(footX,footY,U*.068,U*.017,0,.68*(1-Math.sin(Math.PI*pull)));
  ctx.save();ctx.globalAlpha=1-land;
  prop('climber',gripX,gripY,size*.615,.082*Math.sin(p*18)*pull,.755,.055);
  ctx.globalAlpha=land;prop('hiker',footX,footY,size*.473,0,.5,.99);ctx.restore();
}
