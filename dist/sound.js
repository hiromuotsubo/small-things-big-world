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
  function clip(key,seconds,write){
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
    write({tone,air,tap});
    let peak=.0001;
    for(let i=0;i<samples.length;i++){
      samples[i]*=Math.min(1,(samples.length-1-i)/92,i/8);
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    for(let i=0;i<samples.length;i++)samples[i]/=peak;
    library.set(key,{samples,rate});
  }
  // Each gesture is a finite cluster of contacts, with silence between strokes.
  for(const [key,d,hz,n] of [['wood',.18,1380,11],['grate',.165,2320,10],
    ['tape',.204,1030,16],['zip',.147,1580,9],['powder',.245,740,25]]){
    clip(key,d,({tap,tone})=>{
      for(let i=0;i<n;i++){
        const u=i/n,t=(d-.042)*(u+.15*noise()/n+.16/n);
        const level=(.26+.74*Math.sin(Math.PI*u))*(.8+.2*noise());
        tap(t,.032,hz*(1+.24*noise()),1.68,level);
        if(key==='zip')tone(t,.023,1480+noise()*120,.48*level,5,-420);
        if(key==='wood')tone(t,.019,448+noise()*62,.13*level,4,-110);
        if(key==='powder')tap(t,.016,3200+noise()*1100,1,.26*level);
      }
    });
  }
  clip('motor',.36,({tone})=>{
    for(let i=1;i<=6;i++)tone(0,.35,i*71,.6/i,3.8,54*i,.046);
  });
  clip('silver',.72,({tap,tone})=>{
    tap(0,.062,2900,1.3,.83);
    for(const [f,a] of [[1760,.18],[2923,.09],[4790,.06]])tone(0,.66,f,a,7);
    tap(.034,.08,4500,2,.27);
  });
  clip('glass',1.1,({tone,tap})=>{
    tap(0,.09,1220,1.7,.72);tone(0,1,862,.27);tone(.004,.58,2235,.134);tone(0,.25,3316,.052);
  });
  clip('snow',.62,({tap,tone})=>{
    tone(0,.19,126,.32,5,-82);tap(0,.31,330,.7,1.8);tap(.032,.52,1340,.8,.56);
    for(let i=0;i<49;i++)tap(.046+i*.008,.024,2600+1100*noise(),1,.13*(1-i/50));
  });
  clip('step',.2,({tap,tone})=>{
    tap(0,.067,580,.7,1.2);tap(.013,.136,2130,.83,.31);tone(0,.114,183,.17,6,-60);
  });
  clip('tear',.26,({tap})=>{
    for(let i=0;i<20;i++)tap(.008*i+.003*(noise()+1),.038,1400+noise()*810,1.35,.78+.19*noise());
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
    for(let i=0;i<12;i++)tone(i*.021,.079,431+noise()*250,.2/(1+i*.28),5,1060);
  });
  clip('snap',.19,({tone,tap})=>{
    tap(0,.04,2050,1,.85);tap(.018,.043,912,1,1);tone(.016,.115,273,.28,6,-61);
    tap(.069,.06,3670,3,.28);tone(.066,.097,1520,.068);
  });
  clip('star',2.45,({tone})=>{
    for(const [f,v,d] of [[523.25,.49,2.4],[524.3,.21,2],[1046.5,.09,1.4],[1568,.07,.83],[2785,.046,.32]])
      tone(0,d,f,v,5.8,0,.012);
  });
  return library;
}

