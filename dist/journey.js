function stairs(p,still){
  const U=unit(),progress=ease(0,.87,p),walk=ease(.08,1,p);
  const count=16;
  // The stairs climb away from the lens. Their pitch and width both diminish.
  const height=t=>h*(.821-.63*t+.102*t*t);
  const center=t=>w*.5+U*(.34*t-.17-.064*Math.sin(t*TAU));
  const half=t=>U*(.224-.112*t);
  const rip=(t,s)=>center(t)+s*half(t)+U*(.008*Math.sin(t*34+s)+.004*Math.cos(171*t)+.006*rand(Math.round(t*320)+s));
  const top=.099+progress*.996;
  photo('paper',1+.08*(still?0:walk));
  const hole=new Path2D();
  for(const side of [-1,1])for(let i=0;i<=450;i++){
    const t=side<0?-.35+i/300:top-i/300;
    if(t>top||t<-.35)break;
    hole.lineTo(rip(t,side),height(t));
  }
  hole.closePath();
  ctx.save();
  trace(hole,U*.012,'#cd9d69');trace(hole,U*.005,'#f4d29e');
  ctx.clip(hole);
  ctx.fillStyle='#573210';ctx.fillRect(0,0,w,h);
  for(let i=-5;i<count+3;i++){
    const t=i/count,y=height(t),Y=height(t+1/count),d=y-Y;
    const x=center(t)-half(t)*1.6,B=half(t)*3.3;
    ctx.drawImage(art.paper,120,100+i*16,810,110,x,Y,B,d+1);
    ctx.fillStyle=gradient(0,Y,0,y,'#381a06b5','#9f582017','#efba7e42','#ffdab1a8','#975320ec','#3a200ddd');
    ctx.fillRect(x,Y,B,d+1);
    ctx.fillStyle='#51280e95';
    for(let j=0;j<48;j++){
      ctx.beginPath();ctx.ellipse(x+B*j/48,y-d*.125,B/124,d*.091,0,0,TAU);ctx.fill();
    }
    ctx.fillStyle='#ffdda6aa';ctx.fillRect(x,y-d*.313,B,1);
  }
  for(const s of [-1,1]){
    const side=curve(t=>[rip(t,s),height(t)],-.35,top,180);
    ctx.shadowColor='#210d04';ctx.shadowBlur=.038*U*dpr;ctx.shadowOffsetX=U*dpr*.02;
    trace(side,U*.016,'#48260c96');
  }
  ctx.restore();
  const y=height(top),R=half(top);
  ctx.save();ctx.translate(center(top),y);ctx.rotate(-.057);
  const curl=curve(t=>[t*R,-R*(.19+.063*Math.cos(4*t))],-1.05,1.05);
  for(let i=100;i>=0;i--){
    const t=i/50-1;
    curl.lineTo(R*t,R*(.035*Math.sin(t*3)+.022*rand(i)));
  }
  curl.closePath();ctx.shadowColor='#220d0399';ctx.shadowBlur=.024*U*dpr;ctx.shadowOffsetY=.018*U*dpr;
  ctx.fillStyle=gradient(0,-R*.24,0,0,'#996339','#ffe0b0','#ebbe83','#985329','#603416');
  ctx.fill(curl);ctx.restore();
  ctx.save();
  for(let i=0;i<60;i++){
    const [a,b,c,d]=dust[i],f=(a+p*9)%1;
    ctx.globalAlpha=.8*(1-f)*Math.sin(progress*Math.PI);
    ctx.fillStyle=b>.5?'#f5d39e':'#794323';
    ctx.fillRect(center(top)+(b-.5)*R*2.38,y+U*f*f*c*.3,U*d*.012,U*.005);
  }
  ctx.restore();
  const phase=walk*count,step=(Math.floor(phase)+ease(.08,.94,phase%1))/count;
  const B=U*(.101-.046*step),x=center(step)+Math.sin(phase*Math.PI)*.064*B;
  const foot=height(step)-B*.1*Math.sin(phase*Math.PI)**2;
  shade(x+.24*B,foot-.08*B,B*.78,B*.26,-.36,.8);
  prop('hiker',x,foot,B,.045*Math.sin(phase*Math.PI),.5,.95);
}

