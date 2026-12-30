// The demo is a page of its own (demo.html) that waits on a cover until it is tapped.
// That tap happens inside the demo, so an iPhone lets it make sound. This file only gives it room:
// on a phone it fills the screen, on a computer it stays in the picture of the phone.
(() => {
  const root = document.documentElement;
  const box = document.getElementById('demo');
  const game = box.dataset.game; // also the name of its folder
  const close = document.getElementById('close');
  const small = matchMedia('(max-width:760px),(max-height:500px)');
  const lang = () => root.classList.contains('en') ? 'en' : 'zh';
  let frame, shown, open = false, pushed = false, waiting = false, byKey = false;

  function load() {
    const next = document.createElement('iframe');
    shown = lang();
    next.title = box.querySelector(`.${shown} img`).alt;
    next.allow = 'autoplay';
    next.src = `/${game}/demo.html?lang=` + shown;
    next.addEventListener('load', () => {
      next.contentWindow.addEventListener('demo', e => {
        const { what, ...more } = e.detail;
        gtag('event', 'demo_' + what, { ...more, game });
        if (what === 'start') show();
      });
      next.contentWindow.addEventListener('keydown', escape); // keys go to the demo while it is played
      next.classList.add('ready');
      if (waiting) { waiting = false; next.contentWindow.demoOpen(); }
    });
    if (frame) frame.remove();
    frame = next;
    box.append(frame);
  }

  function show() {
    if (open) return;
    open = true;
    root.classList.add('playing');
    close.hidden = false;
    if (small.matches) { // the back button of the phone closes the demo, not the page
      history.pushState({ demo: true }, '');
      pushed = true;
    }
    frame.focus();
  }
  function hide() {
    if (!open) return;
    open = waiting = false;
    root.classList.remove('playing');
    close.hidden = true;
    if (frame.classList.contains('ready')) frame.contentWindow.demoClose();
    frame.blur();
    if (byKey) document.getElementById('play').focus({ preventScroll: true });
    byKey = false;
    if (lang() !== shown) load();
  }
  function leave() {
    if (pushed) history.back(); // popstate hides it
    else hide();
  }

  close.addEventListener('click', e => { byKey = !e.detail; leave(); }); // a key press on the button counts no clicks
  addEventListener('popstate', () => { pushed = false; hide(); });
  function escape(e) { if (e.key === 'Escape' && open) { byKey = true; leave(); } }
  addEventListener('keydown', escape);
  function play() {
    if (open) return;
    if (!small.matches) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (frame?.classList.contains('ready')) frame.contentWindow.demoOpen();
    else { if (!frame) load(); waiting = true; show(); } // still on its way: starts as soon as it is here
  }
  document.getElementById('play').addEventListener('click', play);
  new MutationObserver(() => { if (frame && !open && lang() !== shown) load(); })
    .observe(root, { attributes: true, attributeFilter: ['class'] });

  // After the page itself, and only when the phone is near.
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    if (!frame) load();
  }, { rootMargin: '300px' });
  if (document.readyState === 'complete') near.observe(box);
  else addEventListener('load', () => near.observe(box));

  // The homepage button already said play: its link ends in #start, so nobody has to press twice.
  // The mark is taken off again, so that a reload or a shared address shows the page as usual.
  if (location.hash === '#start') {
    history.replaceState(null, '', location.pathname + location.search);
    play();
  }
})();
