// ============================================================================
// locations (Wortwald 3): the village again, then the road to the town and the town itself.
//   the hero's flat → the quarter (Hauptstraße, Gartenstraße) → post office → café → park
// Exits: {x0,y0,x1,y1, to, at:[tx,ty], dir, cond:{flag, msg}}
// ============================================================================
function borderTrees(w, r, gaps, kind) {
  // trees around the edge of a map, leaving gaps (list of [side, from, to])
  const free = (side, i) => gaps.some(([s, a, b]) => s === side && i >= a && i <= b);
  for (let x = 0; x < w.w; x += 2) {
    if (!free("top", x) && !free("top", x + 1)) w.tree(x, 0, kind);
    if (!free("bottom", x) && !free("bottom", x + 1)) w.tree(x, w.h - 1, kind);
  }
  for (let y = 2; y < w.h - 1; y += 2) {
    if (!free("left", y) && !free("left", y + 1)) w.tree(0, y, kind);
    if (!free("right", y) && !free("right", y + 1)) w.tree(w.w - 1, y, kind);
  }
  // keep the edges closed between the trees
  for (let x = 0; x < w.w; x++) {
    if (!free("top", x)) w.foot.add(World.k(x, 0));
    if (!free("bottom", x)) w.foot.add(World.k(x, w.h - 1));
  }
  for (let y = 0; y < w.h; y++) {
    if (!free("left", y)) w.foot.add(World.k(0, y));
    if (!free("right", y)) w.foot.add(World.k(w.w - 1, y));
  }
}
function scatter(w, r, n, img, okTiles, area, opts) {
  for (let i = 0; i < n; i++) {
    const x = r.randint(area[0], area[2]), y = r.randint(area[1], area[3]);
    if (okTiles.includes(w.tiles[y][x]) && !w.foot.has(World.k(x, y))) w.add(new Prop(`${img}${i}_${x}_${y}`, img, x, y, Object.assign({ solid: false, layer: -1 }, opts || {})));
  }
}
function grassBase(w, r) { for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) w.tiles[y][x] = r() < 0.3 ? "G" : "g"; }

