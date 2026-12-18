const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'dist',name+'.js'),'utf8');
const src=['timeline','journey','pasta'].map(read).join('\n');
const api=vm.runInNewContext(src+'\n;({locate,sceneAddress,vanAxes,drivePose,stairPosition})');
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
test('車は両側面から正面を通る81枚の範囲内で補間する',()=>{
  const tile=vm.runInNewContext(src+'\n;turnFrame');
  for(let j=0;j<=800;j++){
    const theta=Math.PI*j/800;
    const {i,mix}=tile(Math.cos(theta),Math.sin(theta));
    assert.ok(i>=0&&i+1<=80&&mix>=0&&mix<=1);
    assert.ok(Math.abs(i+mix-j/10)<1e-9);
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
test('先頭は旗の横で両足を固定して呼吸し、後続は歩き続ける',()=>{
  const {climbTime,summitStart,summitPose,stairGait,steps}=vm.runInNewContext(src+
    '\n;({climbTime,summitStart,summitPose,stairGait,steps})');
  const top=p=>stairGait(climbTime(p,0),0,.36,1,false);
  const planted=top(summitStart);
  assert.ok(planted.feet.every(foot=>foot.fy===steps.at(-1)));
  assert.equal(summitPose(1),summitPose(summitStart));
  assert.equal(summitPose(1),188);
  for(let i=1;i<460;i++){
    const p=summitStart+(1-summitStart)*i/460;
    assert.deepEqual(top(p),planted);
    for(const delay of [.16,.33])assert.equal(climbTime(p,delay),p);
    const frame=summitPose(p);
    assert.ok(frame>=483&&Math.ceil(frame)<529);
    assert.ok(frame>=summitPose(p-.0001));
  }
});
test('パスタは空中で両手を固定し、スクロールで着地して手を放す',()=>{
  const pose=vm.runInNewContext(src+'\n'+read('peaks')+'\n;reachPose');
  assert.ok(pose(.28).hold>pose(.28).front);
  for(const p of [.45,.65,.85])assert.equal(pose(p).hold*pose(p).front,1);
  assert.ok(pose(.92).hold>pose(.92).front);
  assert.equal(pose(.993).front+pose(.993).hold+pose(.993).leg,0);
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
    const {swing,lift,depth}=motion.pullPose(i/100,true);
    assert.deepEqual([swing,lift,depth],[0,0,1]);
  }
  assert.ok(motion.pullPose(.3,false).depth<1);
});

test('本編に操作用のレイヤーを置かず、目次・音・前後移動を残す',()=>{
  const html=fs.readFileSync(path.join(__dirname,'dist','index.html'),'utf8');
  assert.doesNotMatch(html,/hand-icon|touch\.js|id="handle"|Interactive/);
  for(const id of ['index','sound','home','prev','next','scroll']){
    assert.ok(html.includes('id="'+id+'"'));
  }
  const scripts=[...html.matchAll(/defer src="(.+?)\.js"/g)].map(m=>read(m[1])).join('\n');
  assert.doesNotMatch(scripts,/installHandles|targetSpot|touchmove|setPointerCapture/);
  assert.match(read('main'),/addEventListener\('scroll',queue,\{passive:true\}\)/);
});
test('車体の沈みと揺り戻しは往復で同じ。正面を横切るときも接地範囲内',()=>{
  const {chassis}=vm.runInNewContext(src+'\n;({chassis})');
  const samples=Array.from({length:1001},(_,i)=>chassis(i/1000));
  assert.ok(Math.min(...samples)<-.3&&Math.max(...samples)>.3);
  assert.equal(Math.abs(samples[0])+Math.abs(samples.at(-1)),0);
  for(let i=1000;i>=0;i--){
    assert.equal(samples[i],chassis(i/1000));
    assert.ok(Math.abs(samples[i])<=1);
    if(i)assert.ok(Math.abs(samples[i]-samples[i-1])<.1);
  }
});
test('チーズの穴と灯台が縦横の表示領域内に残る',()=>{
  const eye=vm.runInNewContext(read('voyage')+'\n;cheeseWindow');
  for(const [w,h] of [[320,720],[390,844],[768,1024],[1440,820],[844,390]]){
    const [x,y,r]=eye(w,h);
    assert.ok(x-r>0&&x+r<w&&y-r>0&&y+r<h);
    const W=Math.max(w,h*1672/941),lamp=(w-W)*.676+.6715*W;
    assert.ok(lamp>0&&lamp<w);
  }
});
test('削り片の展開は羽ばたきの中立姿勢に接続する',()=>{
  const poses=[];
  const {swallow}=vm.runInNewContext(src+'\n'+read('tides')+'\n;({swallow})',{
    TAU:2*Math.PI,ctx:{save(){},translate(){},rotate(){},restore(){}},art:{},
    figurine:(_,pos)=>poses.push(pos)
  });
  for(let i=0;i<=25;i++)swallow(0,0,40,0,0,i/25);
  assert.deepEqual(poses,[...Array.from({length:25},(_,i)=>i+125),50]);
});
test('紅葉前後の空を同じ緑にそろえ、金属、枝、鉛筆と透明度を保つ',()=>{
  const {matchBackdrop,preparePlate}=vm.runInNewContext(src+'\n;({matchBackdrop,preparePlate})');
  const background=[[169,178,122],[181,187,135],[184,193,140],[171,185,128]];
  const details=[205,146,61,255,53,26,11,255,192,26,12,255,115,143,42,255];
  const pixels=new Uint8ClampedArray([...background.flatMap(rgb=>[...rgb,191]),...details]);
  matchBackdrop(pixels);
  assert.deepEqual(Array.from(pixels),[...background.flatMap(()=>[173,182,126,191]),...details]);
  assert.equal(preparePlate('chocolate',pixels),pixels);
});
test('段ボールとテープの背景は撮影差を吸収し、繊維とタイヤを変えない',()=>{
  const {studioKey,backdrops}=vm.runInNewContext(src+'\n;({studioKey,backdrops})');
  for(const [name,a,b,detail] of [
    ['carton',[149,216,223],[139,202,206],[239,185,126]],
    ['bare',[253,214,106],[250,203,88],[54,44,40]]
  ]){
    const data=new Uint8ClampedArray([...a,253,...b,255,...detail,245]);
    studioKey(data,backdrops[name]);
    assert.deepEqual([...data],[...backdrops[name],253,...backdrops[name],255,...detail,245]);
  }
});
test('各削り片は刃の動く間に離れ、切削量は逆再生でも同じ',()=>{
  const {releaseTime,chocolateWear,pencilFeed}=vm.runInNewContext(src+'\n'+read('tides')+
    '\n;({releaseTime,chocolateWear,pencilFeed})');
  const births=Array.from({length:30},(_,i)=>releaseTime(i));
  assert.equal(new Set(births).size,30);
  for(const t of births){
    assert.ok(Math.abs(Math.sin(t*26))>.3);
    assert.ok(chocolateWear(t+.004)>chocolateWear(t-.004));
  }
  for(const wear of [chocolateWear,pencilFeed]){
    const cuts=Array.from({length:1001},(_,i)=>wear(i/1000));
    assert.equal(cuts[0],0);assert.equal(cuts.at(-1),1);
    for(let i=1000;i>0;i--){
      assert.equal(wear(i/1000),cuts[i]);
      assert.ok(cuts[i]>=cuts[i-1]);
    }
  }
});
test('スプーンと粉糖の落下口は縦長・横長ともに山頂上に収まる',()=>{
  for(const [w,h] of [[375,738],[430,932],[1440,810],[844,390]]){
    const {mountainFrame,sievePose}=vm.runInNewContext(src+'\n'+read('mountain')+'\n;({mountainFrame,sievePose})',{w,h});
    const frame=mountainFrame(.002,false),[x,y]=sievePose(.002,false,frame);
    assert.ok(y>frame.width*.24&&y<frame.peakY);
    assert.ok(x>0&&x<w&&Math.abs(x-frame.peakX)<frame.width*.01);
  }
});
test('スマホの縦横で下端をぼかさず、草地と紅葉が画面の下まで続く',()=>{
  for(const [w,h] of [[320,720],[390,762],[435,850],[430,932],[844,390],[932,430]]){
    const {stageFrame,lens,extendGround}=vm.runInNewContext(read('motion')+
      '\n;({stageFrame,lens,extendGround})',{w,h});
    // Neither pass should need a temporary canvas or a readback on phones.
    lens(.124);
    extendGround('#756e3c');
    for(const [name,zoom] of [['bare',.021],['brass',.052]]){
      for(let i=0;i<=32;i++){
        const {y,H}=stageFrame(name,.5,1+zoom*i/32,i/32);
        assert.ok(y+H>=h-1e-6,name+' '+w+'x'+h);
      }
    }
  }
});
test('段ボールの足元にスマホのタイトル用の余白を残し、PCの前景は保つ',()=>{
  const frame=(w,h)=>vm.runInNewContext(read('motion')+'\n;stageFrame',{w,h});
  const phone=frame(390,762)('carton');
  assert.ok(phone.y+phone.H<.88*762);
  const desktop=frame(768,1024)('bare');
  assert.ok(desktop.y+desktop.H<1024);
});
