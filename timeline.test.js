const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const vm=require('node:vm');
const {frame,count}=require('./dist/timeline.js');

test('山から星座まで十景を順番に通る',()=>{
  assert.equal(count,10);
  assert.deepEqual(frame(0),frame(1));
  assert.equal(frame(-.001).id,count-1);
  assert.equal(frame(1.001).id,0);
  for(let i=0;i<count;i++){
    assert.equal(frame((i+.105)/count).id,i);
    assert.ok(Math.abs(frame((i+.5)/count).p-.5)<1e-8);
  }
});
test('停止と逆送りで同じ位置に同じ進行度を返す',()=>{
  const points=Array.from({length:1201},(_,i)=>i/1200);
  const forward=points.map(x=>frame(x));
  assert.deepEqual(forward,points.toReversed().map(x=>frame(x)).reverse());
  for(let i=1;i<forward.length-1;i++){
    const a=forward[i-1],b=forward[i];
    assert.ok(b.id>a.id || b.p>=a.p);
  }
});
test('全10境界で前景と次景の端点をつなぎの中央に合わせる',()=>{
  for(let i=1;i<=count;i++){
    const a=frame(i/count-1e-8),b=frame(i/count);
    assert.ok(Math.abs(a.fade-.5)<1e-8);
    assert.equal(b.fade,.5);assert.equal(b.neighbor,a.id);assert.equal(a.neighbor,b.id);
    assert.equal(a.p,1);assert.equal(b.p,0);
  }
});
test('動きを減らす場合は各景を三段階で表示',()=>{
  for(let i=0;i<count;i++){
    const steps=[.1,.5,.9].map(t=>frame((i+t)/count,true));
    assert.deepEqual(steps.map(s=>s.p),[0,.5,1]);
    assert.ok(steps.every(s=>s.fade===0));
  }
});
test('本番HTMLの順にスクリプトを読み、各描画関数と全素材を照合',()=>{
  const html=readFileSync('dist/index.html','utf8');
  const files=[...html.matchAll(/defer src="(.+?)"/g)].map(m=>m[1]);
  assert.equal(files.pop(),'main.js');
  const sandbox={document:{querySelector:()=>({getContext:()=>({})})}};
  const code=files.map(n=>readFileSync('dist/'+n,'utf8')).join('\n');
  const items=vm.runInNewContext(code+'\ncollection',sandbox);
  assert.equal(items.length,count);
  assert.equal(new Set(items.map(x=>x[1])).size,count);
  for(const [name,draw,art] of items){
    assert.equal(typeof draw,'function',name);
    for(const key of art)assert.ok(existsSync('dist/art/'+key+'.webp'),key);
  }
  assert.ok(existsSync('dist/art/previews.webp'));
});

test('周回をまたいでも同じ絵を返し、星座の終端と山の開始を結ぶ',()=>{
  for(let i=-120;i<=120;i++){
    const t=i/137;
    assert.deepEqual(frame(t),frame(t+1));
    assert.deepEqual(frame(t),frame(t-1));
  }
  assert.equal(frame(0).neighborPhase,1);
  assert.equal(frame(.9999).neighborPhase,0);
});

test('目次と単体版に未使用の素材や廃止した景を残さない',()=>{
  const {readdirSync}=require('node:fs');
  const scripts=readFileSync('dist/index.html','utf8');
  const code=[...scripts.matchAll(/defer src="(.+?)"/g)]
    .filter(m=>m[1]!=='main.js').map(m=>readFileSync('dist/'+m[1],'utf8')).join('\n');
  const items=vm.runInNewContext(code+'\ncollection',{document:{querySelector:()=>({getContext:()=>({})})}});
  const used=new Set(['previews',...items.flatMap(item=>item[2])]);
  assert.deepEqual(new Set(readdirSync('dist/art').filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5))),used);
  assert.equal(items.at(-1)[0],'Paper Orion');
  assert.doesNotMatch(scripts+code,/coffee|galaxy|Mint Break|toothpaste|surfer/i);
});

