// Dates: whole calendar days, from the tested helpers.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {   // NaN when there is no date
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY)).replace(",", "");
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const P = (light, dark) => ({ light, dark });
// The sky says the state: blue is calm, gold is today, coral needs a look.
const SKY = { calm: [P("#CBE6FF", "#131C38"), P("#17233F", "#F3F6FF"), P("#17233FC9", "#F3F6FFBF")], today: [P("#FFC93C", "#3A2704"), P("#2A1C00", "#FFEBBD"), P("#2A1C00D1", "#FFEBBDC7")], needs: [P("#FFC4B4", "#43160F"), P("#46130A", "#FFDED5"), P("#46130AD1", "#FFDED5C7")] };
// The hills on the horizon. They are see-through, so on a tinted Home Screen they stay behind the truck.
const HILLS = { calm: [P("#2BB40033", "#4FD08D33"), P("#005F0033", "#00000333")], today: [P("#05ECFF33", "#76B37233"), P("#00623733", "#00000333")], needs: [P("#8C4C2D33", "#7A574B33"), P("#7A0C0033", "#00000333")] };
const PAPER = P("#FFFFFF", "#0E1425"), INK = P("#17233F", "#EFF3FD"), SOFT = P("#59647F", "#A5B0CB"), ROAD = P("#17233F", "#050813"), DASH = P("#FFFFFF", "#AEBBDC"), LATE = P("#B0321A", "#FF9F88");
const SUN = "#FFB81C", CAB = "#FF9D12", WHITE = P("#FFFFFF", SUN), RED = P("#F0603A", CAB), ROOF = "#F0603A", WALL = P("#FFFFFF", "#DFE5F5"), KRAFT = P("#ECCEA6", "#B98D5B"), STAMP = P("#6A4319", "#3A230A"), LAMP = "#FFD25E";
// The whole widget is 1 Link to the parcels app.
const APP = "APP_LINK";
const OLD = 5 * 3600000, AT = [0, 0.3, 0.6, 0.92];
const KIND = { teeth: "tooth", bag: "handbag", jewellery: "sparkle", beauty: "hand-soap", shoes: "sneaker", clothes: "t-shirt", watch: "watch", glasses: "sunglasses", health: "first-aid-kit", kitchen: "cooking-pot", furniture: "couch", home: "lamp", cleaning: "spray-bottle", audio: "headphones", phone: "device-mobile", computer: "laptop", camera: "camera", electronics: "plug", books: "book-open", stationery: "pencil-simple", games: "game-controller", toys: "puzzle-piece", baby: "baby-carriage", pets: "paw-print", coffee: "coffee", food: "cookie", plants: "potted-plant", sport: "barbell", gift: "gift", tools: "wrench", documents: "envelope-simple", other: "package" };
const text = v => (typeof v === "string" ? v.trim() : ""), list = v => (Array.isArray(v) ? v : []), low = s => (s ? s[0].toLowerCase() + s.slice(1) : s);
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, lineLimit: 1, ...o });

// What a parcel means today. A due date that comes turns it into "today", one that passes into "needs".
const RANK = { today: 0, needs: 1, next: 2 }, WHY = { missing: "Missing", problem: "Problem", stuck: "Stuck" };
const read = (ctx, p) => {
  const day = p.day ? dayOf(p.day, ctx.timeZone) : NaN, n = day - dayOf(ctx.now, ctx.timeZone), late = n < 0 && p.why !== "missing";
  const mood = p.state === "needs" || late ? "needs" : p.state === "today" || (n === 0 && p.state === "way") ? "today" : "next";
  const big = mood === "today" ? "Today" : mood === "needs" ? (late ? "Late" : WHY[p.why] || "Check it") : n === 0 ? "Due today" : n === 1 ? "Tomorrow" : n > 1 ? n + " days" : p.state === "prep" ? "Ordered" : "Coming";
  const date = isNaN(day) ? "" : sayDay(day, ctx.locale), line = mood === "needs" && late && p.state !== "needs" ? "Was due " + date : p.line;
  return { ...p, day, n, mood, big, line, long: mood === "next" && date ? date + ", " + low(line) : line };
};
const parcels = ctx => ctx.state.items.map(p => read(ctx, p)).sort((a, b) => RANK[a.mood] - RANK[b.mood] || (a.day || 1e9) - (b.day || 1e9) || b.step - a.step);

