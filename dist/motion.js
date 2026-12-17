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

// All scenic layers share the same camera. Portrait crops follow the action,
// with a solid coloured mount above and below the model.
function stage(name,focus=.5,zoom=1){
  const W=Math.max(w,Math.min(h*1.776,w*1.71))*zoom,H=W*941/1672;
  const x=(w-W)*focus,headroom=name==='bare'&&h<=H*1.06;
  const y=headroom?h*.113:(h-H)*.5;
  const photo=art[name];
  ctx.save();
  if(y>0){
    const paper={empty:'#c3e1ee',carton:'#a9d7d7',bare:'#ffda85',grove:'#c7cea1',paste:'#b7d6ec'};
    ctx.fillStyle=paper[name]||'#c9dccf';
    ctx.fillRect(0,0,w,h);
    if(headroom)ctx.drawImage(art.ribbon,0,0,1672,4,x,0,W,y+1);
  }
  ctx.translate(x,y);ctx.scale(W/1672,H/941);
  ctx.drawImage(photo,0,0,1672,941);
}
function ground(x,y,r,tilt=0){
  shade(x+ r*.27,y,r*1.25,r*.24,tilt,.58);
  shade(x,y,r*.76,r*.105,tilt,.84);
}
