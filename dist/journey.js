function stairs(p,still){
  const open=ease(0,.76,p);
  stage('carton',.5,still?1:1+.045*p);
  // A continuous kraft liner recedes up the true corrugated cross-section.
  const y=998-1021*open;
  const edge=Y=>Math.max(332,878-Y*.558);
  if(y>941)ctx.drawImage(art.plain,0,0,1672,941);
  if(open<1){
    ctx.save();
    // Restrict the before plate to the torn swath, including the lifted top flap.
    const swath=new Path2D();
    swath.moveTo(745,-4);swath.lineTo(1230,-4);swath.lineTo(1248,262);
    swath.lineTo(1085,289);swath.lineTo(1036,946);swath.lineTo(302,946);
    swath.lineTo(753,155);swath.closePath();ctx.clip(swath);
    const peel=new Path2D();
    peel.moveTo(-10,-10);peel.lineTo(1680,-10);
    for(let i=165;i>=0;i--){
      peel.lineTo(i*10.2,y+rand(i)*13+6*Math.sin(i*.27));
    }
    peel.closePath();ctx.clip(peel);
    ctx.drawImage(art.plain,0,0,1672,941);

    ctx.restore();
    if(y>150){
      const a=edge(y),b=1008;
      ctx.save();ctx.globalAlpha=ease(150,235,y);
      const flap=curve(t=>[a+(b-a)*t,y+5+9*Math.sin(5*t)+6*rand(~~(90*t))]);
      flap.lineTo(b+3,y-28);flap.quadraticCurveTo((a+b)*.5,y-49,a+9,y-23);flap.closePath();
      ctx.shadowOffsetY=7;ctx.shadowBlur=11;ctx.shadowColor='#391606b0';
      ctx.fillStyle=gradient(0,y-38,0,y+11,'#b37b46','#f5d3a6','#dfb077','#986534');
      ctx.fill(flap);ctx.restore();
    }
  }
  const steps=[916,849,781,716,654,597,541,491,443,399,356,316,279,242,210,183];
  for(const [delay,side,scale] of [[0,.36,1],[.16,.69,.84],[.33,.44,.94]]){
    if(p<delay+.083)continue;
    const u=ease(delay+.083,1+delay*.31,p)*(15-delay*14),i=Math.min(14,Math.floor(u));
    const f=u-i,lift=Math.sin(Math.PI*f);
    const Y=steps[i]+(steps[i+1]-steps[i])*ease(.05,.95,f);
    const x=edge(Y)+(1000-edge(Y))*side+lift*3;
    const B=(74-.039*(920-Y))*scale;
    ctx.save();ctx.globalAlpha=ease(delay+.083,delay+.15,p);
    ground(x,Y,B*.66,-.17);
    if(side>.5)ctx.filter='hue-rotate(172deg) saturate(.65)';
    prop('hiker',x,Y-lift*7,B,.043*Math.sin(u*Math.PI),.5,.96);ctx.restore();
  }
  ctx.restore();
}

const routePoints=[[1260,416],[1212,450],[1110,464],[944,470],[825,480],[745,504],[725,529],
  [767,555],[893,587],[986,620],[1019,649],[1003,675],[926,707],[762,731],[574,752],
  [404,782],[263,837],[162,922],[93,1007]];
function bend(t){
  const k=clamp(t)*(routePoints.length-1),i=Math.min(routePoints.length-2,Math.floor(k)),f=k-i;
  return [0,1].map(j=>{
    const a=routePoints[Math.max(0,i-1)][j],b=routePoints[i][j],
      c=routePoints[i+1][j],d=routePoints[Math.min(routePoints.length-1,i+2)][j];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)));
  });
}
function road(p,still){
  const laid=ease(0,.79,p),drive=ease(.13,1,p);
  stage('bare',still?.58:.97-.81*drive,still?1:1+.021*drive);
  // Keep the sky and the hillside intact while uncovering the thin road band.
  ctx.drawImage(art.ribbon,0,0,1672,414,0,0,1672,414);
  ctx.save();
  const path=new Path2D();path.rect(1154,410,580,100);
  // Sweep an expanding footprint along the tape, keeping the shoulder shadows.
  for(let i=0;i<=260*laid;i++){
    const t=i/260,[x,y]=bend(t);
    const rx=93+39*ease(.16,.56,t)+153*ease(.69,1,t);
    path.moveTo(x+rx,y);path.ellipse(x,y,rx,26+rx*.176+.19*(y-475),0,0,TAU);
  }
  ctx.clip(path);ctx.drawImage(art.ribbon,0,0,1672,941);
  ctx.restore();
  if(p>.13){
    const [x,y]=bend(.044+.956*drive),B=58+112*drive**2;
    ctx.save();ctx.globalAlpha=ease(.13,.21,p)*(1-ease(.89,1,p));
    const [X,Y]=bend(.049+.956*drive),a=Math.atan2(Y-y,X-x);
    ground(x,y,B*.55);
    ctx.translate(x,y);ctx.scale(Math.cos(a)<0?-1:1,1);
    const facing=ease(.41,.92,Math.abs(Math.sin(a)));
    ctx.globalAlpha*=1-facing;
    prop('van',0,0,B*(.68+.32*Math.abs(Math.cos(a))),-.055,.5,.96);
    ctx.globalAlpha=ease(.13,.21,p)*facing*(1-ease(.89,1,p));
    prop('headon',0,0,B*.58,0,.5,.98);
    ctx.restore();
  }
  ctx.restore();
}

