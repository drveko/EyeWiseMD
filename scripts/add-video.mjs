import { readFile, writeFile } from 'node:fs/promises';
import { parseVideoUrl, validateVideos } from './lib.mjs';
const [url, title, category, transcriptFile] = process.argv.slice(2);
if (!url || !title || !category || !transcriptFile) { console.error('Usage: node scripts/add-video.mjs HTTPS_URL "Title" CATEGORY TRANSCRIPT_FILE'); process.exit(1); }
const path = new URL('../content/videos.json', import.meta.url);
const videos = JSON.parse(await readFile(path,'utf8'));
videos.push({...parseVideoUrl(url), title, category, description:'Add a plain-language description before publishing.', transcript:await readFile(transcriptFile,'utf8'), published:false, graphic:false, surgery:false, clinicalReviewStatus:'pending', rightsConfirmed:false, privacyReviewed:false, captionsConfirmed:false});
validateVideos(videos);
await writeFile(path, JSON.stringify(videos,null,2)+'\n');
console.log('Draft added. Complete review fields in content/videos.json before publishing.');
