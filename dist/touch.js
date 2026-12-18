// An optional handle rides on the moving object. Nothing here gates navigation.
const gestures={
  0:['Tap to sift','Tap to sift sugar'],
  2:['Hold to wind','Hold to wind the fork'],
  3:['Drag up','Drag up to peel the paper'],
  7:['Drag down','Drag down to open the zipper'],
  8:['Tap to squeeze','Tap to squeeze the orange']
};
let targetSpot=null,hand=null,accent=null,assist=null;
function spot(id,x,y,width,height){
  const m=ctx.getTransform();
  targetSpot={id,x:(m.a*x+m.c*y+m.e)/dpr,y:(m.b*x+m.d*y+m.f)/dpr,
    width:Math.max(52,width*m.a/dpr),height:Math.max(52,height*m.d/dpr)};
}
function beat(id){
  return accent?.id===id?accent.phase:1;
}
function zipPose(p,width,height){
  const gap=Math.min(Math.max(width/.77,height*1672/941)*.113,width*.233);
  const r=Math.min(width,height)*.032;
  return -2*r+(height+gap*2.35+r*4)*ease(-.12,.98,p);
}
function paperY(p){return 813-846*ease(0,.76,p)}
function tabPose(p,width,height){
  const W=Math.max(width,Math.min(height*1.776,width*2.53))*(1+.045*p);
  const space=height-W*941/1672;
  return Math.min(space,0)*(1-.94*ease(.15,.91,p))+Math.max(space,0)+(paperY(p)-22)*W/1672;
}
function dragTime(id,p,dy,width,height){
  const pos=id===7?t=>zipPose(t,width,height):
    t=>tabPose(t,width,height);
  const goal=pos(p)+dy;
  let lo=0,hi=id===7?.84:.737;
  for(let i=0;i<16;i++){
    const mid=(lo+hi)/2;
    if((pos(mid)<goal)===(id===7))lo=mid;else hi=mid;
  }
  return (hi+lo)/2;
}
// Keep each label on the same side of the prop as it moves. Leave the
// central stream, suspension line and staircase open to the eye.
function cuePosition(s,width,height){
  const {id,x,y,width:dx,height:dy}=s;
  const narrow=width<570, sign=id===7||id===8?1:-1;
  let cx=x+sign*(dx*.5+(narrow?52:78)),cy=y;
  if(id===0)cy=y+dy*.3;
  if(id===2){cx=x-(narrow?74:115);cy=y+dy*.58+25}
  if(id===3)cy=y-23;
  if(id===8&&narrow){cx=x+Math.min(108,width*.257);cy=y+dy*.58+25}
  if(id===7&&narrow)cx=x+Math.min(width*.263,102);
  const inset=narrow?76:87;
  cx=Math.min(width-inset,Math.max(inset,cx));
  const safe=height<480?68:Math.max(102,height*.115);
  cy=Math.max(safe,Math.min(height-safe,cy));
  return [Math.round(cx-x),Math.round(cy-y)];
}
function installHandles(button){
  let active=null,tick=0;
  const cue=button.querySelector('.cue');
  const drag=id=>id===3||id===7;
  function sync(id,p,mix){
    const s=targetSpot;
    if(hand&&(hand.id!==id||mix))cancel();
    if(mix||!s||s.id!==id||s.y<0||s.y>h||s.x<0||s.x>w){
      if(!hand){active=null;button.hidden=true}
      return;
    }
    const verb=reduced.matches?(touch.matches?'Tap':'Click'):drag(id)&&touch.matches?
      (id===3?'Hold & drag ↑':'Hold & drag ↓'):id===8&&w<570?'Squeeze':
      touch.matches?gestures[id][0]:gestures[id][0].replace('Tap','Click');
    if(active?.id!==id||button.dataset.verb!==verb){
      button.dataset.verb=verb;
      cue.dataset.verb=verb;
      cue.dataset.pull=id===3?'Pull up ↑':'Pull down ↓';
      button.dataset.action=id;
      const label=touch.matches&&drag(id)?'Hold, then '+gestures[id][1].toLowerCase():
        touch.matches?gestures[id][1]:gestures[id][1].replace('Tap','Click');
      button.setAttribute('aria-label',reduced.matches?'Show next pose':label);
    }
    active={...s,p};
    button.hidden=false;
    button.style.width=s.width+'px';button.style.height=s.height+'px';
    button.style.left=s.x+'px';button.style.top=s.y+'px';
    button.classList.toggle('busy',!!(hand||accent||assist||steering));
    button.classList.toggle('still',reduced.matches);
    const [x,y]=cuePosition(s,w,h);
    button.style.setProperty('--cx',x+'px');
    button.style.setProperty('--cy',y+'px');
  }
  function pose(id,p){
    lastPosition=sceneAddress(id,Math.min(.998,Math.max(.002,p)));
    move(1+lastPosition);queue();
  }
  function pulse(id){
    const now=performance.now();
    accent={id,start:now,duration:reduced.matches?360:({0:1070,2:960,3:890,7:960,8:1220})[id],phase:0};
    if(id===0)ambience.touch?.('sugar1',.14,.35,1.03);
    if(id===8)ambience.touch?.('splash',.16,0,1.18,reduced.matches?0:.45);
    if(id===2)ambience.touch?.('strand',.069,.13,.86);
    if(id===3)ambience.touch?.('tear',.086,0,1.21);
    if(id===7)ambience.touch?.('pull',.08,0,.92);
    queue();
  }
  function playTo(id,p,end,duration){
    if(reduced.matches||end<=p)return;
    assist={id,start:performance.now(),from:p,end,duration};
    queue();
  }
  function tap({id,p}){
    pulse(id);
    if(reduced.matches){
      pose(id,p>=.5?.998:.5);return;
    }
    if(id===3)playTo(id,p,Math.min(.75,p+.255),960);
    if(id===7)playTo(id,p,.813,Math.max(520,1710*(.85-p)));
    if(id===2)playTo(id,p,p<.36?.416:.993,p<.36?980:1640);
  }
  function update(now){
    if(assist){
      const {id,start,duration,from,end}=assist,u=clamp((now-start)/duration);
      pose(id,from+(end-from)*ease(0,1,u));
      if(u>=1)assist=null;
    }
    if(accent){
      accent.phase=clamp((now-accent.start)/accent.duration);
      if(accent.phase>=1)accent=null;else queue();
    }
  }
  function release(){
    if(!hand)return;
    const pointer=hand.pointer;
    clearTimeout(tick);hand=null;
    button.classList.remove('gripped','pressing');
    if(pointer!=null&&button.hasPointerCapture(pointer))button.releasePointerCapture(pointer);
    queue();
  }
  function cancel(){
    if(!hand&&!assist&&!accent)return;
    release();accent=assist=null;queue();
  }
  function begin(point,pointer=null){
    if(!active||hand||button.hidden)return;
    stopTravel();assist=null;
    hand={...active,pointer,x0:point.clientX,y0:point.clientY,armed:pointer!=null};
    if(pointer!=null)button.setPointerCapture(pointer);
    const {id,p}=hand;
    if(!reduced.matches&&(drag(id)||id===2))button.classList.add('pressing');
    tick=setTimeout(()=>{
      if(!hand||hand.moved||reduced.matches)return;
      hand.armed=true;
      if(drag(id)){button.classList.add('gripped');return}
      if(id===2||id===0){
        button.classList.remove('pressing');
        hand.held=true;pulse(id);
        playTo(id,p,id===2?.993:.81,(1-p)*(id===2?4000:3200));
      }
    },245);
    queue();
  }
  function track(point){
    const dy=point.clientY-hand.y0;
    if(!hand.moved&&Math.hypot(dy,point.clientX-hand.x0)<5)return;
    hand.moved=true;
    if(reduced.matches||!drag(hand.id)||!hand.armed)return;
    if(!hand.dragging){
      hand.dragging=true;button.classList.remove('pressing','gripped');pulse(hand.id);
    }
    pose(hand.id,dragTime(hand.id,hand.p,dy,w,h));
  }
  function finish(){
    const a=hand;release();
    if(a.held)assist=null;
    else if(!a.moved)tap(a);
    else if(a.dragging){
      const p=locate(lastPosition).p;
      if(a.id===7&&zipPose(p,w,h)>h*.78)playTo(7,p,.85,550);
      if(a.id===3&&p>.58)playTo(3,p,.753,540);
    }
  }
  // Only claim vertical movement after a deliberate hold on a pull tab.
  // Quick swipes, pinches and other objects keep native scrolling.
  button.addEventListener('touchstart',e=>{
    if(e.touches.length===1)begin(e.touches[0]);else cancel();
  },{passive:true});
  button.addEventListener('touchmove',e=>{
    if(hand?.pointer!==null)return;
    if(e.touches.length!==1)return cancel();
    if(hand.armed&&drag(hand.id)&&!reduced.matches&&e.cancelable)e.preventDefault();
    else if(Math.hypot(e.touches[0].clientY-hand.y0,e.touches[0].clientX-hand.x0)>5)return cancel();
    track(e.touches[0]);
  },{passive:false});
  button.addEventListener('touchend',()=>{if(hand?.pointer===null)finish()});
  button.addEventListener('touchcancel',cancel);
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0&&e.pointerType!=='touch')begin(e,e.pointerId);
  });
  button.addEventListener('pointermove',e=>{if(hand?.pointer===e.pointerId)track(e)});
  button.addEventListener('pointerup',e=>{if(hand?.pointer===e.pointerId)finish()});
  for(const type of ['lostpointercapture','pointercancel']){
    button.addEventListener(type,e=>{if(hand?.pointer===e.pointerId)cancel()});
  }
  button.addEventListener('click',e=>{if(!e.detail&&active&&!button.hidden)tap(active)});
  for(const type of ['wheel','keydown','pointerdown','resize','blur','pagehide']){
    window.addEventListener(type,e=>{
      if(type!=='pointerdown'||!e.composedPath().includes(button))cancel();
    },{passive:true,capture:type!=='blur'});
  }
  document.addEventListener('visibilitychange',cancel);
  return {sync,update,cancel};
}
