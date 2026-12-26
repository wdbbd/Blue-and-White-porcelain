/* ============================================================
   站点配置· 【全站唯一改导航的地方】
   ------------------------------------------------------------
   要增删导航栏目 / 改名字 → 只改这个文件。
   页面本身不用动。所有页面会自动读取这里。
   ============================================================ */

window.SITE = {
  name: '瓷光集·数字瓷意馆',
  sub: 'Blue & White',
  tagline: '千年青花·一页之间',

  // 入口相对于 web 根目录；深层展厅和本地文件使用相同的目录表。
  nav: [
    { id: 'home',    text: '纸上窑火',    en: 'Home', href: 'index.html' },
    { id: 'gallery', text: '制瓷工艺',    en: 'The Craft', href: 'modules/gallery/index.html?v=porcelain29' },
    { id: 'ai',      text: 'AI 制瓷工坊', en: 'AI Atelier', href: 'modules/ai/index.html' },
    { id: 'hall',    text: '云游展馆',    en: 'Exhibitions', href: 'modules/exhibitions/index.html' },
    { id: 'library', text: '青花纹样库',  en: 'Patterns', href: 'modules/library/index.html?view=patterns#filters' },
  ],

  foot: {
    line1: '瓷光集·数字瓷意馆',
    line2: '基于项目所收集的 416 件实物图像与13 部影像文献整理而成',
  },
};