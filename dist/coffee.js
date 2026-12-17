const pourAngle=-.86;
function stirring(p){
  const turn=ease(.14,.49,p)*TAU*1.86;
  const reach=ease(.08,.16,p)*(1-ease(.417,.505,p));
  const angle=pourAngle+turn;
  const radius=.38+.085*Math.sin(turn*1.5);
  return {turn,reach,x:radius*Math.cos(angle),y:radius*Math.sin(angle)};
}

// Precompute polar coordinates and small eddies once. Advect the poured pool
// with differential rotation instead of rotating a drawing of a finished spiral.
function milkField(){
  const side=380;
  const surface=document.createElement('canvas');
  surface.width=surface.height=side;
  const g=surface.getContext('2d'),image=g.createImageData(side,side);
  const radius=new Float32Array(side*side),angle=new Float32Array(side*side);
  for(let i=0;i<radius.length;i++){
    const x=(i%side)*2/side-1,y=Math.floor(i/side)*2/side-1;
    const d=Math.hypot(x,y);
    radius[i]=d+.009*Math.sin(x*21+y*9)*Math.cos(y*29-x*4)+.003*Math.sin(y*81+x*58);
    angle[i]=Math.atan2(y,x)-pourAngle;
    image.data.set([255,223,173,0],i*4);
  }
  return (p,turn)=>{
    const amount=ease(0,.16,p),mix=ease(0,8,turn);
    const spread=.068*amount+.021*mix;
    for(let i=0;i<radius.length;i++){
      const d=radius[i];
      if(d>.988)continue;
      const a=angle[i]-turn*(1.616-d*1.62);
      const u=d*Math.cos(a)-.38, v=d*Math.sin(a);
      const swirl=Math.sin(39*u+4*Math.sin(13*v)+turn*.45);
      const pool=(u*u+v*v)/spread+.17*swirl+.077*Math.sin(v*67+u*52);
      const eddies=.5+.5*Math.sin(2*a+swirl*.25+turn*.24+4*d);
      const density=.66*(1-ease(.12,1.64,pool))+.19*(1-ease(0,.28,Math.abs(pool-.87)))
        +mix*(.12+.32*eddies**3)*(1-ease(.56,.98,d));
      image.data[4*i+3]=255*amount*density*(1-ease(.86,.985,d));
    }
    g.putImageData(image,0,0);
    return surface;
  };
}
let milkLayer;
function pourMilk(p,r){
  const amount=ease(0,.036,p)*(1-ease(.069,.111,p));
  if(!amount)return;
  ctx.save();ctx.translate(r*.38*Math.cos(pourAngle),r*.38*Math.sin(pourAngle));
  const width=r*.044*amount;
  const cream=ctx.createLinearGradient(-width,0,width,0);
  cream.addColorStop(0,'#cb9c68');cream.addColorStop(.65,'#fffbed');cream.addColorStop(1,'#eed1a2');
  ctx.transform(1,0,-.37,1,0,0);
  ctx.beginPath();ctx.moveTo(-width*1.6,-h);ctx.quadraticCurveTo(-width*.68,-r*.32,-width,0);
  ctx.lineTo(width,0);ctx.lineTo(width*1.6,-h);ctx.fillStyle=cream;ctx.fill();
  dot(0,0,width*1.7,'#fff4d9');ctx.restore();
}
function stirrer({turn,reach,x,y},r){
  if(!reach)return;
  ctx.save();ctx.scale(r,r);ctx.translate(x,y);
  ctx.rotate(-.83+.14*Math.sin(turn)-.07*Math.cos(turn));
  const lift=(1-reach)*(1.2+Math.hypot(w,h)/r);
  ctx.translate(lift,0);
  const L=2+Math.hypot(w,h)/r;
  // The surface opens around the submerged tip. Its short shadow moves with it.
  ctx.save();ctx.globalAlpha=ease(.76,1,reach);
  for(let i=1;i<=3;i++){
    ctx.beginPath();ctx.ellipse(-.03,0,.115+i*.032,.074+i*.028,0,.46,5.9);
    ctx.lineWidth=.012/i;ctx.strokeStyle=i===1?'#3a180dba':'#ffe2ad99';ctx.stroke();
  }
  ctx.restore();
  ctx.shadowColor='#170905bc';ctx.shadowBlur=r*dpr*.06;ctx.shadowOffsetY=r*dpr*.058;
  const metal=ctx.createLinearGradient(0,-.045,0,.045);
  ['#3b2a21','#bd9261','#fff4cf','#f7ecda','#94877c','#493c33','#211d18','#b89060']
    .forEach((c,i)=>metal.addColorStop(i/7,c));
  ctx.beginPath();ctx.roundRect(0,-.045,L,.09,.045);ctx.fillStyle=metal;ctx.fill();
  ctx.shadowColor='transparent';
  const tip=ctx.createRadialGradient(-.041,-.045,.004,-.014,0,.115);
  ['#fff9e5','#d5b586','#785130','#221108','#d8ad72'].forEach((c,i)=>tip.addColorStop(i/4,c));
  dot(-.014,0,.102,tip);
  ctx.strokeStyle='#ffedd5ad';ctx.lineWidth=.008;
  ctx.beginPath();ctx.arc(-.014,0,.11,1.7,4);ctx.stroke();
  ctx.restore();
}
// Let the stars coalesce inside the drink before the camera crosses the rim.
function galaxy(p,still,r){
  const reveal=ease(.48,.728,p),enter=ease(.731,1,p);
  if(reveal<=0)return;
  ctx.save();
  const size=r*(2.18+.38*reveal);
  ctx.beginPath();ctx.arc(0,0,r*.995+(still?enter*Math.hypot(w,h):0),0,TAU);ctx.clip();
  const veil=ctx.createRadialGradient(0,0,r*.02,0,0,r);
  veil.addColorStop(0,'#120f26');veil.addColorStop(.87,'#08081a');veil.addColorStop(1,'#2e1511');
  ctx.globalAlpha=reveal;ctx.fillStyle=veil;ctx.fillRect(-w,-h,w*2,h*2);
  const G=still?Math.max(size,enter*Math.max(w,h*1.8)):size;
  ctx.save();
  ctx.rotate(still?0:-.46*(1-reveal)-.12*(1-enter));
  ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=ease(.52,.72,p);
  ctx.drawImage(art.galaxy,-G*.69,-G*.388,G*1.38,G*.776);
  ctx.restore();
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<1240;i++){
    const [a,b,c,d]=dust[i];
    const rad=b*(still?r+enter*Math.hypot(w,h):r*(1+enter*enter*d*2));
    const angle=(i%2)*Math.PI+9*b+(a-.5)*(.78+2*reveal)+.7*reveal;
    ctx.globalAlpha=ease(.46+.173*c,.64+.13*c,p)*(.24+.73*d);
    dot(rad*Math.cos(angle),rad*Math.sin(angle),.34+d**4*(1.1+enter*1.7),'#fff1d6');
  }
  ctx.restore();
}

