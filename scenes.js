// The live scenes of the home page. Each block needs only site.js (say, wait, root).
const byId = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const redraws = [];
document.addEventListener("langchange", () => redraws.forEach(f => f()));

{ // Library: books near the cursor rise, a click borrows one and leaves a stamp.
  const shelf = byId("shelf"), log = shelf.querySelector(".log"), books = [...shelf.querySelectorAll(".book")], out = [];
  const lift = x => books.forEach(b => {
    const r = b.getBoundingClientRect(), d = Math.abs(x - r.left - r.width / 2);
    b.style.setProperty("--up", x === null ? "0px" : -46 * Math.max(0, 1 - d / 170) ** 2 + "px");
  });
  if (!calm.matches) { shelf.onpointermove = e => { if (e.pointerType === "mouse") lift(e.clientX) }; shelf.onpointerleave = () => lift(null) }
  const draw = fresh => {
    const day = new Date(Date.now() + 14 * 864e5).toLocaleDateString({ en: "en-GB", ru: "ru-RU", kk: "kk-KZ" }[root.lang], { day: "numeric", month: "long" });
    log.replaceChildren(...out.slice(0, innerWidth > 900 ? 3 : 2).map((b, i) => {
      const li = document.createElement("li"), t = document.createElement("b");
      li.className = "stamp" + (fresh === true && !i ? " new" : ""); t.textContent = b.querySelector(`[lang=${root.lang}]`).textContent;
      li.append(t, say("return by ", "вернуть ", "қайтару: ") + day); return li;
    }));
  };
  for (const b of books) b.onclick = () => {
    const at = out.indexOf(b); if (at < 0) out.unshift(b); else out.splice(at, 1);
    b.setAttribute("aria-pressed", at < 0); draw(at < 0);
  };
  redraws.push(draw);
}

{ // Keleem: the cursor moves through a day; bookings for tomorrow appear when they were made.
  const day = byId("day"), hour = byId("hour"), blocks = [...day.querySelectorAll(".visit")];
  const clock = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.round(m % 60)).padStart(2, "0");
  for (const b of blocks) b.classList.toggle("night", b.dataset.made >= 1200);
  const draw = () => {
    const m = +hour.value, dark = Math.min(1, Math.max(0, (m - 1020) / 240)), n = blocks.filter(b => b.dataset.made <= m).length;
    byId("time").textContent = clock(m);
    day.style.setProperty("--dark", dark); day.style.setProperty("--lit", dark > .45 ? 1 : 0);
    setIcon(day.querySelector(".state .set"), m < 600 ? "sunrise" : m < 1200 ? "sun" : "moon");
    byId("status").textContent = m < 600 ? say("The salon isn’t open yet", "Салон ещё закрыт", "Салон әлі ашылған жоқ") : m < 1200 ? say("The salon is open", "Салон работает", "Салон ашық") : say("Salon closed. Bookings keep coming.", "Салон закрыт. Запись идёт.", "Салон жабық. Жазылу жүріп жатыр.");
    byId("count").textContent = say("Booked for tomorrow: ", "Записей на завтра: ", "Ертеңге жазылғандар: ") + n;
    for (const b of blocks) b.classList.toggle("on", b.dataset.made <= m);
  };
  hour.oninput = draw;
  day.onpointermove = e => {
    if (e.pointerType !== "mouse" || e.target === hour) return;
    const r = day.getBoundingClientRect(); hour.value = 480 + (e.clientX - r.left) / r.width * 955; draw();
  };
  redraws.push(draw); draw();
}

