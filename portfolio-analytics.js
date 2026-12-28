// The Google tag supplies page_view. Track only additional portfolio actions.
(() => {
  if (window.rikkTrack) return;
  const send = window.rikkTrack = (event, values) => {
    window.gtag?.('event', event, { ...values, send_to: 'G-825GZ3ZP93' });
  };
  const slug = video => new URL(video.currentSrc || video.src).pathname.split('/').pop().replace(/\.mp4$/i, '');
  const film = document.querySelector('main video[src]');
  if (film) send('project_view', {project_id:slug(film), project_type:'Film',
    project_name:document.querySelector('h1')?.textContent.trim()});

  document.addEventListener('click', event => {
    const target = event.target.closest('a[href^="mailto:"], #copy, a[href="#contact"]');
    if (!target) return;
    const method = target.id === 'copy' ? 'copy_button' :
      target.hash === '#contact' ? 'contact_section' : 'email_link';
    send('contact_click', {method});
  }, true);

  // Delegation covers both permanent film pages and dynamically opened players.
  const plays = new WeakMap();
  document.addEventListener('playing', ({target:v}) => {
    if (!(v instanceof HTMLVideoElement) || plays.has(v)) return;
    plays.set(v, new Set());
    send('video_start', {video_title:slug(v), video_provider:'html5'});
  }, true);
  document.addEventListener('timeupdate', ({target:v}) => {
    const seen = plays.get(v);
    if (!seen || v.seeking || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const position = v.currentTime / v.duration * 100;
    for (const percent of [25,50,75]) {
      if (position < percent || seen.has(percent)) continue;
      seen.add(percent);
      // A seek past a milestone should not count as watching it.
      if (position - percent < 5) send('video_progress',
        {video_title:slug(v), video_provider:'html5', video_percent:percent});
    }
  }, true);
  document.addEventListener('ended', ({target:v}) => {
    if (plays.delete(v)) send('video_complete',
      {video_title:slug(v), video_provider:'html5', video_percent:100});
  }, true);
})();
