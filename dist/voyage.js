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
// The browned edge at the top of the toast becomes the exposed fluting.
// Keep the top contours together through the change of texture.
function crustFrame(width,height,t){
  const bread=Math.max(width*.64,height*1.18);
  const edge=height*.803+bread*1.08*(16/1550-.119*298/1550);
  const push=ease(0,.64,t),pull=ease(.42,1,t);
  const rim=height*(.275-.044*ease(.34,.69,t));
  const zoom=1+push*((height-rim)/(height-edge)-1);
  return {zoom,y:height-(height-edge)*zoom,k:1+.62*(1-pull),pull};
}
function fromToast(from,to,t){
  const {zoom,y,k,pull}=crustFrame(w,h,t);
  const sky=stageFrame('carton',.307+.072*ease(1,.55,w/h));
  const lip=sky.y+164*sky.H/941;
  const mix=ease(.385,.67,t);
  if(mix<1){
    showView(from,zoom,.92,1);
    // At close range sample the original crust, not a magnified phone crop.
    if(t>.22){
      const W=Math.max(w*.64,h*1.18)*zoom;
      ctx.globalAlpha=ease(.22,.36,t);
      prop('toast',w*(.92-.39*zoom),h*(1-.197*zoom),W,0,.009,.119,1.08);
      ctx.globalAlpha=1;
    }
  }
  if(mix>0){
    const top=y+(lip-y)*pull-k*lip;
    ctx.globalAlpha=mix;
    if(top>0){
      ctx.fillStyle='rgb('+backdrops.carton+')';ctx.fillRect(0,0,w,Math.round(top));
    }
    // Avoid a double blend along the edge of the portrait overscan.
    ctx.drawImage(to,w*.48*(1-k),top>0?Math.round(top):top,w*k,h*k);
  }
}
// Fly forward between the banks until only water remains. Pull back from
// the same patch of blue-green sea, then let the horizon enter from above.
function waterFrame(width,height,t){
  const gap=Math.min(Math.max(width/.77,height*1672/941)*.113,width*.233);
  const dive=ease(0,.56,t),rise=ease(.46,1,t);
  const magnify=width/(2*(gap-.052*Math.min(width,height)));
  return {canal:1+(magnify-1)*dive,sea:1+5.2*(1-rise),mix:ease(.39,.55,t)};
}
function intoSea(from,to,t,U){
  const {canal,sea,mix}=waterFrame(w,h,t);
  if(mix<1)showView(from,canal,.5,.535);
  if(mix>0){
    ctx.globalAlpha=mix;
    // Re-project the original sea while the camera is close. At normal
    // distance hand over to the full view, including fruit and reflections.
    if(sea>2.6){
      const W=Math.max(w,h*1672/941),H=W*941/1672;
      ctx.drawImage(art.blue,(w-W)*.485*sea+w*.482*(1-sea),
        (h-H)*.73*sea+h*.884*(1-sea),W*sea,H*sea);
    }
    const full=ease(3.5,2.6,sea);
    if(full>0){ctx.globalAlpha=full;showView(to,sea,.482,.884)}
    ctx.globalAlpha=1;
  }
  // Keep the first ripple on the stern, then let it drift astern
  // and flatten in perspective as the camera looks out to sea.
  const wake=ease(0,.78,t);
  const x=w*(.5-.018*wake);
  const stern=.8*h-.048*Math.min(w,h);
  const y=stern+(.73*h+.049*U-stern)*wake;
  const size=Math.min(w,h*1.14)*(1+.22*Math.sin(Math.PI*t));
  ripples(x,y,.116+.275*t,size,1-wake);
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
function harbourTurn(from,to,t){
  // Follow the terracotta roof toward the villa on the left bank.
  const {x:ax,y:ay}=harbourFrame(w,h,1,false);
  const C=Math.max(w/.77,h*1672/941),D=C*941/1672;
  const gap=Math.min(C*.113,w*.233),narrow=ease(1.45,.78,w/h);
  const bx=.5*w-.22*gap-C*(.387-.226);
  const by=(h-D)*.5+D*.283;
  const q=ease(.12,.79,t),blend=ease(.44,.56,t);
  const x=ax+(bx-ax)*q;
  const y=ay+(by-ay)*q+.11*h*Math.sin(Math.PI*q)*(1-narrow);
  if(blend<1)trackView(from,ax,ay,x,y,1+2.55*ease(0,.64,t));
  if(blend>0){
    const k=1+.93*(1-ease(.34,1,t));
    const left=x-k*bx,top=Math.max(h*(1-k),Math.min(0,y-k*by));
    ctx.globalAlpha=blend;
    if(left>0){
      // On phones the roof extends past the left of the captured frame.
      // Continue that bank from the uncropped photograph until the pan ends.
      const edge=Math.round(left*dpr)/dpr;
      const sx=.387-(.5*w-.22*gap)/C;
      const image=art.canal;
      if(edge>0)ctx.drawImage(image,(sx-edge/(C*k))*image.width,0,
        edge/(C*k)*image.width,image.height,0,top+(h-D)*.5*k,edge,D*k);
      ctx.drawImage(to,edge,top,w*k,h*k);
    }else trackView(to,bx,by,x,y,k);
    ctx.globalAlpha=1;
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
    case 2:
      fromToast(from,to,t);
      break;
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
      // Pick up a real leaf at the rear wheel. Its surface passes in
      // front of the lens and hides the change from hill to worktop.
      const van=drivePose(1),follow=clamp((van.x/1672-.5)*1.78+.5);
      const road=stageFrame('bare',.252+.682*follow,1.021,ease(.16,.77,van.u));
      const press=stageFrame('brass',.79);
      const u=ease(0,.5,t),v=ease(.5,1,t);
      const x0=road.x+(van.x+51)*road.W/1672,y0=road.y+van.y*road.H/941;
      const x1=press.x+999*press.W/1672,y1=press.y+506*press.H/941;
      if(t<.54)showView(from,1+.17*u,x0/w,y0/h);
      cross(.46,.54,1+.19*(1-v),x1/w,y1/h);
      const x=x0+(.5*w-x0)*u+(x1-.5*w)*v;
      const y=y0+(.5*h-y0)*u+(y1-.5*h)*v-.19*U*Math.sin(TAU*t);
      const L=U*.16*peak+2.24*Math.hypot(w,h)*peak**4;
      if(L>.01)prop('maple',x,y,L,-1.4+amount*3.5,.5,.53,1-.38*Math.sin(TAU*amount)**2);
      break;
    }
    case 5:{
      // Register the long polished edge of the sharpener with the grater.
      const plate=stageFrame('brass',.44+.49*ease(.97,.59,w/h),1.052);
      const ax=plate.x+1085*plate.W/1672,ay=plate.y+433*plate.H/941;
      const bx=.51*w-.045*U,by=.293*h+.024*U;
      const focus=ease(.09,.86,t),blend=ease(.438,.562,t);
      const cx=ax+(bx-ax)*focus,cy=ay+(by-ay)*focus;
      if(blend<1)trackView(from,ax,ay,cx,cy,1+1.25*ease(0,.68,t));
      if(blend>0){
        ctx.globalAlpha=blend;
        trackView(to,bx,by,cx,cy,1+2.44*(1-ease(.31,1,t)));
        ctx.globalAlpha=1;
      }
      const flare=Math.sin(Math.PI*ease(.26,.71,t))**2;
      if(flare>0){
        ctx.save();ctx.translate(cx,cy);ctx.rotate(-.28);
        ctx.globalCompositeOperation='screen';ctx.globalAlpha=flare*.78;
        glow(0,0,U*.44,'#fff6d9');ctx.scale(1,.086);glow(0,0,U*.72,'#ffefc6');
        ctx.restore();
      }
      // A few loose leaves turn edge-on and curl into the first shavings.
      for(let i=0;i<8;i++){
        const [a,b,c,d]=dust[120+i],f=clamp((t-.22*a)/.78);
        if(f<=0||f>=1)continue;
        const curl=ease(.41,.64,f),arc=Math.sin(Math.PI*f);
        const x=w*b*(1-f)+bx*f+U*arc*(c-.5)*.44;
        const y=h*(.86+.12*d)*(1-f)+by*f-U*arc*(.14+.23*a);
        const L=U*(.056+.106*c*c)*arc;
        ctx.globalAlpha=1-curl;prop('leaf',x,y,L,f*5+i,.5,.5,1-.91*curl);
        ctx.globalAlpha=1;
        if(curl>0)shaving(x,y,L*(.97-.51*curl),f*5+i,curl);
      }
      break;
    }
    case 6:
      harbourTurn(from,to,t);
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
        const y=sliderY(0,gap,r)+2*r;
        ctx.globalAlpha=Math.sin(Math.PI*(t-.76)/.24)**2;
        glow(w*.5,y,2.8*r,'#fff6ca');ctx.globalAlpha=1;
      }
      break;
    case 7:
      intoSea(from,to,t,U);
      break;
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
