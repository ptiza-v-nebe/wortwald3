// ============================================================================
// art for Wortwald 2: the new people of the town, the new word pictures, market stalls,
// the town gate, the clock tower, the lost-and-found, the boat and the island.
// ============================================================================
Object.assign(PEOPLE, {
  berta: { hair: [120, 100, 90], skin: SKIN[1], shirt: [60, 90, 70], pants: [60, 70, 60], hat: "beret", hat_color: [50, 80, 60], glasses: true, hair_style: "bun" },
  jens: { hair: [200, 110, 50], skin: SKIN[0], shirt: [70, 110, 160], pants: [70, 70, 90], apron: true, beard: [200, 110, 50], hat: "kerchief", hat_color: [60, 90, 150] },
  heidi: { hair: [240, 210, 120], skin: SKIN[0], shirt: [250, 230, 140], dress: true, dress_color: [240, 200, 70], apron: true, hat: "kerchief", hat_color: [245, 245, 240], hair_style: "long" },
  mira: { hair: [40, 30, 30], skin: SKIN[2], shirt: [120, 190, 100], dress: true, dress_color: [90, 160, 80], hat: "kerchief", hat_color: [230, 120, 60], hair_style: "long" },
  nein: { hair: [50, 45, 50], skin: SKIN[0], shirt: [130, 130, 140], pants: [80, 80, 90], glasses: true },
  zeiger: { hair: [150, 120, 100], skin: SKIN[1], shirt: [150, 100, 70], dress: true, dress_color: [130, 90, 60], apron: true, glasses: true, hair_style: "bun" },
  ole: { hair: [235, 235, 240], skin: SKIN[1], shirt: [40, 60, 110], pants: [40, 60, 110], beard: [235, 235, 240], hat: "beret", hat_color: [30, 40, 80] },
  wirrwarr: { hair: [90, 60, 140], skin: [150, 200, 110], shirt: [120, 70, 150], pants: [90, 50, 110], hat: "hood", hat_color: [150, 80, 170], eye: [250, 220, 60] },
});

