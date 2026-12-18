// Ridge traced in artwork coordinates. The sky always comes from the summer plate.
const skyline = [[0,222],[115,240],[155,253],[190,218],[213,213],[228,196],
  [244,190],[254,180],[269,177],[285,159],[300,156],[310,145],[322,155],
  [333,137],[340,130],[349,130],[362,103],[373,91],[383,99],[393,104],
  [403,117],[417,120],[432,136],[450,144],[480,162]];
function ridgeY(x){
  const u=clamp(x)*480;
  let i=1;
  while(skyline[i][0]<u)i++;
  const [a,b]=skyline[i-1], [c,d]=skyline[i];
  return (b+(d-b)*(u-a)/(c-a))/270;
}

function makeSnow(){
  const layer=document.createElement('canvas'), mask=document.createElement('canvas');
  layer.width=art.winter.width;layer.height=art.winter.height;
  const width=mask.width=640,height=mask.height=360;
  const image=layer.getContext('2d'),alpha=mask.getContext('2d');
  const pixels=alpha.createImageData(width,height);
  const onset=new Float32Array(width*height);
  const weight=new Float32Array(width*height);
  for(let x=0;x<width;x++){
    const u=x/width,top=ridgeY(u);
    for(let y=0;y<height;y++){
      const i=x+y*width,v=y/height;
      weight[i]=ease(top-.044,top+.018,v);
      // Multiple spatial scales break up the thaw line and feather the valleys.
      const drift=.047*Math.sin(x*.074+Math.sin(y*.09)*2)*Math.cos(y*.138)
        +.028*Math.sin((x+y)*.28)*Math.sin(y*.37)+.035*(rand(i)-.5);
      onset[i]=.022+Math.min(.70,Math.hypot((u-.778)*.93,(v-.335)*.95)+drift);
    }
  }
  return p=>{
    for(let i=0;i<weight.length;i++){
      if(weight[i])pixels.data[4*i+3]=255*weight[i]*ease(0,.265,p-onset[i]);
    }
    alpha.putImageData(pixels,0,0);
    image.globalCompositeOperation='copy';
    image.drawImage(art.winter,0,0);
    image.globalCompositeOperation='destination-in';
    image.drawImage(mask,0,0,layer.width,layer.height);
    return layer;
  };
}

function mountainFrame(p,still){
  const tall=w/h<.8;
  const base=Math.max(w*941/1672,h*(tall?.66:1));
  const H=base*(still?1:1+.22*ease(.15,1,p)), W=H*1672/941;
  const X=Math.max(w-W,Math.min(0,w*(tall?.68:.744)-W*.778));
  const Y=h-H+(H-base)*.53+Math.max(0,base-h)*.68;
  const peakX=X+.778*W,peakY=Y+H*.34;
  const width=tall?Math.min(w*.96,h*.53):Math.min(h*.78,w*.65);
  return {tall,base,X,Y,W,H,peakX,peakY,width};
}
let snowLayer;
function mountain(p,still){
  const {ridge,spoon}=art;
  const {tall,X,Y,W,H,peakX,peakY,width}=mountainFrame(p,still);
  if(Y>0){
    ctx.save();ctx.translate(X,Y+1);ctx.scale(1,-1);
    ctx.drawImage(ridge,0,0,ridge.width,ridge.height*.25,0,0,W,Y+2);ctx.restore();
  }
  ctx.drawImage(ridge,X,Y,W,H);
  if(p>0){
    snowLayer??=makeSnow();
    ctx.drawImage(snowLayer(p),X,Y,W,H);
  }
  if(!still&&p>.16){
    ctx.save();
    for(let i=0;i<112;i++){
      const [a,b,c,d]=dust[i];
      const u=.45+.55*a,x=X+u*W;
      const z=ridgeY(u)+.024+.31*b;
      const spark=Math.max(0,Math.sin(47*p+i))**13*ease(.17,.98,p);
      if(spark<.02)continue;
      ctx.globalAlpha=spark*.91;
      dot(x,Y+z*H,Math.max(.56,W*.0013*c),'#fffef1');
    }
    ctx.restore();
  }
  if(p>=.98)return;
  function pose(t){
    const swing=still?0:Math.sin(t*38),lift=still?0:ease(.72,.95,t);
    const sweep=still?0:ease(.04,.63,t);
    const x=peakX+width*(swing*.044-.17*sweep)-Math.max(0,peakX+.168*width-w)*(1-lift)+(w-peakX+width*.46)*lift;
    const y=peakY-h*(tall?.118:.088)+width*(.018*Math.cos(76*t)+.08*sweep-.17*lift);
    return [x,y,-.035+.02*swing];
  }
  const t=still?.23:p;
  const grain=Math.max(.52,width/590);
  ctx.save();
  // Each grain keeps its own release point even after the spoon moves away.
  for(const [a,b,c,d] of dust){
    const age=(a+t*5)%1, born=t-age*.2;
    if(born>.78)continue;
    const [cx,cy,angle]=pose(born);
    const offset=(b-.5)*.202*width;
    const x=cx+offset+age*width*((c-.5)*.23-.038+Math.cos(born*38)*.045);
    const y=cy+offset*angle-width*(b-.5)**2*.11+(.19*age+.81*age*age)*h*(.26+d*.28);
    const ground=Y+H*ridgeY((x-X)/W);
    const opacity=(1-ease(ground,ground+H*(.009+.037*c),y))*(1-ease(.62,.78,born));
    if(opacity<=0)continue;
    ctx.globalAlpha=opacity*(.38+.55*c)*(1-age**3);
    dot(x,y,grain*(.36+1.42*d*d),'#fffdf5');
  }
  ctx.restore();
  const [x,y,angle]=pose(t);
  // Follow the slow traverse, filtering out the rapid shaking of the sieve.
  if(p<.76)spot(0,x-(still?0:.044*width*Math.sin(38*t)),
    y-width*(.105+.018*Math.cos(76*t)),width*.38,width*.28);
  const tap=still?1:beat(0),rattle=Math.sin(tap*31)*Math.exp(-7*tap)*(1-tap);
  if(tap<1){
    ctx.save();
    for(let j=0;j<460;j++){
      const [a,b,c,d]=dust[j],age=(tap-.22*a)/(.51+.22*b);
      if(age<0||age>1)continue;
      const impact=.68+.14*c,land=clamp((age-impact)/(1-impact));
      const offset=(b-.5)*(.21+.24*Math.min(impact,age))+.023*Math.sin(8*a);
      const x0=x+width*offset;
      const slope=ridgeY((x0-X)/W+.012)-ridgeY((x0-X)/W-.012);
      const sx=x0+width*(slope*.61+.033*(b-.5))*(2-land)*land;
      const floor=Y+H*ridgeY((sx-X)/W);
      const sy=y+Math.max(0,floor-y)*Math.min(1,(age/impact)**2);
      ctx.globalAlpha=.88*(1-ease(.48,1,land));
      dot(sx,sy-width*.027*d*4*land*(1-land),grain*(.65+2*d*d),'#fff');
    }
    ctx.restore();
  }
  ctx.save();ctx.translate(x+.046*width*rattle,y);ctx.rotate(angle+.081*rattle);
  ctx.drawImage(spoon,-.198*width,-.296*width,width,width*spoon.height/spoon.width);
  ctx.restore();
}
