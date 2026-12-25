// A model of the queue in front of the robot: one robot, one request at a time.
const $ = id => document.getElementById(id), steps = [...$("steps").children], waiting = [], stamps = [];
let now = null, n = 0;
const due = () => new Date(Date.now() + 14 * 864e5).toLocaleDateString({ en: "en-GB", ru: "ru-RU", kk: "kk-KZ" }[root.lang], { day: "numeric", month: "long" });
const book = b => say("Book ", "Книга ", "Кітап ") + b.code.slice(-3);

function draw() {
  $("queue").replaceChildren(...[now, ...waiting].filter(Boolean).map(b => {
    const li = document.createElement("li"), s = document.createElement("span"), name = document.createElement("span");
    name.textContent = book(b); s.textContent = b === now ? say("in progress", "оформляется", "рәсімделуде") : say("waiting", "ждёт", "күтуде");
    s.prepend(b === now ? icon("loader-circle", "spin") : icon("clock")); li.append(name, s); return li;
  }));
  $("take").disabled = waiting.length >= 3;
  $("state").textContent = now ? book(now) : n ? say("Free.", "Свободен.", "Бос.") : say("Waiting for the first book.", "Ждёт первую книгу.", "Бірінші кітапты күтуде.");
  $("log").replaceChildren(...stamps.map((b, i) => {
    const li = document.createElement("li"), t = document.createElement("b"); li.className = "stamp" + (b.fresh && !i ? " new" : "");
    t.textContent = say("Issued", "Выдано", "Берілді"); t.prepend(icon("book-check")); li.append(t, book(b) + say(", return by ", ", вернуть ", ", қайтару: ") + due()); return li;
  }));
}
async function run() {
  while ((now = waiting.shift())) {
    draw();
    for (const s of steps) { s.className = ""; s.lastElementChild.textContent = "" }
    const values = ["", now.reader, now.code, due(), ""];
    for (const [i, s] of steps.entries()) { s.className = "now"; await wait(480); s.lastElementChild.textContent = values[i]; s.className = "done" }
    for (const b of stamps) b.fresh = false;
    stamps.unshift({ ...now, fresh: true }); stamps.length = Math.min(stamps.length, 3);
    draw(); await wait(350);
  }
  now = null; draw();
}
$("take").onclick = () => {
  n++; waiting.push({ code: "21000000" + String(5100 + n * 37).padStart(5, "0"), reader: "… " + (1200 + n * 113) });
  if (now) draw(); else run();
};
document.addEventListener("langchange", draw); draw();
