// Guess the Movie engine: builds questions from movies.json and narrows down the film.
(function (root) {
  const GENRE_Q = {
    Drama: "Is it a drama?", Comedy: "Is it a comedy?", Action: "Is it an action movie?", Crime: "Is it a crime movie?",
    Adventure: "Is it an adventure movie?", Thriller: "Is it a thriller?", Romance: "Is it a romance?", Horror: "Is it a horror movie?",
    Mystery: "Is it a mystery?", Fantasy: "Is it a fantasy movie?", Biography: "Is it a biopic about a real person?",
    "Sci-Fi": "Is it science fiction?", Animation: "Is it animated?", Family: "Is it a family movie for kids?",
    History: "Is it a historical movie?", Music: "Is music a big part of it?", War: "Is it a war movie?", Sport: "Is it a sports movie?",
    Documentary: "Is it a documentary?", Musical: "Is it a musical, with characters breaking into song?", Western: "Is it a western?",
    "Film-Noir": "Is it a classic film noir?"
  };

  function buildQs(data) {
    const M = data.movies, Q = [];
    const add = (text, cat, fn) => {
      const mem = [];
      M.forEach((m, i) => { if (fn(m, i)) mem.push(i); });
      if (mem.length) Q.push({ text, cat, mem: Int32Array.from(mem) });
    };
    for (const g in data.genres) if (GENRE_Q[g]) Q.push({ text: GENRE_Q[g], cat: "genre", mem: Int32Array.from(data.genres[g]) });
    for (const y of [1970, 1980, 1990, 2000, 2005, 2010, 2015, 2020, 2023, 2025]) add(`Did it come out before ${y}?`, "year", m => m[1] < y);
    add("Is it longer than 2 hours?", "len", m => m[2] >= 120);
    add("Is it longer than 2½ hours?", "len", m => m[2] >= 150);
    add("Is it a short movie, under about 95 minutes?", "len", m => m[2] > 0 && m[2] < 95);
    add("Is it considered an all-time great (8+ on IMDb)?", "rate", m => m[3] >= 80);
    add("Is it well reviewed (7+ on IMDb)?", "rate", m => m[3] >= 70);
    add("Is it generally thought of as a bad movie (under 6 on IMDb)?", "rate", m => m[3] < 60);
    add("Is it a massive hit that almost everyone has seen?", "pop", m => m[4] >= 1000);
    add("Is it a big, well-known movie (lots of people have seen it)?", "pop", m => m[4] >= 300);
    add("Is there a number in the title?", "title", m => /\d|\b(II|III|IV|VI|VII)\b/.test(m[0]));
    add("Does the title have a colon in it (like a subtitle)?", "title", m => m[0].includes(":"));
    add("Does the title start with \"The\"?", "title", m => /^The /.test(m[0]));
    add("Is the title just one word?", "title", m => !/\s/.test(m[0].trim()));
    for (const [k, name, mem] of data.people)
      Q.push({ text: k === "d" ? `Did ${name} direct it?` : `Is ${name} in it?`, cat: k === "d" ? "dir" : "cast", mem: Int32Array.from(mem) });
    return Q;
  }

  // a = how much "yes": 1, .75, .5, .25, 0
  function Game(Q, n) {
    this.Q = Q; this.n = n; this.reset();
  }
  Game.prototype.reset = function () {
    this.w = new Float64Array(this.n).fill(1 / this.n);
    this.asked = new Set(); this.log = []; this.wrong = [];
  };
  Game.prototype.apply = function (qi, a) {
    const w = this.w, hY = 0.04 + 0.92 * a, hN = 0.04 + 0.92 * (1 - a), mem = this.Q[qi].mem;
    for (let i = 0; i < w.length; i++) w[i] *= hN;
    const r = hY / hN;
    for (let j = 0; j < mem.length; j++) w[mem[j]] *= r;
    this.asked.add(qi); this.norm();
  };
  Game.prototype.norm = function () {
    let t = 0; const w = this.w;
    for (let i = 0; i < w.length; i++) t += w[i];
    if (t > 0) for (let i = 0; i < w.length; i++) w[i] /= t;
  };
  Game.prototype.answer = function (qi, a) { this.log.push([qi, a]); this.apply(qi, a); };
  Game.prototype.reject = function (mi) { this.wrong.push(mi); this.w[mi] = 0; this.norm(); };
  Game.prototype.replay = function (log, wrong) {
    this.reset();
    for (const [q, a] of log) this.answer(q, a);
    for (const m of wrong) this.reject(m);
  };
  Game.prototype.best = function () {
    let bi = -1, bw = -1; const w = this.w;
    for (let i = 0; i < w.length; i++) if (w[i] > bw) { bw = w[i]; bi = i; }
    return [bi, bw];
  };
  Game.prototype.pick = function (rand) {
    const w = this.w, c = [];
    for (let qi = 0; qi < this.Q.length; qi++) {
      if (this.asked.has(qi)) continue;
      const mem = this.Q[qi].mem; let p = 0;
      for (let j = 0; j < mem.length; j++) p += w[mem[j]];
      if (p < 0.004 || p > 0.996) continue;
      c.push([Math.abs(p - 0.5), qi]);
    }
    if (!c.length) return -1;
    c.sort((a, b) => a[0] - b[0]);
    const top = c.slice(0, this.log.length < 2 ? 4 : 2);
    return top[Math.floor((rand || Math.random)() * top.length)][1];
  };
  // returns {guess: index} or {ask: qi}
  Game.prototype.next = function (rand) {
    const n = this.log.length, [bi, share] = this.best(), q = this.pick(rand);
    if (q < 0 || n >= 35 || (n >= 6 && share > 0.8) || (n >= 16 && share > 0.5) || (n >= 24 && share > 0.3)) return { guess: bi };
    return { ask: q };
  };

  const api = { buildQs, Game, MAX_GUESSES: 4 };
  if (typeof module !== "undefined") module.exports = api; else root.GTM = api;
})(this);
