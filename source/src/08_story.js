// ============================================================================
// story (Wortwald 3: Знакомство): one week in the new flat at Hauptstraße 17.
// Theo throws a welcome party for the new neighbours on Saturday; the hero helps
// Frau Post and gets to know everybody: names, countries, addresses, languages,
// age and job, hobbies - every chapter brings you back to the same people with
// the questions you already know, plus greetings by the time of day each time.
// ============================================================================
const SPEAKERS = {
  funke: ["Искорка", "funke"], hero: ["", "hero"], theo: ["Тео", "magier_frei"], anke: ["Фрау Пост", "anke"], jonas: ["Йонас", "jonas"],
  olga: ["Ольга", "olga"], pierre: ["Пьер", "pierre"], lena: ["Лена", "lena"], wolf: ["Господин Вольф", "wolf"],
};
const CH_SUB = { 1: "Понедельник", 2: "Вторник, утро", 3: "Вторник, день", 4: "Среда", 5: "Четверг, утро", 6: "Четверг, день", 7: "Пятница, утро", 8: "Пятница, вечер", 9: "Суббота, утро", 10: "Суббота, вечер" };
const CH_WORDS = {};
for (const k of ORDER) (CH_WORDS[WORDS[k].ch] = CH_WORDS[WORDS[k].ch] || []).push(k);
const CH_RULES = {};
for (const k of RULE_ORDER) (CH_RULES[RULES[k].ch] = CH_RULES[RULES[k].ch] || []).push(k);

