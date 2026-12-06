/* sprites.js — 全部像素素材都在这里，手画的 ASCII 栅格 + 程序化小景。
   没有用到任何第三方图片、字体或游戏素材。字母 → 颜色见 PAL。 */
(function () {
  var PAL = {
    K: '#2a2030', W: '#fbf4e4', w: '#d9d0bd', Y: '#f2c14e', P: '#e8838f',
    R: '#c8553d', r: '#8f3a2e', B: '#4f8fc9', b: '#2d5f94', G: '#5da04a', g: '#3a7040',
    N: '#b5793f', n: '#8a5a30', T: '#d9a55e', O: '#e8913a', S: '#9aa3b0', s: '#646c7c',
    L: '#bfe3f2', M: '#7a4a8a'
  };

  var SPR = {
    cat: [
      "..KK........KK..",
      "..KKK......KKK..",
      "..KKKKKKKKKKKK..",
      ".KKKKKKKKKKKKKK.",
      ".KKYYKKKKKKYYKK.",
      ".KKYKKKPPKKKYKK.",
      "..KKKKWWWWKKKK..",
      "...KKKWWWWKKK...",
      "..KKKKWWWWKKKK..",
      ".KKKKKWWWWKKKKK.",
      ".KKKKKWWWWKKKKK.",
      ".KKKKKWWWWKKKKKK",
      "..KKKKKWWKKKKK.K",
      "..KWWKKKKKKWWK.K",
      "..KWWKKKKKKWWKKK",
      "..KKKKKKKKKKKK.."
    ],
    home: [
      "............",
      ".....rr.....",
      "....rRRr....",
      "...rRRRRr...",
      "..rRRRRRRr..",
      ".rRRRRRRRRr.",
      "..WWWWWWWW..",
      "..WBBWWnnW..",
      "..WBBWWnnW..",
      "..WWWWWnnW..",
      "..KKKKKKKK..",
      "............"
    ],
    pad: [
      "............",
      "............",
      "..KKKKKKKK..",
      ".KBBBBBBBBK.",
      "KBBBKBBBYBBK",
      "KBBKKKBBRBYK",
      "KBBBKBBBBRBK",
      ".KBBBBBBBBK.",
      "..KBK..KBK..",
      "...KK..KK...",
      "............",
      "............"
    ],
    book: [
      "............",
      "..KKKKKKKK..",
      "..KBBBBBBK..",
      "..KBWWWWBK..",
      "..KBBBBBBK..",
      "..KBWWWBBK..",
      "..KBBBBBBK..",
      "..KBBBBBBK..",
      "..KKKKKKKK..",
      "..KWWWWWWK..",
      "..KKKKKKKK..",
      "............"
    ],
    tv: [
      "............",
      "....K..K....",
      ".....KK.....",
      ".KKKKKKKKKK.",
      ".KbbbbbbbbK.",
      ".KbLLLLLLbK.",
      ".KbLLYLLLbK.",
      ".KbLLLLLLbK.",
      ".KbbbbbbbbK.",
      ".KKKKKKKKKK.",
      "..KK....KK..",
      "............"
    ],
    nail: [
      "............",
      ".KKKKKKKKKK.",
      ".KSWSSSSSSK.",
      ".KKKKKKKKKK.",
      "....KSSK....",
      "....KSSK....",
      "....KSSK....",
      "....KSSK....",
      "....KSSK....",
      ".....KK.....",
      "............",
      "............"
    ],
    fork: [
      "............",
      ".KK......KK.",
      ".KK......KK.",
      "..K......K..",
      "..KK....KK..",
      "...KK..KK...",
      "....KKKK....",
      ".....KK.....",
      ".....KK.....",
      "....KKKK....",
      "....KKKK....",
      "............"
    ],
    chest: [
      "................",
      "..KKKKKKKKKKKK..",
      ".KnnnnnnnnnnnnK.",
      ".KnNNNNNNNNNNnK.",
      ".KnNNNNNNNNNNnK.",
      ".KKKKKKKKKKKKKK.",
      ".KnNNNKYYKNNNnK.",
      ".KnNNNKYYKNNNnK.",
      ".KnNNNKKKKNNNnK.",
      ".KnNNNNNNNNNNnK.",
      ".KnnnnnnnnnnnnK.",
      ".KKKKKKKKKKKKKK.",
      "................",
      "................"
    ],
    lock: [
      "..KKKK..",
      ".K....K.",
      ".K....K.",
      "KKKKKKKK",
      "KYYYYYYK",
      "KYYKKYYK",
      "KYYKKYYK",
      "KYYYYYYK",
      "KKKKKKKK"
    ],
    unlock: [
      "..KKKK..",
      ".K....K.",
      ".K......",
      "KKKKKKKK",
      "KYYYYYYK",
      "KYYKKYYK",
      "KYYKKYYK",
      "KYYYYYYK",
      "KKKKKKKK"
    ],
    fish: [
      "...KKKK.....",
      ".KKBBBBKK..K",
      "KBBBBBBBBKKK",
      "KBWKBBBBBBKK",
      "KBBBBBBBBKKK",
      ".KKBBBBKK..K",
      "...KKKK....."
    ],
    arrow: [
      "....K...",
      "....KK..",
      "KKKKKYK.",
      "KYYYYYYK",
      "KKKKKYK.",
      "....KK..",
      "....K...",
      "........"
    ],
    s_spring: [
      "..........",
      "....PP....",
      "...PPPP...",
      ".PPPYYPPP.",
      "PPPYYYYPPP",
      ".PPPYYPPP.",
      "...PPPP...",
      "....PP....",
      "....g.....",
      "....gg...."
    ],
    s_summer: [
      "....YY....",
      ".Y.YYYY.Y.",
      "..YYYYYY..",
      ".YYYYYYYY.",
      "YYYYYYYYYY",
      "YYYYYYYYYY",
      ".YYYYYYYY.",
      "..YYYYYY..",
      ".Y.YYYY.Y.",
      "....YY...."
    ],
    s_autumn: [
      "........OO",
      "......OOOO",
      "....OOOOOO",
      "...OOROOO.",
      "..OOORROO.",
      "..OORROO..",
      ".OORROO...",
      ".nOROO....",
      "n.n.......",
      ".........."
    ],
    s_winter: [
      "....BB....",
      ".B..BB..B.",
      "..B.BB.B..",
      "...BBBB...",
      "BBBBBBBBBB",
      "BBBBBBBBBB",
      "...BBBB...",
      "..B.BB.B..",
      ".B..BB..B.",
      "....BB...."
    ],
    s_pending: [
      "..........",
      "...KKKK...",
      "..KKKKKK..",
      "..KK..KK..",
      "......KK..",
      "....KKK...",
      "....KK....",
      "....KK....",
      "..........",
      "....KK...."
    ],
    qmark: [
      "...KKKKK...",
      "..KKKKKKK..",
      ".KKK...KKK.",
      ".KK.....KK.",
      ".......KKK.",
      "......KKK..",
      ".....KKK...",
      ".....KK....",
      "...........",
      ".....KK....",
      ".....KK...."
    ]
  };

  // 校验：所有行等宽（开发期发现手误）
  Object.keys(SPR).forEach(function (k) {
    var w = SPR[k][0].length;
    SPR[k].forEach(function (row, i) {
      if (row.length !== w) console.warn('sprite ' + k + ' row ' + i + ' width ' + row.length + ' != ' + w);
    });
  });

  function paint(canvas, name, opt) {
    opt = opt || {};
    var rows = SPR[name], w = rows[0].length, h = rows.length;
    canvas.width = w; canvas.height = h;
    var c = canvas.getContext('2d');
    c.clearRect(0, 0, w, h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var ch = rows[y][x];
      if (ch === '.' || ch === undefined) continue;
      if (opt.map && opt.map[ch]) ch = opt.map[ch];
      c.fillStyle = PAL[ch] || ch;
      c.fillRect(x, y, 1, 1);
    }
    return canvas;
  }
  // 在任意 ctx 上画一个 sprite（场景里用）
  function stamp(c, name, ox, oy, opt) {
    opt = opt || {};
    var rows = SPR[name];
    for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
      var ch = rows[y][x];
      if (ch === '.') continue;
      if (opt.map && opt.map[ch]) ch = opt.map[ch];
      c.fillStyle = PAL[ch] || ch;
      c.fillRect(ox + x, oy + y, 1, 1);
    }
  }

  /* ---------- 照片位的像素占位小景（32×24）---------- */
  function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function D(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) c.fillRect(cx + x, cy + y, 1, 1);
  }
  function rnd(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

  var SCENES = {
    dome: function (c) {
      R(c, 0, 0, 32, 24, '#1c2250'); R(c, 0, 0, 32, 8, '#161b44');
      var r = rnd(7); for (var i = 0; i < 16; i++) R(c, (r() * 32) | 0, (r() * 14) | 0, 1, 1, '#fff6c8');
      D(c, 16, 19, 9, '#d8dcf0'); R(c, 15, 10, 2, 9, '#2a2f5a'); R(c, 0, 19, 32, 5, '#2a2f5a');
      R(c, 5, 18, 3, 1, '#d8dcf0'); R(c, 24, 18, 3, 1, '#d8dcf0');
    },
    garden: function (c) {
      R(c, 0, 0, 32, 24, '#bfe3f2'); R(c, 0, 0, 32, 5, '#a3d8ee');
      D(c, 9, 17, 9, '#5da04a'); R(c, 0, 17, 32, 7, '#4f8fc9');
      R(c, 8, 4, 2, 2, '#c8553d'); R(c, 6, 6, 6, 1, '#e8b64a'); R(c, 7, 7, 4, 3, '#c8553d'); R(c, 5, 10, 8, 1, '#e8b64a'); R(c, 6, 11, 6, 3, '#c8553d');
      R(c, 14, 19, 10, 1, '#7fb4dc'); R(c, 20, 21, 8, 1, '#7fb4dc'); R(c, 4, 22, 6, 1, '#7fb4dc');
      R(c, 23, 14, 1, 3, '#3a7040'); D(c, 23, 13, 2, '#5da04a');
    },
    science: function (c) {
      R(c, 0, 0, 32, 24, '#a3d8ee'); R(c, 0, 20, 32, 4, '#78b650');
      R(c, 3, 12, 26, 8, '#b8c0d0'); R(c, 3, 12, 26, 1, '#e8ecf4');
      D(c, 16, 9, 6, '#e8e8f2'); R(c, 10, 9, 13, 1, '#4f8fc9'); R(c, 11, 11, 11, 1, '#4f8fc9');
      R(c, 6, 15, 3, 3, '#4f8fc9'); R(c, 13, 15, 6, 5, '#2d5f94'); R(c, 23, 15, 3, 3, '#4f8fc9');
    },
    temple: function (c) {
      R(c, 0, 0, 32, 24, '#8fd0ea'); R(c, 0, 0, 32, 6, '#7cc4ea'); R(c, 0, 20, 32, 4, '#78b650');
      R(c, 4, 18, 24, 2, '#f4ecd8'); R(c, 6, 16, 20, 2, '#ebe0c4'); R(c, 8, 14, 16, 2, '#f4ecd8');
      R(c, 11, 11, 10, 3, '#c8553d'); R(c, 9, 8, 14, 3, '#2d5f94'); R(c, 11, 5, 10, 3, '#4f8fc9'); R(c, 14, 3, 4, 2, '#2d5f94'); R(c, 15, 1, 2, 2, '#e8b64a');
    },
    zoo: function (c) {
      R(c, 0, 0, 32, 24, '#cfe8c4'); var i; for (i = 0; i < 6; i++) R(c, 2 + i * 6, 0, 2, 24, '#8fc08a');
      R(c, 0, 20, 32, 4, '#78b650');
      D(c, 10, 6, 2, '#2a2030'); D(c, 22, 6, 2, '#2a2030'); D(c, 16, 13, 8, '#fbf4e4');
      R(c, 11, 10, 3, 4, '#2a2030'); R(c, 18, 10, 3, 4, '#2a2030'); R(c, 12, 11, 1, 1, '#fbf4e4'); R(c, 19, 11, 1, 1, '#fbf4e4');
      R(c, 15, 15, 2, 2, '#2a2030'); R(c, 14, 18, 4, 1, '#2a2030');
    },
    museum: function (c) {
      R(c, 0, 0, 32, 24, '#e3d9c0'); R(c, 0, 21, 32, 3, '#b8a880');
      R(c, 12, 3, 8, 2, '#d8c9a0'); R(c, 8, 5, 16, 2, '#d8c9a0'); R(c, 4, 7, 24, 3, '#c9b88a');
      for (var i = 0; i < 5; i++) R(c, 6 + i * 5, 10, 2, 9, '#f6efdc');
      R(c, 3, 19, 26, 2, '#d8c9a0');
    },
    army: function (c) {
      R(c, 0, 0, 32, 24, '#a8c8dc'); R(c, 0, 19, 32, 5, '#8c8636');
      R(c, 5, 8, 22, 11, '#b9a97a'); R(c, 5, 8, 22, 1, '#d2c496'); R(c, 13, 3, 6, 5, '#a89a68');
      R(c, 15, 10, 2, 7, '#e8b64a'); R(c, 12, 12, 8, 2, '#e8b64a'); R(c, 13, 11, 6, 1, '#e8b64a'); R(c, 13, 14, 6, 1, '#e8b64a');
    },
    nest: function (c) {
      R(c, 0, 0, 32, 24, '#8fd0ea'); R(c, 0, 20, 32, 4, '#78b650');
      var r = rnd(3); for (var y = 6; y < 20; y++) for (var x = 2; x < 30; x++) {
        var dx = (x - 16) / 14, dy = (y - 13) / 7;
        if (dx * dx + dy * dy <= 1) { if (((x * 3 + y * 5) % 4 < 2) || r() < .25) R(c, x, y, 1, 1, ((x + y) % 5 === 0) ? '#8f3a2e' : '#c8553d'); }
      }
    },
    mount: function (c) {
      R(c, 0, 0, 32, 24, '#cde8ee'); D(c, 22, 26, 15, '#5da04a'); D(c, 6, 28, 13, '#3a7040');
      var r = rnd(11); for (var i = 0; i < 14; i++) R(c, (10 + r() * 22) | 0, (12 + r() * 10) | 0, 2, 2, i % 2 ? '#e8913a' : '#c8553d');
      R(c, 24, 7, 4, 1, '#8a5a30'); R(c, 25, 8, 2, 2, '#c8553d'); R(c, 23, 6, 6, 1, '#8f3a2e');
    },
    river: function (c) {
      R(c, 0, 0, 32, 24, '#141a3a'); R(c, 0, 0, 32, 8, '#0e1230'); R(c, 0, 11, 32, 2, '#2a2f6b');
      var r = rnd(5), i; for (i = 0; i < 12; i++) R(c, (r() * 32) | 0, 10, 1, 1, '#f2c14e');
      R(c, 0, 13, 32, 11, '#1f2558');
      for (i = 0; i < 9; i++) R(c, 2 + i * 3, 14 + ((i * 7) % 6), 1, 2 + (i % 3), '#8a7a4a');
      R(c, 18, 18, 8, 2, '#8a5a30'); R(c, 20, 16, 4, 2, '#f2c14e');
    },
    aqua: function (c) {
      R(c, 0, 0, 32, 24, '#2d5f94'); R(c, 0, 0, 32, 6, '#4f8fc9'); R(c, 0, 6, 32, 5, '#3d78ae');
      R(c, 0, 21, 32, 3, '#e8d29a');
      function fish(x, y, col, d) { R(c, x, y, 5, 2, col); R(c, d ? x + 5 : x - 2, y - 1, 2, 4, col); R(c, d ? x + 1 : x + 3, y, 1, 1, '#2a2030'); }
      fish(5, 8, '#e8913a', 1); fish(19, 12, '#f2c14e', 0); fish(8, 16, '#e8838f', 1); fish(22, 6, '#bfe3f2', 0);
      R(c, 14, 5, 1, 1, '#bfe3f2'); R(c, 15, 3, 1, 1, '#bfe3f2'); R(c, 4, 19, 2, 2, '#3a7040'); R(c, 27, 18, 2, 3, '#3a7040');
    },
    town: function (c) {
      R(c, 0, 0, 32, 24, '#cfe3ec'); R(c, 0, 16, 32, 8, '#4f8fc9');
      R(c, 1, 8, 8, 7, '#fbf4e4'); R(c, 0, 6, 10, 2, '#4a4458'); R(c, 4, 10, 2, 3, '#8a5a30');
      R(c, 23, 9, 8, 6, '#fbf4e4'); R(c, 22, 7, 10, 2, '#4a4458'); R(c, 26, 11, 2, 3, '#8a5a30');
      R(c, 9, 14, 14, 2, '#8a5a30'); D(c, 16, 18, 5, '#8a5a30'); D(c, 16, 18, 3, '#4f8fc9'); R(c, 9, 14, 14, 1, '#b5793f');
      R(c, 12, 22, 8, 1, '#7fb4dc');
    },
    lake: function (c) {
      R(c, 0, 0, 32, 24, '#f6d6a6'); R(c, 0, 0, 32, 6, '#f2b98a'); R(c, 0, 14, 32, 10, '#6aa6c8');
      R(c, 0, 12, 32, 2, '#5da04a'); R(c, 3, 0, 1, 9, '#3a7040'); R(c, 6, 0, 1, 11, '#5da04a'); R(c, 9, 0, 1, 8, '#3a7040'); R(c, 0, 0, 12, 2, '#3a7040');
      R(c, 12, 15, 9, 2, '#8a5a30'); R(c, 14, 12, 6, 3, '#c8553d'); R(c, 13, 11, 8, 1, '#8f3a2e');
      R(c, 6, 20, 6, 1, '#9cc8e0'); R(c, 20, 21, 7, 1, '#9cc8e0');
    },
    sea: function (c) {
      R(c, 0, 0, 32, 24, '#a3d8ee'); R(c, 0, 0, 32, 5, '#7cc4ea'); D(c, 24, 6, 3, '#fff0a0');
      R(c, 0, 11, 32, 5, '#4f8fc9'); R(c, 0, 16, 32, 2, '#3d78ae'); R(c, 0, 18, 32, 6, '#e8d29a');
      R(c, 2, 14, 4, 1, '#fbf4e4'); R(c, 14, 15, 5, 1, '#fbf4e4'); R(c, 22, 13, 4, 1, '#fbf4e4');
      R(c, 7, 17, 1, 5, '#8a5a30'); R(c, 4, 15, 7, 2, '#c8553d'); R(c, 5, 14, 5, 1, '#fbf4e4');
    },
    city: function (c) {
      R(c, 0, 0, 32, 24, '#6e5683'); R(c, 0, 8, 32, 6, '#c27a86'); R(c, 0, 14, 32, 10, '#f2a07a');
      var tw = [[2, 9, 5], [8, 5, 6], [15, 11, 4], [20, 4, 6], [27, 8, 5]]; var r = rnd(9);
      tw.forEach(function (t) { R(c, t[0], t[1], t[2], 24 - t[1], '#3a3358'); for (var y = t[1] + 2; y < 22; y += 3) for (var x = t[0] + 1; x < t[0] + t[2] - 1; x += 2) if (r() < .55) R(c, x, y, 1, 1, '#f2c14e'); });
      R(c, 0, 22, 32, 2, '#2a2540');
    },
    art: function (c) {
      R(c, 0, 0, 32, 24, '#cdb57c'); R(c, 0, 19, 32, 5, '#9a8458');
      var w = [4, 6, 8, 10, 10, 8, 6, 4], i;
      R(c, 13, 3, 6, 2, '#8a5a30');
      for (i = 0; i < 8; i++) R(c, 16 - w[i] / 2, 5 + i * 2, w[i], 2, i === 3 || i === 4 ? '#2d5f94' : '#b5793f');
      R(c, 12, 12, 8, 1, '#fbf4e4'); R(c, 14, 21, 4, 1, '#6e5a46');
    },
    unknown: function (c) {
      for (var y = 0; y < 24; y++) for (var x = 0; x < 32; x++) R(c, x, y, 1, 1, ((x + y) % 2 === 0) ? '#aab2bd' : '#b8c0ca');
      R(c, 0, 0, 32, 3, '#9aa3b0'); R(c, 0, 21, 32, 3, '#9aa3b0');
      stamp(c, 'qmark', 10, 7, { map: { K: '#fbf4e4' } });
    }
  };

  function paintScene(canvas, key) {
    canvas.width = 32; canvas.height = 24;
    var c = canvas.getContext('2d'); (SCENES[key] || SCENES.unknown)(c);
    return canvas;
  }

  window.YangSprites = { PAL: PAL, SPR: SPR, paint: paint, stamp: stamp, paintScene: paintScene, R: R, D: D, rnd: rnd };
})();
