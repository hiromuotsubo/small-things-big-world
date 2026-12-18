// The model stays in view for the entire action, including both endpoints.
function drawScene(id,p,still){
  collection[id][1](p,still);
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
    drawScene(id,1,false);
    capture(plates[0]);
    if(id===0)ski(0,false,0);else drawScene(wrap(id+1,count),0,false);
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
  ctx.save();ctx.globalAlpha=ease(0,.07,t)*(1-ease(.93,1,t));ctx.shadowColor='#3928148c';ctx.shadowBlur=18*dpr;
  trace(edge,7,'#f5dfc2');ctx.restore();
  ctx.clip(edge);
  showView(next,1+.21*(1-t),.54,up?.08:.93);
  // Fibres at the tear have a short shadow inside the newly exposed layer.
  const alpha=Math.sin(Math.PI*t);
  if(alpha>0){
    ctx.globalAlpha=.37*alpha;
    trace(edge,18,'#613a1680');trace(edge,6,'#fff3d8');
  }
}
function passage(id,t){
  const amount=ease(0,1,t),peak=Math.sin(Math.PI*amount);
  const [from,to]=bookends(id),U=unit();
  const cross=(a,b,k=1,x=.5,y=.5)=>{
    ctx.save();ctx.globalAlpha=ease(a,b,t);showView(to,k,x,y);ctx.restore();
  };
  if(t<=0)return drawScene(id,1,false);
  if(t>=1)return drawScene(wrap(id+1,count),0,false);
  ctx.save();
  switch(id){
    case 0:{
      // Drift down the ridge, then let the glass enter a clear sky.
      // A slow layer of near snow survives both sides of the dissolve.
      const lift=ease(.08,.69,t),entry=ease(.48,1,t);
      if(entry>0)ski(0,false,entry);
      else showView(to);
      if(lift<1){
        ctx.globalAlpha=1-lift;
        showView(from,1+.84*ease(0,.84,t),.68,.62);
      }
      const drift=Math.sin(Math.PI*ease(.01,.89,t));
      const cy=h*(1.32-1.78*amount);
      ctx.fillStyle=gradient(0,cy-h*.58,0,cy+h*.58,'#edf6ff00','#e8f4ff','#f7fbff00');
      ctx.globalAlpha=.53*drift;
      ctx.fillRect(0,0,w,h);
      for(let i=0;i<245;i++){
        const [a,b,c,d]=dust[i],depth=c**3;
        const x=(a*1.56-.09-(.19+.39*depth)*amount)*w;
        const y=h*(b*1.65-.49+(.17+.45*depth)*amount);
        ctx.globalAlpha=drift*(.12+.68*d)*(1-.65*depth);
        dot(x,y,.42+U*(.002*c+.019*depth**4),'#fff');
      }
      break;
    }
    case 1:{
      // Follow the fallen rider downhill over the rounded lip of a drift.
      showView(to,1+.32*(1-amount),.64,.8);
      // A skirt of loose powder breaks up the edge of the receding bank.
      for(let i=0;i<145;i++){
        const [a,b,c,d]=dust[i];
        ctx.globalAlpha=peak*peak*(.12+.74*d);
        dot(a*w,h*(1.005+.106*amount*(1+Math.sin(5*a+1))-1.25*amount+.112*b*b*peak),
          .4+U*.011*c*c,'#f6fbff');
      }
      ctx.globalAlpha=1;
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
      ctx.save();paperEdge(to,amount,id===2);ctx.restore();
      for(let j=0;j<81;j++){
        const [a,b,c,d]=dust[j],up=id===2;
        const y=h*(up?1.18-1.41*amount-.146*a:1.43*amount-.18-.174*a);
        ctx.save();ctx.translate(w*a+U*(b-.5)*.054*peak,y+U*(c-.4)*peak*.195);
        ctx.rotate(j+amount*9);ctx.globalAlpha=peak*.88;
        ctx.fillStyle=d>.5?'#e7bd8b':'#ffe9c7';ctx.fillRect(0,0,U*.018*c,U*.005);
        ctx.restore();
      }
      break;
    case 4:{
      // A maple leaf drifts across the hill. The edge of the next scene
      // travels with it, without changing the viewing distance.
      showView(from);
      const edge=x=>h*(1.52*amount-.26+.14*Math.sin(4*x+amount*2));
      const path=curve(x=>[w*x,edge(x)+U*peak*(.019*Math.sin(x*55)+.009*Math.sin(x*122))],0,1,175);
      path.lineTo(w,0);path.lineTo(0,0);path.closePath();
      ctx.save();ctx.clip(path);showView(to);ctx.restore();
      for(let i=0;i<51;i++){
        const [a,b,c,d]=dust[i],x=a+.12*peak*Math.sin(t*4+b*6);
        const width=U*(.035+.115*c)*peak;
        prop('maple',w*x,edge(x)+U*(d-.5)*.31,width,b*6+t*(2+c*4),.5,.5,.68+.3*Math.sin(i+t*6));
      }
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
      // Follow the flock into the harbour. Feather the two views, without
      // exposing the old straight horizontal cut between roofs and water.
      ctx.drawImage(to,0,h*(1-amount)-.085*h*peak,w,h*(1+.085*peak));
      for(let i=0;i<13&&peak>.001;i++){
        const a=i/13,y=h*(1-amount-.085*peak+.085*peak*a);
        ctx.save();ctx.beginPath();ctx.rect(0,y,w,.085*h*peak/13+1);ctx.clip();
        ctx.globalAlpha=1-ease(0,1,a);ctx.translate(0,-h*amount);
        showView(from,1+1.4*amount,.6,.78);ctx.restore();
      }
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
      ctx.clip(ribbon);showView(to,1+.12*(1-amount),.5,.38);
      break;
    }
    case 8:
      showView(from,1+.18*amount,.85,.74);
      ctx.fillStyle=gradient(0,0,0,h,'#0b1346','#322668b0','#561042');
      ctx.globalAlpha=.89*peak;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
      cross(.26,.89,1+.11*(1-amount),.66,.76);
      // Keep the horizon legible while its warm reflection cools.
      const W=Math.max(w,h*1672/941),H=W*941/1672;
      const y=(h-H)*.75+H*.86;
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=peak**2*.44;
      ctx.translate(w*.67,y);ctx.scale(1,.055);glow(0,0,w*.79,'#ff9759');ctx.restore();
      break;
    case 9:{
      // A single belt star falls to the sieve. Keep both ends registered
      // to their props even when the mountain is cropped on a narrow phone.
      const L=Math.min(.98*h,w*1.38),x=w*.484+L*orion[7][0],y=h*.419+L*orion[7][1];
      const {tall,peakX,peakY,width}=mountainFrame(0,false);
      const sx=Math.min(peakX,w-.168*width),sy=peakY-h*(tall?.118:.088)+width*.018;
      const point=k=>[x+(sx-x)*k,y+(sy-y)*k-U*.174*4*k*(1-k)];
      const travel=ease(.035,.84,t),[X,Y]=point(travel);
      showView(from,1+.31*amount,x/w,y/h);
      cross(.27,.79,1+.14*(1-amount),sx/w,sy/h);
      const flare=Math.sin(Math.PI*ease(0,.88,t));
      ctx.globalCompositeOperation='screen';
      glow(X,Y,U*(.025+.28*flare),'rgba(255,187,92,'+flare+')');
      diffraction(X,Y,.118*U*flare,-.14+travel*.85,'#fffcec');
      ctx.globalCompositeOperation='source-over';
      for(let j=0;j<380;j++){
        const [a,b,c,d]=dust[j],age=clamp((t-.61-.14*a)/.25);
        const k=Math.max(0,travel-(1-age)*.49*b*b);
        const [u,v]=point(k);
        ctx.globalAlpha=peak*(.37+.62*c);
        dot(u+(d-.5)*U*(.075*b+.22*age),v+U*(.114*b*b*(c-.52)+.23*age*age),
          U*(.0008+.0031*c**4),'#fffdf3');
      }
      ctx.globalAlpha=peak;
      dot(X,Y,.012*U*peak,'#fffef2');
      break;
    }
  }
  ctx.restore();
}
