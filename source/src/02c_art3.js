// ============================================================================
// art for Wortwald 3: the neighbours, the word pictures of the Vorstellung lexicon,
// and the street: post office, café, mailboxes, street signs, piano, stove.
// ============================================================================
Object.assign(PEOPLE, {
  olga: { hair: [200, 160, 90], skin: SKIN[0], shirt: [150, 60, 90], dress: true, dress_color: [120, 50, 80], glasses: true, hair_style: "bun" },
  pierre: { hair: [110, 110, 120], skin: SKIN[0], shirt: [230, 230, 235], pants: [60, 60, 80], apron: true, beard: [110, 110, 120], hat: "beret", hat_color: [40, 40, 60] },
  lena: { hair: [230, 190, 90], skin: SKIN[0], shirt: [90, 170, 220], pants: [50, 60, 110], hair_style: "long" },
  wolf: { hair: [70, 60, 60], skin: SKIN[1], shirt: [60, 70, 110], pants: [50, 50, 70], glasses: false, scarf: [200, 60, 60] },
  anke: { hair: [170, 80, 50], skin: SKIN[0], shirt: [240, 200, 60], pants: [40, 60, 120], hat: "beret", hat_color: [240, 200, 60], hair_style: "bun" },
  jonas: { hair: [170, 80, 50], skin: SKIN[0], shirt: [90, 180, 110], pants: [60, 70, 120] },
});

