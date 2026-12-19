const preview = window.NAD?.screens.get('preview');
if (preview) {
  document.querySelector('#glass').hidden = false;
  document.querySelector('#widgets').hidden = false;
  const buttons = document.querySelectorAll('button[data-glass]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      preview.set('glass', button.dataset.glass);
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
    });
  }
}
for (const player of document.querySelectorAll('video')) {
  player.addEventListener('play', () => {
    for (const other of document.querySelectorAll('video')) {
      if (other !== player) other.pause();
    }
  });
}
const size = document.querySelector('#size');

if (preview) {
  const resize = () => {
    preview.set('iconSize', Number(size.value));
    document.querySelector('output[for=size]').textContent = size.value + ' px';
  };
  size.addEventListener('input', resize);
  resize();
}
