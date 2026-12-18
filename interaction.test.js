const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'dist',name+'.js'),'utf8');
const src=['timeline','touch','journey','pasta'].map(read).join('\n');
const api=vm.runInNewContext(src+'\n;({pullAmount,zipPose,locate,sceneAddress,vanAxes,drivePose,stairPosition,gestures})');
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
test('引く距離に応じて強くなり、逆方向や画面外で値が飛ばない',()=>{
  for(const [w,h] of [[390,844],[844,390],[1363,936],[1440,820]])for(const id of [3,7]){
    const dir=id===3?-1:1,amount=y=>api.pullAmount(id,y*dir,w,h);
    assert.equal(amount(-90),0);
    assert.ok(0<amount(20)&&amount(20)<amount(50));
    assert.equal(amount(1e5),1);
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
function harness(id,reduce=false,progress=.31){
  const hooks={},moves=[];
  const target=prefix=>({addEventListener:(event,cb)=>{hooks[prefix+event]=cb}});
  const classes=new Set();
  const button={...target(''),dataset:{},style:{setProperty(){}},querySelector:()=>({dataset:{}}),
    classList:{remove(...names){names.forEach(n=>classes.delete(n))},toggle(n,on){if(on)classes.add(n);else classes.delete(n)},add(n){classes.add(n)}},
    setAttribute(){}};
  let timeout;
  const scope={window:target('win'),document:target('doc'),ambience:{},button,steering:null,touch:{matches:true},w:390,h:844,
    performance:{now:()=>0},reduced:{matches:reduce},queue(){},stopTravel(){},lastPosition:0,
    setTimeout:cb=>{timeout=cb},clearTimeout:()=>{timeout=null},move:v=>moves.push(v)};
  const context=vm.createContext(scope);
  const handles=vm.runInContext(src+'\ntargetSpot={id:'+id+',x:190,y:255,width:100,height:95};installHandles(button)',context);
  handles.sync(id,progress,false);
  let stopped=false;
  const fire=(type,y=255)=>hooks[type]({touches:[{clientX:191,clientY:y}],cancelable:true,preventDefault(){stopped=true}});
  return {button,classes,hooks,fire,moves,scope,
    effect:()=>vm.runInContext('accent',context),
    sync:p=>handles.sync(id,p,false),hold:()=>timeout?.(),blocked:()=>stopped,advance:ms=>handles.update(ms)};
}
test('an ordinary vertical swipe remains native on every prop',()=>{
  for(const id of [0,2,3,7,8]){
    const a=harness(id);
    a.fire('touchstart');a.fire('touchmove',170);a.hold();a.fire('touchend');a.advance(800);
    assert.equal(a.blocked(),false);assert.equal(a.moves.length,0);
  }
});
test('紙と引き手を離すと、本編の位置を変えずに専用演出が始まる',()=>{
  for(const id of [3,7]){
    const a=harness(id);
    a.fire('touchstart');a.hold();a.fire('touchmove',id===7?355:155);a.fire('touchend');
    assert.equal(a.blocked(),true);assert.equal(a.moves.length,0);
    assert.equal(a.effect().id,id);assert.ok(a.effect().drawn>.5);
    a.advance(5000);assert.equal(a.effect(),null);assert.equal(a.moves.length,0);
  }
});
test('全5景でタップ・キーボード・繰り返し操作はスクロール位置を変えない',()=>{
  for(const id of [0,2,3,7,8])for(const reduce of [false,true]){
    const a=harness(id,reduce);
    a.scope.lastPosition=api.sceneAddress(id,.31);
    for(const trigger of [()=>{a.fire('touchstart');a.fire('touchend')},()=>a.hooks.click({detail:0})]){
      trigger();const start=a.effect().phase;
      assert.equal(a.effect().id,id);
      a.advance(350);
      if(reduce)assert.equal(a.effect().phase,start);
      else assert.ok(a.effect().phase>start);
      a.advance(4800);
      assert.equal(a.effect(),null);assert.equal(a.moves.length,0);
      assert.equal(a.scope.lastPosition,api.sceneAddress(id,.31));
    }
  }
});
test('ホイール、スワイプによる位置変更、画面離脱は専用演出を中断する',()=>{
  for(const id of [0,2,3,7,8])for(const stop of ['winwheel','winblur','winresize','docvisibilitychange','scroll']){
    const a=harness(id);
    a.fire('touchstart');a.fire('touchend');a.advance(100);
    assert.ok(a.effect());
    if(stop==='scroll')a.sync(.32);else a.fire(stop);
    assert.equal(a.effect(),null);assert.equal(a.moves.length,0);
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
test('階段では支持脚の靴底を固定し、最後に両足をそろえる',()=>{
  const {stairGait,steps}=vm.runInNewContext(src+'\n;({stairGait,steps})');
  for(const [delay,side,scale] of [[0,.36,1],[.16,.69,.84],[.33,.44,.94]]){
    let prev;
    for(let n=0;n<=1600;n++){
      const g=stairGait(n/1600,delay,side,scale,false);
      assert.ok(g.feet.some(f=>steps.includes(f.fy)));
      assert.ok(g.feet.every(f=>f.fy>g.hip&&f.fy<=f.level));
      if(prev){
        for(const [i,f] of g.feet.entries()){
          const a=prev.feet[i];
          if(f.fy===a.fy)assert.equal(f.fx,a.fx);
          assert.ok(Math.hypot(f.fx-a.fx,f.fy-a.fy)<8);
        }
      }
      prev=g;
    }
    assert.equal(prev.feet[0].fy,prev.feet[1].fy);
  }
});
test('パスタは空中で両手を固定し、スクロールで着地して手を放す',()=>{
  const pose=vm.runInNewContext(src+'\n'+read('peaks')+'\n;reachPose');
  assert.ok(pose(.28).hold>pose(.28).front);
  for(const p of [.45,.65,.85])assert.equal(pose(p).hold*pose(p).front,1);
  assert.ok(pose(.92).hold>pose(.92).front);
  assert.equal(pose(.993).front+pose(.993).hold+pose(.993).leg,0);
  const powers=[];
  for(const ms of [180,800]){
    const a=harness(2,false,.596);
    a.fire('touchstart');a.hold();a.advance(ms);
    assert.equal(a.effect(),null);
    a.fire('touchend');powers.push(a.effect().power);
    a.advance(5000);assert.equal(a.moves.length,0);
  }
  assert.ok(powers[1]>powers[0]);
});
test('魚群は船首の前で左右に分かれ、同じスクロール位置で同じ位置に戻る',()=>{
  const poses=vm.runInNewContext(src+'\n'+read('scenes')+'\n'+read('canal')+'\n;({fishPose,boatPose})',
    {document:{querySelector:()=>({getContext(){}})}});
  for(const [width,height] of [[320,568],[844,390],[1280,720]]){
    const gap=Math.min(Math.max(width/.77,height*1672/941)*.113,width*.233),r=Math.min(width,height)*.032;
    for(let j=0;j<8;j++){
      let crossed=false;
      for(let n=290;n<1000;n+=2){
        const p=n/1000,b=poses.boatPose(p,gap,height,false),f=poses.fishPose(p,j,gap,height,r);
        assert.ok(Math.abs(f.x)<gap);
        if(Math.abs(b.y-f.y)<1.8*r){
          crossed=true;assert.ok((f.x-b.x)*(j%2?1:-1)>r);
        }
      }
      assert.ok(crossed);
      const after=poses.fishPose(.61,j,gap,height,r);
      poses.fishPose(.41,j,gap,height,r);
      assert.deepEqual(poses.fishPose(.61,j,gap,height,r),after);
    }
  }
});

test('長押しの合図は操作開始と中断で消え、視差低減時には出さない',()=>{
  for(const id of [3,7]){
    const a=harness(id);
    assert.ok(a.button.dataset.verb.endsWith(id===3?'↑':'↓'));
    a.fire('touchstart');assert.ok(a.classes.has('pressing'));
    a.hold();assert.ok(a.classes.has('gripped'));
    a.fire('touchmove',id===3?154:355);
    assert.ok(!a.classes.has('pressing')&&!a.classes.has('gripped'));
    a.fire('touchcancel');
    a.fire('touchstart');a.fire('touchcancel');a.hold();
    assert.ok(!a.classes.has('pressing')&&!a.classes.has('gripped'));
    const b=harness(id,true);
    b.fire('touchstart');b.hold();
    assert.ok(!b.classes.has('pressing')&&!b.classes.has('gripped'));
  }
});

const motion=vm.runInNewContext([src,read('tides'),read('canal'),read('twilight'),
  ';({wheelPhase,chassis,wingPose,juiceSection,pullPose})'].join('\n'),{TAU:2*Math.PI});

test('カーブの往復で車輪の位相と車体の傾きが同じ位置に戻る',()=>{
  const samples=Array.from({length:721},(_,i)=>motion.wheelPhase(i/720));
  for(let i=720;i>=0;i--){
    assert.equal(motion.wheelPhase(i/720),samples[i]);
    if(i)assert.ok(samples[i]>=samples[i-1]);
    assert.ok(Math.abs(motion.chassis(i/720))<=1);
  }
  assert.ok(samples.at(-1)>2*Math.PI);
  assert.equal(Math.abs(motion.chassis(1)),0);
});
test('各旋回角で翼が同じ行に収まり、滑空時は翼を伸ばす',()=>{
  for(let row=0;row<5;row++)for(let i=-80;i<=80;i++){
    const bank=(row-2)/2;
    for(const glide of [0,.5,1]){
      const frame=motion.wingPose(i*.15,bank,glide);
      assert.equal(Math.floor(frame/25),row);
      assert.equal(frame%25===24,glide===1);
    }
  }
});
test('果汁の流れ始めと終わりは落下距離に応じて遅れる',()=>{
  for(let j=0;j<=50;j++){
    const v=j/50,delay=.094*Math.sqrt(v);
    for(const [time,flow] of [[.02,0],[.09,1],[.15,0]]){
      const {radius,flux}=motion.juiceSection(time+delay,v);
      assert.ok(radius>=0);
      assert.equal(flux,flow);
    }
  }
});
test('視差低減時には引き手を揺らさず、持ち上げない',()=>{
  for(let i=0;i<=100;i++){
    const {swing,lift,depth}=motion.pullPose(i/100,.35,true);
    assert.deepEqual([swing,lift,depth],[0,0,1]);
  }
  assert.ok(motion.pullPose(.3,.35,false).depth<1);
});
