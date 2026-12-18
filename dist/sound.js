// A miniature Foley studio. Build mono sources at the first gesture, then
// position them in stereo. No sample requests or clock tied to frame rate.
function soundStudio(){
  const rate=24000,tau=2*Math.PI;
  let seed=27182;
  function noise(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  const library=new Map();
  function clip(key,seconds,write,periodic=false){
    const samples=new Float32Array(Math.round(rate*seconds));
    const add=(at,duration,fn)=>{
      const start=Math.round(at*rate),n=Math.min(samples.length-start,Math.round(duration*rate));
      for(let i=0;i<n;i++)samples[start+i]+=fn(i/rate,i/n);
    };
    function tone(at,duration,frequency,amount,decay=5,sweep=0,attack=.003){
      add(at,duration,(t,u)=>amount*Math.sin(tau*t*(frequency+sweep*u*.5))*
        Math.exp(-u*decay)*Math.min(1,t/attack,20*(1-u)));
    }
    // Filtered contact noise. Quickly changing bands make a rasp, not a note.
    function air(at,length,hz,q,amount,shape){
      const k=Math.tan(Math.PI*hz/rate),n=1/(1+k/q+k*k);
      const b=k/q*n,a1=2*(k*k-1)*n,a2=(1-k/q+k*k)*n;
      let y1=0,y2=0,x1=0,x2=0;
      add(at,length,(t,u)=>{
        const x=noise(),y=b*(x-x2)-a1*y1-a2*y2;
        y2=y1;y1=y;x2=x1;x1=x;
        return amount*y*shape(t,u);
      });
    }
    const tap=(at,len,hz,q,amp)=>air(at,len,hz,q,amp,(t,u)=>Math.exp(-6*u)*Math.min(1,t*2600));
    write({tone,air,tap,add});
    let peak=.0001;
    for(let i=0;i<samples.length;i++){
      const edge=periodic?14:92;
      samples[i]*=Math.min(1,(samples.length-1-i)/edge,i/8);
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    for(let i=0;i<samples.length;i++)samples[i]/=peak;
    library.set(key,{samples,rate});
  }
  // The mesh moves first. A scattered, softer second layer lands on the ridge.
  for(let j=0;j<3;j++)clip('sugar'+j,.47,({tap,tone,air})=>{
    // Loose clusters, with pauses between them, rather than a steady hiss.
    for(let group=0;group<8;group++){
      const centre=.017+group*.018+.005*noise(),amount=(.65+.32*noise())*(.38+.62*Math.sin(Math.PI*group/8));
      for(let i=0;i<9;i++){
        const t=centre+.009*noise(),hz=(2360+noise()*1670);
        tap(t,.008,hz*1.32,3.1,.23*amount);
        tone(t,.012,hz,.083*amount,6,-247,.00048);
      }
    }
    for(let i=0;i<72;i++){
      const u=.5+.5*noise(),t=.087+.294*u*u;
      tap(t,.019,710+noise()*445,1.9,.114*(1-u));
    }
    air(.098,.249,518,1.2,.045,(t,u)=>Math.sin(Math.PI*u)**2);
    // A soft second impact as a little pocket of powder collapses.
    for(let i=0;i<18;i++){
      const u=(i+.44*noise())/18;
      tap(.134+.216*u*u,.026,350+120*noise()+38*j,1.31,.16*(1-u));
    }
  });
  // Dry fibres, sticky tape and brittle shavings have different contact patterns.
  for(const [key,d,hz,n] of [['wood',.29,1270,22],['grate',.21,2200,15],
    ['tape',.32,1130,31],['powder',.35,590,49],['leaf',.268,3530,28]]){
    clip(key,d,({tap,tone,air})=>{
      const dry=key==='leaf'||key==='powder';
      for(let i=0;i<n;i++){
        const u=i/n,t=(d-.042)*(u+(.49+.48*noise())/n);
        const level=(.18+.82*Math.sin(Math.PI*u))*(.65+.35*noise());
        tap(t,.031,hz*(1+.37*noise()),1.68,level);
        if(key==='grate')tone(t,.024,2760+noise()*152,.12*level,5,-180);
        if(key==='wood')tone(t,.035,423+noise()*42,.18*level,4,-79);
        if(key==='tape')tap(t+.002,.021,3100+530*noise(),2.2,level*.48);
        if(dry)tap(t,.014,3280+noise()*1400,1.4,.27*level);
      }
      air(.003,d-.012,hz*.61,1.1,dry?.25:.42,(t,u)=>Math.sin(Math.PI*u)**2);
    });
  }
  // One second of synthesized detail for each moving contact. No source runs at rest.
  // Four-cylinder exhaust pulses, intake, road and soft mechanical overtones.
  clip('motor',1,({add,air,tap})=>{
    const phases=[0,.02,.041,.07];
    add(0,1,t=>{
      const v=tau*(42*t+.024*Math.sin(tau*3*t)+.011*Math.sin(tau*7*t));
      return .14*Math.sin(v)+.48*Math.sin(2*v)+.22*Math.sin(4*v+.38)
        +.099*Math.sin(6*v+2.5)+.049*Math.sin(8*v+1)+.036*Math.sin(13*v);
    });
    for(let i=0;i<84;i++){
      const t=(i+.02+phases[i%4]+.014*noise())/84;
      tap(t,.022,355+noise()*48,2,.74+.2*noise());
      tap(t+.001,.009,1100+noise()*95,1.3,.16);
    }
    air(0,1,282,1.1,.82,t=>.85+.15*Math.cos(tau*4*t));
    air(0,1,884,.78,.21,t=>.85+.15*Math.sin(tau*7*t));
  },true);
  // Two rows of interlocking teeth. A body click followed by a brighter catch.
  clip('zip',1,({tap,tone,air})=>{
    for(let i=0;i<47;i++){
      const at=(i+.05+.031*noise())/47,weight=.82+.15*noise();
      tap(at,.017,1120+91*noise(),2.4,1.2*weight);
      tap(at+.005,.011,3810+295*noise(),1.9,.52*weight);
      tone(at,.013,905+noise()*41,.27*weight,4,-330,.0006);
      tone(at+.002,.015,2110+noise()*93,.145*weight,5,-680,.0005);
    }
    air(0,1,1890,2,.36,t=>.71+.29*Math.cos(tau*47*t));
  },true);
  clip('pull',.25,({tap,tone})=>{
    for(const [t,g] of [[0,.65],[.039,1],[.073,.35]]){
      tap(t,.036,1310,1.3,g);
      tone(t,.155,2310,.115*g,7,-51);
      tone(t,.087,4050,.065*g,6);
    }
  });
  clip('grip',.16,({tap,tone})=>{
    tap(0,.074,590,.9,1);tap(.012,.071,1490,.92,.32);
    tone(.009,.105,275,.12,6,82);
  });
  clip('skid',.31,({tap,air})=>{
    air(0,.29,1460,.79,.56,(t,u)=>Math.sin(Math.PI*u)**2);
    for(let i=0;i<23;i++){
      const u=i/23;
      tap(.016+.22*u**1.35,.032,374+155*noise(),1.54,.68*Math.sin(Math.PI*u));
    }
    for(let i=0;i<51;i++)tap((1+noise())*.137,.021,850+noise()*554,1,.39);
  });
  // The fork is suspended in air. Only the pasta rubbing against
  // neighbouring strands and tightening under load makes a sound.
  clip('strand',.286,({air,tap,tone})=>{
    for(const [start,weight] of [[.004,.7],[.072,1],[.147,.54]]){
      air(start,.129,486,1.52,.42*weight,(t,u)=>Math.sin(Math.PI*u)**2);
      for(let i=0;i<11;i++){
        const at=start+.005+i*.007+.003*noise();
        const v=weight*Math.sin((i+1)*Math.PI/12);
        tap(at,.023,740+noise()*260,2.4,.28*v);
        tone(at,.021,335+noise()*120,.044*v,5,98,.002);
      }
    }
  });
  clip('snow',.62,({tap,tone})=>{
    tone(0,.19,126,.32,5,-82);tap(0,.31,330,.7,1.8);tap(.032,.52,1340,.8,.56);
    for(let i=0;i<49;i++)tap(.046+i*.008,.024,2600+1100*noise(),1,.13*(1-i/50));
  });
  // A boot on soft cheese: two short impacts and the crumbs settling.
  clip('landing',.238,({tap,tone})=>{
    tap(0,.102,289,.82,.81);tone(.002,.106,152,.21,6,-57);
    tap(.04,.084,470,1,.32);
    for(let j=0;j<13;j++)tap(.039+j*.012,.027,1740+720*noise(),1.3,.12*(1-j/14));
  });
  clip('pulp',.204,({tap,tone})=>{
    for(let i=0;i<18;i++){
      const t=.139*(i/18)**1.4,a=.42+.57*Math.sin(Math.PI*i/18);
      tap(t,.019,1100+560*noise(),1.27,.42*a);
      tone(t,.024,381+184*noise(),.094*a,4,154,.003);
    }
  });
  clip('step',.2,({tap,tone})=>{
    tap(0,.079,402,1.4,.72);tap(.023,.111,1370,.95,.13);
    tone(.003,.09,186,.31,5,-33);tone(.011,.115,341,.084,7,-66);
    for(let i=0;i<8;i++)tap(.031+.007*i,.014,980+noise()*410,1.2,.12/(1+i*.42));
  });
  clip('tear',.346,({tap})=>{
    for(let i=0;i<39;i++){
      const t=i/39;
      tap(.28*t**1.44+.003*(noise()+1),.044,1260+noise()*810,1.35,.67+.32*noise());
      if(i%5===0)tap(.28*t**1.44,.047,455+196*noise(),1.7,.88);
    }
  });
  clip('wing',.38,({air})=>{
    air(0,.35,690,.84,1,(t,u)=>Math.sin(Math.PI*u)**2*(.54+.46*Math.cos(41*t)));
    air(0,.29,3500,1,.22,(t,u)=>Math.sin(Math.PI*u)**2);
  });
  clip('call',.8,({tone})=>{
    tone(0,.115,2150,.46,1,1130,.03);tone(.104,.16,3110,.33,2,-1320,.016);
    tone(.35,.09,2630,.2,1,460,.024);tone(.45,.18,3090,.14,2,-730,.03);
  });
  clip('splash',.41,({tone,tap})=>{
    tap(0,.23,1100,1,.55);
    // Several unequal drops break the surface before the bubbles rise.
    tap(.012,.116,510,.7,.79);tap(.047,.198,2850,.83,.32);
    tone(.002,.053,283,.138,5,152,.002);
    for(let i=0;i<17;i++){
      const t=.008+.31*((1+noise())*.5)**1.8;
      tone(t,.027+.011*noise(),753+noise()*494,.084*(1-t*2),5,323+255*noise());
      tap(t,.042,2080+noise()*1200,1.1,.42*(1-t*2.5));
    }
  });
  clip('snap',.19,({tone,tap})=>{
    tap(0,.04,2050,1,.85);tap(.018,.043,912,1,1);tone(.016,.115,273,.28,6,-61);
    tap(.069,.06,3670,3,.28);tone(.066,.097,1520,.068);
  });
  clip('star',2.45,({tone})=>{
    for(const [f,v,d] of [[523.25,.49,2.4],[524.3,.21,2],[1046.5,.09,1.4],[1568,.07,.83],[2785,.046,.32]])
      tone(0,d,f,v,5.8,0,.012);
  });
  clip('resolve',2.16,({tone})=>{
    // Let the last high C resolve over a soft, low open chord.
    for(const [start,hz,level] of [[0,261.63,.46],[.068,392,.29],[.14,659.25,.17],[.24,1046.5,.072]]){
      tone(start,2.15-start,hz,level,5,0,.078);
      tone(start,1.52,hz*2.002,level*.095,6,0,.056);
    }
  });
  return library;
}

// Centre of each physical contact, in the same coordinates used for drawing.
function foleyScore(){
  const score=Array.from({length:count},()=>[]);
  const mark=(id,p,k,level,pan=0,speed=1,delay=0)=>score[id].push({p,k,level,pan,speed,delay});
  for(let i=0;i<9;i++){
    const p=(i+.5)*Math.PI/38;
    mark(0,p,'sugar'+i%3,.105*(1-.56*ease(.52,.78,p)),.43-.32*ease(.04,.63,p)+.045*(i%2),[.96,1.04,.99,1.02][i%4]);
  }
  mark(1,.185,'powder',.096,.39,1.09);mark(1,.277,'powder',.119,-.02,.79);
  mark(1,.43,'skid',.099,-.18,1.07);
  mark(1,.646,'snow',.19,-.4);mark(1,.729,'powder',.081,-.54,1.29);
  mark(2,.184,'strand',.084,.29,.96);mark(2,.388,'grip',.139,.3);
  mark(2,.514,'strand',.107,.19,1.18);mark(2,.901,'landing',.154,-.34,.94);
  mark(3,.115,'tear',.144,-.24);mark(3,.592,'tear',.135,.06,1.15);
  for(let i=1;i<=15;i++){
    let lo=.083,hi=1;
    for(let j=0;j<16;j++){const mid=(lo+hi)/2;if(stairPosition(climbTime(mid,0),0)<i)lo=mid;else hi=mid}
    mark(3,hi,'step',.113-.0038*i,-.31+.022*i,.91+.065*(i%2)+.007*i);
  }
  mark(4,.062,'tape',.128,.54,.87);mark(4,.151,'tape',.096,.41,1.12);
  // The pencil completes 3.25 turns, with one short rasp per revolution.
  for(let i=0;i<3;i++){
    let lo=0,hi=.791;
    for(let j=0;j<14;j++){const mid=(lo+hi)/2;if(ease(0,.791,mid)*3.25<i+.5)lo=mid;else hi=mid}
    mark(5,hi,'wood',.122,.29,1-.055*i);
  }
  for(let i=0;i<5;i++)mark(6,(i*Math.PI+.47)/26,'grate',.094,i%2?-.13:.13,1-.024*i);
  for(const p of [.12,.32,.58,.79])mark(5,p,'leaf',.082,.47-p,.87+p*.3);
  for(const p of [.242,.439,.594])mark(6,p,'wing',.085,p-.11,1+p*.32);
  mark(6,.51+.49*.42,'wing',.156,.12,.87);
  mark(6,.51+.49*.82,'wing',.115,.69,1.04);
  mark(6,.52,'call',.022,.34,.88);
  mark(7,.023,'pull',.138,0,.82);mark(7,.498,'splash',.073,0,.71);
  for(const [i,start] of squeezes.entries()){
    mark(8,start+.026,'pulp',.079,-.036,1.06-.074*i);
    mark(8,start+.12,'splash',.136,-.036,.87+.08*i);
  }
  const notes=[1,1.12246,1.25992,1.49831,1.68179,1.25992,1.49831,2];
  for(const [i,ratio] of notes.entries()){
    const when=(i+.22)/9.6,pan=orion[i][0]*2.5;
    mark(9,when,'snap',.134,pan,.96+.024*(i%3));
    mark(9,when,'star',.082,pan,ratio,.023);
  }
  mark(9,.862,'resolve',.103);
  return score.map(list=>list.sort((a,b)=>a.p-b.p));
}

// Only two actions need sustained sound. Follow the same travel as the drawings.
function movingContact(id,p,speed,width=1152,height=648){
  const v=Math.sqrt(clamp(speed));
  if(id===4&&p>.173&&p<1){
    const {drive,u,x,facing}=drivePose(p);
    const pan=(x/1672-.5)*1.45;
    const nearby=ease(.14,.8,u),throttle=Math.sin(Math.PI*drive);
    const gain=ease(.173,.27,p)*(1-ease(.72,.97,p))*(.053+.057*nearby)*(.36+.64*v);
    if(gain>.001)return {key:'motor',gain,pan,rate:.72+.29*v+.51*throttle-.128*nearby-.137*ease(.31,.37,drive)+.096*ease(.4,.58,drive)-.116*facing};
  }
  if(id===7&&p>.012&&p<.95){
    const gap=Math.min(Math.max(width/.77,height*1672/941)*.113,width*.233);
    const r=Math.min(width,height)*.032;
    const end=-2*r+(height+gap*2.35+r*4)*ease(-.12,.98,p);
    const reach=end/height;
    const gain=.168*ease(.012,.067,p)*(1-ease(.93,1.055,reach))*(.41+.59*v);
    if(gain>.001)return {key:'zip',gain,pan:0,rate:.37+.54*v+.69*Math.sin(Math.PI*clamp(reach))};
  }
}

function installSound(button){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){button.hidden=true;return {update(){},seek(){}}}
  let audio,master,enabled=false,last,stopTimer;
  let frame,skip=true,revision=0;
  const active=new Set(),bank=new Map(),score=foleyScore(),played=new Map();
  const param=(node,target,ramp=.033)=>{
    if(node.cancelAndHoldAtTime)node.cancelAndHoldAtTime(audio.currentTime);
    else node.cancelScheduledValues(audio.currentTime);
    node.setTargetAtTime(target,audio.currentTime,ramp);
  };
  function play(k,g,x,r,delay=0,sustain=false){
    const source=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner();
    source.buffer=bank.get(k);source.loop=sustain;
    active.add(source);
    source.onended=()=>active.delete(source);
    source.playbackRate.value=r;gain.gain.value=g;pan.pan.value=x;
    source.connect(pan).connect(gain).connect(master);
    source.start(audio.currentTime+delay);
    return {source,gain:gain.gain,pan:pan.pan};
  }
  // Schedule the release on the audio clock, so an idle scroll, a stalled
  // render or a background tab cannot leave an engine or zipper running.
  let moving,updatedAt=0,velocity=0;
  function endContact(){
    if(!moving){velocity=0;return}
    param(moving.gain,0,.012);
    moving.source.stop(audio.currentTime+.066);
    moving=undefined;
    velocity=0;
  }
  function follow(id,p,dp,now){
    const dt=Math.max(.012,Math.min(.065,now-updatedAt));
    updatedAt=now;
    velocity=.68*velocity+.32*clamp(Math.abs(dp)/dt*1.43);
    const contact=movingContact(id,p,velocity,w||1152,h||648);
    if(!contact){endContact();return}
    const {key,gain,pan,rate}=contact;
    if(moving&&moving.key!==key)endContact();
    if(!moving||now>=moving.until){
      const voice=play(key,0,pan,rate,0,true);
      moving={...voice,key};
    }
    const fade=key==='zip'?.012:.024;
    param(moving.gain,gain,.012);
    param(moving.pan,pan,.039);
    param(moving.source.playbackRate,rate,key==='zip'?.027:.084);
    moving.gain.setTargetAtTime(0,now+.065,fade);
    moving.until=now+.065+fade*6;
    moving.source.stop(moving.until);
  }
  function release(){
    if(!audio)return;
    moving=undefined;velocity=0;
    for(const source of active)source.stop(audio.currentTime+.046);
    active.clear();
    played.clear();
  }
  function connectClips(clips){
    if(!audio||audio.state==='closed')return;
    for(const [name,{samples,rate}] of clips){
      const buffer=audio.createBuffer(1,samples.length,rate);
      buffer.getChannelData(0).set(samples);bank.set(name,buffer);
    }
    if(enabled&&!document.hidden){
      skip=true;
      if(frame)update(...frame);
    }
  }
  function prepare(){
    // Generate the bank off the scroll/render thread. A plain file or a CSP
    // that disallows blob workers can still use the local fallback.
    let worker,url,finished=false;
    function finish(clips){
      if(finished)return;
      finished=true;
      worker?.terminate();
      if(url)URL.revokeObjectURL(url);
      connectClips(clips||soundStudio());
    }
    try{
      const code='const clips=('+soundStudio.toString()+')();postMessage(clips,[...clips.values()].map(c=>c.samples.buffer))';
      url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=event=>finish(event.data);
      worker.onerror=()=>finish();
    }catch{finish()}
  }
  function init(){
    const a=audio=new AC();
    master=a.createGain();master.gain.value=0;
    const limit=a.createDynamicsCompressor();
    limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;
    limit.attack.value=.004;limit.release.value=.21;
    const cut=a.createBiquadFilter();cut.type='highpass';cut.frequency.value=48;
    master.connect(cut).connect(limit).connect(a.destination);
    prepare();
  }
  function sync(){
    const running=enabled&&!document.hidden;
    const token=++revision;
    clearTimeout(stopTimer);
    skip=true;
    if(!audio)return;
    if(!running){
      param(master.gain,0,.008);
      release();
      stopTimer=setTimeout(()=>{if(token===revision)audio.suspend().catch(()=>{})},120);
      return;
    }
    audio.resume().then(()=>{
      if(token!==revision)return;
      if(frame)update(...frame);
      param(master.gain,.84,.064);
    }).catch(()=>{if(token===revision){enabled=false;display();sync()}});
  }
  function display(){
    button.setAttribute('aria-pressed',String(enabled));
    button.querySelector('span').textContent=enabled?'Sound on':'Sound off';
  }
  button.onclick=()=>{
    try{
      if(!audio)init();
      enabled=!enabled;display();sync();
    }catch{button.hidden=true;if(audio)audio.close().catch(()=>{});enabled=false}
  };
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{if(audio){release();master.gain.value=0;audio.suspend().catch(()=>{})}});
  window.addEventListener('pageshow',sync);
  function seek(){
    skip=true;
    if(!enabled||!audio)return;
    param(master.gain,0,.008);
    release();
    master.gain.setTargetAtTime(.84,audio.currentTime+.05,.017);
  }
  function update(id,p,fraction,still){
    frame=[id,p,fraction,still];
    if(!enabled||document.hidden||!audio||!bank.size)return;
    const now=audio.currentTime;
    const delta=last?wrap(id+fraction-last[0]-last[2]+count/2,count)-count/2:0;
    const prev=last;
    last=frame;
    if(skip||!prev||Math.abs(delta)>.57){skip=false;endContact();return}
    if(prev[0]!==id)endContact();
    if(prev[0]===id&&prev[1]===p)return;
    const previous=prev[0]===id?prev[1]:delta>0?0:1;
    if(!still&&p!==previous&&(id===4||id===7))follow(id,p,p-previous,now);
    else endContact();
    const cross=e=>p>previous?previous<e.p&&e.p<=p:p<=e.p&&e.p<previous;
    const crossed=score[id].filter(e=>cross(e)&&(e.k!=='resolve'||delta>0));
    if(!crossed.length)return;
    // Avoid unwinding a queue of missed sounds after jumps or a fast flick.
    const priority=e=>e.k==='resolve'?3:['snow','splash','snap','pull','grip','tear','landing'].includes(e.k)?2:1;
    const target=crossed.reduce((best,e)=>priority(e)>priority(best)||
      (priority(e)===priority(best)&&Math.abs(e.p-p)<Math.abs(best.p-p))?e:best);
    for(const e of crossed){
      const group=id===0?'sugar':e.k;
      const cooldown=e.k==='resolve'?1.8:id===0?.119:e.k==='step'?.068:.091;
      if(e.p!==target.p||now-(played.get(group)??-Infinity)<cooldown)continue;
      played.set(group,now);
      play(e.k,e.level*(still?.65:1)*(delta>0?1:.64),e.pan,e.speed*(delta>0?1:.91),e.delay);
    }
  }
  return {update,seek};
}
