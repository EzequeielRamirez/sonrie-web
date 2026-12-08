/* Música de fondo: solo se carga en la página de la historia */
(() => {
  const music = document.querySelector('#music');
  const btn = document.querySelector('.sound');
  const gate = document.querySelector('.gate');
  const video = document.querySelector('.film video');
  let fade, resume = false;
  const play = () => {
    music.volume = 0;
    music.play().then(() => {
      btn.setAttribute('aria-pressed', true);
      clearInterval(fade);
      fade = setInterval(() => {
        music.volume = Math.min(music.volume + 0.02, 0.45);
        if (music.volume >= 0.45) clearInterval(fade);
      }, 90);
    }).catch(() => btn.setAttribute('aria-pressed', false));
  };
  const pause = () => { clearInterval(fade); music.pause(); btn.setAttribute('aria-pressed', false); };
  document.documentElement.style.overflow = 'hidden';
  gate.querySelectorAll('[data-music]').forEach(b => b.addEventListener('click', () => {
    gate.classList.add('off');
    document.documentElement.style.overflow = '';
    if (b.dataset.music === 'on') play();
  }));
  gate.querySelector('button').focus();
  btn.addEventListener('click', () => (music.paused ? play() : pause()));
  video.addEventListener('play', () => { resume = !music.paused; pause(); });
  ['pause', 'ended'].forEach(ev => video.addEventListener(ev, () => { if (resume) play(); resume = false; }));
})();
