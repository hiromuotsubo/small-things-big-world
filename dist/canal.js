// A single cast tooth, viewed from above. The neck nests between opposite heads.
function zipperTooth(){
  const tile=document.createElement('canvas');
  tile.width=112;tile.height=62;
  const g=tile.getContext('2d');
  const metal=g.createLinearGradient(0,6,2,55);
  ['#fff0b8','#e1ac50','#aa6d2b','#784415','#432918'].forEach((c,i)=>metal.addColorStop(i/4,c));
  g.beginPath();g.moveTo(87,8);g.lineTo(49,8);g.lineTo(38,17);g.lineTo(30,17);
  g.arc(20,27,14,-.78, .78,true);g.lineTo(38,37);g.lineTo(49,46);g.lineTo(87,46);
  g.quadraticCurveTo(98,26,87,8);g.closePath();
  g.shadowColor='#100c08';g.shadowOffsetY=6;g.shadowBlur=5;
  g.fillStyle=metal;g.fill();g.shadowColor='transparent';
  g.lineWidth=2;g.strokeStyle='#583817';g.stroke();
  const gleam=g.createLinearGradient(10,0,86,0);
  ['#fdcf76','#704315','#f6bf64','#714827','#efc275'].forEach((c,i)=>gleam.addColorStop(i/4,c));
  g.strokeStyle=gleam;g.lineWidth=5;
  g.beginPath();g.moveTo(15,19);g.lineTo(39,21);g.lineTo(51,13);g.lineTo(85,13);g.stroke();
  g.fillStyle='#4a251479';g.fillRect(76,14,4,28);
  return tile;
}
let tooth;
function zipperHalf(span,r,sign){
  tooth??=zipperTooth();
  ctx.save();ctx.scale(sign,1);
  const seam=new Path2D();
  for(let y=-r*2;y<h+r*2;y+=2)seam.lineTo(span(y)+r*.92,y);
  function line(width,color){
    ctx.lineWidth=r*width;ctx.strokeStyle=color;ctx.stroke(seam);
  }
  ctx.shadowColor='#1c110dd9';ctx.shadowBlur=r*.46*dpr;ctx.shadowOffsetY=r*.18*dpr;
  line(1.68,'#291c14');ctx.shadowColor='transparent';
  line(1.53,'#826948');line(1.43,'#513c2c');
  ctx.setLineDash([.045*r,.092*r]);line(1.39,'#b79a7255');
  ctx.setLineDash([.19*r,.13*r]);line(.051,'#f5dba9');
  ctx.setLineDash([]);
  // Use arc length for tooth spacing so the chain stays dense around the bend.
  const pitch=r*.57;
  let distance=sign>0?pitch/2:0;
  for(let y=h+2*r;y>-r*2;y--){
    const slope=(span(y-1)-span(y+1))*.5;
    distance+=Math.hypot(1,slope);
    if(distance<pitch)continue;
    distance-=pitch;
    const v=y+distance/Math.hypot(1,slope);
    ctx.save();ctx.translate(span(v),v);ctx.rotate(Math.atan(slope));
    ctx.drawImage(tooth,-.153*r,-.26*r,1.08*r,.598*r);
    ctx.restore();
  }
  ctx.restore();
}
let fabric;
function wovenTape(){
  const tile=document.createElement('canvas');
  tile.width=tile.height=96;
  const g=tile.getContext('2d');
  g.fillStyle='#153436';g.fillRect(0,0,96,96);
  for(let x=0;x<96;x+=3){
    for(let y=0;y<96;y+=3){
      const light=((x+y)%12)<6;
      g.fillStyle=light?'#8da99b':'#52665b';
      g.globalAlpha=.19+.3*rand(x*96+y);
      g.fillRect(x,y,light?2:3,light?3:2);
    }
  }
  const pattern=ctx.createPattern(tile,'repeat');
  pattern.setTransform(new DOMMatrix().scale(.62));
  return pattern;
}

