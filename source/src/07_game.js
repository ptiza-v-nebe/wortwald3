// ============================================================================
// game (v3): the engine. Several locations (worlds) with travel between them,
// Funke the talking spark who follows you, gentle hints (sparkles over things
// with a new word, "!" over whoever moves the story on), light self-tuning
// pacing, keyboard + touch controls, HUD, Word Book, menu, saving.
// ============================================================================
const SAVE_KEY = "wortwald3_save_v1";
const PART2 = ORDER.slice();
function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function storeSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }

class Game {
  constructor(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.auto = !!opts.auto; this.touch = false;
    this.art = new Art(); this.art.build();
    this.audio = new Audio();
    this.audio.speech.onError = err => { if (this._voiceErr) return; this._voiceErr = true; this.toast("Голос не звучит (" + err + "). Подробности: ESC → меню", MUTED); };
    this.state = "title"; this.titleSel = 0; this.time = 0;
    this.portraitCache = {};
    this.keys = new Set(); this.joy = null; this.runHeld = false; this.btns = [];
    this.darkCanvas = makeCanvas(WIDTH, HEIGHT);
    this.newState();
  }

  // ------------------------------------------------------------------ state
  newState() {
    this.worlds = {};
    this.known = {}; this.flags = new Set(); this.name = "Мика"; this.goalText = ""; this.chapterLabel = ""; this.chapter = 1;
    this.abilities = new Set(); this.script = null; this.action = null; this.queue = []; this.lastResult = null;
    this.toasts = []; this.particles = []; this.emotes = []; this.playTime = 0; this.cam = [0, 0];
    this.fadeLevel = 0; this.overlay = null; this.lastGerman = ""; this.shake = 0; this.bumpCool = 0;
    this.lantern = false; this.darkness = 0; this.portraitCache = {};
    this.streak = 0; this.weak = {}; this.rules = {}; this.cards = {}; this.daytime = "morgen";
    this.player = new Player(15, 13); this.player.dir = "up";
    this.funke = { x: 0, y: 0, t: 0 };
    this.enter("flat", [9, 8], "up");
  }
  getWorld(id) {
    if (!this.worlds[id]) { const w = new World(id); this.worlds[id] = w; Story.populate(this, w); Story.applyFlags(this, w); }
    return this.worlds[id];
  }
  enter(id, at, dir) {
    this.loc = id; this.world = this.getWorld(id); this.world.player = this.player; Story.applyFlags(this, this.world);
    const p = this.player;
    p.x = (at[0] + 0.5) * TILE; p.y = (at[1] + 1) * TILE - 4; if (dir) p.dir = dir;
    p.jumpT = 0; p.size = "normal"; p.scale = p.targetScale = 1;
    this.flags.delete("small_from_s"); this.flags.delete("small_from_n");
    this.funke.x = p.x - 26; this.funke.y = p.y - 56;
    this.snapCam();
    this.darkness = 0;
  }
  snapCam() { const [x, y] = this.camTarget(); this.cam = [x, y]; }
  camTarget() {
    const p = this.player, W = this.world.w * TILE, H = this.world.h * TILE;
    const x = W <= WIDTH ? (W - WIDTH) / 2 : clamp(p.x - WIDTH / 2, 0, W - WIDTH);
    const y = H <= HEIGHT ? (H - HEIGHT) / 2 : clamp(p.y - 20 - HEIGHT / 2, 0, H - HEIGHT);
    return [x, y];
  }
  has(f) { return this.flags.has(f); }
  flag(f) { this.flags.add(f); }
  goal(text, label) { this.goalText = text; if (label !== undefined) this.chapterLabel = label; }
  learn(key, silent) {
    const isNew = !this.known[key];
    this.known[key] = (this.known[key] || 0) + 1;
    if (isNew) { this.toast("Новое слово: " + withArticle(key), wordColor(key)); if (!silent) this.audio.play("word"); }
    this.portraitCache = {};
  }
  use(key, n) { if (this.known[key]) this.known[key] += (n || 1); }
  learnRule(key) { if (!this.rules[key]) { this.rules[key] = 1; this.toast("Новое правило: " + RULES[key].title, GOLD); } }
  // light self-tuning: right answers in a row make explanations shorter; mistakes bring a word back sooner
  reportAnswer(ok, key) {
    if (ok) { this.streak++; if (key && this.weak[key]) this.weak[key] = Math.max(0, this.weak[key] - 1); }
    else { this.streak = 0; if (key) this.weak[key] = (this.weak[key] || 0) + 2; }
  }
  fastLearner() { return this.streak >= 3; }
  // the known word that most needs another round: mistakes first, then the least used
  weakestWords(n, exclude) {
    const keys = Object.keys(this.known).filter(k => !(exclude || []).includes(k));
    keys.sort((a, b) => ((this.weak[b] || 0) - (this.weak[a] || 0)) || (this.known[a] - this.known[b]) || (Math.random() - 0.5));
    return keys.slice(0, n);
  }
  toast(text, color) { this.toasts.push([text, color || GOLD, 3.2]); }
  color(name) {
    this.flags.add("col:" + name); this.portraitCache = {};
    const e = this.world.ent[name]; if (e) this.sparkle(e.x, e.y - 30, 30);
  }
  isColored(name) {
    return true;   // part 2: the world is already colourful
    if (name === "hero") return this.flags.has("col:hero");
    if (name === "funke") return true;
    if (this.flags.has("col:" + name)) return true;
    const e = this.world.ent[name];
    if (!e) return false;
    if (e.word && this.known[e.word]) return true;
    return !!this.world.colored;
  }
  sparkle(x, y, n, colors) {
    for (let i = 0; i < (n || 24); i++) {
      const a = Math.random() * TAU, sp = uniform(30, 160);
      this.particles.push([x, y, Math.cos(a) * sp, Math.sin(a) * sp - 40, uniform(0.5, 1.2), choice(colors || [GOLD, [255, 255, 255], [150, 220, 255], [255, 160, 200]])]);
    }
  }
  emote(ent, sym, dur) { this.emotes.push([ent, sym, dur || 1.6]); }
  speakerSprite(sp) { if (sp === "funke") return "funke"; const e = this.world.ent[sp]; if (e) return e.sprite; return (SPEAKERS[sp] || [sp, sp])[1]; }
  speakerName(sp) { return sp === "hero" ? this.name : (SPEAKERS[sp] || [sp])[0]; }
  say(sp, text) { return new Say(sp, text); }
  think(text) { return new Say("think", text); }
  narr(text) { return new Say(null, text); }
  choice(sp, prompt, options, correct, image) { return new Choice(sp, prompt, options, correct, image); }
  spark(key, feel, effect, image, fast) { return new Spark(key, feel, effect, image, fast); }
  wait(t) { return new Wait(t); }
  walk(ent, tx, ty, speed) { ent.walkTo(tx, ty, speed); return new WaitWalk(ent); }
  run(gen) { if (gen) this.queue.push(gen); }
  busy() { return !!(this.script || this.action || this.queue.length); }