// ------------------------------------------------------------------ helpers
function pic(g, kind, name) {
  const a = g.art;
  if (kind === "person") return [a.people[name].down[0], a.people[name].down[0]];
  return [a.get(name), a.get(name)];
}
// a big picture of a word (by word key) or of a bare icon name ("home", "phone")
function iconBig(g, key, k) {
  k = k || 2;
  let ic;
  if (WORDS[key]) ic = g.art.wordIcon(key);
  else { g.art.icons["_" + key] = g.art.icons["_" + key] || scaledCanvas(toCanvas(upPS(iconPS(key), 3)), 44, 44); ic = g.art.icons["_" + key]; }
  return scaledCanvas(ic, ic.width * k, ic.height * k);
}
function big2(img) { return scaledCanvas(img, img.width * 2, img.height * 2); }
function face(g, who) { return big2(g.art.people[SPEAKERS[who] ? SPEAKERS[who][1] : who].down[0]); }
function ent(g, name) { return g.world.ent[name]; }
function place(e, tx, ty, facing) { e.x = (tx + 0.5) * TILE; e.y = (ty + 1) * TILE - 4; e.home = [e.x, e.y]; e.path = []; if (facing) e.dir = facing; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function* askUntil(g, sp, prompt, options, correct, retorts, image) {
  while (true) {
    const r = yield g.choice(sp, prompt, options, correct, image);
    if (r === correct) return r;
    const line = retorts && retorts[r];
    if (line) { if (typeof line === "function") yield* line(); else yield g.say(sp, line); }
  }
}
// a quick multiple-choice question where the first option is right (options get shuffled)
function* quiz(g, sp, prompt, opts, image, hint) {
  const sh = shuffle(opts), right = sh.indexOf(opts[0]);
  yield* askUntil(g, sp, prompt, sh, right, Object.fromEntries(sh.map((o, i) => [i, hint || "Почти. Попробуй ещё раз."])), image);
}
function F(g, text) { return g.say("funke", text); }
function startChapter(g, n) { g.chapter = n; return new Title("Глава " + n, CH_TITLES[n], CH_SUB[n]); }
function* chapterDone(g, n) {
  yield new ChapterCard(n, CH_TITLES[n], (CH_WORDS[n] || []).filter(k => g.known[k]), (CH_RULES[n] || []).filter(k => g.rules[k]));
  g.chapter = n + 1; g.flag("ch" + n + "_done");
  refresh(g);
}
function setTime(g, t, text) { g.daytime = t; refresh(g); return g.narr(text || { morgen: "Утро. Солнце только встаёт.", tag: "Полдень. Солнце высоко.", abend: "Вечереет. В окнах зажигается свет.", nacht: "Ночь. Улица засыпает." }[t]); }
function refresh(g) { if (g.world) applyFlags(g, g.world); }
function cardsDone(g, field) { return NEIGHBOURS.every(n => g.cards[n] && g.cards[n][field]); }
function cardsCount(g, field) { return NEIGHBOURS.filter(n => g.cards[n] && g.cards[n][field]).length; }
function chapterField(ch) { return { 4: "nachname", 5: "land", 6: "adresse", 7: "sprachen", 8: "beruf", 9: "hobby" }[ch]; }
function chapterFields(ch) { return { 4: ["vorname", "nachname"], 5: ["land"], 6: ["adresse"], 7: ["sprachen"], 8: ["alter", "beruf"], 9: ["hobby"] }[ch] || []; }
function remaining(g, ch) { const f = chapterField(ch); return NEIGHBOURS.filter(n => !(g.cards[n] && g.cards[n][f])).map(n => PEOPLE3[n].vorname); }

// a quick check of an older word now and then, on the way (only words with a clear picture)
function* review(g) {
  const pool = Object.keys(g.known).filter(k => WORDS[k].ch < g.chapter && !/^q_/.test(k));
  if (pool.length < 6) return;
  g.recentReview = g.recentReview || [];
  const weight = k => 1 + 3 * (g.weak[k] || 0) + 4 / (1 + g.known[k]);
  const cand = pool.filter(k => !g.recentReview.includes(k));
  let r = Math.random() * cand.reduce((a, k) => a + weight(k), 0), key = cand[cand.length - 1];
  for (const k of cand) { r -= weight(k); if (r <= 0) { key = k; break; } }
  g.recentReview.push(key); if (g.recentReview.length > 6) g.recentReview.shift();
  const others = shuffle(pool.filter(k => k !== key && WORDS[k].ru !== WORDS[key].ru)).slice(0, 2);
  const opts = shuffle([key, ...others]), right = opts.indexOf(key);
  const res = yield g.choice("funke", `Пока идём, вспомним: как сказать «${WORDS[key].ru.split(" (")[0]}»?`, opts.map(k => `<${withArticle(k)}>`), right, iconBig(g, key));
  if (res === right) { g.use(key); yield F(g, choice(["<Ja!> Правильно.", "Точно!", "<Ja, ja!> Идём дальше."])); }
  else { g.reportAnswer(false, key); yield F(g, `Это <${withArticle(key)}>. Ничего, потом ещё раз спрошу.`); }
}

// ------------------------------------------------------------------ travel
function* travel(g, to, at, dir) {
  yield new Fade(true, 0.35);
  g.enter(to, at, dir);
  yield new Fade(false, 0.35);
  yield* onArrive(g, to);
}
function* onArrive(g, to) {
  const f = g.flags, first = !f.has("seen_" + to);
  f.add("seen_" + to);
  if (to === "viertel" && f.has("ch1_done") && !f.has("ch2")) { yield* ch2Bump(g); return; }
  if (to === "viertel" && g.chapter === 1 && f.has("parcel") && !f.has("evening1")) { f.add("evening1"); yield setTime(g, "abend", "Пока ты разбирал письма на почте, день пролетел. Вечереет, в окнах зажигается свет."); g.goal("Отнеси посылку господину Вольфу: Gartenstraße 2 (внизу).", "Глава 1 · Guten Morgen!"); return; }
  if (to === "flat" && g.chapter === 1 && f.has("parcel_done") && !f.has("ch1_done")) { yield* ch1Night(g); return; }
  if (to === "post" && g.chapter === 1 && !f.has("parcel")) { yield* ch1Post(g); return; }
  if (to === "post" && g.chapter === 3 && !f.has("ch3")) { yield* ch3(g); return; }
  if (to === "post" && g.chapter === 5 && !f.has("ch5")) { yield* ch5Start(g); return; }
  if (to === "post" && g.chapter === 6 && !f.has("ch6")) { yield* ch6Start(g); return; }
  if (to === "cafe" && g.chapter === 7 && !f.has("ch7")) { yield* ch7Start(g); return; }
  if (to === "cafe" && g.chapter === 10 && !f.has("ch10")) { yield* ch10(g); return; }
  if (to === "park" && first && g.chapter === 9) { yield F(g, "Вот это да, парк! Озеро, футбольное поле… Тут все проводят свободное время."); return; }
  if (!first && to === "viertel" && Math.random() < 0.3 && g.chapter > 2 && !g.has("ending")) yield* review(g);
}

// ------------------------------------------------------------------ population
const HOME_SPOT = { olga: [8, 10], pierre: [24, 10], lena: [28, 22], wolf: [10, 22], jonas: [4, 22] };
function populate(g, w) {
  const person = (n, x, y, f) => w.addEnt(new Entity(n, SPEAKERS[n][1], x, y, "person", f || "down"));
  const P = w.propByName;
  if (w.id === "flat") {
    const t = person("theo", 9, 9, "up"); t.visible = false; t.talk = talkTheo;
    P.bed.interact = function* (g) { yield g.narr(g.daytime === "nacht" ? "<Gute Nacht!> Ты зарываешься в одеяло." : "Кровать. Спать пока рано."); };
    P.table.interact = function* (g) { yield g.narr("На столе кружка и чистые карточки для соседей."); };
  } else if (w.id === "viertel") {
    for (const n of NEIGHBOURS) { const [x, y] = HOME_SPOT[n]; const e = person(n, x, y); e.talk = talkNeighbour; }
    for (const p of w.props) if (p.street) p.interact = touchHouse;
    P.sign_haupt.interact = function* (g) { yield g.narr("Табличка: «Hauptstraße». " + (g.known.strasse ? "<Die Straße>." : "")); if (g.known.strasse) g.use("strasse"); };
    P.sign_garten.interact = function* (g) { yield g.narr("Табличка: «Gartenstraße». " + (g.known.strasse ? "<Die Straße>." : "")); if (g.known.strasse) g.use("strasse"); };
    P.mailbox.interact = function* (g) { yield g.narr("Жёлтый почтовый ящик. " + (g.known.postleitzahl ? "Сбоку написано: «Postleitzahl 20251»." : "")); };
  } else if (w.id === "post") {
    person("anke", 10, 5).talk = talkAnke;
    const j = person("jonas", 14, 9, "left"); j.talk = talkJonasPost; j.visible = false;
    P.worldmap.interact = function* (g) { yield g.narr(g.known.land ? "Карта на стене. <Deutschland, Österreich, die Schweiz, Russland.>" : "Большая карта на стене."); };
    P.photo.interact = function* (g) { yield g.narr(g.known.sohn ? "<Wer ist das?> <Das ist mein Sohn.> Фрау Пост и Йонас на фото." : "Фотография на стене: женщина и мальчик."); };
    P.letters.interact = function* (g) { yield g.narr("Стопка писем. Каждое ждёт свой адрес."); };
  } else if (w.id === "cafe") {
    person("theo", 13, 7).talk = talkTheo;
    for (const n of ["olga", "pierre", "wolf", "anke", "lena", "jonas"]) { const e = person(n, 2, 2); e.visible = false; e.talk = talkCafe; }
    P.piano.interact = function* (g) { yield g.narr(g.known.klavier ? "<Klavier spielen.> Ты нажимаешь одну клавишу: до-о-о." : "Пианино. Чёрно-белые клавиши блестят."); };
    P.stove.interact = function* (g) { yield g.narr(g.known.kochen ? "<Kochen!> Пахнет так, что живот урчит." : "Плита. Что-то шкворчит."); };
  } else if (w.id === "park") {
    for (const n of ["lena", "jonas"]) { const e = person(n, 2, 2); e.visible = false; e.talk = talkNeighbour; }
  }
}

function applyFlags(g, w) {
  const f = g.flags, ch = g.chapter, night = g.daytime === "nacht";
  w.colored = true;
  if (w.id === "viertel") {
    for (const n of NEIGHBOURS) {
      const e = w.ent[n]; const [x, y] = HOME_SPOT[n];
      let vis = !night && ch >= 4 && ch <= 8;
      if (ch === 1) vis = (n === "jonas" && g.daytime === "morgen") || (n === "wolf" && g.daytime === "abend" && !f.has("parcel_done"));
      if (ch === 2 || ch === 3) vis = false;
      if (ch === 9) vis = false;
      if (ch >= 10) vis = false;
      if (vis && (e.x !== (x + 0.5) * TILE)) place(e, x, y, "down");
      e.visible = vis;
    }
  } else if (w.id === "post") {
    w.ent.jonas.visible = ch === 2 || ch === 3;
  } else if (w.id === "cafe") {
    const spots = { olga: [5, 8, "up"], pierre: [20, 6, "right"], wolf: [17, 11, "left"], anke: [9, 11, "right"], lena: [15, 8, "down"], jonas: [11, 8, "down"] };
    for (const [n, [x, y, fc]] of Object.entries(spots)) {
      const e = w.ent[n];
      const vis = (ch === 9 && ["olga", "pierre", "wolf"].includes(n)) || (ch >= 10 && f.has("guests"));
      if (vis && !e.visible) place(e, x, y, fc);
      e.visible = vis;
    }
  } else if (w.id === "park") {
    const spots = { lena: [16, 9, "left"], jonas: [25, 7, "down"] };
    for (const [n, [x, y, fc]] of Object.entries(spots)) { const e = w.ent[n]; if (!e.visible && ch === 9) place(e, x, y, fc); e.visible = ch === 9; }
  }
}
function* resume(g) { yield new Fade(false, 1.0); g.toast(`С возвращением, ${g.name}!`); }

// ------------------------------------------------------------------ hints for the engine
function teachable(g, o) { return false; }
function questTarget(g) {
  const f = g.flags, L = g.loc, ch = g.chapter;
  if (L === "flat" && ch === 1 && !f.has("ch1")) return null;
  if (ch === 1) { if (L === "viertel") return g.daytime === "morgen" && !f.has("met_jonas") ? "jonas" : !f.has("parcel") ? "h_haupt_9" : !f.has("parcel_done") ? "wolf" : "h_haupt_17"; }
  if (ch === 2 || ch === 3) { if (L === "viertel") return "h_haupt_9"; if (L === "post") return "anke"; }
  if (ch >= 4 && ch <= 8 && L === "viertel") {
    if (ch === 6 && f.has("letters_out") && !f.has("letters_done")) return null;
    const fl = chapterField(ch), left = NEIGHBOURS.find(n => !(g.cards[n] && g.cards[n][fl]));
    if (ch === 5 && !f.has("ch5")) return "h_haupt_9";
    if (ch === 6 && !f.has("ch6")) return "h_haupt_9";
    if (ch === 7 && !f.has("ch7")) return "h_haupt_15";
    if (left) return left;
    return { 4: "h_haupt_9", 5: "h_haupt_9", 6: "h_haupt_9", 7: "h_haupt_15", 8: "h_haupt_15" }[ch];
  }
  if (ch >= 4 && ch <= 8 && (L === "post" || L === "cafe")) {
    const fl = chapterField(ch);
    if (ch === 6 && f.has("letters_out")) return null;
    if (cardsDone(g, fl)) return L === "post" ? "anke" : "theo";
  }
  if (ch === 9) { if (L === "viertel") return "h_haupt_15"; if (L === "cafe") { const left = ["olga", "pierre", "wolf"].find(n => !(g.cards[n] && g.cards[n].hobby)); return left || (cardsDone(g, "hobby") ? "theo" : null); } if (L === "park") return ["lena", "jonas"].find(n => !(g.cards[n] && g.cards[n].hobby)) || null; }
  if (ch === 10 && L === "viertel") return "h_haupt_15";
  return null;
}
function afterScript(g) { }
function checkTriggers(g) { }
function onBump(g, tiles) { return null; }

// =================================================================== prologue (the flat, Monday morning)
function* prologue(g) {
  g.fadeLevel = 255; g.chapter = 1; g.daytime = "morgen"; g.goal("", "Пролог");
  yield g.narr("Новая квартира. Коробки ещё не разобраны, а в окно уже светит солнце. Пахнет кофе и свежей краской.");
  yield new Fade(false, 1.4);
  g.flag("funke"); g.sparkle(g.funke.x, g.funke.y, 30); g.audio.play("chime");
  yield F(g, "Просыпайся! Первое утро в городе!");
  yield g.spark("guten_morgen");
  yield F(g, "<Guten Morgen!> Так здороваются утром. Ну что, напомни, как тебя зовут? Я от переезда всё перепутала.");
  const name = yield new NameEntry("Мика");
  g.name = name; g.portraitCache = {};
  yield F(g, `<Guten Morgen, ${name}!>`);
  g.audio.play("door");
  yield g.narr("Звонок в дверь. На пороге — Тео, в фиолетовом плаще и с огромной коробкой печенья.");
  const t = ent(g, "theo"); t.visible = true; place(t, 9, 10, "up"); t.walkTo(9, 9, 60);
  yield new WaitWalk(t);
  yield g.say("theo", "<Hallo!> <Hi!>");
  yield g.spark("hallo");
  yield g.say("theo", "Hallo и Hi — это просто «привет». Так можно в любое время, особенно с друзьями.");
  yield g.say("theo", "Слушай, у меня идея. В наш квартал переехали новые соседи. Из разных стран! И никто ни с кем не знаком.");
  yield g.say("theo", "В субботу вечером я устраиваю у себя в кафе праздник знакомства. Но как их пригласить, если мы даже не знаем, как их зовут?");
  yield g.say("theo", "Фрау Пост с почты обещала помочь. Ей как раз нужен помощник. Сходишь к ней? Почта — Hauptstraße 9, совсем рядом.");
  yield F(g, "Ура, у нас работа! Пошли!");
  yield g.say("theo", "Только сначала просто выйди на улицу и поздоровайся с кварталом. <Bis bald!>");
  t.walkTo(9, 11, 70); yield new WaitWalk(t); t.visible = false;
  g.flag("clock");
  yield startChapter(g, 1);
  g.flag("ch1");
  g.goal("Выйди на улицу (дверь внизу).", "Глава 1 · Guten Morgen!");
  if (g.touch) g.toast("Кнопка E — поговорить и потрогать");
}

// =================================================================== chapter 1: greetings through the day
function* talkTheo(g, e) {
  const f = g.flags, ch = g.chapter;
  if (g.loc === "cafe" && ch === 7 && f.has("ch7") && !cardsDone(g, "sprachen")) { yield g.say("theo", `Осталось узнать про языки: ${remaining(g, 7).join(", ")}.`); return; }
  if (g.loc === "cafe" && ch === 7 && cardsDone(g, "sprachen")) { yield* ch7End(g); return; }
  if (g.loc === "cafe" && ch === 8 && !f.has("ch8")) { yield* ch8Start(g); return; }
  if (g.loc === "cafe" && ch === 8 && cardsDone(g, "beruf")) { yield* ch8End(g); return; }
  if (g.loc === "cafe" && ch === 8) { yield g.say("theo", `Ещё нужно узнать возраст и профессию: ${remaining(g, 8).join(", ")}.`); return; }
  if (g.loc === "cafe" && ch === 9 && !f.has("ch9")) { yield* ch9Start(g); return; }
  if (g.loc === "cafe" && ch === 9 && cardsDone(g, "hobby")) { yield* ch9End(g); return; }
  if (g.loc === "cafe" && ch === 9) { yield g.say("theo", `Хобби ещё не знаем у: ${remaining(g, 9).join(", ")}. Лена и Йонас в парке.`); return; }
  yield* greet(g, "theo");
  yield g.say("theo", choice(["<Hallo!> Как продвигаются дела с соседями?", "Кафе почти готово. Осталось познакомиться со всеми!"]));
  yield* bye(g, "theo");
}
function* talkNeighbour(g, e) {
  const who = e.name, f = g.flags, ch = g.chapter;
  e.face(g.player);
  if (ch === 1 && who === "jonas") { yield* ch1Jonas(g); return; }
  if (ch === 1 && who === "wolf") { yield* ch1Wolf(g); return; }
  if (ch >= 4 && ch <= 9) {
    const fields = chapterFields(ch);
    if (ch === 6 && f.has("letters_out")) { yield* greet(g, who); yield g.say(who, "Письмо? Опусти в почтовый ящик у двери, пожалуйста."); return; }
    if ((ch === 5 && !f.has("ch5")) || (ch === 6 && !f.has("ch6")) || (ch === 7 && !f.has("ch7")) || (ch === 8 && !f.has("ch8")) || (ch === 9 && !f.has("ch9"))) {
      yield* greet(g, who); yield g.say(who, choice(["<Hallo!> У меня сейчас дела, давай попозже.", "Ой, я спешу! <Bis bald!>"])); return;
    }
    if (fields.some(fl => !(g.cards[who] && g.cards[who][fl]))) { yield* neighbourStep(g, who, ch); return; }
  }
  yield* smallTalk(g, who);
}
// greetings and one random question from the ones already learned: the same people, again and again
function* smallTalk(g, who) {
  yield* greet(g, who);
  const P = PEOPLE3[who], reg = P.formal ? 1 : 0;
  const can = CARD_FIELDS.filter(fl => g.cards[who] && g.cards[who][fl] && g.known[FIELD_WORDS[fl][0]]);
  if (can.length && Math.random() < 0.7) {
    const fl = choice(can), [de, ru] = cardAnswer(who, fl);
    const others = shuffle(can.filter(x => x !== fl)).slice(0, 2);
    if (others.length) {
      yield* quiz(g, who, "(Задай вопрос, на который вот такой ответ: «" + ru + "»)", [T(QUESTIONS[fl][reg][0], QUESTIONS[fl][reg][1]), ...others.map(x => T(QUESTIONS[x][reg][0], QUESTIONS[x][reg][1]))], face(g, who), "Тогда ответ был бы другой. Подумай, о чём спрашиваешь.");
      for (const k of FIELD_WORDS[fl]) g.use(k);
    }
    yield g.say(who, T(de, ru));
  } else if (g.known.q_geht_dir) {
    yield g.say("hero", P.formal ? "<Wie geht es Ihnen?>" : "<Wie geht es dir?>");
    g.use(P.formal ? "q_geht_ihnen" : "q_geht_dir");
    yield g.say(who, `<${WORDS[P.mood].de}> <Und ${P.formal ? "Ihnen" : "dir"}?>`);
    yield* quiz(g, who, "(Ответь, как у тебя дела.)", ["<Es geht mir gut, danke!>", "<Ich heiße gut.>", "<Gute Nacht.>"], null, "Это не про то, как у тебя дела.");
  } else yield g.say(who, choice(["<Hallo!> Хорошая погода сегодня.", "Как тебе наш квартал?", "<Tschüss!> Ой, то есть я ещё никуда не ухожу."]));
  yield* bye(g, who);
}

function* ch1Jonas(g) {
  const f = g.flags;
  if (f.has("met_jonas")) { yield g.say("jonas", "Я в школу! <Tschüss!>"); return; }
  f.add("met_jonas");
  yield g.narr("У дома номер 1 на Gartenstraße стоит мальчик с огромным рюкзаком и жуёт булку.");
  yield* greet(g, "jonas");
  yield g.say("jonas", "Ты новенький? Я Йонас. Моя мама работает на почте. А я бегу в школу, я опаздываю. Как всегда.");
  yield g.narr("Он машет тебе рукой на бегу. Коротко, легко, по-дружески.");
  yield g.spark("tschuess");
  yield g.say("jonas", "<Tschüss!>");
  yield* bye(g, "jonas");
  const j = ent(g, "jonas"); j.walkTo(0, 22, 120);
  yield new WaitWalk(j); j.visible = false;
  yield setTime(g, "tag", "Ты гуляешь по кварталу, разглядываешь дома. Солнце поднимается всё выше. Уже полдень.");
  g.goal("Иди на почту: Hauptstraße 9 (дом с жёлтой крышей).", "Глава 1 · Guten Morgen!");
}
function* ch1Post(g) {
  const a = ent(g, "anke");
  if (g.daytime === "morgen") yield setTime(g, "tag", "Пока ты дошёл, наступил полдень.");
  yield g.narr("На почте пахнет бумагой и клеем. За стойкой — женщина в жёлтой форме, с карандашом за ухом.");
  yield g.spark("guten_tag");
  yield g.say("anke", "<Guten Tag!> Так здороваются днём.");
  yield* greet(g, "anke");
  yield g.say("anke", "Ты помощник от Тео? Отлично! Я фрау Пост. Да-да, именно Пост, и да, я работаю на почте. Все смеются, я привыкла.");
  yield g.say("anke", "Первое задание: посылка для господина Вольфа, Gartenstraße 2. Он вернётся из поездки только вечером.");
  g.flag("parcel");
  yield g.narr("Она протягивает тебе коробку и подмигивает.");
  yield g.spark("bis_bald");
  yield g.say("anke", "Ну, беги. <Bis bald!> Мы же скоро увидимся.");
  yield* bye(g, "anke");
  g.goal("Выйди на улицу.");
}
function* ch1Wolf(g) {
  const f = g.flags;
  if (!f.has("parcel") || f.has("parcel_done")) { yield g.say("wolf", "<Guten Abend.>"); return; }
  yield g.narr("У дома номер 2 мужчина в тёмном костюме устало ставит на землю чемодан.");
  yield g.spark("guten_abend");
  yield* greet(g, "wolf");
  yield g.narr("Ты протягиваешь посылку.");
  yield g.say("wolf", "Посылка? Мне? Danke! Я Вольф, Томас Вольф. Только с поезда.");
  yield g.say("wolf", "Ну, мне пора разбирать чемодан.");
  yield g.narr("Он слегка кивает тебе. Вежливо, по-взрослому.");
  yield g.spark("auf_wiedersehen");
  yield g.say("wolf", "<Auf Wiedersehen!>");
  yield F(g, "Tschüss — это для друзей и детей. А господин Вольф взрослый и незнакомый, с ним на «Вы». Ему — Auf Wiedersehen.");
  yield* bye(g, "wolf");
  f.add("parcel_done");
  const w = ent(g, "wolf"); w.visible = false;
  yield setTime(g, "nacht", "Пока вы разговаривали, совсем стемнело. Пора домой.");
  g.goal("Иди домой: Hauptstraße 17.");
}
function* ch1Night(g) {
  yield F(g, "Какой длинный день! Ты устал? Я ужасно.");
  yield g.narr("Темно, тихо. Глаза слипаются. Ты забираешься под одеяло.");
  yield g.spark("gute_nacht");
  yield F(g, "<Gute Nacht!> Это не «здравствуй». Это «я иду спать».");
  yield new RuleCard("tageszeit");
  yield new RuleCard("abschied");
  yield F(g, "Давай поиграем перед сном: я показываю часы, ты здороваешься.");
  for (const h of shuffle([7, 13, 19, 8, 15, 21]).slice(0, 5)) {
    const right = h < 11 ? "guten_morgen" : h < 18 ? "guten_tag" : "guten_abend";
    yield* quiz(g, "funke", "Который час? Поздоровайся.", [`<${WORDS[right].de}>`, ...["guten_morgen", "guten_tag", "guten_abend", "gute_nacht"].filter(k => k !== right).slice(0, 2).map(k => `<${WORDS[k].de}>`)], clockImage(h), "Посмотри на стрелку и на небо вокруг часов.");
    g.use(right);
  }
  yield F(g, "<Super!> Ну всё. <Gute Nacht!>");
  yield* chapterDone(g, 1);
  yield setTime(g, "morgen", "Ночь пролетела. Утро вторника, за окном щебечут птицы.");
  yield F(g, "<Guten Morgen!> Сегодня ты весь день помогаешь на почте. Не опоздай!");
  g.goal("Иди на почту: Hauptstraße 9.", "Глава 2 · Entschuldigung!");
}

// =================================================================== chapter 2: polite words
function* ch2Bump(g) {
  g.flag("ch2");
  yield startChapter(g, 2);
  yield g.narr("Ты выскакиваешь из дома и почти бегом несёшься к почте… БАМ! Врезаешься в женщину в бордовом платье. Письма разлетаются по мостовой.");
  yield g.spark("entschuldigung");
  yield* askUntil(g, "olga", "(Что сказать?)", ["<Entschuldigung!>", "<Gute Nacht!>", "<Hallo!>"], 0, {
    1: "<Gute Nacht?> Женщина смотрит на тебя удивлённо. Сейчас утро, и ты только что сбил её с ног.",
    2: "<Hallo?> Она поправляет очки. Ну, поздороваться тоже неплохо, но сначала стоило бы извиниться.",
  });
  yield g.narr("Вы вместе собираете письма. Ты протягиваешь ей последний конверт.");
  yield g.spark("danke");
  yield g.say("olga", T("Danke schön! Vielen Dank!", "Большое спасибо! Огромное спасибо!"));
  yield F(g, "Danke, Danke schön, Vielen Dank — всё это «спасибо». Чем длиннее, тем теплее.");
  yield g.say("olga", "<Auf Wiedersehen!>");
  yield* bye(g, "olga");
  yield F(g, "Интересно, кто это. Акцент такой знакомый… Ладно, бежим на почту!");
  g.goal("Иди на почту: Hauptstraße 9.", "Глава 2 · Entschuldigung!");
}
function* talkAnke(g, e) {
  const f = g.flags, ch = g.chapter;
  if (ch === 1 && !f.has("parcel")) { yield* ch1Post(g); return; }
  if (ch === 2) { yield* ch2Post(g); return; }
  if (ch === 3 && !f.has("ch3")) { yield* ch3(g); return; }
  if (ch === 4 && cardsDone(g, "nachname")) { yield* ch4End(g); return; }
  if (ch === 5 && !f.has("ch5")) { yield* ch5Start(g); return; }
  if (ch === 5 && cardsDone(g, "land")) { yield* ch5End(g); return; }
  if (ch === 6 && !f.has("ch6")) { yield* ch6Start(g); return; }
  if (ch === 6 && cardsDone(g, "adresse") && !f.has("letters_out")) { yield* ch6Letters(g); return; }
  if (ch === 6 && f.has("letters_done")) { yield* ch6End(g); return; }
  if (ch >= 4 && ch <= 6) { const left = remaining(g, ch); yield* greet(g, "anke"); yield g.say("anke", f.has("letters_out") ? "Письма ещё не все разнесены." : `Ещё не знаем у: ${left.join(", ")}.`); return; }
  yield* greet(g, "anke");
  yield g.say("anke", choice(["Работы сегодня — гора. Но ничего, справимся.", T("Wie geht es Ihnen? Ach, du! Wie geht es dir?", "Как у Вас дела? Ах, это ты! Как дела?")]));
  yield* bye(g, "anke");
}
function* ch2Post(g) {
  const f = g.flags;
  if (f.has("ch2_post")) return;
  f.add("ch2_post");
  yield* greet(g, "anke");
  yield g.say("anke", "О, помощник! <Kaffee?>");
  yield g.narr("Ты чувствуешь, как голова сама кивает: вверх-вниз. А потом вспоминаешь, что кофе тебе нельзя после обеда, и она так же сама мотает: туда-сюда.");
  yield g.spark("ja");
  yield g.spark("nein");
  yield g.spark("oder");
  yield g.say("anke", T("Kaffee oder Tee?", "Кофе или чай?"));
  yield* quiz(g, "anke", T("Kaffee oder Tee?", "Кофе или чай?"), ["<Tee, ja!>", "<Nein, nein!>", "<Guten Abend!>"], null, "Она же спросила: кофе или чай?");
  yield g.narr("Фрау Пост ставит перед тобой чашку и кладёт тебе в руки по письму: одно в правую, другое в левую.");
  yield g.spark("und");
  yield g.say("anke", T("Ein Brief für Olga und ein Brief für Pierre.", "Письмо для Ольги и письмо для Пьера."));
  yield g.spark("aber");
  yield g.say("anke", T("Der Brief ist für Pierre, aber wo ist Pierre?", "Письмо для Пьера, но где Пьер?"));
  const j = ent(g, "jonas"); j.visible = true;
  yield g.say("jonas", "<Hallo, Mama!> <Hallo, {name}!> Мам, можно какао?");
  yield g.say("anke", "<Ja.> А ты, {name}? Какао?");
  yield g.spark("auch");
  yield g.say("hero", T("Ich auch!", "Я тоже!"));
  yield g.say("anke", "Йонас, ты не видел господина Пьера? Hauptstraße 11?");
  yield g.narr("Йонас поднимает плечи до ушей и разводит руками.");
  yield g.spark("keine_ahnung");
  yield g.say("jonas", "<Keine Ahnung!>");
  yield g.narr("Ты тянешься за чашкой… и задеваешь её локтем. Какао выплёскивается прямо на письмо для Пьера. Пятно похоже на маленькую страну.");
  yield g.spark("tut_mir_leid");
  yield* askUntil(g, "anke", "(Что сказать фрау Пост?)", ["<Oh! Tut mir leid!>", "<Danke schön!>", "<Ja!>"], 0, {
    1: "<Danke schön?> За что? За то, что облил письмо? Ха! Скажи, что тебе жаль.", 2: "<Ja?> Ну да, облил. Но что-то ещё стоит сказать…",
  });
  yield g.say("anke", "Ничего, ничего. Высохнет. Пьер даже не заметит. Ну, может, заметит.");
  yield new RuleCard("hoeflich");
  yield g.say("anke", "А теперь проверка для помощника почты. Я рассказываю, что случилось, а ты выбираешь, что сказать.");
  yield new Sorter("Что сказать?", ["<Entschuldigung!>", "<Danke schön!>", "<Keine Ahnung!>", "<Tut mir leid.>"], [
    ["Ты наступил кому-то на ногу.", 0], ["Тебе нужно спросить дорогу у прохожего.", 0], ["Тебе придержали дверь.", 1], ["Тебе подарили печенье.", 1],
    ["Спрашивают, который час, а часов у тебя нет.", 2], ["Спрашивают, где улица, которую ты не знаешь.", 2], ["Сосед говорит, что заболел.", 3], ["Ты разбил чашку.", 3],
  ]);
  yield g.say("jonas", "Мам, а давай в «Мемори»! Я всегда выигрываю.");
  yield new MemoryGame("Найди пары", [["Guten Morgen!", "доброе утро"], ["Guten Abend!", "добрый вечер"], ["Tschüss!", "пока"], ["Entschuldigung!", "извините"], ["Danke schön!", "большое спасибо"], ["Keine Ahnung!", "без понятия"]]);
  yield g.say("jonas", "Ну ладно, ты тоже ничего.");
  yield* chapterDone(g, 2);
  yield* ch3(g);
}

// =================================================================== chapter 3: question words
function* ch3(g) {
  g.flag("ch3");
  yield startChapter(g, 3);
  yield g.narr("Ты замечаешь на стене фотографию в рамке: фрау Пост и мальчик в огромной кепке.");
  yield g.spark("wer");
  yield g.spark("wer_ist_das");
  yield g.say("hero", "<Wer ist das?>");
  yield g.narr("Фрау Пост обнимает Йонаса за плечи. Гордо и нежно.");
  yield g.spark("sohn");
  yield g.say("anke", "<Das ist mein Sohn.> Йонас. Тогда ему было шесть. Кепка была папина.");
  g.audio.play("door");
  yield g.narr("Тут дверь распахивается, и курьер ставит на стойку большую коробку. Она шуршит.");
  yield g.spark("was");
  yield g.spark("was_ist_das");
  yield g.say("jonas", "<Was ist das?> Открывай, открывай!");
  yield g.narr("Внутри стопка красивых открыток. На каждой написано: «Einladung. Samstag, 19 Uhr. Café Theo». Приглашения на праздник!");
  yield g.say("anke", "Тео прислал приглашения. Только… смотри: тут нет ни имён, ни адресов. Просто «für die neuen Nachbarn». Для новых соседей.");
  yield F(g, "Значит, надо узнать про соседей всё: кто они, откуда, где живут. Задавать вопросы!");
  yield g.say("jonas", "Я знаю игру! Я говорю ответ, а ты угадываешь, какой был вопрос. Все вопросы начинаются на W.");
  yield g.spark("wie");
  yield g.spark("wo");
  yield g.spark("wann");
  yield g.spark("woher");
  yield new Sorter("Какой был вопрос?", ["<Wer?>", "<Wo?>", "<Wann?>"], [["<Jonas.>", 0], ["<Frau Post.>", 0], ["<In der Post.>", 1], ["<In der Hauptstraße.>", 1], ["<Am Samstag.>", 2], ["<Am Abend.>", 2]]);
  yield new Sorter("А теперь эти", ["<Woher?>", "<Was?>", "<Wie?>"], [["<Aus Russland.>", 0], ["<Aus Österreich.>", 0], ["<Ein Brief.>", 1], ["<Eine Einladung.>", 1], ["<Gut, danke.>", 2], ["<Ich heiße Jonas.>", 2]]);
  yield new RuleCard("fragewort");
  yield g.say("anke", "Отличный помощник! Держи пять пустых карточек. Steckbrief — так называется карточка про человека.");
  yield g.say("anke", "Завтра с утра обойдёшь соседей и узнаешь, как их зовут. А пока — по домам, уже вечер.");
  yield* chapterDone(g, 3);
  yield setTime(g, "morgen", "Ты идёшь домой, ужинаешь и засыпаешь, едва коснувшись подушки. А вот уже и утро среды.");
  yield* ch4Start(g);
}

// =================================================================== chapter 4: names
function* ch4Start(g) {
  yield startChapter(g, 4);
  yield F(g, "Утро среды. Давай сначала заполним карточку про тебя самого, для тренировки.");
  yield g.spark("name");
  yield g.spark("vorname");
  yield g.spark("nachname");
  yield g.spark("mein_name_ist");
  yield new Sentence("Скажи, как тебя зовут: «Моё имя …»", ["Mein", "Name", "ist", g.name], ["heiße", "Wie"], iconBig(g, "metag"));
  yield g.spark("heissen");
  yield new Sentence("А теперь по-другому: «Меня зовут …»", ["Ich", "heiße", g.name], ["ist", "Name"], iconBig(g, "callname"));
  yield F(g, "Отлично. Теперь к соседям! Они как раз вышли из домов. Начни с девушки у Gartenstraße 5 — она примерно твоих лет.");
  g.flag("ch4");
  refresh(g);
  g.goal("Познакомься со всеми соседями: узнай имя и фамилию.", "Глава 4 · Mein Name ist …");
}
function* neighbourStep(g, who, ch) {
  const P = PEOPLE3[who], f = g.flags;
  yield* greet(g, who);
  if (ch === 4) {
    if (!g.known.q_heisst) {
      yield F(g, "Спроси, как зовут соседа. Улыбнись и чуть наклони голову.");
      yield g.spark("q_heisst");
      yield g.spark("q_nachname");
    }
    if (P.formal && !g.rules.du_sie) {
      yield F(g, `Стоп! ${P.she ? "Она" : "Он"} взрослый незнакомый человек. С ${P.she ? "ней" : "ним"} на «Вы»: не «Wie heißt du?», а «Wie heißen Sie?».`);
      yield new RuleCard("du_sie");
    }
    yield* interview(g, who, ["vorname", "nachname"]);
    if (!g.known.angenehm) {
      yield g.narr("Тёплое рукопожатие. Человек новый, а уже приятный.");
      yield g.spark("angenehm");
      yield g.say(who, `<Angenehm!> <Mein Name ist ${P.vorname} ${P.nachname}.>`);
    } else if (P.formal && !g.known.freut_mich) {
      yield g.spark("freut_mich");
      yield g.say(who, T("Freut mich, Sie kennenzulernen!", "Рад(а) с Вами познакомиться!"));
      yield F(g, "Длинно и вежливо, как поклон. Так говорят со взрослыми на «Вы».");
    } else yield g.say(who, P.formal ? "<Freut mich!>" : "<Angenehm!>");
    if (who === "olga") yield g.say("olga", "Подожди… это же ты утром меня чуть не сбил! Ха-ха. <Kein Problem.>");
    if (who === "pierre") yield g.say("pierre", "А, это ты облил моё письмо какао? Фрау Пост уже рассказала. Пятно похоже на Швейцарию, мне даже понравилось.");
  }
  if (ch === 5) yield* ch5Neighbour(g, who);
  if (ch === 6) yield* ch6Neighbour(g, who);
  if (ch === 7) yield* ch7Neighbour(g, who);
  if (ch === 8) yield* ch8Neighbour(g, who);
  if (ch === 9) yield* ch9Neighbour(g, who);
  yield* bye(g, who);
  const n = cardsCount(g, chapterField(ch));
  if (ch === 4 || ch === 5 || ch === 6) { if (n === 2 && g.daytime === "morgen") yield setTime(g, "tag"); if (n === 4 && g.daytime === "tag") yield setTime(g, "abend"); }
  if (cardsDone(g, chapterField(ch))) {
    yield F(g, { 4: "Мы знаем всех по именам! Пойдём расскажем фрау Пост.", 5: "Все страны записаны! Пойдём на почту.", 6: "Все адреса есть! На почту, за письмами.", 7: "Про языки знаем всё! Пойдём к Тео в кафе.", 8: "Готово! Возвращаемся к Тео.", 9: "Хобби всех соседей записаны! К Тео!" }[ch]);
    g.goal({ 4: "Иди на почту к фрау Пост.", 5: "Иди на почту к фрау Пост.", 6: "Иди на почту к фрау Пост.", 7: "Иди в кафе к Тео (Hauptstraße 15).", 8: "Иди в кафе к Тео.", 9: "Поговори с Тео в кафе." }[ch]);
  } else g.goal(`Осталось: ${remaining(g, ch).join(", ")}.`);
}
function* ch4End(g) {
  yield* greet(g, "anke");
  yield g.say("anke", "Все имена! Ольга Иванова, Пьер Дюбуа, Лена Хубер, Томас Вольф… и Йонас Пост, ну, этого я и так знала.");
  yield new MemoryGame("Найди пары", [["Vorname", "имя"], ["Nachname", "фамилия"], ["Wie heißt du?", "как тебя зовут?"], ["Angenehm!", "приятно!"], ["Wer ist das?", "кто это?"], ["Das ist mein Sohn.", "это мой сын"]]);
  yield* chapterDone(g, 4);
  yield setTime(g, "morgen", "Ночь. Сон. И вот уже утро четверга. Ты снова на почте, фрау Пост наливает тебе какао.");
  yield* ch5Start(g);
}

// =================================================================== chapter 5: countries
function* ch5Start(g) {
  g.flag("ch5");
  yield startChapter(g, 5);
  yield* greet(g, "anke");
  yield g.narr("Фрау Пост подводит тебя к большой карте на стене. Пёстрые пятна, у каждого свои границы.");
  yield g.spark("land");
  yield g.spark("stadt");
  yield g.say("anke", "Вот здесь мы. Наш город, наша страна.");
  yield g.spark("deutschland", null, null, countryMap(g, "deutschland"));
  yield g.say("anke", T("Ich komme aus Deutschland. Woher kommen Sie? Ach, du! Woher kommst du?", "Я из Германии. Откуда Вы? Ах, это ты! Откуда ты?"));
  yield g.spark("kommen_aus");
  yield g.spark("q_woher");
  yield g.say("anke", "Узнай, кто из соседей откуда. Для праздника Тео хочет повесить флажки всех стран.");
  refresh(g);
  g.goal("Узнай у всех соседей, откуда они родом.", "Глава 5 · Woher kommst du?");
}
function* ch5Neighbour(g, who) {
  const P = PEOPLE3[who];
  yield* interview(g, who, ["land"]);
  if (!g.known[P.land]) { yield g.spark(P.land, null, null, countryMap(g, P.land)); }
  else g.use(P.land);
  if (who === "pierre") yield g.say("pierre", "Говорят «aus der Schweiz», с артиклем. Швейцария у нас особенная, ничего не поделаешь.");
}
function* ch5End(g) {
  yield* greet(g, "anke");
  yield g.say("anke", "Россия, Швейцария, Австрия, Германия! Целый мир в одном квартале. Давай проверим по карте.");
  for (const n of shuffle(NEIGHBOURS).slice(0, 4)) {
    const P = PEOPLE3[n], right = `<${P.she ? "Sie" : "Er"} kommt aus ${P.landDe}.>`;
    const wrong = shuffle(NEIGHBOURS.filter(m => PEOPLE3[m].land !== P.land)).slice(0, 2).map(m => `<${P.she ? "Sie" : "Er"} kommt aus ${PEOPLE3[m].landDe}.>`);
    yield* quiz(g, "anke", `<Woher kommt ${P.vorname}?>`, [right, ...wrong], face(g, n), "Загляни в книгу (TAB → Соседи), там всё записано.");
  }
  for (const c of shuffle(["russland", "oesterreich", "schweiz", "deutschland"]).slice(0, 3)) {
    yield* quiz(g, "anke", "<Welches Land ist das?> Какая это страна?", [`<${WORDS[c].de}>`, ...shuffle(["russland", "oesterreich", "schweiz", "deutschland"].filter(x => x !== c)).slice(0, 2).map(x => `<${WORDS[x].de}>`)], countryMap(g, c));
    g.use(c);
  }
  yield* chapterDone(g, 5);
  g.daytime = "tag";
  yield* ch6Start(g);
}

// =================================================================== chapter 6: addresses
function* ch6Start(g) {
  g.flag("ch6");
  yield startChapter(g, 6);
  yield g.say("anke", "Теперь самое главное для почты: адреса. Вот как пишут на конверте.");
  yield g.narr("Фрау Пост берёт конверт и пишет крупно: «Frau Anke Post, Gartenstraße 1, 20251 Satzstadt».");
  yield g.spark("adresse");
  yield g.spark("strasse");
  yield g.spark("hausnummer");
  yield g.spark("postleitzahl");
  yield g.say("anke", "Улица, номер дома и почтовый индекс. Почта сначала читает индекс, потом улицу.");
  yield g.spark("wohnen");
  yield g.spark("in");
  yield g.say("anke", T("Ich wohne in der Gartenstraße 1. Und du? Wo wohnst du?", "Я живу на Гартенштрассе, 1. А ты? Где ты живёшь?"));
  yield new Sentence("Скажи, где ты живёшь: «Я живу на Hauptstraße 17».", ["Ich", "wohne", "in der", "Hauptstraße 17"], ["wohnst", "aus"], iconBig(g, "home"));
  yield g.narr("Фрау Пост прижимает к груди свою сумку с письмами: моё!");
  yield g.spark("mein");
  yield g.say("anke", T("Meine Adresse ist Gartenstraße 1. Mein Name ist Anke Post.", "Мой адрес — Гартенштрассе, 1. Меня зовут Анке Пост."));
  yield g.narr("А потом протягивает тебе ручку: держи, это теперь твоё.");
  yield g.spark("dein");
  yield g.say("anke", T("Was ist deine Adresse?", "Какой у тебя адрес?"));
  yield* quiz(g, "anke", T("Was ist deine Adresse?", "Какой у тебя адрес?"), ["<Meine Adresse ist Hauptstraße 17.>", "<Mein Adresse ist Hauptstraße 17.>", "<Deine Adresse ist Hauptstraße 17.>"], null, "Адрес — die Adresse, с красной шапочкой. Значит meine. И адрес твой, а не мой.");
  yield new RuleCard("mein");
  yield new Sorter("mein или meine?", ["<mein>", "<meine>"], [["… Name", 0], ["… Adresse", 1], ["… Hobby", 0], ["… Straße", 1], ["… Handynummer", 1], ["… Land", 0], ["… Stadt", 1], ["… Sohn", 0]]);
  yield g.say("anke", "Теперь обойди соседей и узнай их адреса. Тогда подпишем приглашения.");
  refresh(g);
  g.goal("Узнай адреса всех соседей.", "Глава 6 · Wo wohnst du?");
}
function* ch6Neighbour(g, who) {
  yield* interview(g, who, ["adresse"]);
  if (who === "lena") {
    yield g.narr("Лена вытаскивает из кармана телефон: он как раз вибрирует.");
    yield g.spark("handynummer");
    yield g.say("lena", T(`Und meine Handynummer ist ${PEOPLE3.lena.handy}. Ruf mich an!`, `А мой номер мобильного — ${PEOPLE3.lena.handy}. Звони!`));
    yield* quiz(g, "funke", "Что она тебе дала?", ["<Ihre Handynummer.>", "<Ihre Hausnummer.>", "<Ihre Postleitzahl.>"], iconBig(g, "phone"), "Это цифры телефона.");
  }
}
function* ch6Letters(g) {
  g.flag("letters_out");
  yield* greet(g, "anke");
  yield g.say("anke", "Все адреса есть! Подписываем приглашения… Готово. Пять писем, разнеси их по ящикам.");
  yield g.narr("На каждом конверте: имя, улица, номер дома и «20251 Satzstadt».");
  g.letters = NEIGHBOURS.slice();
  yield F(g, "Смотри на номера над дверями. Подходи к дому и опускай письмо.");
  setLetterGoal(g);
}
function setLetterGoal(g) {
  const left = (g.letters || []).filter(n => !g.has("letter_" + n));
  if (!left.length) { g.goal("Все письма доставлены! Вернись на почту."); return; }
  const P = PEOPLE3[left[0]];
  g.goal(`Письмо: ${P.formal ? (P.she ? "Frau " : "Herrn ") : ""}${P.vorname} ${P.nachname}, ${P.strasse} ${P.nr}, 20251 Satzstadt` + (left.length > 1 ? ` (ещё ${left.length - 1})` : ""));
}
function* touchHouse(g, prop) {
  const f = g.flags, ch = g.chapter;
  if (prop.street === "Hauptstraße" && prop.nr === 17) { yield* travel(g, "flat", [8, 10], "up"); return; }
  if (prop.street === "Hauptstraße" && prop.nr === 9) { yield* travel(g, "post", [10, 12], "up"); return; }
  if (prop.street === "Hauptstraße" && prop.nr === 15) {
    if (ch < 7) { yield g.narr("Кафе Тео. На двери табличка: «Bis Freitag geschlossen». До пятницы закрыто."); return; }
    yield* travel(g, "cafe", [12, 14], "up"); return;
  }
  if (f.has("letters_out") && !f.has("letters_done")) {
    const who = (g.letters || []).find(n => !f.has("letter_" + n) && PEOPLE3[n].strasse === prop.street && PEOPLE3[n].nr === prop.nr);
    if (who) {
      f.add("letter_" + who); g.audio.play("page"); g.use("hausnummer"); g.use("strasse"); g.use("adresse");
      yield g.narr(`Ты опускаешь письмо в ящик дома ${prop.nr}. «${PEOPLE3[who].vorname} ${PEOPLE3[who].nachname}» — всё верно!`);
      if ((g.letters || []).every(n => f.has("letter_" + n))) { f.add("letters_done"); yield F(g, "Все пять писем доставлены! Возвращаемся на почту."); }
      setLetterGoal(g); return;
    }
    const mine = (g.letters || []).filter(n => !f.has("letter_" + n)).map(n => PEOPLE3[n]);
    g.audio.play("wrong");
    yield g.narr(`Это ${prop.street} ${prop.nr}. На ящике чужая фамилия.`);
    yield F(g, `Хм, нет. Нам нужен ${mine[0].strasse} ${mine[0].nr}. Посмотри на табличку с улицей и на номер над дверью.`);
    return;
  }
  yield g.narr(`${prop.street} ${prop.nr}.` + (g.known.hausnummer ? ` <Die Hausnummer ist ${prop.nr}.>` : ""));
}
function* ch6End(g) {
  yield* greet(g, "anke");
  yield g.say("anke", "Все приглашения у соседей! Ты лучший помощник за всю историю почты. Ну, за эту неделю точно.");
  yield* quiz(g, "anke", "<Wo wohnt Olga?>", ["<Sie wohnt in der Hauptstraße 3.>", "<Sie wohnt in der Gartenstraße 5.>", "<Sie wohnt in der Hauptstraße 11.>"], face(g, "olga"), "Загляни в карточки: TAB → Соседи.");
  yield* quiz(g, "anke", "<Wo wohnt Pierre?>", ["<Er wohnt in der Hauptstraße 11.>", "<Er wohnt in der Gartenstraße 2.>", "<Er wohnt in der Hauptstraße 3.>"], face(g, "pierre"), "Загляни в карточки: TAB → Соседи.");
  yield* quiz(g, "anke", "<Wo wohnt Lena?>", ["<Sie wohnt in der Gartenstraße 5.>", "<Sie wohnt in der Gartenstraße 1.>", "<Sie wohnt in der Hauptstraße 17.>"], face(g, "lena"), "Загляни в карточки: TAB → Соседи.");
  yield g.say("anke", "Завтра Тео открывает кафе для подготовки. Иди к нему с утра. <Gute Nacht!> Ой, рано ещё. <Bis bald!>");
  yield* bye(g, "anke");
  yield* chapterDone(g, 6);
  yield setTime(g, "morgen", "Ночь. И вот уже пятница, утро.");
  g.goal("Иди в кафе к Тео: Hauptstraße 15.", "Глава 7 · Welche Sprachen?");
}

// =================================================================== chapter 7: languages
function* ch7Start(g) {
  g.flag("ch7");
  yield startChapter(g, 7);
  yield* greet(g, "theo");
  yield g.say("theo", "Ты пришёл! Смотри, кафе почти готово. Флажки висят, все пять стран… ну, четыре, но зато какие!");
  yield g.say("theo", "Я хочу, чтобы на празднике все друг друга понимали. Надо знать, кто на каких языках говорит. Начнём с тебя.");
  yield g.spark("q_sprachen");
  yield g.say("theo", "<Welche Sprachen sprichst du?>");
  yield g.spark("sprache");
  yield g.spark("muttersprache");
  yield g.spark("russisch");
  yield* quiz(g, "theo", "(Скажи про свой родной язык.)", ["<Meine Muttersprache ist Russisch.>", "<Mein Muttersprache ist Russisch.>", "<Meine Muttersprache ist Russland.>"], iconBig(g, "heartspeech"), "Muttersprache — с красной шапочкой: meine. И язык — Russisch, а Russland — это страна.");
  yield g.narr("Ты сжимаешь большой и указательный пальцы: вот столечко.");
  yield g.spark("ein_bisschen");
  yield g.spark("deutsch");
  yield new Sentence("Скажи: «Я немного говорю по-немецки».", ["Ich", "spreche", "ein bisschen", "Deutsch"], ["sprichst", "Deutschland"], iconBig(g, "pinch"));
  yield g.say("theo", "<Super!> А теперь обойди соседей. Пьер, кстати, говорит быстро. Очень быстро.");
  refresh(g);
  g.goal("Узнай у соседей, на каких языках они говорят.", "Глава 7 · Welche Sprachen?");
}
function* ch7Neighbour(g, who) {
  const P = PEOPLE3[who];
  if (who === "pierre" && !g.known.verstehen) {
    yield g.say("pierre", T("Bonjour! Ah, pardon: Guten Tag! Ichsprecheeigentlichfranzösischundauchdeutschabernichtsoschnellwieichwill!", "Бонжур! Ой, простите: добрый день! Ягоорювообщетопофранцузскиипонемецкиноневтакбыстрокакхочу!"));
    g.audio.say("Ich spreche eigentlich Französisch und auch Deutsch, aber nicht so schnell, wie ich will", 1.6);
    yield g.narr("Слова летят мимо, как поезд. В голове туман, лоб морщится.");
    yield g.spark("verstehen");
    yield* quiz(g, "pierre", "(Что сказать?)", ["<Entschuldigung, ich verstehe nicht.>", "<Danke schön!>", "<Gute Nacht!>"], null, "Ты же ничего не понял! Так и скажи.");
    yield g.spark("wiederholen");
    yield g.say("hero", "<Wiederholen Sie bitte!>");
    yield g.say("pierre", "<Ichsprechefranzösischund…>");
    g.audio.say("Ich spreche Französisch und Deutsch", 1.7);
    yield g.narr("Он повторил. Но так же быстро. Ты выставляешь ладонь: потише!");
    yield g.spark("langsamer");
    yield* quiz(g, "pierre", "(Что сказать?)", ["<Sprechen Sie bitte langsamer!>", "<Wiederholen Sie bitte!>", "<Keine Ahnung!>"], null, "Повторить он уже повторил. Нужно, чтобы он говорил медленнее.");
    yield g.say("pierre", "Ох, простите! Когда я волнуюсь, я тороплюсь. Давайте медленно.");
    yield g.spark("franzoesisch");
  }
  if (who === "olga" && !g.known.q_lange) {
    yield g.narr("Ольга держит в руках учебник немецкого, весь в закладках.");
    yield g.spark("q_lange");
    yield g.say("hero", T("Wie lange lernen Sie Deutsch?", "Как долго Вы учите немецкий?"));
    yield g.say("olga", T("Ich lerne Deutsch ein Jahr. Deutsch ist schwer, aber schön!", "Я учу немецкий год. Немецкий трудный, но красивый!"));
  }
  if (who === "wolf" && !g.known.helfen) {
    yield g.narr("Господин Вольф пытается затащить в дверь огромный чемодан. Чемодан застрял.");
    yield g.spark("helfen");
    yield g.say("wolf", "<Helfen Sie mir bitte!>");
    yield* quiz(g, "wolf", "<Helfen Sie mir bitte!>", ["<Ja, gern!>", "<Nein, danke.>", "<Gute Nacht!>"], null, "Ну помоги же человеку!");
    yield g.narr("Вы тянете вдвоём, и чемодан с грохотом влетает в прихожую.");
    yield g.say("wolf", "<Vielen Dank!>");
  }
  yield* interview(g, who, ["sprachen"]);
  for (const k of P.sprachen) if (!g.known[k]) yield g.spark(k);
  if (who === "lena") yield g.say("lena", "А по-испански правда немножко. <Hola!> Вот и всё, что я умею. Ну, почти.");
}
function* ch7End(g) {
  yield* greet(g, "theo");
  yield g.say("theo", "Значит так: все говорят по-немецки, а ещё у нас русский, французский, английский, испанский! Настоящий праздник языков.");
  yield new RuleCard("hilfe");
  yield g.say("theo", "Давай поиграем. Я говорю, на каких языках говорит человек, а ты ловишь только эти языки.");
  yield new WordCatcher(T("Olga spricht Russisch, Englisch und Deutsch.", "Ольга говорит по-русски, по-английски и по-немецки."), ["Russisch", "Englisch", "Deutsch"], ["Französisch", "Spanisch", "Russland", "Deutschland"], 5);
  yield new WordCatcher(T("Pierre spricht Französisch und Deutsch.", "Пьер говорит по-французски и по-немецки."), ["Französisch", "Deutsch"], ["Russisch", "Englisch", "Spanisch", "die Schweiz"], 4);
  yield new MemoryGame("Найди пары", [["Ich verstehe nicht.", "я не понимаю"], ["Wiederholen Sie bitte!", "повторите, пожалуйста"], ["Sprechen Sie bitte langsamer!", "говорите медленнее"], ["Helfen Sie mir bitte!", "помогите мне"], ["Muttersprache", "родной язык"], ["ein bisschen", "немного"]]);
  yield* chapterDone(g, 7);
  yield setTime(g, "abend", "Время за играми пролетело незаметно. Пятничный вечер.");
  yield* ch8Start(g);
}

// =================================================================== chapter 8: age, school, job
function* ch8Start(g) {
  g.flag("ch8");
  yield startChapter(g, 8);
  yield g.say("theo", "Последняя идея. На празднике я хочу устроить игру «Кто это?». Я рассказываю про человека, а все угадывают.");
  yield g.say("theo", "Для этого надо знать, сколько кому лет и кто чем занимается. Сходишь ещё раз к соседям? Они как раз вернулись с работы.");
  refresh(g);
  g.goal("Узнай у соседей, сколько им лет и кем они работают.", "Глава 8 · Wie alt? Welcher Beruf?");
}
function* ch8Neighbour(g, who) {
  if (!g.known.q_alt) {
    yield g.narr("Йонас тянется на цыпочках: смотри, какой я большой! А сколько ему?");
    yield g.spark("q_alt");
  }
  if (!g.known.q_beruf) {
    yield g.narr("Ты смотришь на руки человека: в краске, в муке, в чернилах? Чем он занят?");
    yield g.spark("q_beruf");
    yield g.spark("von_beruf");
  }
  yield* interview(g, who, ["alter"]);
  if (!g.known.jahre_alt) yield g.spark("jahre_alt");
  yield* interview(g, who, ["beruf"]);
  if (who === "jonas" && !g.known.schule) yield g.spark("schule");
  if (who === "lena" && !g.known.uni) yield g.spark("uni");
  if (who === "pierre") {
    if (!g.known.arbeitslos) yield g.spark("arbeitslos");
    yield g.say("pierre", "Раньше я был поваром в Женеве. А здесь пока ищу работу. Ничего, найдётся.");
  }
}
function* ch8End(g) {
  yield* greet(g, "theo");
  yield g.say("theo", "Всё есть! Давай потренируемся, как я буду рассказывать.");
  yield g.narr("Тео показывает на Пьера на фотографии: это его.");
  yield g.spark("sein_poss");
  yield g.say("theo", T("Sein Name ist Pierre. Seine Adresse ist Hauptstraße 11.", "Его зовут Пьер. Его адрес — Хауптштрассе, 11."));
  yield g.narr("А теперь на Ольгу: это её.");
  yield g.spark("ihr_poss");
  yield g.say("theo", T("Ihr Name ist Olga. Ihre Adresse ist Hauptstraße 3.", "Её зовут Ольга. Её адрес — Хауптштрассе, 3."));
  yield g.spark("Ihr_poss");
  yield g.say("theo", T("Und Sie, Frau Post? Was ist Ihr Name? — Ihr, с большой буквы, это «Ваш».", "А Вы, фрау Пост? Как Ваше имя?"));
  yield new RuleCard("sein_ihr");
  const people = ["olga", "pierre", "lena", "wolf", "jonas"];
  const clues = {
    olga: ["Ihr Name ist Olga. Sie ist Managerin von Beruf.", "Её зовут Ольга. Она менеджер по профессии."],
    pierre: ["Sein Name ist Pierre. Er ist 52 Jahre alt und arbeitslos.", "Его зовут Пьер. Ему 52, он безработный."],
    lena: ["Sie ist 21 Jahre alt. Sie studiert an der Universität.", "Ей 21 год. Она учится в университете."],
    wolf: ["Er ist 45 Jahre alt. Er ist Manager von Beruf.", "Ему 45. Он менеджер по профессии."],
    jonas: ["Er ist 10 Jahre alt. Er lernt in der Schule.", "Ему 10 лет. Он учится в школе."],
  };
  for (const n of shuffle(people)) {
    const opts = [n, ...shuffle(people.filter(x => x !== n)).slice(0, 2)];
    yield* quiz(g, "theo", "<Wer ist das?> " + T(clues[n][0], clues[n][1]), opts.map(x => `<Das ist ${PEOPLE3[x].vorname}.>`), null, "Послушай ещё раз: возраст, профессия…");
  }
  yield g.say("theo", "<Super!> Завтра суббота. Утром репетиция праздничной программы, приходи пораньше. <Gute Nacht!>");
  yield* bye(g, "theo");
  yield* chapterDone(g, 8);
  yield setTime(g, "morgen", "Ночь. Утро субботы. Сегодня праздник! Ты с утра пораньше снова в кафе.");
  g.flag("park_open");
  yield* ch9Start(g);
}

// =================================================================== chapter 9: hobbies
function* ch9Start(g) {
  g.flag("ch9");
  yield startChapter(g, 9);
  yield* greet(g, "theo");
  yield g.say("theo", "Сегодня вечером праздник. В программе — номера соседей! Каждый покажет, что любит делать.");
  yield g.spark("hobby");
  yield g.spark("freizeit");
  yield g.spark("q_hobby");
  yield g.say("theo", T("Was ist dein Hobby? In der Freizeit koche ich gern.", "Какое у тебя хобби? В свободное время я люблю готовить."));
  yield g.spark("gern");
  yield g.say("theo", "Gern — это «с удовольствием». <Ich koche gern> — я люблю готовить. Ольга, Пьер и господин Вольф уже здесь. Лена и Йонас в парке, через Gartenstraße направо.");
  refresh(g);
  g.goal("Узнай хобби соседей: трое в кафе, двое в парке (Gartenstraße, направо).", "Глава 9 · Mein Hobby");
}
function* talkCafe(g, e) {
  const who = e.name;
  if (g.chapter === 9 && PEOPLE3[who] && !(g.cards[who] && g.cards[who].hobby)) { e.face(g.player); yield* neighbourStep(g, who, 9); return; }
  if (g.has("ch10") && !g.has("ending")) { yield* greet(g, who); yield g.say(who, choice(["Какой праздник!", "<Es geht mir sehr gut!>", "Скоро начнётся представление!"])); return; }
  if (PEOPLE3[who]) { yield* smallTalk(g, who); return; }
  yield* greet(g, who); yield g.say(who, "<Hallo!>"); yield* bye(g, who);
}
function* ch9Neighbour(g, who) {
  const P = PEOPLE3[who];
  const intro = {
    olga: ["Ольга сидит за пианино, пальцы бегают по чёрно-белым клавишам. На крышке пианино лежит толстая книга.", ["klavier", "buecher_lesen"]],
    pierre: ["Пьер колдует у плиты. Шкворчит сковородка, пахнет луком и травами.", ["kochen"]],
    wolf: ["Господин Вольф показывает фотографии: горы, море, вокзалы. Возле него стоит чемодан.", ["reisen"]],
    lena: ["Лена выходит из озера, отряхивается и сразу хватает мяч: ещё и в футбол!", ["schwimmen", "sport_treiben"]],
    jonas: ["Йонас в огромных наушниках танцует посреди поля. Головой кивает в такт.", ["musik_hoeren", "tanzen"]],
  }[who];
  yield g.narr(intro[0]);
  for (const k of intro[1]) if (!g.known[k]) yield g.spark(k);
  yield* interview(g, who, ["hobby"]);
  if (who === "wolf" && !g.known.viele) {
    yield g.say("wolf", "Я был в Испании, в Англии, в Австрии, в России… Стран так много!");
    yield g.spark("viele");
    yield g.say("wolf", T("Viele Länder, viele Städte, viele Sprachen!", "Много стран, много городов, много языков!"));
  }
  yield* quiz(g, "funke", `Что ${P.vorname} любит делать?`, [`<${P.she ? "Sie" : "Er"} ${{ klavier: "spielt gern Klavier", buecher_lesen: "liest gern Bücher", kochen: "kocht gern", reisen: "reist gern", schwimmen: "schwimmt gern", sport_treiben: "treibt gern Sport", musik_hoeren: "hört gern Musik", tanzen: "tanzt gern" }[P.hobby[0]]}.>`,
    `<${P.she ? "Sie" : "Er"} ${P.hobby[0] === "kochen" ? "tanzt" : "kocht"} gern.>`, `<${P.she ? "Sie" : "Er"} ${P.hobby[0] === "reisen" ? "schwimmt" : "reist"} gern.>`], face(g, who));
}
function* ch9End(g) {
  yield* greet(g, "theo");
  yield g.say("theo", "Программа готова! Давай прорепетируем: соседи показывают пантомиму, а ты угадываешь.");
  yield g.narr("На сцену выходит фрау Пост. Она прикладывает руку к груди, открывает рот… и поёт так громко, что звенят чашки.");
  yield g.spark("singen");
  yield g.say("anke", T("Ich singe gern!", "Я люблю петь!"));
  const acts = [
    ["Ольга изображает, что листает страницы и шевелит губами.", "<Sie liest gern Bücher.>", ["<Sie kocht gern.>", "<Sie reist gern.>"]],
    ["Пьер мешает в воздухе невидимой ложкой и пробует с неё.", "<Er kocht gern.>", ["<Er singt gern.>", "<Er schwimmt gern.>"]],
    ["Господин Вольф тащит невидимый чемодан и машет из окна поезда.", "<Er reist gern.>", ["<Er tanzt gern.>", "<Er liest gern Bücher.>"]],
    ["Лена гребёт руками прямо на сцене.", "<Sie schwimmt gern.>", ["<Sie singt gern.>", "<Sie kocht gern.>"]],
    ["Йонас надевает невидимые наушники и кивает головой.", "<Er hört gern Musik.>", ["<Er treibt gern Sport.>", "<Er reist gern.>"]],
  ];
  for (const [d, r, w] of acts) { yield g.narr(d); yield* quiz(g, "theo", "<Was ist das Hobby?> Что это за хобби?", [r, ...w], null, "Посмотри ещё раз на пантомиму."); }
  yield new MemoryGame("Найди пары", [["Musik hören", "слушать музыку"], ["Bücher lesen", "читать книги"], ["Sport treiben", "заниматься спортом"], ["kochen", "готовить"], ["reisen", "путешествовать"], ["Klavier spielen", "играть на пианино"]]);
  yield g.say("theo", "Идеально! Все разошлись готовиться. Вечером — праздник. Ты тоже приходи нарядный!");
  yield* chapterDone(g, 9);
  yield setTime(g, "abend", "День пролетел в хлопотах. Вечер субботы. В окнах кафе зажигаются гирлянды.");
  yield* ch10(g);
}

// =================================================================== chapter 10: the party
function* ch10(g) {
  g.flag("ch10");
  yield startChapter(g, 10);
  yield g.narr("Кафе Тео. Гирлянды, флажки четырёх стран, пахнет пирогом. Тео в праздничном шарфе встречает гостей у двери.");
  g.flag("guests"); refresh(g);
  yield* greet(g, "theo");
  yield g.say("theo", "Гости собираются! Подходи к каждому, здоровайся и спроси, как дела. Это самое главное на празднике.");
  yield g.narr("Ты заглядываешь Йонасу в глаза: как ты там?");
  yield g.spark("q_geht_dir");
  yield g.say("hero", "<Wie geht es dir?>");
  yield g.narr("Йонас подпрыгивает и чуть не роняет пирожное.");
  yield g.spark("sehr_gut");
  yield g.say("jonas", "<Es geht mir sehr gut!> <Und dir?>");
  yield* quiz(g, "jonas", "<Und dir?>", ["<Es geht mir gut, danke!>", "<Ich heiße gut.>", "<Gute Nacht.>"], null, "Он спрашивает, как у тебя дела.");
  yield F(g, "А со взрослыми на «Вы» — по-другому.");
  yield g.spark("q_geht_ihnen");
  yield g.say("hero", "<Wie geht es Ihnen, Frau Iwanowa?>");
  yield g.spark("gut");
  yield g.say("olga", T("Es geht mir gut, danke. Und Ihnen? Ach, und dir?", "У меня всё хорошо, спасибо. А у Вас? Ой, а у тебя?"));
  yield g.say("hero", "<Wie geht es Ihnen, Herr Wolf?>");
  yield g.narr("Господин Вольф качает ладонью: так себе.");
  yield g.spark("es_geht");
  yield g.say("wolf", "<Es geht.> Поезд, чемодан, опять поезд… Устал.");
  yield g.say("hero", "<Wie geht es Ihnen, Herr Dubois?>");
  yield g.narr("Пьер вздыхает и опускает плечи. Из кухни тянет подгоревшим.");
  yield g.spark("nicht_so_gut");
  yield g.say("pierre", "<Es geht mir nicht so gut.> Пирог! Я волнуюсь, и всё подгорает.");
  yield g.say("hero", "<Wie geht es Ihnen, Frau Post?>");
  yield g.narr("Фрау Пост держится за голову: кажется, она перепела на репетиции.");
  yield g.spark("schlecht");
  yield g.say("anke", "<Es geht mir schlecht.> Голова гудит. Ничего, сейчас пирога поем — и пройдёт.");
  yield new RuleCard("wiegehts");
  yield F(g, "Давай проверим, кто как себя чувствует. Я показываю лицо, ты говоришь.");
  for (const k of shuffle(["sehr_gut", "gut", "es_geht", "nicht_so_gut", "schlecht"])) {
    yield* quiz(g, "funke", "<Wie geht es dir?>", [`<${WORDS[k].de}>`, ...shuffle(["sehr_gut", "gut", "es_geht", "nicht_so_gut", "schlecht"].filter(x => x !== k)).slice(0, 2).map(x => `<${WORDS[x].de}>`)], moodImage(g, WORDS[k].icon === "mood5" ? "sehr_gut" : k), "Посмотри на лицо внимательнее.");
    g.use(k);
  }
  // the round of introductions
  yield g.say("theo", "Друзья! <Guten Abend!> Начинаем! Каждый по очереди рассказывает о себе. Слушайте внимательно, потом будет игра!");
  for (const n of NEIGHBOURS) {
    const P = PEOPLE3[n];
    const lines = ["vorname", "land", "adresse", "sprachen", "alter", "beruf", "hobby"].map(fl => cardAnswer(n, fl));
    yield g.say(n, T(`Guten Abend! Mein Name ist ${P.vorname} ${P.nachname}.`, `Добрый вечер! Меня зовут ${P.vorname} ${P.nachname}.`));
    yield g.say(n, T(lines[1][0] + " " + lines[4][0], lines[1][1] + " " + lines[4][1]));
    yield g.say(n, T(lines[5][0] + " " + lines[6][0], lines[5][1] + " " + lines[6][1]));
    const qf = choice(["land", "alter", "hobby"]);
    const right = cardValue(n, qf), wrong = shuffle(NEIGHBOURS.filter(m => m !== n && cardValue(m, qf) !== right)).slice(0, 2).map(m => cardValue(m, qf));
    yield* quiz(g, "theo", { land: `<Woher kommt ${P.vorname}?>`, alter: `<Wie alt ist ${P.vorname}?>`, hobby: `<Was ist ${P.she ? "ihr" : "sein"} Hobby?>` }[qf], [right, ...wrong], face(g, n), "Он(а) только что сказал(а)! Можно заглянуть в карточку: TAB → Соседи.");
  }
  // the hero's own introduction
  yield g.say("theo", "А теперь наш главный помощник! {name}, расскажи о себе.");
  const lands = ["russland", "deutschland", "oesterreich", "schweiz"];
  const li = yield g.choice("funke", "Откуда ты? (Выбери сам.)", lands.map(k => `<aus ${k === "schweiz" ? "der Schweiz" : WORDS[k].de}>`), null);
  const hobbies = ["musik_hoeren", "buecher_lesen", "schwimmen", "sport_treiben", "tanzen", "singen", "kochen", "reisen"];
  const hi = yield g.choice("funke", "Какое у тебя хобби? (Выбери сам.)", hobbies.map(k => `<${WORDS[k].de}>`), null);
  yield new Sentence("Скажи: «Добрый вечер! Моё имя …»", ["Guten Abend!", "Mein", "Name", "ist", g.name], ["heiße", "Gute Nacht!"], face(g, "hero"));
  yield new Sentence("Скажи, откуда ты.", ["Ich", "komme", lands[li] === "schweiz" ? "aus der" : "aus", lands[li] === "schweiz" ? "Schweiz" : WORDS[lands[li]].de], ["kommst", "in"], countryMap(g, lands[li]));
  yield new Sentence("Скажи, где ты живёшь.", ["Ich", "wohne", "in der", "Hauptstraße 17"], ["wohnst", "aus"], iconBig(g, "home"));
  yield new Sentence("Скажи про своё хобби.", ["Mein", "Hobby", "ist", WORDS[hobbies[hi]].de], ["Meine", "sind"], iconBig(g, hobbies[hi]));
  g.use(lands[li]); g.use(hobbies[hi]);
  yield g.narr("Все хлопают. Йонас свистит в два пальца, фрау Пост вытирает слезу, а Пьер выносит из кухни пирог. Он совсем не подгорел.");
  yield g.say("theo", "Пьер, твой пирог — лучший в городе. Слушай… мне в кафе нужен повар. Хочешь?");
  yield g.say("pierre", T("Ja! Ja, gern! Jetzt geht es mir sehr gut!", "Да! Да, с удовольствием! Теперь у меня всё очень хорошо!"));
  yield g.say("anke", T("Und mir auch! Es geht mir sehr gut!", "И мне тоже! У меня всё очень хорошо!"));
  yield F(g, "Смотри, все уже знакомы. А в понедельник никто никого не знал.");
  yield new MemoryGame("Последняя игра", shuffle([["Guten Abend!", "добрый вечер"], ["Woher kommst du?", "откуда ты?"], ["Wo wohnst du?", "где ты живёшь?"], ["Welche Sprachen sprichst du?", "какие языки ты знаешь?"], ["Was ist dein Hobby?", "какое у тебя хобби?"], ["Wie geht es Ihnen?", "как у Вас дела?"], ["Freut mich!", "рад знакомству!"], ["Bis bald!", "до скорого!"]]).slice(0, 6));
  yield setTime(g, "nacht", "Поздно. Гирлянды мигают, гости расходятся.");
  g.flag("ending");
  yield g.say("olga", "<Gute Nacht! Auf Wiedersehen!>");
  yield g.say("jonas", "<Tschüss, {name}! Bis bald!>");
  yield g.say("theo", T("Danke für alles, mein Freund. Gute Nacht!", "Спасибо за всё, мой друг. Спокойной ночи!"));
  yield* bye(g, "theo");
  yield F(g, "<Gute Nacht, {name}!> Какая неделя… <Bis bald!>");
  yield new Ending();
  g.goal("Неделя знакомств закончилась. Можно гулять по кварталу и болтать с соседями: они всё помнят.", "Конец · Ende");
}
function* talkJonasPost(g) { yield g.say("jonas", choice(["<Keine Ahnung!> Это я на всякий случай.", "Мам, можно ещё какао?"])); }

class Ending extends Action {
  start(g) { super.start(g); g.audio.play("chime"); }
  handle(ev) { if (isConfirm(ev) && this.t > 2) this.done = true; }
  update(dt) { this.t += dt; if (this.g.auto) this.done = true; }
  draw(ctx) {
    const g = this.g;
    dim(ctx, Math.min(225, this.t * 160));
    if (this.t < 0.4) return;
    drawText(ctx, "Ende", WIDTH / 2, 130, 110, DE, { center: true, bold: true });
    const lines = [`Слов и фраз: ${ORDER.filter(k => g.known[k]).length} из ${ORDER.length}`, `Правил: ${Object.keys(g.rules).length} из ${RULE_ORDER.length}`,
      `Карточек соседей: ${NEIGHBOURS.filter(n => Object.keys(g.cards[n] || {}).length >= CARD_FIELDS.length).length} из ${NEIGHBOURS.length}`, `Ты провёл в пути ${Math.floor(g.playTime / 60)} мин.`, "",
      "Теперь ты можешь рассказать о себе по-немецки.", "", "Danke fürs Spielen! Bis bald!"];
    let y = 220;
    for (const ln of lines) { if (ln) drawText(ctx, ln, WIDTH / 2, y, 28, WHITE, { center: true }); y += 38; }
    if (this.t > 2 && Math.floor(this.t * 2.5) % 2 === 0) drawText(ctx, g.touch ? "нажми, чтобы гулять дальше" : "E — гулять дальше", WIDTH / 2, 600, 26, MUTED, { center: true });
  }
}

const Story = { populate, applyFlags, resume, prologue, afterScript, checkTriggers, onBump, travel, teachable, questTarget };
