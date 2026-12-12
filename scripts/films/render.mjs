import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createCanvas } from '@napi-rs/canvas';
import { renderShots } from './illustrate.mjs';
const [cache, ...ids] = process.argv.slice(2);
const data = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const films = data('content/films.json').filter((f) => !ids.length || ids.includes(f.id));
const fps = 24;
const tc = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23);
const sheet = createCanvas(
  Math.max(...films.map((f) => f.scenes.length)) * 208,
  117 * films.length,
);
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
  if (film.id === 'upper') {
    // Generate the paired web illustrations with the same camera and tissue model.
    const shots = [1, 2, 3].map((k) => [times[k].start + 0.82, true]);
    let index = 1;
    for await (const frame of renderShots(film, times, shots)) {
      const thumb = createCanvas(810, 594);
      thumb.getContext('2d').drawImage(frame, 436, 38, 810, 594, 0, 0, 810, 594);
      writeFileSync(out + '-' + film.actions[index++] + '.jpg', thumb.toBuffer('image/jpeg', 91));
    }
  }
  if (process.env.STILLS) {
    let j = 0;
    const fraction = Number(process.env.SAMPLE || 0.61);
    const shots = times.map(({ start, end }) => [start + (end - start) * fraction]);
    for await (const frame of renderShots(film, times, shots)) {
      sheet.getContext('2d').drawImage(frame, j * 208, i * 117, 208, 117);
      if (process.env.SINGLE) writeFileSync(base + j + '.jpg', frame.toBuffer('image/jpeg', 92));
      j++;
    }
    continue;
  }
  const requests = Array.from({ length: Math.ceil(length * fps) }, (_, k) => [k / fps]);
  const frames = renderShots(film, times, [[1.3, true], ...requests]);
  const poster = (await frames.next()).value;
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
      '21',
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
  for await (const frame of frames) {
    if (!ff.stdin.write(frame.data())) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  if ((await exit)[0]) throw Error('Encoder failed for ' + film.id);
  console.log(film.id, length, Math.round((Date.now() - now) / 1000) + 's');
}
if (process.env.STILLS) writeFileSync(cache + '/sheet.jpg', sheet.toBuffer('image/jpeg', 92));
