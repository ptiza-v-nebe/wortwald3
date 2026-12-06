// ============================================================================
// Wortwald 3 mechanics: the neighbours and their profile cards (Steckbrief), the day clock
// with greetings and goodbyes, and new mini-games: Sorter (baskets), MemoryGame (pairs),
// WordCatcher (falling words), plus pictures for questions (clock, country map, moods).
// ============================================================================

// ------------------------------------------------------------------ the neighbours
const PEOPLE3 = {
  olga: { sprite: "olga", vorname: "Olga", nachname: "Iwanowa", formal: true, she: true, land: "russland", landDe: "Russland", stadt: "Sankt Petersburg",
    strasse: "Hauptstraße", nr: 3, handy: "0176 34 56 78", sprachen: ["russisch", "englisch", "deutsch"], mutter: "russisch", bisschen: "deutsch", lange: "ein Jahr",
    alter: 34, beruf: "Managerin", berufDe: "Ich bin Managerin von Beruf.", berufRu: "Я менеджер по профессии.", hobby: ["buecher_lesen", "klavier"], mood: "sehr_gut" },
  pierre: { sprite: "pierre", vorname: "Pierre", nachname: "Dubois", formal: true, she: false, land: "schweiz", landDe: "der Schweiz", stadt: "Genf",
    strasse: "Hauptstraße", nr: 11, handy: "0151 22 33 44", sprachen: ["franzoesisch", "deutsch"], mutter: "franzoesisch", bisschen: null, lange: "zwei Jahre",
    alter: 52, beruf: "arbeitslos", berufDe: "Ich bin arbeitslos.", berufRu: "Я безработный.", hobby: ["kochen"], mood: "nicht_so_gut" },
  lena: { sprite: "lena", vorname: "Lena", nachname: "Huber", formal: false, she: true, land: "oesterreich", landDe: "Österreich", stadt: "Wien",
    strasse: "Gartenstraße", nr: 5, handy: "0160 98 76 54", sprachen: ["deutsch", "englisch", "spanisch"], mutter: "deutsch", bisschen: "spanisch", lange: null,
    alter: 21, beruf: "Studentin", berufDe: "Ich studiere an der Universität.", berufRu: "Я учусь в университете.", hobby: ["sport_treiben", "schwimmen"], mood: "gut" },
  wolf: { sprite: "wolf", vorname: "Thomas", nachname: "Wolf", formal: true, she: false, land: "deutschland", landDe: "Deutschland", stadt: "Hamburg",
    strasse: "Gartenstraße", nr: 2, handy: "0172 11 22 33", sprachen: ["deutsch", "englisch", "spanisch"], mutter: "deutsch", bisschen: null, lange: null,
    alter: 45, beruf: "Manager", berufDe: "Ich bin Manager von Beruf.", berufRu: "Я менеджер по профессии.", hobby: ["reisen"], mood: "es_geht" },
  jonas: { sprite: "jonas", vorname: "Jonas", nachname: "Post", formal: false, she: false, land: "deutschland", landDe: "Deutschland", stadt: "Satzstadt",
    strasse: "Gartenstraße", nr: 1, handy: "—", sprachen: ["deutsch", "englisch"], mutter: "deutsch", bisschen: "englisch", lange: null,
    alter: 10, beruf: "Schüler", berufDe: "Ich lerne in der Schule.", berufRu: "Я учусь в школе.", hobby: ["musik_hoeren", "tanzen"], mood: "sehr_gut" },
};
const NEIGHBOURS = ["olga", "pierre", "lena", "wolf", "jonas"];
// who is "du" and who is "Sie" (also for people without a card)
const FORMAL = { olga: true, pierre: true, wolf: true, anke: true, lena: false, jonas: false, theo: false, funke: false };
const FIRSTNAME = { anke: "Frau Post", theo: "Theo", funke: "Funke" };
function nameOf(who) { const P = PEOPLE3[who]; if (!P) return FIRSTNAME[who] || who; return P.formal ? (P.she ? "Frau " : "Herr ") + P.nachname : P.vorname; }

