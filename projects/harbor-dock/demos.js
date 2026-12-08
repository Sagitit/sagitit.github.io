const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const demo of document.querySelectorAll('[data-demo]')) {
  const button = demo.querySelector('.demo-toggle');
  const label = button.querySelector('[data-play-label]');
  const title = demo.querySelector('h2').textContent;
  const media = demo.querySelector('img[data-animation]');
  const original = demo.querySelector('.demo-original');
  const feedback = demo.querySelector('.demo-status');
  const poster = media.getAttribute('src');
  let pendingAnimation = null;
  let playing = false;
  let observer;

  function setPlaying(value) {
    playing = value;
    button.classList.toggle('is-playing', value);
    label.textContent = value ? 'Stop' : 'Play';
    button.setAttribute('aria-label', `${value ? 'Stop' : 'Play'} ${title} demo`);
  }

  function stop() {
    pendingAnimation = null;
    media.src = poster;
    button.removeAttribute('aria-busy');
    setPlaying(false);
  }

  function play() {
    if (playing) return;
    setPlaying(true);
    button.setAttribute('aria-busy', 'true');
    feedback.textContent = '';
    original.hidden = true;
    const animation = new Image();
    pendingAnimation = animation;
    animation.onload = () => {
      if (pendingAnimation !== animation) return;
      pendingAnimation = null;
      button.removeAttribute('aria-busy');
      media.src = animation.src;
    };
    animation.onerror = () => {
      if (pendingAnimation !== animation) return;
      stop();
      feedback.textContent = 'The demo could not load.';
      original.hidden = false;
    };
    animation.src = media.dataset.animation;
  }

  function cancelAutoplay() {
    observer?.disconnect();
    observer = undefined;
  }

  setPlaying(false);
  button.hidden = false;
  original.hidden = true;
  button.addEventListener('click', () => {
    cancelAutoplay();
    if (playing) stop();
    else play();
  });

  if (typeof IntersectionObserver === 'function' && !reducedMotion.matches) {
    // Start once a meaningful part of the demo is visible. Manual controls take over from there.
    const visibleFraction = .25;
    observer = new IntersectionObserver(entries => {
      if (!observer || !entries.some(entry => entry.intersectionRatio >= visibleFraction)) return;
      cancelAutoplay();
      if (!reducedMotion.matches) play();
    }, {threshold: visibleFraction});
    observer.observe(media);
  }
}
