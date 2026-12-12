// Macro views for patients. Distances are illustrative model coordinates, not surgical measurements.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
for (const [file, name] of [
  ['dm', 'DM'],
  ['newsreader', 'News'],
])
  GlobalFonts.registerFromPath('public/assets/fonts/' + file + '.woff2', name);
const output = createCanvas(1280, 720),
  c = output.getContext('2d'),
  macro = createCanvas(820, 620),
  mc = macro.getContext('2d'),
  raw = mc.createImageData(820, 620);
const tau = Math.PI * 2,
  { sin, cos, abs, sqrt, pow, max, min } = Math;
const clamp = (x) => max(0, min(1, x)),
  smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
  mix = (a, b, u) => a + (b - a) * u;
const ink = '#102d3d',
  white = '#fffcf3',
  mint = '#99dbca',
  green = '#065951',
  gold = '#e6b85e',
  violet = '#523d77',
  suture = '#1f3267',
  wine = '#904944',
  deep = '#6a3438',
  line = '#ad6959',
  skin = '#e8ad87',
  flesh = '#da8679';
let p, id, j, t, a, m, f, range, X, Y, params;
const step = (l = 0.1, r = 0.84) => smooth((p - l) / (r - l)),
  wave = (start, end) => step(start, start + 0.09) * (1 - step(end - 0.1, end)),
  inList = (...ids) => ids.includes(id);
function set(film, times, time, poster = false) {
  f = film;
  id = f.id;
  t = time;
  j = times.findIndex((s) => s.end > time);
  if (j < 0) j = times.length - 1;
  const scene = times[j];
  p = clamp((t - scene.start) / (scene.end - scene.start));
  a = f.actions[j];
  m = step();
  let top = 5.13,
    bottom = 4.35,
    fold = 0.28,
    hood = 0,
    brow = 0,
    bags = 0.27,
    drop = 0,
    lashes = 1,
    upper = 0,
    lower = 0;
  const tear = inList('dcr', 'stent', 'punctum'),
    lesion = inList('mohs', 'lesion', 'rebuild'),
    lowid = inList('sling', 'levator');
  let look = poster ? 0 : 0.75 * sin(0.99 * t) + 0.44 * cos(0.64 * t),
    gaze = poster ? 0 : sin(0.79 * t) * 0.35;
  let blink = poster ? 0 : pow(max(0, cos(t * 1.77 + 0.83)), 48);
  const medical =
    j >= 3 &&
    ![
      'intro',
      'fold',
      'low',
      'lowbrow',
      'measure',
      'exam',
      'blink',
      'heal',
      'ask',
      'skinplan',
      'trial',
      'tearmap',
      'pair',
      'paircheck',
      'orbitmap',
      'lowerplan',
    ].includes(a);
  if (medical) {
    look = 0;
    gaze = 0;
    blink = 0;
  }
  let width = 41,
    x = 0,
    y = -1;
  if (id === 'upper') fold = 0.95;
  if (id === 'lower') bags = 1.18;
  if (id === 'brow') {
    brow = 3;
    fold = 0.97;
  }
  if (lowid) top = 1.17;
  if (id === 'retraction') top = 7.08;
  if (id === 'floppy') top = 5.94;
  if (id === 'entropion') {
    bottom = 3.67;
    lashes = -1;
  }
  if (id === 'ectropion') bottom = 6.57;
  if (inList('weight', 'closure')) blink *= 0.46;
  if (id === 'upper' && ['fold', 'low', 'lowbrow'].includes(a)) {
    // Hold the gaze steady so patients can compare the margin with the pupil.
    blink = look = gaze = 0;
  }
  if (a === 'fold') {
    if (id === 'upper') {
      // Lift the overhanging skin without moving the actual lash line.
      // Show the resting fold throughout the description, then reveal the lashes.
      hood = 1 - step(0.665, 0.89);
      fold = 0.12 + 0.88 * hood;
      top = 3.65;
    } else {
      fold = 0.97 - 0.95 * wave(0.19, 0.94);
      top = lowid ? 1.24 : 5.05;
    }
  }
  if (a === 'low') {
    // Keep the upper margin across the pupil even after the fold lifts.
    top = 0.05;
    fold = 0.98 - 0.92 * (step(0.55, 0.75) - step(0.87, 0.99));
  }
  if (a === 'lowbrow') {
    if (id !== 'upper') {
      width = 44;
      y = -2;
    }
    const lowered = id === 'upper' ? 1 - step(0.26, 0.5) + step(0.76, 0.97) : 1 - wave(0.17, 0.91);
    top = id === 'upper' ? 3.65 : 5.2;
    fold = 0.26 + 0.71 * lowered;
    brow = (id === 'upper' ? 4.25 : 3.31) * lowered - 0.07;
    if (id === 'upper') hood = 0.63 * lowered;
  }
  if (a === 'measure') {
    gaze = 2.89 * cos(p * tau);
    top += -gaze * 0.41;
    look = 0;
  }
  if (a === 'blink') blink = wave(0.19, 0.56) + wave(0.67, 0.99);
  if (a === 'intro' && id === 'upper') {
    fold = 1;
    hood = 1;
    top = 3.65;
  }
  if (a === 'support') {
    bottom += 2.01 * wave(0.2, 0.78);
    blink = 0;
  }
  if (a === 'trial') {
    blink = 0.91 * wave(0.56, 0.98);
  }
  if (a === 'weighted') blink = 0.92 * step(0.13, 0.57) * (1 - step(0.7, 0.95));
  if (a === 'join') drop = 1;
  if (a === 'rotate') {
    lashes = mix(-1, 1, step(0.35, 0.87));
    bottom += m * 0.63;
  }
  if (a === 'corner' || a === 'strip') {
    lashes = 1;
    bottom = mix(id === 'ectropion' ? 6.3 : 4.61, 4.2, a === 'corner' ? m : 0);
  }
  if (a === 'flopfix') top -= 0.9 * m;
  if (a === 'slingmove') {
    brow = -2.47 * wave(0.17, 0.89);
    top = 1.2 - brow * 1.4;
  }
  if (a === 'liftcheck') top = 1.45 + 3.04 * step(0.19, 0.81);
  if (a === 'lowercheck') top = 7.08 - 1.89 * m;
  if (a === 'heal' || a === 'ask') {
    const heal = a === 'heal';
    top = 5;
    fold = 0.34;
    bags = 0.47;
    brow = 0;
    bottom = 4.56;
    lashes = 1;
    if (heal) {
      upper = inList('lower', 'entropion', 'ectropion', 'dcr') ? 0 : 0.58;
      lower = 0.42;
    }
    if (id === 'closure') drop = 1;
  }
  if (
    [
      'mark',
      'skinplan',
      'protect',
      'incise',
      'excise',
      'sew',
      'preserve',
      'levatoropen',
      'levatorfix',
      'weightopen',
      'implant',
      'recess',
      'slingmark',
      'slingpass',
      'slingtie',
    ].includes(a)
  ) {
    blink = 1;
    width = 35;
    y = -1;
    fold = 0.13;
  }
  if (a.startsWith('brow')) {
    width = 37;
    y = -8.9;
    if (a === 'browfix') {
      brow = 3 * (1 - m);
      fold = 0.97 - 0.62 * m;
    }
  }
  if (a.startsWith('lower') && a !== 'lowercheck') {
    width = 33;
    y = 3.7;
    if (a !== 'lowerplan') {
      gaze = -2.2;
      bottom = 6.4;
      if (a === 'lowerfinish') {
        bottom = 6.4 - 2 * m;
        bags = 1.18 - 0.84 * m;
      }
    }
  }
  if (
    [
      'release',
      'strip',
      'corner',
      'flopmark',
      'flopstrip',
      'flopfix',
      'closeplan',
      'bolster',
      'join',
    ].includes(a)
  ) {
    width = 25;
    x = 9.4;
    y = 0.25;
  }
  if (lesion || id === 'chalazion') {
    width = j < 3 || j >= f.scenes.length - 2 ? 38 : 25;
    x = width === 25 ? 5.8 : 1;
    y = (id === 'chalazion' ? -1 : 1) * (width === 25 ? 5.3 : 1.5);
  }
  if (tear) {
    width = j < 3 || j >= f.scenes.length - 2 ? 38 : 22;
    x = width === 22 ? -13.1 : -5;
    y = 3.25;
  }
  if (id === 'artery') {
    x = 12.3;
    width = 39;
    y = -2;
  }
  if (a === 'intro' && id === 'alignment') look = 3.65;
  if (a === 'pair' || a === 'paircheck') {
    look = 3.35 * (a === 'paircheck' ? 1 - step(0.09, 0.81) : 1);
    gaze = 0;
    blink = 0;
  }
  if (a === 'muscleopen' || a === 'musclesuture' || a === 'muscleshift') {
    width = 26;
    x = 5.5;
    y = 0;
    look = -4.12;
  }
  const tones = {
    upper: [0.34, 0.23],
    lower: [0.62, 0.79],
    sling: [0.48, 0.87],
    dcr: [0.24, 0.52],
    entropion: [0.68, 0.9],
    artery: [0.47, 0.32],
    mohs: [0.21, 0.08],
    rebuild: [0.51, 0.62],
    floppy: [0.72, 0.84],
    retraction: [0.37, 0.08],
    alignment: [0.61, 0.93],
    brow: [0.47, 0.62],
  };
  let [tone, iris] = tones[id] || [0.4, 0.46];
  if (a === 'low') {
    tone = 0.67;
    iris = 0.9;
  }
  if (a === 'lowbrow' && id === 'upper') {
    tone = 0.24;
    iris = 0.48;
  }
  if (a === 'blink' && inList('closure', 'weight')) blink *= 0.53;
  range = width;
  X = x;
  Y = y;
  params = [
    width,
    x,
    y,
    id === 'upper' && (a === 'intro' || a === 'fold') ? 1 : 0,
    top,
    bottom,
    blink,
    fold,
    bags,
    brow,
    tone,
    iris,
    look,
    gaze,
    lashes,
    drop,
    upper,
    lower,
    a === 'low' ? 1 : 0,
    hood,
  ];
  return params;
}
const fade = (alpha, fn) => {
  c.save();
  c.globalAlpha *= clamp(alpha);
  fn();
  c.restore();
};
function group(x, y, angle, fn, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  fn();
  c.restore();
}
function paint(fill, stroke, weight) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = weight;
    c.stroke();
  }
}
function dot(x, y, w, h, fill, edge, sw = 0.06) {
  c.beginPath();
  c.ellipse(x, y, max(0.001, w), max(0.001, h), 0, 0, tau);
  paint(fill, edge, sw);
}
function box(x, y, w, h, r, fill, stroke, sw = 0.07) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(fill, stroke, sw);
}
function path(pts, stroke, width = 0.115, fill = null, dash = []) {
  c.setLineDash(dash);
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) {
    let v = pts[i];
    if (v === 'z') c.closePath();
    else if (v.length === 2) c.lineTo(...v);
    else if (v.length === 4) c.quadraticCurveTo(...v);
    else c.bezierCurveTo(...v);
  }
  paint(fill, stroke, width);
  c.setLineDash([]);
}
function grad(x, y, x2, y2, colors) {
  const g = c.createLinearGradient(x, y, x2, y2);
  colors.forEach((v, k) => g.addColorStop(k / (colors.length - 1), v));
  return g;
}
function sphere(x, y, w, h, colors, edge, sw = 0.06) {
  const g = c.createRadialGradient(x - 0.28 * w, y - 0.36 * h, 0.01, x, y, max(w, h));
  colors.forEach((v, k) => g.addColorStop(k / (colors.length - 1), v));
  dot(x, y, w, h, g, edge, sw);
}
const lin = (l, r, fn, n = 60) =>
  Array.from({ length: n + 1 }, (_, k) => {
    const x = mix(l, r, k / n);
    return [x, fn(x)];
  });
