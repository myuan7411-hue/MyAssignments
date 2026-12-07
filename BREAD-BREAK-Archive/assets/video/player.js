(() => {
  const video = document.querySelector('#experience video');
  const playlist = 'assets/video/original/index.m3u8';
  async function loadOriginalFile() {
    const response = await fetch(playlist);
    if (!response.ok) throw new Error('Playlist unavailable');
    const manifest = await response.text();
    const init = manifest.match(/#EXT-X-MAP:URI="([^"]+)"/)[1];
    const parts = [init, ...manifest.split(/\r?\n/).filter(line => line.endsWith('.m4s'))];
    const chunks = [];
    for (const part of parts) {
      const response = await fetch(new URL(part, new URL(playlist, document.baseURI)));
      if (!response.ok) throw new Error('Video segment unavailable');
      chunks.push(await response.blob());
    }
    video.src = URL.createObjectURL(new Blob(chunks, {type: 'video/mp4'}));
  }
  function fallback() {
    loadOriginalFile().catch(() => { video.src = 'assets/video/user-experience.mp4'; });
  }
  function load() {
    if (window.Hls && Hls.isSupported()) {
      const player = new Hls({maxBufferLength: 20});
      player.on(Hls.Events.ERROR, (_, error) => {
        if (error.fatal) {
          player.destroy();
          fallback();
        }
      });
      player.loadSource(playlist);
      player.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = playlist;
    } else {
      fallback();
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, {rootMargin: '600px'});
    observer.observe(video);
  } else {
    load();
  }
})();