const CARD_FIELDS = ["vorname", "nachname", "land", "adresse", "sprachen", "alter", "beruf", "hobby"];
const CARD_LABEL = { vorname: "Vorname", nachname: "Nachname", land: "Land", adresse: "Adresse", sprachen: "Sprachen", alter: "Jahre alt", beruf: "von Beruf", hobby: "Hobby" };
const CARD_RU = { vorname: "имя", nachname: "фамилию", land: "откуда он родом", adresse: "адрес", sprachen: "на каких языках говорит", alter: "сколько лет", beruf: "кем работает", hobby: "хобби" };
const QUESTIONS = {
  vorname: [["Wie heißt du?", "Как тебя зовут?"], ["Wie heißen Sie?", "Как Вас зовут?"]],
  nachname: [["Was ist dein Nachname?", "Какая у тебя фамилия?"], ["Was ist Ihr Nachname?", "Какая у Вас фамилия?"]],
  land: [["Woher kommst du?", "Откуда ты родом?"], ["Woher kommen Sie?", "Откуда Вы родом?"]],
  adresse: [["Wo wohnst du?", "Где ты живёшь?"], ["Wo wohnen Sie?", "Где Вы живёте?"]],
  sprachen: [["Welche Sprachen sprichst du?", "На каких языках ты говоришь?"], ["Welche Sprachen sprechen Sie?", "На каких языках Вы говорите?"]],
  alter: [["Wie alt bist du?", "Сколько тебе лет?"], ["Wie alt sind Sie?", "Сколько Вам лет?"]],
  beruf: [["Was bist du von Beruf?", "Кто ты по профессии?"], ["Was sind Sie von Beruf?", "Кто Вы по профессии?"]],
  hobby: [["Was ist dein Hobby?", "Какое у тебя хобби?"], ["Was ist Ihr Hobby?", "Какое у Вас хобби?"]],
};
const FIELD_WORDS = { vorname: ["q_heisst", "heissen", "vorname"], nachname: ["q_nachname", "nachname"], land: ["q_woher", "kommen_aus"], adresse: ["wohnen", "strasse", "hausnummer", "adresse"],
  sprachen: ["q_sprachen", "sprache"], alter: ["q_alt", "jahre_alt"], beruf: ["q_beruf", "von_beruf"], hobby: ["q_hobby", "hobby"] };
function deList(keys) { const ws = keys.map(k => WORDS[k].de.replace(/^(.+?) .*$/, "$1")); return ws.length > 1 ? ws.slice(0, -1).join(", ") + " und " + ws[ws.length - 1] : ws[0]; }
function ruList(keys) { const ws = keys.map(k => WORDS[k].ru.split(" (")[0]); return ws.length > 1 ? ws.slice(0, -1).join(", ") + " и " + ws[ws.length - 1] : ws[0]; }
function cardValue(who, f) {
  const P = PEOPLE3[who];
  return { vorname: P.vorname, nachname: P.nachname, land: P.landDe.replace("der ", "die "), adresse: `${P.strasse} ${P.nr}`, sprachen: P.sprachen.map(k => WORDS[k].de).join(", "),
    alter: String(P.alter), beruf: P.beruf, hobby: P.hobby.map(k => WORDS[k].de).join(", ") }[f];
}
// what a neighbour answers to a question about field f: [German, Russian]
function cardAnswer(who, f) {
  const P = PEOPLE3[who];
  const L = k => WORDS[k].de;
  switch (f) {
    case "vorname": return [`Ich heiße ${P.vorname}.`, `Меня зовут ${P.vorname}.`];
    case "nachname": return [`Mein Nachname ist ${P.nachname}.`, `Моя фамилия — ${P.nachname}.`];
    case "land": return [`Ich komme aus ${P.landDe}, aus ${P.stadt}.`, `Я родом из ${{ russland: "России", schweiz: "Швейцарии", oesterreich: "Австрии", deutschland: "Германии" }[P.land]}, из города ${P.stadt}.`];
    case "adresse": return [`Ich wohne in der ${P.strasse} ${P.nr}.`, `Я живу на ${P.strasse}, ${P.nr}.`];
    case "sprachen": {
      const other = P.sprachen.filter(k => k !== P.mutter && k !== P.bisschen);
      let de = `Meine Muttersprache ist ${L(P.mutter)}.`, ru = `Мой родной язык — ${WORDS[P.mutter].ru}.`;
      if (other.length) { de += ` Ich spreche auch ${other.map(L).join(" und ")}.`; ru += ` Я говорю ещё на: ${other.map(k => WORDS[k].ru).join(", ")}.`; }
      if (P.bisschen) { de += ` Und ein bisschen ${L(P.bisschen)}.`; ru += ` И немного — ${WORDS[P.bisschen].ru}.`; }
      return [de, ru];
    }
    case "alter": return [`Ich bin ${P.alter} Jahre alt.`, `Мне ${P.alter}.`];
    case "beruf": return [P.berufDe, P.berufRu];
    case "hobby": return P.hobby.length > 1 ? [`Meine Hobbys sind ${P.hobby.map(L).join(" und ")}.`, `Мои хобби: ${ruList(P.hobby)}.`] : [`Mein Hobby ist ${L(P.hobby[0])}.`, `Моё хобби — ${ruList(P.hobby)}.`];
  }
}
function cardTitle(g, who) { const c = g.cards[who] || {}, P = PEOPLE3[who]; return [c.vorname ? P.vorname : "", c.nachname ? P.nachname : ""].filter(Boolean).join(" ") || "?"; }
// the profile card as a picture: portrait + the fields known so far
function renderCard(g, who, full) {
  const P = PEOPLE3[who], c = g.cards[who] || {}, W = 400, H = 64 + CARD_FIELDS.length * 30 + 10;
  const cv = makeCanvas(W, H), x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  roundRect(x, 2, 2, W - 4, H - 4, 12); x.fillStyle = "rgb(250,244,226)"; x.fill(); x.strokeStyle = "rgb(150,110,70)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "rgb(200,120,60)"; x.fillRect(4, 4, W - 8, 40);
  drawText(x, "Steckbrief", 16, 12, 24, [255, 245, 225], { bold: true, shadow: false });
  drawText(x, cardTitle(g, who), W - 16, 13, 22, [255, 245, 225], { right: true, shadow: false, bold: true });
  const im = g.art.people[P.sprite].down[0];
  x.drawImage(im, W - 76, 56, im.width * 2, im.height * 2);
  CARD_FIELDS.forEach((f, i) => {
    const y = 56 + i * 30;
    drawText(x, CARD_LABEL[f] + ":", 16, y, 19, [140, 110, 90], { shadow: false });
    drawText(x, c[f] ? cardValue(who, f) : "…", 130, y, 19, c[f] ? [60, 44, 40] : [190, 176, 150], { shadow: false, bold: !!c[f] });
  });
  return cv;
}

