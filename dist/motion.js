// All distances are CSS pixels. Time is the local, reversible scroll fraction.
function photo(name,zoom=1,anchor=.5,vertical=.5){
  const img=art[name],s=Math.max(w/img.width,h/img.height)*zoom;
  const W=img.width*s,H=img.height*s;
  const x=(w-W)*anchor,y=(h-H)*vertical;
  ctx.drawImage(img,x,y,W,H);
  return {x,y,W,H};
}
function prop(name,x,y,width,angle=0,ax=.5,ay=.5,squeeze=1){
  const img=art[name],height=width*img.height/img.width*squeeze;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(img,-ax*width,-ay*height,width,height);
  ctx.restore();
}
function shade(x,y,rx,ry,angle=0,alpha=.5){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(30,14,6,'+alpha+')');g.addColorStop(1,'rgba(30,14,6,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function gradient(x,y,X,Y,...colors){
  const g=ctx.createLinearGradient(x,y,X,Y);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function trace(path,width,color){
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(path);
}
function curve(point,from=0,to=1,n=70){
  const path=new Path2D();
  for(let i=0;i<=n;i++)path.lineTo(...point(from+(to-from)*i/n));
  return path;
}
function unit(){return Math.min(h,w*.92)}
function spray(x,y,U,t,sign,amount=1,color='#fffefa'){
  ctx.save();
  for(let i=0;i<220;i++){
    const [a,b,c,d]=dust[i],age=(a+t*6)%1;
    ctx.globalAlpha=amount*(1-age)*.9;
    dot(x-sign*age*U*(.028+.16*b),y+U*age*(age*.11-.16*c),
      U*(.0007+.003*d),color);
  }
  ctx.restore();
}