{ // CSCA: a point runs along the curve; four topics sit on it, press one to get its question.
  const graph = byId("graph"), svg = graph.querySelector("svg"), cards = [...graph.querySelectorAll("[data-card]")], tabs = [...byId("topics").children];
  const f = x => 330 - 150 * Math.sin((x - 60) / 175) - (x - 600) * .1, at = [160, 350, 560, 770];
  byId("curve").setAttribute("d", Array.from({ length: 125 }, (_, i) => (i ? "L" : "M") + i * 10 + " " + f(i * 10).toFixed(1)).join(""));
  const marks = at.map(x => { const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("cx", x); c.setAttribute("cy", f(x)); c.setAttribute("r", 15); byId("marks").append(c); return c });
  const result = []; let topic = 0;
  let px = at[0], want = at[0], gliding = 0;
  const place = x => { want = x; gliding ||= requestAnimationFrame(glide) };
  const glide = () => {
    px = calm.matches || Math.abs(want - px) < .4 ? want : px + (want - px) * .2;
    put(px); gliding = px === want ? 0 : requestAnimationFrame(glide);
  };
  const put = x => {
    const y = f(x), k = (f(x + 1) - f(x - 1)) / 2, dx = 110 / Math.hypot(1, k);
    byId("dot").setAttribute("cx", x); byId("dot").setAttribute("cy", y);
    byId("tangent").setAttribute("d", `M${x - dx} ${y - k * dx}L${x + dx} ${y + k * dx}`);
  };
  const draw = () => {
    cards.forEach((c, i) => { c.hidden = i !== topic }); tabs.forEach((b, i) => { b.setAttribute("aria-pressed", i === topic); if (i in result) setIcon(b.querySelector(".ic"), result[i] ? "check" : "repeat-2") });
    marks.forEach((m, i) => m.setAttribute("class", "mark" + (i === topic ? " now" : "") + (i in result ? result[i] ? " right" : " wrong" : "")));
  };
  const go = i => { topic = i; place(at[i]); draw() };
  tabs.forEach((b, i) => { b.onclick = () => go(i) });
  cards.forEach((c, i) => c.querySelectorAll("button").forEach((b, k, all) => {
    b.onclick = () => { const ok = k === +c.dataset.right; result[i] = ok; all.forEach(a => { a.className = ""; a.querySelector(".ic")?.remove() }); b.className = ok ? "right" : "wrong"; b.append(icon(ok ? "check" : "x", "pop")); draw() };
  }));
  // The point follows the cursor; the question changes only on a press, so it stays while you reach for the answer.
  const spot = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const under = p => at.findIndex(x => Math.hypot(x - p.x, f(x) - p.y) < 46);
  graph.onpointermove = e => {
    if (e.pointerType !== "mouse" || e.target.closest(".ask-card")) return;
    const p = spot(e), near = under(p);
    place(Math.min(850, Math.max(70, p.x)));
    graph.style.cursor = near < 0 ? "" : "pointer"; marks.forEach((m, i) => m.classList.toggle("near", i === near));
  };
  graph.onclick = e => { if (e.target.closest(".ask-card")) return; const i = under(spot(e)); if (i >= 0) go(i) };
  graph.onpointerleave = () => { place(at[topic]); marks.forEach(m => m.classList.remove("near")) };
  go(0);
}

