/* Woodland Almanac: our Root games by faction, map and deck. No players and no seasons, just how the factions do. */
(() => {
  'use strict';
  const CFG = Object.assign({
    csvUrl: '', useSheet: true, usDates: false, defaultYear: 'auto',
    setupRules: ['Advanced setup', 'Two landmarks', 'No hirelings excluded', 'No factions excluded', 'The map and card deck the app picks below'],
    setupMaps: ['Autumn', 'Winter', 'Lake', 'Mountain'], setupDecks: ['Standard', 'Exiles and Partisans'],
  }, window.ALMANAC_CONFIG || {});
  const CSV_URL = String(CFG.csvUrl || '').trim();
  // Sample games show while there's no sheet link, or while useSheet is false.
  const DEMO = !CSV_URL || CFG.useSheet === false;
  const STORE = 'woodland-almanac:data:v1';
  const OPEN_ON = CFG.defaultYear === 'all' ? 'all' : Number.isInteger(Number(CFG.defaultYear)) && Number(CFG.defaultYear) > 1900 ? Number(CFG.defaultYear) : 'auto';

  /* ---------- Root ---------- */
  const FACTIONS = [
    ['Marquise de Cat', 'Marquise', 'MC', '#D9733B', 'militant', ['marquise', 'cats', 'cat']],
    ['Eyrie Dynasties', 'Eyrie', 'ED', '#3F72B8', 'militant', ['eyrie', 'birds']],
    ['Woodland Alliance', 'Alliance', 'WA', '#4C9A55', 'insurgent', ['alliance', 'woodland']],
    ['Vagabond', 'Vagabond', 'VB', '#878D96', 'insurgent', []],
    ['Riverfolk Company', 'Riverfolk', 'RC', '#2E9FA5', 'insurgent', ['riverfolk', 'otters']],
    ['Lizard Cult', 'Lizards', 'LC', '#C9A52E', 'insurgent', ['lizards', 'lizard']],
    ['Underground Duchy', 'Duchy', 'UD', '#B98E62', 'militant', ['duchy', 'moles']],
    ['Corvid Conspiracy', 'Corvids', 'CC', '#6C58A6', 'insurgent', ['corvids', 'crows']],
    ['Lord of the Hundreds', 'Hundreds', 'LH', '#BF4339', 'militant', ['hundreds', 'rats']],
    ['Keepers in Iron', 'Keepers', 'KI', '#6F7E8E', 'militant', ['keepers', 'badgers']],
    ['Lilypad Diaspora', 'Lilypads', 'LD', '#6E9E3C', 'militant', ['lilypad', 'lilypads', 'frogs']],
    ['Twilight Council', 'Council', 'TC', '#56498C', 'insurgent', ['twilight', 'council', 'bats']],
    ['Knaves of the Deepwood', 'Knaves', 'KD', '#AE4E89', 'insurgent', ['knaves', 'skunks']],
  ].map(([name, short, mono, color, type, alias]) => ({ name, short, mono, color, type, alias }));
  const FACTION_KEY = new Map();
  FACTIONS.forEach(f => [f.name, f.short, ...f.alias].forEach(k => FACTION_KEY.set(k.toLowerCase(), f)));
  const VAGABONDS = ['Thief', 'Tinker', 'Ranger', 'Vagrant', 'Arbiter', 'Scoundrel', 'Adventurer', 'Harrier', 'Ronin', 'Cheat', 'Gladiator', 'Jailor'];
  const VB_ALIAS = { tinkerer: 'Tinker', jailer: 'Jailor' };
  const MAPS = ['Autumn', 'Winter', 'Lake', 'Mountain', 'Marsh', 'Gorge'];
  const MAP_COLOURS = { Autumn: '#D9843B', Winter: '#B4CDE2', Lake: '#3E8FB0', Mountain: '#8C8F86', Marsh: '#6E9A5A', Gorge: '#A8694A' };
  const MAP_ICONS = {
    Autumn: '<path d="M6 18c0-7 5-12 13-12 0 8-5 13-12 13"/><path d="M6 18l7-7"/>', Winter: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    Lake: '<path d="M3 9c3-2 6 2 9 0s6 2 9 0M3 15c3-2 6 2 9 0s6 2 9 0"/>', Mountain: '<path d="M2.5 19l6.5-11 4 6 3-4 5.5 9z"/>',
    Marsh: '<path d="M6 20c0-5 1-9 3-12M12 20V6M18 20c0-5-1-9-3-12M4 20h16"/>', Gorge: '<path d="M3 6h5l4 12 4-12h5"/>',
  };
  const listOr = (v, fallback) => { const l = [...new Set((Array.isArray(v) ? v : []).map(x => String(x || '').trim().replace(/\s+/g, ' ')).filter(Boolean))]; return l.length ? l : fallback; };
  const SETUP_DECKS = listOr(CFG.setupDecks, ['Standard', 'Exiles and Partisans']);
  const SETUP_RULES = (Array.isArray(CFG.setupRules) ? CFG.setupRules : []).map(r => String(r || '').trim()).filter(Boolean);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- Small helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const plural = (n, w, many) => `${n} ${n === 1 ? w : many || `${w}s`}`;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const one = x => (Math.round(x * 10) / 10).toFixed(1);
  const avg = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const svg = (d, w = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const light = hex => { const v = parseInt(String(hex).slice(1), 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255 > 0.62; };
  const link = (r, arg) => `#/${r}${arg != null && arg !== '' ? `/${encodeURIComponent(arg)}` : ''}`;
  const fmtDateY = d => (d ? `${d.d} ${MON[d.m - 1]} ${d.y}` : '');
  const ICON = {
    back: svg('<path d="M15 5l-7 7 7 7"/>', 2.2),
    refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>', 2),
    cards: svg('<rect x="4" y="7" width="11" height="14" rx="2"/><path d="M9 3.5h8.5a2 2 0 0 1 2 2V17"/>', 2),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.2),
    laurel: svg('<path d="M12 21c-4-2-7-6-7-11"/><path d="M12 21c4-2 7-6 7-11"/><path d="M5 10c1.5.5 3 0 3.5-1.5M5.5 14c1.6.3 3.1-.4 3.5-2M8 17.5c1.5 0 2.7-1 3-2.5M19 10c-1.5.5-3 0-3.5-1.5M18.5 14c-1.6.3-3.1-.4-3.5-2M16 17.5c-1.5 0-2.7-1-3-2.5"/>'),
  };

  /* ---------- Reading the sheet ---------- */
  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
      else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows.filter(r => r.some(v => v.trim() !== ''));
  }
  function makeDate(y, m, d) {
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31 && y > 1900)) return null;
    const t = Date.UTC(y, m - 1, d);
    if (new Date(t).getUTCDate() !== d) return null;   // 31 February and the like
    return { y, m, d, key: `${y}-${pad(m)}-${pad(d)}`, t };
  }
  function parseDate(raw) {
    let s = String(raw || '').trim();
    if (!s) return null;
    s = s.replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+/i, '');
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return makeDate(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
    if (m) { let y = +m[3]; if (y < 100) y += 2000; return CFG.usDates ? makeDate(y, +m[1], +m[2]) : makeDate(y, +m[2], +m[1]); }
    m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})$/);
    if (m) { const mi = MON.findIndex(x => x.toLowerCase() === m[2].slice(0, 3).toLowerCase()); if (mi >= 0) return makeDate(+m[3], mi + 1, +m[1]); }
    m = s.match(/^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
    if (m) { const mi = MON.findIndex(x => x.toLowerCase() === m[1].slice(0, 3).toLowerCase()); if (mi >= 0) return makeDate(+m[3], mi + 1, +m[2]); }
    return null;
  }
  // Letters to change to turn one word into another, for matching misspellings.
  function editDistance(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
      prev = cur;
    }
    return prev[b.length];
  }
  const NEAR = new Map();
  // A faction name, short name or nickname in any capitals; a misspelling up to 2 letters off a name of 5 or more letters also counts.
  function knownFaction(raw) {
    const t = String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (!t) return null;
    if (FACTION_KEY.has(t)) return FACTION_KEY.get(t);
    if (NEAR.has(t)) return NEAR.get(t);
    let best = null, bestD = 3;
    if (t.length >= 5) FACTION_KEY.forEach((f, k) => { if (k.length >= 5) { const d = editDistance(t, k); if (d < bestD) { bestD = d; best = f; } } });
    NEAR.set(t, best);
    return best;
  }
  function vagabondChar(t, fuzzy = true) {
    if (!t) return null;
    const exact = VAGABONDS.find(n => n.toLowerCase() === t);
    if (exact) return exact;
    if (VB_ALIAS[t]) return VB_ALIAS[t];
    if (!fuzzy || t.length < 4) return null;
    let best = null, bestD = t.length >= 5 ? 3 : 2;
    VAGABONDS.forEach(n => { const d = editDistance(t, n.toLowerCase()); if (d < bestD) { bestD = d; best = n; } });
    return best;
  }
  function factionInfo(name) {
    const known = knownFaction(name);
    if (known) return known;
    const n = String(name || '').trim() || 'Unknown';
    return { name: n, short: n, mono: n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase(), color: '#7A8077', unknown: true };
  }
  // The Faction column: the faction, plus the Vagabond's character when given ("Vagabond (Tinker)", "Tinker Vagabond", "Tinker").
  function readFaction(raw) {
    const lo = String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (!lo) return null;
    if (FACTION_KEY.has(lo)) return { name: FACTION_KEY.get(lo).name, vb: null };
    const words = lo.replace(/[^a-z]+/g, ' ').trim();
    if (/vagabond/.test(lo)) {
      const rest = lo.replace(/vagabond/g, ' ').replace(/[^a-z]+/g, ' ').trim();
      if (!rest) return { name: 'Vagabond', vb: null };
      const ch = vagabondChar(rest);
      if (ch) return { name: 'Vagabond', vb: ch };
    }
    const bare = vagabondChar(words, false);
    if (bare) return { name: 'Vagabond', vb: bare };
    const near = knownFaction(raw);
    if (near) return { name: near.name, vb: null };
    const fuzzy = vagabondChar(words);
    if (fuzzy) return { name: 'Vagabond', vb: fuzzy };
    return { name: factionInfo(raw).name, vb: null };
  }
  const mapName = s => {
    const t = String(s || '').trim().replace(/\s+/g, ' '), lo = t.toLowerCase();
    const exact = MAPS.find(m => m.toLowerCase() === lo);
    if (exact || lo.length < 3) return exact || t;
    const near = MAPS.map(m => [m, editDistance(lo, m.toLowerCase())]).sort((a, b) => a[1] - b[1])[0];
    return near[1] <= (lo.length >= 6 ? 2 : 1) ? near[0] : t;
  };
  const setupMaps = () => [...new Set(listOr(CFG.setupMaps, ['Autumn', 'Winter', 'Lake', 'Mountain']).map(mapName))];
  function readDeck(raw) {
    const t = String(raw || '').trim().replace(/\s+/g, ' '), lo = t.toLowerCase();
    if (!t) return '';
    const exact = SETUP_DECKS.find(d => d.toLowerCase() === lo || `${d.toLowerCase()} deck` === lo);
    if (exact) return exact;
    if (/exile|partisan|^e ?(&|and) ?p\b|^ep$/.test(lo)) return SETUP_DECKS.find(d => /exile|partisan/i.test(d)) || 'Exiles and Partisans';
    if (/standard|base|normal|default|original/.test(lo)) return SETUP_DECKS.find(d => /standard/i.test(d)) || 'Standard';
    return t;
  }

  // Rows into games. A run of rows with the same game number is one game; each row is one faction's result.
  // A Player column, if the sheet has one, is ignored.
  function buildGames(rows) {
    if (!rows.length) return [];
    const head = rows[0].map(h => h.trim().toLowerCase());
    const col = (...names) => {
      for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; }
      for (const n of names) { const i = head.findIndex(h => h.startsWith(n)); if (i >= 0) return i; }
      return -1;
    };
    const ci = { game: col('game'), start: col('started', 'start', 'date'), end: col('finished', 'finish', 'ended', 'end'), faction: col('faction'), result: col('result'), score: col('score'), map: col('map'), deck: col('deck'), notes: col('notes', 'note') };
    if (ci.game < 0 || ci.faction < 0) throw new Error('format');
    const getter = r => k => (ci[k] >= 0 ? String(r[ci[k]] ?? '').trim() : '');
    const blocks = [];
    for (const r of rows.slice(1)) {
      const get = getter(r), id = get('game');
      if (!id || !get('faction')) continue;
      const last = blocks[blocks.length - 1];
      if (last && last.id === id) last.rows.push(r); else blocks.push({ id, rows: [r] });
    }
    const byKey = new Map(), games = [];
    let carried = null;
    for (const b of blocks) {
      let bStart = null, bEnd = null;
      b.rows.forEach(r => { const get = getter(r); bStart = bStart || parseDate(get('start')); bEnd = bEnd || parseDate(get('end')); });
      const own = bEnd || bStart, after = carried;
      if (own) carried = own;
      // A game belongs to the year it finished (or started); an undated one to the year of the last date above it.
      const year = own ? own.y : after ? after.y : null;
      const key = `${year ?? 'undated'}-${b.id}`;
      let g = byKey.get(key);
      if (!g) { g = { id: b.id, key, year, num: parseFloat(b.id), start: null, end: null, after, map: '', deck: '', notes: [], rows: [], idx: games.length }; byKey.set(key, g); games.push(g); }
      for (const r of b.rows) {
        const get = getter(r);
        const res = get('result').toLowerCase();
        // A place in the Result column ("3rd", "3") sets that row's place; "1st" is a win, and a plain "1" meant won.
        const placeM = res.match(/^(\d+)\s*(st|nd|rd|th)?(\s*place)?$/);
        const placeNum = placeM && (placeM[2] || placeM[1] !== '1') ? parseInt(placeM[1], 10) : null;
        const win = placeNum === 1 || /^(won|win|winner|w|yes|true|1)\b/.test(res) || /^(points|dominance|coalition)\b/.test(res);
        const fixed = placeNum && placeNum > 1 ? placeNum : null;
        const winType = !win ? null : res.includes('dominance') ? 'dominance' : res.includes('coalition') ? 'coalition' : 'points';
        const scoreNum = parseFloat(get('score').replace(/[^\d.-]/g, ''));
        const start = parseDate(get('start')), end = parseDate(get('end'));
        if (!g.start && start) g.start = start;
        if (!g.end && end) g.end = end;
        if (!g.map && get('map')) g.map = mapName(get('map'));
        if (!g.deck && get('deck')) g.deck = readDeck(get('deck'));
        if (get('notes')) g.notes.push(get('notes'));
        const fac = readFaction(get('faction'));
        g.rows.push({ faction: fac.name, vb: fac.vb, win, winType, fixed, score: Number.isFinite(scoreNum) ? scoreNum : null, n: g.rows.length });
      }
    }
    games.forEach(g => {
      g.date = g.end || g.start;
      g.days = g.start && g.end ? Math.max(0, Math.round((g.end.t - g.start.t) / 864e5)) : null;
    });
    const dated = games.filter(g => g.date);
    games.forEach(g => {
      if (g.year != null) return;
      const next = dated.find(x => x.idx > g.idx);
      g.year = next ? next.date.y : new Date().getFullYear();
      g.before = next ? next.date : null;
      const key = `${g.year}-${g.id}`;
      if (!byKey.has(key)) { byKey.delete(g.key); g.key = key; byKey.set(key, g); }
    });
    const when = g => (g.date ? g.date.t : g.after ? g.after.t + 1 : g.before ? g.before.t - 1 : 0);
    games.sort((a, b) => (when(a) - when(b)) || ((a.num || 0) - (b.num || 0)) || (a.idx - b.idx));
    const finishKey = r => (r.win ? 'W' : r.fixed ? `F${r.fixed}` : r.score != null ? `S${r.score}` : 'none');
    games.forEach(g => {
      // Winners first, then by score; rows with a set place go in at that place, after any winners.
      const free = g.rows.filter(r => !r.fixed).sort((a, b) => (b.win - a.win) || ((b.score ?? -1) - (a.score ?? -1)) || a.n - b.n);
      const set = g.rows.filter(r => r.fixed).sort((a, b) => a.fixed - b.fixed);
      const ordered = [];
      while (free.length || set.length) {
        const slotFree = set.length && set[0].fixed <= ordered.length + 1 && !(free[0] && free[0].win);
        ordered.push(slotFree || !free.length ? set.shift() : free.shift());
      }
      g.rows = ordered;
      let place = 0, prev;
      g.rows.forEach((r, j) => { const k = finishKey(r); if (k !== prev) place = j + 1; prev = k; r.place = r.win || r.fixed || r.score != null ? place : null; });
      g.winners = g.rows.filter(r => r.win);
      g.winType = g.winners[0] ? g.winners[0].winType : null;
      // No winner and no finish date yet: still being played.
      g.live = !g.winners.length && !g.end;
      g.n = g.rows.length;
      // How close it was: the winning score against the best score that didn't win (points wins only).
      const ws = g.winners.map(r => r.score).filter(s => s != null), others = g.rows.filter(r => !r.win && r.score != null).map(r => r.score);
      g.margin = g.winType === 'points' && ws.length && others.length ? Math.max(...ws) - Math.max(...others) : null;
      g.topScore = ws.length ? Math.max(...ws) : null;
    });
    return games;
  }

  /* ---------- Working out the numbers ---------- */
  function analyse(games) {
    const done = games.filter(g => !g.live);
    const factions = new Map();
    const F = name => {
      if (!factions.has(name)) factions.set(name, { name, info: factionInfo(name), plays: 0, wins: 0, fair: 0, scores: [], places: [], maps: new Map(), decks: new Map(), sizes: new Map(), vs: new Map(), types: { points: 0, dominance: 0, coalition: 0 }, chars: new Map(), recent: [], top: null });
      return factions.get(name);
    };
    const bump = (m, k, win) => { if (!k && k !== 0) return; const x = m.get(k) || { plays: 0, wins: 0 }; x.plays++; if (win) x.wins++; m.set(k, x); };
    const maps = new Map(), decks = new Map(), sizes = new Map(), lineups = new Map(), pairs = new Map();
    const placeScores = new Map();
    done.forEach(g => {
      const seen = new Set();
      g.rows.forEach(r => {
        const f = F(r.faction);
        f.plays++; if (r.win) { f.wins++; f.types[r.winType]++; }
        f.fair += 1 / g.n;
        if (r.score != null) f.scores.push(r.score);
        if (r.place) f.places.push(r.place);
        bump(f.maps, g.map, r.win); bump(f.decks, g.deck, r.win); bump(f.sizes, g.n, r.win);
        if (r.faction === 'Vagabond') bump(f.chars, r.vb || '', r.win);
        f.recent.push({ g, r });
        if (r.score != null && (!f.top || r.score > f.top.r.score)) f.top = { g, r };
        if (r.place && r.score != null) { const l = placeScores.get(r.place) || []; l.push(r.score); placeScores.set(r.place, l); }
        seen.add(r.faction);
      });
      // Head to head: who finished ahead, for each pair of different factions in the game with places.
      g.rows.forEach(a => g.rows.forEach(b => {
        if (a === b || a.faction === b.faction || !a.place || !b.place) return;
        const m = F(a.faction).vs, x = m.get(b.faction) || { games: 0, ahead: 0, behind: 0 };
        x.games++; if (a.place < b.place) x.ahead++; else if (a.place > b.place) x.behind++;
        m.set(b.faction, x);
      }));
      const mapStat = maps.get(g.map || '') || { games: [], wins: new Map() };
      mapStat.games.push(g); g.winners.forEach(r => mapStat.wins.set(r.faction, (mapStat.wins.get(r.faction) || 0) + 1));
      if (g.map) maps.set(g.map, mapStat);
      if (g.deck) { const d = decks.get(g.deck) || { games: [], wins: new Map() }; d.games.push(g); g.winners.forEach(r => d.wins.set(r.faction, (d.wins.get(r.faction) || 0) + 1)); decks.set(g.deck, d); }
      const s = sizes.get(g.n) || { games: [], wins: new Map() }; s.games.push(g); g.winners.forEach(r => s.wins.set(r.faction, (s.wins.get(r.faction) || 0) + 1)); sizes.set(g.n, s);
      const lk = g.rows.map(r => r.faction).sort().join('|');
      const lu = lineups.get(lk) || { factions: g.rows.map(r => r.faction).sort(), games: [], wins: new Map() };
      lu.games.push(g); g.winners.forEach(r => lu.wins.set(r.faction, (lu.wins.get(r.faction) || 0) + 1)); lineups.set(lk, lu);
      const list = [...seen].sort();
      list.forEach((a, i) => list.slice(i + 1).forEach(b => { const k = `${a}|${b}`; pairs.set(k, (pairs.get(k) || 0) + 1); }));
    });
    factions.forEach(f => {
      f.rate = f.plays ? f.wins / f.plays : 0;
      f.fairRate = f.plays ? f.fair / f.plays : 0;
      f.avgScore = avg(f.scores);
      f.avgPlace = avg(f.places);
      f.recent = f.recent.slice(-10);
    });
    const winScores = done.map(g => g.topScore).filter(s => s != null);
    const months = new Map();
    done.forEach(g => { if (g.date) { const k = `${g.date.y}-${pad(g.date.m)}`; months.set(k, (months.get(k) || 0) + 1); } });
    return {
      games: done, factions, maps, decks, sizes, lineups, pairs, placeScores, months,
      winScores, types: ['points', 'dominance', 'coalition'].map(t => [t, done.filter(g => g.winType === t).length]),
      lengths: done.filter(g => g.days != null),
    };
  }
  const factionsByRate = m => [...m.factions.values()].sort((a, b) => b.rate - a.rate || b.plays - a.plays || a.name.localeCompare(b.name));

  /* ---------- State ---------- */
  const state = { all: [], years: [], year: null, model: null, source: null, at: 0, error: null, loading: false, gridMetric: 'rate', factionSort: 'rate', scroll: {} };
  const M = () => state.model;
  const yearLabel = () => (state.year === 'all' ? 'all time' : String(state.year));
  function defaultYear() {
    const now = new Date().getFullYear();
    if (OPEN_ON !== 'auto') return OPEN_ON;
    return state.years.includes(now) ? now : state.years[0] ?? now;
  }
  function applyYear() {
    const games = state.all.filter(g => state.year === 'all' || g.year === state.year);
    state.model = analyse(games);
  }
  function setData(csv, source, at) {
    try {
      state.all = buildGames(parseCSV(csv || ''));
      state.years = [...new Set(state.all.map(g => g.year).filter(y => y != null))].sort((a, b) => b - a);
      if (state.year == null || (state.year !== 'all' && !state.years.includes(state.year) && state.year !== defaultYear())) state.year = defaultYear();
      applyYear();
      state.source = source; state.at = at || Date.now();
      if (state.error === 'format') state.error = null;
    } catch (e) {
      state.error = 'format';
    }
  }

  /* ---------- Pieces ---------- */
  const ftok = (name, size = '') => { const f = factionInfo(name); return `<span class="tok ${size}${light(f.color) ? ' dk' : ''}" style="--c:${f.color}" aria-hidden="true">${esc(f.mono)}</span>`; };
  const mtok = (map, size = '') => { const c = MAP_COLOURS[map] || '#7A8077'; return `<span class="tok round ${size}${light(c) ? ' dk' : ''}" style="--c:${c}" aria-hidden="true">${MAP_ICONS[map] ? svg(MAP_ICONS[map], 2.2) : esc(String(map || '?').charAt(0).toUpperCase())}</span>`; };
  const dtok = (deck, size = '') => `<span class="tok ${size}" style="--c:${/exile|partisan/i.test(deck) ? '#A0748F' : /standard/i.test(deck) ? '#6F8FB0' : '#7A8077'}" aria-hidden="true">${ICON.cards}</span>`;
  const rowName = r => (r.vb ? `Vagabond (${r.vb})` : factionInfo(r.faction).name);
  const fairBar = f => `<div class="bar" aria-hidden="true"><i style="width:${Math.round(f.rate * 100)}%"></i><b style="left:${Math.round(f.fairRate * 100)}%"></b></div>`;
  const dots = list => `<span class="dots" role="img" aria-label="Last ${list.length}: ${list.map(x => (x.r.win ? 'won' : x.r.place ? ord(x.r.place) : 'no place')).join(', ')}">${list.map(x => `<i class="${x.r.win ? 'w' : x.r.place === 2 ? 'p2' : ''}">${x.r.win ? 1 : x.r.place || '–'}</i>`).join('')}</span>`;
  const head = (title, sub, back) => `${back ? `<a class="back" href="${back[0]}">${ICON.back}${esc(back[1])}</a>` : ''}<header class="top"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${back ? '' : picker()}</header>`;
  function picker() {
    const years = [...state.years];
    if (typeof state.year === 'number' && !years.includes(state.year)) years.push(state.year);
    years.sort((a, b) => b - a);
    return `<select class="yearsel" data-year aria-label="Year">${years.map(y => `<option value="${y}"${y === state.year ? ' selected' : ''}>${y}</option>`).join('')}<option value="all"${state.year === 'all' ? ' selected' : ''}>All time</option></select>`;
  }
  function banner() {
    if (state.source === 'demo') return `<p class="banner">These are sample games. ${CSV_URL ? 'Set <b>useSheet</b> to true in <b>config.js</b> to show yours.' : 'Add your Google Sheet link to <b>config.js</b> to show yours.'}</p>`;
    if (state.error === 'not-csv') return '<p class="banner err">The sheet link isn\'t sending game data. In Google Sheets, use File, Share, Publish to web, choose the Games sheet and Comma-separated values, then paste that link into config.js.</p>';
    if (state.error === 'format') return '<p class="banner err">The sheet\'s first row needs at least the headings Game and Faction, alongside Started, Finished, Result, Score, Map, Deck and Notes.</p>';
    if (state.error === 'offline' && state.all.length) return `<p class="banner">Couldn't reach the sheet, so these are the games from ${esc(updatedText())}.</p>`;
    return '';
  }
  function updatedText() {
    const mins = Math.round((Date.now() - state.at) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${plural(mins, 'minute')} ago`;
    const d = new Date(state.at);
    return `${d.getDate()} ${MON[d.getMonth()]} at ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function emptyState() {
    if (!state.all.length && state.error === 'offline') return '<div class="card empty"><h2>Can\'t reach the sheet</h2><p>Connect to the internet once to load the games. After that they\'re saved for offline.</p></div>';
    if (!state.all.length && (state.error === 'not-csv' || state.error === 'format')) return '<div class="card empty"><h2>No games to show</h2><p>The note above says what to fix.</p></div>';
    if (!state.all.length && state.loading) return '<div class="card empty"><h2>Loading the games</h2></div>';
    if (!state.all.length) return '<div class="card empty"><h2>No games yet</h2><p>Add your first game to the sheet: one row for each faction, with its result and score.</p></div>';
    const other = state.years.find(y => y !== state.year);
    return `<div class="card empty"><h2>No games in ${esc(yearLabel())}</h2><p>They'll appear here once they're in the sheet.</p>${other ? `<button type="button" class="btn ghost" data-act="year" data-y="${other}">See ${other}</button>` : ''}</div>`;
  }
  const statRow = (tok, name, x, href, extra = '') => {
    const inner = `${tok}<div><div class="nm">${esc(name)}</div><div class="meta">${plural(x.wins, 'win')} from ${plural(x.plays, 'game')}${extra}</div><div class="bar"><i style="width:${pct(x.wins, x.plays)}%"></i></div></div><div class="num">${pct(x.wins, x.plays)}%<small>won</small></div>`;
    return href ? `<a class="row" href="${href}">${inner}</a>` : `<div class="row">${inner}</div>`;
  };
  const factionRow = f => `<a class="row" href="${link('faction', f.name)}">${ftok(f.name)}<div><div class="nm">${esc(f.info.name)}</div><div class="meta">${plural(f.wins, 'win')} from ${plural(f.plays, 'game')}${f.avgScore != null ? `, scores ${one(f.avgScore)}` : ''}</div>${fairBar(f)}</div><div class="num">${Math.round(f.rate * 100)}%<small>won</small></div></a>`;

  /* ---------- Home ---------- */
  function viewHome() {
    const m = M();
    const top = head('Woodland Almanac', `How the factions do in our Root games${!DEMO ? `<button type="button" class="iconbtn" data-act="refresh" aria-label="Refresh">${ICON.refresh}</button><span class="upd" id="updated">${state.at ? `Updated ${esc(updatedText())}` : ''}</span>` : ''}`);
    if (!m || !m.games.length) return top + banner() + emptyState();
    const fs = factionsByRate(m), played = fs.length;
    const margins = m.games.map(g => g.margin).filter(x => x != null), lens = m.lengths.map(g => g.days);
    const nx = nextSetup();
    return top + banner() + `<div class="card hero"><div class="big"><b>${m.games.length}</b><span>${m.games.length === 1 ? 'game' : 'games'} in ${esc(yearLabel())}</span></div>
      <div class="kpis"><div><b>${played}<small> of 13</small></b><span>Factions played</span></div><div><b>${margins.length ? one(avg(margins)) : '–'}</b><span>Average winning margin</span></div><div><b>${lens.length ? one(avg(lens)) : '–'}</b><span>Days a game</span></div></div></div>
      <section class="sec"><h2>Faction table</h2><p class="hint">Win rate, with the line showing each faction's fair share for the number of factions in its games. Tap one for more.</p><div class="card rows">${fs.slice(0, 6).map(factionRow).join('')}</div>${fs.length > 6 ? `<a class="more" href="#/factions">All ${fs.length} factions</a>` : ''}</section>
      <a class="card nextup" href="#/setup"><span class="nu-top"><b>Next game</b><span class="go">Game setup</span></span><span class="nu">${mtok(nx.map, 's')}<span>${esc(nx.map)}</span>${dtok(nx.deck, 's')}<span>${esc(nx.deck)}</span></span></a>`;
  }

  /* ---------- Factions ---------- */
  function viewFactions() {
    const m = M();
    const top = head('Factions', '');
    if (!m || !m.games.length) return top + banner() + emptyState();
    const sorts = { rate: (a, b) => b.rate - a.rate || b.plays - a.plays, plays: (a, b) => b.plays - a.plays || b.rate - a.rate, score: (a, b) => (b.avgScore ?? -1) - (a.avgScore ?? -1) || b.plays - a.plays };
    const fs = [...m.factions.values()].sort((a, b) => sorts[state.factionSort](a, b) || a.name.localeCompare(b.name));
    const not = FACTIONS.filter(f => !m.factions.has(f.name));
    const opt = (v, label) => `<option value="${v}"${state.factionSort === v ? ' selected' : ''}>${label}</option>`;
    return top + banner() + `<div class="filters"><select data-act-change="sort" aria-label="Sort by">${opt('rate', 'Best win rate')}${opt('plays', 'Most played')}${opt('score', 'Best average score')}</select></div>
      <p class="hint">The line on each bar is the faction's fair share: what it would win if every faction in its games were equal.</p>
      <div class="card rows">${fs.map(factionRow).join('')}</div>
      ${not.length ? `<section class="sec"><h2>Not played ${state.year === 'all' ? 'yet' : `in ${state.year}`}</h2><div class="card chips">${not.map(f => `<a href="${link('faction', f.name)}">${ftok(f.name, 'xs')}${esc(f.short)}</a>`).join('')}</div></section>` : ''}`;
  }
  function viewFaction(name) {
    const info = factionInfo(name);
    const m = M(), f = m && m.factions.get(info.name);
    const wash = `<div class="wash" style="--c:${info.color}"></div>`;
    if (!f) return wash + head(info.name, `${info.unknown ? 'Not one of Root\'s factions, as written in the sheet' : `Not played in ${esc(yearLabel())}`}.`, ['#/factions', 'Factions']);
    const sub = `${info.type ? `${info.type === 'militant' ? 'Militant' : 'Insurgent'}. ` : ''}${plural(f.plays, 'game')} in ${esc(yearLabel())}`;
    const rows = (mp, tokFn, label, sort = (a, b) => b[1].plays - a[1].plays) => [...mp].filter(([k]) => k !== '').sort(sort).map(([k, x]) => statRow(tokFn(k), label(k), x)).join('');
    const vs = [...f.vs].sort((a, b) => b[1].games - a[1].games || a[0].localeCompare(b[0]));
    const types = Object.entries(f.types).filter(([, c]) => c);
    const chars = [...f.chars].filter(([k]) => k).sort((a, b) => b[1].plays - a[1].plays);
    const noChar = f.chars.get('');
    return wash + head(info.name, sub, ['#/factions', 'Factions']) + `<div class="card hero slim">
        <div class="kpis"><div><b>${Math.round(f.rate * 100)}%</b><span>Won (${plural(f.wins, 'win')})</span></div><div><b>${Math.round(f.fairRate * 100)}%</b><span>Fair share</span></div><div><b>${f.avgScore != null ? one(f.avgScore) : '–'}</b><span>Average score</span></div></div>
        <div class="formrow">${dots(f.recent)}<span>${f.avgPlace != null ? `Finishes ${one(f.avgPlace)} on average` : ''}</span></div></div>
      ${types.length ? `<section class="sec"><h2>How it wins</h2><div class="card rows">${types.map(([t, c]) => `<div class="kv"><span>${t === 'points' ? 'On points' : t === 'dominance' ? 'By dominance' : 'In a coalition'}</span><span class="val">${c}</span></div>`).join('')}</div></section>` : ''}
      ${chars.length || noChar ? `<section class="sec"><h2>Characters</h2><div class="card rows">${chars.map(([k, x]) => statRow(ftok('Vagabond'), k, x)).join('')}</div>${noChar ? `<p class="hint">${plural(noChar.plays, 'game')} logged without a character.</p>` : ''}</section>` : ''}
      ${f.maps.size ? `<section class="sec"><h2>Maps</h2><div class="card rows">${rows(f.maps, mtok, k => k)}</div></section>` : ''}
      ${f.decks.size ? `<section class="sec"><h2>Card decks</h2><div class="card rows">${rows(f.decks, dtok, k => k)}</div></section>` : ''}
      <section class="sec"><h2>Game size</h2><div class="card rows">${rows(f.sizes, k => `<span class="tok round" style="--c:#56605A">${k}</span>`, k => `${k}-faction games`, (a, b) => a[0] - b[0])}</div></section>
      ${vs.length ? `<section class="sec"><h2>Against the others</h2><p class="hint">How often it finished ahead of each faction when both were in the game.</p><div class="card rows">${vs.map(([o, x]) => `<a class="row" href="${link('faction', o)}">${ftok(o)}<div><div class="nm">${esc(factionInfo(o).name)}</div><div class="meta">Ahead ${x.ahead}, behind ${x.behind}${x.games - x.ahead - x.behind ? `, level ${x.games - x.ahead - x.behind}` : ''}</div><div class="bar"><i style="width:${pct(x.ahead, x.games)}%"></i></div></div><div class="num">${pct(x.ahead, x.games)}%<small>ahead</small></div></a>`).join('')}</div></section>` : ''}
      ${f.top ? `<section class="sec"><h2>Scores</h2><div class="card rows"><div class="kv"><span>Best score</span><span class="val">${plural(f.top.r.score, 'point')}</span></div><div class="kv"><span>Scored 20 or more</span><span class="val">${pct(f.scores.filter(x => x >= 20).length, f.scores.length)}% of games</span></div></div></section>` : ''}`;
  }

  /* ---------- Stats ---------- */
  function viewStats() {
    const m = M();
    const top = head('Stats', '');
    if (!m || !m.games.length) return top + banner() + emptyState();
    const links = [['maps', 'Maps'], ['grid', 'Factions by map'], ['decks', 'Decks'], ['scores', 'Scores'], ['close', 'How close'], ['lineups', 'Line-ups'], ['time', 'Over time']];
    const topWinner = s => { const best = [...s.wins].sort((a, b) => b[1] - a[1])[0]; return best ? `${factionInfo(best[0]).short} won ${best[1]}` : 'No winners yet'; };
    const groupRow = (tok, name, s) => {
      const mg = s.games.map(g => g.margin).filter(x => x != null);
      return `<div class="row">${tok}<div><div class="nm">${esc(name)}</div><div class="meta">${topWinner(s)}${mg.length ? `, won by ${one(avg(mg))} on average` : ''}</div></div><div class="num">${s.games.length}<small>${s.games.length === 1 ? 'game' : 'games'}</small></div></div>`;
    };
    const maps = [...m.maps].sort((a, b) => b[1].games.length - a[1].games.length);
    const decks = [...m.decks].sort((a, b) => b[1].games.length - a[1].games.length);
    const sizes = [...m.sizes].sort((a, b) => a[0] - b[0]);
    // Factions by map: each played faction against each map played, by win rate, average score or games.
    const fs = factionsByRate(m), mapCols = maps.map(([k]) => k);
    const metric = state.gridMetric;
    const cell = (f, mp) => {
      const x = f.maps.get(mp);
      if (!x) return '<td class="nil">–</td>';
      if (metric === 'plays') return `<td>${x.plays}</td>`;
      if (metric === 'score') { const sc = m.games.filter(g => g.map === mp).flatMap(g => g.rows.filter(r => r.faction === f.name && r.score != null).map(r => r.score)); return `<td>${sc.length ? one(avg(sc)) : '–'}</td>`; }
      const r = x.wins / x.plays;
      return `<td style="--a:${(0.12 + r * 0.6).toFixed(2)}" class="tint">${Math.round(r * 100)}%<small>${x.plays}</small></td>`;
    };
    const grid = mapCols.length ? `<div class="scroll"><table class="grid"><thead><tr><th>Faction</th>${mapCols.map(mp => `<th>${mtok(mp, 'xs')}<span>${esc(mp)}</span></th>`).join('')}</tr></thead><tbody>${fs.map(f => `<tr><th><a href="${link('faction', f.name)}">${ftok(f.name, 'xs')}${esc(f.info.short)}</a></th>${mapCols.map(mp => cell(f, mp)).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="hint">No maps logged yet.</p>';
    // Scores by finishing place
    const places = [...m.placeScores].sort((a, b) => a[0] - b[0]).filter(([, l]) => l.length);
    const peak = Math.max(1, ...places.map(([, l]) => avg(l)));
    const margins = m.games.map(g => g.margin).filter(x => x != null);
    const highWin = m.games.filter(g => g.topScore != null).sort((a, b) => b.topScore - a.topScore)[0];
    const bands = [['Within 2 points', x => x <= 2], ['3 to 5 points', x => x > 2 && x <= 5], ['6 to 10 points', x => x > 5 && x <= 10], ['More than 10 points', x => x > 10]].map(([l, t]) => [l, margins.filter(t).length]);
    const lineups = [...m.lineups.values()].filter(l => l.games.length >= 2).sort((a, b) => b.games.length - a.games.length).slice(0, 5);
    const pairs = [...m.pairs].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const lens = m.lengths.slice().sort((a, b) => a.days - b.days);
    // Over time: each month of the year, or each year in all time.
    const buckets = state.year === 'all'
      ? [...new Set(m.games.filter(g => g.date).map(g => g.date.y))].sort().map(y => [String(y).slice(2), String(y), m.games.filter(g => g.date && g.date.y === y).length])
      : MON.map((mo, i) => [mo[0], MONTHS[i], m.months.get(`${state.year}-${pad(i + 1)}`) || 0]);
    const busiest = Math.max(1, ...buckets.map(b => b[2]));
    const chars = [...(m.factions.get('Vagabond')?.chars || [])].filter(([k]) => k).sort((a, b) => b[1].plays - a[1].plays);
    const mtabs = [['rate', 'Win rate'], ['score', 'Average score'], ['plays', 'Games']];
    return top + banner() + `<nav class="quick" aria-label="Sections">${links.map(([id, l]) => `<a href="#/stats" data-jump="${id}">${l}</a>`).join('')}</nav>
      <section class="sec" id="s-maps"><h2>Maps</h2><p class="hint">Which faction has won most on each, and the average winning margin in points.</p><div class="card rows">${maps.map(([k, s]) => groupRow(mtok(k), k, s)).join('') || '<p class="hint">No maps logged yet.</p>'}</div></section>
      <section class="sec" id="s-grid"><h2>Factions by map</h2><div class="seg-tabs" role="group" aria-label="Show">${mtabs.map(([k, l]) => `<button type="button" data-metric="${k}" aria-pressed="${metric === k}">${l}</button>`).join('')}</div><div class="card">${grid}</div>${metric === 'rate' ? '<p class="hint">Small numbers are games played.</p>' : ''}</section>
      <section class="sec" id="s-decks"><h2>Card decks</h2><div class="card rows">${decks.map(([k, s]) => groupRow(dtok(k), k, s)).join('') || '<p class="hint" style="padding:12px 0">Fill in the Deck column to see how the decks compare.</p>'}</div></section>
      <section class="sec"><h2>Game size</h2><div class="card rows">${sizes.map(([k, s]) => groupRow(`<span class="tok round" style="--c:#56605A">${k}</span>`, `${k}-faction games`, s)).join('')}</div></section>
      <section class="sec" id="s-scores"><h2>Scores</h2><div class="card rows">
        <div class="kv"><span>Average winning margin</span><span class="val">${margins.length ? plural(one(avg(margins)), 'point') : '–'}</span></div>
        ${highWin ? `<div class="kv"><span>Highest winning score</span><span class="val">${highWin.topScore}</span></div>` : ''}
        ${m.types.map(([t, c]) => (c ? `<div class="kv"><span>${t === 'points' ? 'Won on points' : t === 'dominance' ? 'Won by dominance' : 'Won in a coalition'}</span><span class="val">${plural(c, 'game')}</span></div>` : '')).join('')}
      </div>${places.length ? `<h3 class="subh">Average score by finishing place</h3><div class="card cols" role="img" aria-label="${places.map(([p, l]) => `${ord(p)}: ${one(avg(l))}`).join(', ')}">${places.map(([p, l]) => `<div><b>${one(avg(l))}</b><span style="height:${Math.max(4, (100 * avg(l)) / peak)}%"${p === 1 ? ' class="gold"' : ''}></span><small>${ord(p)}</small></div>`).join('')}</div>` : ''}</section>
      <section class="sec" id="s-close"><h2>How close</h2><p class="hint">How far ahead the winner finished, in games won on points.</p>${margins.length ? `<div class="card rows">${bands.map(([l, c]) => `<div class="row bare"><div><div class="nm">${l}</div><div class="meta">${plural(c, 'game')}</div><div class="bar"><i style="width:${pct(c, margins.length)}%"></i></div></div><div class="num">${pct(c, margins.length)}%<small>of games</small></div></div>`).join('')}</div>` : '<div class="card empty"><p>This fills in once games won on points have scores.</p></div>'}</section>
      <section class="sec" id="s-lineups"><h2>Line-ups</h2>${lineups.length ? `<p class="hint">The same factions played together more than once, and who won.</p><div class="card rows">${lineups.map(l => `<div class="row lu"><span class="toks">${l.factions.map(x => ftok(x, 's')).join('')}</span><div><div class="nm">${esc(l.factions.map(x => factionInfo(x).short).join(', '))}</div><div class="meta">${[...l.wins].sort((a, b) => b[1] - a[1]).map(([x, c]) => `${esc(factionInfo(x).short)} won ${c}`).join(', ') || 'No winners recorded'}</div></div><div class="num">${l.games.length}<small>games</small></div></div>`).join('')}</div>` : '<p class="hint">No line-up has been played twice yet.</p>'}
        ${pairs.length ? `<h3 class="subh">Often in the same game</h3><div class="card rows">${pairs.map(([k, c]) => { const [a, b] = k.split('|'); return `<div class="row lu"><span class="toks">${ftok(a, 's')}${ftok(b, 's')}</span><div><div class="nm">${esc(factionInfo(a).short)} and ${esc(factionInfo(b).short)}</div></div><div class="num">${c}<small>games</small></div></div>`; }).join('')}</div>` : ''}</section>
      ${lens.length ? `<section class="sec"><h2>Game length</h2><div class="card rows"><div class="kv"><span>Average</span><span class="val">${plural(Math.round(avg(lens.map(g => g.days)) * 10) / 10, 'day')}</span></div><div class="kv"><span>Longest</span><span class="val">${plural(lens[lens.length - 1].days, 'day')}</span></div><div class="kv"><span>Quickest</span><span class="val">${lens[0].days ? plural(lens[0].days, 'day') : 'Same day'}</span></div></div></section>` : ''}
      ${chars.length ? `<section class="sec"><h2>Vagabond characters</h2><div class="card rows">${chars.map(([k, x]) => statRow(ftok('Vagabond'), k, x)).join('')}</div></section>` : ''}
      <section class="sec" id="s-time"><h2>Over time</h2><p class="hint">Games finished each ${state.year === 'all' ? 'year' : 'month'}.</p><div class="card cols" role="img" aria-label="${buckets.map(b => `${b[1]}: ${b[2]}`).join(', ')}">${buckets.map(b => `<div><b>${b[2] || ''}</b><span style="height:${b[2] ? Math.max(4, (100 * b[2]) / busiest) : 2}%"></span><small>${b[0]}</small></div>`).join('')}</div></section>`;
  }

  /* ---------- Game setup ---------- */
  // The map and deck for the next game: whichever has been used least this year, counting games still being played.
  // A tie goes to the deck used least with that map, then whichever was used longest ago, then the order in config.js.
  function nextSetup() {
    const y = new Date().getFullYear();
    const pool = state.all.filter(g => g.year === y);
    const tally = (options, of) => {
      const count = new Map(options.map(o => [o, 0])), last = new Map(options.map(o => [o, -1]));
      pool.forEach((g, i) => { const v = of(g); if (count.has(v)) { count.set(v, count.get(v) + 1); last.set(v, i); } });
      return { count, last };
    };
    const choose = (options, { count, last }, also) => [...options].sort((a, b) => (count.get(a) - count.get(b)) || (also ? also(a) - also(b) : 0) || (last.get(a) - last.get(b)))[0];
    const maps = setupMaps(), mt = tally(maps, g => g.map), map = choose(maps, mt);
    const dt = tally(SETUP_DECKS, g => g.deck), deck = choose(SETUP_DECKS, dt, x => pool.filter(g => g.map === map && g.deck === x).length);
    return { map, deck, year: y, maps: mt.count, decks: dt.count, games: pool.length, noDecks: pool.length > 0 && !pool.some(g => g.deck) };
  }
  function viewSetup() {
    const n = nextSetup();
    const rows = (counts, chosen, tokFn) => { const top = Math.max(1, ...counts.values()); return `<div class="card rows">${[...counts].map(([k, c]) => `<div class="row">${tokFn(k)}<div><div class="nm">${esc(k)}${k === chosen ? ' <span class="pill gold">Next</span>' : ''}</div><div class="bar"><i class="m" style="width:${(100 * c) / top}%"></i></div></div><div class="num">${c}<small>${c === 1 ? 'game' : 'games'}</small></div></div>`).join('')}</div>`; };
    return head('Game setup', 'The same setup for every game, and what to play next.', ['#/home', 'Almanac']) + `<section class="sec" style="margin-top:0"><h2>Next game</h2><div class="card hero slim nextgame">
        <div class="ng">${mtok(n.map, 'l')}<div><span>Map</span><b>${esc(n.map)}</b></div></div>
        <div class="ng">${dtok(n.deck, 'l')}<div><span>Card deck</span><b>${esc(n.deck)}</b></div></div>
        <p class="hint" style="margin:0">The ones used least in ${n.year}, counting games still being played, so the maps and decks even out over the year.</p></div></section>
      ${SETUP_RULES.length ? `<section class="sec"><h2>Rules for every game</h2><div class="card"><ul class="rules">${SETUP_RULES.map(r => `<li>${ICON.check}<span>${esc(r)}</span></li>`).join('')}</ul></div></section>` : ''}
      <section class="sec"><h2>So far in ${n.year}</h2><p class="hint">${n.games ? `Across ${plural(n.games, 'game')}, including any still being played.` : 'No games yet this year, so it starts with the first in the list.'}</p>
        <h3 class="subh">Maps</h3>${rows(n.maps, n.map, k => mtok(k))}<h3 class="subh">Card decks</h3>${rows(n.decks, n.deck, k => dtok(k))}
        ${n.noDecks ? '<p class="hint" style="margin-top:10px">Fill in the Deck column on the Games tab so the app can keep the decks even too.</p>' : ''}</section>`;
  }

  /* ---------- Showing it ---------- */
  const TABS = { home: 'home', setup: 'home', factions: 'factions', faction: 'factions', stats: 'stats' };
  const routeOf = () => { const h = location.hash.replace(/^#\/?/, ''); const [r, ...rest] = h.split('/'); let arg = rest.join('/'); try { arg = decodeURIComponent(arg); } catch { /* keep as typed */ } return { r: TABS[r] ? r : 'home', arg }; };
  function render() {
    const { r, arg } = routeOf();
    const views = { home: viewHome, factions: viewFactions, faction: () => viewFaction(arg), stats: viewStats, setup: viewSetup };
    document.getElementById('view').innerHTML = views[r]();
    const tab = TABS[r];
    document.querySelectorAll('.tabbar a').forEach(a => (a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.title = r === 'home' ? 'Woodland Almanac' : `${{ factions: 'Factions', faction: factionInfo(arg).short, stats: 'Stats', setup: 'Game setup' }[r]}: Woodland Almanac`;
    paintRefresh();
  }
  function paintRefresh() {
    const b = document.querySelector('[data-act="refresh"]');
    if (b) b.classList.toggle('spin', state.loading);
    const u = document.getElementById('updated');
    if (u && state.at) u.textContent = `Updated ${updatedText()}`;
  }

  /* ---------- Loading ---------- */
  async function fetchCsv(url) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now(), { cache: 'no-store', signal: ctrl.signal });
      if (!res.ok) throw new Error(res.status >= 400 && res.status < 500 ? 'not-csv' : 'http');
      const text = await res.text();
      if (/^\s*</.test(text)) throw new Error('not-csv');
      return text;
    } finally { clearTimeout(timer); }
  }
  async function load() {
    if (DEMO) { setData(window.ALMANAC_DEMO_CSV || '', 'demo'); render(); return; }
    if (!/^https?:\/\//i.test(CSV_URL)) { state.error = 'not-csv'; render(); return; }
    if (!state.all.length) {
      try { const c = JSON.parse(localStorage.getItem(STORE) || 'null'); if (c && c.csv) { setData(c.csv, 'cache', c.at); render(); } } catch { /* a bad saved copy */ }
    }
    state.loading = true; paintRefresh();
    try {
      const text = await fetchCsv(CSV_URL);
      setData(text, 'live');
      if (state.error !== 'format') { state.error = null; try { localStorage.setItem(STORE, JSON.stringify({ csv: text, at: state.at })); } catch { /* storage full or blocked */ } }
    } catch (e) {
      state.error = e.message === 'not-csv' ? 'not-csv' : 'offline';
    }
    state.loading = false;
    render();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-metric],[data-jump]');
    if (!el) return;
    if (el.dataset.metric) { state.gridMetric = el.dataset.metric; render(); return; }
    if (el.dataset.jump) { e.preventDefault(); const t = document.getElementById(`s-${el.dataset.jump}`); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    const act = el.dataset.act;
    if (act === 'refresh' && !state.loading) load();
    else if (act === 'year') { state.year = Number(el.dataset.y); applyYear(); render(); window.scrollTo(0, 0); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-year]')) { state.year = t.value === 'all' ? 'all' : Number(t.value); applyYear(); render(); }
    else if (t.dataset.actChange === 'sort') { state.factionSort = t.value; render(); }
  });
  let lastHash = location.hash;
  addEventListener('hashchange', () => {
    state.scroll[lastHash] = window.scrollY;
    lastHash = location.hash;
    render();
    window.scrollTo(0, state.scroll[location.hash] || 0);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !DEMO && Date.now() - state.at > 60000) load(); });
  setInterval(paintRefresh, 30000);

  render();
  load();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    // When a new version of the app takes over, reload once so its files show straight away.
    const hadOne = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOne && !reloading) { reloading = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
  }
  window.__almanac = { parseCSV, buildGames, analyse, nextSetup, model: () => state.model };
})();