function iconPS3(name) {
  const s = new PS(16, 16);
  const Y = [250, 210, 70], R_ = [225, 70, 80], B = [70, 130, 230], G = [80, 180, 100], Wt = [245, 245, 245], D = [40, 34, 50], sk = SKIN[0], Br = [150, 100, 60], Gr = [150, 150, 165];
  const R = (x, y, w, h, c) => s.rect(x, y, w, h, c), P = (x, y, c) => s.set(x, y, c), L = (a, b, c, d, col, w) => s.line(a, b, c, d, col, w);
  const bubble = (col) => { s.ellipse(0, 0, 11, 8, col || Wt); s.polygon([[2, 7], [5, 7], [1, 10]], col || Wt); };
  const qmark = (x, y, c) => { R(x, y, 3, 1, c); R(x + 3, y + 1, 1, 2, c); R(x + 2, y + 3, 1, 1, c); R(x + 1, y + 4, 1, 1, c); R(x + 1, y + 6, 1, 1, c); };
  const ask = (glyph) => { bubble(); qmark(4, 1, D); glyph(); };
  const face = (mouth, col) => { s.circle(8, 8, 7, col || Y); P(5, 6, D); P(10, 6, D); mouth(); };
  const flag = (c1, c2, c3, vertical) => { R(1, 3, 1, 12, Br); if (vertical) { R(2, 3, 4, 8, c1); R(6, 3, 4, 8, c2); R(10, 3, 5, 8, c3); } else { R(2, 3, 13, 3, c1); R(2, 6, 13, 2, c2); R(2, 8, 13, 3, c3); } };
  const lang = (c) => { bubble(c); R(3, 3, 5, 1, Wt); R(3, 5, 4, 1, Wt); };
  const person = (x, c) => { s.circle(x, 4, 2, sk); R(x - 2, 7, 5, 7, c); };
  switch (name) {
    case "sunset": R(0, 10, 16, 6, [90, 70, 120]); s.arc(3, 5, 10, 10, 0, Math.PI, [250, 140, 70], 3); R(0, 10, 16, 1, [250, 140, 70]); break;
    case "moon": s.circle(8, 8, 6, [240, 230, 170]); s.circle(11, 6, 5, [30, 30, 60]); P(2, 3, Wt); P(13, 13, Wt); break;
    case "byehand": s.ellipse(4, 5, 8, 9, sk); for (const x of [4, 6, 8, 10]) R(x, 1, 1, 5, sk); L(1, 13, 3, 15, Y); L(14, 13, 12, 15, Y); break;
    case "bow": s.circle(5, 4, 2, sk); L(5, 7, 10, 10, B, 3); L(10, 10, 10, 15, D, 2); L(7, 11, 7, 15, D, 2); break;
    case "soon": s.circle(7, 8, 6, Wt); L(7, 8, 7, 4, D); L(7, 8, 10, 8, D); L(13, 4, 15, 6, Y); L(15, 6, 13, 8, Y); break;
    case "oops": s.circle(5, 5, 3, sk); s.circle(11, 5, 3, sk); L(7, 6, 9, 6, Y); P(8, 2, Y); P(8, 10, R_); R(7, 11, 3, 3, R_); break;
    case "thanks": s.circle(5, 6, 4, R_); s.circle(11, 6, 4, R_); s.polygon([[1, 7], [15, 7], [8, 15]], R_); P(4, 4, Wt); break;
    case "or": s.circle(4, 8, 3, B); s.circle(12, 8, 3, R_); R(7, 4, 2, 2, Y); R(7, 7, 2, 2, Y); qmark(6, 9, D); break;
    case "but": R(1, 7, 6, 2, G); s.polygon([[7, 3], [12, 8], [7, 13]], R_); R(12, 6, 3, 4, R_); break;
    case "also": person(5, B); person(11, G); R(7, 1, 2, 2, Y); s.polygon([[14, 1], [15, 1], [15, 2]], Y); break;
    case "shrug": s.circle(8, 4, 3, sk); R(5, 8, 7, 7, B); L(5, 9, 1, 6, sk, 2); L(11, 9, 15, 6, sk, 2); R(0, 4, 2, 2, sk); R(14, 4, 2, 2, sk); break;
    case "sorry": face(() => { s.arc(5, 10, 6, 4, 0, Math.PI, D, 1); }, [180, 200, 240]); P(4, 8, B); break;
    case "who": s.circle(8, 6, 4, D); R(4, 10, 9, 6, D); qmark(6, 4, Y); break;
    case "whatbox": R(2, 6, 12, 9, Br); R(2, 6, 12, 2, [190, 140, 80]); R(7, 6, 2, 9, R_); qmark(6, 0, Y); break;
    case "whoframe": R(1, 1, 14, 14, Br); R(3, 3, 10, 10, [200, 230, 250]); s.circle(8, 7, 2, sk); R(6, 10, 5, 3, G); break;
    case "son": person(5, [240, 200, 60]); s.circle(11, 8, 2, sk); R(9, 11, 5, 4, G); s.polygon([[7, 9], [8, 8], [9, 9]], R_); break;
    case "firstname": R(1, 4, 14, 9, Wt); R(1, 4, 14, 2, B); R(3, 8, 6, 2, D); break;
    case "lastname": R(1, 4, 14, 9, Wt); R(1, 4, 14, 2, G); R(3, 8, 4, 2, Gr); R(8, 8, 6, 2, D); break;
    case "callname": s.circle(5, 8, 3, sk); for (const r of [3, 5]) s.arc(8 - r, 8 - r, r * 2, r * 2, -0.7, 0.7, Y, 1); R(13, 7, 2, 2, Y); break;
    case "metag": s.circle(8, 4, 3, sk); R(4, 8, 9, 8, B); R(5, 9, 7, 4, Wt); R(6, 10, 5, 1, D); break;
    case "askname": ask(() => { R(9, 10, 6, 5, Wt); R(9, 10, 6, 2, R_); }); break;
    case "asklast": ask(() => { R(9, 10, 6, 5, Wt); R(9, 10, 6, 2, G); }); break;
    case "askfrom": ask(() => { s.polygon([[9, 12], [12, 9], [15, 12]], R_); R(10, 12, 4, 3, [232, 214, 180]); }); break;
    case "asklang": ask(() => { s.ellipse(9, 10, 7, 5, B); R(10, 12, 4, 1, Wt); }); break;
    case "askhowlong": ask(() => { s.circle(12, 12, 3, Wt); L(12, 12, 12, 10, D); L(12, 12, 13, 13, D); }); break;
    case "askage": ask(() => { R(9, 12, 6, 3, [240, 170, 190]); R(10, 10, 1, 2, Y); R(13, 10, 1, 2, Y); }); break;
    case "askjob": ask(() => { R(9, 11, 7, 4, Br); R(11, 10, 3, 1, Br); }); break;
    case "askhobby": ask(() => { s.polygon([[12, 8], [13, 11], [16, 11], [14, 13], [15, 16], [12, 14], [9, 16], [10, 13], [8, 11], [11, 11]], Y); }); break;
    case "askmood": ask(() => { s.circle(12, 12, 3, Y); P(11, 11, D); P(13, 11, D); P(12, 14, D); }); break;
    case "askmood2": ask(() => { s.circle(12, 12, 3, Y); P(11, 11, D); P(13, 11, D); P(12, 14, D); R(9, 9, 1, 2, B); }); break;
    case "shake": s.ellipse(1, 6, 8, 5, sk); s.ellipse(7, 7, 8, 5, [220, 180, 140]); R(0, 6, 2, 4, B); R(14, 7, 2, 4, R_); break;
    case "shake2": s.ellipse(1, 6, 8, 5, sk); s.ellipse(7, 7, 8, 5, [220, 180, 140]); R(0, 6, 2, 4, D); R(14, 7, 2, 4, D); s.polygon([[7, 0], [9, 0], [8, 3]], Y); break;
    case "globe": s.circle(8, 8, 7, B); s.ellipse(3, 4, 5, 4, G); s.ellipse(8, 9, 6, 4, G); L(1, 8, 15, 8, [120, 180, 240]); break;
    case "flag_de": flag(D, R_, Y); break;
    case "flag_at": flag(R_, Wt, R_); break;
    case "flag_ch": R(1, 3, 1, 12, Br); R(3, 3, 10, 10, R_); R(7, 5, 2, 6, Wt); R(5, 7, 6, 2, Wt); break;
    case "flag_ru": flag(Wt, B, R_); break;
    case "from2": R(1, 7, 6, 6, [232, 214, 180]); s.polygon([[0, 7], [4, 3], [8, 7]], R_); s.lines([[8, 10], [11, 7], [14, 10]], Y, 1); L(11, 7, 11, 15, Y); break;
    case "inbox": R(2, 6, 12, 9, [70, 90, 140]); R(4, 2, 8, 6, Wt); L(4, 2, 8, 5, Gr); L(12, 2, 8, 5, Gr); L(8, 8, 8, 12, Y, 2); break;
    case "street": R(0, 9, 16, 5, [130, 130, 140]); for (const x of [1, 6, 11]) R(x, 11, 3, 1, Wt); R(7, 2, 2, 7, Gr); R(3, 2, 10, 4, Wt); R(4, 3, 8, 1, D); break;
    case "housenum": R(2, 6, 12, 9, [232, 214, 180]); s.polygon([[0, 6], [8, 0], [16, 6]], R_); R(5, 8, 6, 4, B); R(7, 9, 1, 2, Wt); R(9, 9, 1, 2, Wt); break;
    case "phone": R(4, 1, 8, 14, D); R(5, 3, 6, 9, [120, 200, 240]); R(7, 13, 2, 1, Gr); break;
    case "envelope": R(1, 4, 14, 10, Wt); s.lines([[1, 4], [8, 10], [15, 4]], Gr, 1); R(11, 5, 3, 3, R_); break;
    case "plz": R(1, 4, 14, 10, Wt); for (const x of [2, 5, 8, 11]) R(x, 6, 2, 3, B); R(2, 11, 10, 1, Gr); break;
    case "mine": s.circle(6, 4, 3, sk); R(3, 8, 7, 7, B); R(9, 9, 5, 5, R_); L(4, 11, 9, 11, sk, 2); break;
    case "yours": s.circle(4, 4, 3, sk); R(1, 8, 6, 7, B); L(7, 10, 11, 10, sk, 2); R(11, 8, 4, 4, R_); s.circle(14, 3, 2, sk); break;
    case "speech": s.ellipse(0, 1, 15, 10, Wt); s.polygon([[3, 10], [7, 10], [2, 14]], Wt); R(3, 4, 9, 1, D); R(3, 7, 6, 1, D); break;
    case "heartspeech": s.ellipse(0, 1, 15, 10, Wt); s.polygon([[3, 10], [7, 10], [2, 14]], Wt); s.circle(6, 5, 2, R_); s.circle(9, 5, 2, R_); s.polygon([[4, 6], [11, 6], [7, 9]], R_); break;
    case "pinch": s.ellipse(1, 6, 9, 7, sk); L(9, 7, 14, 4, sk, 2); L(9, 10, 14, 10, sk, 2); P(15, 5, Y); P(15, 9, Y); break;
    case "lang_de": lang([60, 60, 70]); R(9, 11, 6, 1, D); R(9, 12, 6, 1, R_); R(9, 13, 6, 1, Y); break;
    case "lang_en": lang([40, 70, 150]); R(9, 11, 6, 3, R_); R(11, 11, 2, 3, Wt); break;
    case "lang_fr": lang([60, 90, 180]); R(9, 11, 2, 3, B); R(11, 11, 2, 3, Wt); R(13, 11, 2, 3, R_); break;
    case "lang_ru": lang([170, 60, 70]); R(9, 11, 6, 1, Wt); R(9, 12, 6, 1, B); R(9, 13, 6, 1, R_); break;
    case "lang_es": lang([200, 140, 40]); R(9, 11, 6, 1, R_); R(9, 12, 6, 1, Y); R(9, 13, 6, 1, R_); break;
    case "confused": face(() => { s.lines([[5, 11], [7, 10], [9, 11], [11, 10]], D, 1); }, [220, 200, 160]); qmark(12, 0, B); break;
    case "repeat": s.arc(2, 2, 12, 12, 0.4, Math.PI * 1.7, B, 2); s.polygon([[11, 1], [15, 4], [11, 7]], B); break;
    case "slow": s.ellipse(2, 6, 10, 7, [120, 170, 90]); s.circle(12, 8, 2, [150, 200, 120]); R(1, 12, 14, 2, Br); P(13, 7, D); break;
    case "help": s.ellipse(1, 8, 7, 6, sk); s.ellipse(8, 2, 7, 6, [220, 180, 140]); L(5, 9, 10, 6, Y, 1); R(13, 11, 2, 4, R_); R(12, 12, 4, 2, R_); break;
    case "cake": R(2, 8, 12, 7, [240, 170, 190]); R(2, 8, 12, 2, Wt); for (const x of [4, 8, 12]) { R(x, 4, 1, 4, B); P(x, 3, Y); } break;
    case "briefcase": R(1, 5, 14, 10, Br); R(6, 2, 4, 3, D); R(1, 9, 14, 1, D); R(7, 9, 2, 2, Y); break;
    case "nowork": R(1, 5, 14, 10, [150, 130, 110]); R(6, 2, 4, 3, Gr); s.circle(8, 10, 4, R_, 1); L(5, 13, 11, 7, R_); break;
    case "school": R(2, 6, 12, 9, [220, 120, 80]); s.polygon([[0, 6], [8, 1], [16, 6]], [160, 70, 60]); R(7, 10, 2, 5, Br); R(4, 8, 2, 2, Wt); R(10, 8, 2, 2, Wt); P(8, 3, Y); break;
    case "uni": R(1, 7, 14, 8, [232, 220, 200]); s.polygon([[0, 7], [8, 2], [16, 7]], Gr); for (const x of [2, 6, 10, 13]) R(x, 8, 1, 7, Gr); R(4, 0, 8, 2, D); R(11, 1, 1, 3, Y); break;
    case "his": person(5, B); L(8, 10, 12, 10, Y); R(12, 8, 3, 4, B); break;
    case "hers": person(5, R_); R(3, 2, 1, 5, [140, 90, 50]); R(7, 2, 1, 5, [140, 90, 50]); L(8, 10, 12, 10, Y); R(12, 8, 3, 4, R_); break;
    case "yourpolite": person(8, D); R(5, 7, 7, 2, Wt); R(12, 2, 3, 5, Y); break;
    case "star": s.polygon([[8, 1], [10, 6], [15, 6], [11, 9], [13, 15], [8, 11], [3, 15], [5, 9], [1, 6], [6, 6]], Y); break;
    case "hammock": L(1, 4, 1, 15, Br, 2); L(15, 4, 15, 15, Br, 2); s.arc(1, 2, 14, 10, Math.PI, Math.PI * 2, [220, 80, 80], 2); s.circle(7, 9, 2, sk); break;
    case "smile": face(() => { s.arc(4, 6, 8, 6, Math.PI, Math.PI * 2, D, 1); }); break;
    case "headphones": s.arc(2, 2, 12, 12, 0, Math.PI, D, 2); R(1, 8, 3, 6, R_); R(12, 8, 3, 6, R_); P(7, 11, B); P(9, 9, B); break;
    case "pot": R(2, 7, 12, 7, Gr); R(1, 7, 14, 2, [120, 120, 130]); R(0, 8, 2, 1, D); R(14, 8, 2, 1, D); for (const x of [5, 8, 11]) R(x, 2 + (x % 2), 1, 3, [200, 200, 210]); break;
    case "piano": R(1, 6, 14, 9, D); R(2, 7, 12, 5, Wt); for (const x of [3, 5, 8, 10, 12]) R(x, 7, 1, 3, D); R(2, 13, 2, 2, Br); R(12, 13, 2, 2, Br); break;
    case "suitcase": R(2, 5, 12, 10, [200, 120, 60]); R(6, 2, 4, 3, D); R(2, 9, 12, 1, [150, 90, 40]); R(4, 7, 2, 2, Y); R(10, 11, 2, 2, B); break;
    case "mood5": face(() => { s.arc(4, 4, 8, 8, Math.PI, Math.PI * 2, D, 2); }, [250, 210, 70]); break;
    case "mood4": face(() => { s.arc(4, 6, 8, 6, Math.PI, Math.PI * 2, D, 1); }, [200, 220, 110]); break;
    case "mood3": face(() => { R(5, 11, 6, 1, D); }, [210, 210, 200]); break;
    case "mood2": face(() => { s.arc(4, 10, 8, 5, 0, Math.PI, D, 1); }, [180, 190, 220]); break;
    case "mood1": face(() => { s.arc(4, 9, 8, 7, 0, Math.PI, D, 2); }, [150, 170, 210]); R(11, 9, 1, 3, B); break;
    default: return null;
  }
  return s;
}