function motionModel(){
  const files=['timeline','peaks','journey'];
  return vm.runInNewContext(files.map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n')+
    '\n;({payout,pouring})');
}

test('瓶が傾き、流出した分だけ遅れて積もり、最後に流れが止まる',()=>{
  const {pouring}=motionModel();
  assert.equal(pouring(0).flow,0);
  assert.ok(pouring(.1).tilt<pouring(0).tilt);
  assert.ok(pouring(.39).flow>0);
  assert.ok(pouring(.4).y<pouring(.1).y);
  for(let i=1;i<=500;i++){
    const a=pouring((i-1)/500),b=pouring(i/500);
    assert.ok(a.out<=b.out && a.settle<=b.settle && b.settle<=b.out);
  }
  assert.equal(pouring(1).out,1);
  assert.equal(pouring(1).settle,1);
  assert.equal(pouring(1).flow,0);
});

test('道が伸びると同時にテープが回転し、巻き径が小さくなる',()=>{
  const {payout}=motionModel();
  let prev=payout(0);
  for(let i=1;i<=500;i++){
    const curr=payout(i/500);
    assert.ok(curr.radius<prev.radius && curr.angle<prev.angle);
    assert.ok(Math.abs((prev.angle-curr.angle)*(prev.radius+curr.radius)/2-
      (curr.length-prev.length))<1e-8);
    prev=curr;
  }
});

test('運河から夕景、星空へ進み、目次の各写真と説明が一対一で対応する',()=>{
  const html=readFileSync('dist/index.html','utf8');
  const files=[...html.matchAll(/defer src="(.+?)"/g)].map(m=>m[1]).filter(n=>n!=='main.js');
  const code=files.map(n=>readFileSync('dist/'+n,'utf8')).join('\n');
  const {collection,postcards,descriptions}=vm.runInNewContext(code+'\n;({collection,postcards,descriptions})',
    {document:{querySelector:()=>({getContext:()=>({})})}});
  assert.deepEqual(Array.from(collection.slice(-3),c=>c[0]),['Unzip the Canal','Citrus Dusk','Paper Orion']);
  assert.equal(postcards.length,count);
  assert.equal(descriptions.length,count);
  assert.ok(postcards.every(p=>p>0&&p<1));
  assert.doesNotMatch(code+html+readFileSync('dist/main.js','utf8'),/chapters|<h3|ひとさじの粉砂糖|スクロールで、身近なもの/);
});