{ // Rooms: a second cursor follows yours. Rest on a free room and it books the room in a moment, unless you press first.
  const floor = byId("floor"), rival = byId("rival"), again = byId("anew"), slab = floor.querySelector(".slab"), rooms = [...floor.querySelectorAll(".room")];
  const HOLD = 1500, SETTLE = 120, pos = { x: 0, y: 0 };
  let goal = rooms[7], aim = null, filled = 0, moved = 0, last = 0, frame = 0, touch = false, seen = false, news = null;
  const free = r => !r.classList.contains("mine") && !r.classList.contains("theirs");
  const middle = () => { const a = goal.getBoundingClientRect(), b = floor.getBoundingClientRect(); return { x: a.left - b.left + a.width * .58, y: a.top - b.top + a.height * .52 } };
  const draw = () => {
    const mine = rooms.filter(r => r.classList.contains("mine")).length, theirs = rooms.filter(r => r.classList.contains("theirs")).length;
    const over = mine + theirs === rooms.length, n = news?.room;
    for (const r of rooms) {
      const [sign, word] = r.classList.contains("mine") ? ["user-round-check", say("yours", "ваша", "сіздікі")] : r.classList.contains("theirs") ? ["lock", say("taken", "занята", "бос емес")] : ["door-open", say("free", "свободна", "бос")];
      const s = r.querySelector("small"); if (!s.firstChild) s.append(icon(sign)); setIcon(s.firstChild, sign);
      r.setAttribute("aria-label", r.dataset.room + ", " + word); r.title = word;
    }
    byId("verdict").textContent = over ? say(`No rooms left. You got ${mine}, they got ${theirs}.`, `Комнаты кончились. У вас ${mine}, у соперника ${theirs}.`, `Бөлме қалмады. Сізде ${mine}, қарсыласта ${theirs}.`)
      : !news ? say("Try to book a room before the other cursor does.", "Попробуйте забронировать раньше второго курсора.", "Екінші курсордан бұрын брондап көріңіз.")
      : news.mine ? say(`Room ${n} is yours. Now they can’t take it.`, `Комната ${n} ваша. Второй её уже не займёт.`, `${n} бөлме сіздікі. Енді оны ешкім алмайды.`)
      : say(`Room ${n} was booked before you. Be quicker!`, `Комнату ${n} забронировали раньше вас. Быстрее!`, `${n} бөлмені сізден бұрын алды. Тезірек!`);
    again.hidden = !mine && !theirs;
  };
  const target = r => {
    if (r === aim) return;
    aim?.classList.remove("aim"); aim?.style.removeProperty("--fill");
    aim = r && free(r) ? r : null; filled = 0; moved = performance.now();
    if (aim) { goal = aim; aim.classList.add("aim") }
    run();
  };
  const next = () => { const left = rooms.filter(free); target(touch && left.length ? left[Math.floor(Math.random() * left.length)] : null) };
  const book = (r, mine) => {
    if (!free(r)) return;
    const wasAim = r === aim; if (wasAim) target(null);
    r.classList.add(mine ? "mine" : "theirs"); news = { room: r.dataset.room, mine }; draw();
    if (touch && (wasAim || !aim)) next();
  };
  const step = now => {
    const dt = Math.min(50, now - last); last = now;
    const t = middle(), k = calm.matches ? 1 : 1 - .93 ** (dt / 16.7); pos.x += (t.x - pos.x) * k; pos.y += (t.y - pos.y) * k;
    rival.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    const far = Math.hypot(t.x - pos.x, t.y - pos.y);
    if (aim && far < 40 && now - moved > SETTLE && (seen || !touch)) {
      filled += dt; aim.style.setProperty("--fill", Math.min(1, filled / HOLD));
      if (filled >= HOLD) book(aim, false);
    }
    frame = floor.offsetParent && (aim && (seen || !touch) || far > .5) ? requestAnimationFrame(step) : 0;
  };
  function run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
  for (const r of rooms) {
    r.onpointerenter = e => { if (e.pointerType === "mouse") { touch = false; target(r) } };
    r.onpointerleave = e => { if (e.pointerType === "mouse") target(null) };
    r.onfocus = () => { if (r.matches(":focus-visible") && !touch) target(r) };
    r.onblur = () => { if (r === aim && !touch) target(null) };
    r.onclick = e => { if (e.pointerType === "touch") touch = true; book(r, true) };
  }
  floor.onpointermove = e => {
    if (e.pointerType !== "mouse") return;
    moved = performance.now(); run();
    if (calm.matches) return;
    const b = floor.getBoundingClientRect();
    slab.style.setProperty("--tx", ((e.clientX - b.left) / b.width - .5) * 7); slab.style.setProperty("--ty", (.5 - (e.clientY - b.top) / b.height) * 7);
  };
  again.onclick = () => { for (const r of rooms) r.classList.remove("mine", "theirs"); news = null; target(null); draw(); if (touch) next() };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }, { threshold: .5 }).observe(floor);
  new ResizeObserver(run).observe(floor);
  redraws.push(draw); draw();
}

{ // Research: the map comes closer where the cursor is.
  const map = byId("map");
  map.onpointermove = e => {
    if (e.pointerType !== "mouse") return;
    const r = map.getBoundingClientRect();
    map.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%"); map.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%"); map.style.setProperty("--z", 1.9);
  };
  map.onpointerleave = () => map.style.setProperty("--z", 1);
}
