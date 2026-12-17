function mountain(p,still){
  const {ridge,winter,sifter}=art;
  const tall=w/h<.8;
  const zoom=still?1:1+.22*ease(.15,1,p);
  const H=Math.max(w*941/1672,h*(tall?.66:1))*zoom, W=H*1672/941;
  const X=Math.max(w-W,Math.min(0,w*(tall?.68:.744)-W*.778));
  const Y=h-H+(H-Math.max(w*941/1672,h*(tall?.66:1)))*.53+Math.max(0,w*.5628-h)*.62;
  const peakX=X+.778*W,peakY=Y+H*.34;
  if(Y>0)ctx.drawImage(ridge,0,0,1672,4,X,0,W,Y+1);
  ctx.drawImage(ridge,X,Y,W,H);
  // Reveal the winter exposure along an irregular snow line, from summit down.
  if(p>0){
    const edge=Y+(.28+p*.82)*H;
    ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);
    for(let x=w+3;x>=-3;x-=3){
      ctx.lineTo(x,edge+H*.016*(Math.sin(x*.07)+Math.sin(x*.24)+rand(x))-.22*Math.abs(x-peakX)*(1-p));
    }
    ctx.closePath();ctx.clip();
    ctx.globalAlpha=ease(0,.12,p);ctx.drawImage(winter,X,Y,W,H);ctx.restore();
  }
  const t=still?.15:p;
  const scale=Math.min(w/1200,h/720);
  const canH=tall?w*.41:Math.min(h*.35,w*.241);
  const cx=peakX-(tall?.05:.044)*w+Math.sin(t*27)*canH*.055-t*canH*.26;
  const cy=peakY-(tall?.055:.131)*h+Math.cos(t*28)*canH*.027-ease(.69,.97,t)*h*.59;
  const angle=(tall?-.45:.33)+.12*Math.sin(t*30);
  // Ballistic scatter. Every particle has a fixed seed and local flight time.
  ctx.save();
  for(const [a,b,c,d] of dust){
    const f=(a+t*3.7)%1;
    const start=(b-.5)*.33*canH;
    const x=cx+start+f*(canH*((c-.5)*.58+.23))+Math.sin(30*t-f*5)*canH*.028;
    const y=cy+start*Math.sin(angle)+f*f*h*(.25+.24*d)-canH*.035;
    ctx.globalAlpha=.88*(1-f*f)*(1-ease(.62,.87,t));
    dot(x,y,(.35+1.65*d*d)*Math.max(.6,scale),'white');
  }
  ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);if(!tall)ctx.scale(-1,1);
  ctx.drawImage(sifter,-.38*canH,-.918*canH,.855*canH,canH);
  ctx.restore();
}
