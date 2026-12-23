// Keep the original pictures and links in place. Only one card can move.
(() => {
  const cards = [...document.querySelectorAll('[data-preview]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  const seen = new Set();
  let current;
  let timer;

  function stop() {
    clearTimeout(timer);
    if (!current) return;
    const { card, layer } = current;
    current = null;
    card.classList.remove('previewing');
    if (layer instanceof HTMLVideoElement) {
      layer.pause();
      layer.removeAttribute('src');
      layer.load();
    }
    layer?.remove();
  }

  function play(card, input) {
    if (reduced.matches || document.hidden) return;
    const preview = { card, input };
    current = preview;
    const once = input === 'scroll';

    function finish() {
      if (current === preview) stop();
    }

    function started(duration) {
      if (!once || current !== preview) return;
      seen.add(card);
      if (duration) timer = setTimeout(finish, duration);
    }

    if (card.dataset.preview === 'board') {
      card.classList.add('previewing');
      started(1800);
      return;
    }

    const ocean = card.dataset.preview === 'ocean';
    const layer = document.createElement(ocean ? 'video' : 'img');
    preview.layer = layer;
    layer.className = 'motion-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.onerror = finish;
    if (ocean) {
      const poster = card.querySelector('img');
      layer.poster = poster.src;
      layer.muted = true;
      layer.playsInline = true;
      layer.disablePictureInPicture = true;
      layer.onplaying = () => started();
      if (once) {
        layer.onended = () => {
          // Ease back from moonlight to the static sunset on touch screens.
          layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' })
            .onfinish = finish;
        };
      }
      layer.src = 'assets/ocean-sunset.mp4';
      poster.after(layer);
      layer.play().catch(finish);
    } else {
      layer.alt = '';
      layer.onload = () => {
        if (current !== preview) return;
        card.querySelector('.face').append(layer);
        started(3000); // One full weather cycle, including the resting frame.
      };
      layer.src = 'assets/raster90-preview.gif';
    }
  }

  for (const card of cards) {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || event.buttons) return;
      stop();
      timer = setTimeout(() => play(card, 'hover'), 120);
    });
    card.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && (!current || current.input === 'hover')) stop();
    });
    card.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible') || current?.card === card) return;
      stop();
      play(card, 'keyboard');
    });
    card.addEventListener('focusout', event => {
      if (current?.input === 'keyboard' && !card.contains(event.relatedTarget)) stop();
    });
  }

  function playNearest() {
    const remaining = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY);
    let distance = Math.min(innerHeight * .18, 140);
    let nearest;
    for (const card of cards) {
      if (seen.has(card)) continue;
      const { top, height } = card.getBoundingClientRect();
      // At the foot of the page the ocean cannot always reach the centre.
      const offset = Math.abs(Math.min(top + height / 2 - innerHeight / 2, remaining));
      if (offset < distance) {
        nearest = card;
        distance = offset;
      }
    }
    if (nearest) play(nearest, 'scroll');
  }

  window.addEventListener('scroll', () => {
    if (!touch.matches || reduced.matches || current?.input === 'keyboard') return;
    stop();
    if (scrollY > 0) timer = setTimeout(playNearest, 350);
  }, { passive: true });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stop();
  });
  document.addEventListener('visibilitychange', stop);
  window.addEventListener('pagehide', stop);
  reduced.addEventListener('change', stop);
  touch.addEventListener('change', stop);
})();
