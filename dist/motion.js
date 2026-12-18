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
// Include landscape phones without softening the lower edge on rotation.
function phoneFrame(){return w<=570||(h<=480&&w<=960)}
// For tall frames lift the horizon by using the plain sky from each
// model. Keep the base of the model on the bottom edge, not a colour band.
function stageFrame(name,focus=.5,zoom=1,track=0){
  const phone=phoneFrame();
  // On phones the grass and leaves themselves reach the frame edge.
  const limit={slope:2.47,carton:2.53,brass:phone?2.39:2.24,bare:phone?2.56:2.16}[name];
  const W=Math.max(w,Math.min(h*1.776,w*limit))*zoom,H=W*941/1672;
  const x=(w-W)*focus;
  const reserve=name==='carton'?.133:!phone&&(name==='bare'||name==='brass')?.173:0;
  const foreground=Math.min(h*reserve,Math.max(0,(h-H)*.51));
  const y=(name==='slope'?Math.min(0,h-H):
    name==='bare'?Math.max(h*.074,h-H)+track*Math.min(0,.80*h-.84*H):
    Math.min(h-H,0)*(name==='carton'?1-.94*track:.33)+Math.max(0,h-H))-foreground;
  return {x,y,W,H};
}
function stage(name,focus,zoom,track){
  const {x,y,W,H}=stageFrame(name,focus,zoom,track);
  const photo=art[name];
  ctx.save();
  if(backdrops[name]){
    ctx.fillStyle='rgb('+backdrops[name]+')';ctx.fillRect(0,0,w,h);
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
  if(phoneFrame())return;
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
// Focus falloff on the two outer strips only. Reuse one low-resolution
// surface instead of filtering the full viewport or reading pixels back.
let lensTile;
function lens(near,far=0){
  if(phoneFrame()){
    near=0;
    if(!far)return;
  }
  lensTile??=document.createElement('canvas');
  const g=lensTile.getContext('2d'),W=Math.ceil(w/3.4),H=Math.ceil(h*Math.max(near,far)/3.4);
  if(lensTile.width!==W||lensTile.height!==H){lensTile.width=W;lensTile.height=H}
  function band(depth,bottom){
    if(!depth)return;
    const y=bottom?h*(1-depth):0,height=h*depth;
    g.drawImage(canvas,0,y*dpr,canvas.width,height*dpr,0,0,W,H);
    for(let i=0;i<10;i++){
      ctx.globalAlpha=.64*ease(0,1,(bottom?i:9-i)/9);
      ctx.drawImage(lensTile,0,i*H/10,W,H/10,0,y+i*height/10,w,height/10+.3);
    }
  }
  ctx.save();band(near,true);band(far,false);ctx.restore();
}
function ground(x,y,r,tilt=0){
  shade(x+r*.35,y+r*.053,r*1.42,r*.242,tilt,.48);
  shade(x,y,r*.76,r*.105,tilt,.84);
}

// A static arrival field preserves small contours and remains reversible.
function arrivalPlate(image,arrival,softness){
  const plate=document.createElement('canvas'),mask=document.createElement('canvas');
  plate.width=1672;plate.height=941;
  const W=mask.width=384,H=mask.height=216;
  const g=plate.getContext('2d'),m=mask.getContext('2d');
  const alpha=m.createImageData(W,H),times=new Float32Array(W*H);
  for(let i=0;i<times.length;i++)times[i]=arrival((i%W)/W,Math.floor(i/W)/H,i);
  const inv=1/(2*softness),data=alpha.data;
  let previous;
  return progress=>{
    if(progress===previous)return plate;
    previous=progress;
    const head=progress+softness;
    for(let i=0;i<times.length;i++){
      const f=(head-times[i])*inv;
      data[4*i+3]=f<=0?0:f>=1?255:255*f*f*(3-2*f);
    }
    m.putImageData(alpha,0,0);
    g.globalCompositeOperation='copy';g.drawImage(image,0,0,1672,941);
    g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0,1672,941);
    return plate;
  };
}

// A broad warm softbox and a cool underside on satin-painted models.
// Shade only the silhouette, in the coordinate frame of the miniature.
function satin(g,x,y,W,H,shift){
  const light=g.createLinearGradient(x+shift*W,y,x+(.42+shift)*W,y+H);
  for(const [stop,c] of [[0,'#fff0cc08'],[.31,'#ffedc917'],[.37,'#ffefcf3b'],
    [.46,'#ffe7bf0d'],[.65,'#ffe3bb00'],[1,'#10223c35']])light.addColorStop(stop,c);
  g.fillStyle=light;g.fillRect(x,y,W,H);
}
const finishes=new Map();
function paintModel(img,sx,sy,W,H,x,y,width,height,shift){
  const key=W+'x'+H;
  if(!finishes.has(key)){
    const layer=document.createElement('canvas');layer.width=W;layer.height=H;
    finishes.set(key,layer.getContext('2d'));
  }
  const g=finishes.get(key);
  g.globalCompositeOperation='copy';
  g.drawImage(img,sx,sy,W,H,0,0,W,H);
  g.globalCompositeOperation='source-atop';
  satin(g,0,0,W,H,shift);
  ctx.drawImage(g.canvas,x,y,width,height);
}

// Nudge only the fractional part of a frame. A full linear crossfade
// makes two silhouettes visible on fast limbs, especially during a fall.
function figurine(artwork,pos,cols,W,H,width,ax,ay){
  const i=Math.floor(pos),f=ease(.28,.72,pos-i);
  const height=width*H/W;
  function paint(j,opacity){
    ctx.save();ctx.globalAlpha*=opacity;
    const sx=j%cols*W,sy=Math.floor(j/cols)*H;
    if(artwork===art.squeeze||(artwork===art.swallow&&width*dpr<32)){
      ctx.drawImage(artwork,sx,sy,W,H,-width*ax,-height*ay,width,height);
    }else paintModel(artwork,sx,sy,W,H,-width*ax,-height*ay,width,height,.08*Math.sin(pos*.22));
    ctx.restore();
  }
  if(f<=.5){paint(i,1);if(f>0)paint(i+1,f)}
  else{paint(i+1,1);if(f<1)paint(i,1-f)}
}
