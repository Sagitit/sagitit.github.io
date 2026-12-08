for (const demo of document.querySelectorAll('[data-demo]')) {
  const button = demo.querySelector('.demo-toggle');
  const label = button.querySelector('[data-play-label]');
  const title = demo.querySelector('h2').textContent;
  const media = demo.querySelector('img[data-animation]');
  const original = demo.querySelector('.demo-original');
  const feedback = demo.querySelector('.demo-status');
  const poster = media.getAttribute('src');
  let pending = false;
  let playing = false;

  function setPlaying(value) {
    playing = value;
    button.classList.toggle('is-playing', value);
    label.textContent = value ? 'Stop' : 'Play';
    button.setAttribute('aria-label', `${value ? 'Stop' : 'Play'} ${title} demo`);
  }

  setPlaying(false);
  button.hidden = false;
  original.hidden = true;
  button.addEventListener('click', () => {
    if (pending) return;
    if (playing) {
      media.src = poster;
      setPlaying(false);
      return;
    }

    pending = true;
    label.textContent = 'Loading…';
    button.setAttribute('aria-busy', 'true');
    feedback.textContent = '';
    original.hidden = true;
    const animation = new Image();
    animation.onload = () => {
      pending = false;
      button.removeAttribute('aria-busy');
      media.src = animation.src;
      setPlaying(true);
    };
    animation.onerror = () => {
      pending = false;
      button.removeAttribute('aria-busy');
      setPlaying(false);
      feedback.textContent = 'The demo could not load.';
      original.hidden = false;
    };
    animation.src = media.dataset.animation;
  });
}
