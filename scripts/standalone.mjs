// Run from the project root. The standalone export has no network dependencies.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {Script} from 'node:vm';
const read=f=>readFileSync('dist/'+f,'utf8');
const data=Object.fromEntries(readdirSync('dist/art').filter(f=>f.endsWith('.webp')).map(f=>[
  f.slice(0,-5),'data:image/webp;base64,'+readFileSync('dist/art/'+f).toString('base64')
]));
const scripts=[];
const html=read('index.html')
  .replace(/<link rel="preload"[^>]*>/g,'')
  .replace('<link rel="stylesheet" href="screen.css">',()=>'<style>'+read('screen.css')+'</style>')
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{scripts.push(read(file));return ''});
const code='window.embeddedArt='+JSON.stringify(data)+';\n'+scripts.join('\n');
new Script(code);
const dest=process.argv[2]||'Small-Things-Big-World-Constellations.html';
writeFileSync(dest,html.replace('</body>',()=>'<script>'+code+'</script></body>'),{flag:'wx'});
console.log(dest,Object.keys(data).length,'embedded images');
