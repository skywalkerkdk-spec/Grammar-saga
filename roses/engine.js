// 게임 규칙과 컴퓨터 상대. 화면과 무관하므로 단독으로 시험할 수 있다.
// 카드 번호 = 방향(0~7, 위에서 시계 방향) * 3 + (칸 수 - 1). 방향은 카드 주인이 앉은 자리 기준.
(function (root) {
  const D = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  const N = 9, HAND = 5, HEROES = 4, STONES = 52;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dirOf = (p, c) => ((c / 3 | 0) + (p ? 4 : 0)) % 8;
  const stepOf = c => c % 3 + 1;

  function create(first, extra = 0) { // extra: 흰 편(컴퓨터)이 더 받는 영웅 수
    const deck = shuffle([...Array(24).keys()]);
    return { b: Array(81).fill(0), crown: 40, hands: [deck.splice(0, HAND), deck.splice(0, HAND)], heroes: [HEROES, HEROES + extra],
      deck, discard: [], stones: STONES, turn: first, passes: 0, over: false };
  }
  const clone = s => ({ ...s, b: s.b.slice(), hands: [s.hands[0].slice(), s.hands[1].slice()], heroes: s.heroes.slice(), deck: s.deck.slice(), discard: s.discard.slice() });

  function target(s, p, c) {
    const [dx, dy] = D[dirOf(p, c)], n = stepOf(c), x = s.crown % N + dx * n, y = (s.crown / N | 0) + dy * n;
    return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x;
  }
  function moves(s, p = s.turn) {
    const r = [];
    if (s.over) return r;
    s.hands[p].forEach((c, i) => {
      if (c < 0) return;
      const t = target(s, p, c);
      if (t < 0) return;
      if (!s.b[t]) r.push({ i, t, hero: false });
      else if (s.b[t] === 2 - p && s.heroes[p]) r.push({ i, t, hero: true });
    });
    if (s.hands[p].length < HAND) r.push({ draw: true });
    return r;
  }
  function apply(s, m, sim) {
    const p = s.turn;
    if (m.pass) { if (++s.passes >= 2) s.over = true; }
    else {
      s.passes = 0;
      if (m.draw) {
        if (sim) s.hands[p].push(-1); // 뽑을 카드는 컴퓨터도 모른다
        else { if (!s.deck.length) { s.deck = shuffle(s.discard); s.discard = []; } s.hands[p].push(s.deck.pop()); }
      } else {
        s.discard.push(s.hands[p].splice(m.i, 1)[0]);
        s.b[m.t] = p + 1; s.crown = m.t;
        if (m.hero) s.heroes[p]--; else if (--s.stones === 0) s.over = true;
      }
    }
    s.turn = 1 - p;
    return s;
  }
  // 가로세로로 이어진 영토의 크기 목록
  function lands(b, p) {
    const seen = new Uint8Array(81), out = [], st = [];
    for (let i = 0; i < 81; i++) {
      if (seen[i] || b[i] !== p + 1) continue;
      let n = 0; st.push(i); seen[i] = 1;
      const go = k => { if (!seen[k] && b[k] === p + 1) { seen[k] = 1; st.push(k); } };
      while (st.length) { const k = st.pop(), x = k % N; n++; if (x) go(k - 1); if (x < 8) go(k + 1); if (k > 8) go(k - 9); if (k < 72) go(k + 9); }
      out.push(n);
    }
    return out.sort((a, b) => b - a);
  }
  const score = (b, p) => lands(b, p).reduce((a, n) => a + n * n, 0);
  function winner(s) {
    const d = score(s.b, 0) - score(s.b, 1); if (d) return d > 0 ? 0 : 1;
    const c = s.b.filter(v => v === 1).length - s.b.filter(v => v === 2).length;
    return c ? (c > 0 ? 0 : 1) : -1;
  }
  function value(s, p) {
    const q = 1 - p, d = score(s.b, p) - score(s.b, q);
    if (s.over) return d * 10;
    return d + 5 * Math.min(1, s.stones / 12) * (s.heroes[p] - s.heroes[q]) + 1.2 * (s.hands[p].length - s.hands[q].length)
      + .8 * (moves(s, p).length - moves(s, q).length);
  }
  function search(s, depth, a, z) {
    if (!depth || s.over) return value(s, s.turn);
    let ms = moves(s); if (!ms.length) ms = [{ pass: true }];
    for (const m of ms) { const v = -search(apply(clone(s), m, true), depth - 1, -z, -a); if (v > a) a = v; if (a >= z) break; }
    return a;
  }
  // level 0 쉬움, 1 보통, 2 어려움(강한 두뇌, 한 수에 약 1초), 3 최강(같은 두뇌 + 영웅 2장 더)
  function think(s, level) {
    if (level > 1) return master(s, 1000, 12);
    const ms = moves(s); if (!ms.length) return { pass: true };
    const depth = [2, 8][level], noise = [5, .1][level];
    let best, top = -Infinity;
    for (const m of ms) { const v = -search(apply(clone(s), m, true), depth - 1, -Infinity, Infinity) + Math.random() * noise; if (v > top) { top = v; best = m; } }
    return best;
  }
  // ---- 강한 두뇌 ----
  // 뽑을 카드의 순서를 여러 가지로 가정하고, 가정마다 끝까지 수를 읽어 평균이 가장 좋은 수를 고른다.
  // 컴퓨터도 실제 카드 더미의 순서는 보지 않는다(남은 카드의 종류만 안다).
  const TG = [0, 1].map(p => Array.from({ length: 81 }, (_, crown) => Int8Array.from({ length: 24 }, (_, c) => target({ crown }, p, c))));
  const NB = Array.from({ length: 81 }, (_, k) => { const x = k % N, r = []; if (x) r.push(k - 1); if (x < 8) r.push(k + 1); if (k > 8) r.push(k - 9); if (k < 72) r.push(k + 9); return r; });
  const bits = m => { m -= (m >> 1) & 0x55555555; m = (m & 0x33333333) + ((m >> 2) & 0x33333333); return ((m + (m >> 4) & 0xF0F0F0F) * 0x1010101) >> 24; };
  const W = { hero: 9, card: 1.2, mob: 2 };
  const seenAt = new Int32Array(81), stk = new Int8Array(81); let mark = 0;
  let B, deck, limit, nodes, out;
  function diff() { // 붉은 점수 - 흰 점수
    let s = 0; mark++;
    for (let i = 0; i < 81; i++) {
      const c = B[i]; if (!c || seenAt[i] === mark) continue;
      let n = 0, sp = 0; stk[sp++] = i; seenAt[i] = mark;
      while (sp) { const k = stk[--sp], nb = NB[k]; n++; for (let j = 0; j < nb.length; j++) { const q = nb[j]; if (B[q] === c && seenAt[q] !== mark) { seenAt[q] = mark; stk[sp++] = q; } } }
      s += c === 1 ? n * n : -n * n;
    }
    return s;
  }
  function mob(p, crown, h, hero) { let n = 0; const T = TG[p][crown]; for (let m = h; m; m &= m - 1) { const t = T[31 - Math.clz32(m & -m)]; if (t >= 0) { const v = B[t]; if (!v) n += 1; else if (v === 2 - p && hero) n += .6; } } return n; }
  function dfs(p, crown, h0, h1, r0, r1, dp, disc, stones, passes, depth, a, z) {
    if ((++nodes & 1023) === 0 && Date.now() > limit) { out = true; return 0; }
    if (!stones || passes > 1) return diff() * (p ? -10 : 10);
    if (depth <= 0) {
      const f = Math.min(1, stones / 10);
      const v = diff() + W.hero * f * (r0 - r1) + W.card * (bits(h0) - bits(h1)) + W.mob * (mob(0, crown, h0, r0) - mob(1, crown, h1, r1));
      return p ? -v : v;
    }
    const h = p ? h1 : h0, hero = p ? r1 : r0, T = TG[p][crown], me = p + 1; let any = false, v;
    const L = [];
    for (let m = h; m; m &= m - 1) {
      const c = 31 - Math.clz32(m & -m), t = T[c]; if (t < 0) continue;
      const o = B[t]; if (o === me || (o && !hero)) continue;
      let k = o ? 1 : 0; const nb = NB[t]; for (let j = 0; j < nb.length; j++) if (B[nb[j]]) k += 1; L.push(k << 16 | t << 8 | c);
    }
    L.sort((x, y) => y - x);
    for (const e of L) {
      any = true; const c = e & 255, t = e >> 8 & 255, o = B[t], b = 1 << c, u = o ? 1 : 0;
      B[t] = me;
      v = p ? -dfs(0, t, h0, h1 ^ b, r0, r1 - u, dp, disc | b, stones - 1 + u, 0, depth - 1, -z, -a) : -dfs(1, t, h0 ^ b, h1, r0 - u, r1, dp, disc | b, stones - 1 + u, 0, depth - 1, -z, -a);
      B[t] = o; if (out) return 0;
      if (v > a) a = v; if (a >= z) return a;
    }
    if (bits(h) < HAND) {
      any = true; let c, nd = disc, np = dp;
      if (dp < deck.length) { c = deck[dp]; np++; } else { const low = disc & -disc; c = 31 - Math.clz32(low); nd = disc ^ low; }
      const b = 1 << c;
      v = p ? -dfs(0, crown, h0, h1 | b, r0, r1, np, nd, stones, 0, depth - 1, -z, -a) : -dfs(1, crown, h0 | b, h1, r0, r1, np, nd, stones, 0, depth - 1, -z, -a);
      if (out) return 0; if (v > a) a = v; if (a >= z) return a;
    }
    if (!any) { v = -dfs(1 - p, crown, h0, h1, r0, r1, dp, disc, stones, passes + 1, depth - 1, -z, -a); if (out) return 0; if (v > a) a = v; }
    return a;
  }
  function master(s, ms, samples, info) {
    const list = moves(s); if (!list.length) return { pass: true }; if (list.length === 1) return list[0];
    const p = s.turn, mask = a => a.reduce((x, c) => x | 1 << c, 0), end = Date.now() + ms;
    const H = s.hands.map(mask), D0 = mask(s.discard), decks = Array.from({ length: samples }, () => shuffle(s.deck.slice()));
    let best = list[0], order = list;
    for (let depth = 2; depth <= 40; depth++) {
      const sum = order.map(() => 0); let done = 0; limit = end; out = false; nodes = 0;
      for (const dk of decks) {
        const val = [];
        for (const m of order) {
          B = Int8Array.from(s.b); deck = dk; let h = H.slice(), r = s.heroes.slice(), dp = 0, disc = D0, st = s.stones, crown = s.crown;
          if (m.draw) { if (dk.length) h[p] |= 1 << dk[dp++]; else { const c = shuffle(s.discard.slice())[0]; h[p] |= 1 << c; disc ^= 1 << c; } }
          else { const b = 1 << s.hands[p][m.i]; h[p] ^= b; disc |= b; B[m.t] = p + 1; crown = m.t; if (m.hero) r[p]--; else st--; }
          val.push(-dfs(1 - p, crown, h[0], h[1], r[0], r[1], dp, disc, st, 0, depth - 1, -1e9, 1e9)); if (out) break;
        }
        if (out) break;
        val.forEach((v, i) => sum[i] += v); done++;
      }
      if (out && done < samples) { break; }
      const rank = order.map((m, i) => [sum[i], m]).sort((x, y) => y[0] - x[0]);
      order = rank.map(x => x[1]); best = order[0]; if (info) info.depth = depth;
      if (Date.now() - end > -ms * .45) break;
    }
    return best;
  }
  const api = { master, W, create, clone, target, moves, apply, lands, score, winner, think, dirOf, stepOf, HAND, HEROES };
  if (typeof importScripts === 'function') onmessage = e => postMessage({ id: e.data.id, m: think(e.data.s, e.data.level) });
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
