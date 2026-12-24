// Count only fixed page and action codes. Never send a location, query or replay.
(() => {
  if (location.origin !== 'https://byebyebryan.com' || window.top !== window ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  const path = location.pathname.replace(/\/index\.html$/, '/');
  const watch = path === '/watch/';
  if (!watch && path !== '/') return;
  const actions = watch
    ? ['watch-install', 'watch-art']
    : ['to-yupu', 'to-board', 'to-game', 'to-watch', 'to-dev', 'to-ocean', 'to-github'];

  function count(code) {
    try {
      fetch('https://yupu-events.byebyebryan.com/api/event', {
        method: 'POST', body: code, keepalive: true, credentials: 'omit',
        referrerPolicy: 'no-referrer', redirect: 'error',
      }).catch(() => {});
    } catch { /* Navigation and controls work without statistics. */ }
  }

  function start() {
    // The book can distinguish this site from a direct visit. Never forward a
    // path, query or fragment, or override the default for any other link.
    if (!watch) {
      for (const link of document.querySelectorAll('a[data-count="to-yupu"]')) {
        if (link.href === 'https://yupu.byebyebryan.com/') link.referrerPolicy = 'strict-origin';
      }
    }
    count(watch ? 'watch' : 'root');
    document.addEventListener('click', event => {
      if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return;
      const code = event.target.closest('a[data-count]')?.dataset.count;
      if (actions.includes(code)) count(code);
    });
    if (watch) {
      let tried = false;
      function trial(event) {
        if (tried || !event.isTrusted || event.defaultPrevented) return;
        tried = true;
        count('try-watch');
      }
      document.getElementById('replay')?.addEventListener('click', trial);
      document.querySelector('.weather')?.addEventListener('change', trial);
    }
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true });
  else start();
})();
