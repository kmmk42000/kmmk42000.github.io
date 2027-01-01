// Fill in a link when the game is out in that store. A store without a link is not shown;
// while both are empty the pages say "coming soon". The demo has its own links in build.py of the game.
(() => {
  const STORES = {
    ios: '',
    android: 'https://play.google.com/store/apps/details?id=com.lazylab.AnimalIsland2048'
  };
  const LOOK = {
    ios: ['App Store', '<path fill="currentColor" d="M16.8 1c.2 2.6-2 5.2-4.5 5.1C12 3.5 14.5 1.2 16.8 1ZM21 17c-.5 1.8-2.8 6-5 6-1.4 0-2.1-.9-3.9-.9-1.7 0-2.6.9-4 .9C5 23 2 16.6 2 12.5 2 8 5 6.3 7.6 6.3c1.7 0 3.2 1.1 4.5 1.1 1.1 0 3-1.3 5-1.2 1.5 0 3.2.6 4.3 2.2-4.3 2.6-3.5 7.1-.4 8.6Z"/>'],
    android: ['Google Play', '<path fill="#4285f4" d="M2 1v22l12-11Z"/><path fill="#34a853" d="M2 1q1-1 3 0l12 7-4 5Z"/><path fill="#ea4335" d="M2 23q1 1 3 0l12-7-4-4Z"/><path fill="#fbbc04" d="m13 12 4-4 5 3q2 1 0 2l-5 3Z"/>']
  };
  const links = Object.keys(LOOK).filter(name => STORES[name]).map(name =>
    `<a class="btn" href="${STORES[name]}"><svg aria-hidden="true" viewBox="0 0 24 24">${LOOK[name][1]}</svg>${LOOK[name][0]}</a>`).join('');
  if (!links) return;
  for (const place of document.querySelectorAll('.stores')) place.innerHTML = links;
  for (const note of document.querySelectorAll('.status')) note.innerHTML = STORES.ios && STORES.android
    ? '<span class="zh">現在就可以免費下載。</span><span class="en">Out now. Free to download.</span>'
    : STORES.android
      ? '<span class="zh">Android 版現在就可以免費下載，iPhone 版準備中。</span><span class="en">Out now on Android, free to download. iPhone is on its way.</span>'
      : '<span class="zh">iPhone 版現在就可以免費下載，Android 版準備中。</span><span class="en">Out now on iPhone, free to download. Android is on its way.</span>';
})();
