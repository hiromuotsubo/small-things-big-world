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
  function clip(key,seconds,loop,write){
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
    write({tone,air,tap,seconds});
    let peak=.0001;
    for(let i=0;i<samples.length;i++){
      samples[i]*=Math.min(1,(samples.length-1-i)/(loop?1000:92),i/(loop?1000:8));
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    for(let i=0;i<samples.length;i++)samples[i]/=peak;
    library.set(key,{samples,loop,rate});
  }
  // Unsynchronised left/right gusts, surf and treetop rustle.
  for(const [key,d,low,high,period] of [['air',7.8,215,890,4.7],['ridge',9.1,326,1430,5.9],
    ['green',6.3,830,4020,2.3],['shore',8.7,280,2400,3.9],['foam',7.3,480,4100,3.31]]){
    clip(key,d,true,({air,tone})=>{
      const water=key==='shore'||key==='foam';
      const swell=t=>.2+.8*(.5+.5*Math.sin(tau*t/period+.39*Math.sin(1.9*t)))**(water?2:1);
      air(0,d,low,.82,1.6,t=>.42+.58*swell(t));
      air(0,d,high,.69,water?.24:.105,t=>swell(t-.31)*(.9+.1*Math.sin(17*t)));
      if(water)for(let j=0;j<62;j++){
        const t=(noise()+1)*(d-.2)*.5;
        tone(t,.035+.02*noise(),650+noise()*429,.013*swell(t),5,410);
      }
    });
  }
  // The sound of friction continues only while material is travelling.
  const surfaces=[
    ['sift',4200,8100,47],['pour',760,4100,12],['edge',1050,4600,28],
    ['coil',460,1200,5],['paper',1290,4900,66],['tape',920,3350,90],
    ['wood',630,2350,26],['grate',1840,6400,53],['zip',1700,5050,43],
    ['wake',440,2800,10],['juice',1210,3980,24],['flutter',550,2500,8],
    ['sweep',410,2400,3],['engine',176,510,21]
  ];
  for(const [key,hz,bright,teeth] of surfaces){
    clip(key,1.37,true,({tone,air,tap,seconds:d})=>{
      const grit=key==='zip'||key==='grate'||key==='tape';
      const flutter=t=>.56+.25*Math.cos(tau*teeth*t+.63*Math.sin(17*t))+.16*Math.sin(31*t);
      air(0,d,hz,grit?2.2:.92,1,flutter);
      air(0,d,bright,.86,key==='sift'?.54:.29,t=>flutter(t-.023));
      for(let i=0;i<teeth*d;i++){
        const t=(i+.11*noise()+.13)/teeth;
        if(grit||key==='wood'||key==='paper')tap(t,.014,hz*(1.7+.25*noise()),2.2,.6+.29*noise());
        if(key==='juice'||key==='wake')tone(t,.052,680+noise()*370,.147,4,680);
        if(key==='zip'){
          tone(t,.019,1470+noise()*130,.58,5,-380);
          tone(t,.013,3120+noise()*290,.19,4,-610);
        }
        if(key==='sift')tap(t,.009,6100,2,.46);
      }
      if(key==='engine')for(let i=1;i<=7;i++)tone(0,d,i*54,.64/i,0,0,.014);
      if(key==='coil')tone(0,d,214,.074,0,12,.02);
    });
  }
  clip('silver',.72,false,({tap,tone})=>{
    tap(0,.062,2900,1.3,.83);
    for(const [f,a] of [[1760,.18],[2923,.09],[4790,.06]])tone(0,.66,f,a,7);
    tap(.034,.08,4500,2,.27);
  });
  clip('glass',1.1,false,({tone,tap})=>{
    tap(0,.09,1220,1.7,.72);tone(0,1,862,.27);tone(.004,.58,2235,.134);tone(0,.25,3316,.052);
  });
  clip('snow',.62,false,({tap,tone})=>{
    tone(0,.19,126,.32,5,-82);tap(0,.31,330,.7,1.8);tap(.032,.52,1340,.8,.56);
    for(let i=0;i<49;i++)tap(.046+i*.008,.024,2600+1100*noise(),1,.13*(1-i/50));
  });
  clip('step',.2,false,({tap,tone})=>{
    tap(0,.067,580,.7,1.2);tap(.013,.136,2130,.83,.31);tone(0,.114,183,.17,6,-60);
  });
  clip('tear',.26,false,({tap})=>{
    for(let i=0;i<20;i++)tap(.008*i+.003*(noise()+1),.038,1400+noise()*810,1.35,.78+.19*noise());
  });
  clip('wing',.38,false,({air})=>{
    air(0,.35,690,.84,1,(t,u)=>Math.sin(Math.PI*u)**2*(.54+.46*Math.cos(41*t)));
    air(0,.29,3500,1,.22,(t,u)=>Math.sin(Math.PI*u)**2);
  });
  clip('call',.8,false,({tone})=>{
    tone(0,.115,2150,.46,1,1130,.03);tone(.104,.16,3110,.33,2,-1320,.016);
    tone(.35,.09,2630,.2,1,460,.024);tone(.45,.18,3090,.14,2,-730,.03);
  });
  clip('splash',.41,false,({tone,tap})=>{
    tap(0,.23,1100,1,.55);
    for(let i=0;i<12;i++)tone(i*.021,.079,431+noise()*250,.2/(1+i*.28),5,1060);
  });
  clip('snap',.19,false,({tone,tap})=>{
    tap(0,.04,2050,1,.85);tap(.018,.043,912,1,1);tone(.016,.115,273,.28,6,-61);
    tap(.069,.06,3670,3,.28);tone(.066,.097,1520,.068);
  });
  clip('star',2.45,false,({tone})=>{
    for(const [f,v,d] of [[523.25,.49,2.4],[524.3,.21,2],[1046.5,.09,1.4],[1568,.07,.83],[2785,.046,.32]])
      tone(0,d,f,v,5.8,0,.012);
  });
  // Quiet, beatless resonances share pitches with the final constellation.
  for(const [key,hz,d] of [['low',130.813,10.29],['high',196,12.48],['light',329.628,11.68]]){
    clip(key,d,true,({tone})=>{
      for(const [i,ratio] of [1,1.004,2.003,3,.5].entries()){
        tone(.04*i,d-.05*i,hz*ratio,[.38,.22,.16,.063,.125][i],.72,.54,1.34+.31*i);
        tone(5.3+.11*i,d-5.3-.11*i,hz*ratio*.999,.13,1,-.38,1.6);
      }
    });
  }
  // A pair of distant crickets is audible only in the last night view.
  clip('night',8.62,true,({tone})=>{
    for(const at of [.32,1.17,2.77,3.55,5.89,7.18]){
      const f=3970+noise()*137;
      for(let i=0;i<5;i++)tone(at+i*.042,.039,f,.6+.23*noise(),1.52,112,.011);
    }
  });
  return library;
}

