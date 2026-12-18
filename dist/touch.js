// An optional handle rides on the moving object. Nothing here gates navigation.
const stillActions={0:'build a snowman',2:'swing the pasta',3:'fly a paper plane',
  7:'see a jumping koi',8:'reveal a citrus sun'};
const gestures={
  0:['Tap to sift','Tap to build a snowman'],
  2:['Hold & release','Hold and release the fork to swing the pasta'],
  3:['Drag up','Drag up and release to launch a paper plane'],
  7:['Drag down','Drag down and release to make the koi jump'],
  8:['Tap to squeeze','Tap to squeeze out a citrus sun']
};
let targetSpot=null,hand=null,accent=null;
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
// Gestures are measured in screen space, never in units of story time.
function pullAmount(id,dy,width,height){
  return clamp((id===3?-dy:dy)/Math.min(.21*height,.36*width,175));
}
function strength(id){
  return accent?.id===id?accent.power:0;
}
// Match the value under the finger on the first released frame.
function releasePull(id){
  if(accent?.id!==id)return stretch(id);
  const {phase:t,drawn}=accent;
  return drawn*(1-ease(0,.21,t))+(1-drawn)*ease(0,.08,t)*(1-ease(.08,.24,t));
}
function stretch(id){
  return hand?.id===id?hand.amount:0;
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
  let active=null,tick=0,reset=0;
  const cue=button.querySelector('.cue');
  const drag=id=>id===3||id===7;
  function sync(id,p,mix){
    const s=targetSpot;
    if((hand||accent)&&(active?.id!==id||mix||!s||active.p!==p))cancel();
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
      cue.dataset.pull=id===2?'Release':id===3?'Pull up ↑':'Pull down ↓';
      button.dataset.action=id;
      const label=touch.matches&&drag(id)?'Hold, then '+gestures[id][1].toLowerCase():
        touch.matches?gestures[id][1]:gestures[id][1].replace('Tap','Click');
      button.setAttribute('aria-label',reduced.matches?verb+' to '+stillActions[id]:label);
    }
    active={...s,p};
    button.hidden=false;
    button.style.width=s.width+'px';button.style.height=s.height+'px';
    button.style.left=s.x+'px';button.style.top=s.y+'px';
    button.classList.toggle('busy',!!(hand||accent||steering));
    button.classList.toggle('still',reduced.matches);
    const [x,y]=cuePosition(s,w,h);
    button.style.setProperty('--cx',x+'px');
    button.style.setProperty('--cy',y+'px');
  }
  function pulse(id,power=1,drawn=0){
    const still=reduced.matches;
    accent={id,start:performance.now(),duration:still?2300:({0:3400,2:2380,3:2180,7:2140,8:3650})[id],
      power,drawn,phase:still?({0:.57,2:.29,3:.41,7:.355,8:.53})[id]:0};
    clearTimeout(reset);
    if(still)reset=setTimeout(cancel,accent.duration);
    if(id===0)ambience.touch?.('sugar1',.14,.35,1.03);
    if(id===8)ambience.touch?.('grip',.064,0,.86);
    if(id===2)ambience.touch?.('strand',.082*power,.13,.86);
    if(id===3)ambience.touch?.('tear',.086,0,1.21);
    if(id===7)ambience.touch?.('pull',.08,0,.92);
    queue();
  }
  function update(now){
    if(hand?.held){
      hand.amount=ease(0,730,now-hand.start);
      if(hand.amount<1)queue();
    }
    if(!accent)return;
    const {start,duration,id,phase}=accent;
    const u=clamp((now-start)/duration);
    if(u>=1){accent=null;return}
    if(reduced.matches)return;
    accent.phase=u;
    // Fire on contact, so cancelling the gesture also cancels pending sounds.
    if(id===7&&phase<.53&&u>=.53)ambience.touch?.('splash',.13,.2,1.14);
    if(id===8&&phase<.18&&u>=.18)ambience.touch?.('splash',.15,0,1.18);
    if(id===3&&phase<.13&&u>=.13)ambience.touch?.('wing',.066,.16,1.3);
    queue();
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
    if(!hand&&!accent)return;
    clearTimeout(reset);release();accent=null;queue();
  }
  function begin(point,pointer=null){
    if(!active||hand||button.hidden)return;
    clearTimeout(reset);accent=null;
    hand={...active,pointer,amount:0,x0:point.clientX,y0:point.clientY,armed:pointer!=null};
    if(pointer!=null)button.setPointerCapture(pointer);
    const {id}=hand;
    if(!reduced.matches&&(drag(id)||id===2))button.classList.add('pressing');
    tick=setTimeout(()=>{
      if(!hand||hand.moved||reduced.matches)return;
      hand.armed=true;
      if(drag(id)){button.classList.add('gripped');return}
      if(id===2){
        button.classList.remove('pressing');
        button.classList.add('gripped');
        hand.held=true;hand.start=performance.now();queue();
      }
    },245);
    queue();
  }
  function track(point){
    const dy=point.clientY-hand.y0;
    if(!hand.moved&&Math.hypot(dy,point.clientX-hand.x0)<5)return;
    hand.moved=true;
    if(reduced.matches||!drag(hand.id)||!hand.armed)return;
    hand.dragging=true;button.classList.remove('pressing','gripped');
    hand.amount=pullAmount(hand.id,dy,w,h);queue();
  }
  function finish(){
    const a=hand;release();
    if(a.held||a.dragging){
      if(a.dragging&&a.amount<.045)return;
      pulse(a.id,.55+.8*a.amount,a.amount);
    }else if(!a.moved)pulse(a.id);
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
  button.addEventListener('click',e=>{if(!e.detail&&active&&!button.hidden)pulse(active.id)});
  for(const type of ['wheel','keydown','pointerdown','resize','blur','pagehide']){
    window.addEventListener(type,e=>{
      if(type!=='pointerdown'||!e.composedPath().includes(button))cancel();
    },{passive:true,capture:type!=='blur'});
  }
  document.addEventListener('visibilitychange',cancel);
  return {sync,update,cancel};
}
