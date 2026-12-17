import {readFileSync, writeFileSync} from 'node:fs';

// Keep previews and social cards pointed at the stable production domain.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!domain || !/^[a-z0-9.-]+$/i.test(domain)) {
  throw new Error('Enable Vercel system environment variables to set the production domain.');
}
const file = new URL('../dist/index.html', import.meta.url);
const source = readFileSync(file, 'utf8');
const html = source
  .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="https://'+domain+'/">')
  .replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="https://'+domain+'/">')
  .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*"/g, '$1https://'+domain+'/share.jpg"');
writeFileSync(file,html);