let carpet;
const curlNodes=[[893,493,56],[869,394,144],[792,345,133],[704,357,111],
  [582,424,98],[486,500,73],[363,520,61],[276,461,66],[264,369,76],
  [329,315,74],[397,346,57],[387,386,41],[349,390,21]];
function curlPoint(t){
  const k=Math.floor(t),f=t-k;
  return curlNodes[k].map((v,j)=>v*(1-f)+curlNodes[Math.min(k+1,curlNodes.length-1)][j]*f);
}
function curlLength(p){
  return 12*ease(.048,.412,p)*(1-ease(.57,.814,p));
}
function autumn(p,still){
  const color=ease(.4,.97,p),turn=ease(.015,.77,p);
  stage('brass',still?.44:.83-.68*ease(.04,.46,p)+.21*color,still?1:1+.095*color);
  // Reflected studio strip passing over the facets of the rotating pencil.
  ctx.save();
  ctx.clip(new Path2D('M1366 306L1672 166V304L1409 421Q1364 380 1366 306'));
  const axis=136+.5*86*Math.sin(turn*TAU*3-1.8);
  ctx.translate(1367,298);ctx.rotate(-.401);
  const band=axis-80;
  ctx.fillStyle=gradient(0,band-45,0,band+38,'#40040900','#3d071260','#fff8de75','#dc070800');
  ctx.fillRect(-40,-50,430,230);ctx.restore();

  const length=curlLength(p);
  if(length>0){
    ctx.save();
    const mask=new Path2D();
    for(let i=0;i<=Math.ceil(length*11);i++){
      const [x,y,r]=curlPoint(Math.min(length,i/11)),radius=r*ease(0,.8,length);
      mask.moveTo(x+radius,y);mask.arc(x,y,radius,0,TAU);
    }
    ctx.globalAlpha=ease(0,1.7,length);
    ctx.clip(mask);ctx.drawImage(art.grove,0,0,1672,941);ctx.restore();
  }
  if(p>.36){
    carpet??=arrivalPlate(art.carpet,(x,y,i)=>{
      const patches=.018*Math.sin(82*x+12*y)*Math.cos(56*y)+.075*(rand(i)-.5);
      return .432+Math.abs(x-.205)*.47+Math.abs(y-.796)*.35+patches+.32*ease(.71,.43,y);
    },.046);
    ctx.save();ctx.beginPath();ctx.rect(0,530,1672,411);ctx.clip();
    ctx.drawImage(carpet(p),0,0);ctx.restore();
    if(w/h<1){
      // The foreground gradually loses focus below the tabletop.
      ctx.save();
      ctx.fillStyle=gradient(0,941,0,1330,'#acb288','#777857');
      ctx.fillRect(0,941,1672,1250);
      ctx.globalAlpha=ease(.45,.87,p);
      ctx.fillStyle=gradient(0,941,0,1330,'#912719','#4d1c1d');
      ctx.fillRect(0,941,1672,1250);ctx.restore();
    }
  }
  // A leaf opens at the wood's moving edge, turns broadside and settles.
  for(let i=0;i<186;i++){
    const [a,b,c,d]=dust[i],birth=.184+.586*a;
    const t=(p-birth)/(.161+.067*c);
    if(t<=0||t>1)continue;
    const [X,Y]=curlPoint(curlLength(birth));
    const reach=350+890*ease(.41,.78,birth);
    const target=350+(b-.42)*reach*1.56+416*ease(.41,.78,birth);
    const x=X+(target-X)*ease(0,1,t)+98*Math.sin(7*t+c*5)*Math.sin(Math.PI*t);
    const y=Y+(734+202*d-Y)*(.26*t+.74*t*t)-105*Math.sin(t*Math.PI);
    const spread=ease(0,.187,t);
    ctx.save();ctx.globalAlpha=spread*(1-ease(.9,1,t));
    prop('leaf',x,y,(22+54*d)*spread,TAU*(t*.76+b),.52,.52,
      (.23+.77*Math.abs(Math.cos(8*t+b)))*(1-.67*ease(.86,1,t)));
    ctx.restore();
  }
  ctx.restore();
}
