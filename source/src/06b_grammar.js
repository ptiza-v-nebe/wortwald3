// ============================================================================
// grammar (Wortwald 2): the pieces part 2 adds on top of part 1's actions.
//   T(de, ru)      a German phrase with its translation for the on-request hint
//   RuleCard       a grammar rule on a sheet of paper; the hero keeps it in the Word Book
//   PluralShow     one thing -> many things: the hat turns red, the word grows a tail
//   iconRow, peopleRow   pictures for questions (three pears; Paul and Anna)
// ============================================================================
function T(de, ru) {
  if (ru) hintTr()[hintNorm(de)] = ru;
  return "<" + de + ">";
}

class RuleCard extends Action {
  constructor(key) { super(); this.key = key; }
  start(g) {
    super.start(g); g.audio.play("chime");
    const R = RULES[this.key];
    this.speech = R.rows.map(r => /[а-яё]/i.test(r[1]) ? r[0] : r.join(" ")).join(". ");
    g.audio.say(this.speech); g.lastGerman = this.speech;
  }
  autoplay() { this.g.learnRule(this.key); this.done = true; }
  handle(ev) {
    if (ev.type === "key" && ev.key === "r") { this.g.audio.say(this.speech); return; }
    if (isConfirm(ev) && this.t > 0.8) { this.g.learnRule(this.key); this.done = true; }
  }
  draw(ctx) {
    const g = this.g, R = RULES[this.key];
    dim(ctx, Math.min(200, this.t * 500));
    const w = 520, h = 140 + R.rows.length * 38 + 70, x = WIDTH / 2 - w / 2, y = Math.max(16, HEIGHT / 2 - h / 2 - 16);
    const k = Math.min(1, this.t * 3);
    ctx.save(); ctx.translate(WIDTH / 2, HEIGHT / 2); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.translate(-WIDTH / 2, -HEIGHT / 2);
    roundRect(ctx, x, y, w, h, 14); ctx.fillStyle = "rgb(236,222,190)"; ctx.fill(); ctx.strokeStyle = "rgb(120,80,52)"; ctx.lineWidth = 5; ctx.stroke();
    drawText(ctx, "Новое правило", WIDTH / 2, y + 26, 22, [150, 120, 100], { center: true, shadow: false });
    drawRuleTable(ctx, R, x + 40, y + 44, w - 80, [60, 44, 40]);
    ctx.restore();
    if (this.t > 0.8 && Math.floor(this.t * 2.5) % 2 === 0) drawText(ctx, tapHint(g), WIDTH / 2, Math.min(HEIGHT - 22, y + h + 26), 24, WHITE, { center: true });
  }
}

// one -> many. key: a noun; n: how many on the right side
class PluralShow extends Action {
  constructor(key, n) { super(); this.key = key; this.n = n || 2; this.phase = 0; }
  start(g) {
    super.start(g);
    const d = WORDS[this.key];
    this.one = withArticle(this.key); this.many = "die " + d.pl;
    g.audio.say(this.one); g.lastGerman = this.one + ", " + this.many;
    g.learnRule && 0;
  }
  autoplay() { this.done = true; }
  update(dt) {
    super.update(dt);
    if (this.phase === 0 && this.t > 1.3) { this.phase = 1; this.g.audio.play("pop"); this.g.audio.play("chime", 0.5); this.g.audio.say(this.many); }
  }
  handle(ev) { if (isConfirm(ev) && this.t > 1.6) this.done = true; else if (isConfirm(ev)) { this.t = 1.6; this.phase = 1; } }
  draw(ctx) {
    const g = this.g, d = WORDS[this.key], ic = g.art.wordIcon(this.key);
    dim(ctx, Math.min(200, this.t * 500));
    const lx = WIDTH * 0.27, rx = WIDTH * 0.68, y = 250;
    drawImg(ctx, ic, lx - ic.width, y - ic.height, 2);
    drawHat(ctx, lx, y + 70, hatColor(d.art), 1);
    drawText(ctx, this.one, lx, y + 100, 46, light(hatColor(d.art)), { center: true, bold: true });
    // the arrow
    ctx.fillStyle = rgb(GOLD); ctx.beginPath(); ctx.moveTo(WIDTH * 0.44, y - 16); ctx.lineTo(WIDTH * 0.5, y); ctx.lineTo(WIDTH * 0.44, y + 16); ctx.fill();
    ctx.fillRect(WIDTH * 0.38, y - 5, WIDTH * 0.07, 10);
    if (this.phase >= 1) {
      const a = Math.min(1, (this.t - 1.3) * 3), k = this.n > 3 ? 1.2 : 1.6, step = ic.width * k * 0.75;
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < this.n; i++) {
        const xx = rx - (this.n - 1) * step / 2 + i * step - ic.width * k / 2, yy = y - ic.height * k + (i % 2) * 10 + Math.sin(this.t * 5 + i) * 3;
        ctx.drawImage(ic, xx, yy, ic.width * k, ic.height * k);
      }
      drawHat(ctx, rx, y + 70, hatColor("die"), 1);
      drawText(ctx, this.many, rx, y + 100, 46, light(hatColor("die")), { center: true, bold: true });
      ctx.restore();
    }
    drawText(ctx, "один", lx, 120, 26, MUTED, { center: true });
    drawText(ctx, "много", rx, 120, 26, MUTED, { center: true });
    if (this.t > 1.6 && Math.floor(this.t * 2.5) % 2 === 0) drawText(ctx, tapHint(g), WIDTH / 2, 600, 26, WHITE, { center: true });
  }
}

// n copies of a word's icon in a row (for "how do you say three pears?")
function iconRow(g, key, n) {
  const ic = g.art.wordIcon(key), k = n > 5 ? 1 : 1.5, step = Math.round(ic.width * k * 0.8);
  const c = makeCanvas(step * (n - 1) + Math.round(ic.width * k) + 4, Math.round(ic.height * k) + 14);
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) x.drawImage(ic, 2 + i * step, (i % 2) * 10, ic.width * k, ic.height * k);
  return c;
}
// portraits of people side by side; hi: indexes to light up (the ones doing the action)
function peopleRow(g, names, hi) {
  const imgs = names.map(n => g.art.people[n] ? g.art.people[n].down[0] : g.art.animals[n].right[0]);
  const gap = 14, w = imgs.reduce((a, im) => a + im.width * 2 + gap, 0), h = Math.max(...imgs.map(im => im.height)) * 2 + 8;
  const c = makeCanvas(w, h), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  let cx = 0;
  imgs.forEach((im, i) => {
    const lit = !hi || hi.includes(i);
    x.globalAlpha = lit ? 1 : 0.3;
    x.drawImage(im, cx, h - im.height * 2, im.width * 2, im.height * 2);
    if (lit && hi) { x.fillStyle = "rgb(250,214,96)"; x.beginPath(); x.moveTo(cx + im.width - 7, 0); x.lineTo(cx + im.width + 7, 0); x.lineTo(cx + im.width, 9); x.fill(); }
    cx += im.width * 2 + gap;
  });
  x.globalAlpha = 1;
  return c;
}