const crease = (x) => -4.52 + 0.027 * x * x - 0.075 * x;
const roof = (x) => crease(x) - 3.47 * Math.pow(max(0, 1 - ((x - 1) / 12) ** 2), 0.73);
const under = (x) => bottom(x) + 0.88;
const top = (x) => {
  let q = max(-1, min(1, x / 14));
  return (
    mix(-params[4] * (1 - 0.11 * q), 2.85, params[6]) * pow(max(0, 1 - q * q), 0.76) - 0.67 * q
  );
};
const bottom = (x) => {
  let q = max(-1, min(1, x / 14));
  return mix(params[5], 2.85, params[6]) * pow(max(0, 1 - q * q), 0.84) - 0.67 * q;
};
function halo(x, y, r = 1.1) {
  fade(0.84, () => {
    dot(x, y, r, r, null, '#573b2480', 0.19);
    dot(x, y, r, r, null, white, 0.095);
    dot(x, y, r + 0.28 + 0.11 * sin(t * 2), r + 0.28 + 0.11 * sin(t * 2), null, gold, 0.1);
  });
}
function arrow(x, y, xx, yy) {
  group(xx, yy, Math.atan2(yy - y, xx - x), () => {
    const len = Math.hypot(yy - y, xx - x);
    path(
      [
        [-len, 0],
        [0, 0],
      ],
      ink,
      0.22,
    );
    path(
      [
        [-len, 0],
        [0, 0],
      ],
      white,
      0.12,
    );
    path([[-0.86, -0.39], [0.06, 0], [-0.86, 0.39], 'z'], ink, 0.065, white);
  });
}
function stitch(x, y, r = 0, s = 1) {
  group(
    x,
    y,
    r,
    () => {
      dot(0, 0, 0.34, 0.46, '#70332845');
      path(
        [
          [-0.21, -0.5],
          [-0.05, -0.34, 0.08, 0.32, 0.19, 0.5],
        ],
        suture,
        0.095,
      );
      path(
        [
          [0.22, -0.48],
          [0.18, -0.11, -0.21, 0.48],
        ],
        suture,
        0.07,
      );
      dot(0, 0, 0.113, 0.095, suture);
      path(
        [
          [0, 0],
          [0.44, -0.36],
        ],
        suture,
        0.058,
      );
    },
    s,
  );
}
const steel = (w = 1) =>
  grad(0, -w, 0, w, ['#39494e', '#c9d8d9', '#fcffff', '#a2b5b8', '#5a6b75', '#cfdce2', '#566069']);
function instrument(kind, x, y, r = -0.64, alpha = 1, opening = 0.22) {
  if (alpha < 0.01) return;
  fade(alpha, () =>
    group(x, y, r, () => {
      c.save();
      c.shadowColor = '#3c170a61';
      c.shadowOffsetY = 7;
      c.shadowOffsetX = 2;
      c.shadowBlur = 9;
      const color = steel(0.83);
      if (kind === 'pen') {
        path(
          [[0, 0], [1, -0.26], [2.9, -0.62], [2.9, 0.62], [1, 0.26], 'z'],
          ink,
          0.05,
          grad(0, -0.5, 0, 0.52, ['#36316e', '#e9dce9', '#6b61a5', '#372557']),
        );
        box(
          2.8,
          -0.83,
          34,
          1.66,
          0.2,
          grad(0, -0.83, 0, 0.83, ['#d1cfd9', '#fcffff', '#d6d2eb', '#646287']),
          ink,
          0.04,
        );
        box(3.3, -0.84, 0.42, 1.68, 0.04, violet);
      } else if (kind === 'forceps') {
        for (const s of [-1, 1])
          group(0, opening * s, s * 0.105, () => {
            path(
              [
                [0, -0.036],
                [2, -0.19],
                [7, -0.39],
                [28, -0.4],
                [29, 0.38],
                [7, 0.39],
                [2, 0.14],
                [0, 0.036],
                'z',
              ],
              '#475359',
              0.04,
              steel(0.36),
            );
            for (let k = 0; k < 12; k++)
              path(
                [
                  [8 + k * 0.3, -0.32],
                  [8 + k * 0.3, 0.32],
                ],
                '#41525a',
                0.075,
              );
          });
      } else if (kind === 'blade') {
        path(
          [
            [0, 0],
            [0.97, -1.1, 2.2, -1.07, 4.8, -0.58],
            [6, -0.38],
            [6, 0.24],
            [1.6, 0.29, 0.7, 0.41, 0, 0],
          ],
          '#525861',
          0.05,
          steel(0.89),
        );
        path(
          [
            [0, 0],
            [1.1, 0.44, 3.4, 0.17, 5, 0.24],
          ],
          white,
          0.07,
        );
        box(4.8, -0.72, 26, 1.44, 0.2, color, ink, 0.05);
        for (let k = 0; k < 16; k++)
          path(
            [
              [7 + 0.26 * k, -0.58],
              [7 + 0.26 * k, 0.58],
            ],
            '#3c5058',
            0.09,
          );
      } else {
        path(
          [
            [0, 0],
            [11, 0],
          ],
          '#41525a',
          0.26,
        );
        path(
          [
            [0, -0.03],
            [11, -0.03],
          ],
          white,
          0.104,
        );
        box(5.7, -0.53, 32, 1.06, 0.26, color);
        if (kind === 'scoop') dot(0, 0, 0.86, 0.56, steel(0.63), ink, 0.055);
      }
      c.restore();
    }),
  );
}
function trace(fn, l, r, u, kind = 'pen', angle = -0.92) {
  const x = mix(l, r, u),
    y = fn(x);
  path(lin(l, x, fn), kind === 'pen' ? violet : deep, kind === 'pen' ? 0.111 : 0.157);
  if (u < 1 && u > 0) instrument(kind, x, y, angle, smooth(u * 9) * smooth((1 - u) * 11));
}
function sutureLine(l, r, fn, v, n = 8) {
  path(lin(l, r, fn), wine, 0.107);
  for (let k = 0; k < n; k++) {
    const x = mix(l, r, (k + 0.5) / n),
      q = clamp(v * n - k);
    if (q <= 0) break;
    fade(q, () => stitch(x, fn(x), Math.atan((fn(x + 0.1) - fn(x - 0.1)) * 5)));
    if (q < 1) {
      const y = fn(x);
      path(
        [
          [x, y],
          [x + 0.7, y - 2.6 + q, x + 4, y - 4],
        ],
        suture,
        0.053,
      );
      instrument('forceps', x + 0.03, y - 0.4, -0.77, sin(q * 3.14159), 0.055);
    }
  }
}
const tissue = (x, y, w, h) =>
  grad(x, y - h, x, y + h, [deep, '#cd8171', '#af504e', '#d68776', wine]);
