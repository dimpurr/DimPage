/* scene.js — 招牌元素：页头的像素地平线。
   一块 (W × 64) 的低分辨率画布，整数倍放大，随「季节 × 昼夜」整幅重画：
   天空阶梯渐变、山、林、农舍、小路、篱笆、猫、云 / 星 / 萤火虫 / 雪 / 花瓣。
   颜色全部读自 tokens.css 的 CSS 变量；宽度变了就按新宽度原生重排（不是拉伸）。 */
(function () {
  var H = 64, Y0 = 38;
  var cv, ctx, W = 0, S = 3, tick = 0, timer = null, reduce = false;
  var C = {};

  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function readColors() {
    ['--grass', '--grass-d', '--grass-l', '--hill-far', '--hill-near', '--tree', '--tree-d', '--trunk', '--accent', '--snow',
     '--dirt', '--dirt-d', '--roof', '--roof-d', '--wall', '--wall-d', '--cloud', '--cloud-d', '--star', '--sun',
     '--wood', '--wood-l', '--wood-d', '--lamp',
     '--sky-0', '--sky-1', '--sky-2', '--sky-3', '--sky-4', '--sky-5', '--sky-6'].forEach(function (n) { C[n.slice(2)] = css(n); });
  }
  function R(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
  function disc(cx, cy, r, col) {
    ctx.fillStyle = col;
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) ctx.fillRect(cx + x, cy + y, 1, 1);
  }
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function isNight() { return document.documentElement.dataset.time === 'night'; }
  function season() { return document.documentElement.dataset.season; }

  function sky() {
    var bands = [C['sky-0'], C['sky-1'], C['sky-2'], C['sky-3'], C['sky-4'], C['sky-5'], C['sky-6']];
    var bh = Y0 / 7, y, x;
    for (y = 0; y < Y0; y++) {
      var b = Math.min(6, Math.floor(y / bh)), edge = (y + 1) % Math.ceil(bh) === 0 && b < 6;
      for (x = 0; x < W; x++) ctx.fillStyle = (edge && ((x + y) & 1)) ? bands[b + 1] : bands[b], ctx.fillRect(x, y, 1, 1);
    }
  }

  function heavens() {
    var night = isNight(), i, r = rnd(42);
    if (night) {
      for (i = 0; i < Math.floor(W / 5); i++) {
        var sx = Math.floor(r() * W), sy = Math.floor(r() * 26), on = ((tick + i * 3) % 16) < 13;
        if (on) { R(sx, sy, 1, 1, C.star); if (i % 5 === 0) { R(sx - 1, sy, 3, 1, C.star); R(sx, sy - 1, 1, 3, C.star); } }
      }
      var mx = Math.round(W * (W < 150 ? .30 : .46)), my = 11;
      disc(mx, my, 5, '#f4efd0'); disc(mx + 3, my - 1, 4, C['sky-1']);
    } else {
      var w = season() === 'winter', sunx = Math.round(W * (W < 150 ? .30 : .46));
      disc(sunx, w ? 13 : 9, w ? 3 : 4, C.sun);
      if (!w) { disc(sunx, 9, 2, '#fffbe0'); }
    }
    // 云
    var n = Math.max(3, Math.floor(W / 45));
    for (i = 0; i < n; i++) {
      var base = (i * (W + 40) / n) + 6, cw = 14 + (i * 7) % 10;
      var x = ((base + tick * (0.1 + (i % 3) * 0.04)) % (W + 40)) - 20, y = 6 + ((i * 11) % 14);
      R(x + 2, y, cw - 4, 1, C.cloud); R(x, y + 1, cw, 2, C.cloud); R(x + 4, y - 1, Math.floor(cw / 2), 1, C.cloud);
      R(x + 1, y + 3, cw - 2, 1, C['cloud-d']);
    }
  }

  function hills() {
    var x, hy;
    for (x = 0; x < W; x++) { hy = Y0 - 9 + Math.round(3 * Math.sin(x * .05 + .8) + 2 * Math.sin(x * .13)); R(x, hy, 1, Y0 - hy + 2, C['hill-far']); }
    for (x = 0; x < W; x++) { hy = Y0 - 3 + Math.round(2 * Math.sin(x * .08 + 2) + 1.5 * Math.sin(x * .2)); R(x, hy, 1, Y0 - hy + 2, C['hill-near']); }
  }

  function pine(x, y, h) {
    var win = season() === 'winter';
    R(x, y - 2, 1, 2, C.trunk || '#6a4426');
    for (var k = 0; k < h; k++) {
      var w = 1 + Math.floor(k * 5 / h) * 2 + (k > 0 ? 0 : 0);
      var yy = y - 3 - (h - 1 - k);
      R(x - (w >> 1), yy, w, 1, (win && k % 3 === 0 && k > 0) ? C.snow : (k % 2 ? C['tree-d'] : C.tree));
    }
  }
  function round(x, y, r, withTrunk) {
    var s = season(), tr = r >= 6 ? 3 : 2;
    R(x - (tr >> 1), y - r * 1.2, tr, Math.round(r * 1.2), C.trunk || '#6a4426');
    if (s === 'winter') {   // 落叶树：光枝 + 积雪
      var ty = y - Math.round(r * 1.2);
      R(x, ty - r, 1, r, '#5a4030'); R(x - 2, ty - r + 1, 1, 1, '#5a4030'); R(x + 2, ty - r + 2, 1, 1, '#5a4030'); R(x - 3, ty - r, 1, 1, '#5a4030'); R(x + 3, ty - r + 1, 1, 1, '#5a4030');
      R(x - 1, ty - r - 1, 3, 1, C.snow);
      return;
    }
    var cy = y - Math.round(r * 1.2) - Math.round(r * .5);
    disc(x, cy, r, C.tree); disc(x - 1, cy - 1, Math.max(1, r - 2), C['tree-d']);
    var o = rnd(x * 7 + y), i;
    for (i = 0; i < r * 2; i++) { var px = x + Math.round((o() - .5) * r * 1.6), py = cy + Math.round((o() - .5) * r * 1.6); if (s === 'spring') R(px, py, 1, 1, C.accent); else if (s === 'summer') R(px, py, 1, 1, i % 3 ? C['tree-d'] : C.tree); }
    if (s === 'summer') R(x - 2, cy - r + 1, 2, 1, C.tree);
  }

  function trees(hx) {
    var r = rnd(9), x = 3;
    while (x < W - 4) {
      var nearHouse = (x > hx - 6 && x < hx + 30);
      var y = Y0 + 1 + Math.floor(r() * 3);
      if (!nearHouse || r() < .2) { if (r() < .55) pine(x, y, 6 + Math.floor(r() * 4)); else round(x, y, 3 + (r() < .4 ? 1 : 0)); }
      x += 7 + Math.floor(r() * 6);
    }
  }

  function house(hx, yb) {
    var night = isNight(), win = season() === 'winter', k, i;
    R(hx + 17, yb - 25, 3, 12, C['wall-d']); R(hx + 16, yb - 26, 5, 1, C['roof-d']);
    for (k = 0; k < 9; k++) { var w = 28 - 2 * k; R(hx - 2 + k, yb - 11 - k, w, 1, (k % 2) ? C['roof-d'] : C.roof); }
    if (win) { R(hx + 3, yb - 20, 20, 1, C.snow); R(hx + 2, yb - 19, 22, 1, C.snow); R(hx - 2, yb - 11, 28, 1, C.snow); R(hx + 17, yb - 27, 3, 1, C.snow); R(hx - 1, yb - 10, 1, 1, C.snow); R(hx + 24, yb - 10, 1, 1, C.snow); }
    R(hx, yb - 10, 24, 10, C.wall); R(hx, yb - 1, 24, 1, C['wall-d']); R(hx, yb - 10, 24, 1, C['wall-d']);
    for (i = 0; i < 24; i += 4) R(hx + i, yb - 9, 1, 8, C['wall-d']);   // 木板缝
    // 门
    R(hx + 10, yb - 8, 5, 8, C.wood); R(hx + 10, yb - 8, 5, 1, C['wood-d']); R(hx + 13, yb - 4, 1, 1, '#f2c14e');
    // 窗
    [hx + 2, hx + 17].forEach(function (wx) {
      if (night) { ctx.globalAlpha = .22; R(wx - 2, yb - 9, 9, 7, C.lamp); ctx.globalAlpha = 1; }
      R(wx, yb - 8, 5, 4, night ? C.lamp : '#8fcdea'); R(wx + 2, yb - 8, 1, 4, C['wood-d']); R(wx, yb - 7, 5, 1, C['wood-d']);
      R(wx - 1, yb - 9, 7, 1, C['wood-d']); R(wx - 1, yb - 4, 7, 1, C['wood-d']);
    });
    // 烟
    var base = yb - 28;
    for (i = 0; i < 4; i++) {
      var off = ((tick / 2 + i * 3) % 12), sy = base - off, sx = hx + 18 + Math.round(Math.sin((tick * .15) + i) * 1.2 + off * .15);
      ctx.globalAlpha = Math.max(0, .85 - off / 14);
      R(sx, sy, 2 + (off > 6 ? 1 : 0), 2, night ? '#8a90b8' : '#ffffff');
      ctx.globalAlpha = 1;
    }
  }

  function barn(bx, yb) {
    var win = season() === 'winter';
    for (var k = 0; k < 6; k++) R(bx - 1 + k, yb - 17 - k + 4, 22 - 2 * k, 1, k % 2 ? C['roof-d'] : C.roof);
    R(bx, yb - 12, 20, 12, C.roof); R(bx, yb - 12, 20, 1, C['roof-d']);
    for (var i = 2; i < 20; i += 4) R(bx + i, yb - 11, 1, 10, C['roof-d']);
    R(bx + 6, yb - 8, 8, 8, '#f4ecd8'); R(bx + 6, yb - 8, 8, 1, C['wall-d']); R(bx + 9, yb - 8, 2, 8, C['wall-d']);
    R(bx + 7, yb - 5, 6, 1, C['wall-d']);
    if (win) R(bx - 1, yb - 13, 22, 1, C.snow);
  }

  function ground(hx, yb) {
    var s = season(), night = isNight();
    R(0, Y0, W, H - Y0, C.grass);
    var r = rnd(77), i, n = Math.floor(W * 1.4);
    for (i = 0; i < n; i++) {
      var x = Math.floor(r() * W), y = Y0 + 2 + Math.floor(r() * (H - Y0 - 7));
      if (r() < .6) { R(x, y, 1, 1, C['grass-d']); R(x - 1, y - 1, 1, 1, C['grass-d']); R(x + 1, y - 1, 1, 1, C['grass-d']); }
      else R(x, y, 2, 1, C['grass-l']);
    }
    // 季节点缀
    var m = Math.floor(W / 3);
    for (i = 0; i < m; i++) {
      var fx = Math.floor(r() * W), fy = Y0 + 4 + Math.floor(r() * (H - Y0 - 10));
      if (s === 'spring') { R(fx, fy, 1, 1, i % 3 ? C.accent : '#fff3a0'); R(fx, fy + 1, 1, 1, C['grass-d']); }
      else if (s === 'summer') { if (i % 2) { R(fx, fy, 1, 1, i % 4 ? C.accent : '#ffffff'); R(fx, fy + 1, 1, 1, C['grass-d']); } }
      else if (s === 'autumn') { R(fx, fy, 2, 1, i % 2 ? '#e08a2e' : '#b8561f'); }
      else { if (i % 2) R(fx, fy, 1, 1, night ? '#dfe8ff' : '#ffffff'); else R(fx, fy, 2, 1, C['grass-d']); }
    }
    // 小路
    var xd = hx + 12;
    for (var y2 = yb; y2 < H; y2++) {
      var off = Math.round(Math.sin((y2 - yb) * .2) * 4), half = 2 + Math.floor((y2 - yb) / 3);
      R(xd + off - half, y2, half * 2 + 1, 1, C.dirt);
      R(xd + off - half, y2, 1, 1, C['dirt-d']); R(xd + off + half, y2, 1, 1, C['dirt-d']);
      if ((y2 % 3) === 0) R(xd + off + ((y2 * 7) % 5) - 2, y2, 1, 1, C['dirt-d']);
    }
  }

  function fence(fx0, fx1, fyb) {
    var win = season() === 'winter', x;
    R(fx0, fyb - 6, fx1 - fx0, 2, C['wood-l']); R(fx0, fyb - 3, fx1 - fx0, 2, C['wood-l']);
    R(fx0, fyb - 5, fx1 - fx0, 1, C.wood); R(fx0, fyb - 2, fx1 - fx0, 1, C.wood);
    for (x = fx0; x <= fx1 - 2; x += 6) {
      R(x, fyb - 9, 2, 10, C.wood); R(x, fyb - 9, 1, 10, C['wood-l']); R(x, fyb + 1, 2, 1, C['wood-d']);
      R(x, fyb - 10, 2, 1, win ? C.snow : C['wood-l']);
    }
    if (win) R(fx0, fyb - 7, fx1 - fx0, 1, C.snow);
  }

  function bigTree(x, y) {
    var s = season();
    if (s === 'winter') {
      R(x - 1, y - 16, 3, 16, '#5a4030'); R(x - 6, y - 12, 5, 1, '#5a4030'); R(x + 2, y - 14, 6, 1, '#5a4030'); R(x - 6, y - 18, 1, 6, '#5a4030'); R(x + 7, y - 19, 1, 5, '#5a4030'); R(x - 2, y - 22, 1, 6, '#5a4030'); R(x + 1, y - 20, 1, 4, '#5a4030'); R(x - 4, y - 16, 1, 4, '#5a4030');
      R(x - 7, y - 13, 6, 1, C.snow); R(x + 2, y - 15, 7, 1, C.snow); R(x - 3, y - 23, 3, 1, C.snow);
      return;
    }
    R(x - 1, y - 14, 3, 14, C.trunk || '#6a4426'); R(x - 1, y - 14, 1, 14, '#8a5a30');
    disc(x, y - 22, 9, C.tree); disc(x - 3, y - 25, 6, C['tree-d']); disc(x + 3, y - 20, 5, C.tree); disc(x - 2, y - 24, 3, C['tree-d']);
    var o = rnd(5), i;
    for (i = 0; i < 26; i++) {
      var px = x + Math.round((o() - .5) * 17), py = y - 22 + Math.round((o() - .5) * 15);
      if (s === 'spring') R(px, py, 1, 1, i % 2 ? C.accent : '#ffffff');
      else if (s === 'autumn') R(px, py, 1, 1, i % 3 ? '#d9553a' : '#f2c14e');
      else R(px, py, 1, 1, i % 2 ? '#74b956' : C['tree-d']);
    }
  }

  function cat(cx, cy) {
    var night = isNight(), blink = (tick % 26) < 2 || night;
    var map = blink ? { Y: 'K' } : null;
    YangSprites.stamp(ctx, 'cat', cx, cy, { map: map });
    if (night) {   // 睡着了：飘 z
      var k = Math.floor(tick / 5) % 3, zx = cx + 13, zy = cy - 2 - k * 3;
      ctx.globalAlpha = 1 - k * .25;
      R(zx, zy, 3, 1, '#fff6c8'); R(zx + 2, zy + 1, 1, 1, '#fff6c8'); R(zx + 1, zy + 2, 1, 1, '#fff6c8'); R(zx, zy + 3, 3, 1, '#fff6c8');
      ctx.globalAlpha = 1;
    }
  }

  function weather() {
    var s = season(), night = isNight(), i, n;
    if (s === 'winter') {
      n = Math.floor(W / 5);
      for (i = 0; i < n; i++) {
        var x = (i * 53 + Math.round(Math.sin(tick * .12 + i) * 2)) % W, y = (i * 17 + tick * (.5 + (i % 3) * .2)) % H;
        R(x, y, 1, 1, night ? '#dfe8ff' : '#ffffff'); if (i % 4 === 0) R(x + 1, y, 1, 1, night ? '#9aa8d8' : '#e3eef2');
      }
    } else if (s === 'spring') {
      n = Math.floor(W / 12);
      for (i = 0; i < n; i++) R((i * 61 + tick * .5 + Math.sin(tick * .1 + i) * 3) % W, (i * 23 + tick * .4) % (H - 8), 2, 1, C.accent);
    } else if (s === 'autumn') {
      n = Math.floor(W / 11);
      for (i = 0; i < n; i++) { var lx = (i * 47 + tick * .6 + Math.sin(tick * .15 + i) * 4) % W, ly = (i * 29 + tick * .5) % (H - 8); R(lx, ly, 2, 1, i % 2 ? '#e08a2e' : '#d9553a'); R(lx, ly + 1, 1, 1, '#b8561f'); }
    } else if (s === 'summer' && night) {
      n = Math.floor(W / 7);
      for (i = 0; i < n; i++) {
        var on = ((tick + i * 5) % 18) < 11; if (!on) continue;
        var fx = (i * 41 + Math.sin(tick * .09 + i * 2) * 6 + W) % W, fy = Y0 + 4 + ((i * 13) % (H - Y0 - 12)) + Math.round(Math.sin(tick * .13 + i) * 2);
        ctx.globalAlpha = .28; R(fx - 1, fy - 1, 3, 3, C.lamp); ctx.globalAlpha = 1; R(fx, fy, 1, 1, '#fff3a0');
      }
    }
  }

  var pW = 0, pH = 0, pDpr = 1, frozen = false;
  function isPetit() { return document.documentElement.dataset.theme === 'petit'; }

  function draw() {
    if (isPetit() && window.PetitArt) {
      ctx.save();
      ctx.setTransform(pDpr, 0, 0, pDpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      window.PetitArt.drawHero(ctx, pW, pH, season(), isNight(), tick);
      ctx.restore();
      return;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    readColors();
    ctx.imageSmoothingEnabled = false;
    sky(); heavens(); hills();
    var hx = Math.max(6, Math.min(W - 60, Math.round(W * .22))), yb = Y0 + 9;
    trees(hx);
    ground(hx, yb);
    house(hx, yb);
    if (W > 190) barn(Math.round(W * .40), yb);
    var fx0 = Math.max(hx + 34, Math.round(W * .50)), fx1 = Math.round(W * .88);
    if (fx1 - fx0 > 18) fence(fx0, fx1, Y0 + 20);
    bigTree(W - 15, Y0 + 14);
    var catx = Math.min(W - 24, Math.max(fx0 + 6, Math.round(W * .66))), caty = H - 21;
    cat(catx, caty);
    weather();
    // 底部三行与页面草地同色，保证与下方无缝
    R(0, H - 3, W, 3, C.grass);
  }

  function layout() {
    var cw = document.documentElement.clientWidth;
    if (isPetit()) {
      pDpr = Math.min(2, window.devicePixelRatio || 1);
      pW = cw;
      pH = cw >= 1280 ? 280 : cw >= 820 ? 248 : 206;
      cv.width = Math.round(pW * pDpr);
      cv.height = Math.round(pH * pDpr);
      cv.style.width = pW + 'px';
      cv.style.height = pH + 'px';
      cv.style.marginLeft = '0px';
      document.documentElement.style.setProperty('--scene-h', pH + 'px');
      return;
    }
    S = cw >= 1280 ? 5 : cw >= 820 ? 4 : 3;
    W = Math.ceil(cw / S) + 2;
    cv.width = W; cv.height = H;
    cv.style.width = (W * S) + 'px'; cv.style.height = (H * S) + 'px';
    cv.style.marginLeft = (-(W * S - cw) / 2) + 'px';
    document.documentElement.style.setProperty('--scene-h', (H * S) + 'px');
  }

  function loop() { tick++; draw(); }
  function start() {
    stop();
    if (frozen) { draw(); return; }
    reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    draw();
    if (!reduce) timer = setInterval(loop, isPetit() ? 50 : 160);
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }

  window.YangScene = {
    init: function (canvas) {
      cv = canvas; ctx = cv.getContext('2d'); layout(); start();
      var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); draw(); }, 120); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    },
    redraw: function () { if (ctx) { draw(); } },
    switchMode: function () { if (ctx) { layout(); start(); } },
    freeze: function (t) { frozen = true; stop(); tick = t || 0; draw(); }   // 截图用：固定一帧
    , layout: layout
  };
})();
