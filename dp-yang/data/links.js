// 告示板：常用入口。改这里即可，不用碰 index.html。
// icon 对应 js/sprites.js 里的 SPR 名；state: 'open' 可点 / 'sealed' 封存不可点。
// 游戏收藏不在本页列出：直接链到个人页现有的游戏区（im.dimpurrc.com 用 hash 路由，#games）。
window.YANG_LINKS = [
  { id: 'home',  icon: 'home', title: '个人页',   sub: 'im.dimpurrc.com',          href: 'https://im.dimpurrc.com/' },
  { id: 'games', icon: 'pad',  title: '游戏收藏', sub: 'im.dimpurrc.com/#games',   href: 'https://im.dimpurrc.com/#games' },
  { id: 'acad',  icon: 'book', title: '学术',     sub: 'ianyangchen.com',          href: 'https://ianyangchen.com/' },
  { id: 'shelf', icon: 'tv',   title: '收藏架',   sub: 'shelves.dimpurrc.com',     href: 'https://shelves.dimpurrc.com/' },
  { id: 'hs',    icon: 'nail', title: '钉子の次元', sub: 'blog.dimpurrc.com',      href: 'https://blog.dimpurrc.com/' },
  { id: 'gh',    icon: 'fork', title: 'GitHub',   sub: 'github.com/dimpurr',       href: 'https://github.com/dimpurr' }
];

// 初中博客：已下线、存档整理中 → 封存的木箱，不可点。
window.YANG_SEALED = {
  title: '晨阳の心空', sub: 'blog.cheny.org', note: '存档整理中，暂时打不开'
};

// 隔壁农场（友情链接）
window.YANG_NEIGHBOR = { title: 'yu 的小站', sub: 'yu.dimchen.com', href: 'https://yu.dimchen.com/', tag: '隔壁农场' };
