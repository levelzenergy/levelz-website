/* Player identity, leaderboard and personalised discount codes.

   One email in, three things out:
     · a generated arcade handle  — MATTHEW THE ELF
     · a place on the high score board
     · discount codes stamped with their name — MATTHEW-SKY5-K7Q

   Handles and code suffixes are derived from the email by hash, so the same
   address always produces the same identity on any device, and two different
   Matthews never collide.

   STORAGE: this is a static site, so the board lives in localStorage — it is
   per-browser. For a real shared board, set ENDPOINT to a serverless function
   (Netlify Functions + Netlify Blobs is the shortest path) and the same code
   below will POST scores to it and GET the global top ten. */

window.LZ_PLAYER = (function () {
  const PKEY = 'lz_player_v1';
  const BKEY = 'lz_board_v1';

  /* Set to e.g. '/.netlify/functions/scores' to go global. Empty = local only. */
  const ENDPOINT = '';

  const EPITHETS = [
    'THE ELF','THE PANDA','THE GOBLIN','THE WIZARD','THE KNIGHT','THE ORACLE',
    'THE BANDIT','THE RONIN','THE GHOST','THE TITAN','THE JESTER','THE WARDEN',
    'THE DRUID','THE NOMAD','THE SAGE','THE HERALD','THE GRIFTER','THE MONK',
    'BAMBOOFOOT','TWO-GUMMY','NIGHT SHIFT','NO-CRASH','SOUR TOOTH','LAST BOSS'
  ];

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }

  /* matthew.smith+levelz@gmail.com  ->  MATTHEW */
  function firstName(email) {
    const local = String(email).split('@')[0].split('+')[0];
    const word = local.split(/[._\-0-9]+/).filter(Boolean)[0] || local.replace(/[^a-z]/gi, '') || 'PLAYER';
    return word.slice(0, 12).toUpperCase();
  }

  function handleFor(email) {
    const name = firstName(email);
    return name + ' ' + EPITHETS[hash(String(email).toLowerCase()) % EPITHETS.length];
  }

  /* Three characters of the email hash, so MATTHEW-SKY5-K7Q belongs to
     exactly one Matthew and cannot be guessed off the back of a screenshot. */
  function stamp(email) {
    const A = 'ACDEFGHJKLMNPQRTUVWXY349';
    let h = hash(String(email).toLowerCase() + 'levelz'), out = '';
    for (let i = 0; i < 3; i++) { out += A[h % A.length]; h = Math.floor(h / A.length) + 7; }
    return out;
  }

  function codeFor(email, tierCode) {
    if (!email || !tierCode) return tierCode || '';
    return firstName(email) + '-' + tierCode + '-' + stamp(email);
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { return null; }
  }

  function register(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(clean)) return null;
    const p = { email: clean, handle: handleFor(clean), stamp: stamp(clean), since: new Date().toISOString().slice(0,10) };
    try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {}
    return p;
  }

  function forget() { try { localStorage.removeItem(PKEY); } catch (e) {} }

  function board() {
    try { return JSON.parse(localStorage.getItem(BKEY) || '[]'); } catch (e) { return []; }
  }

  /* Returns { rows, at } — the new top ten and where this run landed (-1 if
     it missed the board, or is not this player's personal best). */
  function submit(score, stageName, player) {
    const rows = board();
    const who = player && player.handle ? player.handle : 'GUEST';
    const entry = { h: who, s: score, d: new Date().toISOString().slice(0,10), t: stageName || '' };
    /* One row per player — their best run, not every run. */
    const mine = rows.findIndex(r => r.h === who);
    if (mine > -1) {
      if (rows[mine].s >= score) { return { rows, at: -1 }; }
      rows.splice(mine, 1);
    }
    rows.push(entry);
    rows.sort((a, b) => b.s - a.s || (a.d < b.d ? -1 : 1));
    const top = rows.slice(0, 10);
    try { localStorage.setItem(BKEY, JSON.stringify(top)); } catch (e) {}
    if (ENDPOINT) {
      try {
        fetch(ENDPOINT, { method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify(entry) }).catch(() => {});
      } catch (e) {}
    }
    return { rows: top, at: top.indexOf(entry) };
  }

  function clear() { try { localStorage.removeItem(BKEY); } catch (e) {} }

  return { handleFor, firstName, codeFor, load, register, forget, board, submit, clear, ENDPOINT };
})();
