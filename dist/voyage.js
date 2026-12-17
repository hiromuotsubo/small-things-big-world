// The view changes only with distance. The near plane can bank independently
// of the far plane. The returning outside camera follows the same timeline.
const rides={
  1:[.405,.486,.58,.656],
  4:[.688,.793,1,1],
  8:[.794,.871,1,1]
};
function lens(id,p){
  const [a,b,c,d]=rides[id];
  return {amount:ease(a,b,p)*(d===c?1:1-ease(c,d,p)),time:clamp((p-a)/(d-a))};
}
function nearSpray(t,sign){
  const u=unit();
  ctx.save();
  for(let i=0;i<168;i++){
    const [a,b,c,d]=dust[i],z=wrap(a+1.64*t);
    const side=i%2?-1:1;
    ctx.globalAlpha=(.23+.61*d)*Math.sin(z*Math.PI);
    const x=w*(.5+side*(.052+.73*z)*b)+sign*.045*u;
    const y=h*(.68+.34*z)-u*.27*c*z;
    dot(x,y,u*(.0006+.007*z*z*d),'#fffeef');
  }
  ctx.restore();
}
function ride(id,t,withLeaf=true){
  const u=unit(),turn=Math.sin(t*TAU-.4);
  ctx.save();
  if(id===1||id===8){
    const sea=id===8;
    const bank=sea?.068*turn:-.12*turn+.19*ease(.61,1,t);
    ctx.translate(w/2,h/2);ctx.rotate(bank);ctx.translate(-w/2,-h/2);
    photo(sea?'barrel':'downhill',1+Math.abs(Math.sin(bank))*Math.max(w/h,h/w)+
      .06+(sea?.24:.39)*t,(sea?.423:.52)+.052*turn,sea?.512:.46);
    ctx.restore();
    const B=Math.min(.38*w,u*(sea?.36:.334));
    const y=h+.014*u;
    const x=w*(.5+(sea?-.069:.072)*turn);
    shade(x,y,B*1.05,B*.62,bank,.4);
    prop(sea?'nose':'board',x,y,B,turn*(sea?-.23:.34),.5,.93);
    nearSpray(t,turn);
    return;
  }
  if(id===4){
    const dashWidth=Math.max(w*1.06,Math.min(h*1.6,w*2.54));
    const shift=.061*turn;
    // Advance along the surface faster than the distant hills. Use the
    // same projection either side of the horizon so no road seams appear.
    const W=Math.max(w,h*1.78)*(1.11+.27*t),H=W/1.78;
    const X=w*.5-W*(.503+t*.035+shift*.24),Y=h*.405-H*.437;
    ctx.drawImage(art.drive,X,Y,W,H);
    const horizon=Y+H*.483;
    for(let j=0;j<36;j++){
      const d=j/36,z=(j+1)/36,offset=(H*.517);
      const depth=v=>v/(1+.91*t*v);
      ctx.drawImage(art.drive,0,467*(.483+.517*depth(d)),832,
        467*.517*(depth(z)-depth(d))+.54,X,horizon+offset*d,W,offset/36+1);
    }
    prop('dash',w*.5+u*shift*.12,h+.094*u+u*.004*Math.sin(14*t),dashWidth,
      -.009*turn,w<h?.324:.491,1);
    if(withLeaf&&t>.64){
      const a=ease(.64,1,t);
      prop('maple',w*(.25+.41*a),h*(-.2+.49*a),u*(.06+.183*a),t*5.1);
    }
  }
  ctx.restore();
}
let viewBuffer;
function drawScene(id,p,still){
  const draw=collection[id][1];
  if(still||!rides[id])return draw(p,still);
  const {amount,time}=lens(id,p);
  if(amount<=0)return draw(p,false);
  if(amount>=1)return ride(id,time);
  draw(p,false);
  viewBuffer??=document.createElement('canvas');
  capture(viewBuffer);
  ride(id,time);
  const [x,y]=id===1?[.36,.76]:id===4?[.51,.73]:[.63,.64];
  // Look through a circular opening rather than ghosting two riders.
  // Match the period in the title and the last punched hole.
  ctx.save();
  const X=w*(x+(.5-x)*amount),Y=h*(y+(.5-y)*amount);
  const radius=amount*Math.hypot(w,h)*.59;
  const windowPath=new Path2D();
  windowPath.rect(-1,-1,w+2,h+2);
  windowPath.arc(X,Y,radius,0,TAU);
  ctx.clip(windowPath,'evenodd');
  showView(viewBuffer,1+.62*amount,x,y);
  ctx.strokeStyle='rgba(255,250,231,'+Math.sin(amount*Math.PI)*.95+')';
  ctx.lineWidth=unit()*.017;ctx.beginPath();ctx.arc(X,Y,radius,0,TAU);ctx.stroke();
  ctx.restore();
}
function capture(image){
  if(image.width!==canvas.width||image.height!==canvas.height){
    image.width=canvas.width;image.height=canvas.height;
  }
  image.getContext('2d',{alpha:false}).drawImage(canvas,0,0);
}
function showView(image,k=1,x=.5,y=.5){
  ctx.drawImage(image,w*x*(1-k),h*y*(1-k),w*k,h*k);
}

