// Small, anonymous batches. No user key, exact URL, voice, or syllable leaves the app.
export const endpoint = 'https://chakra-lotus-web.vercel.app/api/count';
export const categories = ['loads','pronunciation','chants','other'];

export function classify(target) {
  if (target.closest('#start-chant')) return 'chants';
  if (target.closest('#listen,#echo,#journey,#next-sound,#back-sound,#tray button,body[data-section="learn"] [data-petal]')) return 'pronunciation';
  return 'other';
}

export function track(page, send) {
  let counts = {loads:1, pronunciation:0, chants:0, other:0};
  let timer;
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!Object.values(counts).some(Boolean)) return;
    send(counts);
    counts = {loads:0, pronunciation:0, chants:0, other:0};
  }
  function schedule() {
    if (!timer) timer = setTimeout(flush, 12000);
  }
  page.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const key = classify(event.target);
    if (++counts[key] === 50) flush();
    else schedule();
  }, true);
  page.addEventListener('visibilitychange', () => { if (page.hidden) flush(); });
  page.defaultView.addEventListener('pagehide', flush);
  schedule();
}

if (typeof window !== 'undefined' &&
    (location.origin === new URL(endpoint).origin ||
     (location.origin === 'https://babladiabhishek.github.io' && location.pathname.startsWith('/chakra-lotus-web/'))) &&
    navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  track(document, counts => {
    fetch(endpoint, {
      method:'POST', body:JSON.stringify(counts), credentials:'omit',
      referrerPolicy:'no-referrer', keepalive:true
    }).catch(()=>{}); // A blocked request must never interrupt a session.
  });
}
