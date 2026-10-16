/* Crew run cycles. Each player card is one still sprite, so the run is built
   from it: legs split left/right and lift in turn, the body bobs on each
   stride. Frames are baked once per sprite and cached. */
(function () {
  const N = 8, cache = {};
  const src = p => (window.LZ_INLINE_ASSETS && window.LZ_INLINE_ASSETS[p]) || p;
  const load = p => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src(p); });

  function trim(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, w, h), d = id.data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
      const i = (y * w + xx) * 4;
      if (d[i + 3] < 200) { d[i + 3] = 0; continue; }   // drops soft fringe
      d[i + 3] = 255;
      if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    /* Floor shadows: grey pixels in the bottom 30% of the figure that connect to
       the background through other grey pixels. Flood-fill them out. */
    const grey = i => { const mx = Math.max(d[i], d[i+1], d[i+2]), mn = Math.min(d[i], d[i+1], d[i+2]); return d[i+3] && mx - mn < 24 && mx > 90; };
    const lim = y0 + (y1 - y0) * 0.7, st = [], seen = new Uint8Array(w * h);
    for (let y = Math.ceil(lim); y <= y1; y++) for (let xx = 0; xx < w; xx++) {
      const p = y * w + xx; if (!grey(p * 4)) continue;
      const nb = [p - 1, p + 1, p - w, p + w];
      if ((xx === 0 || xx === w - 1 || y === h - 1) || nb.some(q => q >= 0 && q < w * h && !d[q * 4 + 3])) { st.push(p); seen[p] = 1; }
    }
    while (st.length) {
      const p = st.pop(); d[p * 4 + 3] = 0;
      const px = p % w, py = (p / w) | 0;
      for (const q of [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < 0 || q >= w * h || seen[q] || ((q / w) | 0) < lim) continue;
        if (grey(q * 4)) { seen[q] = 1; st.push(q); }
      }
    }
    x0 = w; y0 = h; x1 = -1; y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (d[(y * w + xx) * 4 + 3]) {
      if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    x.putImageData(id, 0, 0);
    const t = document.createElement('canvas'); t.width = x1 - x0 + 1; t.height = y1 - y0 + 1;
    t.getContext('2d').drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
    return t;
  }

  /* Every frame is the same fixed square, figure standing bottom-centre,
     so all crew cards share one box whatever the source sprite's shape. */
  function bake(t, SZ) {
    const tw = t.width, th = t.height;
    const s = Math.min(SZ * 0.84 / th, SZ * 0.9 / tw);
    const fw = tw * s, fh = th * s;
    const ox = (SZ - fw) / 2, oy = SZ - fh - SZ * 0.04;
    const legY = Math.round(th * 0.66), half = Math.round(tw / 2);
    const out = [];
    for (let i = 0; i < N; i++) {
      const ph = i / N * Math.PI * 2, sn = Math.sin(ph);
      const bob = -Math.abs(Math.cos(ph)) * fh * 0.045;
      const c = document.createElement('canvas'); c.width = SZ; c.height = SZ;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const leg = (sx, sw, lift, dx) => x.drawImage(t, sx, legY - 2, sw, th - legY + 2,
        ox + sx * s + dx, oy + (legY - 2) * s - lift + bob * 0.3, sw * s, (th - legY + 2) * s);
      leg(0, half, Math.max(0, sn) * fh * 0.075, sn * fh * 0.05);
      leg(half, tw - half, Math.max(0, -sn) * fh * 0.075, -sn * fh * 0.05);
      x.drawImage(t, 0, 0, tw, legY + 2, ox, oy + bob, fw, (legY + 2) * s);
      out.push(c);
    }
    return { frames: out, urls: out.map(c => c.toDataURL()), w: SZ, h: SZ, fh };
  }

  function get(path, H) {
    const k = path + '@' + (H || 128);
    if (!cache[k]) cache[k] = load(path).then(i => bake(trim(i), H || 128));
    return cache[k];
  }

  /* <CrewRunner src running alt /> — still sprite when idle, run cycle when running */
  function CrewRunner({ src: p, running, alt, className, style }) {
    const [run, setRun] = React.useState(null);
    const [f, setF] = React.useState(0);
    React.useEffect(() => { let on = true; get(p).then(r => on && setRun(r)).catch(() => {}); return () => { on = false; }; }, [p]);
    React.useEffect(() => {
      if (!running || !run) return;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const id = setInterval(() => setF(v => (v + 1) % N), 85);
      return () => clearInterval(id);
    }, [running, run]);
    const url = run ? run.urls[running ? f : 0] : src(p);
    return React.createElement('img', { src: url, alt: alt || '', className: (className || '') + (running ? ' running' : ''), style, draggable: false });
  }

  window.LZRun = { get, N };
  window.CrewRunner = CrewRunner;
})();