function road(p,still){
  const U=unit(),laid=ease(.02,.88,p),drive=ease(.22,1,p);
  const base=photo('valley',still?1:1+.14*drive,.42+.21*drive);
  const y=base.y+base.H*.48;
  if(w/h<1.3){
    const rock=Math.max(w*.36,h*.65);
    prop("ledge",w*.205,y,rock,0,.955,.09);
    prop("ledge",w*.82,y,rock,0,.031,.14);
  }
  const front=w*(.24+laid*.84)+U*.15*laid;
  const thickness=.046*U;
  const sag=x=>y+U*.033*Math.sin(Math.PI*clamp((x/w-.31)/.41))*(.5+.5*drive);
  const path=curve(x=>[x,sag(x)],-w*.1,front);
  ctx.save();
  ctx.shadowColor='#160c05aa';ctx.shadowBlur=.024*U*dpr;ctx.shadowOffsetY=.02*U*dpr;
  trace(path,thickness*1.14,'#1e1511');ctx.shadowColor='transparent';
  trace(path,thickness,gradient(0,y-.022*U,0,y+.05*U,'#92908a','#474647','#373437','#181818'));
  ctx.setLineDash([.033*U,.022*U]);trace(path,.003*U,'#f3e2bc');ctx.restore();
  const radius=U*.161*Math.sqrt(1-.43*laid);
  const spin=(front-.24*w)*2/(U*.161+radius);
  shade(front,sag(front)-thickness*.4,radius,.026*U);
  prop('tape',front,sag(front)-radius-thickness*.38,2*radius,spin,.5,.5,.968);
  const x=w*(.099+.79*drive),B=Math.min(.149*U,.143*w);
  const pitch=Math.atan((sag(x+3)-sag(x-3))/6);
  const Y=sag(x)-.012*U;
  shade(x,Y,B*.67,B*.077,pitch,.94);
  ctx.save();ctx.translate(x,Y);ctx.rotate(pitch);
  prop('van',0,-.004*B*Math.sin(32*drive),B,0,.5,.987);
  // Each chrome hub turns through distance divided by wheel radius.
  for(const axle of [-.261,.254]){
    const a=(x-w*.099)/(.097*B);
    dot(B*(axle+.032*Math.cos(a)),B*(-.099+.032*Math.sin(a)),.009*B,'#fff6d6');
  }
  ctx.restore();
}

function autumn(p,still){
  const U=unit(),finish=ease(.68,1,p);
  const {y,H}=photo('forest',still?1:1+.08*p);
  ctx.save();
  ctx.globalCompositeOperation='color';
  ctx.globalAlpha=.94*ease(.08,.91,p);
  ctx.fillStyle=gradient(0,y+.216*H,0,y+.92*H,'#de670000','#eba117','#b83c0f','#ee7902','#a12d02');
  ctx.fillRect(0,0,w,h);
  ctx.restore();
  const x=w*.48+w*.69*finish, Y=.295*h-.61*h*finish;
  const L=U*.515;
  const angle=.035*Math.sin(32*p);
  prop('pencil',x,Y,L,angle,.295,.546);
  // A thin ribbon spirals out at the blade before individual leaves break free.
  ctx.save();
  const strip=t=>[x+U*(.052*Math.sin(12*t-17*p)*ease(0,.13,t)-.09*t),Y+U*(.194*t-.01)];
  for(let i=0;i<80;i++){
    const t=i/80,[X,A]=strip(t),[Z,B]=strip(t+.014);
    const depth=.5+.5*Math.cos(12*t-17*p);
    const band=U*(.012+.022*depth);
    ctx.fillStyle=gradient(X,A-band*.5,X,A+band*.5,'#a4150a',depth>.56?'#ffdf9c':'#bc652a','#f3a83c','#a6300f');
    ctx.beginPath();ctx.moveTo(X,A-band*.5);ctx.lineTo(Z,B-band*.5);
    ctx.lineTo(Z,B+band*.5);ctx.lineTo(X,A+band*.5);ctx.fill();
  }
  ctx.restore();
  for(let i=0;i<76;i++){
    const [a,b,c,d]=dust[i],birth=.74*a;
    const t=(p-birth)/(.29+c*.29);
    if(t<0||t>1)continue;
    const X=w*.48+U*(.058*Math.sin(12-17*birth)-.09)+t*(b-.5)*w*.89+U*.063*Math.sin(9*t+c*5)*t;
    const leafY=h*.295+U*.194+h*(t*.34+.27*t*t);
    ctx.save();ctx.globalAlpha=ease(0,.072,t)*(1-ease(.72,1,t));
    prop('leaf',X,leafY,U*(.021+.061*d),TAU*(t+b),.52,.52,.16+.84*Math.abs(Math.cos(11*t+b)));
    ctx.restore();
  }
  if(finish>0)prop('leaf',w*.46+U*.08*finish,h*(.35+.3*finish),U*.47*finish,finish*2.2);
}