function bed(x, y, w, h) {
  sphere(x, y, w, h, ['#df9787', '#bb6963', '#894147'], line, 0.071);
  c.save();
  c.clip();
  for (let k = -8; k <= 8; k++) {
    const offset = y + k * h * 0.147;
    path(
      [
        [x - w, offset],
        [x, offset - 0.5, x + w, offset + 0.1],
      ],
      '#ffbba578',
      0.05,
    );
  }
  c.restore();
}
function fat(x, y, s = 1) {
  group(
    x,
    y,
    0,
    () => {
      for (let k = 0; k < 11; k++) {
        let xx = sin(k * 8.27) * 1.65,
          yy = cos(k * 5.14) * 0.7;
        sphere(
          xx,
          yy,
          0.8 + 0.32 * sin(k + 0.8),
          0.59 + 0.19 * cos(k),
          ['#fff0b3', '#e7b257', '#b8733a'],
          '#a86335',
          0.05,
        );
      }
    },
    s,
  );
}
function flap(x, y, w, h, alpha = 1) {
  fade(alpha, () =>
    group(x, y, 0, () => {
      box(-w / 2, -h / 2 + 0.12, w, h, 0.31, '#6d343877');
      box(
        -w / 2,
        -h / 2,
        w,
        h,
        0.26,
        grad(0, -h * 0.5, 0, h * 0.5, ['#fed8aa', '#e7b18f', '#ca8965']),
        line,
        0.073,
      );
      for (let i = 0; i < 57; i++)
        dot(sin(i * 71.4) * w * 0.43, cos(i * 26.14) * h * 0.43, 0.019, 0.019, '#8c522e70');
    }),
  );
}
function ellipseSkin(brow = false) {
  const l = brow ? -8 : -11,
    r = brow ? 12 : 13;
  const lower = brow ? (x) => -11.96 + 0.024 * (x - 4) ** 2 : crease;
  const higher = brow ? (x) => lower(x) - 2.78 * sqrt(max(0, 1 - ((x - 2) / 10) ** 2)) : roof;
  const cut = a === 'incise',
    lift = a === 'excise' || a === 'browcut',
    close = a === 'sew' || a === 'browfix';
  if (id === 'levator' && a === 'mark') {
    trace(crease, -10, 11, m);
    return;
  }
  if (!close) {
    trace(lower, l, r, a === 'mark' || a === 'browmark' ? step(0.02, 0.44) : 1);
    trace(higher, l, r, a === 'mark' || a === 'browmark' ? step(0.46, 0.71) : 1);
    if (a === 'mark' && !brow)
      instrument('forceps', 0, -6.34, 0.14, wave(0.73, 0.99), 1.49 - step(0.72, 0.93) * 0.82);
  }
  if (cut || a === 'browcut') {
    trace(lower, l, r, step(0.07, 0.43), 'blade', -0.79);
    trace(higher, l, r, step(0.47, a === 'incise' ? 0.9 : 0.69), 'blade', -0.8);
  }
  if (lift || a === 'preserve' || close) {
    const u = a === 'browcut' ? step(0.7, 0.99) : m;
    const start = close ? u : 0;
    const boundary = [
      ...lin(l, r, lower),
      ...lin(r, l, (x) => mix(higher(x), lower(x), start)),
      'z',
    ];
    path(boundary, wine, 0.074, tissue(0, lower(2) - 1.55, 3, 2.01));
    c.save();
    c.clip();
    for (let k = 0; k < 24; k++)
      path(
        lin(l, r, (x) => lower(x) - k * 0.164 + 0.08 * sin(x + k * 0.214)),
        '#ffe9d556',
        0.058,
      );
    c.restore();
    if (lift) {
      const to = 1 - u;
      fade(1 - smooth((u - 0.8) / 0.2), () =>
        group(0.3 * u, -u * 4, -u * 0.122, () => {
          c.shadowColor = '#3d161c77';
          c.shadowOffsetY = 5;
          c.shadowBlur = 14;
          path(
            [...lin(l, r, lower), ...lin(r, l, higher), 'z'],
            line,
            0.09,
            grad(0, lower(2) - 3, 0, lower(2) + 0.25, ['#bf8367', '#edb997', '#f9ceac', '#cc886c']),
          );
          c.shadowColor = 'transparent';
          instrument('forceps', 0.48, lower(0) - 2, -1.0, 1, 0.087);
        }),
      );
    } else if (close) sutureLine(l, r, lower, step(0.28, 0.93), 9);
    else
      fade(wave(0.06, 0.95), () => {
        halo(-6, crease(-6) - 0.9, 1.55);
        arrow(-11, -8, -7.4, -4.65);
      });
  }
}
function protect() {
  const h = step(0.08, 0.5);
  for (const s of [-1, 1])
    group(0, 0, s > 0 ? 0 : Math.PI, () => {
      path(
        [[-26, -23], [26, -23], [26, -15 + 6 * h], [0, -11 + 7 * h, -26, -15 + 6 * h], 'z'],
        green,
        0.1,
        grad(0, -18, 0, -6, ['#0b6a71', '#4b9a9a', '#5fbdba']),
      );
    });
  if (id === 'upper')
    fade(step(0.34, 0.88), () => {
      path(lin(-11, 13, crease), violet, 0.105);
      path(lin(-11, 13, roof), violet, 0.105);
    });
}
function lowerLid() {
  if (a === 'lowerplan') {
    trace(under, -9, 13, step(0.48, 0.92), 'pen', 0.82);
    fade(1 - step(0.34, 0.5), () =>
      path(
        lin(-10, 11, (x) => bottom(x) - 0.05),
        green,
        0.13,
        null,
        [0.28, 0.17],
      ),
    );
    return;
  }
  const v = a === 'loweropen' ? step(0.02, 0.38) : a === 'lowerfinish' ? 1 - step(0.08, 0.65) : 1;
  const curve = (x) => bottom(x) + 1.71 * v;
  fade(v, () => {
    c.save();
    path([...lin(-14, 14, top), ...lin(14, -14, bottom), 'z'], null, 0.01);
    c.clip();
    dot(
      0,
      -0.25,
      10,
      6.4,
      grad(0, -6.3, 0, 6.8, ['#668d97', '#b0d7d8', '#4b979e']),
      '#365f6c',
      0.1,
    );
    c.restore();
    c.save();
    path(
      [...lin(-10, 11, (x) => bottom(x) - 1.1), ...lin(11, -10, (x) => bottom(x) + 3.51), 'z'],
      wine,
      0.068,
      tissue(0, 6.04, 5, 3.55),
    );
    c.clip();
    for (let k = 0; k < 13; k++)
      path(
        lin(-10, 11, (x) => curve(x) - 2.83 + k * 0.36),
        '#ffddd45c',
        0.052,
      );
    c.restore();
    path(
      lin(-10, 11, (x) => bottom(x) + 3.5),
      line,
      0.2,
    );
    if (a === 'loweropen') trace(curve, -8, 9, step(0.4, 0.88), 'blade', 0.79);
    if (a !== 'loweropen') {
      path(
        [...lin(-9, 10, (x) => curve(x) - 1.27), ...lin(10, -9, (x) => curve(x) + 1.37), 'z'],
        wine,
        0.07,
        '#913f3e',
      );
      const redrape = a === 'lowerredrape' ? m : a === 'lowerfinish' ? 1 : 0;
      for (let i = 0; i < 3; i++) {
        const x = i * 5.4 - 5.55,
          y = curve(x);
        group(x, y + redrape * (i < 2 ? 2.07 : 0.49), 0.02, () => {
          c.scale(1 + 0.11 * redrape, 1 - 0.32 * redrape);
          fat(0, 0, i === 1 ? 1.23 : 0.96);
        });
        if (a === 'lowerfat') fade(wave(i * 0.26, i * 0.26 + 0.34), () => halo(x, y, 2.25));
      }
      if (a === 'lowerredrape') {
        instrument('forceps', -3, 7.15 + 2.17 * m, 0.78, wave(0.02, 0.79), 0.12);
        fade(step(0.66, 0.97), () => {
          stitch(-4, 9.52);
          stitch(0.4, 10.56);
        });
      }
    }
  });
  if (a === 'lowerfinish') fade(step(0.55, 0.84), () => halo(12.04, 1.67));
}
function lift() {
  const sling = a.startsWith('sling');
  if (sling) {
    const h = step(0.07, 0.85),
      points = [
        [-7, -4],
        [0.1, -3.55],
        [7, -4],
        [6.5, -12.7],
        [0, -13.75],
        [-6.5, -12.7],
        [-7, -4],
      ];
    if (a === 'slingmove') {
      arrow(0.1, -5, 0.1, -10);
      return;
    }
    for (let i = 0; i < points.length - 1; i++) {
      const [x, y] = points[i],
        next = points[i + 1],
        q = a === 'slingmark' ? 0 : a === 'slingpass' ? clamp(h * 6 - i) : 1;
      if (a !== 'slingmark')
        path(
          [
            [x, y],
            [mix(x, next[0], q), mix(y, next[1], q)],
          ],
          green,
          0.25,
        );
      if (q > 0 && q < 1) instrument('probe', mix(x, next[0], q), mix(y, next[1], q), -0.75);
      fade(a === 'slingmark' ? smooth(h * 6 - i) : 1, () => {
        dot(x, y, 0.45, 0.17, violet);
        if (a === 'slingtie') fade(m, () => stitch(x, y));
      });
    }
    if (a === 'slingtie')
      fade(wave(0.08, 0.92), () => instrument('forceps', 0, -12.48 - m, -1.23, 1, 0.12));
    return;
  }
  const show = a === 'levatoropen' || a === 'weightopen' ? step(0.3, 0.74) : 1;
  if (a === 'liftcheck') {
    path(
      lin(-9, 10, (x) => top(x) - 2.1),
      wine,
      0.065,
    );
    halo(0, top(0), 0.96);
    return;
  }
  if (a === 'lowercheck') return;
  if (a === 'levatoropen' || a === 'weightopen') trace(crease, -10, 11, step(0.03, 0.43), 'blade');
  fade(show, () => {
    bed(0, -4.8, 10, 4);
    const release = a === 'recess' ? m : 0;
    const level = -2.45 + release * 1.44;
    box(
      -7.3,
      level - 2.5,
      14.6,
      3,
      1.03,
      grad(0, -5, 0, -1, ['#bd9171', '#f7e3bb', '#d29670']),
      line,
    );
    let Y =
      -6.15 +
      (a === 'levatorfix' ? m * 2.48 : 0) +
      (id === 'retraction' ? 2.56 : 0) -
      release * 2.38;
    if (id === 'weight') {
      if (a === 'implant') {
        group(0, -9 + 5.69 * m, 0, () => {
          box(
            -4.9,
            -1.2,
            9.8,
            2.4,
            0.6,
            grad(0, -1.21, 0, 1.21, ['#b07624', '#ffe596', '#cda148', '#9e5d1d']),
            '#884f22',
          );
          for (let k = -1; k <= 1; k++) {
            dot(k * 3.27, 0, 0.44, 0.44, deep, gold);
            fade(step(0.68, 0.92), () => stitch(k * 3.27, 0));
          }
          instrument('forceps', 0, -0.7, -0.98, 1 - step(0.57, 0.8), 0.08);
        });
      }
    } else {
      path(
        [[-6.4, -8.6], [6.4, -8.6], [5.84, Y], [0, Y + 0.55, -5.84, Y], 'z'],
        line,
        0.084,
        grad(0, -8.6, 0, Y, ['#c7756b', '#dfa492', '#f4dcc3']),
      );
      for (let i = -16; i <= 16; i++)
        path(
          [
            [i * 0.375, -8.47],
            [i * 0.34, Y],
          ],
          '#ffedcf75',
          0.063,
        );
      if (a === 'levatorfix') {
        instrument('forceps', 0, Y, -0.77, wave(0.02, 0.73), 0.1);
        for (let k = -1; k <= 1; k++)
          fade(step(0.49 + (k + 1) * 0.11, 0.66 + (k + 1) * 0.11), () =>
            stitch(k * 3.88, -3.56, 0, 1.5),
          );
      }
      if (a === 'recess') {
        instrument('probe', -4.6 + 9.2 * m, Y, -0.84, wave(0.05, 0.75));
        arrow(-8, -5, -8, -1.1);
      }
    }
  });
}
function support() {
  const high = id === 'floppy',
    s = high ? -1 : 1;
  const start = a === 'release' || a === 'flopmark',
    end = a === 'corner' || a === 'flopfix';
  const q = start ? step(0.29, 0.83) : end ? 1 - m : 1;
  const y = s * 2.99;
  if (start)
    trace((x) => -0.67 + 0.25 * (x - 14), 14, 18, step(0.12, 0.65), high ? 'pen' : 'blade');
  fade(q, () => {
    bed(13, 0.46 * s, 4.51, 2.22);
    const cut = start ? 0 : end ? 1 : m;
    const tx = 15.6 - cut * 2;
    path(
      [[7, y], [tx, -0.77], [tx, 1.2 * s], [7, y + 1.5 * s], 'z'],
      line,
      0.083,
      grad(7, y, 15, 0, ['#f7d2ac', '#f4e4c6', '#ad7259']),
    );
    if (!start && !end) {
      instrument('blade', 15 - m, 1.2 * s, -0.89, wave(0.06, 0.83));
      arrow(13.7, 1.8 * s, 17.66, 0.28);
    }
  });
  if (end) {
    path(
      [
        [11.56, 1.18 * s],
        [15.29, -1.15],
        [13.75, 0.07],
      ],
      suture,
      0.093,
    );
    fade(1 - m, () => instrument('forceps', 12 + 2 * m, s - m, -0.58, 1, 0.1));
    sutureLine(13.42, 17.48, (x) => -0.67 + 0.25 * (x - 14), m, 4);
  }
}
function position() {
  if (a === 'inward') {
    halo(-0.4, 3.28, 1.66);
    return;
  }
  if (a === 'rotate') {
    for (let k = -1; k <= 1; k++) {
      const x = k * 6,
        y = bottom(x);
      fade(step(0.07 + k * 0.08, 0.34 + k * 0.08), () => {
        path(
          [
            [x - 0.39, y + 0.17],
            [x - 1, y + 3.55, x + 0.7, y + 3.4, x + 0.44, y + 0.22],
          ],
          suture,
          0.075,
        );
        fade(m, () => stitch(x, y + 1.68));
      });
    }
    arrow(2.44, 3.72, 2.44, 7.8);
  }
  if (a === 'trial' || a === 'weighted') {
    group(0, top(0) - 1.86 - (a === 'trial' ? 2.6 * (1 - step(0.05, 0.27)) : 0), 0, () => {
      fade(a === 'trial' ? 1 : 0.47, () =>
        box(-3.88, -1, 7.76, 2, 0.37, grad(0, -1, 0, 1, ['#bd7932', '#ffe09a', '#a6732a']), line),
      );
      if (a === 'trial') box(-5.3, -1.36, 10.6, 2.72, 0.36, '#fdfefc5c', white, 0.045);
    });
  }
  if (['closeplan', 'bolster', 'join'].includes(a)) {
    const q = a === 'join' ? m : 0;
    for (const s of [-1, 1]) {
      const y = s < 0 ? top(8) - 1 : bottom(8) + 1;
      if (a === 'closeplan') {
        path(
          [
            [6.17, y],
            [11, y],
          ],
          violet,
          0.11,
          null,
          [0.25, 0.22],
        );
        continue;
      }
      fade(a === 'bolster' ? step(0, 0.35) : 1, () =>
        box(
          6.49,
          mix(y, s * 1.28, q) - 0.56,
          4.56,
          1.05,
          0.4,
          grad(0, mix(y, s * 1.28, q) - 0.58, 0, mix(y, s * 1.28, q) + 0.58, [
            '#edc475',
            '#fff9de',
            '#ddbd7a',
          ]),
          line,
        ),
      );
    }
    if (a !== 'closeplan') {
      if (q > 0)
        path(
          [
            [6.31, -0.27],
            [7, top(7), 14, -0.66],
            [8, bottom(7), 6.31, -0.27],
          ],
          line,
          0.06,
          skin,
        );
      const y = mix(top(8) - 1, -1.19, q),
        yy = mix(bottom(8) + 1, 1.2, q);
      fade(a === 'bolster' ? step(0.27, 0.89) : 1, () =>
        path(
          [
            [7.64, y],
            [7.64, yy],
            [9.63, yy],
            [9.63, y],
            [7.64, y],
          ],
          suture,
          0.123,
        ),
      );
      if (q > 0.6) stitch(8.49, -1.22);
    }
  }
}
function spot(x, y, w = 1, h = 0.79) {
  sphere(x, y, w * 1.34, h * 1.26, ['#d3846b', '#bf6b5d', '#942e2203']);
  sphere(x, y, w, h, ['#f8b899', '#c17253', '#974e42']);
  dot(x - w * 0.3, y - h * 0.43, w * 0.22, h * 0.1, '#ffe6c29b');
}
function inspection() {
  c.save();
  dot(0, 0, 57, 57, grad(-18, -14, 19, 12, ['#16535d', '#061b2c']));
  const center = a === 'mohscheck' ? 5.04 * sin(1.1 * t) : 0;
  group(X + center * 0.45, Y, 0, () => {
    c.scale(range / 40, range / 40);
    box(-16, -8.2, 32, 16.4, 0.61, '#8dc5c4', '#d7ffff', 0.16);
    box(-15, -7.3, 6.4, 14.6, 0.11, '#faf7e9');
    for (let j = 0; j < 13; j++)
      box(-14.3, -6.65 + j, 0.12 + (j % 3) * 0.08, 0.73, 0.04, '#436975');
    const vessel = id === 'artery';
    if (vessel) dot(2, 0, 5.65, 5.31, '#dd9ba8', '#9d4a77', 0.5);
    for (let j = 0; j < 1800; j++) {
      let x = 6.1 * sin(j * 72.42),
        y = 5.3 * cos(j * 134.96);
      if (vessel ? x * x + y * y > 28 || x * x + y * y < 9 : x * x + y * y > 28) continue;
      dot(x + 2, y, 0.19, 0.14, j % 8 ? '#cf83a5' : '#763a83');
    }
    if (vessel) dot(2, 0, 3.08, 2.7, '#9ac8c8', '#b46f8c', 0.46);
    if (a === 'mohscheck') halo(5.56, -1.7, 1.73);
  });
  if (a === 'mohscheck') halo(X + 3.3, Y - 1.2, 1.23);
  c.restore();
}
function lesion() {
  const x = 5.42,
    y = 5.61;
  if (a === 'lab' || a === 'mohscheck') {
    inspection();
    return;
  }
  if (inList('chalazion')) {
    if (!['heal', 'ask', 'cystfinish'].includes(a)) spot(4.56, -6.03, 1.74, 1.41);
    if (a === 'exam') halo(4.56, -6.03, 2.5);
    if (a === 'warm') {
      fade(wave(0.08, 0.9), () => {
        box(-12, -9, 24, 16, 2.42, grad(0, -8, 0, 7, ['#ffe5ca', '#fff7d6', '#e9caa7']), line);
        for (let i = 0; i < 80; i++)
          path(
            [
              [-11, -7 + i * 0.16],
              [11, -7 + i * 0.16],
            ],
            '#845f2918',
            0.025,
          );
      });
    }
    const show =
      a === 'clamp' ? step(0.09, 0.76) : a === 'cystfinish' ? 1 - m : a === 'drain' ? 1 : 0;
    fade(show, () => {
      const q = a === 'drain' ? m : 0;
      group(4.56, -6.03, 0, () => {
        path(
          [
            [2, -3],
            [16, -15],
          ],
          ink,
          1.21,
        );
        path(
          [
            [2, -3],
            [16, -15],
          ],
          '#cadae0',
          0.82,
        );
        dot(0, 0, 4.08, 4.06, tissue(0, 0, 4, 4.14), steel(4), 0.9);
        for (let i = -4; i <= 4; i++)
          path(
            [
              [i * 0.61, -2.6],
              [i * 0.52 + 0.46, 0, i * 0.51, 2.6],
            ],
            '#ffcdad63',
            0.078,
          );
        spot(0, 0, 1.89 - 0.86 * q, 1.5 - 0.87 * q);
        if (a === 'drain') {
          path(
            [
              [0, -1.25],
              [0, -1.25 + 2.42 * step(0.08, 0.36)],
            ],
            deep,
            0.14,
          );
          instrument('blade', 0, -1.25 + 2.42 * step(0.08, 0.36), -0.9, wave(0.02, 0.38));
          instrument(
            'scoop',
            1.68 * step(0.45, 0.87),
            0.31 - 1.1 * step(0.44, 0.86),
            -0.68,
            wave(0.37, 0.96),
          );
        }
      });
    });
    return;
  }
  if (['heal', 'ask'].includes(a)) {
    if (a === 'heal' && id !== 'mohs') sutureLine(2, 8, (x) => 5.92 - 0.16 * (x - 4), 1, 5);
    return;
  }
  if (['intro', 'exam', 'sampleplan', 'samplemark'].includes(a)) {
    spot(x, y, 1.32, 1.08);
    if (a === 'exam' || a === 'sampleplan') halo(x, y, 1.89);
    if (a === 'samplemark') {
      const lo = (k) => y + 0.077 * (k - x) - 1.49 * (1 - ((k - x) / 3.96) ** 2),
        hi = (k) => 2 * y - lo(k) + 0.15 * (k - x);
      trace(lo, x - 3.96, x + 3.96, step(0.03, 0.44), 'pen', 0.82);
      trace(hi, x - 3.96, x + 3.96, step(0.42, 0.81), 'pen', 0.88);
      if (id === 'mohs') fade(step(0.8, 0.98), () => bed(x, y, 3.74, 1.41));
    }
    return;
  }
  if (a === 'samplelift' || a === 'defect' || a === 'sampleclose') {
    const v = a === 'sampleclose' ? 1 - m : 1;
    bed(x, y, 3.92, 0.07 + 1.51 * v);
    if (a === 'samplelift') {
      fade(1 - step(0.75, 0.94), () =>
        group(x + 2.9 * m, y - 3.1 * m, 0.11 * m, () => {
          sphere(0, 0, 3.86, 1.54, ['#ffdda9', '#d59974', '#b5755b'], line);
          spot(0, 0, 1.32, 1.08);
          instrument('forceps', 2.5, 0, -0.82, 1, 0.11);
        }),
      );
      instrument('blade', x - 3 + 6 * m, y + 0.56, 0.97, wave(0.02, 0.65));
    }
    if (a === 'defect') halo(x, y, 4.4);
    if (a === 'sampleclose') sutureLine(x - 3.91, x + 3.91, (k) => y + 0.077 * (k - x), m, 6);
  } else if (a === 'mohsmap') {
    group(x, y, -0.15, () => {
      bed(0, 0, 4.16, 2.3);
      group(0, -4.33 * m, 0, () => {
        sphere(0, 0, 3.94, 2.21, ['#ffe6bd', '#d9977a', '#a85841']);
        spot(0, 0, 1.49, 1.02);
        for (let k = 0; k < 4; k++)
          group(0, 0, k * Math.PI * 0.5, () =>
            path(
              [
                [0, 0],
                [k % 2 ? 2.3 : 3.94, 0],
              ],
              white,
              0.106,
            ),
          );
        dot(3.12, 0.43, 0.34, 0.34, green);
      });
      fade(m, () => {
        dot(3.12, 0.43, 0.34, 0.34, green);
        path(
          [
            [3.12, 0.43],
            [3.12, 0.43 - 4.33 * m],
          ],
          white,
          0.111,
          null,
          [0.22, 0.16],
        );
      });
    });
  } else if (a === 'flap' || a === 'graft') {
    const x = a === 'graft' && id === 'ectropion' ? 0 : 5.42,
      y = id === 'ectropion' ? 9.1 : 6.05;
    box(x - 3, y - 1.24, 6, 2.48, 0.31, tissue(0, y, 3, 1.4), deep);
    if (a === 'flap') {
      group(x - 3, y + 1.24, (1 - m) * 1.36, () => flap(3, -1.24, 6, 2.48));
    } else {
      flap(x + 4.94 * (1 - m), y - 3.53 * (1 - m), 6, 2.48);
      instrument(
        'forceps',
        x + 4.94 * (1 - m) + 2.18,
        y - 3.53 * (1 - m),
        -0.89,
        1 - step(0.53, 0.81),
        0.06,
      );
    }
    fade(step(0.71, 0.94), () => {
      for (let k = -1; k <= 1; k++) {
        stitch(x + 2 * k, y + 1.24);
        stitch(x + 2 * k, y - 1.24);
      }
    });
  }
}
function artery() {
  const x = 20,
    y = -3;
  if (a === 'lab') {
    inspection();
    return;
  }
  if (['ask', 'heal'].includes(a)) {
    if (a === 'heal') for (let k = -2; k <= 2; k++) stitch(x, y + k * 1.5, 1.55);
    return;
  }
  const arColor = grad(19, 0, 21.1, 0, ['#762e3a', '#c36358', '#eba290', '#a6473e']);
  const show = a === 'arteryopen' ? m : a === 'arterytake' ? 1 - step(0.73, 0.98) : 0;
  fade(show, () => group(x, y, 1.57, () => bed(0, 0, 7.33, 2.82)));
  fade(a === 'arterytake' ? show : 0.48 + show * 0.52, () => {
    path(
      [
        [21, 12],
        [19, 9, 20, 1],
        [20, -7],
      ],
      arColor,
      1.49,
    );
    path(
      [
        [20, -6],
        [18.5, -11, 14, -10, 10, -15],
      ],
      '#a4473c',
      1.03,
    );
    path(
      [
        [20, -6],
        [23, -9, 22, -14, 25, -18],
      ],
      '#9d5249',
      0.89,
    );
  });
  if (a === 'arterymap') trace((k) => -7.7 + (k - 19.42) * 8.62, 19.42, 20.58, m);
  if (a === 'arteryopen' || a === 'arterytake') {
    const q = a === 'arterytake' ? 1 : step(0.49, 0.94);
    fade(q * show, () => {
      stitch(x, y - 3.66, 1.57, 2.1);
      stitch(x, y + 3.66, 1.57, 2.1);
    });
    if (a === 'arterytake') {
      fade(show, () => {
        box(x - 0.83, y - 3.14, 1.66, 6.28, 0.2, tissue(x, y, 2, 3.14));
        const u = step(0.11, 0.71);
        box(
          x - 0.72 + 5.5 * u,
          y - 3.14,
          1.44,
          6.28,
          0.33,
          grad(x - 0.72 + 5.5 * u, 0, x + 0.72 + 5.5 * u, 0, ['#9b5248', '#e38e7f', '#a23b39']),
        );
        instrument('forceps', x + 5.5 * u, y, -0.86, 1, 0.13);
      });
      fade(1 - show, () => {
        for (let k = -2; k <= 2; k++) stitch(x, y + k * 1.5, 1.57);
      });
    }
  } else halo(x, -3, 1.96);
}
function extras() {
  if (inList('lesion', 'chalazion', 'rebuild', 'mohs') || a === 'graft') {
    lesion();
    return true;
  }
  if (id === 'artery') {
    artery();
    return true;
  }
  if (inList('dcr', 'punctum', 'stent')) {
    tear();
    return true;
  }
  if (inList('orbit', 'alignment')) {
    orbit();
    return true;
  }
  return false;
}
function tear() {
  const flow = ['tearmap', 'dcrbone', 'dcrlink', 'dcrflow', 'stentpath', 'stentloop'].includes(a);
  if (flow) {
    // Frontal cutaway. The sac lies medial to the eye, above the blocked duct.
    group(
      X,
      Y,
      0,
      () => {
        const tube = id === 'stent' && a !== 'tearmap',
          window = a === 'dcrbone' ? m : ['dcrlink', 'dcrflow'].includes(a) ? 1 : 0;
        const link = a === 'dcrlink' ? m : a === 'dcrflow' ? 1 : 0;
        box(-22, -17, 44, 34, 0, grad(-10, -6, 9, 4, ['#b16b57', '#edbd99', '#f4cfa9']));
        path(
          [[-12, -12], [-3.1, -9, -4.2, -7, -4.2, -4.5], [-4.2, 8.31], [-11, 9.1], 'z'],
          line,
          0.2,
          grad(-9, 0, -4, 0, ['#85444a', '#b46258', '#e29681']),
        );
        for (let k = -1; k <= 1; k++) {
          let y = k * 4.5;
          path(
            [
              [-10, y - 0.48],
              [-6.24, y - 2.6, -5.3, y],
              [-6.97, y + 1.44, -10, y + 1.6],
            ],
            '#a76256',
            0.085,
            '#de9183',
          );
        }
        path(
          [
            [-4.12, -12],
            [-3.55, -6],
            [-3.55, -3.34],
          ],
          '#ffedce',
          1,
        );
        path(
          [
            [-3.55, 0.43],
            [-3.55, 7.64],
          ],
          '#ffedce',
          1,
        );
        fade(1 - window, () =>
          path(
            [
              [-3.55, -3.39],
              [-3.55, 0.48],
            ],
            '#ffedce',
            1,
          ),
        );
        path(
          [
            [-1.4, -1.2],
            [-1.33, 3.26, -2.02, 5.64, -5.23, 6.8],
          ],
          line,
          2,
        );
        path(
          [
            [-1.4, -1.2],
            [-1.33, 3.26, -2.02, 5.64, -5.23, 6.8],
          ],
          '#fbd0b0',
          1.5,
        );
        for (const k of [-1, 1]) {
          const y = -3 + k * 2;
          path(
            [
              [7, y],
              [4.91, y],
              [4.79, y - k * 0.85, 4.23, y - k * 0.85],
              [1.24, y - k * 0.85, -1.27, -3],
            ],
            line,
            1.08,
          );
          path(
            [
              [7, y],
              [4.91, y],
              [4.79, y - k * 0.85, 4.23, y - k * 0.85],
              [1.24, y - k * 0.85, -1.27, -3],
            ],
            '#f6c5a7',
            0.79,
          );
          dot(7, y, 0.35, 0.51, green, white);
        }
        sphere(-1.37, -2.47, 1.71, 3.19, ['#bfe7e0', '#74bbb8', '#327f83'], green);
        if (id === 'dcr') {
          box(-2.42, 1.92, 1.93, 1.11, 0.48, '#a1383a', deep);
          halo(-1.51, 2.48, 1.35);
        }
        if (a === 'dcrbone') instrument('scoop', -3.56, -3 + 3.39 * m, 2.68, wave(0.02, 0.95));
        if (link > 0) {
          path(
            [
              [-1.97, -1.76],
              [-1.97 - 3.17 * link, -1.76 + 0.36 * link],
            ],
            '#863b36',
            1.65,
          );
          path(
            [
              [-1.97, -1.76],
              [-1.97 - 3.17 * link, -1.76 + 0.36 * link],
            ],
            '#8cccc8',
            1.33,
          );
          fade(link, () => {
            stitch(-3.83, -2.54, 1.4, 0.81);
            stitch(-3.93, -0.56, 1.4, 0.81);
          });
        }
        if (a === 'tearmap' && id !== 'dcr') {
          halo(id === 'punctum' ? 7 : 3, -1, 1.17);
        } else if (tube) {
          const v = a === 'stentpath' ? m : 1;
          for (const s of [-1, 1]) {
            c.save();
            c.beginPath();
            c.rect(7 - 16 * v, -8, 16 * v, 16);
            c.clip();
            path(
              [
                [7, -3 + s * 2],
                [5.25, -3 + s * 2],
                [5, -3 + s, 4, -3 + s],
                [-1.21, -3.1],
                [-1.43 + s * 0.17, 1.93, -1.87 + s * 0.14, 5.75, -5.44, 6.78 + s * 0.22],
              ],
              '#285e75',
              0.39,
            );
            path(
              [
                [7, -3 + s * 2],
                [5.25, -3 + s * 2],
                [5, -3 + s, 4, -3 + s],
                [-1.21, -3.1],
                [-1.43 + s * 0.17, 1.93, -1.87 + s * 0.14, 5.75, -5.44, 6.78 + s * 0.22],
              ],
              white,
              0.19,
            );
            c.restore();
          }
          if (a === 'stentloop') {
            path(
              [
                [7, -5],
                [8.52, -4.55, 8.52, -1.66, 7, -1],
              ],
              white,
              0.25,
            );
            halo(7.61, -3, 2.08);
          }
        } else {
          for (let k = 0; k < 5; k++) {
            const q = (t * 0.19 + k * 0.2) % 1,
              v = max(0, (q - 0.59) / 0.41);
            const x = q < 0.59 ? 7 - (8.3 * q) / 0.59 : -1.3 - 4.91 * link * v;
            const y = q < 0.59 ? -1 - (2 * q) / 0.59 : -3 + v * (4.62 - 3 * link);
            dot(x, y, 0.194, 0.19, white, '#107985', 0.065);
          }
        }
      },
      range / 22,
    );
    return;
  }
  const x = -11.86,
    y = bottom(x) + 0.16;
  if (a === 'dcrskin') {
    const track = (k) => -0.77 + (k + 16.3) * 6.92;
    trace(track, -16.3, -15.46, step(0.08, 0.56), 'blade', -2.29);
    fade(step(0.43, 0.75), () => {
      group(-15.86, 2, 0.04, () => {
        bed(0, 0, 1.16, 3.17);
        sphere(0, 0, 0.7, 1.99, ['#efccb7', '#be7b62', '#7e3a35']);
      });
      instrument('forceps', -16.9, 1.93, 2.58, wave(0.53, 0.98));
    });
    return;
  }
  const size = a === 'snip' || a === 'dilate' ? 1 + 0.82 * m : a === 'punctloc' ? 1.15 : 1;
  dot(x, y, 0.47 * size, 0.28 * size, '#5f2424', '#e1a78f', 0.083);
  if (a === 'dilate')
    instrument(
      'probe',
      x - 3 + 3 * step(0.07, 0.62),
      y + 2 - 2 * step(0.07, 0.62),
      2.34,
      wave(0.02, 0.97),
    );
  else if (a === 'snip') {
    instrument('blade', x - 0.44 * m, y - 0.21, 2.31, wave(0.07, 0.7));
    halo(x, y, 1.39);
  } else if (!['ask', 'heal'].includes(a)) halo(x, y);
}
function orbit() {
  if (a === 'pair' || a === 'paircheck') {
    group(X, Y, 0, () => {
      box(-25, -18, 50, 36, 0, grad(-11, -11, 12, 10, ['#ce906e', '#e2b398', '#c5947b']));
      for (const s of [-1, 1])
        group(9.3 * s, -0.89, 0, () => {
          c.save();
          if (s < 0) c.scale(-1, 1);
          c.drawImage(macro, 0, 0, 820, 620, -10.65, -8.12, 21.32, 16.1);
          c.restore();
          const q = a === 'paircheck' ? 1 - step(0.09, 0.81) : 1;
          const x = s * 1.43 * q;

          path(
            [
              [0, 4],
              [0, 7],
            ],
            white,
            0.101,
            null,
            [0.33, 0.2],
          );
          arrow(0, 6.8, x * 2.7 + 0.02, 4.7);
        });
    });
    return;
  }
  if (id === 'alignment') {
    if (!a.startsWith('muscle')) {
      if (a === 'measure') arrow(-4, 7, 4, 7);
      return;
    }
    const q = a === 'muscleshift' ? m : 0;
    fade(a === 'muscleopen' ? step(0.12, 0.62) : 1, () => {
      const x = 3.5 + q * 3.1;
      path(
        [
          [13.67, 0.4],
          [10, -2, x, -2.1],
          [x - 1.07, 0, x, 1.9],
          [9, 2, 13.67, 0.4],
        ],
        wine,
        0.05,
        grad(4, 0, 12, 0.1, ['#fff0e4', '#d88877', '#ac544c']),
      );
      for (let i = -5; i <= 5; i++)
        path(
          [
            [x, i * 0.32],
            [9, i * 0.29, 13.25, 0.3 + i * 0.045],
          ],
          '#ad534f99',
          0.052,
        );
      if (a === 'muscleopen') instrument('probe', 8 - 4 * m, 1.71, 0.77, wave(0.09, 0.89));
      if (a !== 'muscleopen') {
        for (const k of [-1, 1])
          fade(a === 'musclesuture' ? step(k === 1 ? 0.43 : 0.06, k === 1 ? 0.8 : 0.45) : 1, () => {
            stitch(x, k * 1.47, 1.54, 1.13);
            path(
              [
                [x, k * 1.46],
                [x - 1.1, k * 3.4, 13, k * 5],
              ],
              suture,
              0.08,
            );
          });
        if (a === 'muscleshift') arrow(3, 3.1, 6.24, 3.1);
      }
    });
    return;
  }
  if (!a.startsWith('orb')) {
    if (a === 'measure') halo(-7, 0, 1.39);
    return;
  }
  // Axial cutaway of one orbit with a medial air cell below.
  group(
    X,
    Y,
    -0.09,
    () => {
      box(-28, -19, 56, 38, 0, grad(-5, -14, 5, 14, ['#664841', '#aa685a', '#773c37']));
      const w = a === 'orbbone' ? m : ['orbshift', 'orbcheck'].includes(a) ? 1 : 0;
      const v = a === 'orbshift' ? m : a === 'orbcheck' ? 1 : 0;
      const x = 7.49 - 3.31 * v;
      dot(-1, 13, 9.61, 4.04, '#532832', '#d28d78', 0.4);
      path(
        [
          [-16, 0],
          [-5, -10, 2, -11, 11, -10],
          [9, 10],
          [2, 9.6, -8, 7.1, -16, 0],
        ],
        '#d8ad7e',
        0.21,
        '#e0a448',
      );
      path(
        [
          [-16, 0],
          [-9, -8, 0, -12, 11, -10],
        ],
        '#f6debd',
        1.37,
      );
      path(
        [
          [-16, 0],
          [-12, 3.66, -7, 6.58, -5, 7.1],
        ],
        '#f6debd',
        1.37,
      );
      path(
        [
          [4.5, 9],
          [9, 9.57],
        ],
        '#f6debd',
        1.37,
      );
      fade(1 - w, () =>
        path(
          [
            [-5, 7.1],
            [0, 8.73, 4.5, 9],
          ],
          '#f6debd',
          1.38,
        ),
      );
      sphere(-1.18, 5.8 + v * 2.46, 5.36, 1.6 + v * 2.09, ['#fff0bc', '#f3ca76', '#d29042']);
      path(
        [
          [-21, 0],
          [-5, 0.05, x - 3, 0.1],
        ],
        '#e5a773',
        2.27,
      );
      path(
        [
          [-21, 0],
          [-5, 0.05, x - 3, 0.1],
        ],
        '#ffe6a5',
        1.41,
      );
      sphere(x, 0, 7.78, 7.78, ['#fffefa', '#e0d6be', '#8f7060'], '#743e3b', 0.22);
      dot(x + 0.35, 0, 6.93, 6.87, '#c6e4dc', '#d88a71', 0.24);
      dot(x + 6.69, 0, 1.56, 3.52, '#acdcdcee', '#7caba3', 0.13);
      dot(x + 5.47, 0, 1.26, 2.83, '#fff9df', '#c6ab73');
      dot(x + 6.39, -2.59, 0.33, 1.81, green);
      dot(x + 6.39, 2.59, 0.33, 1.81, green);
      for (let k of [-1, 1]) {
        path(
          [
            [-13, k * 0.6],
            [-5, k * 4.2, x - 2.45, k * 8.14, x + 2.42, k * 7.42],
          ],
          '#a85040',
          1.59,
        );
        path(
          [
            [-13, k * 0.6],
            [-5, k * 4.2, x - 2.45, k * 8.14, x + 2.42, k * 7.42],
          ],
          '#ed9d83',
          0.37,
        );
      }
      if (a === 'orbbone') instrument('scoop', -4.64 + 9 * m, 8.2, 1.32, wave(0.03, 0.9));
      if (a === 'orbaccess' || a === 'orbitmap') halo(-0.29, 8.34, 2.25);
      if (a === 'orbshift') arrow(15, -1.3, 11, -1.3);
    },
    range / 41,
  );
}
function illustrate() {
  if (
    [
      'mark',
      'skinplan',
      'incise',
      'excise',
      'preserve',
      'sew',
      'browmark',
      'browcut',
      'browfix',
    ].includes(a)
  ) {
    ellipseSkin(a.startsWith('brow'));
    return;
  }
  if (a === 'protect') {
    protect();
    return;
  }
  if (a === 'lowercheck') return;
  if (a.startsWith('lower')) {
    lowerLid();
    return;
  }
  if (/^(sling|levator|weightopen|implant|recess|liftcheck)/.test(a)) {
    lift();
    return;
  }
  if (['release', 'strip', 'corner', 'flopmark', 'flopstrip', 'flopfix'].includes(a)) {
    support();
    return;
  }
  if (['inward', 'rotate', 'closeplan', 'bolster', 'join', 'trial', 'weighted'].includes(a)) {
    position();
    return;
  }
  if (extras()) return;
  if (a === 'measure') {
    const x = -6.49;
    box(x, -9, 2, 18, 0.13, '#fffcedc4', '#515e57', 0.052);
    for (let k = -8; k <= 8; k++)
      path(
        [
          [x + 0.35 + (k % 3 ? 0.68 : 0), k],
          [x + 1.98, k],
        ],
        ink,
        0.066,
      );
    path(
      [
        [x - 0.8, top(x)],
        [x + 3.4, top(x)],
      ],
      violet,
      0.13,
    );
  }
  if (a === 'exam') halo(-1 + 7 * sin(t * 0.74), bottom(-1 + 7 * sin(t * 0.74)) - 0.3, 1.05);
  if (a === 'fold') {
    if (id === 'upper') {
      const y = mix(top(8.5) - 4, -0.06, params[19]);
      arrow(8.5, y - 4.7, 8.5, y - 0.55);
    } else arrow(6.9, -4.78, 6.9, -8.28);
  }
  if (a === 'low') arrow(0, top(0) - 4.2, 0, top(0) - 0.22);
  if (a === 'lowbrow') {
    if (id === 'upper') {
      const y = -13.4 + params[9];
      arrow(2, y - 2.5 - 1.9 * clamp(params[9] / 4.18), 2, y - 0.3);
    } else arrow(2, -7.65, 2, -11.84);
  }
  if (a === 'support') arrow(3, 4, 3, 7.4);
  if (a === 'heal' && inList('upper', 'levator', 'weight', 'retraction', 'brow')) {
    const fn = id === 'brow' ? (x) => -14 + 0.024 * (x - 4) ** 2 : (x) => top(x) - 2.49;
    fade(0.76, () => sutureLine(-9, 10, fn, 1, 8));
  }
}
function words(s, x, y, size, color, font = 'DM') {
  c.fillStyle = color;
  c.font = size + 'px ' + font;
  c.fillText(s, x, y);
}
function lines(s, size, w, font) {
  c.font = size + 'px ' + font;
  let rows = [''];
  for (const word of s.split(' ')) {
    let row = (rows.at(-1) + ' ' + word).trim();
    if (rows.at(-1) && c.measureText(row).width > w) rows.push(word);
    else rows[rows.length - 1] = row;
  }
  return rows;
}
function paintFrame(film, times, time, poster) {
  set(film, times, time, poster);
  const phase =
    j === 0
      ? 'Patient animation'
      : a === 'heal'
        ? 'Recovery'
        : a === 'ask'
          ? 'Ask Dr. V'
          : j < 3 || ['blink', 'lowbrow', 'skinplan', 'tearmap'].includes(a)
            ? 'Evaluation'
            : 'Procedure';
  const [title, sub] = f.scenes[j],
    num = f.scenes.length,
    progress = time / times.at(-1).end;
  const intro = times[j].start,
    delta = time - intro;
  const alpha = poster
    ? 1
    : min(
        j === 0 ? 1 : smooth(delta / 0.225),
        j === num - 1 ? 1 : smooth((times[j].end - time) / 0.2),
      );
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.fillStyle = grad(0, 0, 460, 720, ['#082535', '#133e47', '#102f41']);
  c.fillRect(0, 0, 1280, 720);
  words('Eye', 43, 67, 34, white);
  words('Wise', 43 + c.measureText('Eye').width, 67, 34, mint);
  words('MD', 43 + c.measureText('EyeWise').width, 67, 34, white);
  if (j > 0) {
    let size = 23;
    while (lines(f.title, size, 366, 'DM').length > 1 && size > 16) size--;
    words(f.title, 43, 110, size, mint);
  }
  fade(alpha, () => {
    const numStr = String(j + 1).padStart(2, '0') + ' / ' + num;
    words(numStr + '     ' + phase.toUpperCase(), 43, 191, 20, gold);
    let size = 59,
      rows = lines(title, size, 375, 'News');
    while (rows.length > 3 || rows.some((r) => c.measureText(r).width > 375)) {
      size -= 1;
      rows = lines(title, size, 375, 'News');
    }
    let y = 278 + 7 * (1 - alpha);
    for (const row of rows) {
      words(row, 42, y, size, white, 'News');
      y += size * 0.99;
    }
    for (const row of lines(sub, 27, 376, 'DM')) {
      words(row, 44, y, 27, mint);
      y += 35;
    }
  });
  for (let k = 0; k < num; k++) {
    const unit = 356 / num;
    box(43 + k * unit, 540, unit - 5, 5, 2, k === j ? gold : k < j ? mint : '#47666a');
  }
  words('Illustration  ·  Care varies', 43, 595, 22, '#c9ded9');
  // Cropped macro image and surgical instruments share the same camera.
  box(431, 25, 820, 620, 37, '#accfc4');
  c.save();
  c.clip();
  fade(0.29 + 0.71 * alpha, () => {
    c.drawImage(macro, 431, 25);
    c.save();
    c.translate(841, 335);
    c.scale(820 / range, 820 / range);
    c.translate(-X, -Y);
    illustrate();
    c.restore();
  });
  c.restore();
  box(0, 713, 1280 * progress, 7, 0, mint);
  return output;
}
export async function* renderShots(film, times, requests) {
  let prev = '',
    states = [],
    changed = [];
  for (const [time, poster] of requests) {
    const row = set(film, times, time, poster);
    const key = row.join();
    changed.push(prev !== key);
    if (prev !== key) states.push(row);
    prev = key;
  }
  const gl = spawn(
    process.env.PYTHON || 'python',
    [fileURLToPath(new URL('./eye.py', import.meta.url))],
    { windowsHide: true, stdio: ['pipe', 'pipe', 'inherit'] },
  );
  gl.stdin.end(JSON.stringify(states));
  let n = 0,
    offset = 0;
  try {
    for await (const chunk of gl.stdout) {
      let start = 0;
      while (start < chunk.length) {
        const count = min(chunk.length - start, raw.data.length - offset);
        raw.data.set(chunk.subarray(start, start + count), offset);
        offset += count;
        start += count;
        if (offset === raw.data.length) {
          mc.putImageData(raw, 0, 0);
          offset = 0;
          do {
            yield paintFrame(film, times, ...requests[n]);
            n++;
          } while (n < requests.length && !changed[n]);
        }
      }
    }
    if (n !== requests.length) throw Error('Incomplete OpenGL render at ' + n);
  } finally {
    if (gl.exitCode === null) gl.kill();
  }
}
