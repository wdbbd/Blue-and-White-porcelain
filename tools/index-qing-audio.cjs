// Index existing recordings only. A static host doesn't need to list files
// or serve a missing-file request for each line of the script.
const fs = require('node:fs');
const path = require('node:path');
const assets = path.join(__dirname, '../web/assets');
const script = path.join(assets, 'js/qing-lines.js');
const source = fs.readFileSync(script, 'utf8');
const marker = /^window\.QingLines\.audio = .*;$/m;
if (!marker.test(source)) throw new Error('Missing audio index in qing-lines.js');
const lines = JSON.parse(source.match(/window\.QingLines = (\{[\s\S]*?\n\});/)[1]);
function present(file) {
  const entry = fs.statSync(path.join(assets, 'audio', file), {throwIfNoEntry: false});
  return entry?.isFile() && entry.size > 0;
}
const music = present('river-breeze.mp3') ? 'river-breeze.mp3' : null;
const recorded = Object.values(lines.clips).filter(id => present(`qing/${id}.mp3`));
const next = source.replace(marker, `window.QingLines.audio = ${JSON.stringify({music, recorded})};`);
if (next !== source) fs.writeFileSync(script, next);
console.log(`小青配音 ${recorded.length}/${Object.keys(lines.clips).length}，背景音乐：${music || '未添加'}`);
