import { isRude } from './profanity.js';
import { track } from './track.js';

/* Bamboo Hop: Flappy-style runner. Canvas at a fixed logical size, scaled by CSS
   (900x440; on phones the full-screen view swaps in a portrait size, see setView).
   Physics run off the wall clock (dt), so speed is identical at 30fps or 144Hz.
   The drawing code below is unchanged from the original game. */

const BR_LAND_W = 900,
  BR_LAND_H = 440;
let BR_W = BR_LAND_W,
  BR_H = BR_LAND_H;
const BR_GRAV = 0.197,
  BR_FLAP = -7.0,
  BR_SPEED = 4.05;
const BR_TERMINAL = 7.8; /* capped fall speed keeps it recoverable */
const BR_GAP_MAX = 210,
  BR_GAP_MIN = 150;
const BR_PANDA = 56;
const BR_HIT = 0.30; /* forgiving hitbox vs the drawn sprite */
const BR_GRACE = 80; /* frames before the first stalk appears */
const BR_BEST_KEY = 'lz-bamboo-best';
const BR_SHRINK_EVERY = 3; /* gummies per size-down */
const BR_SHRINK_SIZE = 0.58; /* size while shrunk */
const BR_SHRINK_MS = 5000; /* how long it lasts */
const BR_GOLD_CHANCE = 0.025; /* rare gold panda face */
const BR_GOLD_MS = 5000; /* invincibility duration */

/* ===== TEST MODE =====
   true  = panda cannot die on bamboo (floor/ceiling still stop you)
   false = normal game
   SET THIS BACK TO false BEFORE YOU DEPLOY. */
const BR_TEST_INVINCIBLE = false;

/* ---------------------------------------------------------------
   Sky stages — a new realm every 10 gaps, each grander than the last.
   Crossfades as you approach the next threshold.
   --------------------------------------------------------------- */
