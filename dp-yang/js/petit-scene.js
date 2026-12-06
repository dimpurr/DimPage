/* petit-scene.js — 「星布谷地风格」（Petit Planet × 动物森友会）原创高分插画渲染器。
   零外部图片/素材，全部使用 Canvas 2D 矢量绘制，响应 4 季节 × 昼夜 × 宽屏/手机。 */
(function () {
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function hexToRgba(hex, a) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
    if (!m) return 'rgba(238,247,236,' + a + ')';
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function dot(c, cx, cy, r) {
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  }

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function star4(c, cx, cy, r, col, alpha) {
    c.save();
    if (alpha !== undefined) c.globalAlpha = alpha;
    c.fillStyle = col;
    c.beginPath();
    var ir = r * 0.32;
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4 - Math.PI / 2;
      var rr = i % 2 === 0 ? r : ir;
      var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  function cloud(c, x, y, sc, fill, shade) {
    c.save();
    c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = shade;
    dot(c, -22, 4, 13); dot(c, -4, 2, 17); dot(c, 17, 4, 14); dot(c, 31, 7, 9);
    c.fillStyle = fill;
    dot(c, -22, 2, 12); dot(c, -6, -2, 17); dot(c, 15, 1, 14); dot(c, 29, 5, 9);
    c.restore();
  }

  function ringedPlanet(c, cx, cy, r, col1, col2, ringCol, tilt) {
    c.save();
    c.translate(cx, cy);
    c.rotate(tilt || -0.25);
    c.strokeStyle = ringCol; c.lineWidth = Math.max(1.5, r * 0.22);
    c.beginPath(); c.ellipse(0, 0, r * 1.9, r * 0.45, 0, Math.PI, Math.PI * 2); c.stroke();
    var g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, col1); g.addColorStop(1, col2);
    c.fillStyle = g;
    dot(c, 0, 0, r);
    c.strokeStyle = ringCol;
    c.beginPath(); c.ellipse(0, 0, r * 1.9, r * 0.45, 0, 0, Math.PI); c.stroke();
    c.restore();
  }

  function drawHero(ctx, W, H, season, night, tick) {
    var fieldBg = css('--p-bg') || (night ? '#171a38' : '#eef7ec');
    var t = tick * 0.04;

    /* 1. 天空渐变 */
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.82);
    if (night) {
      sky.addColorStop(0, '#131636');
      sky.addColorStop(0.45, '#222455');
      sky.addColorStop(0.82, '#3a346e');
      sky.addColorStop(1, '#504582');
    } else if (season === 'spring') {
      sky.addColorStop(0, '#8ad2f2'); sky.addColorStop(0.55, '#c4eaf6'); sky.addColorStop(1, '#fef4df');
    } else if (season === 'summer') {
      sky.addColorStop(0, '#5ec2f0'); sky.addColorStop(0.55, '#a8e4f7'); sky.addColorStop(1, '#f4fae4');
    } else if (season === 'autumn') {
      sky.addColorStop(0, '#86bce0'); sky.addColorStop(0.5, '#d9d8e2'); sky.addColorStop(1, '#fde0b6');
    } else {
      sky.addColorStop(0, '#8cb7e2'); sky.addColorStop(0.55, '#c8dff4'); sky.addColorStop(1, '#f5eff8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    /* 2. 太阳/弯月避开右上角控件区：窄屏放左中(24%)，中宽屏放中偏右(54%) */
    var orbX = W < 620 ? W * 0.25 : W * 0.54;
    var orbY = H * 0.24;

    if (night) {
      ctx.save();
      var aur = ctx.createLinearGradient(W * 0.08, 0, W * 0.88, H * 0.45);
      aur.addColorStop(0, 'rgba(110, 232, 210, 0)');
      aur.addColorStop(0.35, 'rgba(116, 228, 212, 0.17)');
      aur.addColorStop(0.65, 'rgba(202, 162, 255, 0.19)');
      aur.addColorStop(1, 'rgba(255, 198, 224, 0)');
      ctx.fillStyle = aur;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.18);
      ctx.bezierCurveTo(W * 0.28, H * 0.04 + Math.sin(t) * 6, W * 0.65, H * 0.32 + Math.cos(t) * 6, W, H * 0.12);
      ctx.lineTo(W, H * 0.34);
      ctx.bezierCurveTo(W * 0.65, H * 0.48 + Math.cos(t) * 5, W * 0.3, H * 0.20 + Math.sin(t) * 5, 0, H * 0.36);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      var sg = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, H * 0.46);
      sg.addColorStop(0, 'rgba(255, 250, 214, 0.95)');
      sg.addColorStop(0.26, 'rgba(255, 238, 170, 0.38)');
      sg.addColorStop(1, 'rgba(255, 238, 170, 0)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff9d6';
      dot(ctx, orbX, orbY, Math.min(20, H * 0.095));
    }

    /* 3. 远方微型星海星球 */
    ctx.save();
    ctx.globalAlpha = night ? 0.85 : 0.48;
    ringedPlanet(ctx, W < 620 ? W * 0.10 : W * 0.14, H * 0.22, Math.min(13, H * 0.055),
      night ? '#ffe4b8' : '#fff6d8',
      night ? '#d89ce6' : '#f4bdd4',
      night ? 'rgba(255, 238, 186, 0.65)' : 'rgba(255, 255, 255, 0.78)', -0.28);
    if (W >= 720) {
      ringedPlanet(ctx, W * 0.36, H * 0.17, Math.min(8, H * 0.036),
        night ? '#a4f0e8' : '#d6f4ff',
        night ? '#6e9ee8' : '#a7d6f5',
        night ? 'rgba(180, 245, 240, 0.52)' : 'rgba(255, 255, 255, 0.65)', 0.22);
    }
    ctx.restore();

    /* 4. 闪烁星光 + 弯月（夜） */
    var r = rnd(97), i, starCount = night ? Math.max(24, Math.floor(W / 24)) : Math.max(8, Math.floor(W / 90));
    for (i = 0; i < starCount; i++) {
      var sx = r() * W, sy = r() * H * 0.56;
      var tw = 0.45 + 0.55 * Math.sin(t * 1.4 + i * 1.7);
      if (night) {
        if (i % 4 === 0) star4(ctx, sx, sy, 3.2 + (i % 3), '#fff5c8', tw * 0.95);
        else { ctx.fillStyle = 'rgba(255,248,220,' + (tw * 0.8).toFixed(2) + ')'; dot(ctx, sx, sy, 1.3 + (i % 2) * 0.6); }
      } else {
        star4(ctx, sx, sy, 2.6 + (i % 2), '#ffffff', tw * 0.55);
      }
    }
    if (night) {
      var mr = Math.min(19, H * 0.088);
      var mg = ctx.createRadialGradient(orbX, orbY, mr * 0.2, orbX, orbY, mr * 3.4);
      mg.addColorStop(0, 'rgba(255, 244, 198, 0.36)'); mg.addColorStop(1, 'rgba(255, 244, 198, 0)');
      ctx.fillStyle = mg; dot(ctx, orbX, orbY, mr * 3.4);
      ctx.fillStyle = '#fff5cc'; dot(ctx, orbX, orbY, mr);
      ctx.fillStyle = '#1e204c'; dot(ctx, orbX + mr * 0.46, orbY - mr * 0.18, mr * 0.85);
    }

    /* 5. 软绵绵云朵 */
    var cn = Math.max(3, Math.floor(W / 240));
    var cFill = night ? 'rgba(116, 114, 180, 0.46)' : 'rgba(255, 253, 248, 0.92)';
    var cShade = night ? 'rgba(72, 70, 134, 0.42)' : 'rgba(218, 232, 246, 0.52)';
    for (i = 0; i < cn; i++) {
      var cx0 = ((i * (W + 180) / cn + t * (9 + (i % 3) * 4)) % (W + 180)) - 90;
      var cy0 = H * (0.18 + (i % 3) * 0.11);
      cloud(ctx, cx0, cy0, (H / 260) * (0.75 + (i % 2) * 0.25), cFill, cShade);
    }

    /* 6. 柔和弧形小星球地平线 */
    var arcY = H * 0.65;
    function planetY(x) {
      var nx = (x / W - 0.5) * 2;
      return arcY + nx * nx * (H * 0.13);
    }

    ctx.fillStyle = night ? '#2c3464' : (season === 'autumn' ? '#d8c59e' : season === 'winter' ? '#cadbf0' : '#a8ddb8');
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x = 0; x <= W; x += 12) {
      var hy = planetY(x) - 18 - Math.sin(x * 0.011 + 1.1) * 14 - Math.cos(x * 0.023) * 6;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

    var hillTop = night
      ? (season === 'winter' ? '#3d4c7a' : season === 'autumn' ? '#4a4742' : '#2a4f4e')
      : (season === 'spring' ? '#95d98a' : season === 'summer' ? '#7fd18b' : season === 'autumn' ? '#d8ba68' : '#e4eef8');
    var hillMid = night
      ? (season === 'winter' ? '#2c3862' : season === 'autumn' ? '#363434' : '#203d42')
      : (season === 'spring' ? '#bce9ad' : season === 'summer' ? '#aae5b2' : season === 'autumn' ? '#ead598' : '#eef4fb');
    var hg = ctx.createLinearGradient(0, arcY - 10, 0, H);
    hg.addColorStop(0, hillTop);
    hg.addColorStop(0.55, hillMid);
    hg.addColorStop(1, fieldBg);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (x = 0; x <= W; x += 10) ctx.lineTo(x, planetY(x));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = night ? 'rgba(182, 232, 224, 0.25)' : 'rgba(255, 255, 240, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (x = 0; x <= W; x += 10) { if (x === 0) ctx.moveTo(x, planetY(x) + 1); else ctx.lineTo(x, planetY(x) + 1); }
    ctx.stroke();

    // 蜿蜒暖沙小径
    var houseX = Math.max(58, Math.min(W * 0.23, 290));
    var houseY = planetY(houseX) + 8;
    ctx.save();
    ctx.strokeStyle = night ? 'rgba(188, 168, 136, 0.32)' : 'rgba(246, 226, 184, 0.88)';
    ctx.lineWidth = Math.max(10, H * 0.052);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(houseX + 12, houseY + 12);
    ctx.quadraticCurveTo(houseX + W * 0.14, houseY + 24, W * 0.52, H * 0.96);
    ctx.stroke();
    ctx.restore();

    /* 7. 露卡树（Luka Tree） */
    var treeX = Math.min(W - 56, Math.max(W * 0.80, W - 240));
    var treeY = planetY(treeX) + 12;
    drawLukaTree(ctx, treeX, treeY, Math.min(1.05, H / 248), season, night, t);

    /* 8. 童话圆顶小屋 */
    drawCottage(ctx, houseX, houseY, Math.min(1.0, H / 252), season, night, t);

    /* 9. 栅栏与小路灯 */
    var lampX = W * 0.51, lampY = planetY(lampX) + 12;
    drawFenceAndLamp(ctx, lampX, lampY, Math.min(1.0, H / 252), night, t);

    /* 10. 绘本黑白奶牛猫 */
    var catX = Math.min(treeX - 58, Math.max(houseX + 68, W * 0.61));
    var catY = planetY(catX) + 14;
    drawStoryCat(ctx, catX, catY, Math.min(1.0, H / 248), night, tick);

    /* 11. 季节粒子 */
    drawParticles(ctx, W, H, season, night, t);

    /* 12. 底部同色透明渐变（零灰泥带！） */
    var fade = ctx.createLinearGradient(0, H - 28, 0, H);
    fade.addColorStop(0, hexToRgba(fieldBg, 0));
    fade.addColorStop(1, hexToRgba(fieldBg, 1));
    ctx.fillStyle = fade;
    ctx.fillRect(0, H - 28, W, 28);
  }

  function drawLukaTree(c, x, y, sc, season, night, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = night ? 'rgba(12, 14, 38, 0.35)' : 'rgba(65, 102, 72, 0.14)';
    c.beginPath(); c.ellipse(0, 6, 38, 9, 0, 0, Math.PI * 2); c.fill();
    // 露卡树招牌温柔光晕（昼夜均带星光气息）
    var glowR = night ? 78 : 66;
    var gg = c.createRadialGradient(0, -54, 8, 0, -54, glowR);
    gg.addColorStop(0, night ? 'rgba(255, 232, 150, 0.44)' : 'rgba(255, 248, 200, 0.48)');
    gg.addColorStop(0.55, night ? 'rgba(164, 240, 224, 0.14)' : 'rgba(255, 240, 184, 0.18)');
    gg.addColorStop(1, 'rgba(255, 240, 184, 0)');
    c.fillStyle = gg; dot(c, 0, -54, glowR);

    // 树干
    c.fillStyle = night ? '#664a46' : '#9c6e4e';
    c.beginPath();
    c.moveTo(-10, 6); c.quadraticCurveTo(-6, -18, -5, -36);
    c.lineTo(6, -36); c.quadraticCurveTo(7, -18, 12, 6);
    c.closePath(); c.fill();

    var mainC, hiC, loC, bloomC;
    if (season === 'spring') { mainC = night ? '#7b557c' : '#f7b6c8'; hiC = night ? '#b57fb2' : '#ffdae6'; loC = night ? '#583b5c' : '#e492aa'; bloomC = '#fff3b0'; }
    else if (season === 'summer') { mainC = night ? '#2c6c68' : '#65c48c'; hiC = night ? '#4ca398' : '#98e6ae'; loC = night ? '#1f4d4c' : '#46a06e'; bloomC = '#ffe478'; }
    else if (season === 'autumn') { mainC = night ? '#8f523c' : '#ec984c'; hiC = night ? '#c27a54' : '#f8be6e'; loC = night ? '#69392c' : '#cf6d3a'; bloomC = '#fff0a8'; }
    else { mainC = night ? '#48688c' : '#7db0c8'; hiC = night ? '#7aa4cb' : '#f4f8ff'; loC = night ? '#314968' : '#5e8ca8'; bloomC = '#ffe994'; }

    // 逐球独立绘制（绝无三角拼接缝！）
    c.fillStyle = loC;
    dot(c, -20, -44, 21); dot(c, 20, -42, 20); dot(c, 0, -46, 26);
    c.fillStyle = mainC;
    dot(c, -21, -49, 20); dot(c, 19, -47, 19); dot(c, 0, -59, 25);
    c.fillStyle = hiC;
    dot(c, -10, -64, 16); dot(c, 11, -58, 13);

    if (season === 'winter') {
      c.fillStyle = night ? '#cedcf4' : '#ffffff';
      c.beginPath(); c.ellipse(-6, -73, 18, 8, -0.1, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(16, -60, 12, 6, 0.2, 0, Math.PI * 2); c.fill();
    }
    // 露卡树发光果/星星挂饰
    var dots = [[-16, -48], [14, -46], [0, -64], [-6, -38], [18, -56], [-24, -55]];
    dots.forEach(function (d, idx) {
      var pulse = 0.72 + 0.28 * Math.sin(t * 2 + idx * 1.4);
      star4(c, d[0], d[1], night ? 4.8 : 4.0, bloomC, pulse);
    });
    // 上升的露卡活力光尘
    for (var k = 0; k < 6; k++) {
      var ly = -44 - ((t * 14 + k * 15) % 48);
      var lx = Math.sin(t + k * 1.9) * 26;
      star4(c, lx, ly, 3.0, '#fff7be', (1 - (-ly - 44) / 48) * (night ? 0.95 : 0.78));
    }
    c.restore();
  }

  function drawCottage(c, x, y, sc, season, night, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = night ? 'rgba(12, 14, 38, 0.35)' : 'rgba(65, 102, 72, 0.14)';
    c.beginPath(); c.ellipse(0, 7, 40, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = night ? '#6f5258' : '#d6826c';
    roundRect(c, 15, -52, 11, 20, 3); c.fill();
    for (var s = 0; s < 3; s++) {
      var p = ((t * 0.55 + s * 0.33) % 1);
      c.fillStyle = night ? 'rgba(218, 224, 255,' + ((1 - p) * 0.42).toFixed(2) + ')' : 'rgba(255, 255, 255,' + ((1 - p) * 0.78).toFixed(2) + ')';
      dot(c, 21 + Math.sin(p * 4 + s) * 5 + p * 8, -56 - p * 26, 4 + p * 5);
    }
    c.fillStyle = night ? '#d8ceb8' : '#fff8ea';
    roundRect(c, -28, -28, 56, 35, 8); c.fill();
    c.strokeStyle = night ? '#6e5c56' : '#d8c2a4'; c.lineWidth = 2; c.stroke();
    var roofC = night ? '#824658' : (season === 'winter' ? '#e37e72' : '#e47b64');
    var roofHi = night ? '#a05e70' : '#f49982';
    c.fillStyle = roofC;
    c.beginPath();
    c.moveTo(-36, -24); c.quadraticCurveTo(0, -64, 36, -24);
    c.quadraticCurveTo(0, -18, -36, -24); c.closePath(); c.fill();
    c.fillStyle = roofHi;
    c.beginPath(); c.ellipse(-6, -37, 16, 6, -0.25, 0, Math.PI * 2); c.fill();
    if (season === 'winter') {
      c.fillStyle = night ? '#d5e2f8' : '#ffffff';
      c.beginPath(); c.moveTo(-32, -26); c.quadraticCurveTo(0, -58, 32, -26);
      c.quadraticCurveTo(10, -34, 0, -28); c.quadraticCurveTo(-12, -34, -32, -26); c.fill();
    }
    c.fillStyle = night ? '#7a523b' : '#b87d52';
    c.beginPath(); c.arc(10, -7, 8, Math.PI, 0); c.lineTo(18, 7); c.lineTo(2, 7); c.closePath(); c.fill();
    c.fillStyle = '#ffd978'; dot(c, 14, -1, 1.8);
    if (night) {
      var wg = c.createRadialGradient(-12, -10, 2, -12, -10, 22);
      wg.addColorStop(0, 'rgba(255, 224, 130, 0.72)'); wg.addColorStop(1, 'rgba(255, 224, 130, 0)');
      c.fillStyle = wg; dot(c, -12, -10, 22);
    }
    c.fillStyle = night ? '#ffe38a' : '#9cdcf6';
    dot(c, -12, -10, 8);
    c.strokeStyle = night ? '#7a523b' : '#c69369'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-20, -10); c.lineTo(-4, -10); c.moveTo(-12, -18); c.lineTo(-12, -2); c.stroke();
    c.restore();
  }

  function drawFenceAndLamp(c, x, y, sc, night, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = night ? '#7a6354' : '#e7cfab';
    c.strokeStyle = night ? '#483a34' : '#c6a57c'; c.lineWidth = 1.5;
    roundRect(c, -28, -11, 56, 4, 2); c.fill(); c.stroke();
    [-22, -6, 10, 24].forEach(function (px) {
      roundRect(c, px - 3, -16, 6, 18, 3); c.fill(); c.stroke();
    });
    c.fillStyle = night ? '#58587a' : '#8b7b6e';
    roundRect(c, -38, -36, 4, 38, 2); c.fill();
    c.fillStyle = night ? '#ffe896' : '#fff8e2';
    dot(c, -36, -38, 6);
    if (night) {
      var lg = c.createRadialGradient(-36, -38, 2, -36, -38, 26 + Math.sin(t * 2) * 2);
      lg.addColorStop(0, 'rgba(255, 232, 148, 0.65)'); lg.addColorStop(1, 'rgba(255, 232, 148, 0)');
      c.fillStyle = lg; dot(c, -36, -38, 28);
    }
    c.restore();
  }

  function drawStoryCat(c, x, y, sc, night, tick) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = night ? 'rgba(12, 14, 38, 0.35)' : 'rgba(65, 102, 72, 0.16)';
    c.beginPath(); c.ellipse(0, 4, 15, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#332b38'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(9, 1); c.quadraticCurveTo(18, -3, 16, -11 + Math.sin(tick * 0.15) * 1.5); c.stroke();
    c.fillStyle = '#332b38';
    c.beginPath(); c.ellipse(0, -5, 11, 9.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff9f0';
    c.beginPath(); c.ellipse(0, -3, 6, 6.5, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-5, 2, 3.2, 2.2, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(5, 2, 3.2, 2.2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#332b38';
    c.beginPath(); c.moveTo(-10, -17); c.lineTo(-11, -27); c.lineTo(-3, -21); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(10, -17); c.lineTo(11, -27); c.lineTo(3, -21); c.closePath(); c.fill();
    c.fillStyle = '#f4a8b8';
    c.beginPath(); c.moveTo(-9, -19); c.lineTo(-9.5, -24.5); c.lineTo(-5, -21); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(9, -19); c.lineTo(9.5, -24.5); c.lineTo(5, -21); c.closePath(); c.fill();
    c.fillStyle = '#332b38';
    c.beginPath(); c.ellipse(0, -16, 11.5, 9.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff9f0';
    c.beginPath(); c.ellipse(0, -12, 6.5, 4, 0, 0, Math.PI * 2); c.fill();
    var blink = night || (tick % 85) < 4;
    if (blink) {
      c.strokeStyle = '#ffd56a'; c.lineWidth = 1.6; c.lineCap = 'round';
      c.beginPath(); c.arc(-4.5, -16, 2.2, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(4.5, -16, 2.2, 0.2, Math.PI - 0.2); c.stroke();
    } else {
      c.fillStyle = '#ffd56a'; dot(c, -4.5, -16.5, 2.3); dot(c, 4.5, -16.5, 2.3);
      c.fillStyle = '#241c28'; dot(c, -4.5, -16.5, 1.1); dot(c, 4.5, -16.5, 1.1);
      c.fillStyle = '#ffffff'; dot(c, -5.1, -17.2, 0.55); dot(c, 3.9, -17.2, 0.55);
    }
    c.fillStyle = '#f28ca0'; dot(c, 0, -13.5, 1.3);
    if (night) {
      var phase = (tick * 0.04) % 3;
      c.fillStyle = 'rgba(255, 245, 200,' + (1 - phase / 3).toFixed(2) + ')';
      c.font = 'bold 11px ui-rounded, sans-serif';
      c.fillText('z', 11 + phase * 3, -24 - phase * 6);
    }
    c.restore();
  }

  function drawParticles(c, W, H, season, night, t) {
    var n = Math.max(12, Math.floor(W / 65)), i;
    for (i = 0; i < n; i++) {
      var px = ((i * 97 + Math.sin(t * 0.9 + i) * 18 + t * (season === 'autumn' ? 14 : 6)) % (W + 20)) - 10;
      var py = ((i * 53 + t * (season === 'winter' ? 16 : 11)) % (H - 12));
      if (season === 'winter') {
        c.fillStyle = night ? 'rgba(220, 234, 255, 0.72)' : 'rgba(255, 255, 255, 0.85)';
        dot(c, px, py, 1.6 + (i % 3) * 0.7);
      } else if (season === 'spring') {
        c.save(); c.translate(px, py); c.rotate(t + i);
        c.fillStyle = night ? 'rgba(244, 178, 204, 0.65)' : 'rgba(255, 186, 208, 0.85)';
        c.beginPath(); c.ellipse(0, 0, 3.6, 2.0, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      } else if (season === 'autumn') {
        c.save(); c.translate(px, py); c.rotate(t * 1.2 + i);
        c.fillStyle = i % 2 ? 'rgba(235, 146, 68, 0.85)' : 'rgba(220, 96, 66, 0.82)';
        c.beginPath(); c.ellipse(0, 0, 4.2, 2.2, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      } else if (night) {
        var tw = 0.4 + 0.6 * Math.sin(t * 2.2 + i * 2);
        star4(c, px, H * 0.45 + (py * 0.5), 3.2, '#ffe990', tw * 0.85);
      }
    }
  }

  /* ---------- 高分绘本奶牛猫头像 ---------- */
  function drawAvatar(cv, season, night) {
    var sz = 192;
    cv.width = sz; cv.height = sz;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    var bg = c.createLinearGradient(0, 0, 0, sz);
    if (night) { bg.addColorStop(0, '#222658'); bg.addColorStop(0.7, '#3c3876'); bg.addColorStop(1, '#2a4a52'); }
    else if (season === 'winter') { bg.addColorStop(0, '#b5d6f4'); bg.addColorStop(0.7, '#e6f2fc'); bg.addColorStop(1, '#d7e8f6'); }
    else if (season === 'autumn') { bg.addColorStop(0, '#b8d7ec'); bg.addColorStop(0.7, '#fce5bf'); bg.addColorStop(1, '#dfc074'); }
    else { bg.addColorStop(0, '#9bd9f5'); bg.addColorStop(0.68, '#dff6ec'); bg.addColorStop(1, '#9be096'); }
    c.fillStyle = bg; c.fillRect(0, 0, sz, sz);
    star4(c, 34, 34, 8, night ? '#fff3b8' : '#ffffff', 0.85);
    star4(c, 158, 42, 6, night ? '#b4f0e8' : '#fff6cc', 0.85);
    c.fillStyle = night ? '#2c5358' : (season === 'winter' ? '#e7f0f9' : season === 'autumn' ? '#dfb968' : '#8ed98c');
    c.beginPath(); c.ellipse(sz / 2, sz + 12, sz * 0.72, 56, 0, 0, Math.PI * 2); c.fill();
    drawStoryCat(c, sz / 2, sz - 34, 3.6, false, 10);
  }

  /* ---------- 高分童话拱形小屋门（完整独立造型，不越界裁切） ---------- */
  function drawDoor(cv, open, season, night) {
    var W = 220, H = 244;
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.clearRect(0, 0, W, H);
    // 地面柔影
    c.fillStyle = night ? 'rgba(8, 10, 26, 0.35)' : 'rgba(92, 82, 66, 0.12)';
    c.beginPath(); c.ellipse(W / 2, 224, 84, 12, 0, 0, Math.PI * 2); c.fill();
    // 奶油小屋立面
    c.fillStyle = night ? '#30345e' : '#fff8ec';
    roundRect(c, 26, 56, W - 52, 162, 24); c.fill();
    c.strokeStyle = night ? 'rgba(255, 232, 168, 0.28)' : '#e4cfb4'; c.lineWidth = 3.5; c.stroke();
    // 圆润饱满童话屋顶（舒适坐落在画布内，不贴顶裁切）
    c.fillStyle = night ? '#824960' : '#e47b64';
    c.beginPath();
    c.moveTo(14, 72);
    c.quadraticCurveTo(W / 2, 6, W - 14, 72);
    c.quadraticCurveTo(W / 2, 84, 14, 72);
    c.closePath(); c.fill();
    c.fillStyle = night ? '#a06078' : '#f39882';
    c.beginPath(); c.ellipse(W / 2 - 18, 46, 30, 10, -0.22, 0, Math.PI * 2); c.fill();
    if (season === 'winter') {
      c.fillStyle = night ? '#d5e2f8' : '#ffffff';
      c.beginPath(); c.moveTo(22, 66); c.quadraticCurveTo(W / 2, 14, W - 22, 66);
      c.quadraticCurveTo(W / 2 + 18, 56, W / 2, 64); c.quadraticCurveTo(W / 2 - 20, 56, 22, 66); c.fill();
    }
    // 拱形门框
    c.fillStyle = night ? '#59423a' : '#b8825a';
    c.beginPath(); c.arc(W / 2, 124, 42, Math.PI, 0); c.lineTo(W / 2 + 42, 216); c.lineTo(W / 2 - 42, 216); c.closePath(); c.fill();
    if (!open) {
      c.fillStyle = night ? '#7d5b4a' : '#d69d6e';
      c.beginPath(); c.arc(W / 2, 124, 35, Math.PI, 0); c.lineTo(W / 2 + 35, 214); c.lineTo(W / 2 - 35, 214); c.closePath(); c.fill();
      c.fillStyle = night ? '#ffe48f' : '#a7dff6';
      c.beginPath(); c.arc(W / 2, 122, 18, Math.PI, 0); c.lineTo(W / 2 + 18, 138); c.lineTo(W / 2 - 18, 138); c.closePath(); c.fill();
      c.strokeStyle = night ? '#59423a' : '#b8825a'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(W / 2, 104); c.lineTo(W / 2, 138); c.moveTo(W / 2 - 18, 124); c.lineTo(W / 2 + 18, 124); c.stroke();
      star4(c, W / 2, 174, 12, '#ffd76a', 1);
      c.fillStyle = '#7a5022'; dot(c, W / 2, 174, 3.2);
    } else {
      var og = c.createRadialGradient(W / 2, 160, 8, W / 2, 160, 72);
      og.addColorStop(0, '#fff7cc'); og.addColorStop(1, '#f8c864');
      c.fillStyle = og;
      c.beginPath(); c.arc(W / 2, 124, 35, Math.PI, 0); c.lineTo(W / 2 + 35, 214); c.lineTo(W / 2 - 35, 214); c.closePath(); c.fill();
      star4(c, W / 2, 160, 15, '#ffffff', 0.92);
    }
    // 左侧小灯笼
    if (night) {
      var lg = c.createRadialGradient(48, 132, 2, 48, 132, 26);
      lg.addColorStop(0, 'rgba(255, 228, 132, 0.65)'); lg.addColorStop(1, 'rgba(255, 228, 132, 0)');
      c.fillStyle = lg; dot(c, 48, 132, 26);
    }
    c.strokeStyle = night ? '#59423a' : '#b8825a'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(48, 114); c.lineTo(48, 124); c.stroke();
    c.fillStyle = '#ffe58f'; dot(c, 48, 132, 8);
    c.strokeStyle = night ? '#59423a' : '#b8825a'; c.lineWidth = 2.2; c.stroke();
    // 右侧小花盆（柔和三叶草与小花，清晰自然）
    c.fillStyle = '#6ec284';
    c.beginPath(); c.ellipse(166, 182, 8, 12, -0.45, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(178, 182, 8, 12, 0.45, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#53aa6e';
    c.beginPath(); c.ellipse(172, 178, 7, 13, 0, 0, Math.PI * 2); c.fill();
    star4(c, 172, 170, 5.5, season === 'winter' ? '#ffffff' : '#ffcf66', 0.95);
    c.fillStyle = '#df8066'; roundRect(c, 160, 190, 24, 24, 6); c.fill();
    c.fillStyle = '#c86a52'; roundRect(c, 158, 188, 28, 6, 3); c.fill();
    // 石台阶
    c.fillStyle = night ? '#5b6388' : '#dcd8ce';
    roundRect(c, 54, 212, W - 108, 14, 7); c.fill();
  }

  /* ---------- 圆润绘本矢量小图标 ---------- */
  function drawIcon(cv, name, night) {
    var S = 64;
    cv.width = S; cv.height = S;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.clearRect(0, 0, S, S);
    var ink = night ? '#f7f0de' : '#4a3b32';

    if (name === 'home') {
      c.fillStyle = '#ffe5b8'; roundRect(c, 14, 28, 36, 26, 7); c.fill();
      c.fillStyle = '#f0826c';
      c.beginPath(); c.moveTo(8, 32); c.quadraticCurveTo(32, 8, 56, 32); c.closePath(); c.fill();
      c.fillStyle = '#b97e54'; roundRect(c, 26, 37, 12, 17, 6); c.fill();
      star4(c, 48, 16, 6, '#ffd45e', 1);
    } else if (name === 'pad') {
      c.fillStyle = '#7cc2f2'; roundRect(c, 10, 20, 44, 26, 13); c.fill();
      c.fillStyle = '#ffffff'; roundRect(c, 18, 30, 12, 4, 2); c.fill(); roundRect(c, 22, 26, 4, 12, 2); c.fill();
      c.fillStyle = '#ffe074'; dot(c, 43, 29, 3.3);
      c.fillStyle = '#ff9eb8'; dot(c, 48, 35, 3.3);
    } else if (name === 'book') {
      c.fillStyle = '#84c9a0'; roundRect(c, 12, 12, 40, 40, 9); c.fill();
      c.fillStyle = '#fff9eb'; roundRect(c, 19, 17, 27, 30, 5); c.fill();
      c.strokeStyle = '#84c9a0'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(24, 26); c.lineTo(40, 26); c.moveTo(24, 34); c.lineTo(36, 34); c.stroke();
    } else if (name === 'nail') {
      c.fillStyle = '#f8c878'; roundRect(c, 13, 13, 38, 38, 10); c.fill();
      c.fillStyle = '#fff9ec'; roundRect(c, 18, 18, 28, 28, 6); c.fill();
      star4(c, 32, 32, 11, '#f0896c', 1);
    } else if (name === 'fish') {
      c.fillStyle = '#6ec3f0';
      c.beginPath(); c.ellipse(28, 32, 17, 12, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(42, 32); c.lineTo(54, 22); c.lineTo(54, 42); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; dot(c, 20, 29, 3.2);
      c.fillStyle = '#2d4b6e'; dot(c, 19.5, 29, 1.5);
      star4(c, 12, 16, 5, '#ffd76a', 1);
    } else if (name === 'arrow') {
      c.strokeStyle = night ? '#ffe084' : '#4a88c2'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(16, 32); c.lineTo(46, 32); c.moveTo(35, 20); c.lineTo(47, 32); c.lineTo(35, 44); c.stroke();
    } else if (name === 'lock' || name === 'unlock') {
      // 高对比度描边挂锁（在白、绿、黄三种 Tab 胶囊底上都清晰可读！）
      c.strokeStyle = '#3b2b1d'; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath();
      if (name === 'lock') {
        c.moveTo(21, 28); c.lineTo(21, 21); c.arc(32, 21, 11, Math.PI, 0); c.lineTo(43, 28);
      } else {
        c.moveTo(21, 28); c.lineTo(21, 19); c.arc(32, 19, 11, Math.PI, -0.25);
      }
      c.stroke();
      c.strokeStyle = '#fff9eb'; c.lineWidth = 4.2; c.stroke();
      c.fillStyle = '#3b2b1d'; roundRect(c, 13, 26, 38, 30, 10); c.fill();
      c.fillStyle = '#fff9eb'; roundRect(c, 17, 30, 30, 22, 7); c.fill();
      c.fillStyle = '#3b2b1d'; dot(c, 32, 41, 4);
    } else if (name === 's_spring') {
      for (var p = 0; p < 5; p++) {
        var a = (p * Math.PI * 2) / 5 - Math.PI / 2;
        c.fillStyle = '#f8a8c0'; dot(c, 32 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 9);
      }
      c.fillStyle = '#ffe074'; dot(c, 32, 32, 7);
    } else if (name === 's_summer') {
      c.fillStyle = '#ffd058'; dot(c, 32, 32, 13);
      c.strokeStyle = '#ffd058'; c.lineWidth = 4; c.lineCap = 'round';
      for (var r0 = 0; r0 < 8; r0++) {
        var a0 = (r0 * Math.PI) / 4;
        c.beginPath(); c.moveTo(32 + Math.cos(a0) * 18, 32 + Math.sin(a0) * 18); c.lineTo(32 + Math.cos(a0) * 24, 32 + Math.sin(a0) * 24); c.stroke();
      }
    } else if (name === 's_autumn') {
      c.fillStyle = '#ec924a';
      c.beginPath(); c.moveTo(32, 10); c.quadraticCurveTo(52, 22, 44, 44); c.quadraticCurveTo(32, 48, 20, 44); c.quadraticCurveTo(12, 22, 32, 10); c.fill();
      c.strokeStyle = '#9a542e'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(32, 22); c.lineTo(32, 54); c.stroke();
    } else if (name === 's_winter') {
      c.strokeStyle = '#7bb8ec'; c.lineWidth = 4.2; c.lineCap = 'round';
      for (var w0 = 0; w0 < 3; w0++) {
        var a1 = (w0 * Math.PI) / 3;
        c.beginPath(); c.moveTo(32 - Math.cos(a1) * 20, 32 - Math.sin(a1) * 20); c.lineTo(32 + Math.cos(a1) * 20, 32 + Math.sin(a1) * 20); c.stroke();
      }
      c.fillStyle = '#ffffff'; dot(c, 32, 32, 5);
    } else if (name === 's_pending') {
      c.fillStyle = night ? '#59608c' : '#cbd4e0'; dot(c, 32, 32, 20);
      star4(c, 32, 32, 11, '#ffffff', 0.95);
    } else if (name === 'moon') {
      c.fillStyle = '#f2c048'; dot(c, 32, 32, 18);
      c.globalCompositeOperation = 'destination-out'; dot(c, 41, 26, 15);
      c.globalCompositeOperation = 'source-over';
      star4(c, 45, 20, 6, '#f2c048', 1);
    } else {
      star4(c, 32, 32, 16, ink, 0.9);
    }
  }

  /* ---------- 绘本风占位小明信片 ---------- */
  function drawTripScene(cv, sceneName, night) {
    var W = 320, H = 240;
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    var bg = c.createLinearGradient(0, 0, 0, H);
    if (sceneName === 'museum') {
      bg.addColorStop(0, '#b5dbf8'); bg.addColorStop(1, '#f4efe6');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      cloud(c, 74, 48, 0.62, '#ffffff', '#dcebf6');
      c.fillStyle = '#9ad69a'; c.beginPath(); c.ellipse(160, 248, 210, 64, 0, 0, Math.PI * 2); c.fill();
      // 博物馆建筑立面
      c.fillStyle = '#fff9ef'; roundRect(c, 58, 102, 204, 98, 12); c.fill();
      c.strokeStyle = '#dfd0b8'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#e0be8a'; roundRect(c, 48, 88, 224, 20, 8); c.fill();
      c.fillStyle = '#d4b07c'; roundRect(c, 68, 194, 184, 10, 4); c.fill();
      [82, 122, 162, 202, 232].forEach(function (px, idx) {
        if (idx === 4) return;
        c.fillStyle = '#eae0cc'; roundRect(c, px, 114, 18, 76, 6); c.fill();
      });
      c.fillStyle = '#a8cce8'; roundRect(c, 144, 148, 32, 46, 10); c.fill();
      star4(c, 268, 44, 11, '#fff7c4', 0.95);
    } else if (sceneName === 'art') {
      // 古代艺术馆：展厅柔光 + 青瓷花瓶剪影与展台
      bg.addColorStop(0, '#f5e1d2'); bg.addColorStop(1, '#fbf3e4');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      var spot = c.createRadialGradient(160, 46, 10, 160, 128, 130);
      spot.addColorStop(0, 'rgba(255, 250, 228, 0.85)'); spot.addColorStop(1, 'rgba(255, 250, 228, 0)');
      c.fillStyle = spot; c.fillRect(0, 0, W, H);
      // 展台
      c.fillStyle = '#dfc8a8'; roundRect(c, 104, 176, 112, 42, 10); c.fill();
      c.fillStyle = '#c8ad8a'; roundRect(c, 96, 170, 128, 12, 6); c.fill();
      // 青瓷梅瓶
      c.fillStyle = '#79b8a8';
      c.beginPath();
      c.moveTo(142, 74); c.lineTo(178, 74);
      c.quadraticCurveTo(174, 92, 192, 112);
      c.quadraticCurveTo(202, 144, 176, 170);
      c.lineTo(144, 170);
      c.quadraticCurveTo(118, 144, 128, 112);
      c.quadraticCurveTo(146, 92, 142, 74);
      c.closePath(); c.fill();
      c.fillStyle = '#a6dacb'; c.beginPath(); c.ellipse(148, 124, 10, 22, -0.18, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#538d7e'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(132, 128); c.quadraticCurveTo(160, 138, 188, 128); c.stroke();
      star4(c, 94, 62, 10, '#f2c15a', 0.9); star4(c, 232, 82, 8, '#ffffff', 0.9);
    } else if (sceneName === 'city') {
      // 华强北：明亮赛格天际线 + 温暖窗格与星点
      bg.addColorStop(0, '#8cc8f2'); bg.addColorStop(1, '#e6f3fa');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      cloud(c, 74, 44, 0.65, '#ffffff', '#dcebf6');
      var bldgs = [
        [36, 112, 52, 110, '#b5d4ee', '#eef7ff'],
        [98, 66, 62, 156, '#fff7ea', '#7ec0e8'],
        [170, 92, 58, 130, '#c4e6d2', '#fff7d4'],
        [236, 118, 48, 104, '#f2cfc2', '#fff8ee']
      ];
      bldgs.forEach(function (b) {
        c.fillStyle = b[4]; roundRect(c, b[0], b[1], b[2], b[3], 10); c.fill();
        c.fillStyle = b[5];
        for (var wy = b[1] + 16; wy < 204; wy += 20) {
          for (var wx = b[0] + 10; wx < b[0] + b[2] - 14; wx += 16) {
            roundRect(c, wx, wy, 9, 11, 3); c.fill();
          }
        }
      });
      // 塔顶天线
      c.strokeStyle = '#e08b6c'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(129, 44); c.lineTo(129, 66); c.stroke();
      star4(c, 129, 38, 8, '#ffd45e', 1);
      c.fillStyle = '#92cf94'; c.fillRect(0, 214, W, 26);
    } else {
      bg.addColorStop(0, night ? '#2c3362' : '#e6eef6'); bg.addColorStop(1, night ? '#3c4276' : '#f7f3eb');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      ringedPlanet(c, 160, 114, 34, '#ffe9be', '#d8b6f0', 'rgba(255,255,255,0.65)', -0.25);
      star4(c, 92, 70, 9, '#ffd974', 0.9); star4(c, 236, 156, 8, '#9ae6d8', 0.9);
    }
  }

  window.PetitArt = {
    drawHero: drawHero,
    drawAvatar: drawAvatar,
    drawDoor: drawDoor,
    drawIcon: drawIcon,
    drawTripScene: drawTripScene
  };
})();