// Fish stay below the surface glints. The bow divides the school, then
// the two groups converge behind the boat. Coordinates are in the canal.
function fishPose(p,j,gap,height,r){
  const [a,b,c]=dust[71+j],boat=boatPose(p,gap,height,false);
  const y=height*(.566+.236*a-.93*ease(.34,1,p));
  const approach=ease(6*r,1.7*r,Math.abs(y-boat.y));
  const side=j%2?1:-1;
  const lane=side*(.11+.23*b+.052*Math.sin(24*p+c*9));
  const x=lane*gap+approach*(boat.x*.83+side*gap*.27);
  return {x,y,L:r*(.84+.48*c),a,b};
}
function shoal(p,gap,r,span){
  if(p<=.29)return;
  for(let j=0;j<8;j++){
    const {x,y,L,a,b}=fishPose(p,j,gap,h,r);
    const clear=span(y+.63*L)-Math.abs(x);
    if(clear<=.6*L||y<-L)continue;
    const prev=fishPose(p-.004,j,gap,h,r);
    const flick=.23*Math.sin(72*p+a*6);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(x-prev.x,Math.max(.3,prev.y-y)));
    ctx.scale(L,L);ctx.globalAlpha=.87*ease(.6*L,1.17*L,clear)*ease(.29,.53,p);
    shade(.105,.17,.23,.62,0,.5);
    ctx.fillStyle='#d6ffefaa';
    ctx.beginPath();ctx.moveTo(0,.14);ctx.lineTo(flick-.13,.58);
    ctx.lineTo(flick,.49);ctx.lineTo(flick+.13,.55);ctx.fill();
    ctx.fillStyle=gradient(-.16,0,.16,0,'#19605f',b>.58?'#ffb848':'#b1f6ed','#f3ffe6','#257577');
    ctx.beginPath();ctx.moveTo(0,-.51);
    ctx.bezierCurveTo(-.19,-.43,-.17,-.19,flick*.48,.41);
    ctx.bezierCurveTo(.18,-.12,.2,-.43,0,-.51);ctx.fill();
    dot(-.072,-.37,.026,'#114948');dot(.072,-.37,.026,'#114948');
    ctx.restore();
  }
}