test('題字と目次と全景の見出しに欠けた字形がない',()=>{
  const files=['timeline','lettering','collection'];
  const script=files.map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n');
  const titles=[...script.matchAll(/\['([^']+)',\w+,\[/g)].map(m=>m[1]);
  assert.equal(titles.length,count);
  const {wordmark,caption}=vm.runInNewContext(script.split('const collection=')[0]+';({wordmark,caption})');
  assert.match(wordmark(),/class="seed"/);
  for(const text of ['Scene Index',...titles]){
    assert.equal(caption(text).match(/<path/g).length,text.replaceAll(' ','').length);
    assert.ok(caption(text).includes('>'+text+'</span>'));
  }
});

test('操作するまで無音。音源はオフラインで生成でき、全10景の音が揃う',()=>{
  const html=readFileSync('dist/index.html','utf8');
  assert.match(html,/id="sound"[^>]*aria-pressed="false"/);
  const files=['timeline','scenes','journey','peaks','twilight','sound'];
  const source=files.map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n');
  const {bank,score,installSound,stairPosition,climbTime,summitStart}=vm.runInNewContext(source+
    '\n;({bank:soundStudio(),score:foleyScore(),installSound,stairPosition,climbTime,summitStart})',
    {document:{querySelector:()=>({getContext:()=>({})}),addEventListener(){}},
      window:{AudioContext:class{constructor(){throw Error('autoplay')}},addEventListener(){}}});
  const button={};
  installSound(button);
  assert.equal(typeof button.onclick,'function');
  for(const [key,{samples,rate}] of bank){
    assert.equal(rate,24000);
    assert.ok(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<=1),key);
    assert.ok(samples.some(x=>Math.abs(x)>.8),key);
    assert.equal(Math.abs(samples[0]),0);
    assert.equal(Math.abs(samples.at(-1)),0);
  }
  assert.equal(score.length,10);
  for(const [i,events] of score.entries()){
    assert.ok(events.length>0);
    for(const e of events)assert.ok(bank.has(e.k)&&e.p>0&&e.p<=1);
  }
  const used=new Set([...score.flat().map(e=>e.k),'motor','zip']);
  assert.deepEqual([...new Set(score[0].map(e=>e.k))],['sugar0','sugar1','sugar2']);
  assert.ok(score[0].every(e=>e.p<.78));
  assert.deepEqual(new Set(bank.keys()),used);
  for(const [name,clip] of bank){
    assert.ok(!clip.loop&&clip.samples.length<=2.5*clip.rate,name);
  }
  assert.deepEqual(Array.from(score[1],e=>e.k),['powder','powder','skid','snow','powder']);
  assert.ok(score[1][0].p>.131&&score[1][0].p<.3);
  assert.deepEqual(Array.from(score[2],e=>e.k),['strand','grip','strand','landing']);
  assert.ok(score[2][0].p>.1&&score[2][0].p<.383);
  const footsteps=score[3].filter(e=>e.k==='step');
  assert.equal(footsteps.length,15);
  footsteps.forEach(({p},i)=>{
    assert.ok(p<summitStart);
    assert.ok(Math.abs(stairPosition(climbTime(p,0),0)-i-1)<.001);
  });
  assert.deepEqual(Array.from(score[8],e=>e.k),['pulp','splash','pulp','splash','pulp','splash']);
  for(let i=0;i<6;i+=2)assert.ok(Math.abs(score[8][i+1].p-score[8][i].p-.094)<1e-6);
  assert.ok(score[6].some(e=>e.k==='wing'&&e.p===.51+.49*.42));
  assert.equal(score[9].length,17);
  assert.equal(score[9].filter(e=>e.k==='snap').length,8);
  assert.equal(score[9].filter(e=>e.k==='star').length,8);
  assert.equal(score[9].at(-1).k,'resolve');
  assert.ok(score[9].at(-1).p>score[9].at(-2).p);
});
test('巻き取り中に麺が伸びず、握った位置に端が追従する',()=>{
  const {winch,crossing,coilFrames}=vm.runInNewContext(
    ['timeline','pasta','peaks'].map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+
    '\nconst TAU=2*Math.PI;({winch,crossing,coilFrames})');
  for(const ratio of [2.3,1.78,1,.42,.32]){
    const U=Math.min(1,.92*ratio);
    let prev=Infinity;
    for(let i=450;i<=898;i++){
      const p=i/1000,{pull,footY,base,top,size,home}=crossing(p,ratio,1,U);
      const hand=footY-size*.94;
      const {length,offset}=winch(p,1,pull,base,top,size,home,hand);
      assert.ok(length>0&&length<=prev);
      assert.ok(Math.abs(home+offset+length-hand-.15*size)<1e-9);
      prev=length;
    }
  }
  assert.deepEqual(coilFrames(0),coilFrames(2*Math.PI));
  const seam=coilFrames(-.00001);
  assert.equal(seam.first,95);assert.equal(seam.next,0);assert.ok(seam.mix>.99);
});

test('長さの異なる各景で作品の中央、境界、逆送りが一致する',()=>{
  const {address,sceneAddress,locate,seam,total,distances}=require('./dist/timeline.js');
  assert.equal(distances.length,count);
  for(let i=0;i<count;i++){
    const mid=locate(sceneAddress(i,.5)),edge=address(i);
    assert.equal(mid.id,i);
    assert.ok(Math.abs(mid.p-.5)<1e-7);
    assert.equal(locate(edge).fade,.5);
    for(let k=0;k<=100;k++){
      const x=edge+(k-50)*seam/(50*total);
      assert.deepEqual(locate(x),locate(x+1));
      assert.equal(locate(x,true).fade,0);
    }
  }
});
test('全景の途中と両端でも箱庭の描画を一度だけ呼ぶ',()=>{
  const calls=[];
  const collection=Array.from({length:count},(_,i)=>[null,(p,still)=>calls.push([i,p,still])]);
  const draw=vm.runInNewContext(readFileSync('dist/voyage.js','utf8')+'\n;drawScene',{collection});
  for(let id=0;id<count;id++){
    for(const still of [false,true]){
      for(const p of [0,.41,.53,.66,.75,.88,.95,1,.75,.53,0]){
        draw(id,p,still);
        assert.deepEqual(calls.splice(0),[[id,p,still]]);
      }
    }
  }
});