// The drawings, each in the points of its own sheet.
const on = (w, h, d) => d.map(([c, ...v]) => (c === "A" ? ["A", v[0] / w, v[1] / h, v[2] / Math.min(w, h), v[3], v[4]] : [c, ...v.map((x, i) => x / (i % 2 ? h : w))]));
const slab = (x, y, w, h, r) => [["M", x + r, y], ["L", x + w - r, y], ["Q", x + w, y, x + w, y + r], ["L", x + w, y + h - r], ["Q", x + w, y + h, x + w - r, y + h], ["L", x + r, y + h], ["Q", x, y + h, x, y + h - r], ["L", x, y + r], ["Q", x, y, x + r, y], ["Z"]];
const hole = (x, y, w, h, r) => [["M", x + r, y], ["Q", x, y, x, y + r], ["L", x, y + h - r], ["Q", x, y + h, x + r, y + h], ["L", x + w - r, y + h], ["Q", x + w, y + h, x + w, y + h - r], ["L", x + w, y + r], ["Q", x + w, y, x + w - r, y], ["Z"]];
const TRUCK = on(128, 88, [...slab(0, 4, 92, 73, 11), ...hole(7, 11, 78, 50, 6)]);
const FRONT = on(128, 88, [["M", 94, 26], ["L", 109, 26], ["Q", 118, 26, 120, 33], ["L", 126, 46], ["Q", 127, 48, 127, 53], ["L", 127, 73], ["Q", 127, 77, 123, 77], ["L", 94, 77], ["Z"], ["M", 100, 33], ["L", 100, 49], ["L", 120, 49], ["L", 115, 37], ["Q", 113, 33, 109, 33], ["Z"]]);
const WHEELS = on(128, 88, [["M", 38, 76], ["A", 26, 76, 12, 0, 360], ["Z"], ["M", 116, 76], ["A", 104, 76, 12, 0, 360], ["Z"], ["M", 31, 76], ["A", 26, 76, 5, 360, 0], ["Z"], ["M", 109, 76], ["A", 104, 76, 5, 360, 0], ["Z"]]);
const TOP = on(84, 100, [["M", 4, 50], ["Q", -1, 49, 2, 45], ["L", 37, 8], ["Q", 42, 3, 47, 8], ["L", 82, 45], ["Q", 85, 49, 80, 50], ["Z"]]);
const FAR = on(400, 92, [["M", 0, 44], ["C", 54, 10, 118, 14, 182, 38], ["C", 246, 62, 322, 10, 400, 32], ["L", 400, 92], ["L", 0, 92], ["Z"]]), NEAR = on(400, 92, [["M", 0, 70], ["C", 82, 42, 156, 72, 236, 60], ["C", 316, 48, 346, 48, 400, 58], ["L", 400, 92], ["L", 0, 92], ["Z"]]);
const draw = (d, fill) => Path({ d, fill, ...FULL });
const pin = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const truck = (x, y, h, p, ink) => { const w = h * 128 / 88; return pin(x, y, w, h, draw(TRUCK, p.mood === "today" ? WHITE : SUN), draw(FRONT, p.mood === "today" ? RED : CAB), draw(WHEELS, ROAD), Icon(KIND[p.kind] || "package", { font: h < 56 ? 17 : h < 84 ? 28 : 34, style: "fill", color: ink, width: w * 0.61, height: h * 0.57, offset: { x: w * 0.055, y: h * 0.125 } })); };
const house = (x, y, h) => { const w = h * 0.84, part = (a, b, c, d, fill) => pin(w * a, h * b, w * c, h * d, Rectangle({ fill, ...FULL })); return pin(x, y, w, h, part(0.14, 0.42, 0.72, 0.58, WALL), draw(TOP, ROOF), part(0.42, 0.68, 0.2, 0.32, ROAD), part(0.22, 0.6, 0.13, 0.13, LAMP), part(0.69, 0.6, 0.11, 0.13, LAMP)); };
// The road home: solid behind the truck, dashed ahead. The truck's place is how far the parcel is.
const road = (w, y, rh, th, hh, p, ink) => {
  const hw = hh * 0.84, tw = th * 128 / 88, hx = w - hw - 16, x = p ? 16 + AT[p.step] * (hx - tw - 22) : 0, mid = p ? x + tw / 2 : 0, stroke = { stroke: DASH, lineWidth: 2, height: 2 }, line = [["M", 0, 0.5], ["L", 1, 0.5]];
  const hills = HILLS[p && p.mood !== "next" ? p.mood : "calm"], gh = p ? th * 0.345 - 3.4 : hh * 0.3;   // they end under the window of the truck
  return [pin(0, y - gh, w, gh, draw(FAR, hills[0]), draw(NEAR, hills[1])), pin(0, y, w, rh, Rectangle({ fill: ROAD, ...FULL })), p ? pin(0, y + rh / 2 - 1, mid, 2, Rectangle({ fill: DASH, ...FULL })) : null, pin(mid + 10, y + rh / 2 - 1, w - mid - 26, 2, Path({ d: line, ...stroke, dash: [7, 6], width: w - mid - 26, opacity: 0.55 })), house(hx, y - hh, hh), p ? truck(x, y - th + 3, th, p, ink) : null];
};