// Split the original brass plate at the hinge. The bridge occludes the
// moving shoulders. Mask the reflected strip to keep the eye transparent.
let brassPlate;
function pullSurface(){
  if(brassPlate)return brassPlate;
  const c=document.createElement('canvas');c.width=420;c.height=450;
  brassPlate=c.getContext('2d');
  return brassPlate;
}
function pullPose(p,pulse,still){
  const travel=Math.sin(Math.PI*ease(0,.73,p));
  const kick=Math.sin(pulse*16)*Math.exp(-4*pulse)*(1-pulse);
  const swing=still?0:.064*Math.sin(17*p)*travel+.39*kick;
  const lift=still?0:travel*(.31+.12*Math.sin(12*p))+.68*Math.sin(Math.PI*pulse)*(1-pulse);
  return {swing,lift,depth:Math.cos(lift)};
}
function brassPull(r,p,pulse,still){
  const g=pullSurface(),{swing,lift,depth}=pullPose(p,pulse,still);
  g.clearRect(0,0,420,450);
  g.save();g.clip(new Path2D('M151 0H269V102L325 412L271 450H146L94 412L151 102Z M179 0V108H241V0Z'),'evenodd');
  g.drawImage(art.slider,0,-180);
  g.globalCompositeOperation='source-atop';
  const pos=58+328*ease(.018,.719,p)+79*Math.sin(7*lift);
  const spec=g.createLinearGradient(0,pos-88,31,pos+76);
  ['#f0780000','#ffba4618','#fff2b2ad','#ffce5235','#ffaf2000'].forEach((c,i)=>spec.addColorStop(i/4,c));
  g.fillStyle=spec;g.fillRect(0,0,420,450);g.restore();
  ctx.save();ctx.translate(0,-1.44*r);
  ctx.scale(5.48*r/420,5.48*r/420);
  ctx.drawImage(art.slider,0,0,420,186,-210,0,420,186);
  ctx.save();ctx.clip(new Path2D('M-130 182H-58V282H-130Z M58 182H130V282H58Z M-33 182H33V290H-33Z'));
  ctx.drawImage(art.slider,-210,0);ctx.restore();
  ctx.translate(0,242);ctx.rotate(swing);ctx.scale(1,depth);
  ctx.shadowColor='#241103bc';ctx.shadowOffsetY=(.23+lift)*r*dpr;ctx.shadowOffsetX=(.11+.41*lift)*r*dpr;
  ctx.shadowBlur=r*(.23+.42*lift)*dpr;
  ctx.drawImage(g.canvas,-210,-62+19*lift);
  ctx.shadowColor='transparent';
  ctx.drawImage(g.canvas,-210,-62);ctx.restore();
}
function canal(p,still){
  const photo=art.canal;
  // Keep houses at the same scale throughout. Extra bleed lets each bank slide.
  const W=Math.max(w/.77,h*1672/941),H=W*941/1672,Y=(h-H)/2;
  const gap=Math.min(W*.113,w*.233),middle=w/2;
  const r=Math.min(w,h)*.032;
  const pulse=beat(7);
  const base=zipPose(p,w,h);
  // The first few teeth have little water behind them. Open enough tape
  // for the leap even at the very beginning, then spring back to the seam.
  const distance=Math.max(0,Math.min(h-.79*r-base,Math.max(7*r,.18*h,.69*h-base)));
  const reach=.57+.26*strength(7);
  const hold=ease(0,.093,pulse)*(1-ease(.77,1,pulse));
  const open=releasePull(7)*(1-hold)+reach*hold;
  const end=base+distance*open;
  const bank=gap*(.22+.78*Math.max(ease(.01,.72,p),.75*open));
  const span=y=>bank*ease(-r*1.1,bank*2.35,end-y);
  fabric??=wovenTape();
  ctx.save();ctx.translate(middle,0);
  ctx.drawImage(photo,-W/2,Y,W,H);
  if(!still){
    shoal(p,gap,r,span);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<205;i++){
      const [a,b,c,d]=dust[i],yy=b*h;
      const intensity=Math.max(0,Math.sin(6.28*d+p*(14+17*c)))**4;
      const xx=(a-.5)*gap*1.9+Math.sin(23*p+b*18)*r*.27;
      if(!intensity||Math.abs(xx)+r*.52>span(yy))continue;
      ctx.globalAlpha=.65*intensity;
      ctx.fillStyle='#adfff1';ctx.fillRect(xx,yy+p*r*.64,r*(.04+.43*c),.55+.85*c);
    }
    ctx.restore();
  }
  // Slide the buildings as rigid blocks. Only the woven material flexes.
  for(const sign of [-1,1]){
    const width=w/2-bank,sw=width/W*photo.width;
    const source=sign===1?.613*photo.width:.387*photo.width-sw;
    ctx.drawImage(photo,source,0,sw,photo.height,sign===1?bank:-w/2,Y,width,H);
    ctx.save();ctx.scale(sign,1);
    ctx.beginPath();ctx.moveTo(bank+r,-1);
    for(let y=-2;y<h+4;y+=2)ctx.lineTo(span(y),y);
    ctx.lineTo(bank+r,h+2);ctx.closePath();ctx.clip();
    ctx.translate(bank,0);
    ctx.fillStyle=fabric;ctx.fillRect(-bank,0,bank+r,h);
    const shade=ctx.createLinearGradient(-bank,0,r,0);
    shade.addColorStop(0,'#0d1f21ad');shade.addColorStop(.55,'#ffeda610');
    shade.addColorStop(.94,'#031d21a0');shade.addColorStop(1,'#170e07');
    ctx.fillStyle=shade;ctx.fillRect(-bank,0,bank+r,h);
    ctx.strokeStyle='#e9c692b0';ctx.lineWidth=r*.051;ctx.setLineDash([.19*r,.13*r]);
    ctx.beginPath();ctx.moveTo(.48*r,0);ctx.lineTo(.48*r,h);ctx.stroke();
    ctx.restore();
    zipperHalf(span,r,sign);
  }
  if(base<h-.7*r)spot(7,0,base+Math.min(2.86*r,h-base-4),4.8*r,7.9*r);
  ctx.save();ctx.translate(0,end);
  ctx.shadowColor='#231007bf';ctx.shadowBlur=r*.38*dpr;
  ctx.shadowOffsetX=r*.19*dpr;ctx.shadowOffsetY=r*.29*dpr;
  brassPull(r,p,pulse,still);
  ctx.restore();
  if(pulse<1){
    ctx.save();
    for(let j=0;j<34;j++){
      const [a,b,c,d]=dust[j],age=(pulse-.44*a)/.56;
      if(age<0||age>=1)continue;
      const yy=Math.max(0,end*.7-(.05+.39*b)*h);
      const xx=(j%2?-1:1)*span(yy)*(.95-age*.66);
      ctx.globalAlpha=Math.sin(age*Math.PI)*.82;
      dot(xx,yy+age*r*3,r*(.03+.136*c),'#c4fcff');
    }
    ctx.restore();
  }
  if(pulse<1)jumpingKoi(pulse,base+distance*reach,r,gap,strength(7),span,boatPose(p,gap,h,still).y);
  const path=t=>boatPose(t,gap,h,still);
  const {x:dx,y,sail}=path(p),before=path(p-.003),after=path(p+.003);
  const heading=-Math.atan2(after.x-before.x,after.y-before.y);
  // Leave the wake on the water at the stern's earlier positions.
  if(!still&&sail>0){
    ctx.save();
    for(let j=0;j<64;j++){
      const [a,b,c]=dust[j],t=wrap(a+5*p),old=path(p-.137*t);
      ctx.globalAlpha=.71*sail*(1-t)**2;
      dot(old.x+(b-.5)*(1.3+2*t)*r,old.y-r*(1.36+.35*c),r*(.02+.065*c),'#e0fffc');
    }
    ctx.restore();
  }
  ctx.translate(dx,y);ctx.rotate(heading);
  // Propagating bow waves travel aft and dissipate when the boat slows.
  for(let i=0;i<8;i++){
    const age=wrap(i/8+(still?0:p*3.4)),spread=r*(1.12+1.75*age);
    ctx.strokeStyle='rgba(234,255,248,'+(.61*sail*(1-age)*ease(0,.12,age))+')';
    ctx.lineWidth=.65+r*.037;
    ctx.beginPath();ctx.moveTo(-spread,-r*(1.86+age*4));
    ctx.quadraticCurveTo(0,r*(3.4-2.1*age),spread,-r*(1.86+age*4));ctx.stroke();
  }
  ctx.shadowColor='#003643bb';ctx.shadowOffsetX=r*.2;ctx.shadowOffsetY=r*.2;ctx.shadowBlur=r*.28;
  ctx.fillStyle=gradient(-r,0,r,0,'#773a16','#fff5cc','#fffae2','#cba16e','#713e21');
  ctx.strokeStyle='#89421f';ctx.lineWidth=r*.092;
  ctx.beginPath();ctx.moveTo(0,1.85*r);ctx.bezierCurveTo(-r,r,-r,-r,-r*.6,-r*1.5);ctx.lineTo(r*.6,-r*1.5);ctx.bezierCurveTo(r,-r,r,r,0,r*1.85);ctx.fill();ctx.stroke();
  ctx.shadowColor='transparent';
  ctx.scale(r,r);
  ctx.fillStyle='#855b3d';ctx.fillRect(-.49,-1.33,.98,.29);
  ctx.fillStyle=gradient(-.52,0,.52,0,'#876040','#f6e0ad','#9c663b');ctx.fillRect(-.57,-.9,1.14,1.37);
  ctx.fillStyle='#5c260f6b';
  for(let i=-3;i<=3;i++){
    const length=.64-.12*Math.abs(i);
    ctx.fillRect(i*.123,.5,.022,length);
    ctx.fillRect(i*.128,-1.33,.022,.29);
  }
  ctx.fillStyle=gradient(-.48,.09,.31,.48,'#132f3b','#578489','#224855','#102732');
  ctx.fillRect(-.51,-.1,1.02,.48);
  ctx.fillStyle='#fff9dc';ctx.fillRect(-.022,-.1,.044,.49);
  ctx.fillStyle='#552718aa';ctx.fillRect(-.56,-.86,1.22,1.04);
  const roof=new Path2D('M-.61 -.98H.61L.57 .025Q0 .108 -.57 .025Z');
  ctx.fillStyle=gradient(-.58,0,.58,0,'#912414','#ff7739','#cf3317','#7c1c0e');
  ctx.fill(roof);
  ctx.save();ctx.clip(roof);
  // Weathering sampled from the terracotta on the left bank.
  ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.64;
  ctx.drawImage(photo,379,260,79,68,-.62,-1,1.24,1.1);ctx.restore();
  trace(roof,.044,'#ffdf9e');
  trace(curve(t=>[t-.5,.012+.038*Math.sin(Math.PI*t)]),.036,'#f9b459');
  for(const side of [-1,1]){
    trace(curve(t=>[side*(.67-.33*t*t),-.37+1.57*t]),.046,'#fffcda');
    dot(side*.58,.43,.061,'#88542c');dot(side*.57,.42,.034,'#fffad3');
  }
  dot(0,.86,.204,'#ac4422');dot(0,.86,.132,'#fff5d9');dot(0,.86,.082,'#754020');
  ctx.restore();
}
function boatPose(t,gap,height,still){
  const sail=ease(.26,.53,t)*(1-ease(.804,1,t));
  return {x:still?0:Math.sin(t*11)*gap*.18*sail,y:height*(-.16+ease(.19,1,t)*.96),sail};
}

