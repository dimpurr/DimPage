/* app.js — 零构建、无框架。职责：主题随机/切换、季节/昼夜、渲染数据、tab、密码门、时间轴。 */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var SP = window.YangSprites, root = document.documentElement;
  var qs = new URLSearchParams(location.search);

  /* ---------- 主题：每次刷新随机，右上角可手动切换（不锁 localStorage） ---------- */
  var THEMES = [
    { id: 'stardew', name: '星露谷像素风格', line: '在像素田里种点代码，也记点日子。', nbTag: '隔壁农场' },
    { id: 'petit',   name: '星布谷地风格',   line: '在小星球上种点代码，也记点日子。', nbTag: '隔壁小岛' }
  ];
  function themeMeta(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }
  function isPetit() { return root.dataset.theme === 'petit'; }
  var qTheme = qs.get('theme');
  var currentTheme = THEMES.some(function (t) { return t.id === qTheme; })
    ? qTheme
    : (THEMES.some(function (t) { return t.id === root.dataset.theme; })
        ? root.dataset.theme
        : THEMES[Math.floor(Math.random() * THEMES.length)].id);
  root.dataset.theme = currentTheme;

  /* ---------- 季节 / 昼夜 ---------- */
  function seasonOf(m) { return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
  var now = new Date();
  var season = qs.get('season');
  if (['spring', 'summer', 'autumn', 'winter'].indexOf(season) < 0) season = seasonOf(now.getMonth() + 1);
  var stored = null; try { stored = localStorage.getItem('yang-time'); } catch (e) {}
  var time = qs.get('time');
  if (time !== 'day' && time !== 'night') {
    time = stored || ((window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'night' : (now.getHours() >= 6 && now.getHours() < 18 ? 'day' : 'night'));
  }
  root.dataset.season = season; root.dataset.time = time;

  function updateThemeChrome() {
    var m = themeMeta(currentTheme);
    var nm = $('#theme-name'), btn = $('#theme-btn'), ln = $('.line'), nbTag = $('.neighbor .gate-sign .tag');
    if (nm) nm.textContent = m.name;
    if (btn) btn.setAttribute('aria-label', '当前：' + m.name + '，点击更换主题');
    if (ln) ln.textContent = m.line;
    if (nbTag) nbTag.textContent = m.nbTag;
    var mc = $('meta[name="theme-color"]');
    if (mc) {
      var cs = getComputedStyle(root);
      var col = (isPetit() ? cs.getPropertyValue('--p-bg') : cs.getPropertyValue('--grass')).trim();
      if (col) mc.setAttribute('content', col);
    }
  }

  function paintTod() {
    var c = $('#tod canvas'); if (!c) return;
    var night = root.dataset.time === 'night';
    if (isPetit() && window.PetitArt) {
      window.PetitArt.drawIcon(c, night ? 's_summer' : 'moon', night);
    } else {
      c.width = 10; c.height = 10; var x = c.getContext('2d');
      x.clearRect(0, 0, 10, 10);
      if (night) SP.stamp(x, 's_summer', 0, 0);
      else { SP.D(x, 5, 5, 4, '#e8b64a'); SP.D(x, 7, 4, 3, getComputedStyle(root).getPropertyValue('--paper').trim()); }
    }
    $('#tod').setAttribute('aria-label', night ? '切换到白天' : '切换到夜晚');
  }
  function setTime(t) {
    root.dataset.time = t; try { localStorage.setItem('yang-time', t); } catch (e) {}
    YangScene.redraw(); paintTod(); paintAll(); updateThemeChrome();
  }

  /* ---------- 小画布（双主题自适应） ---------- */
  function paintIconCanvas(c, name, map) {
    c.dataset.icon = name;
    if (isPetit() && window.PetitArt) window.PetitArt.drawIcon(c, name, root.dataset.time === 'night');
    else SP.paint(c, name, map ? { map: map } : null);
    return c;
  }
  function iconCanvas(name, map) { return paintIconCanvas(document.createElement('canvas'), name, map); }
  function paintAvatar() {
    var av = $('#avatar'); if (!av) return;
    if (isPetit() && window.PetitArt) window.PetitArt.drawAvatar(av, root.dataset.season, root.dataset.time === 'night');
    else SP.paint(av, 'cat');
  }
  function paintTripCanvas(c, sceneName) {
    c.dataset.scene = sceneName;
    if (isPetit() && window.PetitArt) window.PetitArt.drawTripScene(c, sceneName, root.dataset.time === 'night');
    else SP.paintScene(c, sceneName);
  }
  function paintAll() {   // 主题或昼夜切换后重画全部画布
    paintAvatar();
    $$('canvas[data-icon]').forEach(function (c) { paintIconCanvas(c, c.dataset.icon); });
    $$('canvas[data-scene]').forEach(function (c) { paintTripCanvas(c, c.dataset.scene); });
    drawDoor(doorOpen);
  }
  function applyTheme(id) {
    currentTheme = id;
    root.dataset.theme = id;
    updateThemeChrome();
    YangScene.switchMode();
    paintTod();
    paintAll();
  }
  function switchRandomTheme() {
    var pool = THEMES.filter(function (t) { return t.id !== currentTheme; });
    var next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : THEMES[0];
    applyTheme(next.id);
  }

  /* ---------- 农舍 ---------- */
  function renderHome() {
    paintAvatar();
    var ul = $('#board');
    window.YANG_LINKS.forEach(function (l, i) {
      var li = document.createElement('li'); li.setAttribute('data-reveal', ''); li.style.setProperty('--i', i + 2);
      var a = document.createElement('a'); a.className = 'sign'; a.href = l.href; a.rel = 'noopener';
      var ico = document.createElement('span'); ico.className = 'ico'; ico.appendChild(iconCanvas(l.icon));
      var t = document.createElement('span'); t.className = 'grow'; t.innerHTML = '<b></b><small></small>';
      t.firstChild.textContent = l.title; t.lastChild.textContent = l.sub;
      a.appendChild(ico); a.appendChild(t); li.appendChild(a); ul.appendChild(li);
    });
    // 封存的木箱（初中博客，已下线）
    var s = window.YANG_SEALED, row = $('#chest-row'); if (!s) { row.hidden = true; } else {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sign chest'; b.setAttribute('aria-describedby', 'chest-note');
    var cv = document.createElement('canvas'); cv.className = 'box'; paintIconCanvas(cv, 'chest');
    var t2 = document.createElement('span'); t2.className = 'grow'; t2.innerHTML = '<b></b><small></small>';
    t2.firstChild.textContent = s.title; t2.lastChild.textContent = s.sub;
    var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = '封存';
    var tape = document.createElement('span'); tape.className = 'tape';
    b.appendChild(tape); b.appendChild(cv); b.appendChild(t2); b.appendChild(tag);
    var note = document.createElement('div'); note.id = 'chest-note'; note.setAttribute('role', 'status'); note.setAttribute('aria-live', 'polite');
    var tm;
    b.addEventListener('click', function () {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      note.innerHTML = ''; var ts = document.createElement('span'); ts.className = 'toast'; ts.textContent = s.note; note.appendChild(ts);
      clearTimeout(tm); tm = setTimeout(function () { note.innerHTML = ''; }, 2800);
    });
    row.appendChild(b); row.appendChild(note); row.setAttribute('data-reveal', ''); row.style.setProperty('--i', 8); }
    // 隔壁农场 / 隔壁小岛
    var n = window.YANG_NEIGHBOR, nb = $('#neighbor');
    var a = document.createElement('a'); a.className = 'sign gate-sign'; a.href = n.href; a.rel = 'noopener';
    var fish = document.createElement('canvas'); fish.className = 'fish'; paintIconCanvas(fish, 'fish');
    var tt = document.createElement('span'); tt.className = 'grow'; tt.innerHTML = '<span class="tag"></span><b></b><small></small>';
    tt.children[0].textContent = themeMeta(currentTheme).nbTag || n.tag; tt.children[1].textContent = n.title; tt.children[2].textContent = n.sub;
    var arr = document.createElement('canvas'); arr.className = 'arr'; paintIconCanvas(arr, 'arrow');
    a.appendChild(fish); a.appendChild(tt); a.appendChild(arr);
    nb.appendChild(a); var post = document.createElement('div'); post.className = 'post'; nb.appendChild(post);
    var fence = document.createElement('div'); fence.className = 'fence'; fence.setAttribute('aria-hidden', 'true'); nb.appendChild(fence);
    nb.setAttribute('data-reveal', ''); nb.style.setProperty('--i', 9);
  }

  /* ---------- 门 ---------- */
  var doorOpen = false;
  function drawDoor(open) {
    var cv = $('#door'); if (!cv) return;
    if (isPetit() && window.PetitArt) {
      window.PetitArt.drawDoor(cv, open, root.dataset.season, root.dataset.time === 'night');
      return;
    }
    var cs = getComputedStyle(root), g = function (n) { return cs.getPropertyValue(n).trim(); };
    cv.width = 36; cv.height = 40; var c = cv.getContext('2d'), R = SP.R, night = root.dataset.time === 'night', i;
    c.clearRect(0, 0, 36, 40);
    R(c, 0, 0, 36, 38, g('--wall')); for (i = 0; i < 36; i += 4) R(c, i, 3, 1, 35, g('--wall-d'));
    R(c, 0, 0, 36, 3, g('--roof')); R(c, 0, 3, 36, 1, g('--roof-d'));
    R(c, 9, 7, 18, 31, g('--wood-d')); R(c, 9, 7, 18, 1, g('--wood'));
    if (!open) {
      R(c, 11, 9, 14, 29, g('--wood')); R(c, 15, 9, 1, 29, g('--wood-d')); R(c, 20, 9, 1, 29, g('--wood-d')); R(c, 11, 9, 14, 1, g('--wood-l'));
      R(c, 13, 12, 10, 7, night ? g('--lamp') : '#8fcdea'); R(c, 17, 12, 2, 7, g('--wood-d')); R(c, 13, 15, 10, 1, g('--wood-d'));
      SP.stamp(c, 'lock', 14, 25);
    } else {
      R(c, 11, 9, 14, 29, '#2a1a12'); c.globalAlpha = .9; R(c, 12, 10, 12, 28, g('--lamp')); c.globalAlpha = 1;
      R(c, 14, 14, 8, 24, '#ffe9a8'); R(c, 11, 9, 4, 29, g('--wood')); R(c, 14, 11, 1, 25, g('--wood-d'));
      SP.stamp(c, 'unlock', 17, 25, { map: {} });
    }
    // 灯笼 / 台阶 / 花盆
    if (night) { c.globalAlpha = .25; R(c, 1, 12, 7, 9, g('--lamp')); c.globalAlpha = 1; }
    R(c, 3, 14, 3, 5, g('--lamp')); R(c, 3, 13, 3, 1, g('--outline')); R(c, 3, 19, 3, 1, g('--outline')); R(c, 4, 10, 1, 3, g('--outline'));
    R(c, 6, 38, 24, 2, '#9aa3b0'); R(c, 6, 38, 24, 1, '#c0c6d0');
    R(c, 28, 32, 6, 6, '#c8553d'); R(c, 28, 32, 6, 1, '#8f3a2e'); R(c, 30, 26, 2, 6, '#3a7040'); R(c, 28, 27, 2, 2, '#5da04a'); R(c, 32, 28, 2, 2, '#5da04a');
    if (root.dataset.season === 'spring' || root.dataset.season === 'summer') { R(c, 30, 25, 2, 2, '#e8838f'); }
    if (root.dataset.season === 'winter') { R(c, 28, 31, 6, 1, '#f4f8fb'); }
  }

  function setupGate() {
    var box = $('#gatebox'), inputs = [].slice.call(document.querySelectorAll('.digits input')), msg = $('#msg');
    function val() { return inputs.map(function (i) { return i.value; }).join(''); }
    function fail(t) { msg.textContent = t; box.classList.remove('nope'); void box.offsetWidth; box.classList.add('nope'); }
    function submit() {
      var v = val();
      if (!/^\d{4}$/.test(v)) { fail('还差几位数字'); return; }
      setCookie(v); loadTrips(true, function () { setCookie(''); fail('密码不对，再想想'); });
    }
    inputs.forEach(function (inp, k) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '').slice(-1);
        if (inp.value && inputs[k + 1]) inputs[k + 1].focus();
        msg.textContent = '';
        if (val().length === 4) submit();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && inputs[k - 1]) { inputs[k - 1].focus(); }
        if (e.key === 'Enter') submit();
      });
      inp.addEventListener('paste', function (e) {
        var d = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '').slice(0, 4);
        if (!d) return; e.preventDefault(); inputs.forEach(function (x, j) { x.value = d[j] || ''; }); if (d.length === 4) submit();
      });
    });
    $('#go').addEventListener('click', submit);
  }
  /* 旅游记录数据在 /family/ 下，nginx 只认对的 cookie（密码=昱昱生日四位数），错了 403。 */
  function setCookie(v) { document.cookie = 'yfam=' + v + '; path=/; max-age=' + (v ? 2592000 : 0) + '; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : ''); }
  var tripsLoaded = false, tripsLoading = false, waiters = [];
  function loadTrips(animate, onFail) {
    if (tripsLoaded) { unlock(animate); return; }
    waiters.push({ animate: animate, onFail: onFail });
    if (tripsLoading) return;               // 自动提交 + 回车/点按钮会连发两次，只加载一回
    tripsLoading = true;
    var s = document.createElement('script'); s.src = '/family/trips.js?t=' + Date.now();
    function settle(ok) {
      tripsLoading = false; s.remove();
      var ws = waiters; waiters = [];
      if (ok) { tripsLoaded = true; renderTrips(); unlock(ws.some(function (w) { return w.animate; })); }
      else { ws.forEach(function (w) { w.onFail && w.onFail(); }); }
    }
    s.onload = function () { settle(!!window.YANG_TRIPS); };
    s.onerror = function () { settle(false); };
    document.body.appendChild(s);
  }
  var unlocked = false;
  function unlock(animate) {
    if (unlocked) return; unlocked = true;
    var box = $('#gatebox'); doorOpen = true; drawDoor(true);
    var lk = $('#lock-ico'); if (lk) lk.replaceWith(Object.assign(iconCanvas('unlock'), { id: 'lock-ico' }));
    var done = function () { box.hidden = true; $('#timeline').hidden = false; var td = $('#todo'); if (td) td.hidden = true; stagger('#timeline [data-reveal]'); };
    if (animate) { box.classList.add('opening'); setTimeout(done, 700); } else done();
  }
  function stagger(sel) { [].slice.call(document.querySelectorAll(sel)).forEach(function (el, i) { el.style.setProperty('--i', i); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }); }

  /* ---------- 时间轴 ---------- */
  var SEAS = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
  function renderTrips() {
    var ol = $('#timeline');
    [].slice.call(ol.querySelectorAll('li.trip')).forEach(function (n) { n.remove(); });   // 防重复渲染
    window.YANG_TRIPS.slice().sort(function (x, y) { return x.start < y.start ? 1 : x.start > y.start ? -1 : 0; /* 新的在前 */ }).forEach(function (t, i) {
      var pend = t.status === 'pending', year = t.start.slice(0, 4);
      var li = document.createElement('li'); li.className = 'trip'; li.setAttribute('data-reveal', ''); li.setAttribute('data-season', t.season); li.setAttribute('data-status', t.status); li.style.setProperty('--i', i);
      var node = document.createElement('div'); node.className = 'node'; node.appendChild(iconCanvas(pend ? 's_pending' : 's_' + t.season));
      var pg = document.createElement('article'); pg.className = 'page';
      var h = document.createElement('header');
      var tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = year + ' · ' + SEAS[t.season];
      var tm = document.createElement('time'); tm.textContent = t.range; tm.setAttribute('datetime', t.start);
      h.appendChild(tg); h.appendChild(tm);
      if (pend) { var st = document.createElement('span'); st.className = 'tag'; st.textContent = '待确认'; h.appendChild(st); }
      var h3 = document.createElement('h3');
      var parts = t.title.split(' · ');
      parts.forEach(function (w, k) {
        var seg = document.createElement('span'); seg.className = 'city';
        seg.textContent = w;
        if (k < parts.length - 1) { var sp0 = document.createElement('i'); sp0.className = 'sep'; seg.appendChild(sp0); }
        h3.appendChild(seg);
      });
      pg.appendChild(h); pg.appendChild(h3);
      var sp = document.createElement('p');
      if (pend) { sp.className = 'note'; sp.textContent = '照片还在翻，路线等确认后补上。'; }
      else { sp.className = 'stops'; sp.textContent = t.stops.join(' · '); }
      pg.appendChild(sp);
      var ul = document.createElement('ul'); ul.className = 'shots'; ul.setAttribute('data-n', t.photos.length); ul.style.setProperty('--n', t.photos.length);
      t.photos.forEach(function (p) {
        var f = document.createElement('li'); var fg = document.createElement('figure'); fg.className = 'frame';
        var mat = document.createElement('div'); mat.className = 'mat'; var cv;
        if (p.src) { cv = document.createElement('img'); cv.src = p.src; cv.alt = p.cap || ''; cv.loading = 'eager'; cv.decoding = 'sync'; cv.className = 'photo'; }
        else { cv = document.createElement('canvas'); paintTripCanvas(cv, p.scene); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '照片位：' + (p.cap || '待补')); }
        mat.appendChild(cv); fg.appendChild(mat);
        if (p.cap && p.cap !== '？') { var fc = document.createElement('figcaption'); fc.textContent = p.cap; fg.appendChild(fc); } f.appendChild(fg); ul.appendChild(f);
      });
      pg.appendChild(ul);
      li.appendChild(node); li.appendChild(pg); ol.appendChild(li);
    });
  }

  /* ---------- tab ---------- */
  function setupTabs() {
    var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
    function show(id, push) {
      tabs.forEach(function (t) { var on = t.id === 'tab-' + id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      ['home', 'trip'].forEach(function (k) {
        var p = $('#panel-' + k); var on = k === id;
        p.hidden = !on; p.classList.remove('enter');
        if (on) { void p.offsetWidth; p.classList.add('enter'); stagger('#panel-' + k + ' [data-reveal]'); }
      });
      if (push !== false) { try { history.replaceState(null, '', id === 'trip' ? '#trip' : location.pathname + location.search); } catch (e) {} }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.id.slice(4)); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1; if (j < 0) return;
        var n = tabs[(j + tabs.length) % tabs.length]; n.focus(); show(n.id.slice(4)); e.preventDefault();
      });
    });
    show(location.hash === '#trip' ? 'trip' : 'home', false);
    window.addEventListener('hashchange', function () { show(location.hash === '#trip' ? 'trip' : 'home', false); });
  }

  /* ---------- 启动 ---------- */
  YangScene.init($('#scene'));
  $('#tod').addEventListener('click', function () { setTime(root.dataset.time === 'night' ? 'day' : 'night'); });
  var tb = $('#theme-btn'); if (tb) tb.addEventListener('click', switchRandomTheme);
  renderHome(); updateThemeChrome(); paintTod();
  $('#lock-ico').replaceWith(Object.assign(iconCanvas('lock'), { id: 'lock-ico' }));
  setupGate(); drawDoor(false);
  if (/(?:^|; )yfam=\d{4}/.test(document.cookie)) { loadTrips(false, function () { setCookie(''); }); }
  setupTabs();
  document.fonts && document.fonts.ready.then(function () { root.classList.add('fonts'); });
  if (qs.get('freeze')) { YangScene.freeze(parseInt(qs.get('freeze'), 10) || 0); }   // 截图：固定动画帧
})();