// Centre of each physical contact, in the same coordinates used for drawing.
function foleyScore(){
  const score=Array.from({length:count},()=>[]);
  const mark=(id,p,k,level,pan=0,speed=1,delay=0)=>score[id].push({p,k,level,pan,speed,delay});
  for(let i=0;i<9;i++)mark(0,(i+.5)*Math.PI/38,'silver',.054,.38,1-.02*i);
  mark(1,.126,'glass',.109,.48,.82);mark(1,.646,'snow',.28,-.4);mark(1,.729,'snow',.12,-.54,1.29);
  mark(1,.226,'powder',.137,.23);mark(1,.43,'powder',.089,-.17,1.29);
  mark(2,.061,'silver',.119,.31,.72);mark(2,.388,'step',.135,.3,1.47);
  mark(2,.47,'silver',.087,.19,.94);mark(2,.902,'step',.209,-.34,.89);
  mark(3,.115,'tear',.209,-.24);mark(3,.592,'tear',.135,.06,1.15);
  for(let i=1;i<=15;i++){
    let lo=.083,hi=1;
    for(let j=0;j<16;j++){const mid=(lo+hi)/2;if(stairPosition(mid,0)<i)lo=mid;else hi=mid}
    mark(3,hi,'step',.158,-.31+.022*i,.85+.09*(i%3));
  }
  mark(4,.062,'tear',.116,.55,.79);mark(4,.23,'step',.11,.43,.61);
  mark(4,.155,'tape',.103,.48);mark(4,.294,'motor',.075,.41);
  mark(4,.572,'tape',.076,.17,1.15);
  // The pencil completes 3.25 turns, with one short rasp per revolution.
  for(let i=0;i<3;i++){
    let lo=0,hi=.791;
    for(let j=0;j<14;j++){const mid=(lo+hi)/2;if(ease(0,.791,mid)*3.25<i+.5)lo=mid;else hi=mid}
    mark(5,hi,'wood',.122,.29,1-.055*i);
  }
  for(let i=0;i<5;i++)mark(6,(i*Math.PI+.47)/26,'grate',.094,i%2?-.13:.13,1-.024*i);
  for(const p of [.12,.32,.58,.79])mark(5,p,'wing',.118,.47-p,.87+p*.3);
  for(const p of [.26,.45,.61,.83])mark(6,p,'wing',.17,p-.11,1+p*.4);
  mark(6,.52,'call',.031,.34,.88);mark(6,.814,'call',.025,.63,1.1);
  mark(7,.041,'snap',.138,0,.72);mark(7,.4,'splash',.096,0,.7);
  mark(7,.112,'zip',.159,0,.87);mark(7,.315,'zip',.126,0,1.16);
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
  let audio,master,enabled=false,last,stopTimer;
  let frame,skip=true,revision=0;
  const active=new Set(),bank=new Map(),score=foleyScore(),played=new Map();
  const param=(node,target,ramp=.033)=>{
    node.cancelScheduledValues(audio.currentTime);
    node.setTargetAtTime(target,audio.currentTime,ramp);
  };
  function play(k,g,x,r,delay=0){
    const source=audio.createBufferSource(),gain=audio.createGain(),pan=audio.createStereoPanner();
    source.buffer=bank.get(k);
    active.add(source);
    source.onended=()=>active.delete(source);
    source.playbackRate.value=r;gain.gain.value=g;pan.pan.value=x;
    source.connect(pan).connect(gain).connect(master);
    source.start(audio.currentTime+delay);
  }
  function release(){
    if(!audio)return;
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
    if(skip||!prev||Math.abs(delta)>.57){skip=false;return}
    if(prev[0]===id&&prev[1]===p)return;
    const previous=prev[0]===id?prev[1]:delta>0?0:1;
    const cross=e=>p>previous?previous<e.p&&e.p<=p:p<=e.p&&e.p<previous;
    const crossed=score[id].filter(cross);
    if(!crossed.length)return;
    // Avoid unwinding a queue of missed sounds after jumps or a fast flick.
    const target=crossed.reduce((best,e)=>Math.abs(e.p-p)<Math.abs(best.p-p)?e:best);
    for(const e of crossed){
      if(e.p!==target.p||now-(played.get(e.k)??-1)<(e.k==='step'?.068:.091))continue;
      played.set(e.k,now);
      play(e.k,e.level*(still?.65:1)*(delta>0?1:.64),e.pan,e.speed*(delta>0?1:.91),e.delay);
    }
  }
  return {update,seek};
}