const BR_STAGES = [{
  at: 0,
  name: 'BAMBOO FOREST',
  sky: [['#1d2a14', 0], ['#3f5526', 0.5], ['#7d8f4a', 1]],
  stalk: ['#2f5a17', '#4e8a24', '#5f9e2c', '#24460f'],
  deco: 'forest'
}, {
  at: 10,
  name: 'OPEN SKY',
  sky: [['#2f7fc4', 0], ['#69b6e4', 0.55], ['#cbe8f7', 1]],
  stalk: ['#3c6d1c', '#69a532', '#7bbd3f', '#2d5313'],
  deco: 'sky'
}, {
  at: 20,
  name: 'STRATOSPHERE',
  sky: [['#07123a', 0], ['#1b4f9c', 0.55], ['#7fb9e0', 1]],
  stalk: ['#4e8a24', '#7bbd3f', '#8fd34d', '#3d6e1b'],
  deco: 'strato'
}, {
  at: 30,
  name: 'LOW ORBIT',
  sky: [['#01010a', 0], ['#040a22', 0.6], ['#0a1f4a', 1]],
  stalk: ['#4a8422', '#7bbd3f', '#a8dd6e', '#2c5516'],
  deco: 'orbit'
}, {
  at: 40,
  name: 'PAST THE MOON',
  sky: [['#000005', 0], ['#06060f', 0.6], ['#11131f', 1]],
  stalk: ['#5b7f4a', '#9dc27f', '#cfe3b6', '#3a5730'],
  deco: 'moon'
}, {
  at: 50,
  name: 'TOWARDS MARS',
  sky: [['#0a0306', 0], ['#2a0a0c', 0.55], ['#5e1a12', 1]],
  stalk: ['#7a5a2a', '#b98c3e', '#d9b268', '#4e3718'],
  deco: 'mars'
}, {
  at: 60,
  name: 'THE UNIVERSE',
  sky: [['#03000c', 0], ['#14063a', 0.5], ['#33106b', 1]],
  stalk: ['#3f2a7a', '#7b52d6', '#b79bf5', '#2a1a52'],
  deco: 'universe'
}, {
  at: 70,
  name: 'GOD WORLD',
  sky: [['#3d2a05', 0], ['#c48a1a', 0.45], ['#fff4cf', 1]],
  stalk: ['#b98c3e', '#ecd07a', '#fff4cf', '#8a6320'],
  deco: 'god'
}];
function brLerp(a, b, t) {
  return a + (b - a) * t;
}
function brHexMix(h1, h2, t) {
  const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [r1, g1, b1] = p(h1),
    [r2, g2, b2] = p(h2);
  return 'rgb(' + Math.round(brLerp(r1, r2, t)) + ',' + Math.round(brLerp(g1, g2, t)) + ',' + Math.round(brLerp(b1, b2, t)) + ')';
}
function drawSky(ctx, stage, next, t, frame, zenHead) {
  const A = BR_STAGES[stage],
    B = BR_STAGES[next];
  const grad = ctx.createLinearGradient(0, 0, 0, BR_H);
  for (let i = 0; i < A.sky.length; i++) {
    grad.addColorStop(A.sky[i][1], brHexMix(A.sky[i][0], B.sky[i][0], t));
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BR_W, BR_H);
  const deco = t > 0.5 ? B.deco : A.deco;
  const F = frame;

  /* ---- shared helpers ---- */
  const stars = (n, alpha, seedOff) => {
    ctx.fillStyle = '#fcfcfc';
    for (let i = 0; i < n; i++) {
      const j = i + (seedOff || 0);
      const x = j * 197 % BR_W,
        y = j * 83 % BR_H;
      ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(F * 0.028 + j))) * alpha;
      const sz = j % 11 === 0 ? 3 : j % 4 === 0 ? 2 : 1;
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalAlpha = 1;
  };
  const orb = (cx, cy, r, inner, outer) => {
    const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 3);
    g.addColorStop(0, inner);
    g.addColorStop(0.32, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
  };
  const rays = (cx, cy, count, len, col, spin) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(F * spin);
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      ctx.rotate(Math.PI * 2 / count);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, -14);
      ctx.lineTo(len, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  const clouds = (n, col, yBase, speed, scale) => {
    ctx.fillStyle = col;
    const span = BR_W + 620;
    for (let i = 0; i < n; i++) {
      const cw = (170 + i % 3 * 130) * scale;
      const cx = (i * 290 - F * speed % span + span) % span - 310;
      const cy = yBase + i * 47 % 130;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw * 0.5, 26 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.28, cy - 15 * scale, cw * 0.33, 21 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cw * 0.3, cy - 8 * scale, cw * 0.27, 18 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  /* Curved planet limb across the bottom of frame */
  const limb = (cy, r, fill, atmo) => {
    const g = ctx.createRadialGradient(BR_W / 2, cy, r * 0.82, BR_W / 2, cy, r * 1.16);
    g.addColorStop(0, atmo);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(BR_W / 2, cy, r * 1.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(BR_W / 2, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  if (deco === 'forest') {
    /* distant bamboo thicket, three depths */
    for (let L = 0; L < 3; L++) {
      ctx.fillStyle = 'rgba(12,26,8,' + (0.5 - L * 0.14) + ')';
      const span = BR_W + 130;
      for (let i = 0; i < 22; i++) {
        const sx = (i * 58 + L * 23 - F * (0.18 + L * 0.12) % span + span) % span - 65;
        const sw = 9 + i % 3 * 5 - L * 2;
        ctx.fillRect(sx, BR_H * (0.1 + L * 0.05), sw, BR_H);
      }
    }
    /* sun shafts through the canopy */
    for (let i = 0; i < 5; i++) {
      const g = ctx.createLinearGradient(0, 0, 210, BR_H);
      g.addColorStop(0, 'rgba(255,240,180,.16)');
      g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(120 + i * 180 + Math.sin(F * 0.006 + i) * 16, -40);
      ctx.rotate(0.26);
      ctx.fillRect(0, 0, 52, BR_H * 1.5);
      ctx.restore();
    }
    /* ground mist */
    const mg = ctx.createLinearGradient(0, BR_H * 0.66, 0, BR_H);
    mg.addColorStop(0, 'rgba(198,232,154,0)');
    mg.addColorStop(1, 'rgba(198,232,154,.28)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, BR_H * 0.66, BR_W, BR_H * 0.34);
    /* fireflies */
    for (let i = 0; i < 16; i++) {
      const fx = (i * 163 - F * 0.5 % BR_W + BR_W * 2) % BR_W;
      const fy = 90 + i * 71 % (BR_H - 150) + Math.sin(F * 0.03 + i) * 22;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(F * 0.06 + i * 1.7));
      ctx.fillStyle = '#fca41b';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (deco === 'sky') {
    orb(BR_W * 0.8, 70, 40, 'rgba(255,248,214,.9)', 'rgba(255,232,150,.32)');
    ctx.fillStyle = 'rgba(255,252,232,.98)';
    ctx.beginPath();
    ctx.arc(BR_W * 0.8, 70, 38, 0, Math.PI * 2);
    ctx.fill();
    clouds(6, 'rgba(252,252,252,.85)', 200, 0.5, 1);
    clouds(5, 'rgba(252,252,252,.5)', 60, 0.28, 0.75);
    /* bird flock */
    ctx.strokeStyle = 'rgba(28,38,52,.5)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const bx = (i * 150 - F * 1.4 % (BR_W + 260) + BR_W + 260) % (BR_W + 260) - 130;
      const by = 108 + i * 41 % 110;
      const wv = 7 + Math.sin(F * 0.17 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by);
      ctx.lineTo(bx, by - wv);
      ctx.lineTo(bx + 10, by);
      ctx.stroke();
    }
  } else if (deco === 'strato') {
    stars(46, 0.7, 0);
    /* thin high cirrus */
    ctx.fillStyle = 'rgba(232,244,255,.22)';
    for (let i = 0; i < 9; i++) {
      const cx = (i * 190 - F * 0.9 % (BR_W + 420) + BR_W + 420) % (BR_W + 420) - 210;
      const cy = 150 + i * 63 % 190;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 140 + i % 3 * 60, 5, 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    /* the curve of the Earth appearing below */
    limb(BR_H + 330, 430, '#2f6ea8', 'rgba(140,206,255,.4)');
    const hz = ctx.createLinearGradient(0, BR_H - 130, 0, BR_H);
    hz.addColorStop(0, 'rgba(140,206,255,0)');
    hz.addColorStop(1, 'rgba(190,228,255,.35)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, BR_H - 130, BR_W, 130);
  } else if (deco === 'orbit') {
    stars(110, 1, 0);
    /* Earth below, terminator and atmosphere */
    limb(BR_H + 250, 400, '#123f7a', 'rgba(90,170,255,.5)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(BR_W / 2, BR_H + 250, 400, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(72,140,72,.55)';
    for (let i = 0; i < 7; i++) {
      const lx = BR_W * 0.12 + (i * 190 - F * 0.35 % 1400 + 1400) % 1400 - 200;
      ctx.beginPath();
      ctx.ellipse(lx, BR_H - 26 + i % 3 * 20, 90 + i % 4 * 46, 24, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(252,252,252,.4)';
    for (let i = 0; i < 6; i++) {
      const cx2 = (i * 240 - F * 0.5 % 1500 + 1500) % 1500 - 260;
      ctx.beginPath();
      ctx.ellipse(cx2, BR_H - 10 + i % 2 * 22, 120, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    /* satellite drifting past */
    const sx = F * 0.6 % (BR_W + 300) - 150;
    ctx.save();
    ctx.translate(sx, 96 + Math.sin(F * 0.01) * 22);
    ctx.rotate(0.3);
    ctx.fillStyle = '#c9c7d6';
    ctx.fillRect(-9, -7, 18, 14);
    ctx.fillStyle = '#6633fb';
    ctx.fillRect(-34, -5, 22, 10);
    ctx.fillRect(12, -5, 22, 10);
    ctx.restore();
  } else if (deco === 'moon') {
    stars(150, 1, 0);
    /* the Moon, huge, sweeping past on the left */
    const mx = BR_W * 0.2,
      my = BR_H * 0.52,
      mr = 210;
    orb(mx, my, mr * 0.7, 'rgba(240,240,248,.18)', 'rgba(190,196,214,.07)');
    ctx.fillStyle = '#b8bccb';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    /* craters, deterministic */
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39,
        rr = i % 5 * 0.19 + 0.12;
      const cx = mx + Math.cos(a) * mr * rr * 2.6;
      const cy = my + Math.sin(a) * mr * rr * 2.6;
      const cr = 9 + i % 6 * 8;
      ctx.fillStyle = 'rgba(126,131,150,.75)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(214,218,232,.45)';
      ctx.beginPath();
      ctx.arc(cx - cr * 0.2, cy - cr * 0.24, cr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    /* shadowed limb */
    const sh = ctx.createLinearGradient(mx - mr, 0, mx + mr, 0);
    sh.addColorStop(0, 'rgba(6,6,14,0)');
    sh.addColorStop(0.62, 'rgba(6,6,14,.1)');
    sh.addColorStop(1, 'rgba(6,6,14,.82)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sh;
    ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    ctx.restore();
    /* Earth, small and distant */
    ctx.fillStyle = '#2f6ea8';
    ctx.beginPath();
    ctx.arc(BR_W * 0.88, 74, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(72,140,72,.8)';
    ctx.beginPath();
    ctx.arc(BR_W * 0.88 - 4, 70, 7, 0, Math.PI * 2);
    ctx.fill();
    orb(BR_W * 0.88, 74, 15, 'rgba(140,206,255,.3)', 'rgba(140,206,255,.1)');
  } else if (deco === 'mars') {
    stars(120, 0.9, 5);
    /* Mars ahead, growing, dust-hazed */
    const pr2 = 150 + Math.sin(F * 0.004) * 8;
    const px2 = BR_W * 0.74,
      py2 = BR_H * 0.44;
    orb(px2, py2, pr2 * 0.8, 'rgba(255,120,60,.22)', 'rgba(200,60,30,.1)');
    ctx.fillStyle = '#c1502a';
    ctx.beginPath();
    ctx.arc(px2, py2, pr2, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(px2, py2, pr2, 0, Math.PI * 2);
    ctx.clip();
    /* darker maria bands + polar cap */
    ctx.fillStyle = 'rgba(122,44,20,.6)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(px2 - 40 + i * 34, py2 - 60 + i * 38, 80, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(252,252,252,.72)';
    ctx.beginPath();
    ctx.ellipse(px2, py2 - pr2 * 0.88, pr2 * 0.42, pr2 * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    const sh2 = ctx.createLinearGradient(px2 - pr2, 0, px2 + pr2, 0);
    sh2.addColorStop(0, 'rgba(10,3,6,.55)');
    sh2.addColorStop(0.5, 'rgba(10,3,6,0)');
    ctx.fillStyle = sh2;
    ctx.fillRect(px2 - pr2, py2 - pr2, pr2 * 2, pr2 * 2);
    ctx.restore();
    /* asteroids tumbling past */
    ctx.fillStyle = '#6d6a86';
    for (let i = 0; i < 9; i++) {
      const ax = (i * 150 - F * 2.4 % (BR_W + 300) + BR_W + 300) % (BR_W + 300) - 150;
      const ay = 40 + i * 87 % (BR_H - 80);
      const ar = 4 + i % 4 * 5;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(F * 0.02 + i);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const aa = k / 6 * Math.PI * 2;
        const rr = ar * (0.7 + (k + i) % 3 * 0.18);
        k ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    /* rust dust streaking */
    ctx.strokeStyle = 'rgba(255,140,80,.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) {
      const dx = (i * 211 - F * 9 % BR_W + BR_W * 3) % BR_W;
      const dy = i * 137 % BR_H;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + 26, dy);
      ctx.stroke();
    }
  } else if (deco === 'universe') {
    stars(190, 1, 11);
    /* nebula clouds */
    for (let i = 0; i < 5; i++) {
      const nx = BR_W * (0.12 + i * 0.2) + Math.sin(F * 0.004 + i) * 26;
      const ny = BR_H * (0.2 + i % 3 * 0.26);
      const nr = 120 + i % 3 * 70;
      const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
      g.addColorStop(0, i % 2 ? 'rgba(255,21,142,.26)' : 'rgba(102,51,251,.3)');
      g.addColorStop(0.55, i % 2 ? 'rgba(164,19,56,.12)' : 'rgba(58,26,130,.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
    }
    /* spiral galaxy, slowly turning */
    ctx.save();
    ctx.translate(BR_W * 0.76, BR_H * 0.34);
    ctx.rotate(F * 0.0026);
    for (let arm = 0; arm < 2; arm++) {
      ctx.rotate(Math.PI);
      ctx.strokeStyle = 'rgba(214,200,255,.4)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let k = 0; k < 44; k++) {
        const aa = k * 0.16,
          rr = k * 2.5;
        k ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.42) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.42);
      }
      ctx.stroke();
    }
    orb(0, 0, 22, 'rgba(255,246,220,.95)', 'rgba(214,180,255,.4)');
    ctx.restore();
    /* warp streaks — you're moving fast now */
    for (let i = 0; i < 34; i++) {
      const wa = i / 34 * Math.PI * 2;
      const t2 = (F * 3 + i * 47) % 420 / 420;
      const r0 = 60 + t2 * 620,
        r1 = r0 + 30 + t2 * 90;
      ctx.strokeStyle = 'rgba(252,252,252,' + 0.5 * (1 - t2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(BR_W / 2 + Math.cos(wa) * r0, BR_H / 2 + Math.sin(wa) * r0 * 0.6);
      ctx.lineTo(BR_W / 2 + Math.cos(wa) * r1, BR_H / 2 + Math.sin(wa) * r1 * 0.6);
      ctx.stroke();
    }
  } else if (deco === 'god') {
    /* radiant gold: everything blooms from the centre */
    rays(BR_W * 0.5, BR_H * 0.42, 24, 760, 'rgba(255,244,207,.13)', 0.0014);
    rays(BR_W * 0.5, BR_H * 0.42, 12, 640, 'rgba(255,255,255,.1)', -0.0022);
    orb(BR_W * 0.5, BR_H * 0.42, 110, 'rgba(255,255,248,.95)', 'rgba(255,226,140,.45)');
    /* concentric haloes */
    for (let i = 0; i < 5; i++) {
      const rr = 120 + i * 62 + Math.sin(F * 0.016 + i) * 12;
      ctx.strokeStyle = 'rgba(255,248,216,' + (0.34 - i * 0.055) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(BR_W * 0.5, BR_H * 0.42, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* cloud floor lit from above */
    clouds(7, 'rgba(255,250,230,.55)', BR_H - 66, 0.4, 1.25);
    clouds(5, 'rgba(255,240,196,.4)', BR_H - 16, 0.24, 1.5);
    /* ascending motes */
    for (let i = 0; i < 40; i++) {
      const gx = i * 131 % BR_W;
      const gy = BR_H + 40 - (F * 1.3 + i * 61) % (BR_H + 80);
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(F * 0.04 + i));
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(gx, gy, 3, 3);
      ctx.globalAlpha = 1;
    }
    /* Ascended pandas — seated in full lotus, the ones that reached other realms.
       Body drawn as geometry; the face is the real brand panda mark. */
    const DEMI = [{
      x: 0.13,
      y: 0.30,
      s: 0.95,
      bob: 26,
      rate: 0.011,
      ph: 0.0
    }, {
      x: 0.31,
      y: 0.64,
      s: 0.62,
      bob: 34,
      rate: 0.008,
      ph: 1.7
    }, {
      x: 0.50,
      y: 0.19,
      s: 0.48,
      bob: 20,
      rate: 0.014,
      ph: 3.1
    }, {
      x: 0.71,
      y: 0.59,
      s: 0.80,
      bob: 30,
      rate: 0.0095,
      ph: 4.4
    }, {
      x: 0.88,
      y: 0.31,
      s: 0.55,
      bob: 24,
      rate: 0.012,
      ph: 2.2
    }, {
      x: 0.61,
      y: 0.83,
      s: 0.36,
      bob: 16,
      rate: 0.016,
      ph: 5.5
    }];
    for (const dm of DEMI) {
      const H = 108 * dm.s; /* figure height */
      const dx = BR_W * dm.x + Math.sin(F * dm.rate * 0.6 + dm.ph) * 14;
      const dy = BR_H * dm.y + Math.sin(F * dm.rate + dm.ph) * dm.bob;
      const depth = 0.3 + dm.s * 0.6;
      const breathe = 1 + Math.sin(F * 0.018 + dm.ph) * 0.022;
      ctx.save();
      ctx.translate(dx, dy);

      /* aura */
      const gg = ctx.createRadialGradient(0, 0, H * 0.12, 0, 0, H * 1.15);
      gg.addColorStop(0, 'rgba(255,250,222,' + 0.5 * depth + ')');
      gg.addColorStop(0.5, 'rgba(255,222,140,' + 0.2 * depth + ')');
      gg.addColorStop(1, 'rgba(255,222,140,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(0, 0, H * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = depth;
      ctx.scale(breathe, breathe);
      const body = 'rgba(255,252,240,.97)';
      const shade = 'rgba(206,196,226,.55)';
      const ink = 'rgba(22,20,38,.9)';

      /* --- crossed legs: two overlapping shins forming a triangle base --- */
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(-H * 0.20, H * 0.36, H * 0.30, H * 0.13, -0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.20, H * 0.36, H * 0.30, H * 0.13, 0.20, 0, Math.PI * 2);
      ctx.fill();
      /* knees */
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(-H * 0.36, H * 0.33, H * 0.13, H * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.36, H * 0.33, H * 0.13, H * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      /* upturned feet at the centre, one tucked over the other */
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(-H * 0.07, H * 0.30, H * 0.10, H * 0.07, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.08, H * 0.26, H * 0.10, H * 0.07, 0.3, 0, Math.PI * 2);
      ctx.fill();

      /* --- torso: narrow waist, round belly --- */
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-H * 0.20, H * 0.30);
      ctx.quadraticCurveTo(-H * 0.30, H * 0.02, -H * 0.19, -H * 0.16);
      ctx.quadraticCurveTo(0, -H * 0.26, H * 0.19, -H * 0.16);
      ctx.quadraticCurveTo(H * 0.30, H * 0.02, H * 0.20, H * 0.30);
      ctx.closePath();
      ctx.fill();

      /* --- arms resting on the knees, palms upward in mudra --- */
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2, H * 0.085);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-H * 0.18, -H * 0.06);
      ctx.quadraticCurveTo(-H * 0.40, H * 0.10, -H * 0.34, H * 0.27);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(H * 0.18, -H * 0.06);
      ctx.quadraticCurveTo(H * 0.40, H * 0.10, H * 0.34, H * 0.27);
      ctx.stroke();
      ctx.lineCap = 'butt';

      /* --- head: the brand panda mark --- */
      const hd = zenHead;
      const hw = H * 0.62;
      if (hd && hd.complete && hd.naturalWidth) {
        ctx.drawImage(hd, -hw / 2, -H * 0.30 - hw * 0.62, hw, hw * 0.8);
        ctx.globalAlpha = depth * 0.4;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(hd, -hw / 2, -H * 0.30 - hw * 0.62, hw, hw * 0.8);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = depth;
      } else {
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, -H * 0.42, hw * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      /* --- halo, tilted, above the head --- */
      ctx.strokeStyle = 'rgba(255,246,208,' + 0.9 * depth + ')';
      ctx.lineWidth = Math.max(1.5, H * 0.045);
      ctx.beginPath();
      ctx.ellipse(0, -H * 0.86, hw * 0.46, hw * 0.13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    /* a bright wash over everything */
    const wash = ctx.createRadialGradient(BR_W * 0.5, BR_H * 0.42, 40, BR_W * 0.5, BR_H * 0.42, BR_W * 0.75);
    wash.addColorStop(0, 'rgba(255,255,255,.3)');
    wash.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, BR_W, BR_H);
  }
}

/* A single bamboo blade. Flat fill, no per-leaf gradient — gradients were the
   expensive part and there are a lot of these on screen. */
function drawLeaf(ctx, x, y, len, ang, col, flip) {
  const wid = len * 0.24;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  if (flip) ctx.scale(1, -1);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid * 0.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,10,18,.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}
function BR_CAP(w) {
  return Math.max(6, Math.min(11, w * 0.14));
}

/* ---------------------------------------------------------------
   Bamboo. Width varies wildly — thin shoots through to thick stalks.
   --------------------------------------------------------------- */
function drawBamboo(ctx, x, w, top, bottom, pal) {
  const nodeGap = Math.max(38, w * 1.05);
  const thin = w < 46;
  const stalk = (y0, y1) => {
    const h = y1 - y0;
    if (h <= 2) return;
    /* barrel shading: dark rim, lit band left-of-centre, dark rim again */
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, pal[3]);
    g.addColorStop(0.14, pal[0]);
    g.addColorStop(0.36, pal[1]);
    g.addColorStop(0.52, pal[2]);
    g.addColorStop(0.78, pal[1]);
    g.addColorStop(1, pal[3]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y0, w, h);

    /* vertical fibre striations */
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y0, w, h);
    ctx.clip();
    const fibres = thin ? 2 : Math.round(w / 11);
    for (let i = 1; i <= fibres; i++) {
      const fx = x + w / (fibres + 1) * i;
      ctx.strokeStyle = i % 2 ? 'rgba(10,10,18,.13)' : 'rgba(252,252,252,.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx, y0);
      ctx.lineTo(fx, y1);
      ctx.stroke();
    }

    /* specular highlight down the lit side */
    const hl = ctx.createLinearGradient(x, 0, x + w, 0);
    hl.addColorStop(0, 'rgba(252,252,252,0)');
    hl.addColorStop(0.42, 'rgba(252,252,252,.16)');
    hl.addColorStop(0.58, 'rgba(252,252,252,0)');
    ctx.fillStyle = hl;
    ctx.fillRect(x, y0, w, h);

    /* internode segments: swollen node ring, shadow beneath, sheath flecks */
    for (let y = y0 + nodeGap * 0.55; y < y1 - 6; y += nodeGap) {
      const ring = Math.max(5, w * 0.12);
      /* shadow under the ring */
      const sh = ctx.createLinearGradient(0, y, 0, y + ring * 2.2);
      sh.addColorStop(0, 'rgba(10,10,18,.42)');
      sh.addColorStop(1, 'rgba(10,10,18,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(x, y, w, ring * 2.2);
      /* the ring itself, slightly wider than the stalk */
      ctx.fillStyle = pal[2];
      ctx.fillRect(x - 1, y - ring * 0.5, w + 2, ring);
      ctx.fillStyle = 'rgba(252,252,252,.22)';
      ctx.fillRect(x - 1, y - ring * 0.5, w + 2, Math.max(1.5, ring * 0.3));
      ctx.strokeStyle = 'rgba(10,10,18,.8)';
      ctx.lineWidth = thin ? 1.5 : 2;
      ctx.beginPath();
      ctx.moveTo(x - 1, y - ring * 0.5);
      ctx.lineTo(x + w + 1, y - ring * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 1, y + ring * 0.5);
      ctx.lineTo(x + w + 1, y + ring * 0.5);
      ctx.stroke();
      /* a couple of dry sheath flecks below each node */
      if (!thin) {
        ctx.fillStyle = 'rgba(10,10,18,.16)';
        ctx.fillRect(x + w * 0.2, y + ring, w * 0.16, ring * 0.7);
        ctx.fillRect(x + w * 0.62, y + ring * 1.6, w * 0.12, ring * 0.5);
      }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(10,10,18,.85)';
    ctx.lineWidth = thin ? 2 : 3;
    ctx.strokeRect(x + 1.5, y0, w - 3, h);
  };
  stalk(-4, top);
  stalk(bottom, BR_H + 4);
  const cap = BR_CAP(w);
  ctx.fillStyle = pal[2];
  if (top > 2) ctx.fillRect(x, top - cap, w, cap);
  if (bottom < BR_H - 2) ctx.fillRect(x, bottom, w, cap);
  ctx.strokeStyle = 'rgba(10,10,18,.85)';
  ctx.lineWidth = w < 46 ? 2 : 3;
  if (top > 2) ctx.strokeRect(x + 1.5, top - cap, w - 3, cap);
  if (bottom < BR_H - 2) ctx.strokeRect(x + 1.5, bottom, w - 3, cap);
}
const BR_TEX_PAD = 6;

/* Render one stalk pair once, into its own canvas. Called at spawn. */
function buildStalkTexture(w, top, gap, pal) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w + BR_TEX_PAD * 2);
  cv.height = BR_H + BR_TEX_PAD * 2;
  const c = cv.getContext('2d');
  c.translate(BR_TEX_PAD, BR_TEX_PAD);
  drawBamboo(c, 0, w, top, top + gap, pal);
  return cv;
}

/* Leaves come from a layout fixed at spawn, so they never re-roll per frame.
   Only the sway is live. Called twice per stalk — once behind, once in front. */
function drawLeafLayer(ctx, x, w, top, bottom, cap, pal, leaves, frame, backPass) {
  if (!leaves) return;
  const sway = Math.sin(frame * 0.02 + leaves.seed) * 0.09;
  for (const lf of leaves.list) {
    if (!!lf.back !== backPass) continue;
    if (lf.side === 'top' && top <= 2) continue;
    if (lf.side === 'bottom' && bottom >= BR_H - 2) continue;
    /* crown leaves hang around the cut end; tufts run back along the stalk */
    const ay = lf.side === 'top' ? lf.node ? top - cap - lf.dy : top - cap + lf.dy : lf.node ? bottom + cap + lf.dy : bottom + cap - lf.dy;
    if (ay < -30 || ay > BR_H + 30) continue;
    const ax = x + (lf.right ? w - 2 : 2);
    const base = lf.side === 'top' ? -Math.PI / 2 : Math.PI / 2;
    const col = backPass ? pal[0] : lf.node ? pal[2] : pal[1];
    ctx.globalAlpha = backPass ? 0.75 : 1;
    drawLeaf(ctx, ax, ay, lf.len, base + lf.spread + sway * (lf.node ? 1.6 : 1), col, lf.flip);
    ctx.globalAlpha = 1;
  }
}

/* ===================================================================
   Controller: wires the canvas, scoreboard and high-score panel.
   =================================================================== */
const BOARD_KEY = 'lz_board_v1';
const PLAYER_KEY = 'lz_player_v1';
const $ = (s, r = document) => r.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');

const canvas = $('[data-g-canvas]');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const ui = {
    score: $('[data-g-score]'), best: $('[data-g-best]'), allTime: $('[data-g-alltime]'), allTimeName: $('[data-g-alltime-name]'),
    gold: $('[data-g-gold]'), goldText: $('[data-g-gold-text]'), stages: [...document.querySelectorAll('[data-g-stages] > div')],
    overlay: $('[data-g-overlay]'), idle: $('[data-g-idle]'), end: $('[data-g-end]'), result: $('[data-g-result]'),
    handle: $('[data-g-handle]'), nameForm: $('[data-g-nameform]'), nameErr: $('[data-g-name-err]'),
    me: $('[data-g-me]'), meName: $('[data-g-me-name]'), rows: $('[data-g-rows]'),
    frame: $('[data-g-frame]'), exit: $('[data-g-exit]'), fbest: $('[data-g-fbest]'),
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* Older versions stored the player's email. Keep only the arcade name. */
  let player = store.get(PLAYER_KEY, null);
  if (player && (player.email || player.stamp)) { player = player.handle ? { handle: player.handle } : null; store.set(PLAYER_KEY, player); }
  /* A saved name that's no longer allowed is dropped, so they're asked again. */
  if (player && isRude(player.handle)) { player = null; store.set(PLAYER_KEY, null); }

  let phase = 'idle';
  let best = 0;
  try { best = parseInt(localStorage.getItem(BR_BEST_KEY) || '0', 10) || 0; } catch (e) {}
  let board = store.get(BOARD_KEY, []);
  if (!Array.isArray(board)) board = [];
  let fresh = -1;
  let pending = null;
  let g = { y: BR_H / 2, v: 0, pipes: [], stars: [], score: 0, picked: 0, size: 1, frame: 0, alive: false };
  let clock = 0;

  const img = (p) => { const i = new Image(); i.src = p; return i; };
  const sprites = ['/assets/characters/panda-sprite-1.png', '/assets/characters/panda-sprite-2.png'].map(img);
  const gummies = ['/assets/product/gummy-purple.png', '/assets/product/gummy-yellow.png'].map(img);
  const goldFace = img('/assets/logos/panda-pink.svg');
  const zenHead = img('/assets/logos/panda-white.svg');

  /* ---------- scoreboard + board rendering ---------- */
  const medal = ['var(--levelz-yellow)', 'var(--grey-3)', 'var(--levelz-orange)', 'var(--text-faint)', 'var(--text-faint)'];
  function renderBoard() {
    ui.me.hidden = !player;
    if (player) ui.meName.textContent = player.handle;
    ui.rows.innerHTML = '';
    board.forEach((row, i) => {
      const li = document.createElement('li');
      if (i === fresh) li.dataset.fresh = '1';
      li.innerHTML = '<span class="px board__rank"></span><span class="board__score"></span><span class="board__who"><b></b><span class="px lbl"></span></span>';
      const rank = li.querySelector('.board__rank');
      rank.textContent = i + 1;
      rank.style.color = medal[Math.min(i, 4)];
      li.querySelector('.board__score').textContent = row.s;
      const who = li.querySelector('b');
      who.textContent = row.h || 'GUEST';
      if (player && row.h === player.handle) who.dataset.me = '1';
      li.querySelector('.lbl').textContent = row.t || '—';
      ui.rows.appendChild(li);
    });
  }
  let lastShown = {};
  function show(k, el, text) { if (lastShown[k] !== text) { lastShown[k] = text; el.textContent = text; } }
  function renderScores(now) {
    show('score', ui.score, pad(g.score));
    show('best', ui.best, pad(best));
    if (ui.fbest) show('fbest', ui.fbest, pad(best));
    const gl = g.goldUntil ? Math.max(0, g.goldUntil - now) : 0;
    ui.gold.hidden = !(gl > 0);
    if (gl > 0) show('gold', ui.goldText, 'INVINCIBLE · ' + (gl / 1000).toFixed(1) + 'S');
    let stage = 0;
    BR_STAGES.forEach((st, i) => { if (g.score >= st.at) stage = i; });
    if (lastShown.stage !== stage) {
      lastShown.stage = stage;
      ui.stages.forEach((el, i) => (el.dataset.state = i === stage ? 'now' : i < stage ? 'past' : 'next'));
    }
  }

  /* Shared scores (netlify/functions/scores.mjs): the all-time record and the
     top-ten board from everyone who has played. If the server can't be
     reached (e.g. local preview) the board falls back to this device. */
  let allTime = 0;
  let shared = false;
  function applyServer(data) {
    if (!data || !data.allTime) return;
    allTime = Math.max(allTime, data.allTime.score || 0);
    ui.allTime.textContent = allTime ? pad(allTime) : '--';
    ui.allTimeName.textContent = data.allTime.name || '';
    if (Array.isArray(data.board)) {
      shared = true;
      board = data.board;
      fresh = player ? board.findIndex((r) => r.h === player.handle && r.s === lastScore) : -1;
      renderBoard();
    }
  }
  let lastScore = 0;
  const api = (opts) => fetch('/api/scores', opts).then((r) => (r.ok ? r.json() : null)).then(applyServer).catch(() => {});
  api({ headers: { Accept: 'application/json' } });
  function report(score, stage) {
    api({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score, stage, name: player ? player.handle : '' }) });
  }

  function submit(score, stageName) {
    if (shared) return;
    const who = player ? player.handle : 'GUEST';
    const entry = { h: who, s: score, d: new Date().toISOString().slice(0, 10), t: stageName || '' };
    const mine = board.findIndex((r) => r.h === who);
    if (mine > -1) {
      if (board[mine].s >= score) { fresh = -1; return; }
      board.splice(mine, 1);
    }
    board.push(entry);
    board.sort((a, b) => b.s - a.s || (a.d < b.d ? -1 : 1));
    board = board.slice(0, 10);
    store.set(BOARD_KEY, board);
    fresh = board.indexOf(entry);
  }

  function setPhase(p) {
    phase = p;
    document.body.classList.toggle('gaming', p === 'playing');
    ui.overlay.hidden = p === 'playing';
    ui.overlay.dataset.phase = p;
    ui.idle.hidden = p !== 'idle';
    ui.end.hidden = p !== 'over';
  }

  function reset() {
    g = { y: BR_H / 2 - 30, v: BR_FLAP * 0.5, pipes: [], stars: [], score: 0, picked: 0, size: 1, shrinkUntil: 0, goldUntil: 0, frame: 0, alive: true };
    fresh = -1;
    lastShown = {};
  }

  function flap() {
    if (phase === 'playing') { g.v = BR_FLAP; return; }
    reset();
    setPhase('playing');
    track('game');
    canvas.focus({ preventScroll: true });
  }

  const stageName = (score) => { let n = BR_STAGES[0].name; BR_STAGES.forEach((st) => { if (score >= st.at) n = st.name; }); return n; };

  function end() {
    g.alive = false;
    const s = g.score;
    const isBest = s > best;
    best = Math.max(best, s);
    try { localStorage.setItem(BR_BEST_KEY, String(best)); } catch (e) {}
    setPhase('over');
    track('gameover', { s });
    pending = null;
    if (s > 0) {
      lastScore = s;
      report(s, stageName(s));
      if (player) submit(s, stageName(s));
      else pending = { s, t: stageName(s) };
    }
    ui.result.textContent = (isBest && s > 0 ? 'NEW HIGH SCORE · ' : 'DOWN · ') + s;
    ui.result.className = 'px game__result ' + (isBest && s > 0 ? 'c-green' : 'c-danger');
    ui.handle.hidden = !player;
    if (player) ui.handle.textContent = player.handle;
    ui.nameForm.hidden = !!player || s === 0;
    renderBoard();
    renderScores(performance.now());
    (ui.nameForm.hidden ? ui.end.querySelector('[data-g-again]') : ui.nameForm.querySelector('input')).focus({ preventScroll: true });
  }

  /* ---------- the run itself (physics unchanged) ---------- */
  const makeLeaves = () => {
    const list = [];
    for (const side of ['top', 'bottom']) {
      const n = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        list.push({ side, node: 0, right: i % 2 === 1, dy: 1 + Math.random() * 20, len: 26 + Math.random() * 26, spread: -0.8 + Math.random() * 1.6, flip: Math.random() < 0.5, back: i < 2 });
      }
      const tufts = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < tufts; i++) {
        list.push({ side, node: 1, right: Math.random() < 0.5, dy: 46 + i * (40 + Math.random() * 46) + Math.random() * 18, len: 17 + Math.random() * 16, spread: -0.95 + Math.random() * 1.9, flip: Math.random() < 0.5, back: Math.random() < 0.4 });
      }
    }
    return { seed: Math.random() * 100, list };
  };
  const spawn = () => {
    const s = g;
    const level = Math.min(8, Math.floor(s.score / 6));
    const ceiling = BR_GAP_MAX - level * 5;
    const gap = Math.max(BR_GAP_MIN, ceiling - Math.random() * 28);
    const roll = Math.random();
    const w = roll < 0.3 ? 30 + Math.random() * 14 : roll < 0.78 ? 56 + Math.random() * 26 : 92 + Math.random() * 26;
    const lone = s.score >= 2 && Math.random() < 0.17;
    const fromFloor = Math.random() < 0.5;
    let top, hole, pair = true;
    /* Portrait (phone full screen) is taller: lone stalks keep their proportions,
       and each gap stays within reach of the last one, as it is in landscape. */
    const k = BR_H / BR_LAND_H;
    if (lone) {
      pair = false;
      hole = 320 * k;
      top = fromFloor ? -24 : (150 + Math.random() * 110) * k;
    } else {
      hole = gap;
      let lo = 38;
      let hi = Math.max(lo + 12, BR_H - gap - 54);
      const prev = k > 1 && [...s.pipes].reverse().find((p) => p.pair);
      if (prev) { lo = Math.max(lo, prev.top - 200); hi = Math.max(lo + 12, Math.min(hi, prev.top + 200)); }
      const place = Math.random();
      if (place < 0.3) top = lo + Math.random() * (hi - lo) * 0.2;
      else if (place < 0.6) top = hi - Math.random() * (hi - lo) * 0.2;
      else top = lo + Math.random() * (hi - lo);
    }
    const drifts = pair && s.score >= 3 && Math.random() < 0.34;
    s.pipes.push({ x: BR_W + 40, w, top, gap: hole, pair, passed: false, leaves: makeLeaves(), amp: drifts ? 22 + Math.random() * 30 : 0, rate: 0.014 + Math.random() * 0.016, phase: Math.random() * Math.PI * 2, nextGap: 300 + Math.random() * 190 });
    const gold = s.score >= 2 && Math.random() < BR_GOLD_CHANCE;
    if (gold || Math.random() < 0.3) {
      s.stars.push({ x: BR_W + 40 + w / 2, base: top + hole / 2, pipe: s.pipes[s.pipes.length - 1], art: Math.random() < 0.5 ? 0 : 1, gold, got: false, spin: Math.random() * Math.PI * 2 });
    }
  };
  const edges = (p, frame) => {
    if (!p.amp) return [p.top, p.top + p.gap];
    const off = Math.sin(frame * p.rate + p.phase) * p.amp;
    const top = Math.max(34, Math.min(BR_H - p.gap - 46, p.top + off));
    return [top, top + p.gap];
  };

  function step(now) {
    const s = g;
    const prev = clock || now;
    clock = now;
    const dt = Math.min(9, Math.max(0.2, (now - prev) / 16.667));
    if (phase === 'playing' && s.alive) {
      const speed = BR_SPEED + Math.min(1.77, s.score * 0.038);
      if (s.shrinkUntil) {
        const left = s.shrinkUntil - now;
        if (left <= 0) { s.shrinkUntil = 0; s.size = 1; }
        else if (left < 400) s.size = BR_SHRINK_SIZE + (1 - BR_SHRINK_SIZE) * (1 - left / 400);
      }
      if (s.goldUntil && now > s.goldUntil) s.goldUntil = 0;
      const invincible = BR_TEST_INVINCIBLE || !!s.goldUntil;
      let remain = dt, guard = 0;
      while (remain > 0.001 && s.alive && guard++ < 12) {
        const dstep = Math.min(1, remain);
        remain -= dstep;
        s.frame += dstep;
        s.v = Math.min(BR_TERMINAL, s.v + BR_GRAV * dstep);
        s.y += s.v * dstep;
        for (const p of s.pipes) p.x -= speed * dstep;
        const px = 150, pr = BR_PANDA * s.size * BR_HIT;
        for (const st of s.stars) {
          st.x -= speed * dstep;
          if (st.pipe) { const [t0, b0] = edges(st.pipe, s.frame); st.base = (t0 + b0) / 2; }
          if (!st.got) {
            const dx = px - st.x, dy = s.y - st.base;
            if (dx * dx + dy * dy < (pr + 22) * (pr + 22)) {
              st.got = true;
              if (st.gold) s.goldUntil = now + BR_GOLD_MS;
              else {
                s.picked += 1;
                if (s.picked % BR_SHRINK_EVERY === 0) { s.size = BR_SHRINK_SIZE; s.shrinkUntil = now + BR_SHRINK_MS; }
              }
            }
          }
        }
        s.stars = s.stars.filter((st) => !st.got && st.x > -60);
        for (const p of s.pipes) {
          if (!p.passed && p.x + p.w < px - pr) { p.passed = true; s.score += 1; }
          const overlapX = px + pr > p.x && px - pr < p.x + p.w;
          if (overlapX && !invincible) {
            const [t, bm] = edges(p, s.frame);
            if (s.y - pr < t || s.y + pr > bm) { end(); break; }
          }
        }
        if (s.alive && (s.y + pr > BR_H - 16 || s.y - pr < 0)) end();
      }
      const last = s.pipes[s.pipes.length - 1];
      if (s.frame > BR_GRACE && (!last || last.x < BR_W - last.nextGap)) spawn();
      s.pipes = s.pipes.filter((p) => p.x + p.w > -40);
      if (phase === 'playing') renderScores(now);
    }

    let stage = 0;
    for (let i = 0; i < BR_STAGES.length; i++) if (s.score >= BR_STAGES[i].at) stage = i;
    let blend = 0, nextStage = stage;
    if (stage < BR_STAGES.length - 1) {
      const from = BR_STAGES[stage].at, to = BR_STAGES[stage + 1].at, span = to - from;
      if (span > 0) {
        const into = (s.score - from) / span;
        if (into > 0.6) { blend = Math.min(1, (into - 0.6) / 0.4); nextStage = stage + 1; }
      }
    }
    const pal = BR_STAGES[blend > 0.5 ? nextStage : stage].stalk;
    drawSky(ctx, stage, nextStage, blend, s.frame, zenHead);
    for (const p of s.pipes) {
      const [t, bm] = edges(p, s.frame);
      const cap = BR_CAP(p.w);
      if (!p.tex) p.tex = buildStalkTexture(p.w, p.top, p.gap, pal);
      drawLeafLayer(ctx, p.x, p.w, t, bm, cap, pal, p.leaves, s.frame, true);
      ctx.drawImage(p.tex, Math.round(p.x - BR_TEX_PAD), Math.round(t - p.top - BR_TEX_PAD));
      drawLeafLayer(ctx, p.x, p.w, t, bm, cap, pal, p.leaves, s.frame, false);
    }
    for (const st of s.stars) {
      const bob = Math.sin(s.frame * 0.05 + st.spin) * 5;
      ctx.save();
      ctx.translate(st.x, st.base + bob);
      if (st.gold) {
        const pulse = 1 + Math.sin(s.frame * 0.09 + st.spin) * 0.09;
        ctx.scale(pulse, pulse);
        const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 44);
        halo.addColorStop(0, 'rgba(255,21,142,.75)');
        halo.addColorStop(0.5, 'rgba(255,21,142,.28)');
        halo.addColorStop(1, 'rgba(255,21,142,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(10,10,18,.92)';
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fcfcfc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
        if (goldFace.complete && goldFace.naturalWidth) ctx.drawImage(goldFace, -19, -19, 38, 38);
        else { ctx.fillStyle = '#ff158e'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); }
      } else {
        const im = gummies[st.art];
        ctx.rotate(s.frame * 0.02 + st.spin);
        if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -19, -19, 38, 38);
        else { ctx.fillStyle = '#fca41b'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(10,10,18,.9)';
    ctx.fillRect(0, BR_H - 16, BR_W, 16);
    ctx.fillStyle = stage >= 4 ? '#ff158e' : '#6633fb';
    ctx.fillRect(0, BR_H - 16, BR_W, 3);

    const pim = sprites[Math.floor(s.frame / 7) % 2];
    const ps = BR_PANDA * s.size;
    ctx.save();
    ctx.translate(150, Math.max(0, Math.min(BR_H, s.y)));
    if (s.goldUntil) {
      const fade = Math.min(1, (s.goldUntil - now) / 700);
      const aura = ctx.createRadialGradient(0, 0, ps * 0.2, 0, 0, ps * 1.05);
      aura.addColorStop(0, 'rgba(255,21,142,' + 0.6 * fade + ')');
      aura.addColorStop(1, 'rgba(255,21,142,0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, ps * 1.05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.rotate(Math.max(-0.42, Math.min(0.75, s.v / 9.5)));
    if (pim && pim.complete && pim.naturalWidth) ctx.drawImage(pim, -ps / 2, -ps / 2, ps, ps);
    else { ctx.fillStyle = '#fcfcfc'; ctx.beginPath(); ctx.arc(0, 0, ps / 2.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    if (s.shrinkUntil) {
      const frac = Math.max(0, Math.min(1, (s.shrinkUntil - now) / BR_SHRINK_MS));
      ctx.fillStyle = 'rgba(10,10,18,.55)'; ctx.fillRect(BR_W / 2 - 90, 100, 180, 12);
      ctx.fillStyle = '#7bbd3f'; ctx.fillRect(BR_W / 2 - 88, 102, 176 * frac, 8);
      ctx.fillStyle = 'rgba(252,252,252,.85)'; ctx.font = '700 10px "Chakra Petch", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SMALL PANDA', BR_W / 2, 126);
    }
    if (s.goldUntil) {
      const frac = Math.max(0, Math.min(1, (s.goldUntil - now) / BR_GOLD_MS));
      const y = s.shrinkUntil ? 132 : 100;
      ctx.fillStyle = 'rgba(10,10,18,.55)'; ctx.fillRect(BR_W / 2 - 90, y, 180, 12);
      ctx.fillStyle = '#ff158e'; ctx.fillRect(BR_W / 2 - 88, y + 2, 176 * frac, 8);
      ctx.fillStyle = 'rgba(252,252,252,.9)'; ctx.font = '700 10px "Chakra Petch", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('INVINCIBLE', BR_W / 2, y + 26);
    }
    if (phase === 'playing' && s.frame < BR_GRACE) {
      ctx.fillStyle = 'rgba(252,164,27,.9)'; ctx.font = '700 22px "Chakra Petch", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('GET READY', BR_W / 2, BR_H / 2 - 90);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,10,18,.45)'; ctx.font = '700 44px "Chakra Petch", system-ui, sans-serif';
    ctx.fillText(String(s.score), BR_W / 2 + 2, 64);
    ctx.fillStyle = '#fcfcfc'; ctx.fillText(String(s.score), BR_W / 2, 62);
    ctx.font = '700 11px "Chakra Petch", system-ui, sans-serif'; ctx.fillStyle = 'rgba(252,252,252,.6)';
    ctx.fillText(BR_STAGES[blend > 0.5 ? nextStage : stage].name, BR_W / 2, 84);
  }

  /* Only animate while the game is on screen (or mid-run). */
  let raf = 0, onScreen = false;
  const tick = (now) => { step(now); raf = onScreen || phase === 'playing' ? requestAnimationFrame(tick) : 0; };
  const wake = () => { if (!raf) { clock = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((en) => { onScreen = en.some((e) => e.isIntersecting); if (onScreen) wake(); }).observe(canvas);

  /* ---------- phones: full-screen portrait view ----------
     Starting the game on a phone opens it full screen (fixed to the viewport;
     Android also gets the real Fullscreen API, iPhone Safari doesn't offer it
     for anything but video). Desktop and tablet never come through here. */
  const phone = matchMedia('(max-width: 760px)');
  let full = false;
  let pushed = false;
  function setView() {
    let w = BR_LAND_W, h = BR_LAND_H, r = 1;
    if (full) {
      const vw = window.innerWidth, vh = window.innerHeight, a = vh / vw;
      if (a >= 1) { w = 450; h = Math.round(Math.min(1000, Math.max(600, 450 * a))); }
      else { h = BR_LAND_H; w = Math.round(Math.min(1000, Math.max(600, BR_LAND_H / a))); }
      r = Math.min(2, window.devicePixelRatio || 1);
    }
    if (w === BR_W && h === BR_H && canvas.width === Math.round(w * r)) return;
    BR_W = w; BR_H = h;
    canvas.width = Math.round(w * r);
    canvas.height = Math.round(h * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    /* stalk textures are drawn at the old height */
    g.pipes = []; g.stars = [];
    if (!g.alive) g.y = BR_H / 2;
  }
  const focusables = () => [...ui.frame.querySelectorAll('button, input, canvas')].filter((el) => !el.closest('[hidden]') && el.offsetParent !== null);
  function enterFull() {
    if (full || !phone.matches || !ui.frame) return;
    full = true;
    ui.frame.classList.add('is-full');
    document.documentElement.classList.add('game-full');
    ui.frame.setAttribute('role', 'dialog');
    ui.frame.setAttribute('aria-modal', 'true');
    ui.frame.setAttribute('aria-label', 'Kumo the panda game');
    setView();
    try { history.pushState({ kumo: 1 }, ''); pushed = true; } catch (e) {}
    if (ui.frame.requestFullscreen) ui.frame.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
  function exitFull(fromHistory) {
    if (!full) return;
    if (phase === 'playing') end();
    full = false;
    ui.frame.classList.remove('is-full');
    document.documentElement.classList.remove('game-full');
    ui.frame.removeAttribute('role');
    ui.frame.removeAttribute('aria-modal');
    ui.frame.removeAttribute('aria-label');
    setView();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (pushed && !fromHistory) { pushed = false; history.back(); }
    pushed = false;
    const target = phase === 'idle' ? $('[data-g-start]') : (ui.nameForm.hidden ? ui.end.querySelector('[data-g-again]') : ui.nameForm.querySelector('input'));
    if (target) target.focus({ preventScroll: true });
    ui.frame.scrollIntoView({ block: 'center' });
    wake();
  }
  if (ui.exit) ui.exit.addEventListener('click', () => exitFull(false));
  window.addEventListener('popstate', () => exitFull(true));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && full) exitFull(false); });
  window.addEventListener('resize', () => { if (full && (phase !== 'playing' || g.frame < BR_GRACE)) setView(); });
  document.addEventListener('keydown', (e) => {
    if (!full) return;
    if (e.key === 'Escape') { e.preventDefault(); exitFull(false); return; }
    if (e.key !== 'Tab') return;
    /* keep keyboard focus inside the game while it covers the page */
    const els = focusables();
    if (!els.length) return;
    const i = els.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); els[els.length - 1].focus(); }
    else if (!e.shiftKey && (i === -1 || i === els.length - 1)) { e.preventDefault(); els[0].focus(); }
  });

  /* ---------- input ---------- */
  const go = () => { enterFull(); flap(); wake(); };
  canvas.addEventListener('mousedown', (e) => { e.preventDefault(); go(); });
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); go(); }, { passive: false });
  /* Space / Up only hop while the game itself has focus, so those keys keep
     scrolling the page and pressing buttons everywhere else. */
  canvas.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); go(); }
  });
  ui.overlay.addEventListener('mousedown', (e) => { if (phase === 'idle' && e.target === ui.overlay) { e.preventDefault(); go(); } });
  /* Phones: a tap on the idle overlay starts straight away, without waiting for
     the browser's synthesised mouse event (which some in-app browsers never send). */
  ui.overlay.addEventListener('touchstart', (e) => { if (phase === 'idle' && e.target === ui.overlay) { e.preventDefault(); go(); } }, { passive: false });
  $('[data-g-start]').addEventListener('click', go);
  $('[data-g-again]').addEventListener('click', go);

  ui.nameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = ui.nameForm.querySelector('input');
    const name = input.value.trim().toUpperCase().replace(/[^A-Z0-9 _-]/g, '').slice(0, 12);
    if (!name) {
      ui.nameErr.textContent = 'Enter a name using letters or numbers.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    if (isRude(name)) {
      ui.nameErr.textContent = "That name isn't allowed. Try another.";
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    ui.nameErr.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    player = { handle: name };
    store.set(PLAYER_KEY, player);
    if (pending) { lastScore = pending.s; submit(pending.s, pending.t); report(pending.s, pending.t); pending = null; }
    ui.nameForm.hidden = true;
    ui.handle.hidden = false;
    ui.handle.textContent = name;
    renderBoard();
    ui.end.querySelector('[data-g-again]').focus();
  });

  renderBoard();
  renderScores(performance.now());
}
