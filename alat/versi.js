// Hitung ulang VERSI di sw.js dari isi berkas app: node alat/versi.js
const fs = require('fs'), path = require('path'), akar = path.join(__dirname, '..'), sw = path.join(akar, 'sw.js');
let s = fs.readFileSync(sw, 'utf8');
const h = require('crypto').createHash('sha256');
for (const [, b] of s.match(/BERKAS = \[(.*?)\]/)[1].matchAll(/'(.*?)'/g)) h.update(fs.readFileSync(path.join(akar, b === './' ? 'index.html' : b)));
s = s.replace(/VERSI = '.*?'/, `VERSI = '${h.digest('hex').slice(0, 10)}'`);
fs.writeFileSync(sw, s);
console.log(s.match(/VERSI = '(.*?)'/)[1]);
