// Original motion illustrations. Coordinates are local to the circular demonstration area.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
for (const [family, file] of [
  ['DM', 'dm'],
  ['News', 'newsreader'],
])
  GlobalFonts.registerFromPath('public/assets/fonts/' + file + '.woff2', family);
const paper = '#fbfaf3',
  teal = '#04685f',
  ink = '#103447',
  gold = '#bd782d',
  line = '#805446',
  skin = '#eeb996',
  sky = '#75cec8',
  sea = '#c0e6d9',
  pale = '#e3f3ee',
  coral = '#b34745';
const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;
const canvas = createCanvas(1280, 720);
let c = canvas.getContext('2d');
function style(fill, stroke, w) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w || 3;
    c.stroke();
  }
}
function oval(x, y, r, h, color, edge, w) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, r), Math.max(0.01, h), 0, 0, TAU);
  style(color, edge, w);
}
function box(x, y, w, h, r, color, edge, sw) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  style(color, edge, sw);
}
function path(points, color, width = 3, fill = null, dash = []) {
  c.beginPath();
  c.setLineDash(dash);
  for (const p of points) {
    if (typeof p === 'string') c.closePath();
    else if (p.length === 6) c.bezierCurveTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else if (!points.indexOf(p)) c.moveTo(...p);
    else c.lineTo(...p);
  }
  style(fill, color, width);
  c.setLineDash([]);
}
const fade = (a, f) => {
  c.save();
  c.globalAlpha *= Math.max(0, Math.min(1, a));
  f();
  c.restore();
};
function group(x, y, s, r, f) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(r);
  f();
  c.restore();
}
function text(str, x, y, sz, color, font = 'DM', align = 'left') {
  c.fillStyle = color;
  c.font = sz + 'px ' + font;
  c.textAlign = align;
  c.fillText(str, x, y);
}
function lines(str, size, width) {
  c.font = size + 'px News';
  let list = [''];
  for (const word of str.split(' ')) {
    const next = (list.at(-1) + ' ' + word).trim();
    if (c.measureText(next).width > width && list.at(-1)) list.push(word);
    else list[list.length - 1] = next;
  }
  return list;
}
function gradient(x, y, r, colors) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  colors.forEach(([i, v]) => g.addColorStop(i, v));
  return g;
}
function cache(size, fn) {
  const save = c,
    surface = createCanvas(size, size);
  c = surface.getContext('2d');
  c.translate(size / 2, size / 2);
  fn();
  c = save;
  return surface;
}
const iris = cache(224, () => {
  oval(
    0,
    0,
    110,
    110,
    gradient(0, 0, 110, [
      [0, ink],
      [0.49, '#327474'],
      [0.63, '#81cbbb'],
      [0.84, '#428781'],
      [1, '#173545'],
    ]),
  );
  for (let i = 0; i < 186; i++) {
    const a = (i / 186) * TAU,
      d = 56 + sin(i * 138) * 9,
      b = 97 + sin(i * 57) * 8;
    path(
      [
        [d * cos(a), d * sin(a)],
        [b * cos(a + 0.014), b * sin(a + 0.014)],
      ],
      i % 3 ? '#def8dd53' : '#19485272',
      1.3,
    );
  }
  oval(0, 0, 58, 58, null, '#eac37d', 2);
  oval(0, 0, 49, 49, '#0b2b38');
  oval(-27, -31, 15, 15, '#f8ffffda');
  oval(29, 25, 6, 6, '#ffffff9c');
});
const artboard = cache(600, () => {
  oval(0, 0, 299, 299, null, '#91c9bc', 1.2);
  oval(
    0,
    0,
    277,
    277,
    gradient(-36, -40, 348, [
      [0, '#fff9e9'],
      [1, '#bee4da'],
    ]),
  );
  for (let k = 0; k < 96; k++) {
    let a = (TAU * k) / 96,
      b = k % 4 ? 283 : 279;
    path(
      [
        [b * cos(a), b * sin(a)],
        [290 * cos(a), 290 * sin(a)],
      ],
      '#569d93',
      1.3,
    );
  }
});
const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
const span = (p, start = 0.12, end = 0.79) => smooth((p - start) / (end - start));
let t, p, j, id, u, v, z, motion, blink, look;
function marker(x, y, color = gold) {
  const q = (t * 0.62) % 1;
  fade(0.57 * (1 - q), () => oval(x, y, 12 + q * 28, 12 + q * 28, null, color, 3));
  oval(x, y, 10, 10, color, paper, 3);
}
function arrow(x, y, xx, yy, color = teal) {
  const a = Math.atan2(yy - y, xx - x),
    d = 10 * sin(t * 3);
  xx += cos(a) * d;
  yy += sin(a) * d;
  path(
    [
      [x, y],
      [xx, yy],
    ],
    color,
    5,
  );
  group(xx, yy, 1, a, () =>
    path(
      [
        [-16, -10],
        [0, 0],
        [-16, 10],
      ],
      color,
      5,
    ),
  );
}
function stitch(x, y, a = 0) {
  group(x, y, 1, a, () => {
    path(
      [
        [-7, -12],
        [6, 10],
      ],
      ink,
      3,
    );
    path(
      [
        [6, -10],
        [-6, 10],
      ],
      ink,
      3,
    );
  });
}
function droplet(x, y, s) {
  group(x, y, s, 0, () => {
    path(
      [
        [0, -28],
        [-5, -14, -20, 0, -16, 10],
        [-14, 27, 14, 27, 16, 10],
        [20, 0, 4, -14, 0, -28],
      ],
      '#1a7883',
      2,
      '#70c7cc',
    );
    oval(-6, 5, 3, 5, paper);
  });
}
function lens(x, y, r) {
  group(x, y, 1, 0, () => {
    path(
      [
        [r * 0.7, r * 0.7],
        [r * 1.37, r * 1.37],
      ],
      ink,
      20,
    );
    oval(0, 0, r, r, '#faffef35', ink, 9);
    oval(0, 0, r - 8, r - 8, null, paper, 4);
    path(
      [
        [-r * 0.7, 0],
        [-r * 0.64, -r * 0.56, 0, -r * 0.73],
      ],
      '#ffffffc9',
      7,
    );
  });
}
function eye({
  top = -87,
  low = 76,
  x = look,
  y = 0,
  lid = blink,
  brow = -154,
  bags = 0,
  fold = 0,
  close = 0,
  lash = 0,
  trace = true,
} = {}) {
  const y1 = top + (54 - top) * lid,
    y2 = low + (54 - low) * lid;
  const edge = [
    [-236, 9],
    [-135, y1 * 1.32, 84, y1 * 1.45, 232, 0],
  ];
  const lower = [
    [232, 0],
    [110, y2 * 1.48, -125, y2 * 1.25, -236, 9],
  ];
  if (trace) {
    oval(
      0,
      0,
      378,
      378,
      gradient(0, 0, 300, [
        [0, '#e2a681'],
        [0.5, '#f4c9a9'],
        [1, '#f8dfc4'],
      ]),
    );
    path(
      [
        [-229, brow + 30],
        [-152, brow - 23, -58, brow - 40, 87, brow - 21],
        [159, brow - 12, 205, brow + 32],
        [125, brow - 14, 0, brow + 3],
        [-130, brow + 16, -229, brow + 30],
      ],
      null,
      1,
      '#604336',
    );
    for (let k = -185; k < 140; k += 8) {
      let b = brow + (k + 23) ** 2 * 0.0007;
      path(
        [
          [k, b + 3],
          [k + 22, b - 21],
        ],
        '#3b2f2a66',
        2,
      );
    }
  }
  path(edge.concat(lower.slice(1)), line, 6, '#fffef4');
  c.save();
  c.clip();
  c.drawImage(iris, x - 100, y - 100, 200, 200);
  path(edge, '#56332838', 30);
  c.restore();
  path(
    [
      [-233, 5],
      [-147, y1 * 1.25 - 55 + fold, 77, y1 * 1.3 - 69 + fold, 223, -3],
    ],
    '#a45d47',
    4,
  );
  if (fold)
    path(
      [
        [-210, -18],
        [-121, -143, 80, -150, 200, -26],
      ],
      '#a45d4790',
      3,
    );
  path(edge, ink, 7);
  for (let i = 0; i < 18; i++) {
    const q = (i + 2) / 21,
      k = 1 - q,
      X = -236 * k ** 3 - 405 * k * k * q + 252 * k * q * q + 232 * q ** 3,
      Y = 9 * k ** 3 + 3 * y1 * (1.32 * k * k * q + 1.45 * k * q * q);
    path(
      [
        [X, Y],
        [X + 7, Y - 1, X + 7 + q * 10, Y - 12 - 6 * q + lid * 23],
      ],
      ink,
      2.5,
    );
  }
  path(lower, '#a65c53', 4);
  if (lash)
    for (let i = -7; i <= 7; i++) {
      const X = i * 22,
        Y = y2 * (1 - (X / 230) ** 2);
      path(
        [
          [X, Y],
          [X + 5, Y + lash * 19],
        ],
        line,
        3,
      );
    }
  if (bags)
    fade(bags, () =>
      path(
        [
          [-190, 66],
          [-80, 152, 133, 172, 213, 36],
        ],
        '#b57860',
        4,
      ),
    );
  if (close) {
    let x = 232 - 172 * close;
    path(
      [
        [x, -80 * close],
        [226, 0],
        [x, 74 * close],
        [x + 30, 0, x, -80 * close],
      ],
      null,
      1,
      skin,
    );
    path(
      [
        [x, -80 * close],
        [x + 18, 0, x, 74 * close],
      ],
      line,
      4,
    );
    path(
      [
        [x + 12, 0],
        [232, 0],
      ],
      line,
      4,
    );
    stitch(x + 28, 0);
    stitch(x + 60, 0);
  }
}
function view() {
  const before = j < 3,
    after = j > 4,
    change = after ? 1 : j < 4 ? 0 : u;
  const weak = ['weight', 'closure'].includes(id);
  let top = -87,
    low = 76,
    brow = -151,
    bags = 0,
    fold = 0,
    lid = blink,
    lash = 0;
  if (id === 'sling' || id === 'levator') top = -12 - 60 * change;
  if (id === 'brow') brow = -110 - 52 * change;
  if (id === 'upper' || id === 'brow') fold = 34 * (1 - change);
  if (id === 'lower') bags = 1 - change * 0.54;
  if (id === 'entropion') {
    lash = -1 + 2 * (j === 3 ? u : j > 3 ? 1 : 0);
    low = 56 + 18 * change;
  }
  if (id === 'ectropion') low = 124 - 45 * (j === 3 ? u : j > 3 ? 1 : 0);
  if (id === 'retraction') {
    top = -134 + 48 * (j === 3 ? u : j > 3 ? 1 : 0);
    low = j === 4 ? 120 - 44 * u : 79;
  }
  if (weak) lid = blink * 0.46;
  if (id === 'weight' && j === 4) lid = 0.24 + 0.74 * u;
  if (id === 'floppy') top = -94 - 32 * (1 - change) * (0.5 + 0.5 * sin(t * 1.6));
  if (id === 'sling' && j === 4) brow -= u * 33;
  eye({
    top,
    low,
    brow,
    bags,
    fold,
    lid,
    lash,
    close: id === 'closure' && j >= 3 ? (j === 3 ? u : 1) : 0,
  });
  if (id === 'entropion' && j <= 2) marker(-63, 42, coral);
  if (id === 'ectropion' && j < 3) {
    marker(-162, 78, coral);
    droplet(-156, 109 + 90 * ((t / 3) % 1), 0.85);
  }
  if (['lesion', 'mohs', 'rebuild', 'chalazion'].includes(id) && j < 5) {
    const cyst = id === 'chalazion';
    const x = cyst ? 56 : 105,
      y = cyst ? -124 : 108;
    const s = (cyst ? 1.25 : 1) * (j === 4 ? 1 - 0.92 * u : 1);
    oval(
      x,
      y,
      s * 31,
      s * 24,
      gradient(x - 7, y - 8, 38, [
        [0, '#ffc3a3'],
        [1, '#ba6756'],
      ]),
      '#ac6853',
      2,
    );
    if (j < 3) marker(x - 31, y - 5);
  }
  if (j === 0) {
    if (['upper', 'levator', 'sling', 'floppy', 'brow'].includes(id))
      marker(24, id === 'brow' ? brow - 8 : top - 13);
    if (id === 'lower') marker(35, 119);
    if (weak || id === 'retraction') marker(-85, -76);
  }
  if (j === 1) {
    if (['brow', 'upper', 'sling', 'levator', 'retraction', 'closure', 'weight'].includes(id)) {
      const Y = id === 'brow' ? brow : top;
      group(-115, 0, 1, 0, () => {
        box(-21, -180, 42, 288, 8, '#fffce9d9', teal, 3);
        for (let k = -16; k <= 9; k++)
          path(
            [
              [k % 5 ? -1 : -14, k * 10],
              [20, k * 10],
            ],
            teal,
            2,
          );
        path(
          [
            [-34, Y],
            [60, Y],
          ],
          coral,
          4,
        );
        marker(28, Y, coral);
      });
    } else lens(98 * sin(t * 0.93), ['floppy', 'chalazion'].includes(id) ? -78 : 74, 83);
  }
  if (j === 2) {
    if (id === 'weight') weight(0, -113, 1);
    else if (weak || id === 'floppy') droplet(-118, -116 + 138 * ((t * 0.48) % 1), 1.15);
    else if (id === 'mohs' || id === 'lesion' || id === 'rebuild')
      oval(105, 108, 46 + 8 * motion, 38 + 7 * motion, null, teal, 4);
    else if (id === 'chalazion') {
      box(-167, -108, 334, 183, 56, '#9cd6c9e6', teal, 5);
      for (let k = -1; k <= 1; k++)
        path(
          [
            [k * 63, -124],
            [k * 63 + 43, -157, k * 63 - 32, -173, k * 63, -193 - motion * 12],
          ],
          paper,
          7,
        );
    } else {
      arrow(62, 184, 62, low + 23);
      if (id === 'brow' || id === 'upper' || id === 'sling' || id === 'levator')
        arrow(117, -35, 117, -113);
    }
  }
}
function weight(x, y, alpha) {
  fade(alpha, () =>
    group(x, y, 1, 0, () => {
      box(-61, -24, 122, 48, 15, '#d9a94d', '#8b531c', 4);
      for (let k = -1; k <= 1; k++) oval(k * 38, 0, 6, 6, paper, '#815f28', 2);
    }),
  );
}
function lids() {
  view();
  if (j < 3) return;
  const first = j === 3;
  if (id === 'upper' || id === 'brow') {
    const y = id === 'upper' ? -113 : -181;
    const a = first ? u : 1,
      b = first ? 1 : 1 - u;
    group(0, y + 18 * (1 - b), 1, 0, () => {
      path(
        [
          [-149 * a, 27],
          [0, -44 * b - 17, 149 * a, 27],
          [0, -17, -149 * a, 27],
        ],
        teal,
        3,
        '#c9644988',
        [9, 7],
      );
      if (!first)
        for (let i = -2; i <= 2; i++) fade(v, () => stitch(i * 44, 5 + (44 * i) ** 2 * 0.001));
    });
    if (!first) arrow(129, first ? -60 : y + 66, 129, y + 14);
  } else if (id === 'lower') {
    if (first) {
      path(
        [
          [-193, 47],
          [-9, 150, 131, 98, 201, 45],
        ],
        teal,
        5,
        null,
        [10, 7],
      );
      fade(v, () =>
        path(
          [
            [-108, 51],
            [0, 72, 142, 44],
          ],
          teal,
          4,
          null,
          [7, 7],
        ),
      );
    } else {
      for (let k = -1; k <= 1; k++)
        oval(
          k * (65 + 14 * u),
          104 - k * k * 10 + 39 * u,
          33 + 6 * u,
          26 - 9 * u,
          '#f7d480d4',
          gold,
          3,
        );
      arrow(-16, 107, -16, 182);
    }
  } else if (id === 'sling' || id === 'levator') {
    const up = first ? 0 : u;
    if (id === 'sling') {
      fade(first ? u : 1, () => {
        path(
          [
            [-80, -46 - 55 * up],
            [-102, -183 - 32 * up],
            [0, -212 - 27 * up],
            [103, -183 - 32 * up],
            [80, -46 - 55 * up],
            [0, -42 - 55 * up],
            [-80, -46 - 55 * up],
          ],
          teal,
          8,
        );
        arrow(0, -90, 0, -151 - 32 * up);
      });
    } else {
      const Y = -73 - 28 * up;
      path(
        [[-76, -160], [0, -180, 76, -160], [65, Y], [0, Y - 15, -65, Y], 'z'],
        line,
        3,
        '#bd6863e6',
      );
      for (let i = -2; i <= 2; i++)
        path(
          [
            [i * 24, -156],
            [i * 21, Y - 10],
          ],
          '#ffd5a4',
          3,
        );
      path(
        [
          [-120, Y + 38 - 33 * up],
          [0, Y + 10 - 33 * up, 120, Y + 38 - 33 * up],
        ],
        teal,
        8,
      );
      if (first) marker(0, Y + 14);
      else {
        for (let k = -1; k <= 1; k++)
          fade(span(p, 0.12, 0.46), () => stitch(k * 37, Y + 24 - 33 * up));
        arrow(0, -55, 0, -131);
      }
    }
  } else if (id === 'weight') {
    weight(0, first ? -208 + 99 * u : -82 + 105 * u, 1);
    if (!first) arrow(107, -95, 107, 41);
  } else if (id === 'entropion' || id === 'floppy' || id === 'ectropion') {
    if (id === 'ectropion' && !first) {
      patch(0, 139, 1, 0);
    } else if (id === 'entropion' && first) {
      arrow(0, 31, 0, 113);
      for (let k = -1; k <= 1; k++) stitch(k * 56, 88);
    } else {
      arrow(103, id === 'floppy' ? -52 : 30, 215, -2);
      fade(v, () => {
        stitch(206, 6);
        stitch(185, 21);
      });
    }
  } else if (id === 'retraction') {
    if (first) arrow(0, -182, 0, -77);
    else arrow(0, 184, 0, 82);
  } else if (id === 'chalazion') {
    if (first) {
      oval(56, -124, 52, 46, null, teal, 10);
      path(
        [
          [99, -154],
          [180, -234],
        ],
        teal,
        12,
      );
    } else
      path(
        [
          [56, -134],
          [56, -101],
        ],
        teal,
        4,
      );
  } else if (id === 'lesion') {
    path(
      [
        [63, 111],
        [105, 50, 149, 105],
        [115, 167, 63, 111],
      ],
      teal,
      4,
      null,
      [8, 6],
    );
  }
}
function patch(x, y, scale, rotation) {
  group(x, y, scale, rotation, () => {
    box(-68, -36, 136, 72, 22, '#d09a7e', line, 4);
    group((1 - u) * -98, (1 - u) * -143, 1, 0, () => {
      box(-68, -36, 136, 72, 22, '#ffd0a5', teal, 3);
      for (let k = -2; k <= 2; k++)
        path(
          [
            [k * 21, -26],
            [k * 21, 26],
          ],
          '#cf9372',
          2,
        );
    });
    for (let k = -1; k <= 1; k++)
      fade(span(p, 0.76, 1), () => {
        stitch(k * 32, 36);
        stitch(k * 32, -36);
      });
  });
}
function tissue() {
  if (id === 'rebuild') {
    eye();
    if (j === 4) patch(12, 130, 1, 0);
    else {
      group(5, 126, 1, 0, () => {
        box(-50, -33, 124, 66, 12, '#bb8064', line, 3);
        group(-50, -33, 1, Math.PI * 0.51 * (1 - u), () =>
          box(0, 0, 124, 66, 10, '#ffd4b0', teal, 4),
        );
        marker(-50, -33);
      });
    }
  } else {
    for (let k = 3; k >= 0; k--) {
      const h = 34 + k * 45 - (k === 0 ? 132 * u : 0);
      group(0, h, 1, 0, () => {
        path(
          [[-174, 0], [-8, -72], [174, 0], [174, 37], [8, 107], [-174, 39], 'z'],
          line,
          3,
          k % 2 ? '#f6c199' : '#de9777',
        );
        path([[-174, 0], [-8, -72], [174, 0], [8, 70], 'z'], line, 3, k ? '#f7cba5' : '#ffe4c9');
        if (k < 2) oval(10, 0, k ? 39 : 74, k ? 16 : 31, '#bd7263');
      });
    }
    if (j === 4) lens(28 + motion * 69, -83, 98);
  }
}
function lab() {
  group(-28, 25, 1, 0, () => {
    path(
      [
        [-105, 159],
        [-105, 130],
        [27, 125],
        [203, 105, 206, -87, 48, -107],
      ],
      ink,
      37,
    );
    path(
      [
        [42, -108],
        [180, -88, 181, 93, 59, 118],
      ],
      teal,
      19,
    );
    group(-26, -85 + motion * 9, 1, 0.56, () => {
      box(-24, -121, 48, 75, 7, ink);
      box(-40, -76, 80, 134, 12, teal, ink, 5);
      box(-19, 58, 38, 43, 6, ink);
      box(-23, 83, 46, 8, 4, gold);
    });
    oval(56, -80, 28, 28, sky, ink, 7);
    box(-181, 47, 222, 17, 8, ink);
    box(-150, 143, 307, 28, 11, ink);
    box(-151 + u * 37, 34, 124, 12, 6, sky, teal, 2);
    oval(-94 + u * 37, 33, 23, 6, coral);
    fade(0.22 + 0.12 * motion, () =>
      path([[-84, 0], [-137, 35], [-56, 35], 'z'], null, 1, '#f9c74f'),
    );
  });
}
function tear() {
  group(-81, -55, 0.68, 0, () => {
    c.scale(-1, 1);
    eye({ trace: false, x: look });
  });
  path(
    [
      [149, -208],
      [145, -30, 228, 62, 221, 101],
      [211, 146, 122, 149, 97, 138],
    ],
    '#995445',
    5,
    '#f4caac',
  );
  const isDcr = id === 'dcr',
    isP = id === 'punctum',
    isS = id === 'stent';
  const lift = j < 3 ? 0 : j === 3 ? u : 1;
  const route = [
    [37, -23],
    [76, -13, 105, -34],
    [123, -5, 118, 42],
    [117, 80, 151, 123],
  ];
  path(route, ink, 21);
  path(route, '#6ab4c1', 13);
  path(
    [
      [37, -73],
      [62, -83, 104, -34],
    ],
    teal,
    10,
  );
  oval(108, -18, 18, 38, '#80d0d0', ink, 3);
  if (isDcr) {
    box(104, 42, 39, 21, 8, coral);
    if (lift > 0) {
      path(
        [
          [110, -12],
          [110 + 58 * lift, -12 + 13 * lift],
        ],
        teal,
        19,
      );
      path(
        [
          [110, -12],
          [110 + 58 * lift, -12 + 13 * lift],
        ],
        sky,
        11,
      );
    }
    if (j === 3)
      path(
        [
          [83, -58],
          [97, -13, 87, 21],
        ],
        gold,
        4,
        null,
        [7, 6],
      );
  } else if (isS) {
    if (lift > 0) {
      c.save();
      c.beginPath();
      c.rect(-13, -98, 198, lift * 245);
      c.clip();
      path([[37, -73], [4, -50, 37, -23], ...route.slice(1)], '#fff9b6', 5);
      c.restore();
    }
  } else if (isP) {
    oval(37, -24, 6 + 9 * lift, 4 + 5 * lift, ink, teal, 3);
    if (j >= 3) {
      arrow(1, -42, 15, -37);
      arrow(77, -50, 57, -36);
    }
  }
  if (j < 3) marker(isDcr ? 124 : 37, isDcr ? 50 : -23, isDcr ? coral : gold);
  for (let k = 0; k < 3; k++) {
    const a = (t * 0.34 + k / 3) % 1;
    let x, y;
    if (a < 0.4) {
      x = -167 + (204 * a) / 0.4;
      y = -23 + 17 * sin(a * 7.85);
    } else if (a < 0.64) {
      x = 37 + (72 * (a - 0.4)) / 0.24;
      y = -23 + 9 * sin((a - 0.4) * 13);
    } else {
      const q = (a - 0.64) / 0.36;
      x = 109 + (isDcr ? (lift > 0.92 ? 65 * q : 11 * q) : 42 * q * q);
      y = -19 + (isDcr ? (lift > 0.92 ? 21 : 57) : 142) * q;
    }
    if ((isS || isP) && lift < 0.8 && a > 0.4) continue;
    oval(x, y, 6, 6, '#d5ffff', teal, 2);
  }
  if (j === 1) lens(55, 12 + motion * 21, 85);
  if (j === 4 && isP) {
    group(-84, 119, 1, 0, () => {
      oval(0, 0, 75, 75, skin, ink, 6);
      path(
        [
          [-64, 18],
          [0, -28, 66, 11],
        ],
        line,
        5,
      );
      oval(0, -3, 12 + 25 * u, 9 + 13 * u, ink, teal, 4);
      path(
        [
          [55, -50],
          [118, -132],
        ],
        ink,
        3,
      );
    });
  }
  if (j === 2 || j === 4) marker(isDcr ? 148 : 38, isDcr ? -7 : -21);
}
function orbit() {
  const adjust = j < 3 ? 0 : j === 3 ? u : 1,
    muscle = id === 'alignment';
  if (muscle && j < 3) {
    for (let k of [-1, 1])
      group(k * 134, 0, 0.515, 0, () => {
        eye({ x: look * 2 + k * 46, trace: false });
        if (j === 1)
          path(
            [
              [0, -112],
              [0, 114],
            ],
            gold,
            5,
            null,
            [8, 8],
          );
      });
    for (let k of [-1, 1]) {
      path(
        [
          [k * 156, -57],
          [k * 56, -170],
        ],
        teal,
        4,
        null,
        [7, 9],
      );
      oval(0, -170, 22, 22, null, teal, 3);
      marker(0, -170);
    }
    if (j === 2) {
      for (const k of [-1, 1]) {
        box(k * 134 - 115, -72, 230, 144, 62, '#a8ded664', ink, 9);
      }
      path(
        [
          [-19, 0],
          [0, -21, 19, 0],
        ],
        ink,
        8,
      );
    }
    return;
  }
  group(0, 0, 1, -0.14, () => {
    const x = 101 - (muscle ? 0 : adjust * 56);
    path(
      [
        [-193, -15],
        [-80, -191, 54, -178, 159, -166],
      ],
      '#bf916f',
      29,
    );
    path(
      [
        [-193, -15],
        [-80, -191, 54, -178, 159, -166],
      ],
      '#f8dfb9',
      17,
    );
    path(
      [
        [-193, 19],
        [-144, 112, -90, 139, -60, 149],
      ],
      '#bd8a60',
      26,
    );
    path(
      [
        [116, 164],
        [163, 162],
      ],
      '#bd8a60',
      26,
    );
    fade(muscle ? 1 : 1 - adjust, () =>
      path(
        [
          [-60, 149],
          [0, 166, 119, 164],
        ],
        '#bd8a60',
        26,
      ),
    );
    path(
      [
        [-260, 0],
        [x, 0],
      ],
      gold,
      27,
    );
    path(
      [
        [-260, 0],
        [x, 0],
      ],
      '#f8d878',
      15,
    );
    if (!muscle) oval(-36, 95 + adjust * 44, 82, 53 + 13 * adjust, '#eace8e');
    const a = muscle ? 0.36 - (j === 3 ? 0.13 * u : 0.13 + 0.23 * u) : 0;
    group(x, 0, 1, a, () => {
      oval(0, 0, 128, 128, paper, ink, 5);
      oval(118, 0, 25, 60, '#d0e9e4', teal, 4);
      oval(113, 0, 14, 51, teal);
      oval(123, 0, 8, 22, ink);
    });
    const d = muscle ? (j === 3 ? u : 1) : 0;
    for (let k of [-1, 1]) {
      const end = x + 45 - (k > 0 ? 78 * d : 0);
      const Y = k * 119;
      path(
        [
          [-170, k * 42],
          [-77, k * (muscle ? 63 : 99), x - 47, Y, end, Y],
        ],
        '#b4625b',
        muscle ? 22 : 43,
      );
      path(
        [
          [-170, k * 42],
          [-77, k * (muscle ? 63 : 99), x - 47, Y, end, Y],
        ],
        '#efb592',
        4,
      );
      if (muscle && k === 1) marker(end, Y);
    }
    if (!muscle && j < 3) marker(-74, 69);
    if (!muscle && j === 1) lens(63 + 60 * motion, -70, 78);
    if (!muscle && j === 2) arrow(-166, -98, -164, -26);
    if (!muscle && j === 3) marker(36, 150);
    if (!muscle && j === 4) arrow(188, 4, 95, 4);
    if (muscle) arrow(155, 76, 157, -5);
  });
}
function artery() {
  group(122, 23, 0.45, 0, () => eye({ trace: false }));
  path(
    [
      [-28, 226],
      [-6, 85, -80, 122, -62, -42],
      [-48, -113, -82, -118, -121, -183],
    ],
    '#bb715b',
    20,
  );
  path(
    [
      [-64, -41],
      [-52, -87, 54, -104, 83, -207],
    ],
    '#b15d52',
    15,
  );
  path(
    [
      [-68, -43],
      [-99, -97, -133, -68, -224, -71],
    ],
    '#b15d52',
    12,
  );
  if (j === 3) {
    path(
      [
        [-62, -43],
        [-63, 15, -55, 46],
      ],
      gold,
      25,
    );
    group(-61 - u * 88, -6, 1, -0.05, () => box(-13, -35, 26, 81, 12, coral, ink, 3));
  } else if (j === 1) lens(-65, -41 + motion * 46, 98);
  else marker(-62, 0, coral);
}
function notes() {
  group(-15, -4, 0.98, -0.085, () => {
    box(-149, -176, 309, 382, 27, teal);
    box(-131, -160, 271, 348, 14, paper);
    box(-71, -189, 146, 46, 12, ink);
    oval(0, -186, 21, 21, ink);
    oval(0, -186, 9, 9, paper);
    for (let k = 0; k < 3; k++) {
      const y = -70 + 91 * k,
        a = span(p, k * 0.21 + 0.05, k * 0.21 + 0.31);
      box(-100, y - 24, 43, 43, 10, sea);
      path(
        [
          [-29, y - 10],
          [101, y - 10],
        ],
        ink,
        8,
      );
      path(
        [
          [-29, y + 9],
          [56, y + 9],
        ],
        '#7faaa4',
        6,
      );
      if (a > 0)
        path(
          [
            [-94, y],
            [-80, y + 13 * Math.min(1, a * 3)],
            [-80 + 34 * a, y + 13 - 40 * a],
          ],
          teal,
          6,
        );
    }
  });
  group(136, 76 + sin(t * 1.45) * 9, 1, 0.61, () => {
    box(-15, -107, 31, 195, 6, '#efbf69', ink, 4);
    path([[-15, 88], [0, 126], [16, 88], 'z'], ink, 3, '#ffe1ad');
    box(-16, -91, 32, 15, 2, teal);
  });
}
function recovery() {
  group(-16, -18, 1, -0.054, () => {
    box(-171, -132, 342, 277, 27, paper, ink, 6);
    box(-172, -141, 344, 73, 15, teal);
    for (let k = -1; k <= 1; k++) box(k * 101 - 7, -164, 14, 52, 7, gold, ink, 3);
    for (let k = 0; k < 15; k++) {
      const x = -120 + (k % 5) * 61,
        y = -24 + Math.floor(k / 5) * 61;
      const a = span(p, k * 0.052, k * 0.052 + 0.14);
      box(x - 18, y - 18, 36, 36, 8, sea);
      fade(a, () =>
        path(
          [
            [x - 12, y],
            [x - 5, y + 9],
            [x + 14, y - 10],
          ],
          teal,
          5,
        ),
      );
    }
  });
  group(143, 108 + sin(t) * 11, 1, 0, () => {
    oval(0, 0, 81, 81, paper, ink, 5);
    group(0, 0, 0.28, 0, () => eye({ trace: false }));
  });
}
const tearIDs = ['dcr', 'punctum', 'stent'];
function illustrate() {
  if (j === 6) notes();
  else if (j === 5) recovery();
  else if (tearIDs.includes(id)) tear();
  else if (id === 'alignment' || id === 'orbit') orbit();
  else if ((id === 'artery' || id === 'lesion') && j === 4) lab();
  else if (id === 'artery') artery();
  else if (['mohs', 'rebuild'].includes(id) && j >= 3) tissue();
  else lids();
}
const phases = [
  'Patient guide',
  'At your visit',
  'Your options',
  'The procedure',
  'A closer look',
  'Recovery',
  'Your next visit',
];
export function render(film, times, time, poster = false) {
  id = film.id;
  t = time;
  j = times.findIndex((a) => time < a.end);
  if (j === -1) j = 6;
  const { start, end } = times[j];
  p = (t - start) / (end - start);
  u = span(p);
  v = span(p, 0.43, 0.72);
  z = t - start;
  motion = sin(t * 1.73);
  blink = Math.pow(Math.max(0, cos(t * 1.72 + 1.32)), 39);
  if (j === 3 || j === 4 || poster) blink = 0;
  look = sin(t * 1.12) * 11;
  const alpha = poster
    ? 1
    : Math.min(j === 0 ? 1 : smooth(z / 0.38), j === 6 ? 1 : smooth((end - t) / 0.34));
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.fillStyle = paper;
  c.fillRect(0, 0, 1280, 720);
  // The bottom band stays clear of diagram labels for the player's native captions.
  c.fillStyle = '#e1f0ea';
  c.fillRect(0, 704, 1280, 16);
  c.fillStyle = teal;
  c.fillRect(0, 704, (1280 * t) / times.at(-1).end, 16);
  text('Eye', 65, 81, 40, ink);
  text('Wise', 65 + c.measureText('Eye').width, 81, 40, teal);
  text('MD', 65 + c.measureText('EyeWise').width, 81, 40, ink);
  if (j > 0) text(film.title, 65, 130, 29, teal);
  group(911, 332, 1, 0, () => {
    c.drawImage(artboard, -300, -300);
    c.save();
    c.beginPath();
    c.arc(0, 0, 276, 0, TAU);
    c.clip();
    fade(alpha, () => group(0, 0, 0.993 + 0.016 * p, 0, illustrate));
    c.restore();
    const a = t * 0.06 - 1.7;
    oval(299 * cos(a), 299 * sin(a), 8, 8, gold);
  });
  const [heading, detail] = film.scenes[j];
  fade(alpha, () =>
    group(65, 5 * (1 - alpha), 1, 0, () => {
      text('0' + (j + 1) + '   /   ' + phases[j].toUpperCase(), 0, 230, 25, teal);
      let size = 73,
        rows = lines(heading, size, 535);
      while (rows.length > 2 || rows.some((r) => c.measureText(r).width > 535)) {
        size -= 2;
        rows = lines(heading, size, 535);
      }
      rows.forEach((row, i) => text(row, 0, 334 + i * (size + 2), size, ink, 'News'));
      let sz = 34;
      do {
        c.font = sz + 'px DM';
        if (c.measureText(detail).width <= 534) break;
        sz--;
      } while (sz > 23);
      text(detail, 0, 334 + (rows.length - 1) * (size + 2) + 63, sz, teal);
    }),
  );
  for (let k = 0; k < 7; k++) box(65 + k * 51, 543, 41, 6, 3, k <= j ? teal : '#c4dcd4');
  text('Illustration only  •  Individual care varies', 65, 600, 23, '#3b5c63');
  return canvas;
}
