const {test}=require('node:test');
const assert=require('node:assert/strict');
const {frame}=require('./dist/timeline.js');
test('先頭と末尾を超えても三景の範囲内',()=>{
  assert.equal(frame(-.1).p,0);
  assert.equal(frame(1.2).id,2);
  assert.equal(frame(1).p,1);
});
test('停止や逆送りを含め同一位置は同じ状態',()=>{
  const points=Array.from({length:301},(_,i)=>i/300);
  const forward=points.map(x=>frame(x));
  const back=points.toReversed().map(x=>frame(x)).reverse();
  assert.deepEqual(forward,back);
  for(let i=1;i<forward.length;i++){
    const a=forward[i-1],b=forward[i];
    assert.ok(b.id>a.id || b.p>=a.p);
  }
});
test('場面の境界を覆う',()=>{
  for(const x of [1/3,2/3])assert.equal(frame(x).fade,1);
});
test('動きを減らす場合は三段階で表示',()=>{
  for(let i=0;i<=100;i++){
    const {fade,p}=frame(i/100,true);
    assert.equal(fade,0);
    assert.ok([0,.5,1].includes(p));
  }
});
