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
    if(id===3)stairs(1,false,false);else drawScene(id,1,false);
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
function paperEdge(next,t){
  const edge=curve(a=>{
    const grain=rand(Math.floor(a*280))*h*.009+.005*h*Math.sin(46*a);
    return [a*w,h*(1.43*t-.18-.174*a)+grain];
  },0,1,280);
  edge.lineTo(w,-16);edge.lineTo(0,-16);
  ctx.save();ctx.globalAlpha=ease(0,.07,t)*(1-ease(.93,1,t));ctx.shadowColor='#3928148c';ctx.shadowBlur=18*dpr;
  trace(edge,7,'#f5dfc2');ctx.restore();
  ctx.clip(edge);
  showView(next,1+.21*(1-t),.54,.93);
  // Fibres at the tear have a short shadow inside the newly exposed layer.
  const alpha=Math.sin(Math.PI*t);
  if(alpha>0){
    ctx.globalAlpha=.37*alpha;
    trace(edge,18,'#613a1680');trace(edge,6,'#fff3d8');
  }
}
// Push through the hole under the traveller. On narrow screens the
// near edge of the cheese is cropped, so use the smaller right-hand eye.
function cheeseWindow(width,height){
  const size=Math.max(.45*width,.594*height);
  const near=.42*width-.285*size;
  return near>.115*width?[near,.515*height+.211*size,.122*size]:
    [.42*width-.067*size,.515*height+.426*size,.058*size];
}
// Carry the climbers' pennant over the paper edge to the red tape mark.
// Both attachment points use the same crop as the adjoining scenes.
function carryFlag(t,amount,peak){
  const a=stageFrame('carton',.53,1.045,1),b=stageFrame('bare',.99);
  const x0=(a.x+801*a.W/1672-.515*w)*(1+.52*amount)+.515*w;
  const y0=(a.y+96*a.H/941-.14*h)*(1+.52*amount)+.14*h;
  const x1=b.x+1462*b.W/1672,y1=b.y+36*b.H/941;
  const zoom=.21*(1-amount),u=ease(.19,.89,t);
  const x=x0+(x1+(x1-.54*w)*zoom-x0)*u-peak*.07*w;
  const y=y0+(y1+(y1-.93*h)*zoom-y0)*u+peak*h*.136;
  const k=a.W/1672*(1+.84*peak-.76*u);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.1+1.64*u+.16*Math.sin(13*t)*peak);
  ctx.scale(k,k);ctx.globalAlpha=1-ease(.81,.9,t);
  pennant(1+.42*t,1);ctx.restore();
}
// Follow a feature through a change of scale, staying inside the photograph.
function trackView(image,ax,ay,cx,cy,k){
  const x=Math.max(w*(1-k),Math.min(0,cx-k*ax));
  const y=Math.max(h*(1-k),Math.min(0,cy-k*ay));
  ctx.drawImage(image,x,y,w*k,h*k);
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
      // The mound breaks into a foreground shower. The last flecks turn
      // warm as they fall onto the traveller's toast.
      const snow=stageFrame('slope',.134,1.059);
      const x=Math.min(.84,(snow.x+412*snow.W/836)/w);
      const y=clamp((snow.y+383*snow.H/470.5)/h);
      const melt=ease(.28,.68,t),pass=ease(0,.76,t);
      if(melt<1)trackView(from,w*x,h*y,w*(x+(.55-x)*pass),h*(y+(.62-y)*pass),1+3.1*pass);
      if(melt>0){
        ctx.globalAlpha=melt;showView(to,1+.77*(1-ease(.24,1,t)),.64,.803);
        ctx.globalAlpha=1;
      }
      const powder=Math.sin(Math.PI*ease(.09,.89,t));
      ctx.globalAlpha=.68*powder**2;
      ctx.fillStyle=gradient(0,0,0,h,'#d5edf8','#fffefa','#fff3d5');
      ctx.fillRect(0,0,w,h);
      for(let i=0;i<132;i++){
        const [a,b,c,d]=dust[i],z=d*d;
        const u=a+.14*(a-.5)*pass+.025*Math.sin(b*23+5*t);
        const v=wrap(b+.29*amount+.34*z*amount,1.2)-.1;
        ctx.globalAlpha=powder*(.38+.52*c);
        dot(w*u,h*v,.4+U*(.002+.014*z*z),t>.46+.22*c?'#ffe8a6':'#fff');
      }
      break;
    }
    case 2:{
      const [cx,cy,r]=cheeseWindow(w,h);
      const zoom=1+2.25*amount;
      const x=cx+Math.min((w*.47-cx)*amount,cx*(zoom-1));
      const y=cy+(h*.55-cy)*amount;
      ctx.drawImage(from,x-zoom*cx,y-zoom*cy,w*zoom,h*zoom);
      const birth=ease(.08,.41,t),open=ease(.32,1,t);
      if(birth<=0)break;
      const radius=r*zoom*birth+Math.hypot(w,h)*open**1.91;
      const hole=curve(f=>{
        const a=f*TAU,d=radius*(1+.034*Math.cos(3*a)+.019*Math.sin(5*a));
        return [x+d*Math.cos(a),y+.924*d*Math.sin(a)];
      },0,1,96);
      hole.closePath();
      ctx.clip(hole);
      showView(to,1+.37*(1-amount),.47,.86);
      const shade=ctx.createRadialGradient(x,y,0,x,y,radius);
      shade.addColorStop(0,'#4c260000');shade.addColorStop(.61,'#54290019');shade.addColorStop(1,'#371200da');
      ctx.globalAlpha=1-open;ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
      break;
    }
    case 3:
      showView(from,1+.52*amount,.515,.14);
      ctx.save();paperEdge(to,amount);ctx.restore();
      for(let j=0;j<81;j++){
        const [a,b,c,d]=dust[j];
        const y=h*(1.43*amount-.18-.174*a);
        ctx.save();ctx.translate(w*a+U*(b-.5)*.054*peak,y+U*(c-.4)*peak*.195);
        ctx.rotate(j+amount*9);ctx.globalAlpha=peak*.88;
        ctx.fillStyle=d>.5?'#e7bd8b':'#ffe9c7';ctx.fillRect(0,0,U*.018*c,U*.005);
        ctx.restore();
      }
      carryFlag(t,amount,peak);
      break;
    case 4:{
      // A maple leaf drifts across the hill. The edge of the next scene
      // travels with it, without changing the viewing distance.
      showView(from);
      const edge=x=>h*(1.52*amount-.26+.14*Math.sin(4*x+amount*2));
      const path=curve(x=>[w*x,edge(x)+U*peak*(.019*Math.sin(x*55)+.009*Math.sin(x*122))],0,1,175);
      path.lineTo(w,0);path.lineTo(0,0);path.closePath();
      ctx.save();ctx.clip(path);showView(to);ctx.restore();
      for(let i=0;i<33;i++){
        const [a,b,c,d]=dust[i],x=a+.12*peak*Math.sin(t*4+b*6);
        const width=U*(.035+.115*c)*peak;
        prop('maple',w*x,edge(x)+U*(d-.5)*.31,width,b*6+t*(2+c*4),.5,.5,.68+.3*Math.sin(i+t*6));
      }
      // A single leaf rises in the van's wake and leads the eye to the blade.
      const lift=ease(0,.74,t);
      prop('maple',w*(.32+.41*lift-.18*peak),h*(.795-.42*lift-.27*peak),
        U*.158*peak,amount*5.6,.48,.52,.35+.65*Math.abs(Math.cos(6*t)));
      break;
    }
    case 5:{
      showView(from,1+amount*.49,.27,.72);
      ctx.save();
      const canopy=curve(x=>[w*x,h*(1.38*amount-.19+.12*Math.sin(4*x)+.031*Math.cos(x*12))]);
      canopy.lineTo(w,0);canopy.lineTo(0,0);canopy.closePath();ctx.clip(canopy);
      showView(to,1+.14*(1-amount),.45,.7);ctx.restore();
      // Catch the colour of the chocolate as each curled leaf passes edge-on.
      for(let i=0;i<31;i++){
        const [a,b,c,d]=dust[i],f=clamp((t-a*.26)/.74);
        if(f<=0||f>=1)continue;
        const arc=Math.sin(Math.PI*f);
        const x=w*(.08+b*.78+(.51-b)*.57*f+.15*arc*Math.sin(f*5+i));
        const y=h*(.87+.17*c-f*(.59+.18*d)-.39*arc*d);
        const L=U*(.038+.116*c*c)*arc;
        const curl=ease(.34,.69,f);
        ctx.globalAlpha=1-curl;
        prop('leaf',x,y,L,f*6+i,.5,.5,1-.88*curl);
        ctx.globalAlpha=1;
        if(curl>0)shaving(x,y,L*(.95-.36*curl),f*6+i,curl);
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
      // One last banking turn casts a shadow across the pull. Its tip
      // catches the sun as the bird disappears over the upper bank.
      for(const [delay,duration,start,drift,arc,size] of [
        [0,.62,.13,.46,.08,.074],[.086,.73,.69,.25,-.12,.099],[.19,.81,.27,.23,.33,.176]]){
        const f=clamp((t-delay)/duration);
        if(f<=0||f>=1)continue;
        const x=w*(start+drift*f+arc*Math.sin(Math.PI*f)),y=h*(1.06-1.17*f);
        const L=U*size*Math.sin(Math.PI*f)**.55;
        shade(x+L*.17,y+L*.26,.53*L,.18*L,.3,.41*ease(-.06,.1,y/h-1+amount));
        swallow(x,y,L,21*f,Math.atan2(-1.17*h,w*(drift+arc*Math.PI*Math.cos(Math.PI*f))),
          1,ease(.34,.69,f),Math.sin(6*f+delay*8));
      }
      if(t>.76){
        const r=Math.min(w,h)*.032,gap=Math.min(Math.max(w/.77,h*1672/941)*.113,w*.233);
        const y=h*(1-amount-.085*peak)+(sliderY(0,gap,r)+2*r)*(1+.085*peak);
        ctx.globalAlpha=Math.sin(Math.PI*(t-.76)/.24)**2;
        glow(w*.5,y,2.8*r,'#fff6ca');ctx.globalAlpha=1;
      }
      break;
    case 7:{
      // The boat's wake breaks the canal banks first at the waterline.
      // The circles carry into the same surface that receives the juice.
      const zoom=1+amount*1.23;
      showView(from,zoom,.5,.8);
      const phase=ease(.06,.95,t);
      const x=w*(.5-.018*phase),y=.8*h+(.049*U-.07*h)*phase;
      const rx=amount*w*.78,ry=amount*h*(.26+.93*phase);
      const ring=curve(a=>[x+rx*Math.cos(a)*(1+peak*.013*Math.sin(29*a+t*18)),
        y+ry*Math.sin(a)+peak*U*.008*Math.cos(19*a-t*13)],0,TAU,240);
      ring.closePath();
      trace(ring,.7+U*.007*peak,'rgba(220,255,252,'+peak+')');
      ctx.clip(ring);
      showView(to,1+.12*(1-amount),.482,.78);
      ripples(x,y,.102+.304*t,U);
      break;
    }
    case 8:{
      // Pan along the headland, matching the day and night beacons before dusk.
      const W=Math.max(w,h*1672/941),H=W*941/1672;
      const lamp=(w-W)*.676+.6715*W,level=(h-H)*.75+H*.658;
      const dayX=w*.858,dayY=h*.73-.095*H*1.046;
      const pan=ease(0,.505,t);
      // Move the day lamp onto the night one, leaving enough bleed on all sides.
      const dx=lamp-dayX,dy=level-dayY;
      const zoom=1+pan*Math.max(.45,-dx/(w-dayX),dy/Math.max(1,dayY),-dy/(h-dayY));
      ctx.drawImage(from,dayX*(1-zoom)+pan*dx,dayY*(1-zoom)+pan*dy,w*zoom,h*zoom);
      ctx.fillStyle=gradient(0,0,0,h,'#0b1346','#322668b0','#561042');
      ctx.globalAlpha=.89*peak;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
      cross(.445,.905);
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=peak*ease(.41,.77,t);
      glow(lamp,level,U*.064,'#ffbf65');ctx.restore();
      // Keep the horizon legible while its warm reflection cools.
      const y=(h-H)*.75+H*.86;
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=peak**2*.44;
      ctx.translate(lamp,y);ctx.scale(1,.055);glow(0,0,w*.79,'#ff9759');ctx.restore();
      break;
    }
    case 9:{
      const [x,y]=starPosition(7,w,h);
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