// Continuous position drives the soundscape even between two held images.
function foleyFrame(id,p,fraction,quietMotion=false){
  const ambient=[
    [.84,.88,.05,0,0],[.57,.64,.03,0,0],[.64,.83,.21,0,0],[.33,.19,.19,0,0],
    [.44,.35,.75,0,0],[.29,.21,1,0,0],[.31,.32,.2,.5,.51],[.15,.21,0,.79,.62],
    [.18,.22,0,1,.87],[.36,.11,0,.42,.36]
  ];
  const before=fraction<seam,after=fraction>1-seam;
  const join=!quietMotion&&(before||after);
  const left=join&&before?wrap(id-1,count):id;
  const t=!join?0:clamp((fraction+(before?0:-1)+seam)/(2*seam));
  const a=ease(0,1,t),b=ambient[left],c=ambient[(left+1)%count];
  const bed=b.map((v,i)=>v+(c[i]-v)*a),sound=[];
  bed.push((left===9?1-a:0)+((left+1)%count===9?a:0));
  const colour=[[.68,1,.38],[.89,.61,.32],[.26,.8,.9],[.94,.32,.22],[.51,.72,.46],
    [.82,.34,.64],[.28,.9,.82],[.67,.8,.36],[1,.58,.87],[.66,1,.71]];
  colour[left].forEach((v,i)=>bed.push(v+(colour[(left+1)%count][i]-v)*a));
  const add=(k,g,x=0,r=1)=>{if(g>.001)sound.push([k,g,x,r])};
  const band=(lo,hi,tail=.065)=>ease(lo,lo+tail,p)*(1-ease(hi-tail,hi,p));
  if(join){
    const peak=Math.sin(Math.PI*a);
    add(['sift','sweep','paper','paper','flutter','flutter','sweep','wake','sweep','sweep'][left],
      .085*peak,(t-.5)*.8,.72+.47*t);
  }else switch(id){
    case 0:add('sift',.083*band(-.05,.81)*(.5+.5*Math.abs(Math.cos(38*p))),.45-.32*p);break;
    case 1:add('pour',.144*discharge.rate(p),.47-.35*p,.94+.17*p);
      add('edge',.078*band(.3,.706),.05-.6*p,1.24-.5*p);break;
    case 2:add('coil',.069*(band(.035,.409)+band(.45,.88)),.3-.61*p,.78+.38*Math.sin(p*3));break;
    case 3:add('paper',.081*band(.091,.619),-.22+.47*p);break;
    case 4:add('tape',.072*band(0,.836,.17),.53-.44*p);
      add('engine',.088*band(.18,1,.17),bend(.044+.74*ease(.173,1,p))[0]/1050-.8,.79+.42*Math.sin(p*Math.PI));break;
    case 5:add('wood',.086*band(0,.79)*(.73+.27*Math.cos(39*ease(0,.791,p))),.27);
      add('flutter',.052*band(.1,1),-.24,.72);break;
    case 6:add('grate',.105*band(0,.695)*Math.abs(Math.sin(26*p)),.19*Math.cos(26*p));
      add('flutter',.072*band(.21,.98),.7*p);break;
    case 7:add('zip',.141*band(0,.68,.13),0,.61+.67*Math.sin(Math.PI*p));
      add('wake',.084*band(.36,1,.16),.18*Math.sin(11*p));break;
    case 8:for(const start of squeezes)add('juice',.071*band(start+.028,start+.243,.041),0,1.07);break;
  }
  return {bed,sound};
}

