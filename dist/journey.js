function stairs(p,still){
  const open=ease(0,.76,p);
  stage('carton',.5,still?1:1+.045*p);
  // A continuous kraft liner recedes up the true corrugated cross-section.
  const y=955-978*open;
  const edge=Y=>Math.max(332,878-Y*.558);
  if(open<1){
    ctx.save();
    // Restrict the before plate to the torn swath, including the lifted top flap.
    const swath=new Path2D();
    swath.moveTo(745,-4);swath.lineTo(1230,-4);swath.lineTo(1208,145);
    swath.lineTo(1085,219);swath.lineTo(1036,946);swath.lineTo(302,946);
    swath.lineTo(753,155);swath.closePath();ctx.clip(swath);
    const peel=new Path2D();
    peel.moveTo(-10,-10);peel.lineTo(1680,-10);
    for(let i=165;i>=0;i--){
      peel.lineTo(i*10.2,y+rand(i)*13+6*Math.sin(i*.27));
    }
    peel.closePath();ctx.clip(peel);
    ctx.drawImage(art.plain,0,0,1672,941);
    ctx.fillStyle='#40202c15';ctx.fillRect(0,180,1672,780);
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

function autumn(p,still){
  const color=ease(.42,.94,p);
  stage('grove',still?.405:.63-.52*color,still?1:1+.11*color);
  // Follow the curl from blade to rim. The blank plate covers only uncut wood.
  if(p<.43){
    ctx.save();
    const nodes=[[893,493,60],[869,394,142],[792,345,133],[704,357,111],
      [582,424,98],[486,500,73],[363,520,61],[276,461,66],[264,369,76],
      [329,315,74],[397,346,57],[387,386,41],[349,390,21]];

    ctx.save();ctx.drawImage(art.brass,0,0,1672,941);ctx.restore();
    const sweep=ease(0,.43,p)*(nodes.length-1),mask=new Path2D();
    for(let i=0;i<=sweep*11;i++){
      const t=i/11,k=Math.floor(t),f=t-k;
      const [x,y,r]=nodes[k].map((v,j)=>v*(1-f)+nodes[Math.min(k+1,nodes.length-1)][j]*f);
      mask.moveTo(x+r,y);mask.arc(x,y,r,0,TAU);
    }
    ctx.clip(mask);ctx.drawImage(art.grove,0,0,1672,941);ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation='color';ctx.globalAlpha=.9*color;
  ctx.fillStyle=gradient(0,534,0,840,'#d4650b00','#d13907','#e15509','#ef910600');
  ctx.fillRect(0,532,697,320);ctx.restore();
  for(let i=0;i<88;i++){
    const [a,b,c,d]=dust[i],birth=.394+.385*a;
    const t=(p-birth)/(.25+c*.34);
    if(t<0||t>1)continue;
    const x=350+(b-.5)*762*t+93*Math.sin(7*t+c*4)*t;
    const y=385+(328+178*d)*(.42*t+.58*t*t);
    ctx.save();ctx.globalAlpha=ease(0,.14,t)*(1-ease(.84,1,t));
    prop('leaf',x,y,12+45*d,TAU*(t+b),.52,.52,.15+.85*Math.abs(Math.cos(9*t+b)));
    ctx.restore();
  }
  ctx.restore();
}
