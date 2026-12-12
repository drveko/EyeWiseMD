import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createCanvas } from '@napi-rs/canvas';
import { render } from './illustrate.mjs';
const [cache, ...ids] = process.argv.slice(2);
const data = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const films = data('content/films.json').filter((f) => !ids.length || ids.includes(f.id));
const fps = 24;
const tc = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23);
const sheet = createCanvas(7 * 256, 144 * films.length);
for (let i = 0; i < films.length; i++) {
  const film = films[i],
    base = cache + '/' + film.id,
    out = 'public/assets/films/' + film.id;
  const times = data(base + '.json');
  const length = times.at(-1).end;
  const cues = times.flatMap((a) => a.cues);
  const script = film.scenes.flatMap((s) =>
    s.slice(2).map((text) => text.replace('Doctor V', 'Dr. V')),
  );
  if (script.some((s, k) => s !== cues[k][2])) throw Error('Regenerate voice for ' + film.id);
  if (process.env.STILLS) {
    times.forEach(({ start, end }, j) => {
      const frame = render(film, times, start + (end - start) * 0.69);
      sheet.getContext('2d').drawImage(frame, 256 * j, i * 144, 256, 144);
      if (process.env.SINGLE) writeFileSync(base + j + '.jpg', frame.toBuffer('image/jpeg', 90));
    });
    continue;
  }
  const poster = render(film, times, 1.3, true);
  writeFileSync(out + '.jpg', poster.toBuffer('image/jpeg', 88));
  writeFileSync(
    out + '.vtt',
    'WEBVTT\n\n' +
      cues
        .map(([start, end, text]) => tc(start) + ' --> ' + tc(end) + '\n' + text + '\n')
        .join('\n'),
  );
  const ff = spawn(
    process.env.FFMPEG || 'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1280x720',
      '-r',
      String(fps),
      '-i',
      'pipe:0',
      '-i',
      base + '.wav',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'veryfast',
      '-crf',
      '22',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-af',
      'loudnorm=I=-16:LRA=9:TP=-1.5',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      out + '.mp4',
    ],
    { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const exit = once(ff, 'exit');
  const now = Date.now();
  for (let n = 0; n < Math.ceil(length * fps); n++) {
    const frame = render(film, times, n / fps);
    if (!ff.stdin.write(frame.data())) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  if ((await exit)[0]) throw Error('Encoder failed for ' + film.id);
  console.log(film.id, length, Math.round((Date.now() - now) / 1000) + 's');
}
if (process.env.STILLS) writeFileSync(cache + '/sheet.jpg', sheet.toBuffer('image/jpeg', 92));
