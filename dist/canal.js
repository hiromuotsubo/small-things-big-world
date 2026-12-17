function brass(width){
  const grad=ctx.createLinearGradient(-width,0,width,0);
  ['#453324','#bd813b','#fff5be','#b57631','#ffdf90','#674021'].forEach((c,i)=>grad.addColorStop(i/5,c));
  return grad;
}
function canal(p,still){
  const photo=art.canal;
  const W=Math.max(w,h*1.777),H=W*941/1672, Y=(h-H)/2;
  const gap=Math.min(W*.113,w*.233), middle=w/2;
  const end=h*(-.08+1.44*ease(-.13,.9,p));
  const r=Math.min(w,h)*.032;
  const span=y=>gap*ease(0,1,(end-y)/(gap*1.68));
  ctx.save();ctx.translate(middle,0);
  ctx.drawImage(photo,-W/2,Y,W,H);
  // Offset each bank toward the seam until the slider reaches it.
  for(const sign of [-1,1]){
    ctx.save();ctx.scale(sign,1);
    for(let y=0;y<h;y+=2){
      const half=span(y), width=w/2-half;
      if(width<=0)continue;
      const sw=Math.min(.387,width/Math.min(W,w*1.79))*1672;
      const source=sign===1?.613*1672:.387*1672-sw;
      ctx.save();
      if(sign<0){ctx.translate(w/2,0);ctx.scale(-1,1)}
      ctx.drawImage(photo,source,(y-Y)*941/H,sw,2.6*941/H,sign>0?half:0,y,width,2.6);
      ctx.restore();
    }
    ctx.lineWidth=r*.76;ctx.strokeStyle='#443327';ctx.beginPath();
    for(let y=-5;y<h+6;y+=3)ctx.lineTo(span(y)+r*.34,y);
    ctx.stroke();
    for(let y=-r+sign*r*.12;y<h+r;y+=r*.49){
      ctx.save();ctx.translate(span(y)+r*.32,y);ctx.rotate(Math.atan((span(y-1)-span(y+1))*.5));
      ctx.fillStyle=brass(r*.5);ctx.beginPath();ctx.roundRect(-r*.44,-r*.18,r*.92,r*.36,r*.09);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(0,end);
  ctx.shadowColor='#211409aa';ctx.shadowBlur=r*.42;ctx.shadowOffsetY=r*.32;
  ctx.fillStyle=brass(r*1.35);ctx.beginPath();ctx.roundRect(-r*1.27,-r*1.38,r*2.54,r*2.6,r*.6);ctx.fill();
  ctx.rotate(-.13);ctx.lineWidth=r*.42;ctx.strokeStyle=brass(r*.73);ctx.beginPath();ctx.roundRect(-r*.64,-r*.32,r*1.28,3.1*r,r*.47);ctx.stroke();
  ctx.restore();
  const y=h*(-.16+ease(.19,1,p)*.96);
  const dx=still?0:Math.sin(p*11)*gap*.18;
  ctx.translate(dx,y);ctx.rotate(Math.cos(p*11)*-.1);
  for(let i=0;i<5;i++){
    ctx.strokeStyle='rgba(234,255,248,'+(.65-i*.12)+')';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(-r*(1.4+i*.26),-r*(3+i*.36));ctx.quadraticCurveTo(0,r*2,r*(1.4+i*.26),-r*(3+i*.36));ctx.stroke();
  }
  ctx.shadowColor='#003643bb';ctx.shadowOffsetX=r*.2;ctx.shadowOffsetY=r*.2;ctx.shadowBlur=r*.28;
  ctx.fillStyle='#faf2d9';ctx.strokeStyle='#a0592f';ctx.lineWidth=r*.12;
  ctx.beginPath();ctx.moveTo(0,1.85*r);ctx.bezierCurveTo(-r,r,-r,-r,-r*.6,-r*1.5);ctx.lineTo(r*.6,-r*1.5);ctx.bezierCurveTo(r,-r,r,r,0,r*1.85);ctx.fill();ctx.stroke();
  ctx.shadowColor='transparent';ctx.fillStyle='#22454c';ctx.fillRect(-r*.52,-r*.9,r*1.04,r*1.3);
  ctx.fillStyle='#d33719';ctx.fillRect(-r*.57,-r*.83,r*1.14,r*.88);
  dot(0,r*.8,.15*r,'#e54c23');ctx.restore();
}