// new word pictures; returns null for names that part 1 already draws
function iconPS2(name) {
  const s = new PS(16, 16);
  const Y = [250, 210, 70], R_ = [225, 70, 80], B = [70, 130, 230], G = [80, 180, 100], Wt = [245, 245, 245], D = [40, 34, 50], sk = SKIN[0], Br = [150, 100, 60];
  const R = (x, y, w, h, c) => s.rect(x, y, w, h, c), P = (x, y, c) => s.set(x, y, c), L = (a, b, c, d, col, w) => s.line(a, b, c, d, col, w);
  const head = (x, y, c) => { s.circle(x, y, 2, sk); R(x - 2, y + 3, 5, 6, c); };
  switch (name) {
    case "one": R(7, 2, 3, 12, Y); R(5, 4, 2, 2, Y); R(5, 13, 7, 2, Y); break;
    case "plus": R(7, 2, 3, 12, Y); R(2, 7, 12, 3, Y); break;
    case "many": for (const [x, y] of [[4, 11], [8, 11], [12, 11], [6, 7], [10, 7], [8, 3]]) s.circle(x, y, 2, R_); break;
    case "pear": s.circle(8, 11, 4, [200, 200, 70]); s.circle(8, 6, 3, [200, 200, 70]); R(8, 1, 1, 3, Br); R(9, 2, 3, 2, G); break;
    case "egg": s.ellipse(4, 3, 8, 11, [245, 235, 215]); P(6, 5, Wt); break;
    case "basket": R(2, 8, 12, 6, Br); for (let x = 3; x < 14; x += 2) R(x, 9, 1, 4, [190, 140, 80]); s.arc(3, 2, 10, 12, 0, Math.PI, Br, 2); break;
    case "he": head(8, 4, B); L(13, 2, 13, 6, Y); P(13, 1, Y); break;
    case "she": head(8, 4, R_); R(5, 2, 2, 6, [140, 90, 50]); R(10, 2, 2, 6, [140, 90, 50]); L(13, 2, 13, 6, Y); break;
    case "note": R(5, 3, 2, 9, D); R(11, 2, 2, 9, D); R(5, 2, 8, 2, D); s.circle(4, 12, 2, D); s.circle(10, 11, 2, D); break;
    case "dice": R(3, 3, 10, 10, Wt); for (const [x, y] of [[5, 5], [10, 5], [7, 8], [5, 11], [10, 11]]) P(x, y, D); break;
    case "dance": s.circle(8, 3, 2, sk); L(8, 5, 8, 10, R_, 2); L(8, 7, 3, 4, sk); L(8, 7, 13, 5, sk); L(8, 10, 4, 15, D, 2); L(8, 10, 12, 13, D, 2); break;
    case "laugh": s.circle(8, 8, 6, Y); s.arc(4, 4, 8, 8, Math.PI, Math.PI * 2, D, 2); P(6, 6, D); P(10, 6, D); break;
    case "we": head(4, 4, B); head(8, 5, G); head(12, 4, R_); break;
    case "youpl": head(5, 5, G); head(11, 5, R_); L(1, 1, 3, 3, Y); L(15, 1, 13, 3, Y); break;
    case "they": head(5, 6, [150, 150, 170]); head(11, 6, [150, 150, 170]); L(1, 14, 15, 14, D); break;
    case "hold": s.ellipse(3, 9, 10, 5, sk); R(5, 3, 6, 6, R_); R(7, 3, 2, 6, Y); break;
    case "sleepy": s.circle(8, 9, 5, sk); L(5, 9, 7, 9, D); L(9, 9, 11, 9, D); for (const [x, y] of [[11, 1], [13, 3]]) { L(x, y, x + 2, y, B); L(x + 2, y, x, y + 2, B); L(x, y + 2, x + 2, y + 2, B); } break;
    case "hunger": s.ellipse(1, 8, 14, 6, Wt); s.ellipse(3, 9, 10, 4, [220, 220, 220]); L(3, 2, 6, 5, R_); L(6, 2, 3, 5, R_); break;
    case "how": s.arc(2, 1, 6, 6, -Math.PI / 2, Math.PI, Y, 2); R(4, 7, 2, 2, Y); R(4, 10, 2, 2, Y); s.circle(12, 8, 3, sk); L(9, 12, 15, 12, B, 2); break;
    case "nametag": R(2, 4, 12, 9, Wt); R(2, 4, 12, 3, R_); for (const x of [4, 6, 8, 10]) R(x, 9, 1, 2, D); break;
    case "from": R(1, 7, 6, 6, [232, 214, 180]); s.polygon([[0, 7], [4, 3], [8, 7]], R_); L(9, 10, 15, 10, Y, 2); s.polygon([[15, 10], [12, 7], [12, 13]], Y); break;
    case "arrive": s.circle(12, 4, 2, sk); R(10, 7, 5, 6, B); L(1, 10, 8, 10, Y, 2); s.polygon([[9, 10], [6, 7], [6, 13]], Y); break;
    case "out": R(1, 4, 8, 9, Br); R(2, 5, 6, 7, [190, 140, 80]); L(6, 8, 14, 8, Y, 2); s.polygon([[15, 8], [12, 5], [12, 11]], Y); break;
    case "pin": s.circle(8, 6, 4, R_); s.polygon([[5, 8], [11, 8], [8, 15]], R_); s.circle(8, 6, 1, Wt); break;
    case "home": R(3, 8, 10, 7, [232, 214, 180]); s.polygon([[1, 8], [8, 2], [15, 8]], R_); R(7, 11, 3, 4, Br); s.circle(12, 3, 1, Y); break;
    case "what": R(2, 7, 9, 7, Br); R(3, 8, 7, 5, [190, 140, 80]); s.arc(9, 0, 6, 6, -Math.PI / 2, Math.PI, Y, 2); R(11, 6, 2, 2, Y); break;
    case "town": for (const [x, h, c] of [[1, 7, R_], [6, 11, B], [11, 8, G]]) { R(x, 16 - h, 4, h, [232, 214, 180]); R(x, 16 - h - 2, 4, 2, c); } R(7, 1, 2, 4, D); break;
    case "gate": R(1, 2, 3, 14, [130, 120, 120]); R(12, 2, 3, 14, [130, 120, 120]); s.arc(1, 1, 14, 10, 0, Math.PI, [130, 120, 120], 3); for (const x of [5, 8, 11]) R(x, 6, 1, 10, D); break;
    case "stall": R(2, 8, 12, 7, Br); for (let x = 1; x < 15; x += 4) { R(x, 3, 2, 4, R_); R(x + 2, 3, 2, 4, Wt); } R(2, 7, 1, 8, D); R(13, 7, 1, 8, D); break;
    case "fish": s.ellipse(2, 5, 10, 6, [150, 180, 200]); s.polygon([[11, 8], [15, 4], [15, 12]], [120, 150, 180]); P(4, 7, D); break;
    case "cheese": s.polygon([[1, 12], [15, 12], [15, 6], [3, 8]], Y); R(1, 12, 14, 3, [220, 180, 50]); for (const [x, y] of [[6, 10], [11, 9], [9, 13]]) P(x, y, [200, 160, 40]); break;
    case "wish": s.circle(6, 9, 4, sk); L(9, 6, 14, 2, Y, 2); P(14, 1, Y); P(15, 2, Y); break;
    case "coin": s.circle(8, 8, 6, Y); s.circle(8, 8, 6, [200, 160, 40], 1); R(7, 4, 2, 8, [200, 160, 40]); break;
    case "price": s.polygon([[1, 8], [6, 2], [15, 2], [15, 14], [6, 14]], Wt); P(5, 8, D); R(8, 6, 1, 5, R_); R(10, 6, 1, 5, R_); R(12, 6, 1, 5, R_); break;
    case "none": s.circle(8, 8, 6, R_, 2); L(4, 12, 12, 4, R_, 2); break;
    case "ball": s.circle(8, 8, 6, R_); s.arc(2, 4, 12, 8, 0, Math.PI, Wt, 1); P(6, 5, Wt); break;
    case "hat": R(2, 11, 12, 2, D); R(4, 4, 8, 7, D); R(4, 9, 8, 1, R_); break;
    case "bag": R(2, 6, 12, 9, B); s.arc(4, 1, 8, 10, 0, Math.PI, [50, 90, 170], 2); R(7, 8, 2, 2, Y); break;
    case "book": R(2, 3, 12, 11, [150, 60, 70]); R(3, 4, 10, 9, [245, 240, 225]); R(7, 3, 2, 11, [150, 60, 70]); break;
    case "magnify": s.circle(6, 6, 4, [180, 220, 255]); s.circle(6, 6, 4, D, 1); L(9, 9, 14, 14, Br, 3); break;
    case "found": s.circle(8, 8, 6, G); s.lines([[5, 8], [7, 11], [11, 5]], Wt, 2); break;
    case "clock": s.circle(8, 8, 7, Wt); s.circle(8, 8, 7, D, 1); L(8, 8, 8, 3, D, 2); L(8, 8, 11, 9, D, 2); break;
    case "sun": s.circle(8, 8, 4, Y); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; L(8 + Math.round(Math.cos(t) * 6), 8 + Math.round(Math.sin(t) * 6), 8 + Math.round(Math.cos(t) * 7), 8 + Math.round(Math.sin(t) * 7), Y); } break;
    case "sunrise": s.arc(3, 6, 10, 10, 0, Math.PI, Y, 3); R(0, 11, 16, 2, B); L(13, 2, 15, 4, D); L(15, 4, 13, 6, D); break;
    case "now": s.polygon([[9, 1], [3, 9], [8, 9], [6, 15], [13, 6], [8, 6]], Y); break;
    case "when": s.circle(7, 9, 5, Wt); L(7, 9, 7, 6, D); L(7, 9, 9, 10, D); s.arc(10, 0, 5, 5, -Math.PI / 2, Math.PI, Y, 1); P(12, 6, Y); break;
    case "bell": s.polygon([[4, 12], [12, 12], [10, 4], [6, 4]], Y); R(3, 12, 10, 2, [220, 180, 50]); R(7, 2, 2, 2, Br); R(7, 14, 2, 2, Br); break;
    case "strong": s.ellipse(2, 6, 9, 6, sk); s.circle(10, 6, 3, sk); R(1, 9, 4, 6, sk); L(13, 2, 15, 0, Y); break;
    case "want": s.circle(5, 6, 3, R_); s.circle(11, 6, 3, R_); s.polygon([[2, 7], [14, 7], [8, 14]], R_); L(1, 15, 7, 9, Y); break;
    case "must": R(7, 2, 3, 9, R_); R(7, 13, 3, 3, R_); break;
    case "swim": s.circle(5, 6, 2, sk); L(7, 7, 12, 5, sk, 2); for (const y of [10, 13]) for (let x = 0; x < 16; x += 4) { P(x, y, B); P(x + 1, y - 1, B); P(x + 2, y, B); } break;
    case "wheel": s.circle(8, 8, 6, Br, 2); L(8, 2, 8, 14, Br); L(2, 8, 14, 8, Br); L(4, 4, 12, 12, Br); L(12, 4, 4, 12, Br); break;
    case "boat": s.polygon([[1, 9], [15, 9], [12, 14], [4, 14]], Br); R(7, 1, 1, 8, D); s.polygon([[8, 1], [14, 7], [8, 7]], Wt); break;
    case "island": R(0, 12, 16, 4, B); s.ellipse(2, 9, 12, 5, [226, 206, 150]); R(8, 3, 2, 7, Br); s.circle(9, 3, 3, G); break;
    case "mess": s.lines([[2, 3], [13, 5], [3, 8], [14, 10], [2, 13], [10, 14]], [150, 80, 170], 2); break;
    case "all": for (const [x, c] of [[2, B], [6, G], [10, R_], [14, Y]]) { s.circle(x, 5, 2, sk); R(x - 1, 8, 3, 7, c); } break;
    default: return null;
  }
  return s;
}

