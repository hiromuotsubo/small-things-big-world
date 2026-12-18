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

function canal(p,still){
  const photo=art.canal;
  // Keep houses at the same scale throughout. Extra bleed lets each bank slide.
  const W=Math.max(w/.77,h*1672/941),H=W*941/1672,Y=(h-H)/2;
  const gap=Math.min(W*.113,w*.233),middle=w/2;
  const r=Math.min(w,h)*.032;
  const end=zipPose(p,w,h);
  const bank=gap*(.22+.78*ease(.01,.72,p));
  const span=y=>bank*ease(-r*1.1,bank*2.35,end-y);
  fabric??=wovenTape();
  ctx.save();ctx.translate(middle,0);
  ctx.drawImage(photo,-W/2,Y,W,H);
  if(!still){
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
  const pulse=still?1:beat(7);
  if(end<h-.7*r)spot(7,0,end+Math.min(2.86*r,h-end-4),4.8*r,7.9*r);
  ctx.save();ctx.translate(0,end);
  ctx.shadowColor='#231007bf';ctx.shadowBlur=r*.38*dpr;
  ctx.shadowOffsetX=r*.19*dpr;ctx.shadowOffsetY=r*.29*dpr;
  const width=5.48*r;
  // The eye is fixed in the carriage. Only the hanging pull swings.
  const base=-1.44*r,len=width*1.5,pin=base+.348*len;
  ctx.drawImage(art.slider,0,0,420,247,-width/2,base,width,len*247/630);
  ctx.translate(0,pin);
  const sway=still?0:.049*Math.sin(17*p)*Math.sin(Math.PI*p);
  ctx.rotate(sway+.38*Math.sin(pulse*16)*Math.exp(-4*pulse)*(1-pulse));
  ctx.drawImage(art.slider,0,220,420,410,-width/2,0,width,len*410/630);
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
  ctx.fillStyle='#163842';ctx.fillRect(-.51,-.1,1.02,.48);
  ctx.fillStyle='#fff9dc';ctx.fillRect(-.04,-.1,.08,.49);
  ctx.fillStyle='#552718';ctx.fillRect(-.61,-.86,1.22,1.04);
  ctx.fillStyle=gradient(-.58,0,.58,0,'#a11d13','#ff5830','#c32a11','#892605');
  ctx.fillRect(-.61,-.98,1.22,1);
  ctx.fillStyle='#ffe7ac';ctx.fillRect(-.37,-.87,.74,.062);
  dot(0,.86,.204,'#ac4422');dot(0,.86,.132,'#fff5d9');dot(0,.86,.082,'#754020');
  ctx.restore();
}
function boatPose(t,gap,height,still){
  const sail=ease(.26,.53,t)*(1-ease(.804,1,t));
  return {x:still?0:Math.sin(t*11)*gap*.18*sail,y:height*(-.16+ease(.19,1,t)*.96),sail};
}