function coffee(p,still){
  const zoom=still?1:1+(Math.max(3.5,Math.hypot(w,h)/Math.min(w*.29,h*.45)*2.32)-1)*ease(.725,1,p)**2;
  const W=Math.max(w,Math.min(h*1.78,w*2.18))*zoom,H=W*941/1672;
  const r=H*.254;
  ctx.save();ctx.translate(w/2,h/2);
  ctx.fillStyle='#080a0e';ctx.fillRect(-w/2,-h/2,w,h);
  ctx.drawImage(art.coffee,-W*.485,-H*.46,W,H);
  if(H<h*1.13){
    for(const d of [-1,1]){
      const y=d<0?-H*.46:H*.54;
      const mask=ctx.createLinearGradient(0,y,0,y-d*.18*H);
      mask.addColorStop(0,'#080a0e');mask.addColorStop(1,'rgba(8,10,14,0)');
      ctx.fillStyle=mask;ctx.fillRect(-w/2,y-d*.001*H,w,-d*.181*H);
    }
  }
  if(p>0&&p<.72){
    const motion=stirring(p);
    milkLayer??=milkField();
    ctx.globalAlpha=1-ease(.5,.72,p);
    ctx.drawImage(milkLayer(p,motion.turn),-r,-r,2*r,2*r);
    ctx.globalAlpha=1;
    pourMilk(p,r);
    stirrer(motion,r);
  }
  galaxy(p,still,r);
  ctx.restore();
}