// bigger props of the town
function prop2PS(kind) {
  let s;
  const Br = [130, 88, 54], Wd = [170, 120, 74];
  const stall = (c1, c2, goods) => {
    s = new PS(48, 40);
    s.rect(4, 10, 2, 28, Br); s.rect(42, 10, 2, 28, Br);
    for (let x = 0; x < 48; x += 8) { s.rect(x, 4, 4, 9, c1); s.rect(x + 4, 4, 4, 9, c2); }
    for (let x = 0; x < 48; x += 4) s.rect(x, 13, 3, 2, x % 8 ? c2 : c1);
    s.rect(2, 26, 44, 13, Wd); s.rect(2, 26, 44, 2, Br);
    goods();
  };
  if (kind === "stall_fish") stall([60, 110, 190], [240, 240, 240], () => { for (let i = 0; i < 5; i++) { s.ellipse(5 + i * 8, 20 + (i % 2), 8, 4, [150, 180, 200]); s.set(6 + i * 8, 21 + (i % 2), [40, 34, 50]); } });
  else if (kind === "stall_cheese") stall([240, 200, 60], [240, 240, 240], () => { for (let i = 0; i < 4; i++) { s.ellipse(4 + i * 10, 19, 9, 7, [250, 210, 80]); s.rect(5 + i * 10, 22, 7, 2, [220, 180, 50]); } });
  else if (kind === "stall_fruit") stall([90, 170, 80], [240, 240, 240], () => { for (let i = 0; i < 9; i++) s.circle(6 + i * 4.5, 22 - (i % 2) * 2, 2, i % 3 ? [220, 50, 50] : [200, 200, 70]); });
  else if (kind === "nest") {
    s = new PS(20, 12); s.ellipse(0, 4, 20, 8, [170, 130, 70]); for (let x = 1; x < 19; x += 3) s.rect(x, 6, 2, 1, [130, 95, 50]);
    for (const x of [4, 9, 13]) s.ellipse(x, 1, 5, 6, [245, 235, 215]);
  } else if (kind === "basket") { s = new PS(18, 14); s.rect(1, 6, 16, 8, Br); for (let x = 2; x < 17; x += 3) s.rect(x, 7, 1, 6, [190, 140, 80]); s.arc(2, 0, 14, 12, 0, Math.PI, Br, 2); }
  else if (kind === "basket_full") {
    s = prop2PS("basket"); for (const [x, c] of [[4, [220, 50, 50]], [8, [200, 200, 70]], [12, [220, 50, 50]]]) s.circle(x, 6, 2, c);
  } else if (kind === "city_gate") {
    s = new PS(96, 72); const st = [150, 140, 140], dk = [110, 102, 104];
    s.rect(0, 12, 30, 60, st); s.rect(66, 12, 30, 60, st);
    for (let x = 0; x < 96; x += 8) s.rect(x, 6, 5, 7, st);
    s.rect(0, 12, 96, 16, st); s.arc(28, 22, 40, 44, Math.PI, Math.PI * 2, st, 0);
    for (let y = 16; y < 72; y += 8) for (let x = (y / 8) % 2 ? 0 : 4; x < 96; x += 10) if (x < 30 || x > 64) s.rect(x, y, 8, 1, dk);
    s.rect(43, 14, 10, 8, [200, 60, 60]); s.rect(46, 15, 4, 6, [250, 210, 70]);
  } else if (kind === "gate_bars") { s = new PS(36, 46); for (let x = 1; x < 36; x += 5) s.rect(x, 0, 2, 46, [70, 64, 70]); s.rect(0, 8, 36, 2, [70, 64, 70]); s.rect(0, 30, 36, 2, [70, 64, 70]); }
  else if (kind === "clocktower") {
    s = new PS(64, 140); const st = [196, 170, 134], dk = [150, 126, 96];
    s.rect(8, 30, 48, 110, st); s.polygon([[4, 32], [32, 0], [60, 32]], [180, 70, 60]);
    for (let y = 40; y < 140; y += 10) s.rect(8, y, 48, 1, dk);
    s.circle(32, 54, 14, [245, 240, 225]); s.circle(32, 54, 14, [60, 50, 50], 1);
    for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6; s.set(32 + Math.round(Math.cos(t) * 11), 54 + Math.round(Math.sin(t) * 11), [60, 50, 50]); }
    s.line(32, 54, 32, 44, [40, 34, 50], 2); s.line(32, 54, 39, 58, [40, 34, 50], 2);
    s.rect(24, 112, 16, 28, [110, 70, 45]); s.arc(24, 104, 16, 16, Math.PI, Math.PI * 2, [110, 70, 45], 0);
    s.rect(14, 80, 8, 12, [90, 130, 190]); s.rect(42, 80, 8, 12, [90, 130, 190]);
  } else if (kind === "counter") { s = new PS(64, 28); s.rect(0, 8, 64, 20, Wd); s.rect(0, 6, 64, 4, Br); s.rect(28, 0, 8, 7, [245, 240, 225]); s.rect(30, 2, 4, 1, [40, 34, 50]); }
  else if (kind === "boat") {
    s = new PS(52, 34); s.polygon([[0, 20], [52, 20], [44, 33], [8, 33]], Br); s.rect(4, 20, 44, 2, [100, 66, 40]);
    s.rect(25, 0, 2, 20, [90, 70, 50]); s.polygon([[27, 1], [46, 17], [27, 17]], [245, 245, 240]); s.polygon([[25, 3], [10, 17], [25, 17]], [230, 220, 200]);
  } else if (kind === "gear") { s = new PS(16, 16); s.circle(8, 8, 5, [200, 170, 80]); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; s.rect(7 + Math.round(Math.cos(t) * 6), 7 + Math.round(Math.sin(t) * 6), 2, 2, [200, 170, 80]); } s.circle(8, 8, 2, [90, 70, 40]); }
  else if (kind === "bigbell") { s = new PS(30, 30); s.polygon([[4, 24], [26, 24], [22, 6], [8, 6]], [230, 190, 70]); s.rect(2, 24, 26, 4, [200, 160, 50]); s.rect(13, 1, 4, 6, [120, 90, 60]); s.rect(13, 27, 4, 3, [120, 90, 60]); }
  else if (kind === "bench") { s = new PS(32, 16); s.rect(0, 4, 32, 3, Wd); s.rect(0, 9, 32, 3, Wd); s.rect(2, 12, 2, 4, Br); s.rect(28, 12, 2, 4, Br); }
  else if (kind === "lamp") { s = new PS(10, 40); s.rect(4, 8, 2, 32, [60, 56, 70]); s.rect(1, 2, 8, 7, [60, 56, 70]); s.rect(2, 3, 6, 5, [250, 220, 120]); s.rect(1, 38, 8, 2, [60, 56, 70]); }
  else if (kind === "cogs") { s = new PS(40, 40); for (const [cx, cy, r] of [[12, 12, 9], [28, 26, 11], [10, 32, 6]]) { s.circle(cx, cy, r, [150, 130, 90]); s.circle(cx, cy, r, [110, 90, 60], 2); s.circle(cx, cy, 2, [70, 56, 40]); } }
  else if (kind === "crate") { s = new PS(18, 16); s.rect(0, 2, 18, 14, Wd); s.rect(0, 2, 18, 2, Br); s.line(0, 4, 17, 15, Br); }
  else if (kind === "rope") { s = new PS(16, 10); s.ellipse(1, 2, 14, 7, [200, 170, 110]); s.ellipse(4, 4, 8, 3, [160, 130, 80]); }
  else return null;
  return outline(s);
}
const PROPS2 = ["stall_fish", "stall_cheese", "stall_fruit", "nest", "basket", "basket_full", "city_gate", "gate_bars", "clocktower", "counter", "boat", "gear", "bigbell", "bench", "lamp", "cogs", "crate", "rope"];
function buildArt2(art) {
  for (const k of PROPS2) art.add(k, upPS(prop2PS(k)));
  // word things that also lie around as props (lost and found, market)
  for (const k of ["ball", "hat", "bag", "book", "fish", "cheese", "pear", "egg", "clock", "coin"]) art.add("it_" + k, upPS(outline(iconPS(k))));
  art.add("peartree", upPS(pearTreePS()));
  const bb = iconPS("ball");
  for (let i = 0; i < bb.d.length; i += 4) if (bb.d[i] === 225 && bb.d[i + 1] === 70) { bb.d[i] = 70; bb.d[i + 1] = 130; bb.d[i + 2] = 230; }
  art.add("it_ball_blue", upPS(outline(bb)));
  for (const [nm, roof, wall] of [["townhouse1", [70, 110, 170], [240, 228, 200]], ["townhouse2", [190, 120, 60], [236, 220, 190]], ["townhouse3", [120, 90, 150], [230, 225, 215]], ["fundbuero", [90, 130, 90], [236, 226, 200]]])
    art.add(nm, upPS(housePS(nm === "fundbuero" ? 5 : 4, roof, wall)));
}
function pearTreePS() {
  const s = treePS("tree", 5, false);
  for (const [x, y] of [[10, 14], [20, 9], [23, 18], [15, 20], [14, 11]]) { s.rect(x, y, 2, 3, [200, 200, 70]); }
  return s;
}
