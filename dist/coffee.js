function coffee(p,still){
  const zoom=still?1:1+ease(.25,.88,p)**3*3.4;
  const W=Math.max(w,Math.min(h*1.78,w*2.18))*zoom,H=W*941/1672;
  const r=H*.254, a=ease(.08,.6,p);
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
  // Spiral with several strands at different radii, carried into the galaxy.
  ctx.save();
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();
  const flow=still?1:a;
  ctx.rotate(flow*5);
  ctx.globalAlpha=(1-ease(.36,.6,p))*a;
  for(let k=0;k<45;k++){
    ctx.beginPath();ctx.strokeStyle='rgba(255,233,196,.21)';
    ctx.lineWidth=r*(.01+rand(k)*.039);ctx.lineCap='round';
    for(let i=0;i<=104;i++){
      const u=(i+.2)/104,theta=flow*(u*10+.9*rand(k))+Math.sin(u*11+k)*.07;
      const d=r*u*(.68+rand(k+73)*.48);
      ctx.lineTo(d*Math.cos(theta),d*Math.sin(theta));
    }
    ctx.stroke();
  }
  ctx.restore();
  const milk=ease(0,.09,p)*(1-ease(.23,.36,p));
  if(milk>0){
    ctx.save();ctx.rotate(.45);
    ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(0,0);
    ctx.strokeStyle='#fff3d9';ctx.lineWidth=milk*r*.072;ctx.stroke();
    dot(0,0,r*milk*.083,'#fff3d9');ctx.restore();
  }
  const arrive=ease(.39,.88,p);
  const G=Math.max(w,h*1.78)*(still?1:1.25+.18*ease(.7,1,p));
  ctx.save();
  if(p<.86){
    ctx.beginPath();ctx.arc(0,0,r*(1+ease(.55,.86,p)*Math.max(1,Math.hypot(w,h)/r)),0,TAU);ctx.clip();
  }
  ctx.globalAlpha=ease(.26,.56,p);
  if(!still)ctx.rotate(-.5*(1-arrive));
  ctx.drawImage(art.galaxy,-G/2,-G*.2815,G,G*.563);
  ctx.restore();
  ctx.globalAlpha=arrive;
  for(const [i,j,k] of dust.slice(0,450)){
    const d=j*(still?1:1+arrive*.45);
    dot(w*d*Math.cos(i*TAU),h*d*Math.sin(i*TAU),k*k*1.65,'#ffeada');
  }
  ctx.restore();
}