const age = (s, font, color) => HStack({ spacing: 4, height: font * 1.2, ...LEFT }, t("Last check:", font, "regular", { color, fixedSize: true }), Text({ date: s.at, style: "relative", font, color, lineLimit: 1, ...LEFT }));
const STEPS = ["Ordered", "Shipped", "On the way", "Out for delivery", "Home"];
// With several parcels the sky says when, and the rows say which.
const sum = all => { const p = all[0], k = all.filter(q => q.mood === p.mood).length, of = k + " of your " + all.length + " parcels"; return p.mood === "today" ? of + (k === 1 ? " is coming" : " are coming") : p.mood === "needs" ? of + (k === 1 ? " needs a look" : " need a look") : p.n > 1 ? "until your next parcel" : p.n === 1 ? "your next parcel comes" : p.n === 0 ? "Your next parcel" : "No delivery dates yet"; };
const picture = ctx => {
  const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, all = parcels(ctx), p = all[0], rest = all.slice(1), here = dayOf(ctx.now, ctx.timeZone);
  const small = f === "small", medium = f === "medium", wide = f === "extraWide", xl = f === "extraLarge", old = s.at > 0 && ctx.now - s.at >= OLD;
  const [sky, ink, soft] = SKY[p && p.mood !== "next" ? p.mood : "calm"], words = { color: ink, ...LEFT }, dim = { color: soft, ...LEFT };
  const big = p ? p.big : s.at ? "All home" : "Parcels", name = p ? p.title : s.at ? "Nothing on the way" : "New orders show here", sub = p ? p.long : s.came[0] ? "Last came " + s.came[0].title : "";
  const hero = (z, o) => t(big, z, "bold", { ...words, minScale: 0.7, accentable: true, contentTransition: "numericText", ...o });
  // The Link holds everything and stands 8 pt inside. The drawing in it starts at the widget's own corner.
  const root = (ground, back, art, ...kids) => ZStack({ align: "topLeading", containerBackground: { linear: [ground, ground] }, tint: ink, color: ink, design: "rounded", lineGap: 2, fullBleed: true, padding: 0, ...FULL }, back,
    Link(APP, { margin: 8 }, ZStack({ align: "topLeading", ...FULL }, ZStack({ align: "topLeading", width: W, height: H, frameAlign: "topLeading", margin: -8 }, art), VStack({ align: "leading", spacing: 0, padding: 12, ...FULL }, kids))));
  if (small) return root(sky, null, road(W, H - 19, 19, 36, p ? 40 : 54, p, ink), hero(old ? 28 : 34), t(name, 13, "semibold", { ...words, lineLimit: 2, padding: { top: 2 } }), old ? t("Not up to date", 13, "regular", { ...dim, padding: { top: 2 } }) : null, Spacer({ minLength: 0 }));
  // Medium reads like a board: the days in one column, the names in the other.
  if (medium) { const line = q => HStack({ spacing: 12, height: 24, ...LEFT }, t(q.big, 15, "bold", { color: ink, width: 116, textAlign: "leading", frameAlign: "leading" }), t(q.title, 15, "regular", { ...dim, minScale: 0.87 }));
    const under = p && p.mood === "next" && p.day ? sayDay(p.day, ctx.locale, { weekday: "long", month: "long", day: "numeric" }) : sub;
    return root(sky, null, road(W, H - 19, 19, [46, 38, 29][Math.min(2, rest.length)], !p ? 66 : [54, 44, 31][Math.min(2, rest.length)], p, ink), HStack({ spacing: 12, align: "top", height: p ? 42 : 72, ...LEFT }, hero(34, { width: 116, maxWidth: undefined, minScale: 0.6 }), VStack({ align: "leading", spacing: 6, padding: { top: 1 }, ...LEFT }, t(name, 15, "semibold", { ...words, minScale: 0.87 }), old ? age(s, 13, soft) : t(under || " ", 13, "regular", { ...dim, lineLimit: p ? 1 : 2, minScale: 0.99 }))),
      VStack({ align: "leading", spacing: 0, padding: { top: 1 }, ...LEFT }, rest.slice(0, rest.length > 2 ? 1 : 2).map(line), rest.length > 2 ? HStack({ height: 24, ...LEFT }, t(rest.length - 1 + " more after that", 15, "regular", dim)) : null), Spacer({ minLength: 0 })); }
  // Large: the road on top, the others under it. The sky takes the room that they leave. With nothing on the way, what came last stands there.
  const h = 48, came = p ? [] : s.came, show = (p ? (rest.length ? all : []) : came).slice(0, wide ? 6 : xl ? 4 : 3), n = show.length, week = p && (xl || wide || !n) ? 96 : 0, steps = xl && p && !n ? 156 : 0;
  const half = wide && n ? W / 2 : W, top = wide || !n ? H : H - 28 - n * h - (xl ? week : 0);
  const end = (q, past) => (!past ? (q.mood === "next" && q.n > 0 ? [q.n, q.n === 1 ? "day" : "days"] : [q.big]) : [partsOf(q.day).n, sayDay(q.day, ctx.locale, { month: "short" })]), late = q => q.mood === "needs";
  const row = (q, past) => { const [a, b] = end(q, past), line = !past ? (q.mood !== "next" || q.n <= 1 || q.step || !q.day ? q.line : q.long) : here - q.day < 2 ? (here === q.day ? "Came today" : "Came yesterday") : "Came " + (here - q.day) + " days ago";
    return HStack({ spacing: 10, height: h, ...LEFT }, Icon(KIND[q.kind] || "package", { font: 20, style: "fill", color: STAMP, width: 36, height: 36, background: KRAFT, cornerRadius: 11 }), VStack({ align: "leading", spacing: 6, ...LEFT }, t(q.title, 15, "semibold", { color: INK, ...LEFT }), t(line, 13, "regular", { color: late(q) ? LATE : SOFT, ...LEFT })),
      b ? VStack({ align: "trailing", spacing: 6 }, t(a, 15, "bold", { color: INK, fixedSize: true }), t(b, 13, "regular", { color: SOFT, fixedSize: true })) : t(a, 13, "bold", { color: late(q) ? LATE : INK, fixedSize: true })); };
  // The next 7 days: a parcel stands on its day.
  const strip = (a, b) => HStack({ spacing: 4, height: week, ...LEFT }, Array.from({ length: 7 }, (_, i) => { const d = here + i, has = all.some(q => q.day === d || (!i && q.mood === "today")), c = has ? "#2A1C00" : a; return VStack({ spacing: 5, maxWidth: "infinity", height: 74, background: has ? SUN : undefined, cornerRadius: 13 }, t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, "regular", { color: has ? c : b }), t(partsOf(d).n, 15, "bold", { color: c }), Icon("package", { font: 17, style: "fill", color: c, hidden: !has })); }));
  // One parcel alone: its journey, step by step.
  const journey = () => VStack({ align: "leading", spacing: 8, height: steps, frameAlign: "topLeading", ...LEFT }, STEPS.map((x, i) => HStack({ spacing: 10, height: 22, ...LEFT }, Icon(i < p.step ? "check-circle" : i === p.step ? "truck" : i === 4 ? "house" : "circle", { font: 17, style: i <= p.step ? "fill" : "regular", color: i <= p.step ? ink : soft }), t(x, 15, i === p.step ? "bold" : "regular", { color: i <= p.step ? ink : soft, ...LEFT }))));
  const free = p && n && !old ? (top - 123 - (wide ? week : 0)) / 1.2 : top - 144 - (wide || !n ? week + steps : 0), th = p ? Math.min((half - 124) / 2.46, free) : 0, hh = p ? th * 1.2 : Math.max(Math.min(half * 0.86 / 0.84, top - 169), Math.min(108, top - 45)), art = road(half, top - 19, 19, th, hh, p, ink);
  const head = VStack({ align: "leading", spacing: 0, height: top - 20 - (wide || !n ? 20 : 0), width: half - 40, frameAlign: "topLeading" }, HStack({ align: "top", spacing: 8, ...LEFT }, hero(48), p && n && all.length > n ? t("+" + (all.length - n) + " more", 13, "semibold", { color: soft, fixedSize: true, padding: { top: 6 } }) : null), t(p && n ? sum(all) : name, 17, "semibold", { ...words, minScale: 0.88, padding: { top: 2 } }), old ? age(s, 15, soft) : p && n ? null : t((n ? "The last ones to come:" : sub) || " ", 15, "regular", { ...dim, minScale: 0.87, padding: { top: 6 } }), week && (wide || !n) ? strip(ink, soft) : null, steps ? journey() : null, Spacer({ minLength: 0 }));
  if (!n) return root(sky, null, art, head);
  const back = pin(0, 0, half, top, Rectangle({ fill: sky, ...FULL }));
  if (wide) return root(PAPER, back, art, HStack({ align: "top", spacing: 40, ...FULL }, head, VStack({ align: "leading", spacing: 0, ...FULL }, show.map(q => row(q, !p)), p && n < 5 && s.came[0] ? [t("Came lately", 15, "semibold", { color: SOFT, padding: { top: 14, bottom: 4 }, ...LEFT }), s.came.slice(0, 5 - n).map(q => row(q, true))] : null, Spacer({ minLength: 0 }))));
  return root(PAPER, back, art, head, xl && week ? strip(INK, SOFT) : null, VStack({ align: "leading", spacing: 0, padding: { top: 8 }, ...LEFT }, show.map(q => row(q, !p))), Spacer({ minLength: 0 }));
};

