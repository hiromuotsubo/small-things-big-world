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

// For tall frames lift the horizon by using the plain sky from each
// model. Keep the base of the model on the bottom edge, not a colour band.
function stage(name,focus=.5,zoom=1){
  const limit={slope:2.73,carton:2.53,brass:2.24,bare:2.16,flat:1.84}[name];
  const W=Math.max(w,Math.min(h*1.776,w*limit))*zoom,H=W*941/1672;
  const x=(w-W)*focus;
  const foreground=(name==='bare'||name==='brass')?Math.min(h*.173,Math.max(0,(h-H)*.51)):0;
  const y=(name==='slope'?Math.min(0,h-H):name==='flat'?(h-H)*.5:
    name==='bare'?Math.max(h*.074,h-H):Math.min(h-H,0)*.33+Math.max(0,h-H))-foreground;
  const photo=art[name];
  ctx.save();
  if(y>0){
    const sky=name==='carton'?95:86;
    ctx.drawImage(name==='carton'?art.plain:photo,0,0,1672,sky,x,0,W,y+2);
    if(name==='flat'){
      ctx.save();ctx.translate(x,y+H-1);ctx.scale(1,-1);
      ctx.drawImage(photo,0,781,1672,160,0,-y-3,W,y+3);ctx.restore();
      ctx.fillStyle=gradient(0,y+H,0,h,'#32b9b414','#258f99');
      ctx.fillRect(0,y+H,w,h-y-H);
    }
  }
  if(name==='slope'&&H<h){
    ctx.save();ctx.translate(x,H-1);ctx.scale(1,-1);
    ctx.drawImage(photo,0,818,1672,123,0,H-h-2,W,h-H+2);ctx.restore();
    ctx.fillStyle=gradient(0,H,0,h,'#e3ebff14','#d0dbf7ba','#adcae7');
    ctx.fillRect(0,H,w,h-H);
  }
  ctx.translate(x,y);ctx.scale(W/1672,H/941);
  ctx.drawImage(photo,0,0,1672,941);
}
let footTile;
function extendGround(paint){
  // Sample the actual foot of the model after the leaf/carpet pass and
  // project a defocused foreground toward the camera in a portrait crop.
  const tr=ctx.getTransform(),floor=(tr.f+941*tr.d)/dpr;
  if(floor>=h-.2)return;
  const height=h-floor;
  footTile??=document.createElement('canvas');
  const g=footTile.getContext('2d');
  if(footTile.width!==70||footTile.height!==15){footTile.width=70;footTile.height=15}
  g.drawImage(canvas,0,(floor-height*.52)*dpr,canvas.width,height*.52*dpr,0,0,70,15);
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.translate(0,floor);
  // Let focus fall off before the edge, so the join stays invisible.
  for(let j=0;j<16;j++){
    ctx.globalAlpha=(j+1)/16;
    ctx.drawImage(footTile,0,j*15/16,70,1,0,height*.52*(j/16-1),w,height*.52/16+1);
  }
  ctx.globalAlpha=1;ctx.scale(1,-1);
  ctx.drawImage(footTile,0,-height-2,w,height+3);
  ctx.fillStyle=gradient(0,height*.35,0,-height,paint+'00',paint+'b5',paint);
  ctx.fillRect(0,-height-1,w,height*1.35+1);ctx.restore();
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