// Centre of each physical contact, in the same coordinates used for drawing.
function foleyScore(){
  const score=Array.from({length:count},()=>[]);
  const mark=(id,p,k,level,pan=0,speed=1,delay=0)=>score[id].push({p,k,level,pan,speed,delay});
  for(let i=0;i<9;i++)mark(0,(i+.5)*Math.PI/38,'silver',.054,.38,1-.02*i);
  mark(1,.126,'glass',.109,.48,.82);mark(1,.646,'snow',.28,-.4);mark(1,.729,'snow',.12,-.54,1.29);
  mark(2,.061,'silver',.119,.31,.72);mark(2,.388,'step',.135,.3,1.47);
  mark(2,.47,'silver',.087,.19,.94);mark(2,.902,'step',.209,-.34,.89);
  mark(3,.115,'tear',.209,-.24);mark(3,.592,'tear',.135,.06,1.15);
  for(let i=1;i<=15;i++){
    let lo=.083,hi=1;
    for(let j=0;j<16;j++){const mid=(lo+hi)/2;if(stairPosition(mid,0)<i)lo=mid;else hi=mid}
    mark(3,hi,'step',.158,-.31+.022*i,.85+.09*(i%3));
  }
  mark(4,.062,'tear',.116,.55,.79);mark(4,.23,'step',.11,.43,.61);
  for(const p of [.12,.32,.58,.79])mark(5,p,'wing',.118,.47-p,.87+p*.3);
  for(const p of [.26,.45,.61,.83])mark(6,p,'wing',.17,p-.11,1+p*.4);
  mark(6,.52,'call',.031,.34,.88);mark(6,.814,'call',.025,.63,1.1);
  mark(7,.041,'snap',.138,0,.72);mark(7,.4,'splash',.096,0,.7);
  for(const [i,start] of squeezes.entries())mark(8,start+.12,'splash',.168,-.12+.12*i,.83+.12*i);
  const notes=[1,1.12246,1.25992,1.49831,1.68179,1.25992,1.49831,2];
  for(const [i,ratio] of notes.entries()){
    const when=(i+.22)/9.6,pan=orion[i][0]*2.5;
    mark(9,when,'snap',.175,pan,.96+.024*(i%3));
    mark(9,when,'star',.079,pan,ratio,.023);
  }
  return score.map(list=>list.sort((a,b)=>a.p-b.p));
}

