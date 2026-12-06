// 告示板：常用入口。改这里即可，不用碰 index.html。
// icon 对应 js/sprites.js 里的 SPR 名；state: 'open' 可点 / 'sealed' 封存不可点。
// 游戏收藏不在本页列出：直接链到个人页现有的游戏区（im.dimpurrc.com 用 hash 路由，#games）。
window.YANG_LINKS = [
  { id: 'home',  icon: 'home',  title: '个人页',     sub: 'im.dimpurrc.com',        href: 'https://im.dimpurrc.com/' },
  { id: 'games', icon: 'pad',   title: '游戏收藏',   sub: 'im.dimpurrc.com/#games', href: 'https://im.dimpurrc.com/#games' },
  // 晨阳の心空 blog.cheny.org 已下线 → 链 Wayback 2013 快照
  { id: 'ms',    icon: 'book',  title: '初中的博客', sub: '晨阳の心空 · 2012–13',   href: 'http://web.archive.org/web/20130417053641/http://blog.cheny.org' },
  { id: 'hs',    icon: 'nail',  title: '高中的博客', sub: 'blog.dimpurrc.com',      href: 'https://blog.dimpurrc.com/' }
];

// 封存木箱已并入上面的告示板（Dim 12-06）
window.YANG_SEALED = null;

// 隔壁农场（友情链接）
window.YANG_NEIGHBOR = { title: 'yu 的小站', sub: 'yu.dimchen.com', href: 'https://yu.dimchen.com/', tag: '隔壁农场' };