// A join is a reversible camera move across two held moments. Reuse the
// two surfaces so moving one pixel does not redraw the entire diorama.
let plates;
function bookends(id){
  plates??=[document.createElement('canvas'),document.createElement('canvas')];
  if(plates.id!==id||plates[0].width!==canvas.width||plates[0].height!==canvas.height||
      plates.width!==w||plates.height!==h){
    if(id===4)ride(4,1,false);
    else drawScene(id,1,false);
    capture(plates[0]);
    drawScene(wrap(id+1,count),0,false);
    capture(plates[1]);
    plates.id=id;plates.width=w;plates.height=h;
  }
  return plates;
}
function glow(x,y,size,colour){
  const light=ctx.createRadialGradient(x,y,0,x,y,size);
  light.addColorStop(0,colour);light.addColorStop(1,'#fff0');
  dot(x,y,size,light);
}
function paperEdge(next,t,up){
  const edge=curve(a=>{
    const grain=rand(Math.floor(a*280))*h*.009+.005*h*Math.sin(46*a);
    return [a*w,h*(up?1.18-1.41*t-.146*a:1.43*t-.18-.174*a)+grain];
  },0,1,280);
  edge.lineTo(w,up?h+16:-16);edge.lineTo(0,up?h+16:-16);
  ctx.save();ctx.shadowColor='#3928148c';ctx.shadowBlur=18*dpr;
  trace(edge,7,'#f5dfc2');ctx.restore();
  ctx.clip(edge);
  showView(next,1+.21*(1-t),.54,up?.08:.93);
}
function passage(id,t){
  const [from,to]=bookends(id),U=unit(),amount=ease(0,1,t),peak=Math.sin(Math.PI*amount);
  const cross=(a,b,k=1,x=.5,y=.5)=>{
    ctx.save();ctx.globalAlpha=ease(a,b,t);showView(to,k,x,y);ctx.restore();
  };
  if(t<=0)return drawScene(id,1,false);
  if(t>=1)return drawScene(wrap(id+1,count),0,false);
  ctx.save();
  switch(id){
    case 0:{
      // Move in on the sugar dusting the summit.
      showView(from,1+1.5*amount,.71,.362);
      cross(.33,.68,1+.34*(1-amount),.48,.53);
      ctx.fillStyle='rgba(239,248,255,'+peak**3*.72+')';ctx.fillRect(0,0,w,h);
      for(let i=0;i<350;i++){
        const [a,b,c,d]=dust[i],depth=wrap(t*.85+d);
        ctx.globalAlpha=peak*(1-depth)*.92;
        dot((a*1.4-.2)*w-U*.25*t,(b*1.8-.4)*h+(t-.5)*h*.68,
          .5+U*c**4*(.006+.054*depth**2),'#fff');
      }
      break;
    }
    case 1:{
      // Follow the fallen rider downhill over the rounded lip of a drift.
      showView(to,1+.32*(1-amount),.64,.8);
      ctx.translate(0,-1.25*h*amount);
      const snow=curve(a=>[w*a,h*(1.005+.106*amount*(1+Math.sin(5*a+1)))]);
      snow.lineTo(w,0);snow.lineTo(0,0);snow.closePath();
      ctx.shadowColor='#5c503960';ctx.shadowBlur=dpr*12;
      ctx.fillStyle=gradient(0,h,0,h*1.21,'#cad7eb','#fbfdff');ctx.fill(snow);
      ctx.shadowColor='transparent';
      ctx.clip(snow);showView(from,1+.52*amount,.18,.78);
      ctx.fillStyle=gradient(0,h*.89,0,h,'#cad7eb00','#cad7eb');
      ctx.globalAlpha=ease(0,.24,t);ctx.fillRect(0,h*.89,w,h*.11+1);
      break;
    }
    case 2:case 3:
      showView(from,1+.52*amount,id===2?.337:.515,id===2?.48:.14);
      paperEdge(to,amount,id===2);
      break;
    case 4:{
      // Carry the very same leaf from the windscreen onto the sharpener.
      showView(from);
      cross(.29,.72,1+.34*(1-amount),.55,.52);
      const x=w*(.66-.21*amount),y=h*(.29+.44*amount);
      const width=U*(.243-.2*amount)+Math.max(w,h)*1.43*peak**3;
      ctx.globalAlpha=1-ease(.862,1,t);
      prop('maple',x,y,width,5.1+amount*2.31);
      break;
    }
    case 5:{
      showView(from,1+amount*.49,.27,.72);
      ctx.save();
      const canopy=curve(x=>[w*x,h*(1.38*amount-.19+.12*Math.sin(4*x)+.031*Math.cos(x*12))]);
      canopy.lineTo(w,0);canopy.lineTo(0,0);canopy.closePath();ctx.clip(canopy);
      showView(to,1+.14*(1-amount),.45,.7);ctx.restore();
      for(let i=0;i<38;i++){
        const [a,b,c,d]=dust[i],f=clamp((t-a*.33)/.65);
        const x=w*(.11+b*.58+.34*f),y=h*(.84+.19*c-f*(.55+.48*d));
        const L=U*(.021+.125*c*c)*Math.sin(Math.PI*f);
        if(L<.2)continue;
        const wings=ease(.31,.68,f);
        ctx.globalAlpha=1-wings;
        prop('leaf',x,y,L,f*6+i);
        ctx.globalAlpha=wings;
        swallow(x,y,L,f*17+a*6,-.79+.54*f,1);
      }
      break;
    }
    case 6:
      ctx.save();
      ctx.translate(0,-h*amount);showView(from,1+1.4*amount,.6,.78);
      ctx.restore();
      ctx.drawImage(to,0,h*(1-amount),w,h);
      ctx.fillStyle=gradient(0,h*(.8-amount),0,h*(1.2-amount),'#ffd9a600','#ffe5b4','#ffd9a600');
      ctx.globalAlpha=peak;ctx.fillRect(0,h*(.8-amount),w,h*.4);ctx.globalAlpha=1;
      for(let i=0;i<4;i++){
        const f=clamp(t*1.46-.142*i);
        if(f>0&&f<1)swallow(w*(.21+.57*f+.046*i),h*(.89-1.01*f),
          U*(.07+.031*i)*Math.sin(Math.PI*f),f*16,-1.04,1);
      }
      break;
    case 7:{
      showView(from,1+amount*2,.5,.57);
      const span=amount*(w*.53+h*.064);
      const ribbon=curve(a=>[w/2+span+peak*h*.034*Math.sin(6*a+6*t),h*a]);
      for(let i=60;i>=0;i--){
        ribbon.lineTo(w/2-span+peak*h*.032*Math.sin(7*i/60-8*t),h*i/60);
      }
      ribbon.closePath();
      trace(ribbon,1+U*.012*peak,'rgba(208,255,247,'+peak+')');
      ctx.clip(ribbon);showView(to,1+.3*(1-amount),.5,.76);
      break;
    }
    case 8:
      showView(from,1+amount*2.38,.42,.57);
      cross(.41,.93,1+.35*(1-amount),.44,.73);
      glow(w*.448,h*.52,Math.max(w,h)*peak*.83,'rgba(239,251,255,'+peak*.9+')');
      break;
    case 9:
      showView(from,1+.18*amount,.85,.74);
      ctx.fillStyle=gradient(0,0,0,h,'#0b1346','#322668b0','#561042');
      ctx.globalAlpha=.89*peak;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
      cross(.25,.937,1+.13*(1-amount),.66,.76);
      break;
    case 10:{
      const L=Math.min(.98*h,w*1.38),x=w*.484+L*.01,y=h*.419+L*.018;
      showView(from,1+amount*3,x/w,y/h);
      const r=Math.hypot(w,h)*.85*ease(.28,1,t)**2;
      glow(x,y,1+U*.62*peak,'rgba(255,251,222,'+peak+')');
      dot(x,y,r+.032*U*peak,'#fff9e8');
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();showView(to);
      break;
    }
  }
  ctx.restore();
}
