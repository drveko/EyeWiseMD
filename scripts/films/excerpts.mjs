// Run after changing a source animation. Set FFMPEG if it isn't on PATH.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { films } from '../films.mjs';
import { fileURLToPath } from 'node:url';
const cwd = fileURLToPath(new URL('../../public/assets/', import.meta.url));
const ff = (...args) => execFileSync(process.env.FFMPEG || 'ffmpeg', ['-loglevel','error','-y',...args], { cwd });
const stamp = ms => new Date(ms).toISOString().slice(11,23);
const ms = s => Math.round(s*1000);
mkdirSync(cwd+'answers', {recursive:true});
for (const [key,id,first,after] of [
  ['skin','upper',1,2], ['margin','upper',2,3], ['brow','upper',3,4], ['planning','upper',4,5],
  ['tool','upper',5,6], ['morning','floppy',0,2], ['tears','dcr',0,2], ['lump','lesion',0,2],
  ['lashes','entropion',0,2], ['thyroid','orbit',0,2],
]) {
  const film=films.find(f=>f.id===id);
  const start=ms(film.starts[first]), end=ms(film.starts[after]);
  const input='films/'+id, out='answers/'+key;
  const vtt=readFileSync(cwd+input+'.vtt','utf8').trim().split(/\r?\n\r?\n/);
  const cues=vtt.slice(1+first*2,1+after*2).map(cue=>cue.replace(/\d\d:\d\d:\d\d\.\d{3}/g,
    t=>stamp(ms(t.split(':').reduce((v,x)=>v*60+Number(x),0))-start)));
  writeFileSync(cwd+out+'.vtt',['WEBVTT',...cues].join('\n\n')+'\n');
  ff('-ss',String((start+1600)/1000),'-i',input+'.mp4','-frames:v','1','-vf','scale=800:-2','-q:v','3',out+'.jpg');
  ff('-ss',String(start/1000),'-i',input+'.mp4','-i',out+'.vtt','-t',String((end-start)/1000),
    '-map','0:v','-map','0:a','-map','1:s','-c:v','libx264','-preset','fast','-crf','17',
    '-c:a','aac','-b:a','96k','-c:s','mov_text','-metadata:s:s:0','language=eng','-movflags','+faststart',out+'.mp4');
  console.log(key,(end-start)/1000);
}