const LOCATIONS = {
  // ---------------------------------------------------------------- the hero's flat, Hauptstraße 17
  flat: {
    w: 18, h: 12, music: "house", title: "Моя квартира", group: "home", base: "b",
    build(w, r) {
      w.indoor = true;
      w.fill(0, 0, 17, 2, "k"); w.fill(0, 0, 0, 11, "k"); w.fill(17, 0, 17, 11, "k"); w.fill(0, 11, 17, 11, "k");
      w.set(8, 11, "b"); w.set(9, 11, "b");
      const A = p => w.add(p);
      A(new Prop("bed", "bed", 3, 4, { w: 2, foot: [[2, 3], [3, 3], [2, 4], [3, 4]] }));
      A(new Prop("window1", "window", 7, 2, { solid: false, layer: -1 })); A(new Prop("window2", "window", 12, 2, { solid: false, layer: -1 }));
      A(new Prop("table", "table", 11, 6, { w: 2 }));
      A(new Prop("shelf", "shelf", 15, 3));
      A(new Prop("rug", "rug", 9, 8, { solid: false, layer: -1 }));
      A(new Prop("doormat", "doormat", 8, 10, { solid: false, layer: -1, anchorX: 9 }));
      w.exit(8, 11, 9, 11, "viertel", [38, 10], "down", null);
    },
  },
  // ---------------------------------------------------------------- the quarter: Hauptstraße (top) and Gartenstraße (bottom)
  viertel: {
    w: 46, h: 28, music: "village", title: "Наш квартал", group: "town",
    build(w, r) {
      grassBase(w, r);
      w.fill(0, 9, 45, 10, "z"); w.fill(0, 21, 45, 22, "z"); w.fill(43, 9, 44, 22, "z"); w.fill(0, 9, 1, 22, "z");
      borderTrees(w, r, [["right", 21, 22]]);
      for (let x = 0; x < 46; x++) { w.foot.delete(World.k(x, 0)); }
      const A = p => w.add(p);
      // Hauptstraße: 1 3 5 Post(9) 11 Café(15) 17
      const H = [["1", "house_a", 2, 4], ["3", "house_b", 7, 4], ["5", "house_c", 12, 4], ["9", "post_office", 17, 5], ["11", "house_d", 23, 4], ["15", "cafe_house", 29, 5], ["17", "home17", 36, 4]];
      for (const [nr, img, x, wd] of H) {
        const p = A(new Prop("h_haupt_" + nr, img, x, 8, { w: wd, foot: Array.from({ length: wd }, (_, i) => [[x + i, 6], [x + i, 7], [x + i, 8]]).flat(), reach: 56 }));
        p.label = nr; p.labelDy = 30; p.street = "Hauptstraße"; p.nr = +nr;
      }
      // Gartenstraße: 1 2 3 4 5 6
      const G = [["1", "house_c", 3, 4], ["2", "house_a", 9, 4], ["3", "house_d", 15, 4], ["4", "house_b", 21, 4], ["5", "house_a", 27, 4], ["6", "house_c", 33, 4]];
      for (const [nr, img, x, wd] of G) {
        const p = A(new Prop("h_garten_" + nr, img, x, 20, { w: wd, foot: Array.from({ length: wd }, (_, i) => [[x + i, 18], [x + i, 19], [x + i, 20]]).flat(), reach: 56 }));
        p.label = nr; p.labelDy = 30; p.street = "Gartenstraße"; p.nr = +nr;
      }
      const s1 = A(new Prop("sign_haupt", "streetsign", 1, 11, { reach: 40 })); s1.label = "Hauptstraße"; s1.labelStyle = "street"; s1.labelDy = 4;
      const s2 = A(new Prop("sign_garten", "streetsign", 1, 23, { reach: 40 })); s2.label = "Gartenstraße"; s2.labelStyle = "street"; s2.labelDy = 4;
      A(new Prop("mailbox", "mailbox", 22, 11));
      for (const [x, y] of [[6, 12], [27, 12], [40, 12], [8, 24], [24, 24], [38, 25]]) A(new Prop("lamp" + x + y, "lamp", x, y));
      A(new Prop("bench1", "bench", 14, 13, { w: 2 })); A(new Prop("bench2", "bench", 18, 25, { w: 2 }));
      for (const [x, y] of [[33, 14], [10, 15], [20, 16], [3, 16], [30, 26], [13, 26]]) w.tree(x, y);
      scatter(w, r, 40, "flower", "gG", [2, 12, 42, 26]);
      w.exit(45, 21, 45, 22, "park", [1, 11], "right", { flag: "park_open", msg: "Там парк. Туда мы ещё сходим." });
    },
  },
  // ---------------------------------------------------------------- the post office
  post: {
    w: 22, h: 14, music: "house", title: "Почта", group: "town", base: "b",
    build(w, r) {
      w.indoor = true;
      w.fill(0, 0, 21, 2, "k"); w.fill(0, 0, 0, 13, "k"); w.fill(21, 0, 21, 13, "k"); w.fill(0, 13, 21, 13, "k");
      w.set(10, 13, "b"); w.set(11, 13, "b");
      const A = p => w.add(p);
      A(new Prop("counter", "counter", 8, 6, { w: 4, foot: [[8, 6], [9, 6], [10, 6], [11, 6]] }));
      A(new Prop("worldmap", "worldmap", 4, 2, { w: 3, solid: false, layer: -1, reach: 60 }));
      A(new Prop("photo", "photo", 15, 2, { solid: false, layer: -1, reach: 60 }));
      A(new Prop("letters", "letters", 18, 8, { reach: 40 }));
      A(new Prop("shelf1", "shelf", 17, 3)); A(new Prop("shelf2", "shelf", 19, 3));
      A(new Prop("rug", "rug", 10, 10, { solid: false, layer: -1 }));
      A(new Prop("doormat", "doormat", 10, 12, { solid: false, layer: -1, anchorX: 11 }));
      w.exit(10, 13, 11, 13, "viertel", [19, 10], "down", null);
    },
  },
  // ---------------------------------------------------------------- Theo's café
  cafe: {
    w: 26, h: 16, music: "festival", title: "Кафе Тео", group: "town", base: "b",
    build(w, r) {
      w.indoor = true;
      w.fill(0, 0, 25, 2, "k"); w.fill(0, 0, 0, 15, "k"); w.fill(25, 0, 25, 15, "k"); w.fill(0, 15, 25, 15, "k");
      w.set(12, 15, "b"); w.set(13, 15, "b");
      const A = p => w.add(p);
      A(new Prop("piano", "piano", 4, 5, { w: 3, reach: 50 }));
      A(new Prop("stage", "rug", 12, 5, { solid: false, layer: -1 }));
      A(new Prop("stove", "stove", 21, 4, { reach: 46 }));
      for (const [x, y] of [[6, 10], [12, 10], [18, 10], [9, 13], [16, 13]]) A(new Prop("table" + x + y, "table", x, y, { w: 2 }));
      A(new Prop("window1", "window", 9, 2, { solid: false, layer: -1 })); A(new Prop("window2", "window", 16, 2, { solid: false, layer: -1 }));
      A(new Prop("doormat", "doormat", 12, 14, { solid: false, layer: -1, anchorX: 13 }));
      w.exit(12, 15, 13, 15, "viertel", [31, 10], "down", null);
    },
  },
  // ---------------------------------------------------------------- the park: lake, sports field
  park: {
    w: 34, h: 22, music: "field", title: "Парк", group: "town",
    build(w, r) {
      grassBase(w, r);
      w.fill(0, 10, 33, 11, "p");
      for (let y = 2; y < 9; y++) for (let x = 3; x < 16; x++) { const dx = (x - 9.5) / 6.5, dy = (y - 5) / 3.6; if (dx * dx + dy * dy < 1) w.set(x, y, "w"); }
      borderTrees(w, r, [["left", 10, 11]]);
      const A = p => w.add(p);
      A(new Prop("goal1", "goal", 22, 5, { w: 3 })); A(new Prop("goal2", "goal", 29, 5, { w: 3 }));
      A(new Prop("lounger", "lounger", 17, 8, { w: 2 }));
      A(new Prop("bench1", "bench", 8, 14, { w: 2 })); A(new Prop("bench2", "bench", 24, 14, { w: 2 }));
      for (const [x, y] of [[4, 17], [14, 18], [28, 18], [19, 15]]) w.tree(x, y);
      scatter(w, r, 30, "flower", "gG", [2, 12, 31, 20]);
      w.exit(0, 10, 0, 11, "viertel", [44, 21], "left", null);
    },
  },
};
