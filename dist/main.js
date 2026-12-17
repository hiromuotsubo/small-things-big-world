const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[mountain,canal,coffee];
const titles=['Sugar Peaks','Unzip the Canal','Cosmic Coffee'];
const files=[['ridge','winter','spoon'],['canal','slider'],['coffee','galaxy']];
const pending=new Set();
let current=-1,queued=false;
function loadScene(id){
  for(const name of files[id]){
    if(art[name]||pending.has(name))continue;
    pending.add(name);
    const image=new Image();
    image.onload=()=>{art[name]=image;queue()};
    image.onerror=()=>{$('#status').textContent='Image unavailable — reload to retry.'};
    image.src='art/'+name+'.webp';
  }
}
function range(){return document.documentElement.scrollHeight-innerHeight}
function render(){
  queued=false;
  const v=clamp(scrollY/range()), {id,p,fade,fraction}=frame(v,reduced.matches);
  loadScene(id);
  if(id<2 && fraction>.15)loadScene(id+1);
  if(files[id].some(name=>!art[name]))return;
  if(id!==current){
    current=id;
    $('#num').textContent='0'+(id+1);
    $('.current h2').textContent=titles[id];
    $('main').classList.toggle('dark',id!==0);
  }
  $('h1').style.opacity=id?0:1-ease(.025,.29,p);
  $('.line i').style.width=(v*100)+'%';
  const done=v>.98;
  $('#hint').textContent=done?'Back to start':v<.08?'Scroll to explore':'Keep scrolling';
  $('.down').textContent=done?'↑':'↓';
  scenes[id](p,reduced.matches);
  if(fade>0){ctx.fillStyle='rgba(15,26,31,'+fade+')';ctx.fillRect(0,0,w,h)}
  setMix(id);
}
function queue(){if(!queued){queued=true;requestAnimationFrame(render)}}
function move(v){window.scrollTo({top:range()*clamp(v),behavior:reduced.matches?'instant':'smooth'})}
function jump(i){move(i===0?0:(i+.1)/3)}
$('#home').onclick=()=>jump(0);
$('#prev').onclick=()=>jump((current+2)%3);
$('#next').onclick=()=>jump((current+1)%3);
$('#scroll').onclick=()=>{const v=scrollY/range();move(v>.98?0:v+.14)};
const panel=$('dialog');
$('#index').onclick=()=>{
  panel.querySelectorAll('[data-src]').forEach(img=>img.src=img.dataset.src);
  panel.showModal();
};
$('#close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
panel.querySelectorAll('button[data-scene]').forEach(btn=>btn.onclick=()=>{
  panel.close();jump(+btn.dataset.scene);
});
addEventListener('keydown',e=>{
  if(panel.open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();jump((current+(e.key==='ArrowLeft'?2:1))%3);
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
  filter.frequency.setTargetAtTime([550,1150,245][id],audio.currentTime,.35);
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
size();queue();
