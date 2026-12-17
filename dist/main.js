const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pending=new Set();
let current=-1,queued=false;
const intro=$('#intro'),startTime=performance.now();
let revealed=false;
function reveal(){
  if(revealed)return;
  revealed=true;
  $('main').inert=false;
  intro.classList.add('ready');
  setTimeout(()=>intro.remove(),reduced.matches?0:460);
}
function finishIntro(){
  if(revealed||intro.dataset.scheduled)return;
  intro.dataset.scheduled='true';
  intro.style.setProperty('--loaded',1);
  setTimeout(reveal,Math.max(0,(reduced.matches?550:1550)-(performance.now()-startTime)));
}
function loadScene(id){
  id=wrap(id,count);
  for(const name of collection[id][2]){
    if(art[name]||pending.has(name))continue;
    pending.add(name);
    const image=new Image();
    image.onload=async()=>{
      try{await image.decode()}catch{/* Some browsers already decoded the image. */}
      art[name]=image;
      if(!revealed&&id===0){
        const keys=collection[0][2];
        intro.style.setProperty('--loaded',keys.filter(key=>art[key]).length/keys.length);
      }
      queue();
    };
    image.onerror=()=>{
      pending.delete(name);
      if(collection[frame(scrollY/range()).id][2].includes(name)){
        reveal();
        $('#status').textContent='Image unavailable — reload to retry.';
      }
    };
    image.src=assetUrl(name);
  }
}
const ready=id=>collection[id][2].every(name=>art[name]);
const dissolve=document.createElement('canvas');
function render(){
  queued=false;
  const length=range(), position=scrollY/length;
  if(position<.34||position>2.66)window.scrollTo({top:length*(1+wrap(position)),behavior:'instant'});
  const v=wrap(position);
  const {id,p,fade,neighbor,neighborPhase,fraction}=frame(v,reduced.matches);
  loadScene(id);
  if(fraction>.12)loadScene(id+1);
  if(fraction<.4)loadScene(id-1);
  if(!ready(id))return;
  if($('#status').textContent)$('#status').textContent='';
  if(id!==current){
    current=id;
    $('main').classList.toggle('light',[3,4,5,6,8].includes(id));
    $('.current h2').textContent=collection[id][0];
    $('main').classList.toggle('dark',id!==0);
    $('canvas').setAttribute('aria-label',collection[id][0]);
  }
  $('h1').style.opacity=id?0:(1-ease(.025,.29,p))*ease(0,.055,fraction);
  $('#hint').textContent=id===0&&p<.26?'Scroll to explore':'Keep scrolling';
  // Hold both endpoints through the overlap. There is no blank frame at rest.
  const blend=fade>0&&ready(neighbor);
  if(blend){
    if(dissolve.width!==canvas.width||dissolve.height!==canvas.height){
      dissolve.width=canvas.width;dissolve.height=canvas.height;
    }
    collection[neighbor][1](neighborPhase,false);
    dissolve.getContext('2d').drawImage(canvas,0,0);
  }
  collection[id][1](p,reduced.matches);
  if(blend){
    ctx.save();ctx.globalAlpha=fade;
    ctx.drawImage(dissolve,0,0,w,h);ctx.restore();
  }
  finishIntro();
  setMix(id);
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}
// Three identical scroll spans. Relocate by whole cycles only, outside the visible seam.
function range(){return Math.max(1,Math.floor((document.documentElement.scrollHeight-innerHeight)/3))}
function move(v,smooth=false){
  const top=range()*v;
  window.scrollTo({top,behavior:smooth&&!reduced.matches?'smooth':'instant'});
}
function jump(i){move(1+(i+(i===0?.06:.105))/count)}
$('#home').onclick=()=>jump(0);
$('#prev').onclick=()=>jump((current+count-1)%count);
$('#next').onclick=()=>jump((current+1)%count);
$('#scroll').onclick=()=>move(scrollY/range()+.43/count,true);
const panel=$('dialog');
const choices=$('.choices');
collection.forEach(([title],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<i aria-hidden="true"></i><span>'+label(i+1)+'</span>'+title;
  b.style.setProperty('--x',(i%3)*50+'%');
  b.style.setProperty('--y',Math.floor(i/3)*100/3+'%');
  b.onclick=()=>{panel.close();jump(i)};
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
    e.preventDefault();move(e.key==='Home'?1+.06/count:2-.06/count);return;
  }
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();jump((current+(e.key==='ArrowLeft'?count-1:1))%count);
  }
});
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',()=>{size();queue()});
reduced.addEventListener('change',queue);
// Locally synthesised filtered ambience, off until the sound control is pressed.
let audio,filter,lastMix=-1;
function setMix(id){
  if(!audio||id===lastMix)return;
  lastMix=id;
  filter.frequency.setTargetAtTime(collection[id][3],audio.currentTime,.35);
}
$('#sound').onclick=async()=>{
  if(!audio){
    audio=new AudioContext();
    const buffer=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.18;
    const wind=audio.createBufferSource();
    wind.buffer=buffer;wind.loop=true;
    filter=audio.createBiquadFilter();filter.type='lowpass';
    wind.connect(filter).connect(audio.destination);wind.start();
    setMix(Math.max(0,current));
  }
  const on=$('#sound').getAttribute('aria-pressed')==='false';
  if(on)await audio.resume();else await audio.suspend();
  $('#sound').setAttribute('aria-pressed',String(on));
  $('#audioText').textContent=on?'Sound on':'Sound off';
};
history.scrollRestoration='manual';
size();jump(0);queue();