// The koi breaks the surface in an arc, leaving two rings at the waterline.
function jumpingKoi(t,end,r,gap,power,span,boatY){
  const u=clamp((t-.094)/.436),jump=4*u*(1-u);
  const level=Math.min(h*.74,Math.max(end*.52,end-1.81*gap-1.2*r));
  const half=Math.min(.22*gap,r*1.74);
  // Water spray cannot cross the brass teeth as the two banks return.
  ctx.save();
  const water=new Path2D();
  for(let j=0;j<=40;j++){const y=level+r*(j*.22-6);water.lineTo(span(y)-r*.74,y)}
  for(let j=40;j>=0;j--){const y=level+r*(j*.22-6);water.lineTo(-span(y)+r*.74,y)}
  water.closePath();ctx.clip(water);
  const ceiling=Math.max(boatY+4.5*r,Math.min(h*.245,Math.max(70,r*4.9)));
  const lift=Math.max(.96*r,Math.min(.26*h,level-ceiling,(5.3+2.1*power)*r));
  for(const side of [-1,1]){
    const a=(t-(side<0?.092:.53))/.46;
    if(a<=0||a>=1)continue;
    ctx.save();ctx.translate(side*half,level);
    for(let i=0;i<3;i++){
      const k=clamp(a-i*.083);
      ctx.globalAlpha=.83*Math.sin(Math.PI*Math.sqrt(k));
      ctx.lineWidth=r*.073;ctx.strokeStyle='#edffff';
      ctx.beginPath();ctx.ellipse(0,0,r*2.43*k,r*1.38*k,0,0,TAU);ctx.stroke();
    }
    for(let i=0;i<38;i++){
      const [b,c,d]=dust[i+280],v=a/(.39+.48*c);
      if(v>1)continue;
      ctx.globalAlpha=.9*(1-v*v);
      dot((b-.5)*r*4*v,-r*(.67+2.9*c)*4*v*(1-v),r*(.025+d*.089),'#ecffff');
    }
    ctx.restore();
  }
  ctx.restore();
  if(!jump)return;
  const x=half*(2*u-1);
  ctx.save();ctx.globalAlpha=Math.min(1,5*jump);
  shade(x,level+.35*r,1.5*r,.68*r,.1,.38);
  ctx.translate(x,level-lift*jump);ctx.rotate(Math.atan2(lift*4*(2*u-1),2*half));
  ctx.scale(r*(1+.57*jump),r*(1+.57*jump));
  const tail=.29*Math.sin(17*u);
  ctx.fillStyle=gradient(-1.5,0,-.66,0,'#ffb244','#b82d0a');
  ctx.fill(new Path2D('M-.68 0 Q-1 -.09 -1.33 '+(tail-.37)+' L-1.2 '+tail+' L-1.33 '+(tail+.36)+'Z'));
  for(const s of [-1,1]){
    ctx.save();ctx.scale(1,s);
    ctx.fillStyle='#ffac49';ctx.fill(new Path2D('M.37 .15 Q.08 .63 -.19 .52 L-.04 .18Z'));ctx.restore();
  }
  const body=new Path2D('M-.95 0 C-.48 -.13 .09 -.56 .77 -.23 Q1.18 0 .77 .23 C.09 .56 -.48 .13 -.95 0Z');
  ctx.save();ctx.clip(body);
  ctx.fillStyle=gradient(0,-.37,0,.36,'#974432','#ffe2aa','#ffffff','#cda46b','#73371c');ctx.fill(body);
  for(const [x,y,d] of [[.65,-.1,.23],[.17,.22,.22],[-.02,.06,.18],[-.46,-.17,.26]])dot(x,y,d,'#ec440b');
  for(let j=0;j<46;j++){
    const [a,b,c]=dust[j];dot(1.48*a-.8,.66*b-.33,.01+.022*c,'#fff6c984');
  }
  ctx.restore();
  for(const s of [-1,1])dot(.76,s*.15,.053,'#261906');
  ctx.restore();
}
