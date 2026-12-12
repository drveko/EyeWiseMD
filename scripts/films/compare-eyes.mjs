// Render matched educational examples directly from the film's eye model.
// Each pair keeps camera, gaze, lighting, skin texture, iris and lash roots aligned.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';

const folder = 'public/assets/compare/';
mkdirSync(folder, { recursive: true });
const groups = {
  upper: {
    fixed: { tone: .34, iris: .23, lateral: 1 },
    before: { top: 3.65, fold: .99, hood: 1 },
    after: { top: 4.25, fold: .38, hood: .13 },
  },
  levator: {
    fixed: { tone: .67, iris: .9, fold: .51 },
    before: { top: .38 },
    after: { top: 4.15 },
  },
  brow: {
    fixed: { tone: .24, iris: .48, y: -2.3 },
    before: { brow: 4.35, top: 2.6, fold: .92, hood: .71 },
    after: { brow: .58, top: 3.63, fold: .67, hood: .34 },
  },
  lower: {
    fixed: { tone: .49, iris: .72, top: 4.86, y: .5 },
    before: { bags: 1.65 },
    after: { bags: .28 },
  },
};
function frame({ tone, iris, y=-1.85, lateral=0, top, fold=.38, hood=0, brow=0, bags=.4 }) {
  return [43,0,y,lateral, top,4.35,0,fold, bags,brow,tone,iris, 0,0,1,0, 0,0,0,hood];
}
const canvas = createCanvas(820,620);
const ctx = canvas.getContext('2d');
const pixels = ctx.createImageData(820,620);
const n = pixels.data.length;
const sides = ['before','after'];
for (const [id, pair] of Object.entries(groups)) {
  const rows = sides.map(side => frame({...pair.fixed, ...pair[side]}));
  const raw = execFileSync(process.env.PYTHON || 'python', [fileURLToPath(new URL('./eye.py', import.meta.url))],
    {input:JSON.stringify(rows), maxBuffer:3*n, windowsHide:true});
  if (raw.length !== 2*n) throw Error('Incomplete eye render for ' + id);
  sides.forEach((side,i) => {
    pixels.data.set(raw.subarray(i*n, (i+1)*n));
    ctx.putImageData(pixels, 0, 0);
    writeFileSync(folder + id + '-' + side + '.webp',canvas.toBuffer('image/webp',94));
  });
}