function installSound(button){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){button.hidden=true;return {update(){},seek(){}}}
  let audio,master,motion,enabled=false,last,at,stopTimer,idleTimer,scrubTimer;
  let frame,velocity=0,skip=true,revision=0;
  const loops=new Map(),bank=new Map(),score=foleyScore(),played=new Map();
  const beds=['air','ridge','green','shore','foam','night','low','high','light'];
  const param=(node,target,ramp=.033)=>{
    node.setTargetAtTime(target,audio.currentTime,ramp);
  };
  function play(k,g,x,r,delay=0,loop=false){
    const source=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner();
    source.buffer=bank.get(k);source.loop=loop;
    source.playbackRate.value=r;gain.gain.value=g;pan.pan.value=x;
    source.connect(pan).connect(gain).connect(beds.includes(k)?master:motion);
    source.start(audio.currentTime+delay);
    return {gain:gain.gain,pan:pan.pan,speed:source.playbackRate};
  }
  function connectClips(clips){
    if(!audio||audio.state==='closed')return;
    for(const [name,{samples,rate,loop}] of clips){
      const buffer=audio.createBuffer(1,samples.length,rate);
      buffer.getChannelData(0).set(samples);bank.set(name,buffer);
      if(loop){
        const i=beds.indexOf(name);
        loops.set(name,play(name,0,[-.62,.54,.17,-.49,.58,-.29,-.17,.41,-.43][i]||0,1,0,true));
      }
    }
    if(enabled&&!document.hidden){
      skip=true;
      if(frame)update(...frame);
      play('glass',.085,.07,1.22,.04);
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
    motion=a.createGain();motion.connect(master);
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
    skip=true;velocity=0;
    if(!audio)return;
    if(!running){
      quiet();
      param(master.gain,0,.018);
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
      if(enabled&&bank.size)play('glass',.085,.07,1.22,.065);
    }catch{button.hidden=true;if(audio)audio.close().catch(()=>{});enabled=false}
  };
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{if(audio){master.gain.value=0;audio.suspend().catch(()=>{})}});
  window.addEventListener('pageshow',sync);
  function quiet(){
    for(const [k,v] of loops)if(!beds.includes(k))param(v.gain,0,.056);
    velocity=0;
  }
  function seek(){
    skip=true;
    if(!enabled)return;
    quiet();param(motion.gain,0,.013);clearTimeout(scrubTimer);
    scrubTimer=setTimeout(()=>param(motion.gain,1,.035),115);
  }
  function update(id,p,fraction,still){
    frame=[id,p,fraction,still];
    if(!enabled||document.hidden||!audio||!bank.size)return;
    const now=audio.currentTime;
    const mix=foleyFrame(id,p,fraction,still);
    const dt=now-at,delta=last?wrap(id+fraction-last[0]-last[2]+5,10)-5:0;
    const jump=skip||!last||Math.abs(delta)>.57;
    skip=false;
    if(!jump&&Math.abs(delta)<.000001)return;
    const prev=last;last=frame;at=now;
    for(const [i,k] of beds.entries())param(loops.get(k).gain,mix.bed[i]*[.062,.041,.038,.069,.038,.006,.038,.028,.016][i],jump?.157:.085);
    clearTimeout(idleTimer);
    if(jump){quiet();return}
    const v=clamp(Math.abs(delta)/Math.min(.06,Math.max(.012,dt))*2.4);
    velocity=.52*velocity+.48*v;
    const level=(.36+.64*Math.sqrt(velocity))*(still?.45:1);
    for(const [k,voice] of loops){
      if(beds.includes(k))continue;
      const contact=mix.sound.find(row=>row[0]===k);
      if(!contact){param(voice.gain,0,.053);continue}
      const [,gain,pan,speed]=contact;
      param(voice.gain,gain*level,.02);param(voice.pan,pan,.043);
      param(voice.speed,speed*(.87+.23*velocity),.072);
    }
    idleTimer=setTimeout(quiet,92);
    const previous=prev[0]===id?prev[1]:delta>0?0:1;
    const cross=e=>p>previous?previous<e.p&&e.p<=p:p<=e.p&&e.p<previous;
    const crossed=score[id].filter(cross);
    if(!crossed.length)return;
    // Avoid unwinding a queue of missed sounds after jumps or a fast flick.
    const target=crossed.reduce((best,e)=>Math.abs(e.p-p)<Math.abs(best.p-p)?e:best);
    for(const e of crossed){
      if(e.p!==target.p||now-(played.get(e.k)??-1)<(e.k==='step'?.068:.091))continue;
      played.set(e.k,now);
      play(e.k,e.level*(delta>0?1:.64),e.pan,e.speed*(delta>0?1:.91),e.delay);
    }
  }
  return {update,seek};
}
