// The Shiftray board. A camera looks at a 1900 x 1200 "circuit board" of app windows.
// At rest it is close to the main window; a pointer over the board pulls it back; a click moves it to a window.
const board = document.getElementById("board"), world = board.querySelector(".world");
const wins = Object.fromEntries([...world.querySelectorAll(".win")].map(w => [w.dataset.w, w]));
const tabs = [...document.querySelectorAll("#windows button")];
const still = matchMedia("(prefers-reduced-motion:reduce)");
const hovers = matchMedia("(hover:hover)");
let picked = null, over = false, frame = 0;
const pointer = { x: 0, y: 0 }, cam = { x: 900, y: 511, s: 0 };

function target() {
  const W = board.clientWidth, H = board.clientHeight;
  const fit = (x, y, w, h, fill) => ({ x: x + w / 2, y: y + h / 2, s: Math.min(W * fill / w, H * fill / h) });
  const rect = n => [wins[n].offsetLeft, wins[n].offsetTop, wins[n].offsetWidth, wins[n].offsetHeight];
  const t = picked && picked !== "all" ? fit(...rect(picked), .86) : picked === "all" || over ? fit(20, 40, 1860, 1110, .97) : fit(...rect("main"), .7);
  if (over && !still.matches) { t.x += pointer.x * 34 / t.s; t.y += pointer.y * 26 / t.s }
  return t;
}
function draw() {
  world.style.transform = `translate(${board.clientWidth / 2 - cam.x * cam.s}px,${board.clientHeight / 2 - cam.y * cam.s}px) scale(${cam.s})`;
}
function step() {
  const t = target(), k = still.matches || !cam.s ? 1 : .11;
  for (const a in cam) cam[a] += (t[a] - cam[a]) * k;
  const moving = Math.abs(t.x - cam.x) + Math.abs(t.y - cam.y) > .2 || Math.abs(t.s - cam.s) > .0005;
  if (!moving) Object.assign(cam, t);
  draw();
  frame = moving ? requestAnimationFrame(step) : 0;
}
const move = () => { frame ||= requestAnimationFrame(step) };
function light(name) {
  for (const g of world.querySelectorAll("[data-bus]")) g.classList.toggle("on", name === "main" || g.dataset.bus === name);
}
function pick(name) {
  picked = name;
  for (const b of tabs) b.setAttribute("aria-pressed", b.dataset.w === name);
  for (const p of document.querySelectorAll("[data-cap]")) p.hidden = p.dataset.cap !== (name && name !== "all" ? name : "main");
  light(name);
  move();
}
board.onpointerenter = e => { if (e.pointerType === "mouse") { over = true; move() } };
board.onpointerleave = () => { over = false; pointer.x = pointer.y = 0; light(picked); move() };
board.onpointermove = e => {
  if (!over) return;
  const r = board.getBoundingClientRect();
  pointer.x = (e.clientX - r.left) / r.width * 2 - 1; pointer.y = (e.clientY - r.top) / r.height * 2 - 1;
  light(e.target.closest(".win")?.dataset.w ?? picked);
  move();
};
board.onclick = e => {
  const name = e.target.closest(".win")?.dataset.w;
  pick(name && name !== picked ? name : hovers.matches ? null : "all");
};
for (const b of tabs) b.onclick = () => pick(b.dataset.w);
new ResizeObserver(() => { cam.s = 0; move() }).observe(board);
pick(null);

{ // First screen: one project's picture at a time, changing by itself or following the row under the cursor.
  const peek = document.getElementById("peek"), list = document.querySelector(".todo ol"), rows = [...list.children];
  const still = matchMedia("(prefers-reduced-motion:reduce)"), wide = matchMedia("(min-width:901px)");
  const pics = rows.map(r => { const i = document.createElement("i"); i.append(r.querySelector(".thumb svg").cloneNode(true)); return i });
  let at = 0, held = false;
  const show = i => {
    at = i; pics.forEach((p, k) => p.classList.toggle("on", k === i)); rows.forEach((r, k) => r.classList.toggle("on", wide.matches && k === i));
    if (wide.matches && !peek.children.length) peek.append(...pics);
    peek.href = rows[i].querySelector("a").getAttribute("href");
  };
  rows.forEach((r, i) => { r.onpointerenter = e => { if (e.pointerType === "mouse") show(i) }; r.onfocusin = () => show(i) });
  for (const el of [list, peek]) { el.onpointerenter = () => { held = true }; el.onpointerleave = () => { held = false } }
  setInterval(() => { if (!held && !still.matches && wide.matches && !document.hidden && scrollY < innerHeight / 2 && !list.contains(document.activeElement)) show((at + 1) % rows.length) }, 2600);
  wide.onchange = () => show(at);
  show(0);
}