test('タブとホーム用の画像が揃い、共有画像と正規URLの配信先が一致する',()=>{
  const html=readFileSync('dist/index.html','utf8');
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.ok(canonical.startsWith('https://'));
  assert.ok(html.includes('property="og:url" content="'+canonical+'"'));
  for(const key of ['og:image','twitter:image']){
    assert.ok(html.includes(key+'" content="'+canonical+'share.jpg"'));
  }
  const manifest=JSON.parse(readFileSync('dist/site.webmanifest','utf8'));
  for(const {src,sizes} of [...manifest.icons,{src:'apple-touch-icon.png',sizes:'180x180'},{src:'icon-32.png',sizes:'32x32'}]){
    const png=readFileSync('dist/'+src);
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes);
  }
  for(const name of ['favicon.ico','favicon.svg','share.jpg'])assert.ok(existsSync('dist/'+name));
});

test('Vercelの本番URLを正規リンクと共有カードに反映し、distだけを配信する',t=>{
  const {mkdtempSync, mkdirSync, copyFileSync, rmSync}=require('node:fs');
  const {execFileSync}=require('node:child_process');
  const {join}=require('node:path');
  const {tmpdir}=require('node:os');
  const config=JSON.parse(readFileSync('vercel.json','utf8'));
  assert.equal(config.outputDirectory,'dist');
  assert.equal(config.buildCommand,'node scripts/vercel-build.mjs');
  const dir=mkdtempSync(join(tmpdir(),'small-things-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const file of ['scripts/vercel-build.mjs','dist/index.html']){
    mkdirSync(join(dir,file.split('/')[0]));
    copyFileSync(file,join(dir,file));
  }
  for(const host of ['miniatures.example.org','new.example.org']){
    execFileSync(process.execPath,['scripts/vercel-build.mjs'],{
      cwd:dir,env:{VERCEL_PROJECT_PRODUCTION_URL:host}
    });
    const html=readFileSync(join(dir,'dist/index.html'),'utf8');
    const origin='https://'+host+'/';
    assert.ok(html.includes('rel="canonical" href="'+origin+'"'));
    assert.ok(html.includes('property="og:url" content="'+origin+'"'));
    assert.ok(html.includes('property="og:image" content="'+origin+'share.jpg"'));
    assert.ok(html.includes('name="twitter:image" content="'+origin+'share.jpg"'));
    assert.doesNotMatch(html,/chatgpt\.site/);
  }
});

test('瓶内の粉の断面積が流出量に従い、逆送りでも同じ形になる',()=>{
  const {pouring,snowBed}=vm.runInNewContext(['timeline','peaks'].map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n')+'\n;({pouring,snowBed})');
  const bedAt=p=>{const {tilt,out,flow}=pouring(p);return snowBed(p,tilt,out,flow)};
  const first=bedAt(.37);
  for(let i=0;i<=100;i++){
    const p=i/100,{out}=pouring(p),a=bedAt(p).reduce((total,r)=>total+Math.max(0,r.bed-r.y),0);
    assert.ok(Math.abs(a/50700-(1-out))<.0002, p+' '+a);
  }
  assert.deepEqual(first,bedAt(.37));
  assert.equal(pouring(.83).flow,0);assert.ok(pouring(.83).settle<1);
});

test('音響のオン、停止、逆送り、移動、非表示で音量と発音を制御する',async()=>{
  const events={},timers=new Map(),voices=[];
  let audio;
  function param(value=0){return {value,cancelScheduledValues(){},setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v}}}
  function node(){return {connect(next){return next},gain:param(),pan:param(),frequency:param(),threshold:param(),
    knee:param(),ratio:param(),attack:param(),release:param(),playbackRate:param()}}
  class Audio {
    constructor(){audio=this;this.currentTime=0;this.destination=node()}
    createGain(){return node()}
    createBiquadFilter(){return node()}
    createDynamicsCompressor(){return node()}
    createStereoPanner(){return node()}
    createBuffer(){return {getChannelData(){return {set(){}}}}}
    createBufferSource(){return {...node(),start(when){voices.push(this)},stop(t){this.end=t;this.stopped=true}}}
    async suspend(){this.state='suspended'}
    async resume(){this.state='running'}
  }
  const document={hidden:false,querySelector:()=>({getContext:()=>({})}),addEventListener:(k,f)=>events[k]=f};
  const window={AudioContext:Audio,addEventListener:document.addEventListener};
  const files=['timeline','scenes','journey','peaks','twilight','sound'];
  const src=files.map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n');
  const install=Function('document','window','setTimeout','clearTimeout',src+';return installSound')(
    document,window,(f,ms)=>{timers.set(ms,f);return ms},ms=>timers.delete(ms));
  const button={querySelector:()=>({}),setAttribute(k,v){this[k]=v}};
  const mix=install(button);
  const go=p=>mix.update(9,p,.105+.79*p,false);
  go(0);assert.equal(audio,undefined);
  button.onclick();await Promise.resolve();
  assert.equal(button['aria-pressed'],'true');assert.equal(audio.state,'running');
  assert.equal(voices.length,0,'音声を有効にしても鳴らない');
  for(let i=0;i<10;i++){
    mix.seek();
    mix.update(i,0,0);mix.update(i,0,.105);mix.update(i,.01,.1129);
    mix.update(i,.01,.1129);
    mix.seek();mix.update(i,1,.9);mix.update(i,1,.9999);
  }
  assert.equal(voices.length,0,'静止、場面の境界、演出前は無音');
  mix.seek();go(0);
  const n=voices.length;audio.currentTime=.4;go(.034);assert.equal(voices.length,n+2);
  go(.034);assert.equal(timers.size,0);assert.equal(voices.length,n+2);
  audio.currentTime=.71;go(0);assert.equal(voices.length,n+4);
  mix.seek();assert.ok(voices.every(v=>v.stopped));go(.8);assert.equal(voices.length,n+4);
  document.hidden=true;events.visibilitychange();timers.get(120)();assert.equal(audio.state,'suspended');
  document.hidden=false;events.visibilitychange();await Promise.resolve();assert.equal(audio.state,'running');
  assert.equal(voices.length,n+4,'復帰時にも鳴らない');
  mix.seek();mix.update(8,.1,.184,true);mix.update(8,.16,.2314,true);
  mix.update(8,.16,.235,true);assert.equal(voices.length,n+5);
  assert.ok(voices.every(v=>!v.loop));
  mix.seek();audio.currentTime=0;go(.81);go(.88);go(.88);
  assert.equal(voices.length,n+6,'有効化直後でも結びの和音が鳴る');
  go(.84);go(.9);assert.equal(voices.length,n+6,'往復で和音を重ねない');
  audio.currentTime=2;go(.84);assert.equal(voices.length,n+6,'逆方向では和音を鳴らさない');
  for(const id of [4,7]){
    mix.seek();
    const move=(p,still=false)=>{audio.currentTime+=.02;mix.update(id,p,.105+.79*p,still)};
    move(.24);
    const start=voices.length;
    move(.25);move(.26);
    assert.equal(voices.length,start+1);
    const contact=voices.at(-1);
    assert.ok(contact.loop);
    const end=contact.end;
    assert.ok(end>audio.currentTime&&end-audio.currentTime<.22);
    move(.26);assert.equal(contact.end,end,'同位置の再描画で音を延ばさない');
    move(.27);assert.ok(contact.end>end);
    move(.26);assert.equal(voices.at(-1),contact);
    audio.currentTime+=.4;
    move(.25);assert.notEqual(voices.at(-1),contact,'停止後は新たに発音');
    move(.26,true);assert.ok(voices.at(-1).end-audio.currentTime<.08);
    move(.275);mix.seek();assert.ok(voices.at(-1).end-audio.currentTime<.08);
  }
  button.onclick();assert.ok(voices.every(v=>v.stopped));timers.get(120)();assert.equal(audio.state,'suspended');assert.equal(button['aria-pressed'],'false');
});

test('走行中と画面内での開閉中だけ持続音を許可する',()=>{
  const files=['timeline','scenes','journey','sound'];
  const contact=Function('document',files.map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n')+';return movingContact')(
    {querySelector:()=>({getContext:()=>({})})});
  for(const [w,h] of [[390,844],[1440,900],[2000,700]]){
    for(let i=0;i<10;i++){
      for(let j=0;j<=100;j++){
        const c=contact(i,j/100,.5,w,h);
        if(!c)continue;
        assert.ok((i===4&&j>17&&j<97&&c.key==='motor')||(i===7&&j>1&&j<82&&c.key==='zip'));
        assert.ok(c.gain>0&&c.gain<.15&&Math.abs(c.pan)<1&&c.rate>0);
      }
    }
    for(const i of [4,7])assert.ok(contact(i,.31,.8,w,h).rate>contact(i,.31,.2,w,h).rate);
  }
  assert.ok(contact(4,.27,.5).pan>contact(4,.86,.5).pan);
  assert.ok(!contact(7,.6,.5,2000,700)&&contact(7,.6,.5,390,844));
});

test('最初の遷移だけ長くし、全10景で操作位置と両側のつなぎを往復できる',()=>{
  const {sceneAddress,locate,joins,wrap,total,address}=require('./dist/timeline.js');
  assert.ok(joins[0]>1.5*Math.max(...joins.slice(1)));
  for(let i=0;i<count;i++){
    for(const p of [0,.002,.5,.91,1]){
      const state=locate(sceneAddress(i,p));
      assert.equal(state.id,i);assert.ok(Math.abs(state.p-p)<1e-7);
      assert.equal(state.fade,0);
    }
    const next=wrap(i+1,count),mid=address(next);
    for(let j=1;j<100;j++){
      const d=j*joins[i]/(100*total),a=locate(mid-d),b=locate(mid+d);
      assert.equal(a.id,i);assert.equal(b.id,next);
      assert.equal(a.neighbor,b.id);assert.equal(b.neighbor,a.id);
      assert.ok(Math.abs(a.fade-b.fade)<1e-7);
    }
  }
});
test('カーブで車の左右が変わるときは正面を向き、巻き戻しても同じ姿勢になる',()=>{
  const pose=vm.runInNewContext(['timeline','journey'].map(f=>readFileSync('dist/'+f+'.js','utf8')).join('\n')+';drivePose');
  let turns=0;
  for(let i=180;i<1000;i++){
    const a=pose(i/1000),b=pose((i+1)/1000);
    if(a.dx*b.dx<0){turns++;assert.ok(a.facing>.95&&b.facing>.95)}
    assert.deepEqual(a,pose(i/1000));
    assert.ok(a.y<=b.y+.01);
  }
  assert.equal(turns,2);
});

test('トーストから浮き上がりチーズの角を越えてから着地する',()=>{
  const cross=vm.runInNewContext(['timeline','peaks'].map(n=>
    readFileSync('dist/'+n+'.js','utf8')).join('\n')+'\n;crossing');
  for(const [w,h] of [[320,694],[390,844],[744,1133],[1440,900],[844,390]]){
    const at=p=>cross(p,w,h,Math.min(h,.92*w));
    assert.equal(at(.45).footY,at(0).base);
    for(let i=450;i<=903;i++){
      const {footX,footY,ledge,size,top}=at(i/1000);
      if(Math.abs(footX-ledge)<size*.23)assert.ok(footY<top-size*.17);
    }
    assert.ok(at(.903).footX<at(1).ledge);
    assert.ok(Math.abs(at(.903).footY-at(1).top)<1e-6);
  }
});