  // ------------------------------------------------------------------ save / load
  save() {
    if (this.auto || this.debug) return;
    const data = { name: this.name, known: this.known, flags: [...this.flags], loc: this.loc, pos: [this.player.x, this.player.y], goal: this.goalText,
      label: this.chapterLabel, chapter: this.chapter, abilities: [...this.abilities], playTime: this.playTime, weak: this.weak, rules: this.rules, cards: this.cards, daytime: this.daytime, version: 1 };
    storeSet(SAVE_KEY, JSON.stringify(data));
  }
  hasSave() { return !!storeGet(SAVE_KEY); }
  // v4.5: a saved position outside the map or inside a wall (old exit bug) -> nearest walkable tile
  rescuePlayer() {
    const p = this.player, w = this.world;
    let tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 4) / TILE);
    const ok = (x, y) => x > 0 && y > 0 && x < w.w - 1 && y < w.h - 1 && !w.solidTile(x, y);
    if (ok(tx, ty)) return;
    tx = Math.max(1, Math.min(w.w - 2, tx)); ty = Math.max(1, Math.min(w.h - 2, ty));
    for (let r = 0; r < Math.max(w.w, w.h); r++)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !ok(tx + dx, ty + dy)) continue;
        p.x = (tx + dx + 0.5) * TILE; p.y = (ty + dy + 1) * TILE - 4; return;
      }
  }
  load() {
    let d; try { d = JSON.parse(storeGet(SAVE_KEY)); } catch (e) { return false; }
    if (!d) return false;
    this.newState();
    this.name = d.name || "Мика";
    for (const [k, v] of Object.entries(d.known || {})) if (WORDS[k]) this.known[k] = v;
    this.flags = new Set(d.flags || []); this.abilities = new Set(d.abilities || []);
    this.goalText = d.goal || ""; this.chapterLabel = d.label || ""; this.chapter = d.chapter || 1; this.playTime = d.playTime || 0; this.weak = d.weak || {}; this.rules = d.rules || {}; this.cards = d.cards || {}; this.daytime = d.daytime || "tag";
    this.worlds = {};
    this.enter(LOCATIONS[d.loc] ? d.loc : "square", [15, 13], "down");
    if (d.pos) { this.player.x = d.pos[0]; this.player.y = d.pos[1]; }
    this.rescuePlayer(); this.snapCam();
    if (this.has("lantern")) this.lantern = true;
    return true;
  }

  // ------------------------------------------------------------------ scripts
  stepScript() {
    for (let guard = 0; guard < 200; guard++) {
      if (this.action) { if (this.action.done) { this.lastResult = this.action.result; this.action = null; continue; } return; }
      if (!this.script) { if (!this.queue.length) return; this.script = this.queue.shift(); this.lastResult = null; }
      let r;
      try { r = this.script.next(this.lastResult); } catch (e) { console.error(e); r = { done: true }; }
      this.lastResult = null;
      if (r.done) { this.script = null; if (!this.queue.length) { Story.afterScript(this); this.save(); } continue; }
      if (!r.value) continue;
      this.action = r.value; this.action.start(this);
    }
  }

  // ------------------------------------------------------------------ input
  keyEvent(key, down) {
    if (down) this.keys.add(key); else { this.keys.delete(key); return; }
    this.audio.unlock();
    this.handle({ type: "key", key });
  }
  pointerDown(id, x, y, isTouch) {
    this.audio.unlock();
    if (isTouch && !this.touch) this.touch = true;
    if (this.debug && this.state === "play" && this.debug.handle({ type: "tap", x, y })) return;
    if (this.action && this.action.wantsPointer) { this.action.pointer(id, x, y, true); return; }
    if (this.state === "play" && !this.overlay && !this.busy() && this.touch) {
      for (const b of this.btns) if (Math.hypot(x - b.x, y - b.y) < b.r + 10) { b.down(id); return; }
      if (x < WIDTH * 0.55 && y > 120) { this.joy = { id, cx: x, cy: y, x, y }; return; }
    }
    this.handle({ type: "tap", x, y });
  }
  pointerMove(id, x, y) {
    if (this.joy && this.joy.id === id) { this.joy.x = x; this.joy.y = y; return; }
    this.handle({ type: "move", x, y });
  }
  pointerUp(id) {
    if (this.joy && this.joy.id === id) this.joy = null;
    if (this.runHeld === id) this.runHeld = false;
    if (this.action && this.action.wantsPointer) this.action.pointer(id, 0, 0, false);
  }
  touchButtons() {
    const b = [];
    b.push({ name: "e", x: WIDTH - 92, y: 540, r: 56, label: "E", down: () => this.interact() });
    if (this.abilities.has("springen")) b.push({ name: "jump", x: WIDTH - 214, y: 582, r: 44, label: "прыжок", down: () => this.tryJump() });
    if (this.abilities.has("laufen")) b.push({ name: "run", x: WIDTH - 204, y: 464, r: 40, label: "бег", down: id => { this.runHeld = id; } });
    b.push({ name: "book", x: WIDTH - 80, y: 30, r: 34, label: "", down: () => { this.overlay = new Book(this); this.audio.play("page"); } });
    b.push({ name: "menu", x: WIDTH - 196, y: 30, r: 26, label: "", down: () => { this.overlay = new Menu(this); } });
    this.btns = b;
  }
  handle(ev) {
    if (this.state === "title") { this.handleTitle(ev); return; }
    if (this.debug && this.debug.handle(ev)) return;
    if (this.overlay) { this.overlay.handle(ev); return; }
    if (ev.type === "key") {
      if (ev.key === "m") { this.audio.toggleMusic(); this.toast("Музыка: " + (this.audio.musicOn ? "вкл" : "выкл"), MUTED); return; }
      if (ev.key === "r" && this.lastGerman) { this.audio.say(this.lastGerman); return; }
      if (ev.key === "v") { this.audio.voiceOn = !this.audio.voiceOn; this.toast("Голос: " + (this.audio.voiceOn ? "вкл" : "выкл"), MUTED); return; }
    }
    if (this.action) { this.action.handle(ev); return; }
    if (ev.type === "key") {
      if (ev.key === "esc") this.overlay = new Menu(this);
      else if (ev.key === "tab") { this.overlay = new Book(this); this.audio.play("page"); }
      else if (ev.key === "e" || ev.key === "enter") this.interact();
      else if (ev.key === "space") this.tryJump();
    } else if (ev.type === "tap") {
      if (inRect([WIDTH - 150, 10, 138, 40], ev.x, ev.y)) { this.overlay = new Book(this); this.audio.play("page"); }
      else if (inRect([WIDTH - 280, 10, 125, 40], ev.x, ev.y)) this.overlay = new Menu(this);
    }
  }
  titleOptions() { const o = ["Новая игра"]; if (this.hasSave()) o.unshift("Продолжить"); return o; }
  handleTitle(ev) {
    const opts = this.titleOptions();
    if (ev.type === "key") {
      if (ev.key === "up") this.titleSel = (this.titleSel - 1 + opts.length) % opts.length;
      else if (ev.key === "down") this.titleSel = (this.titleSel + 1) % opts.length;
      else if (isConfirm(ev)) this.titlePick(opts[this.titleSel]);
    } else if (ev.type === "tap") {
      opts.forEach((o, i) => { if (inRect([WIDTH / 2 - 160, 370 + i * 64, 320, 54], ev.x, ev.y)) this.titlePick(o); });
      if (this.fullscreenBtn && inRect(this.fullscreenBtn, ev.x, ev.y) && this.onFullscreen) this.onFullscreen();
      if (this.bugBtn && inRect(this.bugBtn, ev.x, ev.y)) { this.audio.unlock(); this.debug = new Director(this); this.debug.jump(0); }
    } else if (ev.type === "move") opts.forEach((o, i) => { if (inRect([WIDTH / 2 - 160, 370 + i * 64, 320, 54], ev.x, ev.y)) this.titleSel = i; });
  }
  titlePick(o) {
    this.audio.unlock(); this.audio.play("ok");
    if (o === "Продолжить" && this.load()) { this.state = "play"; this.fadeLevel = 255; this.run(Story.resume(this)); }
    else { this.newState(); this.state = "play"; this.run(Story.prologue(this)); }
    this.debug = null; this.debugAuto = false;
  }
  askText(title, def, cb) { if (this.onAskText) this.onAskText(title, def, cb); else cb(def); }

  // ------------------------------------------------------------------ update
  update(dt) {
    this.time += dt;
    this.audio.tickMusic();
    if (this.state === "title") {
      const W = this.world.w * TILE;
      this.cam[0] = (W - WIDTH) / 2 + Math.sin(this.time * 0.1) * Math.max(0, (W - WIDTH) / 2); this.cam[1] = 4 * TILE;
      for (const e of this.world.entities) e.update(dt, this.world);
      this.audio.setMusic("village", true);
      return;
    }
    if (this.overlay) { this.overlay.update(dt); return; }
    this.playTime += dt;
    this.stepScript();
    if (this.action) this.action.update(dt);
    this.stepScript();
    if (this.debug && !this.auto) this.debug.update(dt);
    for (const e of this.world.entities) e.update(dt, this.world);
    this.updatePlayer(dt);
    this.updateFunke(dt);
    const [tx, ty] = this.camTarget(), k = 1 - Math.exp(-dt * 8);
    this.cam[0] += (tx - this.cam[0]) * k; this.cam[1] += (ty - this.cam[1]) * k;
    if (this.shake > 0) this.shake -= dt;
    for (const q of this.particles) { q[0] += q[2] * dt; q[1] += q[3] * dt; q[3] += 90 * dt; q[4] -= dt; }
    this.particles = this.particles.filter(q => q[4] > 0);
    for (const t of this.toasts) t[2] -= dt;
    this.toasts = this.toasts.filter(t => t[2] > 0).slice(-4);
    for (const e of this.emotes) e[2] -= dt;
    this.emotes = this.emotes.filter(e => e[2] > 0);
    this.bumpCool -= dt;
    const p = this.player;
    const tile = this.world.tileAt(Math.floor(p.x / TILE), Math.floor((p.y - 4) / TILE));
    this.darkness += ((tile === "d" ? 1 : 0) - this.darkness) * (1 - Math.exp(-dt * 4));
    const music = this.has("ending") && this.loc === "square" ? "festival" : this.world.def.music;
    this.audio.setMusic(music, this.has("ending") || !!this.world.colored);
    if (!this.busy()) { this.checkExits(); if (!this.busy()) Story.checkTriggers(this); }
  }
  checkExits() {
    const p = this.player, tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 4) / TILE);
    for (const ex of this.world.exits) {
      if (tx < ex.x0 || tx > ex.x1 || ty < ex.y0 || ty > ex.y1) continue;
      if (ex.cond && !this.has(ex.cond.flag)) {
        // step back and hear why
        // v4.5: push back INTO the map (the old table pushed the hero off the edge)
        const back = ex.x0 === 0 ? [1, 0] : ex.x1 === this.world.w - 1 ? [-1, 0] : ex.y0 === 0 ? [0, 1] : [0, -1];
        p.x += back[0] * TILE * 1.2; p.y += back[1] * TILE * 1.2;
        p.dir = { "1,0": "right", "-1,0": "left", "0,1": "down", "0,-1": "up" }[back.join(",")];
        this.keys.clear(); this.joy = null;
        if (this.bumpCool <= 0) {
          this.bumpCool = 2;
          this.run((function* (g) {
            const sayIt = t => g.flags.has("funke") ? g.say("funke", t) : g.think(t);
            yield sayIt(ex.cond.msg);
            if (g.goalText) yield sayIt("Сейчас важнее другое. " + g.goalText);
          })(this));
        }
        return;
      }
      this.run(Story.travel(this, ex.to, ex.at, ex.dir));
      return;
    }
  }
  updateFunke(dt) {
    const f = this.funke, p = this.player;
    f.t += dt;
    const side = p.dir === "left" ? 1 : -1;
    const tx = p.x + side * 26 + Math.sin(f.t * 1.3) * 8, ty = p.y - 58 + Math.sin(f.t * 2.1) * 6;
    const k = 1 - Math.exp(-dt * 4);
    f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
  }
  moveInput() {
    let dx = (this.keys.has("right") ? 1 : 0) - (this.keys.has("left") ? 1 : 0);
    let dy = (this.keys.has("down") ? 1 : 0) - (this.keys.has("up") ? 1 : 0);
    let mag = 1;
    if (this.joy) { const jx = this.joy.x - this.joy.cx, jy = this.joy.y - this.joy.cy, d = Math.hypot(jx, jy); if (d > 12) { dx = jx / d; dy = jy / d; mag = Math.min(1, d / 60); } }
    return [dx, dy, mag];
  }
  updatePlayer(dt) {
    const p = this.player;
    p.anim += dt;
    p.scale += (p.targetScale - p.scale) * (1 - Math.exp(-dt * 6));
    if (p.shiver > 0) p.shiver -= dt;
    if (p.jumpT > 0) {
      p.jumpT += dt;
      const k = Math.min(1, p.jumpT / 0.45);
      p.x = p.jumpFrom[0] + (p.jumpTo[0] - p.jumpFrom[0]) * k; p.y = p.jumpFrom[1] + (p.jumpTo[1] - p.jumpFrom[1]) * k;
      if (k >= 1) { p.jumpT = 0; this.audio.play("land"); }
      return;
    }
    p.moving = false;
    if (this.busy() || this.overlay) return;
    let [dx, dy, mag] = this.moveInput();
    if (!dx && !dy) return;
    if (Math.abs(dx) >= Math.abs(dy)) p.dir = dx > 0 ? "right" : "left"; else p.dir = dy > 0 ? "down" : "up";
    const running = (this.keys.has("shift") || this.runHeld !== false) && this.abilities.has("laufen");
    const sp = 125 * (running ? 1.75 : 1) * (p.size === "small" ? 0.85 : 1) * Math.max(0.5, mag);
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    const small = p.size === "small";
    let moved = false;
    // v4.7: an animal that wandered INTO the hero must not trap him - let him walk out of it
    const inside = this.world.entities.filter(e => e !== p && e.visible && e.solid && rectsOverlap(e.rect(), p.rect()));
    for (const e of inside) e.solid = false;
    try {
    for (const [ax, ay] of [[dx, 0], [0, dy]]) {
      if (!ax && !ay) continue;
      const r = p.rect(), nx = p.x + ax * sp * dt, ny = p.y + ay * sp * dt;
      const nr = [nx - r[2] / 2, ny - r[3], r[2], r[3]];
      if (!this.world.blockedRect(nr, small, p)) { p.x = nx; p.y = ny; moved = true; }
      else if (Math.abs(ax) > 0.3 || Math.abs(ay) > 0.3) this.bump(nr);
    }
    } finally { for (const e of inside) e.solid = true; }
    p.moving = moved;
    if (moved) {
      p.stepT += dt * (running ? 1.6 : 1);
      if (p.stepT > 0.28) { p.stepT = 0; this.audio.play("step", 0.5); }
      if (running && Math.random() < 0.3) this.particles.push([p.x - (p.dir === "right" ? 8 : -8), p.y - 2, uniform(-20, 20), -uniform(5, 25), 0.4, [200, 186, 150]]);
    }
  }
  bump(r) {
    if (this.bumpCool > 0) return;
    const tiles = new Set();
    for (let ty = Math.floor(r[1] / TILE); ty <= Math.floor((r[1] + r[3] - 1) / TILE); ty++)
      for (let tx = Math.floor(r[0] / TILE); tx <= Math.floor((r[0] + r[2] - 1) / TILE); tx++) tiles.add(tx + "," + ty);
    const gen = Story.onBump(this, tiles);
    if (gen) { this.bumpCool = 1.5; this.run(gen); }
  }
  facingVec() { return { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.player.dir]; }
  tryJump() {
    const p = this.player;
    if (!this.abilities.has("springen") || p.jumpT > 0 || this.busy()) return;
    if (p.size === "big") { this.toast("Слишком тяжёлый, чтобы прыгать!", MUTED); return; }
    const [vx, vy] = this.facingVec();
    for (const dist of [2.2, 1.2]) {
      const tx = p.x + vx * TILE * dist, ty = p.y + vy * TILE * dist, r = p.rect();
      const nr = [tx - r[2] / 2, ty - r[3], r[2], r[3]];
      if (!this.world.blockedRect(nr, p.size === "small", p)) {
        const mx = Math.floor((p.x + vx * TILE * dist / 2) / TILE), my = Math.floor((p.y - 4 + vy * TILE * dist / 2) / TILE);
        const mid = this.world.tileAt(mx, my);
        if (mid === "r" || mid === "k" || mid === "w") continue;
        if (this.world.foot.has(mx + "," + my) && mid !== "s") {
          const big = this.world.props.some(pp => pp.foot.some(([a, b]) => a === mx && b === my) && /^(t|pine|house|tower|hedge|boulder|gate|p[tblr]\d)/.test(pp.name));
          if (big || !this.world.props.some(pp => pp.foot.some(([a, b]) => a === mx && b === my))) continue;
        }
        p.jumpFrom = [p.x, p.y]; p.jumpTo = [tx, ty]; p.jumpT = 0.0001; this.audio.play("jump");
        return;
      }
    }
    p.jumpFrom = [p.x, p.y]; p.jumpTo = [p.x, p.y]; p.jumpT = 0.0001; this.audio.play("jump");
  }
  findTarget() {
    const p = this.player, [vx, vy] = this.facingVec();
    const fx = p.x + vx * 22, fy = p.y - 10 + vy * 22;
    let best = null, bd = 1e9;
    for (const e of this.world.entities) {
      if (!e.visible || !e.talk) continue;
      const d = Math.hypot(e.x - fx, e.y - 10 - fy);
      if (d < e.reach * (this.touch ? 1.3 : 1) && d < bd) { best = e; bd = d; }
    }
    for (const pr of this.world.props) {
      if (!pr.visible || !pr.interact) continue;
      const d = Math.hypot(pr.x - fx, pr.y - 12 - fy), reach = (pr.reach + (pr.w - 1) * 16) * (this.touch ? 1.25 : 1);
      if (d < reach && d < bd) { best = pr; bd = d; }
    }
    return best;
  }
  interact() {
    if (this.busy()) return;
    const t = this.findTarget();
    if (!t) return;
    if (t instanceof Entity) { t.face(this.player); this.player.face(t); this.run(t.talk(this, t)); }
    else this.run(t.interact(this, t));
  }

  // ------------------------------------------------------------------ drawing
  draw() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgb(14,10,22)"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    this.drawWorld(ctx);
    if (this.state === "title") { this.drawTitle(ctx); return; }
    this.drawHud(ctx);
    if (this.action) this.action.draw(ctx);
    if (this.fadeLevel > 0) {
      ctx.fillStyle = `rgba(8,6,14,${this.fadeLevel / 255})`; ctx.fillRect(0, 0, WIDTH, HEIGHT);
      if (this.action instanceof Say && this.fadeLevel > 200) this.action.draw(ctx);
    }
    if (this.touch && this.state === "play" && !this.overlay && !this.busy()) this.drawTouch(ctx);
    if (this.overlay) this.overlay.draw(ctx);
    this.drawToasts(ctx);
    if (this.debug && this.state === "play") this.debug.draw(ctx);
    if (this.hasFocus === false && !this.touch) {
      const msg = "Нажми мышкой на игру, чтобы управлять с клавиатуры";
      const w = measure(ctx, msg, 26, true) + 40;
      panel(ctx, [WIDTH / 2 - w / 2, HEIGHT - 70, w, 46], { color: PANEL2, border: GOLD, alpha: 245 });
      drawText(ctx, msg, WIDTH / 2, HEIGHT - 47, 26, WHITE, { center: true, bold: true });
    }
  }
  drawWorld(ctx) {
    const art = this.art, wd = this.world, col = !!wd.colored;
    const ox = Math.round(this.cam[0] + (this.shake > 0 ? uniform(-4, 4) : 0)), oy = Math.round(this.cam[1] + (this.shake > 0 ? uniform(-4, 4) : 0));
    const x0 = Math.max(0, Math.floor(ox / TILE)), y0 = Math.max(0, Math.floor(oy / TILE));
    const x1 = Math.min(wd.w, Math.floor((ox + WIDTH) / TILE) + 2), y1 = Math.min(wd.h, Math.floor((oy + HEIGHT) / TILE) + 2);
    const fr = Math.floor(this.time * 3) % 3, bank = col ? art.tiles : art.tilesGrey;
    for (let ty = y0; ty < y1; ty++) {
      const row = wd.tiles[ty], vr = wd.vari[ty];
      for (let tx = x0; tx < x1; tx++) {
        const kind = TILE_KIND[row[tx]], f = (kind === "water" || kind === "stream") ? fr : 0;
        ctx.drawImage(bank[kind + vr[tx] + "_" + f], tx * TILE - ox, ty * TILE - oy, TILE + 0.5, TILE + 0.5);
      }
    }
    const items = [];
    for (const p of wd.props) {
      if (!p.visible || !p.img) continue;
      if (p.x < ox - 200 || p.x > ox + WIDTH + 200 || p.y < oy - 40 || p.y > oy + HEIGHT + 300) continue;
      items.push([p.y + p.layer * 10000, 0, p]);
    }
    for (const e of wd.entities) if (e.visible && e.x > ox - 100 && e.x < ox + WIDTH + 100 && e.y > oy - 60 && e.y < oy + HEIGHT + 120) items.push([e.y, 1, e]);
    items.push([this.player.y, 2, this.player]);
    items.sort((a, b) => a[0] - b[0]);
    for (const [, kind, obj] of items) {
      if (kind === 0) {
        const p = obj;
        let colored = p.forceColor || (p.word ? !!this.known[p.word] : col);
        if (p.word && col) colored = true;
        const img = art.get(p.frameKey(this.time), !colored);
        const w = img.width * p.scale, h = img.height * p.scale;
        ctx.drawImage(img, Math.round(p.x - w / 2 - ox + p.offset[0]), Math.round(p.y - h - oy + p.offset[1]), w, h);
        if (p.label) drawLabel(ctx, p.label, Math.round(p.x - ox + (p.labelDx || 0)), Math.round(p.y - h - oy + (p.labelDy || 0)), p.labelStyle);
      } else this.drawEntity(ctx, obj, ox, oy);
    }
    for (const q of this.particles) { ctx.fillStyle = rgb(q[5]); const s = q[4] < 0.5 ? 2 : 3; ctx.fillRect(q[0] - ox - s / 2, q[1] - oy - s / 2, s * 1.5, s * 1.5); }
    drawDaytint(ctx, this);
    if (this.darkness > 0.02) this.drawDarkness(ctx, ox, oy);
    if (this.state === "play") this.drawHints(ctx, ox, oy);
    if (this.has("funke") && this.state === "play") this.drawFunke(ctx, this.funke.x - ox, this.funke.y - oy, 1);
    for (const [ent, sym] of this.emotes) this.drawEmote(ctx, ent, sym, ox, oy);
    if (this.state === "play" && !this.busy() && !this.overlay) {
      const t = this.findTarget();
      if (t) {
        const isE = t instanceof Entity;
        let tx = t.x - ox, ty = (isE ? t.y - 62 : t.y - 54) - oy;
        if (isE && t.kind !== "person") ty = t.y - 40 - oy;
        ty += Math.sin(this.time * 6) * 3;
        roundRect(ctx, tx - 13, ty - 13, 26, 26, 6); ctx.fillStyle = rgb([250, 246, 236]); ctx.fill(); ctx.strokeStyle = rgb(INK); ctx.lineWidth = 2; ctx.stroke();
        drawText(ctx, "E", tx, ty, 24, INK, { center: true, shadow: false, bold: true });
      }
    }
  }
  // sparkles over things that have a word to give right now; "!" over whoever moves the story on
  drawHints(ctx, ox, oy) {
    if (this.busy() || this.overlay) return;
    const t = this.time;
    const twinkle = (x, y, seed) => {
      for (let i = 0; i < 3; i++) {
        const ph = t * 2.2 + seed + i * 2.1, a = (Math.sin(ph) + 1) / 2;
        if (a < 0.35) continue;
        const sx = x + Math.cos(seed + i * 2.4) * 14, sy = y - 6 + Math.sin(seed * 1.7 + i) * 8 - (ph % 3) * 2;
        ctx.fillStyle = `rgba(255,236,150,${a * 0.9})`;
        ctx.fillRect(sx - 1, sy - 4, 2, 8); ctx.fillRect(sx - 4, sy - 1, 8, 2);
      }
    };
    for (const p of this.world.props) if (p.visible && p.interact && Story.teachable(this, p)) twinkle(p.x - ox, p.y - oy - (p.img && this.art.img[p.frameKey(0)] ? this.art.img[p.frameKey(0)].height * p.scale * 0.7 : 30), p.x * 0.01);
    for (const e of this.world.entities) if (e.visible && e.talk && Story.teachable(this, e)) twinkle(e.x - ox, e.y - oy - (e.kind === "person" ? 52 : 34), e.x * 0.013);
    const q = Story.questTarget(this);
    const qe = q && (this.world.ent[q] || this.world.propByName[q]);
    if (qe && qe.visible !== false) {
      const isE = qe instanceof Entity;
      const x = qe.x - ox, y = qe.y - oy - (isE ? (qe.kind === "person" ? 74 : 52) : 70) + Math.sin(t * 4) * 3;
      ctx.fillStyle = rgb(GOLD); ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgb(INK); ctx.lineWidth = 2; ctx.stroke();
      drawText(ctx, "!", x, y, 26, INK, { center: true, shadow: false, bold: true });
    }
  }
  drawFunke(ctx, x, y, k) {
    const n = Object.keys(this.known).length, flick = 0.85 + 0.15 * Math.sin(this.time * 9) * Math.sin(this.time * 5.3);
    const r = (7 + Math.min(10, n / 6)) * k * flick;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2);
    g.addColorStop(0, "rgba(255,240,170,0.9)"); g.addColorStop(0.35, "rgba(255,190,80,0.45)"); g.addColorStop(1, "rgba(255,150,50,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgb(255,250,225)"; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill();
    // two tiny eyes so he can look cheeky
    ctx.fillStyle = "rgb(90,50,30)";
    const look = this.player.dir === "left" ? -1.5 : this.player.dir === "right" ? 1.5 : 0;
    ctx.fillRect(x - r * 0.28 + look - 1, y - r * 0.12 - 1, 2 * k, 3 * k); ctx.fillRect(x + r * 0.2 + look - 1, y - r * 0.12 - 1, 2 * k, 3 * k);
  }
  drawEntity(ctx, e, ox, oy) {
    const art = this.art, colored = this.isColored(e.name);
    let img;
    if (e.kind === "person") {
      const frames = (colored ? art.people : art.peopleGrey)[e.sprite][e.dir];
      img = frames[e.moving ? [1, 0, 2, 0][Math.floor(e.anim * 8) % 4] : 0];
    } else {
      const bank = e.shadow ? art.shadows[e.sprite] : (colored ? art.animals : art.animalsGrey)[e.sprite];
      const frames = bank[e.dir] || bank.right;
      const f = e.moving ? Math.floor(e.anim * 8) % frames.length : ((e.sprite === "owl" || e.sprite === "bird") ? Math.floor(e.anim * 1.5) % frames.length : 0);
      img = frames[f];
    }
    const k = e === this.player ? this.player.scale : e.scale;
    const w = img.width * k, h = img.height * k;
    let x = e.x - w / 2 - ox, y = e.y - h - oy + 4;
    if (e === this.player) {
      const p = this.player;
      if (p.jumpT > 0) y -= Math.sin(Math.min(1, p.jumpT / 0.45) * Math.PI) * 34;
      if (p.shiver > 0) x += Math.sin(this.time * 60) * 2;
    }
    if (e.shadow) {
      y += Math.sin(this.time * 2 + e.x) * 3;
      ctx.fillStyle = "rgba(60,30,100,0.27)"; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2 + 4, w / 2 + 15, h / 2 + 10, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "rgba(0,0,0,0.23)"; ctx.beginPath(); ctx.ellipse(e.x - ox, e.y - oy, w * 0.35, 4, 0, 0, TAU); ctx.fill();
    ctx.drawImage(img, Math.round(x), Math.round(y), w, h);
    if (e.shadow) { ctx.fillStyle = "rgb(255,240,140)"; ctx.beginPath(); ctx.arc(x + w * (e.dir === "right" ? 0.74 : 0.26), y + h * 0.3, 3, 0, TAU); ctx.fill(); }
    if (e === this.player && this.player.carry) {
      const pot = art.get("pot_" + this.player.carry);
      ctx.drawImage(pot, Math.round(e.x - pot.width / 2 - ox), Math.round(y - pot.height + 6));
    }
  }
  drawEmote(ctx, ent, sym, ox, oy) {
    const x = ent.x - ox, y = ent.y - (ent.kind === "person" ? 66 : 44) - oy - 14;
    roundRect(ctx, x - 17, y - 15, 34, 30, 10); ctx.fillStyle = rgb([250, 246, 236]); ctx.fill(); ctx.strokeStyle = rgb(INK); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 5, y + 14); ctx.lineTo(x + 5, y + 14); ctx.lineTo(x, y + 22); ctx.fill();
    if (sym === "heart") {
      ctx.fillStyle = "rgb(225,70,90)";
      ctx.beginPath(); ctx.arc(x - 5, y - 2, 6, 0, TAU); ctx.arc(x + 5, y - 2, 6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 10); ctx.fill();
    } else drawText(ctx, sym, x, y, 30, INK, { center: true, shadow: false, bold: true });
  }
  drawDarkness(ctx, ox, oy) {
    if (this.darkCanvas.width !== WIDTH) this.darkCanvas = makeCanvas(WIDTH, HEIGHT);
    const c = this.darkCanvas, d = c.getContext("2d");
    const a = 0.98 * this.darkness, px = this.player.x - ox, py = this.player.y - 20 - oy, rad = this.lantern ? 150 : 34;
    d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, WIDTH, HEIGHT);
    d.fillStyle = `rgba(4,2,10,${a})`; d.fillRect(0, 0, WIDTH, HEIGHT);
    d.globalCompositeOperation = "destination-out";
    const gr = d.createRadialGradient(px, py, rad * 0.25, px, py, rad + 10);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    d.fillStyle = gr; d.beginPath(); d.arc(px, py, rad + 10, 0, TAU); d.fill();
    d.globalCompositeOperation = "source-over";
    ctx.drawImage(c, 0, 0, WIDTH, HEIGHT);
    if (this.lantern) { ctx.fillStyle = "rgba(255,200,90,0.1)"; ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fill(); }
  }
  drawHud(ctx) {
    const hideGoal = this.action && (this.action instanceof Spark || this.action instanceof ShadowBattle || this.action instanceof Sentence || this.action instanceof OpaSays || this.action instanceof Count || this.action instanceof RaftRide || this.action instanceof ChapterCard);
    if (this.goalText && !hideGoal) {
      const plainGoal = parseMixed(this.goalText, this.known, this.name).map(s => s.t).join("");
      const w = Math.min(Math.max(measure(ctx, plainGoal, 24), measure(ctx, this.chapterLabel + " · " + (this.world.def.title || ""), 21)) + 30, this.touch ? 540 : 600);
      panel(ctx, [12, 10, w, 56], { alpha: 200, border: null });
      drawText(ctx, this.chapterLabel + (this.world.def.title ? "  ·  " + this.world.def.title : ""), 26, 15, 21, GOLD);
      drawMixed(ctx, this.goalText, this.known, [26, 37, w - 20, 30], 24, null, this.name);
    }
    const n = PART2.filter(k => this.known[k]).length, r = [WIDTH - 150, 10, 138, 40];
    if (this.touch) r[0] = WIDTH - 140;
    panel(ctx, r, { alpha: 200, border: null });
    ctx.fillStyle = "rgb(180,70,60)"; ctx.fillRect(r[0] + 12, r[1] + 9, 18, 22);
    ctx.fillStyle = "rgb(250,230,200)"; ctx.fillRect(r[0] + 15, r[1] + 11, 13, 18);
    ctx.fillStyle = "rgb(180,70,60)"; ctx.fillRect(r[0] + 20, r[1] + 11, 2, 18);
    drawText(ctx, `${n} / ${PART2.length}`, r[0] + 40, r[1] + 11, 26, WHITE);
    if (!this.touch) {
      drawText(ctx, "TAB", r[0] + r[2] - 6, r[1] + r[3] + 4, 18, MUTED, { right: true });
      drawText(ctx, "ESC — меню", r[0] - 12, r[1] + 12, 20, MUTED, { right: true });
      let y = 70;
      for (const [k, label] of [["springen", "ПРОБЕЛ: spring!"], ["laufen", "SHIFT: lauf!"]])
        if (this.abilities.has(k) && !this.busy()) { drawText(ctx, label, WIDTH - 14, y, 20, MUTED, { right: true }); y += 20; }
    }
  }
  drawTouch(ctx) {
    this.touchButtons();
    for (const b of this.btns) {
      if (b.name === "book") continue;
      if (b.name === "menu") {
        ctx.fillStyle = "rgba(32,26,44,0.78)"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
        ctx.fillStyle = rgb(WHITE); for (let i = -1; i <= 1; i++) ctx.fillRect(b.x - 11, b.y + i * 7 - 1.5, 22, 3);
        continue;
      }
      const pressed = b.name === "run" && this.runHeld !== false;
      ctx.fillStyle = pressed ? "rgba(250,214,96,0.55)" : "rgba(32,26,44,0.55)"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(250,246,236,0.7)"; ctx.lineWidth = 3; ctx.stroke();
      drawText(ctx, b.label, b.x, b.y, b.label.length < 2 ? 56 : 26, WHITE, { center: true, bold: true });
    }
    const j = this.joy, cx = j ? j.cx : 120, cy = j ? j.cy : 520;
    ctx.fillStyle = j ? "rgba(32,26,44,0.45)" : "rgba(32,26,44,0.28)"; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,236,0.45)"; ctx.lineWidth = 3; ctx.stroke();
    let kx = cx, ky = cy;
    if (j) { const dx = j.x - j.cx, dy = j.y - j.cy, d = Math.hypot(dx, dy), m = Math.min(d, 60); if (d > 0) { kx = cx + dx / d * m; ky = cy + dy / d * m; } }
    ctx.fillStyle = "rgba(250,246,236,0.6)"; ctx.beginPath(); ctx.arc(kx, ky, 28, 0, TAU); ctx.fill();
  }
  drawToasts(ctx) {
    let y = 92;
    for (const [text, col, t] of this.toasts) {
      const a = Math.min(1, t / 0.4), w = measure(ctx, text, 26, true) + 36, r = [WIDTH - 12 - w, y, w, 38];
      roundRect(ctx, r[0], r[1], r[2], r[3], 19); ctx.fillStyle = rgb(PANEL, 0.9 * a); ctx.fill();
      ctx.strokeStyle = rgb(col, a); ctx.lineWidth = 2; ctx.stroke();
      drawText(ctx, text, r[0] + w / 2, r[1] + 19, 26, col, { center: true, bold: true, shadow: false, alpha: a });
      y += 44;
    }
  }
  drawTitle(ctx) {
    ctx.fillStyle = "rgba(14,10,26,0.67)"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawText(ctx, "Wortwald 3", WIDTH / 2, 170, 110, DE, { center: true, bold: true });
    drawText(ctx, "Знакомство", WIDTH / 2, 245, 40, WHITE, { center: true });
    drawText(ctx, "новый дом, новые соседи и первые слова о себе", WIDTH / 2, 300, 24, MUTED, { center: true });
    this.drawFunke(ctx, WIDTH / 2 + 250 + Math.sin(this.time) * 10, 150 + Math.sin(this.time * 1.7) * 8, 1.6);
    this.titleOptions().forEach((o, i) => {
      const r = [WIDTH / 2 - 160, 370 + i * 64, 320, 54], sel = i === this.titleSel && !this.touch;
      panel(ctx, r, { color: sel ? PANEL2 : PANEL, border: sel || this.touch ? GOLD : MUTED, width: sel ? 3 : 2 });
      drawText(ctx, o, r[0] + 160, r[1] + 27, 34, WHITE, { center: true });
    });
    this.fullscreenBtn = null;
    if (this.onFullscreen && this.touch) {
      this.fullscreenBtn = [WIDTH / 2 - 160, 370 + this.titleOptions().length * 64, 320, 44];
      panel(ctx, this.fullscreenBtn, { color: PANEL, border: MUTED, width: 2 });
      drawText(ctx, "на весь экран", WIDTH / 2, this.fullscreenBtn[1] + 22, 26, MUTED, { center: true });
    }
    drawText(ctx, this.touch ? "джойстик слева — ходить, кнопка E — говорить и трогать, книжка вверху — слова" : "стрелки или WASD — ходить, E — говорить, TAB — книга слов, R — повторить, ESC — меню", WIDTH / 2, HEIGHT - 50, 21, MUTED, { center: true });
    drawText(ctx, "включи звук: слова произносит немецкий голос", WIDTH / 2, HEIGHT - 26, 20, [140, 132, 150], { center: true });
    // v4.2: an unremarkable bug in the corner opens the developer's scene director
    this.bugBtn = [WIDTH - 48, HEIGHT - 48, 40, 40];
    ctx.save(); ctx.globalAlpha = 0.35; drawBug(ctx, WIDTH - 28, HEIGHT - 27, 0.75, [170, 160, 180]); ctx.restore();
  }
}

