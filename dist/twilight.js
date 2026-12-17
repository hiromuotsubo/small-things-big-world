function sunset(p,still){
  const U=unit(),dusk=ease(.18,.95,p),press=ease(.06,.57,p),exit=ease(.57,.91,p);
  const {y,H}=photo('sea',still?1:1+.095*p,.55,.742);
  const sea=y+.742*H,cx=w*.481;
  ctx.save();
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=dusk;
  ctx.fillStyle=gradient(0,0,0,h,'#7a538d','#e26141','#ff9935','#ff913b','#7b415c');
  ctx.fillRect(0,0,w,h);ctx.restore();
  const sunY=sea+U*(.03-.14*(1-dusk)),R=.091*U*dusk;
  if(R>0){
    ctx.save();ctx.globalCompositeOperation='screen';
    const glow=ctx.createRadialGradient(cx,sunY,0,cx,sunY,U*.68);
    glow.addColorStop(0,'#ffb526');glow.addColorStop(.32,'#ff660b80');glow.addColorStop(1,'#ff4d0000');
    ctx.fillStyle=glow;ctx.globalAlpha=dusk;ctx.fillRect(0,0,w,h);
    ctx.beginPath();ctx.rect(0,0,w,sea);ctx.clip();
    dot(cx,sunY,R,'#fff6b1');ctx.restore();
  }
  ctx.save();
  for(let i=0;i<560;i++){
    const [a,b,c,d]=dust[i];
    ctx.fillStyle='#ffe59d';ctx.globalAlpha=dusk*(1-a)*.85;
    ctx.fillRect(cx+(b-.5)*U*(.055+.54*a+.02*Math.sin(p*23+c)),sea+(h-sea)*a*a,U*.052*c,U*.003*d);
  }
  ctx.restore();
  const B=U*(.445-.095*press+.016*Math.sin(24*p)),Y=h*.298-h*.62*exit;
  const length=sea-h*.298;
  ctx.save();
  for(let i=0;i<96;i++){
    const [a,b,c,d]=dust[i],age=(p-.065-a*.462)/(.208+.087*c);
    if(age<0||age>1.18)continue;
    const t=Math.min(1,age);
    const x=cx+U*(b-.5)*(.173+.135*t)+.012*U*Math.sin(a*17);
    const r=U*(.0016+d**3*.008);
    if(age<1){
      const v=h*.298+length*t*t;
      ctx.fillStyle='#ffa017';ctx.beginPath();ctx.ellipse(x,v,r,r*(1.7+t),0,0,TAU);ctx.fill();
      dot(x-r*.27,v-r*.5,r*.44,'#fff3ba');
    }else{
      ctx.globalAlpha=clamp((1.18-age)/.18);
      ctx.strokeStyle='#fff5c8';ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(x,sea+U*.016*b,U*(age-1)*.33,U*(age-1)*.048,0,0,TAU);ctx.stroke();
      ctx.globalAlpha=1;
    }
  }
  ctx.restore();
  prop('mandarin',cx,Y,B,-.074+.162*press,.5,.871,1+.089*press);
  ctx.save();ctx.globalAlpha=.54*ease(.86,1,p);ctx.fillStyle='#211137';ctx.fillRect(0,0,w,h);ctx.restore();
}

// Both handles pivot around the same rivet, closing opposite jaws.
function pressPunch(x,y,L,pressure){
  ctx.save();ctx.translate(x,y);ctx.scale(L,L);
  ctx.translate(.266,.022);
  for(const side of [-1,1]){
    ctx.save();ctx.rotate(side*.067*pressure);
    ctx.beginPath();
    ctx.rect(-.45,0,.45,side*.5);
    ctx.rect(0,0,.7,-side*.5);
    ctx.clip();
    prop('punch',0,0,1,0,.35,.55);ctx.restore();
  }
  ctx.save();ctx.beginPath();ctx.arc(0,0,.074,0,TAU);ctx.clip();
  prop('punch',0,0,1,0,.35,.55);ctx.restore();ctx.restore();
}
function stars(p,still){
  const sky=[[.15,.39],[.27,.226],[.382,.434],[.283,.603],[.51,.561],
    [.605,.29],[.48,.155],[.698,.194],[.837,.408],[.719,.542],[.62,.46]];
  const U=unit(),steps=sky.length,cycle=p*steps,exit=ease(.948,1,p);
  photo('night',still?1:1+.08*exit,.676,.75);
  const position=i=>[w*sky[i][0],h*sky[i][1]];
  const step=Math.min(steps-1,Math.floor(cycle)),f=cycle-step;
  const [A,B]=position(step),[C,D]=position(Math.min(step+1,steps-1));
  const travel=ease(.45,1,f),x=A+(C-A)*travel,y=B+(D-B)*travel;
  const pressure=ease(0,.26,f)*(1-ease(.29,.47,f));
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<steps;i++){
    const [X,Y]=position(i),time=cycle-i-.22;
    if(time<=0)continue;
    const burst=ease(0,.18,time),size=U*(.009-.006*ease(.26,2,time))*burst*(.61+rand(i+8)*.81);
    const light=ctx.createRadialGradient(X,Y,0,X,Y,size*5);
    light.addColorStop(0,'#fff9ce');light.addColorStop(.16,'#ffd672aa');light.addColorStop(1,'#f19d3000');
    dot(X,Y,size*5,light);dot(X,Y,size,'#fffdea');
    for(let j=0;j<135;j++){
      const [a,b,c,d]=dust[i*142+j],t=ease(0,1.6,time-b*.34);
      const tx=X+(w*a-X)*t,ty=Y+(h*.79*b-Y)*t;
      ctx.globalAlpha=t*(.37+.61*c);
      dot(tx,ty,U*(.00058+.00216*d*d),'#ffeacc');
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  for(let i=0;i<steps;i++){
    const [X,Y]=position(i),t=(cycle-i-.23)/1.78;
    if(t<0||t>1)continue;
    ctx.save();ctx.translate(X+U*.08*Math.sin(t*9),Y+h*.93*t*t);
    ctx.rotate(t*7);ctx.scale(1,.08+.9*Math.abs(Math.cos(t*16)));
    dot(0,0,U*.014,'#b7a16b');dot(0,-1,U*.0132,'#19326a');ctx.restore();
  }
  pressPunch(x+exit*w,y-exit*h*.32,U*.48,pressure);
}
