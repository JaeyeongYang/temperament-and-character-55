import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { Liquid } from 'liquidjs';
import { parse } from 'yaml';

// Serve and publish only these files. CI uses the actual Jekyll output.
const assets = ['index.html', 'result.html', 'app.js', 'questions.js', 'style.css',
  'landscape.webp', 'share.jpg', 'icon.svg', 'licenses/Octicons-MIT.txt', 'licenses/Pretendard-OFL.txt'];
const output = '.test-site';
const built = process.argv.includes('--jekyll');
const text = path => readFile(path, 'utf8');
const engine = new Liquid({ strictVariables: true, strictFilters: true });
const site = {
  data: { titles: parse(await text('_data/titles.yml')) },
  github: { url: 'https://jaeyeongyang.github.io/temperament-and-character-55', build_revision: process.env.GITHUB_SHA || 'local' }
};

async function render(path) {
  const source = await text(path);
  const parts = source.split(/^---\r?$/m);
  if (parts.length !== 3) throw new Error('Invalid front matter: ' + path);
  const page = parse(parts[1]);
  const template = page.layout ? await text('_layouts/questionnaire.html') : parts[2];
  return engine.parseAndRender(template, { page, site });
}

await rm(output, { recursive: true, force: true });
await mkdir(output + '/licenses', { recursive: true });
for (const path of assets) {
  const templated = /\.(html|css)$/.test(path);
  const data = !built && templated ? await render(path) : await readFile((built ? '_site/' : '') + path);
  if (templated && data.includes('{{')) throw new Error('Unresolved template: ' + path);
  await writeFile(output + '/' + path, data);
}