function prop3PS(kind) {
  let s;
  if (kind === "mailbox") { s = new PS(12, 22); s.rect(5, 10, 2, 12, [80, 80, 90]); s.rect(0, 0, 12, 11, [240, 200, 60]); s.rect(2, 3, 8, 2, [40, 34, 50]); s.rect(4, 7, 4, 2, [40, 60, 120]); }
  else if (kind === "streetsign") { s = new PS(8, 30); s.rect(3, 6, 2, 24, [80, 80, 90]); s.rect(0, 0, 8, 8, [245, 245, 240]); }
  else if (kind === "piano") { s = new PS(40, 30); s.rect(0, 4, 40, 22, [40, 30, 40]); s.rect(2, 14, 36, 6, [245, 245, 240]); for (let x = 4; x < 38; x += 4) s.rect(x, 14, 2, 3, [30, 24, 30]); s.rect(2, 26, 3, 4, [40, 30, 40]); s.rect(35, 26, 3, 4, [40, 30, 40]); s.rect(14, 6, 12, 6, [220, 210, 180]); }
  else if (kind === "table") { s = new PS(32, 22); s.ellipse(0, 2, 32, 12, [170, 120, 74]); s.rect(14, 12, 4, 10, [130, 88, 54]); s.rect(6, 20, 20, 2, [130, 88, 54]); s.circle(10, 6, 2, [250, 250, 250]); s.circle(22, 7, 2, [250, 250, 250]); }
  else if (kind === "worldmap") { s = new PS(44, 30); s.rect(0, 0, 44, 30, [150, 100, 60]); s.rect(2, 2, 40, 26, [156, 200, 232]); s.rect(8, 6, 8, 10, [232, 216, 168]); s.rect(9, 17, 4, 3, [232, 184, 176]); s.rect(14, 16, 6, 3, [208, 224, 176]); s.rect(24, 4, 16, 20, [200, 184, 216]); }
  else if (kind === "photo") { s = new PS(16, 18); s.rect(0, 0, 16, 18, [150, 100, 60]); s.rect(2, 2, 12, 14, [200, 230, 250]); s.circle(6, 7, 2, SKIN[0]); s.rect(4, 10, 5, 5, [240, 200, 60]); s.circle(11, 9, 1.5, SKIN[0]); s.rect(9, 11, 4, 4, [90, 180, 110]); }
  else if (kind === "letters") { s = new PS(18, 12); for (const [x, y] of [[0, 4], [4, 2], [8, 5]]) { s.rect(x, y, 10, 7, [245, 245, 240]); s.line(x, y, x + 5, y + 4, [170, 170, 180]); s.line(x + 9, y, x + 5, y + 4, [170, 170, 180]); } }
  else if (kind === "lounger") { s = new PS(30, 14); s.rect(0, 4, 30, 5, [90, 170, 220]); s.rect(0, 9, 2, 5, [200, 200, 200]); s.rect(28, 9, 2, 5, [200, 200, 200]); }
  else if (kind === "goal") { s = new PS(40, 24); s.rect(0, 0, 40, 3, [245, 245, 245]); s.rect(0, 0, 3, 24, [245, 245, 245]); s.rect(37, 0, 3, 24, [245, 245, 245]); for (let x = 4; x < 37; x += 4) s.line(x, 3, x, 23, [200, 200, 210]); }
  else return null;
  return outline(s);
}
const PROPS3 = ["mailbox", "streetsign", "piano", "table", "worldmap", "photo", "letters", "lounger", "goal"];
function buildArt3(art) {
  for (const k of PROPS3) art.add(k, upPS(prop3PS(k)));
  for (const [nm, roof, wall, w] of [["house_a", [180, 80, 70], [236, 222, 196], 4], ["house_b", [70, 110, 170], [240, 228, 200], 4], ["house_c", [90, 140, 90], [232, 224, 206], 4],
    ["house_d", [150, 100, 160], [236, 226, 214], 4], ["post_office", [240, 190, 50], [240, 232, 210], 5], ["cafe_house", [190, 110, 70], [246, 236, 214], 5], ["home17", [200, 140, 60], [240, 230, 205], 4]])
    art.add(nm, upPS(housePS(w, roof, wall)));
  for (const k of ["envelope", "cake", "pot", "headphones", "suitcase", "book", "ball"]) art.add("it3_" + k, upPS(outline(iconPS(k))));
}
