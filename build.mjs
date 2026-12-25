// 把 src/ 裡的檔案組回一個 index.html。用法：node build.mjs
import { readFileSync as read, readdirSync, writeFileSync } from 'node:fs';
const dir = new URL('./src/', import.meta.url);
const files = readdirSync(new URL('js/', dir))
  .filter((f) => f.endsWith('.js'))
  .sort();
const js = files.map((f) => `// ===== src/js/${f} =====\n` + read(new URL('js/' + f, dir), 'utf8').trim()).join('\n\n');
const page = read(new URL('page.html', dir), 'utf8');
writeFileSync(
  new URL('index.html', import.meta.url),
  page.replace('/*@css*/', () => read(new URL('style.css', dir), 'utf8').trim()).replace('/*@js*/', () => js),
);
console.log(`index.html 完成，共 ${files.length} 個程式檔`);
