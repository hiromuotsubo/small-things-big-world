const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
const art={};
const TAU=2*Math.PI;
let w,h,dpr;
function size(){
  w=canvas.clientWidth; h=canvas.clientHeight;
  dpr=Math.min(devicePixelRatio,2,Math.sqrt(3400000/(w*h)));
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function dot(x,y,r,col){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();
}
function rand(i){
  const f=Math.sin(i*152.37+42.14)*37871.373;
  return f-Math.floor(f);
}
const dust=Array.from({length:1800},(_,i)=>[rand(i),rand(i+2000),rand(i+4000),rand(i+6000)]);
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
