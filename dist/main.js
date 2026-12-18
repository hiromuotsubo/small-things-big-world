const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ambience=installSound($('#sound'));
const pending=new Set();
let destination=-1,retained=new Set();
function keepNearby(id){
  if(destination===id)return;
  destination=id;
  retained=new Set([-1,0,1].flatMap(step=>collection[wrap(id+step,count)][2]));
  for(const name of Object.keys(art)){
    if(!retained.has(name))delete art[name];
  }
  // Release full-size masks when their art is no longer nearby.
  if(!retained.has('winter'))snowLayer=null;
  if(!retained.has('bank'))bankLayer=flecks=powderTile=null;
  if(!retained.has('carpet'))carpet=null;
  if(!retained.has('slider'))brassPlate=null;
  if(!retained.has('dusk'))twilight=null;
}
let current=-1,queued=false;
const intro=$('#intro'),startTime=performance.now();
const title=$('#coverTitle'),mark=$('#intro .emblem'),meter=$('.meter');
title.innerHTML=$('h1').innerHTML=wordmark();
$('#heading').innerHTML=caption('Scene Index');
title.querySelectorAll('path').forEach((path,i)=>path.style.setProperty('--delay',i*17+'ms'));

let revealed=false,painted=false,skip=false;
const entryEvents=new AbortController();
function completeEntry(){
  if(revealed)return;
  revealed=true;
  entryEvents.abort();
  document.body.classList.remove('opening');
  $('main').inert=false;
  intro.remove();
}
function reveal(){
  if(revealed)return;
  if(skip||reduced.matches||current!==0)return completeEntry();
  // Keep the bowl centred on the sieve rim as the handle levels out.
  // The same canvas then releases the first grains above the ridge.
  const p=locate(lastPosition).p,frame=mountainFrame(p,false);
  const [x,y,angle]=sievePose(p,false,frame);
  const bowl=mark.getBoundingClientRect(),a=title.getBoundingClientRect(),b=$('h1').getBoundingClientRect();
  const dx=x+.14*frame.width*Math.sin(angle)-bowl.left-bowl.width*31/110;
  const dy=y-.14*frame.width*Math.cos(angle)-bowl.top-bowl.height*45/70;
  // The pennant extends further above the rim than the sugar does.
  const clearance=bowl.top+bowl.height*45/70+dy-(frame.tall?b.bottom+8:8);
  const scale=Math.min(.71*frame.width,clearance*2.46)/bowl.width;
  mark.style.transformOrigin='28.182% 64.286%';
  title.style.transformOrigin='0 0';
  const main=$('main');
  intro.dataset.developing='true';
  main.style.clipPath='none';
  const start=performance.now();
  let tick;
  function develop(now){
    const t=clamp((now-start)/1280),move=ease(0,.44,t);
    const type=frame.tall?ease(0,.35,t):ease(.025,.57,t);
    if(t>=1||reduced.matches||current!==0)return completeEntry();
    main.style.opacity=ease(.12,.51,t);
    main.style.setProperty('--controls',ease(.53,.82,t));
    mark.style.transform='translate('+dx*move+'px,'+dy*move+'px) rotate('+
      (.31+angle)*move+'rad) scale('+(1+(scale-1)*move)+')';
    mark.style.opacity=1-ease(.34,.51,t);
    title.style.transform='translate('+(b.left-a.left)*type+'px,'+(b.top-a.top)*type+
      'px) scale('+(1+(b.width/a.width-1)*type)+')';
    meter.style.opacity=1-ease(0,.18,t);
    if(t>.16)mountain(p,false,t);
    tick=requestAnimationFrame(develop);
  }
  main.style.opacity=0;
  tick=requestAnimationFrame(develop);
  entryEvents.signal.addEventListener('abort',()=>{
    cancelAnimationFrame(tick);
    for(const key of ['opacity','clip-path','--controls'])main.style.removeProperty(key);
    queue();
  },{once:true});
  addEventListener('resize',completeEntry,{once:true,signal:entryEvents.signal});
}
function finishIntro(){
  if(painted||revealed)return;
  painted=true;
  meter.setAttribute('aria-valuenow','100');
  intro.style.setProperty('--loaded',1);
  if(skip||reduced.matches)return completeEntry();
  // The cover is already painted. Warm the snow field off the first scroll.
  if(window.requestIdleCallback)window.requestIdleCallback(()=>{
    if(current===0&&ready(0)&&!snowLayer)snowLayer=makeSnow();
  });
  setTimeout(reveal,Math.max(0,960-(performance.now()-startTime)));
}
function skipEntry(event){
  if(event.type==='keydown'&&!['Tab','Enter',' ','Escape','Home','End','PageDown','PageUp','ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(event.key))return;
  skip=true;
  if(painted)completeEntry();
}
for(const event of ['wheel','pointerdown','touchstart','keydown']){
  addEventListener(event,skipEntry,{passive:true,signal:entryEvents.signal});
}
function loadScene(id){
  id=wrap(id,count);
  for(const name of collection[id][2]){
    if(art[name]||pending.has(name))continue;
    pending.add(name);
    const image=new Image();
    image.onload=async()=>{
      try{await image.decode()}catch{/* Some browsers already decoded the image. */}
      pending.delete(name);
      if(!retained.has(name))return;
      art[name]=preparePlate(name,image);
      if(!revealed&&id===0){
        const keys=collection[0][2];
        const progress=keys.filter(key=>art[key]).length/keys.length;
        intro.style.setProperty('--loaded',progress);
        meter.setAttribute('aria-valuenow',Math.round(100*progress));
      }
      const {neighbor}=locate(scrollY/range());
      if(!revealed||collection[destination][2].includes(name)||collection[neighbor][2].includes(name))queue();
    };
    image.onerror=()=>{
      selecting=null;
      pending.delete(name);
      if(collection[locate(scrollY/range()).id][2].includes(name)){
        completeEntry();
        $('#status').textContent='Image unavailable — reload to retry.';
      }
    };
    image.fetchPriority=id===locate(scrollY/range()).id?'high':'low';
    image.src=assetUrl(name);
  }
}
const ready=id=>collection[id][2].every(name=>art[name]);
let lastPosition,selecting,previousRange;
const sceneTitle=$('.current h2'),hint=$('#scroll');
function expandSelection(){
  if(!selecting||selecting.id!==current)return;
  const {box}=selecting;
  selecting=null;
  if(!box)return;
  // Open the live scene itself. A second, landscape-only photograph would
  // leave a duplicate of the climber in portrait during the hand-off.
  const scale=Math.max(box.width/innerWidth,box.height/innerHeight);
  const x=box.left+box.width/2-innerWidth/2,y=box.top+box.height/2-innerHeight/2;
  const insetX=Math.max(0,(innerWidth-box.width/scale)/2);
  const insetY=Math.max(0,(innerHeight-box.height/scale)/2);
  const opening=$('main').animate([
    {transform:'translate('+x+'px,'+y+'px) scale('+scale+')',
      clipPath:'inset('+insetY+'px '+insetX+'px)'},
    {transform:'translate(0,0) scale(1)',clipPath:'inset(0px 0px)'}
  ],{duration:525,easing:'cubic-bezier(.24,.68,.23,1)'});
  const at=scrollY;
  const stop=()=>{if(at!==scrollY)opening.cancel()};
  addEventListener('scroll',stop,{passive:true});
  opening.onfinish=opening.oncancel=()=>removeEventListener('scroll',stop);
}
let steering=null,previousTick=0;
const touch=matchMedia('(pointer:coarse)');
function render(now){
  queued=false;
  const length=range(), position=scrollY/length;
  if(position<.34||position>2.66)window.scrollTo({top:length*(1+wrap(position)),behavior:'instant'});
  // Native scroll stays in charge. Smooth small wheel steps in display space only.
  const dt=Math.max(8,Math.min(36,now-previousTick||16));
  previousTick=now;
  const delta=wrap(position-(lastPosition??position)+.5)-.5;
  if(!steering&&!reduced.matches&&!touch.matches&&Math.abs(delta)<.065&&Math.abs(delta)*length>1){
    lastPosition=wrap(position-Math.sign(delta)*Math.min(.0065,Math.abs(delta)*Math.exp(-dt/36)));
    queue();
  }else lastPosition=wrap(position);
  previousRange=length;
  const {id,p,fade,neighbor,fraction}=locate(lastPosition,reduced.matches);
  keepNearby(id);
  loadScene(id);
  // Fetch in the direction of travel even if the current scene is still decoding.
  if(!ready(id)){
    if(fade>0)loadScene(neighbor);
    else if(delta&&painted)loadScene(id+Math.sign(delta));
    return;
  }
  if(fraction>.08||delta>0)loadScene(id+1);
  if(fraction<.4||delta<0)loadScene(id-1);
  if(selecting&&id!==selecting.id)selecting=null;
  if($('#status').textContent)$('#status').textContent='';
  if(id!==current){
    current=id;
    $('.current h2').innerHTML=caption(collection[id][0]);
    $('canvas').setAttribute('aria-label',collection[id][0]+'. '+descriptions[id]);
  }
  const mix=fade>0&&ready(neighbor);
  const t=(fraction<.5?seam+fraction:fraction-1+seam)/(2*seam);
  const fadeText=mix?ease(.05,.42,Math.abs(t-.5)):1;
  const nightWindow=mix&&id===0&&fraction<seam&&t<.89;
  $('main').classList.toggle('light',!nightWindow&&[0,3,4,5,6].includes(id));
  $('main').classList.toggle('dark',id!==0||nightWindow);
  sceneTitle.style.opacity=fadeText;
  // Rise through the baseline on arrival and lift out on departure.
  const drift=(1-fadeText)*(fraction<.5?1:-1);
  sceneTitle.style.transform=drift?'translateY('+(drift*.37)+'em)':'';
  sceneTitle.style.clipPath=drift?'inset('+Math.max(0,-drift*64)+'% -12% '+Math.max(0,drift*64)+'% -12%)':'';
  $('h1').style.opacity=id?0:(1-ease(.025,.29,p))*(mix&&fraction<seam?ease(.81,1,t):fadeText);
  hint.hidden=!(id===0&&p<.21&&fadeText>.7&&!nightWindow);
  if(!revealed&&intro.dataset.developing&&id===0&&!mix)return;
  if(mix)passage(fraction<.5?neighbor:id,t);
  else drawScene(id,p,reduced.matches);
  ambience.update(id,p,fraction,reduced.matches);
  expandSelection();
  finishIntro();
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}
// Three identical scroll spans. Relocate by whole cycles only, outside the visible seam.
function range(){return Math.max(1,Math.floor((document.documentElement.scrollHeight-innerHeight)/3))}
function move(v,smooth=false){
  const top=range()*v;
  window.scrollTo({top,behavior:smooth&&!reduced.matches?'smooth':'instant'});
}
function stopTravel(){
  if(!steering)return;
  cancelAnimationFrame(steering.frame);
  steering=null;
  ambience.seek();
}
function jump(i,preview=false){
  stopTravel();ambience.seek();
  lastPosition=sceneAddress(i,preview?postcards[i]:.002);
  move(1+lastPosition);queue();
}
// Buttons use the same reversible joins as scrolling. Give the boundary
// its own time even when most of the preceding action is still to come.
function travel(dir){
  const id=steering?.target??Math.max(0,current),target=wrap(id+dir,count);
  if(reduced.matches||steering)return jump(target);
  if(!ready(target)){
    loadScene(target);
    const deadline=performance.now()+1200;
    function poll(now){
      if(ready(target)){steering=null;travel(dir)}
      else if(now>=deadline)jump(target);
      else steering.frame=requestAnimationFrame(poll);
    }
    steering={target,frame:requestAnimationFrame(poll)};
    return;
  }
  const start=lastPosition,finish=sceneAddress(target,.002);
  const end=start+dir*wrap(dir*(finish-start));
  const edge=address(dir>0?target:id);
  const middle=start+wrap(edge-start+.5)-.5;
  const half=joins[dir>0?id:target]/total;
  const points=[start,middle-dir*half,middle+dir*half,end];
  const steps=[];
  for(let i=0;i<3;i++){
    const a=dir>0?Math.max(start,points[i]):Math.min(start,points[i]);
    const b=dir>0?Math.min(end,points[i+1]):Math.max(end,points[i+1]);
    if((b-a)*dir<=0)continue;
    const join=dir>0?id:target;
    const span=join===0?1060:[2,5,8].includes(join)?920:740;
    const ms=i===1?span*Math.sqrt(Math.abs(b-a)/(2*half)):
      (join===9?1570:870)*Math.sqrt(Math.abs(b-a)*total);
    // Give the leader time for two breaths even on a single Next press.
    // Wheel and touch still interrupt immediately, including mid-breath.
    if(id===3&&dir===1&&i===0){
      const top=sceneAddress(3,summitStart),rest=Math.max(a,top);
      if(a<rest)steps.push({a,b:rest,ms:ms*(rest-a)/(b-a)});
      if(rest<b)steps.push({a:rest,b,ms:1540*(b-rest)/(b-top)});
    }else steps.push({a,b,ms});
  }
  if(!steps.length)return jump(target);
  ambience.seek();
  steering={target};
  let began=performance.now();
  function tick(now){
    while(steps.length&&now-began>=steps[0].ms)began+=steps.shift().ms;
    if(!steps.length)return jump(target);
    const {a,b,ms}=steps[0],u=clamp((now-began)/ms);
    move(1+a+(b-a)*u);
    steering.frame=requestAnimationFrame(tick);
  }
  steering.frame=requestAnimationFrame(tick);
}
for(const type of ['wheel','touchstart','pointerdown','keydown']){
  addEventListener(type,e=>{
    if(e.target.closest?.('#next,#prev')&&type==='pointerdown')return;
    if(type==='keydown'&&['ArrowLeft','ArrowRight'].includes(e.key))return;
    stopTravel();
  },{passive:true});
}
$('#home').onclick=()=>jump(0);
$('#prev').onclick=()=>travel(-1);
$('#next').onclick=()=>travel(1);
$('#scroll').onclick=()=>move(scrollY/range()+.43/count,true);
const panel=$('dialog');
const choices=$('.choices');

collection.forEach(([title],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<i aria-hidden="true"></i><div><small>'+label(i+1)+'</small>'+caption(title)+'</div>';
  // The contact sheet is five across, regardless of the viewport grid.
  b.style.setProperty('--order',i);
  b.style.setProperty('--x',(i%5)*25+'%');
  b.style.setProperty('--y',Math.floor(i/5)*100+'%');
  b.onclick=()=>{
    const photo=b.querySelector('i'),box=photo.getBoundingClientRect();
    selecting={id:i,box:reduced.matches||!photo.animate?null:box};
    panel.close();jump(i,true);
  };
  choices.append(b);
});
$('#index').onclick=()=>{
  choices.style.setProperty('--photos','url("'+assetUrl('previews')+'")');
  const items=choices.querySelectorAll('button');
  items.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
  panel.showModal();
  items[current]?.scrollIntoView({block:'nearest'});
};
$('#close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
addEventListener('keydown',e=>{
  if(panel.open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Home'||e.key==='End'){
    e.preventDefault();stopTravel();ambience.seek();
    lastPosition=e.key==='Home'?sceneAddress(0,.002):sceneAddress(count-1,.998);
    move(1+lastPosition);queue();return;
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();if(!e.repeat)travel(e.key==='ArrowLeft'?-1:1);
  }
});
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',()=>{
  size();
  if(previousRange&&range()!==previousRange)move(1+lastPosition);
  queue();
});
reduced.addEventListener('change',()=>{stopTravel();queue()});
history.scrollRestoration='manual';
size();jump(0);queue();
