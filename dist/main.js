const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
  if(!retained.has('bank'))bankLayer=flecks=null;
  if(!retained.has('carpet'))carpet=null;
  if(!retained.has('dusk'))twilight=null;
}
let current=-1,queued=false;
const intro=$('#intro'),startTime=performance.now();
const title=$('#coverTitle'),mark=$('#intro .emblem'),meter=$('.meter');
title.innerHTML=$('h1').innerHTML=wordmark();
$('#heading').innerHTML=caption('Scene Index');
title.querySelectorAll('path').forEach((path,i)=>path.style.setProperty('--delay',i*24+'ms'));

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
  if(skip||reduced.matches||!intro.animate||current!==0)return completeEntry();
  const timing={duration:1070,easing:'cubic-bezier(.68,0,.25,1)',fill:'forwards'};
  // The period is a small window. Its centre stays fixed while the type
  // and the spoon travel to the positions they occupy in the first scene.
  const dot=title.querySelector('.seed').getBoundingClientRect();
  const x=dot.left+dot.width/2,y=dot.top+dot.height/2;
  const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  const circle=size=>'circle('+size+'px at '+x+'px '+y+'px)';
  const windowIn=$('main').animate([{clipPath:circle(0)},{clipPath:circle(r+1)}],timing);
  for(const [source,destination] of [[title,$('h1')],[mark,$('#home .emblem')]]){
    const a=source.getBoundingClientRect(),b=destination.getBoundingClientRect();
    source.style.transformOrigin='0 0';
    const offset='translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px)';
    source.animate([{transform:'none'},{transform:offset+' scale('+b.width/a.width+')'}],
      {...timing,easing:'cubic-bezier(.34,.03,.1,1)'});
  }
  for(const el of [meter,$('#intro p')]){
    el.animate([{opacity:1},{opacity:0,transform:'translateY(6px)'}],{duration:255,fill:'forwards'});
  }
  entryEvents.signal.addEventListener('abort',()=>windowIn.cancel(),{once:true});
  windowIn.onfinish=completeEntry;
  addEventListener('resize',completeEntry,{once:true,signal:entryEvents.signal});
}
function finishIntro(){
  if(painted||revealed)return;
  painted=true;
  meter.setAttribute('aria-valuenow','100');
  intro.style.setProperty('--loaded',1);
  if(skip)return completeEntry();
  setTimeout(reveal,Math.max(0,2950-(performance.now()-startTime)));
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
      art[name]=image;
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
function render(){
  queued=false;
  const length=range(), position=scrollY/length;
  if(position<.34||position>2.66)window.scrollTo({top:length*(1+wrap(position)),behavior:'instant'});
  lastPosition=wrap(position);previousRange=length;
  const {id,p,fade,neighbor,fraction}=locate(lastPosition,reduced.matches);
  keepNearby(id);
  loadScene(id);
  if(!ready(id))return;
  if(fraction>.08)loadScene(id+1);
  if(fraction<.4)loadScene(id-1);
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
  $('main').classList.toggle('light',!nightWindow&&[0,3,4,5,6,8].includes(id)&&!(id===4&&p>.713));
  $('main').classList.toggle('dark',id!==0||nightWindow);
  sceneTitle.style.opacity=fadeText;
  $('h1').style.opacity=id?0:(1-ease(.025,.29,p))*(mix&&fraction<seam?ease(.81,1,t):fadeText);
  hint.hidden=!(id===0&&p<.21&&fadeText>.7&&!nightWindow);
  if(mix)passage(fraction<.5?neighbor:id,t);
  else drawScene(id,p,reduced.matches);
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
function jump(i,preview=false){move(1+address(i,preview?(seam+(distances[i]-2*seam)*postcards[i])/distances[i]:seam/distances[i]+.002));queue()}
$('#home').onclick=()=>jump(0);
$('#prev').onclick=()=>jump((current+count-1)%count);
$('#next').onclick=()=>jump((current+1)%count);
$('#scroll').onclick=()=>move(scrollY/range()+.43/count,true);
const panel=$('dialog');
const choices=$('.choices');

collection.forEach(([title],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<i aria-hidden="true"></i><div><small>'+label(i+1)+'</small>'+caption(title)+'</div>';
  b.style.setProperty('--order',i%3);
  b.style.setProperty('--x',(i%3)*50+'%');
  b.style.setProperty('--y',Math.floor(i/3)*100/3+'%');
  b.onclick=()=>{
    const photo=b.querySelector('i'),box=photo.getBoundingClientRect();
    selecting={id:i,box:reduced.matches||!photo.animate?null:box};
    panel.close();jump(i,true);
  };
  if(i%3===0){
    const section=document.createElement('section');
    section.innerHTML='<h3>'+label(i/3+1)+' &nbsp; '+chapters[i/3]+'</h3>';
    choices.append(section);
  }
  choices.lastElementChild.append(b);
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
    e.preventDefault();move(e.key==='Home'?1+(seam+.002)/total:2-(seam+.002)/total);return;
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();jump((current+(e.key==='ArrowLeft'?count-1:1))%count);
  }
});
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',()=>{
  size();
  if(previousRange&&range()!==previousRange)move(1+lastPosition);
  queue();
});
reduced.addEventListener('change',queue);
history.scrollRestoration='manual';
size();jump(0);queue();
