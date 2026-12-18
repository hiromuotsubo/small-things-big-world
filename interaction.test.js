const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'dist',name+'.js'),'utf8');
const src=['timeline','touch','journey','pasta'].map(read).join('\n');
const api=vm.runInNewContext(src+'\n;({dragTime,zipPose,tabPose,locate,sceneAddress,vanAxes,drivePose,stairPosition,gestures})');
test('all ten scenes in both directions without interacting',()=>{
  for(const dir of [1,-1])for(let i=0;i<10;i++)for(const p of [.002,.39,.65,.998]){
    const scene=dir>0?i:9-i;
    const value=api.sceneAddress(scene,dir>0?p:1-p);
    for(const reduce of [false,true]){
      const f=api.locate(value+dir,reduce);
      assert.equal(f.id,scene);
      assert.equal(f.fade,0);
      if(!reduce)assert.ok(Math.abs(f.p-(dir>0?p:1-p))<1e-6);
    }
  }
  assert.deepEqual(Object.keys(api.gestures),['0','2','3','7','8']);
});
test('finger and prop move together without crossing a scene boundary',()=>{
  for(const [w,h] of [[390,844],[844,390],[1363,936],[1440,820]])for(const id of [3,7]){
    const pose=id===3?api.tabPose:api.zipPose;
    for(const dy of [-52,52]){
      const p=api.dragTime(id,.34,dy,w,h);
      assert.ok(Math.abs(pose(p,w,h)-pose(.34,w,h)-dy)<.5);
    }
    for(const dy of [-1e5,1e5]){
      const p=api.dragTime(id,.34,dy,w,h);
      assert.equal(api.locate(api.sceneAddress(id,p)).id,id);
    }
  }
});
test('the van turns continuously and all three walkers finish a step',()=>{
  let last;
  for(let n=0;n<=1000;n++){
    const {dx,dy}=api.drivePose(n/1000),{s,c}=api.vanAxes(dx,dy);
    assert.ok(Math.abs(s*s+c*c-1)<1e-8);
    if(last)assert.ok(Math.hypot(last.s-s,last.c-c)<.12);
    last={s,c};
  }
  for(const delay of [0,.16,.33])assert.ok(Number.isInteger(api.stairPosition(1,delay)));
});
function harness(id,reduce=false){
  const hooks={},moves=[];
  const target=prefix=>({addEventListener:(event,cb)=>{hooks[prefix+event]=cb}});
  const button={...target(''),dataset:{},style:{setProperty(){}},querySelector:()=>({dataset:{}}),classList:{remove(){},toggle(){},add(){}},setAttribute(){}};
  let timeout;
  const scope={window:target('win'),document:target('doc'),ambience:{},button,steering:null,touch:{matches:true},w:390,h:844,
    performance:{now:()=>0},reduced:{matches:reduce},queue(){},stopTravel(){},lastPosition:0,
    setTimeout:cb=>{timeout=cb},clearTimeout:()=>{timeout=null},move:v=>moves.push(v)};
  const handles=vm.runInNewContext(src+'\ntargetSpot={id:'+id+',x:190,y:255,width:100,height:95};installHandles(button)',scope);
  handles.sync(id,.31,false);
  let stopped=false;
  const fire=(type,y=255)=>hooks[type]({touches:[{clientX:191,clientY:y}],cancelable:true,preventDefault(){stopped=true}});
  return {button,hooks,fire,moves,hold:()=>timeout?.(),blocked:()=>stopped,advance:ms=>handles.update(ms)};
}
test('an ordinary vertical swipe remains native on every prop',()=>{
  for(const id of [0,2,3,7,8]){
    const a=harness(id);
    a.fire('touchstart');a.fire('touchmove',170);a.hold();a.fire('touchend');a.advance(800);
    assert.equal(a.blocked(),false);assert.equal(a.moves.length,0);
  }
});
test('deliberate holds enable drags only on the flap and slider',()=>{
  for(const id of [3,7]){
    const a=harness(id);
    a.fire('touchstart');a.hold();a.fire('touchmove',id===7?355:155);a.fire('touchend');
    assert.equal(a.blocked(),true);assert.equal(api.locate(a.moves.at(-1)).id,id);
  }
});
test('wheel cancels tap assistance, reduced motion uses a single still',()=>{
  for(const id of [2,3,7])for(const reduce of [false,true]){
    const a=harness(id,reduce);
    a.fire('touchstart');a.fire('touchend');a.advance(300);
    assert.equal(a.moves.length,1);
    if(reduce)assert.equal(api.locate(a.moves[0],true).p,.5);
    a.fire('winwheel');a.advance(1200);assert.equal(a.moves.length,1);
  }
});
test('段の切り替わりで靴を滑らせず、少なくとも片足を接地する',()=>{
  const {footfall,steps}=vm.runInNewContext(src+'\n;({footfall,steps})');
  for(let i=0;i<15;i++){
    for(let j=0;j<=60;j++){
      const feet=[-1,1].map(sign=>footfall(i,j/60,sign));
      assert.equal(feet.filter(f=>!f.moving&&f.level===steps[i]&&f.rise===0).length,1);
    }
    if(i<14)for(const side of [-1,1]){
      assert.equal(footfall(i,1,side).level,footfall(i+1,0,side).level);
    }
  }
});
test('縦長と横長の画面でスクロール中にも案内が表示領域に残る',()=>{
  const position=vm.runInNewContext(src+'\n;cuePosition');
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,720],[1920,1080]]){
    for(const id of [0,2,3,7,8])for(const y of [1,h/2,h-1]){
      const x=w*.7;
      const [dx,dy]=position({x,y,id,width:w*.3,height:h*.28},w,h);
      assert.ok(x+dx>70&&x+dx<w-70&&y+dy>=60&&y+dy<=h-60);
    }
  }
  for(const id of [0,2,3,7,8]){
    const a=harness(id);
    assert.equal(a.button.hidden,false);
    assert.ok(a.button.dataset.verb);
    assert.equal(a.hooks.winscroll,undefined);
  }
});
test('車は両側面から正面を通る81枚の範囲内で補間する',()=>{
  const tile=vm.runInNewContext(src+'\n;turnFrame');
  for(let j=0;j<=800;j++){
    const theta=Math.PI*j/800;
    const {i,mix}=tile(Math.cos(theta),Math.sin(theta));
    assert.ok(i>=0&&i+1<=80&&mix>=0&&mix<=1);
    assert.ok(Math.abs(i+mix-j/10)<1e-9);
  }
});
test('果汁の落ちる位置を縦画面でも旗が遮らない',()=>{
  const pos=vm.runInNewContext(src+'\n;cuePosition');
  for(const w of [320,360,375,390,430,540]){
    const x=w*.482,[dx]=pos({id:8,x,y:310,width:144,height:112},w,812);
    assert.ok(dx-52>w*.064&&x+dx+52<w);
  }
});
test('船が止まると航跡が収まり、戻した位置の船首が一致する',()=>{
  const pose=vm.runInNewContext(src+'\n'+read('canal')+'\n;boatPose');
  let y=-Infinity;
  for(let j=0;j<=200;j++){
    const p=j/200,k=pose(p,170,844,false);
    assert.ok(k.y>=y&&Math.abs(k.x)<=31);y=k.y;
    assert.deepEqual(k,pose(p,170,844,false));
    assert.equal(pose(p,170,844,true).x,0);
  }
  assert.equal(pose(1,170,844,false).sail,0);
});
test('縦横比が変わっても右下の星と灯台の光が重ならない',()=>{
  const position=vm.runInNewContext(src+'\n'+read('twilight')+'\n;starPosition');
  for(let w=320;w<=2400;w+=4){
    const h=800,W=Math.max(w,h*1672/941),H=W*941/1672;
    const lampX=(w-W)*.676+.6715*W,lampY=(h-H)*.75+.66*H;
    const [x,y]=position(4,w,h);
    assert.ok(Math.hypot(x-lampX,y-lampY)>.086*Math.min(h,.92*w),String(w));
    for(let i=0;i<8;i++){
      const [x,y]=position(i,w,h);
      assert.ok(x>w*.11&&x<w*.89&&y>h*.08&&y<h*.75);
    }
  }
});