// ------------------------------------------------------------------ the day clock
const DAYTIMES = { morgen: { ru: "утро", greet: "guten_morgen" }, tag: { ru: "день", greet: "guten_tag" }, abend: { ru: "вечер", greet: "guten_abend" }, nacht: { ru: "ночь", greet: "gute_nacht" } };
// how each time of day looks: a colour wash over the world, a warm glow, and how much the lights are on.
// The look changes smoothly (a couple of seconds), so "it is getting dark" really happens on screen.
// wash = a colour the world is multiplied by (white = unchanged), so dusk really darkens instead of fogging
const DAY_LOOK = {
  morgen: { wash: [255, 238, 215, 1], warm: 0.06, light: 0 },
  tag: { wash: [255, 255, 255, 1], warm: 0.00, light: 0 },
  abend: { wash: [182, 128, 158, 1], warm: 0.16, light: 0.85 },
  nacht: { wash: [62, 74, 140, 1], warm: 0.00, light: 1 },
};
const HOUSE_IMGS = ["house_a", "house_b", "house_c", "house_d", "post_office", "cafe_house", "home17", "townhouse1", "townhouse2", "townhouse3", "fundbuero"];
function dayLook(g) {
  const tgt = DAY_LOOK[g.daytime] || DAY_LOOK.tag, now = performance.now();
  if (!g._look || g._lookWorld !== g.world) { g._look = JSON.parse(JSON.stringify(tgt)); g._lookWorld = g.world; g._lookT = now; }
  const dt = Math.min(0.1, (now - (g._lookT || now)) / 1000); g._lookT = now;
  const k = g.auto ? 1 : 1 - Math.exp(-dt * 1.4), L = g._look;
  for (let i = 0; i < 4; i++) L.wash[i] += (tgt.wash[i] - L.wash[i]) * k;
  L.warm += (tgt.warm - L.warm) * k; L.light += (tgt.light - L.light) * k;
  return L;
}
function drawDaytint(ctx, g) {
  if (!g.world) return;
  const L = dayLook(g), indoor = !!g.world.indoor, ox = g.cam[0], oy = g.cam[1];
  // indoors the lamps are on: only a part of the darkening comes through
  const mix = indoor ? 0.35 : 1, c = L.wash.slice(0, 3).map(v => Math.round(255 - (255 - v) * mix));
  if (c.some(v => v < 254)) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.restore(); }
  if (L.warm > 0.005 && !indoor) {
    const gr = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gr.addColorStop(0, `rgba(255,140,70,${L.warm})`); gr.addColorStop(0.6, "rgba(255,140,70,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  // lights: lamps and lit windows glow through the dusk
  if (L.light > 0.02 && !indoor) {
    ctx.save();
    for (const p of g.world.props) {
      if (!p.visible) continue;
      const img = g.art.get(p.img); if (!img) continue;
      const w = img.width, h = img.height, x0 = p.x - w / 2 - ox + p.offset[0], y0 = p.y - h - oy + p.offset[1];
      if (x0 > WIDTH + 80 || x0 + w < -80 || y0 > HEIGHT + 80 || y0 + h < -80) continue;
      const spots = [];
      if (p.img === "lamp") spots.push([x0 + w / 2, y0 + 10, 80, 0.55]);
      else if (HOUSE_IMGS.includes(p.img)) {
        const W = Math.round((w / SCALE - 2)), dx = Math.floor(W / 2) - 5;
        for (let wx = 8; wx < W - 10; wx += 22) {
          if (Math.abs(wx - dx) < 14) continue;
          const cx = x0 + (wx + 1 + 4.5) * SCALE, cy = y0 + (24 + 1 + 13.5) * SCALE;
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(255,224,140,${0.85 * L.light})`; ctx.fillRect(cx - 7 * SCALE / 2, cy - 7 * SCALE / 2, 7 * SCALE, 7 * SCALE);
          spots.push([cx, cy, 34, 0.45]);
        }
      }
      ctx.globalCompositeOperation = "lighter";
      for (const [cx, cy, r, s] of spots) {
        const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
        gr.addColorStop(0, `rgba(255,200,110,${s * L.light})`); gr.addColorStop(1, "rgba(255,200,110,0)");
        ctx.fillStyle = gr; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
    }
    ctx.restore();
  }
  if (g.state === "play" && g.has("clock")) {
    const ic = g.art.wordIcon({ morgen: "guten_morgen", tag: "guten_tag", abend: "guten_abend", nacht: "gute_nacht" }[g.daytime]);
    const r = [WIDTH - 150, 66, 138, 34];
    panel(ctx, r, { color: PANEL, border: MUTED, alpha: 210, radius: 10, width: 2 });
    ctx.drawImage(ic, r[0] + 6, r[1] + 1, 32, 32);
    drawText(ctx, DAYTIMES[g.daytime].ru, r[0] + 44, r[1] + 7, 20, WHITE);
  }
}
function drawLabel(ctx, text, x, y, style) {
  const big = style === "street", size = big ? 18 : 17;
  ctx.font = fontCss(size, true); const w = ctx.measureText(text).width + 12, h = size + 8;
  const col = style === "street" ? [245, 245, 240] : [50, 90, 170], fg = style === "street" ? [40, 40, 50] : [255, 255, 255];
  roundRect(ctx, x - w / 2, y - h, w, h, 5); ctx.fillStyle = rgb(col); ctx.fill(); ctx.strokeStyle = "rgba(20,20,30,0.7)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = rgb(fg); ctx.textBaseline = "top"; ctx.fillText(text, x - w / 2 + 6, y - h + 4);
}

// say hello at the right time of day; for "du"-people Hallo is fine too
function* greet(g, who) {
  const formal = !!FORMAL[who], dt = g.daytime, right = DAYTIMES[dt].greet;
  const all = ["guten_morgen", "guten_tag", "guten_abend", "gute_nacht", "hallo"].filter(k => g.known[k]);
  if (!all.includes(right)) return;
  while (true) {
    const c = g.choice(who, `(Поздоровайся. Сейчас ${DAYTIMES[dt].ru}.)`, all.map(k => `<${WORDS[k].de}>`), null); c.autoIndex = all.indexOf(right);
    const r = yield c;
    const k = all[r];
    if (k === right || (k === "hallo" && !formal)) {
      g.use(k); g.reportAnswer(true, k); g.audio.play("ok", 0.5);
      yield g.say(who, `<${WORDS[k === "hallo" ? "hallo" : right].de.replace("!", "")}, ${g.name}!>`);
      return;
    }
    g.reportAnswer(false, right); g.audio.play("wrong");
    if (k === "gute_nacht") yield g.say(who, dt === "nacht" ? "<Gute Nacht?> Так говорят, когда уходят спать, а не когда здороваются. Скажи <Guten Abend> или… ну, ночью можно и просто <Hallo>." : `<Gute Nacht?!> Ты уже спать собрался? Сейчас же ${DAYTIMES[dt].ru}!`);
    else if (k === "hallo") yield g.say(who, `<Hallo?> ${nameOf(who)} чуть приподнимает бровь. Со взрослыми на «Вы» лучше по времени дня: сейчас ${DAYTIMES[dt].ru}.`);
    else yield g.say(who, `<${WORDS[k].de}> ${nameOf(who)} смотрит на небо, потом на тебя. Сейчас ${DAYTIMES[dt].ru}, а не ${{ guten_morgen: "утро", guten_tag: "день", guten_abend: "вечер" }[k]}.`);
  }
}
// say goodbye: Tschüss for "du", Auf Wiedersehen for "Sie", Bis bald for everyone, Gute Nacht at night
function* bye(g, who) {
  const formal = !!FORMAL[who], night = g.daytime === "nacht";
  const all = ["tschuess", "auf_wiedersehen", "bis_bald", "gute_nacht"].filter(k => g.known[k]);
  if (!all.length) return;
  while (true) {
    const c = g.choice(who, "(Попрощайся.)", all.map(k => `<${WORDS[k].de}>`), null); c.autoIndex = all.indexOf(all.includes("bis_bald") ? "bis_bald" : formal ? "auf_wiedersehen" : "tschuess");
    const r = yield c;
    const k = all[r];
    const ok = k === "bis_bald" || (k === "tschuess" && !formal) || (k === "auf_wiedersehen" && formal) || (k === "gute_nacht" && night);
    if (ok) { g.use(k); g.reportAnswer(true, k); yield g.say(who, `<${WORDS[k].de.replace("!", "")}, ${g.name}!>`); return; }
    g.audio.play("wrong"); g.reportAnswer(false, k);
    if (k === "tschuess") yield g.say(who, `<Tschüss?> ${nameOf(who)} улыбается: «Мы же на Вы. Скажи <Auf Wiedersehen> или <Bis bald>».`);
    else if (k === "auf_wiedersehen") yield g.say(who, "<Auf Wiedersehen?> Ха! Так говорят директору школы. Мне можно просто <Tschüss>.");
    else yield g.say(who, `<Gute Nacht?> Ещё не ночь! Сейчас ${DAYTIMES[g.daytime].ru}.`);
  }
}

// ------------------------------------------------------------------ the interview (profile card)
function* interview(g, who, fields) {
  const P = PEOPLE3[who], reg = P.formal ? 1 : 0;
  g.cards[who] = g.cards[who] || {};
  for (const f of fields) {
    if (g.cards[who][f]) continue;
    // 1) the question
    const others = shuffle(CARD_FIELDS.filter(x => x !== f && g.known[FIELD_WORDS[x][0]])).slice(0, 2);
    const qs = shuffle([f, ...others]);
    while (true) {
      const r = yield g.choice("funke", `Нам нужно узнать ${CARD_RU[f]}. Что спросить у ${nameOf(who)}?`, qs.map(x => T(QUESTIONS[x][reg][0], QUESTIONS[x][reg][1])), qs.indexOf(f), renderCard(g, who));
      if (qs[r] === f) break;
      g.reportAnswer(false, FIELD_WORDS[f][0]);
      const [de, ru] = cardAnswer(who, qs[r]);
      yield g.say(who, T(de, ru));
      yield F(g, `Ответ есть, но не на тот вопрос. Нам нужно ${CARD_RU[f]}.`);
    }
    for (const k of FIELD_WORDS[f]) g.use(k);
    // 2) the answer
    const [de, ru] = cardAnswer(who, f);
    yield g.say(who, T(de, ru));
    // 3) what to write
    const vals = shuffle([who, ...shuffle(NEIGHBOURS.filter(n => n !== who && cardValue(n, f) !== cardValue(who, f))).slice(0, 2)]);
    const right = vals.indexOf(who);
    while (true) {
      const r = yield g.choice("funke", "Что записать в карточку?", vals.map(n => cardValue(n, f)), right, renderCard(g, who));
      if (r === right) break;
      g.reportAnswer(false, FIELD_WORDS[f][0]);
      yield F(g, "Хм, мне послышалось другое. Давай ещё раз внимательно.");
      g.audio.say(de);
    }
    g.cards[who][f] = 1; g.audio.play("chime", 0.6);
  }
}

// ------------------------------------------------------------------ pictures for questions
function clockImage(hour) {
  const c = makeCanvas(170, 170), x = c.getContext("2d");
  const sky = hour < 6 || hour >= 22 ? "#1c2350" : hour < 11 ? "#f2b678" : hour < 17 ? "#8fc7ee" : "#e08060";
  x.fillStyle = sky; x.beginPath(); x.arc(85, 85, 82, 0, TAU); x.fill();
  x.fillStyle = "#faf6ec"; x.beginPath(); x.arc(85, 85, 62, 0, TAU); x.fill();
  x.strokeStyle = "#3a3040"; x.lineWidth = 4; x.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.fillStyle = "#3a3040"; x.fillRect(85 + Math.cos(a) * 52 - 2, 85 + Math.sin(a) * 52 - 2, 4, 4); }
  const ha = ((hour % 12) / 12) * TAU - Math.PI / 2;
  x.strokeStyle = "#3a3040"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(85, 85); x.lineTo(85 + Math.cos(ha) * 32, 85 + Math.sin(ha) * 32); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.moveTo(85, 85); x.lineTo(85, 36); x.stroke();
  x.fillStyle = "#faf6ec"; x.font = "bold 22px sans-serif"; x.textAlign = "center"; x.fillText((hour < 10 ? "0" : "") + hour + ":00", 85, 166);
  return c;
}
// a simple map: Germany in the middle, Switzerland and Austria below, Russia far to the east
function countryMap(g, hi) {
  const c = makeCanvas(420, 230), x = c.getContext("2d");
  x.fillStyle = "#9cc8e8"; x.fillRect(0, 0, 420, 230);
  const land = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.strokeStyle = "#5a5060"; x.lineWidth = 2; x.stroke(); };
  land([[10, 40], [70, 20], [80, 120], [30, 190], [8, 150]], "#d8d0c0");
  land([[230, 10], [415, 10], [415, 220], [250, 200], [235, 120], [225, 60]], hi === "russland" ? "#f0c048" : "#c8b8d8");
  land([[95, 40], [160, 30], [175, 100], [150, 150], [100, 145], [85, 90]], hi === "deutschland" ? "#f0c048" : "#e8d8a8");
  land([[90, 150], [130, 150], [128, 180], [92, 182]], hi === "schweiz" ? "#f0c048" : "#e8b8b0");
  land([[135, 150], [205, 135], [215, 165], [140, 180]], hi === "oesterreich" ? "#f0c048" : "#d0e0b0");
  land([[178, 30], [228, 30], [232, 110], [190, 125], [176, 95]], "#d8d0c0");
  const pin = { deutschland: [130, 90], schweiz: [110, 165], oesterreich: [172, 160], russland: [320, 110] }[hi];
  if (pin) { x.fillStyle = "#e04050"; x.beginPath(); x.arc(pin[0], pin[1] - 14, 9, 0, TAU); x.fill(); x.beginPath(); x.moveTo(pin[0] - 7, pin[1] - 10); x.lineTo(pin[0] + 7, pin[1] - 10); x.lineTo(pin[0], pin[1]); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(pin[0], pin[1] - 14, 3, 0, TAU); x.fill(); }
  return c;
}
function moodImage(g, key) { const ic = g.art.wordIcon(key); return scaledCanvas(ic, ic.width * 2.5, ic.height * 2.5); }

// ------------------------------------------------------------------ Sorter: put each card into the right basket
class Sorter extends Action {
  // items: [[text, basketIndex], ...]; baskets: labels (mixed text)
  constructor(title, baskets, items) { super(); this.title = title; this.baskets = baskets; this.items = shuffle(items); this.i = 0; this.sel = 0; this.shakeT = 0; this.wrongs = 0; this.counts = baskets.map(() => 0); this.flash = -1; this.flashT = 0; this.rects = []; }
  start(g) { super.start(g); this.sayCur(); }
  sayCur() { const it = this.items[this.i]; if (it) { const de = germanParts(it[0], this.g.name); if (de) this.g.audio.say(de); } }
  autoplay() { this.done = true; }
  pick(b) {
    const it = this.items[this.i]; if (!it) return;
    if (b === it[1]) {
      this.g.audio.play("ok", 0.6); this.counts[b]++; this.flash = b; this.flashT = 0.4; this.i++; this.wrongs = 0;
      if (this.i >= this.items.length) { this.g.audio.play("chime"); this.endT = 0.9; } else this.sayCur();
    } else { this.g.audio.play("wrong"); this.shakeT = 0.4; this.wrongs++; this.g.reportAnswer(false, null); }
  }
  handle(ev) {
    if (this.endT !== undefined) return;
    const n = this.baskets.length;
    if (ev.type === "key") {
      if (ev.key === "left") this.sel = (this.sel - 1 + n) % n;
      else if (ev.key === "right") this.sel = (this.sel + 1) % n;
      else if (/^[1-9]$/.test(ev.key) && +ev.key <= n) this.pick(+ev.key - 1);
      else if (isConfirm(ev)) this.pick(this.sel);
      else if (ev.key === "r") this.sayCur();
    } else if (ev.type === "tap") this.rects.forEach((r, i) => { if (inRect(r, ev.x, ev.y)) { this.sel = i; this.pick(i); } });
  }
  update(dt) {
    super.update(dt); this.shakeT = Math.max(0, this.shakeT - dt); this.flashT = Math.max(0, this.flashT - dt);
    if (this.endT !== undefined) { this.endT -= dt; if (this.endT <= 0) this.done = true; }
  }
  draw(ctx) {
    const g = this.g; dim(ctx, 215);
    drawText(ctx, this.title, WIDTH / 2, 40, 30, GOLD, { center: true, bold: true });
    drawText(ctx, `${Math.min(this.i, this.items.length)} / ${this.items.length}`, WIDTH / 2, 84, 22, MUTED, { center: true });
    const it = this.items[this.i];
    if (it) {
      const sx = this.shakeT > 0 ? Math.sin(this.t * 60) * 8 : 0, w = Math.min(WIDTH - 120, measure(ctx, it[0].replace(/[<>\[\]|]/g, ""), 34, true) + 60);
      const r = [WIDTH / 2 - w / 2 + sx, 150, w, 76];
      panel(ctx, r, { color: [44, 36, 62], border: GOLD, alpha: 255, radius: 14, width: 3 });
      drawMixed(ctx, it[0], {}, [r[0] + 24, r[1] + 20, r[2] - 40, 50], 32, null, g.name, 36);
      if (this.wrongs >= 2) drawText(ctx, "Подсказка: «" + this.baskets[it[1]].replace(/[<>]/g, "") + "»", WIDTH / 2, 244, 22, MUTED, { center: true });
    }
    const n = this.baskets.length, bw = Math.min(210, (WIDTH - 60) / n - 14), x0 = WIDTH / 2 - (n * (bw + 14) - 14) / 2;
    this.rects = [];
    this.baskets.forEach((b, i) => {
      const r = [x0 + i * (bw + 14), 330, bw, 180]; this.rects.push(r);
      const sel = i === this.sel, fl = this.flash === i && this.flashT > 0;
      panel(ctx, r, { color: fl ? [70, 120, 80] : sel ? [70, 56, 96] : [44, 36, 62], border: sel ? GOLD : MUTED, alpha: 240, radius: 16, width: 3 });
      drawMixed(ctx, b, {}, [r[0] + 10, r[1] + 16, r[2] - 20, 70], bw < 160 ? 22 : 26, null, g.name, 28);
      for (let k = 0; k < this.counts[i]; k++) { ctx.fillStyle = rgb(GOLD); ctx.fillRect(r[0] + 16 + (k % 8) * 20, r[1] + 120 + Math.floor(k / 8) * 20, 14, 14); }
      if (!g.touch) drawText(ctx, String(i + 1), r[0] + r[2] - 14, r[1] + r[3] - 30, 20, MUTED, { right: true });
    });
    drawText(ctx, g.touch ? "Нажми на корзину, куда положить карточку." : "← → и E (или цифры) — положить в корзину, R — послушать", WIDTH / 2, 560, 20, MUTED, { center: true });
  }
}

// ------------------------------------------------------------------ MemoryGame: find the pairs (German <-> Russian)
class MemoryGame extends Action {
  constructor(title, pairs) {
    super(); this.title = title;
    this.cards = shuffle(pairs.flatMap(([de, ru], i) => [{ t: de, p: i, de: true }, { t: ru, p: i, de: false }]));
    this.open = []; this.sel = 0; this.closeT = 0; this.found = 0; this.pairs = pairs.length; this.rects = []; this.tries = 0;
  }
  autoplay() { this.done = true; }
  flip(i) {
    const c = this.cards[i];
    if (!c || c.done || this.open.includes(i) || this.open.length >= 2) return;
    this.open.push(i); this.g.audio.play("page");
    if (c.de) this.g.audio.say(c.t);
    if (this.open.length === 2) {
      this.tries++;
      const [a, b] = this.open.map(k => this.cards[k]);
      if (a.p === b.p) { a.done = b.done = true; this.found++; this.open = []; this.g.audio.play("ok", 0.7); if (this.found === this.pairs) { this.g.audio.play("chime"); this.endT = 1.2; } }
      else this.closeT = 1.1;
    }
  }
  handle(ev) {
    if (this.endT !== undefined) return;
    const n = this.cards.length, C = 4;
    if (ev.type === "key") {
      if (ev.key === "right") this.sel = (this.sel + 1) % n;
      else if (ev.key === "left") this.sel = (this.sel - 1 + n) % n;
      else if (ev.key === "down") this.sel = (this.sel + C) % n;
      else if (ev.key === "up") this.sel = (this.sel - C + n) % n;
      else if (isConfirm(ev)) this.flip(this.sel);
    } else if (ev.type === "tap") this.rects.forEach((r, i) => { if (inRect(r, ev.x, ev.y)) { this.sel = i; this.flip(i); } });
  }
  update(dt) {
    super.update(dt);
    if (this.closeT > 0) { this.closeT -= dt; if (this.closeT <= 0) this.open = []; }
    if (this.endT !== undefined) { this.endT -= dt; if (this.endT <= 0) this.done = true; }
  }
  draw(ctx) {
    const g = this.g; dim(ctx, 220);
    drawText(ctx, this.title, WIDTH / 2, 26, 28, GOLD, { center: true, bold: true });
    drawText(ctx, `пар найдено: ${this.found} из ${this.pairs}`, WIDTH / 2, 62, 20, MUTED, { center: true });
    const C = 4, R = Math.ceil(this.cards.length / C), cw = Math.min(215, (WIDTH - 60) / C - 12), ch = Math.min(110, (480 - 20) / R - 10);
    const x0 = WIDTH / 2 - (C * (cw + 12) - 12) / 2, y0 = 96;
    this.rects = [];
    this.cards.forEach((c, i) => {
      const r = [x0 + (i % C) * (cw + 12), y0 + Math.floor(i / C) * (ch + 10), cw, ch]; this.rects.push(r);
      const shown = c.done || this.open.includes(i);
      panel(ctx, r, { color: c.done ? [60, 100, 70] : shown ? [250, 244, 226] : [64, 50, 96], border: i === this.sel ? GOLD : MUTED, alpha: 250, radius: 12, width: 3 });
      if (shown) {
        const txt = c.de ? c.t : c.t, col = c.done ? WHITE : c.de ? [90, 60, 140] : [60, 44, 40];
        ctx.font = fontCss(20, c.de); const lines = [];
        let cur = ""; for (const wd of txt.split(" ")) { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > cw - 16 && cur) { lines.push(cur); cur = wd; } else cur = t; } if (cur) lines.push(cur);
        lines.slice(0, 3).forEach((ln, k) => drawText(ctx, ln, r[0] + cw / 2, r[1] + ch / 2 - lines.length * 12 + k * 24 + 2, 20, col, { center: true, shadow: false, bold: c.de }));
      } else drawText(ctx, "?", r[0] + cw / 2, r[1] + ch / 2 - 18, 36, [150, 130, 190], { center: true });
    });
    drawText(ctx, g.touch ? "Открывай по две карточки: немецкую и русскую." : "Стрелки и E — открыть карточку. Найди пары: немецкий — русский.", WIDTH / 2, 600, 20, MUTED, { center: true });
  }
}

// ------------------------------------------------------------------ WordCatcher: words fall, catch only the right ones
class WordCatcher extends Action {
  constructor(prompt, good, bad, need) {
    super(); this.prompt = prompt; this.good = good; this.bad = bad; this.need = need || 5;
    this.wantsPointer = true; this.bx = WIDTH / 2; this.drops = []; this.spawnT = 0.3; this.score = 0; this.miss = 0; this.msg = ""; this.msgT = 0; this.dir = 0;
  }
  start(g) { super.start(g); g.audio.say(germanParts(this.prompt, g.name) || ""); }
  autoplay() { this.done = true; }
  pointer(type, x, y) { if (type !== "up") this.target = x; else this.target = null; }
  handle(ev) {
    if (ev.type === "key") { if (ev.key === "left") this.dir = -1; else if (ev.key === "right") this.dir = 1; }
    else if (ev.type === "keyup") { if (ev.key === "left" || ev.key === "right") this.dir = 0; }
  }
  update(dt) {
    super.update(dt);
    const g = this.g;
    if (g.keys.has("left")) this.dir = -1; else if (g.keys.has("right")) this.dir = 1; else if (this.target == null) this.dir = 0;
    if (this.target != null) this.bx += Math.max(-560 * dt, Math.min(560 * dt, this.target - this.bx));
    else this.bx += this.dir * 520 * dt;
    this.bx = Math.max(90, Math.min(WIDTH - 90, this.bx));
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.score < this.need) {
      const good = Math.random() < 0.5, t = good ? choice(this.good) : choice(this.bad);
      this.drops.push({ t, good, x: 90 + Math.random() * (WIDTH - 180), y: 120, v: 120 + Math.random() * 50 });
      this.spawnT = 0.95;
    }
    for (const d of this.drops) d.y += d.v * dt;
    for (const d of this.drops) {
      if (d.gone) continue;
      if (d.y > 470 && d.y < 520 && Math.abs(d.x - this.bx) < 90) {
        d.gone = true;
        if (d.good) { this.score++; g.audio.play("ok", 0.6); g.audio.say(d.t); this.msg = "<" + d.t + ">"; this.msgT = 1; }
        else { this.score = Math.max(0, this.score - 1); g.audio.play("wrong"); this.msg = "Это не то! −1"; this.msgT = 1; }
      }
      if (d.y > HEIGHT) d.gone = true;
    }
    this.drops = this.drops.filter(d => !d.gone);
    this.msgT = Math.max(0, this.msgT - dt);
    if (this.score >= this.need && !this.endT) { this.endT = 1; g.audio.play("chime"); }
    if (this.endT) { this.endT -= dt; if (this.endT <= 0) this.done = true; }
  }
  draw(ctx) {
    const g = this.g; dim(ctx, 225);
    drawMixed(ctx, this.prompt, g.known, [60, 22, WIDTH - 120, 60], 26, null, g.name, 30);
    drawText(ctx, `поймано: ${this.score} / ${this.need}`, WIDTH / 2, 88, 22, GOLD, { center: true, bold: true });
    for (const d of this.drops) {
      ctx.font = fontCss(24, true); const w = ctx.measureText(d.t).width + 24;
      panel(ctx, [d.x - w / 2, d.y - 18, w, 36], { color: [250, 244, 226], border: MUTED, alpha: 250, radius: 10, width: 2 });
      drawText(ctx, d.t, d.x, d.y, 24, [70, 50, 120], { center: true, shadow: false, bold: true });
    }
    const by = 500;
    panel(ctx, [this.bx - 90, by - 10, 180, 46], { color: [150, 100, 60], border: GOLD, alpha: 255, radius: 12, width: 3 });
    drawText(ctx, "корзина", this.bx, by + 13, 20, WHITE, { center: true });
    if (this.msgT > 0) drawMixed(ctx, this.msg, {}, [WIDTH / 2 - 200, 410, 400, 40], 26, null, g.name, 30);
    drawText(ctx, g.touch ? "Веди корзину пальцем. Лови только правильные слова!" : "← → — двигай корзину. Лови только правильные слова!", WIDTH / 2, 590, 20, MUTED, { center: true });
  }
}