// =============================================================================== overlays
class Book {
  // part 3: words by chapter (a list, since many are phrases), the rules, and the neighbours' cards
  constructor(g) {
    this.g = g; this.t = 0; this.peek = false; this.rects = []; this.tabR = []; this.chR = [];
    this.ch = Math.max(1, Math.min(10, g.chapter || 1)); this.tab = 0; this.setTab(0);
  }
  setTab(t) {
    this.tab = t; this.peek = false;
    if (t === 0) this.keys = ORDER.filter(k => WORDS[k].ch === this.ch);
    else if (t === 1) this.keys = RULE_ORDER;
    else this.keys = NEIGHBOURS.slice();
    const known = t === 0 ? (k => this.g.known[k]) : t === 1 ? (k => this.g.rules[k]) : (k => Object.keys(this.g.cards[k] || {}).length);
    const kn = this.keys.map((k, i) => known(k) ? i : -1).filter(i => i >= 0);
    this.sel = kn.length ? kn[kn.length - 1] : 0;
  }
  close() { this.g.overlay = null; this.g.audio.play("page"); }
  sayIt() {
    const k = this.keys[this.sel];
    if (this.tab === 1) { if (this.g.rules[k]) this.g.audio.say(RULES[k].rows.map(r => r[0]).join(". ")); return; }
    if (this.tab === 2) return;
    if (this.g.known[k]) this.g.audio.say(withArticle(k) + ". " + WORDS[k].ex);
  }
  handle(ev) {
    const n = this.keys.length;
    if (ev.type === "key") {
      if (ev.key === "tab" || ev.key === "esc") this.close();
      else if (/^[123]$/.test(ev.key)) { this.setTab(+ev.key - 1); this.g.audio.play("page"); }
      else if (this.tab === 0 && (ev.key === "right" || ev.key === "left")) { this.ch = Math.max(1, Math.min(10, this.ch + (ev.key === "right" ? 1 : -1))); this.setTab(0); this.g.audio.play("page"); }
      else if (this.tab !== 0 && ev.key === "right") this.sel = (this.sel + 1) % n;
      else if (this.tab !== 0 && ev.key === "left") this.sel = (this.sel - 1 + n) % n;
      else if (ev.key === "down") this.sel = Math.min(n - 1, this.sel + 1);
      else if (ev.key === "up") this.sel = Math.max(0, this.sel - 1);
      else if (["r", "e", "space", "enter"].includes(ev.key)) this.sayIt();
    } else if (ev.type === "tap") {
      for (let t = 0; t < this.tabR.length; t++) if (inRect(this.tabR[t], ev.x, ev.y)) { this.setTab(t); this.g.audio.play("page"); return; }
      for (let c = 0; c < this.chR.length; c++) if (inRect(this.chR[c], ev.x, ev.y)) { this.ch = c + 1; this.setTab(0); this.g.audio.play("page"); return; }
      if (this.closeR && inRect(this.closeR, ev.x, ev.y)) { this.close(); return; }
      if (this.peekR && inRect(this.peekR, ev.x, ev.y)) { this.peek = !this.peek; return; }
      if (this.listenR && inRect(this.listenR, ev.x, ev.y)) { this.sayIt(); return; }
      if (!inRect([30, 20, WIDTH - 60, HEIGHT - 40], ev.x, ev.y)) { this.close(); return; }
      this.rects.forEach((r, i) => { if (inRect(r, ev.x, ev.y)) { if (this.sel === i) this.sayIt(); this.sel = i; this.peek = false; } });
    }
  }
  update(dt) { this.t += dt; }
  draw(ctx) {
    const g = this.g, ink = [60, 44, 40], soft = [150, 130, 110];
    ctx.fillStyle = "rgba(10,6,20,0.84)"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const page = [30, 20, WIDTH - 60, HEIGHT - 40];
    roundRect(ctx, page[0], page[1], page[2], page[3], 12); ctx.fillStyle = "rgb(236,222,190)"; ctx.fill(); ctx.strokeStyle = "rgb(120,80,52)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "rgb(200,180,140)"; ctx.fillRect(page[0] + 520, page[1] + 20, 2, page[3] - 40);
    const names = ["Слова", "Правила", "Соседи"];
    let tx = page[0] + 20; this.tabR = [];
    names.forEach((nm, t) => {
      const w = measure(ctx, nm, 21, true) + 26, r = [tx, page[1] + 14, w, 34];
      this.tabR.push(r);
      roundRect(ctx, r[0], r[1], r[2], r[3], 9); ctx.fillStyle = t === this.tab ? "rgb(120,80,52)" : "rgb(220,204,170)"; ctx.fill();
      drawText(ctx, (g.touch ? "" : (t + 1) + " ") + nm, r[0] + 13, r[1] + 7, 21, t === this.tab ? [250, 240, 220] : [110, 90, 80], { shadow: false, bold: true });
      tx += w + 8;
    });
    const total = ORDER.length, have = ORDER.filter(k => g.known[k]).length;
    drawText(ctx, `слов: ${have} из ${total}`, page[0] + 500, page[1] + 22, 20, [120, 100, 90], { shadow: false, right: true });
    this.rects = []; this.chR = [];
    if (this.tab === 0) this.drawWords(ctx, page, ink, soft);
    else if (this.tab === 1) this.drawRules(ctx, page, ink, soft);
    else this.drawCards(ctx, page, ink, soft);
    this.closeR = [page[0] + page[2] - 170, page[1] + page[3] - 44, 160, 36];
    drawText(ctx, g.touch ? "× закрыть" : "TAB — закрыть", page[0] + page[2] - 20, page[1] + page[3] - 34, 22, soft, { right: true, shadow: false });
  }
  drawWords(ctx, page, ink, soft) {
    const g = this.g;
    for (let c = 1; c <= 10; c++) {
      const r = [page[0] + 20 + (c - 1) * 48, page[1] + 58, 42, 32]; this.chR.push(r);
      const any = ORDER.some(k => WORDS[k].ch === c && g.known[k]);
      roundRect(ctx, r[0], r[1], r[2], r[3], 7); ctx.fillStyle = c === this.ch ? "rgb(200,120,40)" : any ? "rgb(250,242,220)" : "rgb(214,200,170)"; ctx.fill();
      drawText(ctx, String(c), r[0] + 21, r[1] + 16, 20, c === this.ch ? WHITE : ink, { center: true, shadow: false, bold: true });
    }
    drawText(ctx, (g.touch ? "" : "← → ") + "Глава " + this.ch + ": " + CH_TITLES[this.ch], page[0] + 20, page[1] + 98, 20, [120, 80, 50], { shadow: false, bold: true });
    const gy = page[1] + 126, rh = Math.min(30, Math.floor(400 / Math.max(1, this.keys.length)));
    this.keys.forEach((k, i) => {
      const r = [page[0] + 20, gy + i * rh, 484, rh - 3];
      this.rects.push(r);
      const kn = !!g.known[k];
      roundRect(ctx, r[0], r[1], r[2], r[3], 6); ctx.fillStyle = kn ? "rgb(250,242,220)" : "rgb(214,200,170)"; ctx.fill();
      if (i === this.sel) { ctx.strokeStyle = "rgb(200,120,40)"; ctx.lineWidth = 3; ctx.stroke(); }
      if (kn) {
        const ic = g.art.wordIcon(k), s = (rh - 5) / ic.height;
        ctx.drawImage(ic, r[0] + 4, r[1] + 1, ic.width * s, ic.height * s);
        drawText(ctx, withArticle(k), r[0] + 36, r[1] + (rh - 3) / 2 - 10, 19, wordColor(k).map(v => v * 0.6), { shadow: false, bold: true });
        const st = 1 + (g.known[k] >= 3) + (g.known[k] >= 6);
        for (let s2 = 0; s2 < 3; s2++) star(ctx, r[0] + r[2] - 52 + s2 * 18, r[1] + (rh - 3) / 2, 6, s2 < st ? [230, 170, 40] : [200, 186, 160]);
      } else drawText(ctx, "?", r[0] + 14, r[1] + (rh - 3) / 2 - 10, 19, [180, 164, 140], { shadow: false });
    });
    const k = this.keys[this.sel], dx = page[0] + 546, dw = page[2] - 566;
    this.peekR = null; this.listenR = null;
    if (!k || !g.known[k]) { drawText(ctx, "Это слово ещё впереди.", dx + dw / 2, page[1] + 200, 26, soft, { center: true, shadow: false }); return; }
    const d = WORDS[k], ic = g.art.wordIcon(k);
    drawImg(ctx, ic, dx + dw / 2 - ic.width, page[1] + 70, 2);
    if (d.art) drawHat(ctx, dx + dw / 2, page[1] + 160, hatColor(d.art), 0.8);
    const de = withArticle(k), fs = de.length > 22 ? 24 : de.length > 14 ? 30 : 40;
    let y = page[1] + 176;
    y = wrapText(ctx, de, dx, y, dw, fs, wordColor(k).map(v => v * 0.62), true) + 6;
    if (d.pl) { drawText(ctx, "много: die " + d.pl, dx + dw / 2, y, 20, hatColor("die").map(v => v * 0.6), { center: true, shadow: false, bold: true }); y += 28; }
    y = wrapText(ctx, d.feel, dx, y + 4, dw, 19, ink, false) + 10;
    y = wrapText(ctx, d.ex, dx, y, dw, 22, [90, 60, 120], true) + 4;
    const peek = this.peek || g.keys.has("shift");
    if (peek) { y = wrapText(ctx, d.ru + (d.exru ? " — " + d.exru : ""), dx, y + 4, dw, 20, [160, 60, 50], true); }
    if (g.touch) {
      this.peekR = [dx + dw / 2 - 100, page[1] + 474, 200, 36];
      roundRect(ctx, ...this.peekR, 10); ctx.fillStyle = "rgb(226,210,176)"; ctx.fill();
      drawText(ctx, "перевод", dx + dw / 2, page[1] + 492, 22, soft, { center: true, shadow: false });
      this.listenR = [dx + dw / 2 - 100, page[1] + 516, 200, 36];
      roundRect(ctx, ...this.listenR, 10); ctx.fillStyle = "rgb(226,210,176)"; ctx.fill();
      drawText(ctx, "послушать", dx + dw / 2, page[1] + 534, 22, soft, { center: true, shadow: false });
    } else {
      if (!peek) drawText(ctx, "зажми SHIFT — перевод", dx + dw / 2, page[1] + 494, 19, soft, { center: true, shadow: false });
      drawText(ctx, "E / R — послушать", dx + dw / 2, page[1] + 522, 19, soft, { center: true, shadow: false });
    }
  }
  drawRules(ctx, page, ink, soft) {
    const g = this.g, gx = page[0] + 20, gy = page[1] + 62;
    this.keys.forEach((k, i) => {
      const r = [gx, gy + i * 40, 484, 34];
      this.rects.push(r);
      const kn = !!g.rules[k];
      roundRect(ctx, r[0], r[1], r[2], r[3], 8); ctx.fillStyle = kn ? "rgb(250,242,220)" : "rgb(214,200,170)"; ctx.fill();
      if (i === this.sel) { ctx.strokeStyle = "rgb(200,120,40)"; ctx.lineWidth = 3; ctx.stroke(); }
      drawText(ctx, kn ? RULES[k].title : "?   (глава " + RULES[k].ch + ")", r[0] + 14, r[1] + 7, 22, kn ? ink : [170, 154, 130], { shadow: false, bold: kn });
    });
    const k = this.keys[this.sel], R = RULES[k], dx = page[0] + 542;
    this.peekR = null; this.listenR = null;
    if (!g.rules[k]) { drawText(ctx, "Это правило ещё впереди.", dx + 170, page[1] + 200, 26, soft, { center: true, shadow: false }); return; }
    drawRuleTable(ctx, R, dx, page[1] + 64, page[2] - 560, ink);
  }
  drawCards(ctx, page, ink, soft) {
    const g = this.g, gx = page[0] + 20, gy = page[1] + 62;
    this.keys.forEach((k, i) => {
      const r = [gx, gy + i * 54, 484, 48];
      this.rects.push(r);
      const n = Object.keys(g.cards[k] || {}).length;
      roundRect(ctx, r[0], r[1], r[2], r[3], 8); ctx.fillStyle = n ? "rgb(250,242,220)" : "rgb(214,200,170)"; ctx.fill();
      if (i === this.sel) { ctx.strokeStyle = "rgb(200,120,40)"; ctx.lineWidth = 3; ctx.stroke(); }
      const im = g.art.people[PEOPLE3[k].sprite].down[0];
      ctx.drawImage(im, r[0] + 8, r[1] + 4, im.width * 1.3, im.height * 1.3);
      drawText(ctx, n ? cardTitle(g, k) : "?", r[0] + 60, r[1] + 13, 22, ink, { shadow: false, bold: true });
      drawText(ctx, `${n} / ${CARD_FIELDS.length}`, r[0] + r[2] - 16, r[1] + 14, 20, soft, { shadow: false, right: true });
    });
    const k = this.keys[this.sel];
    if (!Object.keys(g.cards[k] || {}).length) { drawText(ctx, "С этим соседом ты ещё не знаком.", page[0] + 542 + 170, page[1] + 200, 24, soft, { center: true, shadow: false }); return; }
    const c = renderCard(g, k, true);
    ctx.drawImage(c, page[0] + 540, page[1] + 64, Math.min(c.width, page[2] - 556), c.height * Math.min(1, (page[2] - 556) / c.width));
  }
}
// wrap paper text inside a column; returns the next y
function wrapText(ctx, text, x, y, w, size, col, bold, center) {
  ctx.font = fontCss(size, bold); ctx.textBaseline = "top"; ctx.fillStyle = rgb(col);
  const lines = []; let cur = "";
  for (const wd of String(text).split(" ")) { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > w && cur) { lines.push(cur); cur = wd; } else cur = t; }
  if (cur) lines.push(cur);
  for (const ln of lines) { const lw = ctx.measureText(ln).width; ctx.fillText(ln, x + (w - lw) / 2, y); y += size + 4; }
  return y;
}
// a rule as a little table on paper: title, German | Russian rows, a note. Returns the bottom y.
function drawRuleTable(ctx, R, x, y, w, ink) {
  drawText(ctx, R.title, x + w / 2, y + 4, 30, [120, 70, 40], { center: true, shadow: false, bold: true });
  y += 52;
  const left = R.rows.some(r => r[0].length > 9) ? w * 0.5 : w * 0.36;
  for (const [a, b] of R.rows) {
    roundRect(ctx, x, y - 4, w, 34, 7); ctx.fillStyle = "rgba(255,250,235,0.9)"; ctx.fill();
    drawPaperDe(ctx, a, x + 10, y + 2, 22, ink);
    drawPaperDe(ctx, b, x + left, y + 2, 22, ink);
    y += 38;
  }
  y += 8;
  ctx.font = fontCss(19); let cx = x;
  for (const wd of R.note.split(" ")) {
    const ww = ctx.measureText(wd + " ").width;
    if (cx + ww > x + w) { cx = x; y += 21; }
    ctx.fillStyle = rgb(ink); ctx.fillText(wd, cx, y); cx += ww;
  }
  return y + 24;
}
// German on paper: articles in their noun's (darkened) hat colour, other German words dark violet, Russian in ink
function drawPaperDe(ctx, text, x, y, size, ink) {
  const toks = text.split(" "), cores = toks.map(coreOf);
  ctx.font = fontCss(size, true); ctx.textBaseline = "top";
  toks.forEach((t, i) => {
    let col = /[а-яё]/i.test(t) ? ink : [90, 60, 120];
    const a = ARTICLES[cores[i]];
    if (a && i + 1 < toks.length) {
      const nk = deIndex()[cores[i + 1]], d = nk && WORDS[nk];
      if (d && d.art) {
        const plural = d.pl && cores[i + 1] === d.pl.toLowerCase() && cores[i + 1] !== d.de.toLowerCase();
        col = hatColor(plural ? "die" : a === "any" ? d.art : a).map(v => v * 0.62);
      }
    }
    ctx.fillStyle = rgb(col); ctx.fillText(t, x, y);
    x += ctx.measureText(t + " ").width;
  });
  return x;
}
function star(ctx, x, y, r, col) {
  ctx.fillStyle = rgb(col); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? r : r * 0.45; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}

