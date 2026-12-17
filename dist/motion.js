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
  const widthLimit=name==='slope'?2.2:1.71;
  const W=Math.max(w,Math.min(h*1.776,w*widthLimit))*zoom,H=W*941/1672;
  const x=(w-W)*focus,headroom=name==='bare'&&h<=H*1.06;
  const y=headroom?h*.113:name==='slope'?Math.min(0,h-H):(h-H)*.5;
  const photo=art[name];
  ctx.save();
  if(y>0){
    const paper={empty:'#c3e1ee',carton:'#a9d7d7',bare:'#ffda85',brass:'#b4b980',paste:'#b7d6ec'};
    ctx.fillStyle=paper[name]||'#c9dccf';
    ctx.fillRect(0,0,w,h);
    if(name==='paste'||name==='brass'){
      // Extend the uncluttered upper band to the edge of a portrait viewport.
      ctx.drawImage(photo,0,0,1672,56,x,0,W,y+1);
      if(name==='paste'){
        ctx.drawImage(photo,0,880,1672,61,x,y+H-1,W,y+2);
        ctx.fillStyle=gradient(0,y+H,0,h,'#2f9c9d00','#23868d');
        ctx.fillRect(0,y+H,w,h-y-H);
      }
    }
    if(headroom)ctx.drawImage(art.bare,0,0,1672,64,x,0,W,y+1);
  }
  if(name==='slope'&&H<h){
    ctx.save();ctx.translate(x,H);ctx.scale(1,-1);
    ctx.drawImage(photo,392,777,1130,164,0,-.28*H,W,.28*H);
    ctx.restore();
    ctx.fillStyle=gradient(0,H,0,H*1.27,'#e3ebff14','#d0dbf7e6','#adcae7');
    ctx.fillRect(0,H,w,h-H);
  }
  ctx.translate(x,y);ctx.scale(W/1672,H/941);
  ctx.drawImage(photo,0,0,1672,941);
}
function ground(x,y,r,tilt=0){
  shade(x+ r*.27,y,r*1.25,r*.24,tilt,.58);
  shade(x,y,r*.76,r*.105,tilt,.84);
}

// A static arrival field preserves small contours and remains reversible.
function arrivalPlate(image,arrival,softness){
  const plate=document.createElement('canvas'),mask=document.createElement('canvas');
  plate.width=1672;plate.height=941;
  const W=mask.width=640,H=mask.height=360;
  const g=plate.getContext('2d'),m=mask.getContext('2d');
  const alpha=m.createImageData(W,H),times=new Float32Array(W*H);
  for(let i=0;i<times.length;i++)times[i]=arrival((i%W)/W,Math.floor(i/W)/H,i);
  return progress=>{
    for(let i=0;i<times.length;i++){
      alpha.data[4*i+3]=255*ease(-softness,softness,progress-times[i]);
    }
    m.putImageData(alpha,0,0);
    g.globalCompositeOperation='copy';g.drawImage(image,0,0,1672,941);
    g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,1672,941);
    return plate;
  };
}
