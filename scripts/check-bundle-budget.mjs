import fs from 'node:fs';
import path from 'node:path';

const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
const MAX_ENTRY_CHUNK_BYTES = 500 * 1024; // 500 KB uncompressed entry budget (down from 3.4 MB pre-audit)
const MIN_SPLIT_JS_CHUNKS = 5;

if (!fs.existsSync(assetsDir)) {
  console.error('Bundle budget check failed: dist/assets does not exist. Run "npm run build" first.');
  process.exit(1);
}

const jsFiles = fs
  .readdirSync(assetsDir)
  .filter((name) => name.endsWith('.js'))
  .map((name) => ({
    name,
    bytes: fs.statSync(path.join(assetsDir, name)).size,
  }))
  .sort((a, b) => b.bytes - a.bytes);

const entryChunk = jsFiles.find((f) => /^index-[a-zA-Z0-9_-]+\.js$/.test(f.name));
if (!entryChunk) {
  console.error('Bundle budget check failed: could not find primary index-*.js entry chunk.');
  process.exit(1);
}

console.log(`Bundle budget report (${jsFiles.length} JS chunks in dist/assets):`);
console.log(`  Entry chunk: ${entryChunk.name} (${(entryChunk.bytes / 1024).toFixed(1)} KB)`);
for (const chunk of jsFiles.slice(0, 6)) {
  console.log(`  - ${chunk.name}: ${(chunk.bytes / 1024).toFixed(1)} KB`);
}

if (jsFiles.length < MIN_SPLIT_JS_CHUNKS) {
  console.error(
    `Bundle budget check failed: expected at least ${MIN_SPLIT_JS_CHUNKS} split JS chunks, found ${jsFiles.length}.`
  );
  process.exit(1);
}

if (entryChunk.bytes > MAX_ENTRY_CHUNK_BYTES) {
  console.error(
    `Bundle budget check failed: entry chunk ${entryChunk.name} is ${(entryChunk.bytes / 1024).toFixed(
      1
    )} KB, exceeding the ${(MAX_ENTRY_CHUNK_BYTES / 1024).toFixed(0)} KB budget.`
  );
  process.exit(1);
}

console.log('Bundle budget check passed.');