class Menu {
  constructor(g) { this.g = g; this.sel = 0; }
  options() { const a = this.g.audio; return ["Продолжить", "Книга слов", "Музыка: " + (a.musicOn ? "вкл" : "выкл"), "Голос: " + (a.voiceOn ? "вкл" : "выкл"), "Экранные кнопки: " + (this.g.touch ? "вкл" : "выкл"), "Выйти в главное меню"]; }
  handle(ev) {
    const n = this.options().length;
    if (ev.type === "key") {
      if (ev.key === "esc") this.g.overlay = null;
      else if (ev.key === "up") this.sel = (this.sel - 1 + n) % n;
      else if (ev.key === "down") this.sel = (this.sel + 1) % n;
      else if (isConfirm(ev)) this.pick(this.sel);
    } else if (ev.type === "tap") {
      let hit = false;
      for (let i = 0; i < n; i++) if (inRect([WIDTH / 2 - 180, 170 + i * 60, 360, 50], ev.x, ev.y)) { this.pick(i); hit = true; }
      if (!hit) this.g.overlay = null;
    } else if (ev.type === "move") for (let i = 0; i < n; i++) if (inRect([WIDTH / 2 - 180, 170 + i * 60, 360, 50], ev.x, ev.y)) this.sel = i;
  }
  pick(i) {
    const g = this.g; g.audio.play("tick");
    if (i === 0) g.overlay = null;
    else if (i === 1) g.overlay = new Book(g);
    else if (i === 2) g.audio.toggleMusic();
    else if (i === 3) { g.audio.voiceOn = !g.audio.voiceOn; if (g.audio.voiceOn) g.audio.say("Hallo! Ich bin der Funke."); }
    else if (i === 4) { g.touch = !g.touch; g.manualControls = true; }
    else if (i === 5) { if (!g.busy()) g.save(); g.overlay = null; g.state = "title"; g.titleSel = 0; g.debug = null; g.debugAuto = false; }
  }
  update() { }
  draw(ctx) {
    ctx.fillStyle = "rgba(10,6,20,0.75)"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawText(ctx, "Пауза", WIDTH / 2, 110, 56, GOLD, { center: true, bold: true });
    drawText(ctx, "Wortwald 3 · " + GAME_VERSION, WIDTH - 20, HEIGHT - 30, 20, [150, 140, 170], { right: true });
    this.options().forEach((o, i) => {
      const r = [WIDTH / 2 - 180, 170 + i * 60, 360, 50], sel = i === this.sel && !this.g.touch;
      panel(ctx, r, { color: sel ? PANEL2 : PANEL, border: sel ? GOLD : MUTED, width: sel ? 3 : 2 });
      drawText(ctx, o, r[0] + 180, r[1] + 25, 30, WHITE, { center: true });
    });
    drawText(ctx, "Голос: " + this.g.audio.speech.status(), WIDTH / 2, HEIGHT - 92, 20, [170, 160, 190], { center: true });
    drawText(ctx, "Игра сама сохраняется после каждой сцены (в этом браузере).", WIDTH / 2, HEIGHT - 60, 22, MUTED, { center: true });
  }
}
