# EyeWiseMD patient films

These are clinical review drafts for the comparison branch. The catalog covers the operations discussed in the site's guides, including diagnostic procedures and repairs that may involve another specialist. Do not assume Dr. V performs every procedure described. The diagrams are simplified and are unsuitable for teaching surgical technique. No patient media or recordings of Dr. V are used.

## Review

The standard site build serves the checked-in MP4, WebVTT and JPEG files directly. It does not install or run the media tools. On the Videos page, choose a film and open its transcript. Chapter links jump to individual steps. The number of chapters varies by procedure. Each film lists its sources. The site also lists relevant films on the condition pages. The existing Vimeo consent screen is separate.

Before patient release, check each script, diagram, pronunciation, captions and source against clinical practice and confirm rights and privacy. In particular, review referral pathways, anesthesia, postoperative instructions, emergency advice and which surgeries the practice offers. Retain the draft disclosure until the review is recorded. The comparison build remains excluded from indexing.

## Edit and render

- Edit the chapter heading, on-screen subheading and two spoken lines per chapter in `content/films.json`. Keep the film ID stable. Reference keys point into `content/film-sources.json`.
- Edit the corresponding scene logic in `scripts/films/illustrate.mjs`. Each film has a topic-specific motion sequence. The GPU model in `eye.frag` animates the eye and surrounding tissue. The camera, instrument motion, anatomy overlays and procedural sequence are in `illustrate.mjs`. Keep each scene paired with its action.
- Generation uses Node 24, the nested canvas package, a desktop OpenGL 3.3 context, Python 3.11 with ModernGL, kokoro-onnx 0.6.1 and ONNX Runtime 1.32.0, and FFmpeg with libx264 and AAC. Put the [Kokoro ONNX v1.0 model and voices](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) in an external folder. The default English narrator is af_heart at 0.97 speed. No network TTS is needed.
- Use FFmpeg from the system path or set the FFMPEG environment variable to the executable. Commands below run at the repository root with the external model folder at ../media. It should contain kokoro-v1.0.onnx and voices-v1.0.bin. Install Python dependencies in a dedicated environment.

```sh
pnpm --dir scripts/films --ignore-workspace install --frozen-lockfile
python -m pip install moderngl kokoro-onnx==0.6.1 onnxruntime==1.32.0
python scripts/films/narrate.py ../media upper lower
node scripts/films/render.mjs ../media/audio upper lower
node scripts/build.mjs
node --test
```

Omit the film IDs from both creation commands to regenerate everything. The first step caches individual utterances and creates a timing file and WAV. The renderer checks the spoken script, creates posters and WebVTT captions, and streams 1280 by 720 frames at 24 fps into FFmpeg. Set STILLS=1 to inspect a contact sheet instead of encoding. Set SINGLE=1 as well for full-size JPEG frames. Keep model files, intermediate audio, temporary frames and caches outside Git. Review the finished film after each change.
