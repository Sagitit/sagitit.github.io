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
  let autoplayAllowed = true;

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
      autoplayAllowed = false;
      stop();
      feedback.textContent = 'The demo could not load.';
      original.hidden = false;
    };
    animation.src = media.dataset.animation;
  }

  setPlaying(false);
  button.hidden = false;
  original.hidden = true;
  button.addEventListener('click', () => {
    autoplayAllowed = !playing;
    if (playing) stop();
    else play();
  });

  if (typeof IntersectionObserver === 'function') {
    const visibleFraction = .25;
    const observer = new IntersectionObserver(entries => {
      const {intersectionRatio} = entries[entries.length - 1];
      if (intersectionRatio === 0) {
        if (playing) stop();
      } else if (intersectionRatio >= visibleFraction && autoplayAllowed && !reducedMotion.matches) {
        play();
      }
    }, {threshold: [0, visibleFraction]});
    observer.observe(media);
  }
}
