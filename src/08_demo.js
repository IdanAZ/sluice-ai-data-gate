
/* ---------- Demo video player (modal) ---------- */
const DEMO = { secs: 87, mp4: 'video/sluice_demo.mp4', vtt: 'video/sluice_demo.vtt', poster: 'video/poster.jpg', tr: 'video/transcript.json' };
const demoT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function openDemo(opener) {
  if (document.getElementById('demoDlg')) return;
  const d = document.createElement('dialog'); d.id = 'demoDlg'; d.setAttribute('aria-labelledby', 'dvTitle');
  d.innerHTML = `<div class="wl-h"><div><h2 id="dvTitle">Watch the demo</h2><p>${DEMO.secs} seconds, recorded from this app: the live split screen, with the employee on the left and the gate working behind the scenes on the right, for a code upload and for a text with ID, card and salary, ending on the outcome screen. All data is synthetic.</p></div><button class="xbtn" id="dvX" aria-label="Close">${ic('x')}</button></div>
  <div class="dv-b"><video id="demoV" controls preload="metadata" playsinline poster="${DEMO.poster}" aria-label="Sluice demo video, ${DEMO.secs} seconds"><source src="${DEMO.mp4}" type="video/mp4"><track kind="captions" src="${DEMO.vtt}" srclang="en" label="Step descriptions (English)">Your browser can't play this video. <a href="${DEMO.mp4}">Download the MP4</a>.</video>
  <details class="dv-tr"><summary>Transcript</summary><ol id="demoTr" aria-label="Transcript, press a line to jump to it"><li class="muted">Loading…</li></ol></details></div>
  <div class="wl-f"><a class="btn" href="${DEMO.mp4}" download>${ic('dl')}Download MP4</a><span style="flex:1"></span><button class="btn pri" id="dvClose">Close</button></div>`;
  document.body.append(d);
  const v = d.querySelector('#demoV'); let url = null;
  const close = () => { v.pause(); d.close(); };
  d.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); d.remove(); (opener && opener.isConnected ? opener : document.querySelector('.tb-demo'))?.focus(); });
  d.querySelector('#dvX').onclick = close; d.querySelector('#dvClose').onclick = close;
  d.addEventListener('click', e => { if (e.target === d) close(); });
  d.showModal(); v.focus();
  // Cloudflare Pages answers Range requests with the whole file, so a streamed video can't seek.
  // Load it once into a blob URL, which is seekable, so the transcript and the scrubber can jump.
  fetch(DEMO.mp4).then(r => r.ok ? r.blob() : Promise.reject()).then(blob => {
    if (!d.isConnected || v.dataset.blob) return;
    const t = v.currentTime, playing = !v.paused; v.dataset.blob = '1'; url = URL.createObjectURL(blob); v.src = url; v.load();
    v.addEventListener('loadedmetadata', () => { if (t > 0) v.currentTime = t; if (playing) v.play().catch(() => { }); }, { once: true });
  }).catch(() => { });
  fetch(DEMO.tr).then(r => r.json()).then(j => {
    const ol = d.querySelector('#demoTr'); if (!ol) return;
    ol.innerHTML = j.cues.map(c => `<li><button type="button" class="dv-seek" data-t="${c.start}"><span class="dv-t">${demoT(c.start)}</span><span><b>${esc(c.step)}</b> ${esc(c.text)}</span></button></li>`).join('');
    ol.querySelectorAll('.dv-seek').forEach(b => b.onclick = () => { v.currentTime = +b.dataset.t + 0.05; v.play().catch(() => { }); v.focus(); });
  }).catch(() => { const ol = d.querySelector('#demoTr'); if (ol) ol.innerHTML = '<li>The transcript could not be loaded.</li>'; });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (b) { e.preventDefault(); openDemo(b); } });
