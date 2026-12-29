// 게임 규칙과 컴퓨터 상대. 화면과 무관하므로 단독으로 시험할 수 있다.
// 카드 번호 = 방향(0~7, 위에서 시계 방향) * 3 + (칸 수 - 1). 방향은 카드 주인이 앉은 자리 기준.
(function (root) {
  const D = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  const N = 9, HAND = 5, HEROES = 4, STONES = 52;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dirOf = (p, c) => ((c / 3 | 0) + (p ? 4 : 0)) % 8;
  const stepOf = c => c % 3 + 1;

  function create(first) {
    const deck = shuffle([...Array(24).keys()]);
    return { b: Array(81).fill(0), crown: 40, hands: [deck.splice(0, HAND), deck.splice(0, HAND)], heroes: [HEROES, HEROES],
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
  // level 0 쉬움, 1 보통, 2 어려움
  function think(s, level) {
    const ms = moves(s); if (!ms.length) return { pass: true };
    const depth = [1, 2, 8][level], noise = [14, 5, .1][level];
    let best, top = -Infinity;
    for (const m of ms) { const v = -search(apply(clone(s), m, true), depth - 1, -Infinity, Infinity) + Math.random() * noise; if (v > top) { top = v; best = m; } }
    return best;
  }
  const api = { create, clone, target, moves, apply, lands, score, winner, think, dirOf, stepOf, HAND, HEROES };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
