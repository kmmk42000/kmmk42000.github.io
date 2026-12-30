// The film plays by itself without sound while it can be seen, and only the one in the language shown is loaded.
(() => {
  const root = document.documentElement;
  const box = document.getElementById('film');
  const video = box.querySelector('video');
  const files = `/${box.dataset.game}/video/intro-`;
  const sound = document.getElementById('film-sound');
  const lang = () => root.classList.contains('en') ? 'en' : 'zh';
  let shown, seen = false;
  // Stopped by hand, at its end, or never started because the visitor asked for less motion or less data.
  let held = matchMedia('(prefers-reduced-motion:reduce)').matches || !!navigator.connection?.saveData;

  function pick() {
    if (shown === lang()) return;
    shown = lang();
    video.poster = files + shown + '.webp';
    video.src = files + shown + '.mp4'; // nothing is fetched before it plays: preload="none"
  }
  function sync() {
    const demo = root.classList.contains('playing');
    if (seen && !held && !demo && !document.hidden) video.play().catch(() => {}); // refused, say to save power: the button stays
    else video.pause();
  }

  box.querySelector('button').addEventListener('click', () => { held = !video.paused; sync(); });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted) { held = false; sync(); }
  });
  video.addEventListener('volumechange', () => sound.classList.toggle('on', !video.muted));
  video.addEventListener('ended', () => { held = true; });
  for (const type of ['play', 'pause', 'ended', 'emptied']) video.addEventListener(type, () => box.classList.toggle('on', !video.paused));
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(() => { if (shown) { pick(); sync(); } }) // another language, or the demo opens or closes
    .observe(root, { attributes: true, attributeFilter: ['class'] });

  const near = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { near.disconnect(); pick(); }
  }, { rootMargin: '600px' });
  near.observe(box);
  new IntersectionObserver(entries => {
    seen = entries.at(-1).intersectionRatio >= .5; // a quick scroll reports several at once: the last one counts
    if (seen) pick();
    sync();
  }, { threshold: [0, .5] }).observe(box);
})();