widget = {
  layout: 2,
  initialState: { at: 0, items: [], came: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    ctx.state.at = isNaN(at) ? 0 : at;
    ctx.state.items = list(d && d.items).filter(p => p && text(p.title)).slice(0, 15).map(p => { const state = ["today", "needs", "way", "prep"].includes(p.state) ? p.state : "way", line = text(p.line);
      return { title: text(p.title), line, day: /^\d{4}-\d{2}-\d{2}$/.test(text(p.day)) ? text(p.day) : "", state, step: [0, 1, 2, 3].includes(p.step) ? p.step : state === "prep" ? 0 : state === "today" ? (/^(out|by|keep)/i.test(line) ? 3 : 2) : 1, kind: text(p.kind), why: text(p.why) }; });
    ctx.state.came = list(d && d.came).filter(p => p && text(p.title) && /^\d{4}-\d{2}-\d{2}$/.test(text(p.day))).slice(0, 4).map(p => ({ title: text(p.title), day: dayOf(text(p.day), ctx.timeZone), kind: text(p.kind) }));
  },
  timeline(ctx) { return [...midnights(ctx.now), { at: ctx.state.at + Math.max(OLD, DAY), state: {} }].sort((a, b) => a.at - b.at); },
  render(ctx) { return picture(ctx); },
  extraWide: ctx => picture(ctx),
  lockScreen: {
    circular: ctx => { const p = parcels(ctx)[0]; return p && p.mood === "next" && p.n > 0 ? VStack({ spacing: 0 }, Text(String(p.n), { font: 28, weight: "bold", design: "rounded", lineLimit: 1, minScale: 0.6 }), Text(p.n === 1 ? "day" : "days", { font: 13, lineLimit: 1 })) : Icon(!p ? "house" : p.mood === "needs" ? "warning" : "truck", { font: 28, style: "fill", label: "My parcels" }); },
    rectangular: ctx => { const p = parcels(ctx)[0]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(p ? p.big : "My parcels", { font: 15, weight: "semibold", lineLimit: 1 }), Text(p ? p.title : "Nothing on the way", { font: 15, lineLimit: 1, minScale: 0.6 }), p ? Text(p.long, { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" }) : null); },
    inline: ctx => { const a = parcels(ctx), k = a.filter(p => p.mood === "today").length, p = a.find(x => x.mood === "next" && x.n > 0); return Text(k ? k + (k === 1 ? " parcel today" : " parcels today") : a[0] && a[0].mood === "needs" ? "A parcel needs a look" : p ? "Next parcel: " + low(p.big) : a.length ? a.length + " parcels coming" : "No parcels coming"); },
  },
};
