// Four questions, one per topic; the wrong ones become the plan.
const $ = id => document.getElementById(id), asks = [...document.querySelectorAll("[data-q]")], topics = [...$("secs").children];
let at = 0, results = [];
function draw() {
  asks.forEach((q, i) => { q.hidden = i !== at });
  $("num").textContent = Math.min(at + 1, 4); $("head").hidden = at > 3; $("done").hidden = at < 4;
  topics.forEach((li, i) => {
    li.className = i < results.length ? results[i] ? "done" : "weak" : i === at ? "now" : "";
    li.lastElementChild.textContent = i < results.length ? results[i] ? say("solid", "хорошо", "жақсы") : say("weak", "слабо", "әлсіз") : "";
  });
  if (at < 4) return;
  const first = results.indexOf(false), name = first < 0 ? "" : topics[first].querySelector(`[lang=${root.lang}]`).textContent;
  $("verdict").textContent = first < 0 ? say("All four are right. Go straight to a mock exam.", "Все четыре верно. Можно сразу на пробник.", "Төртеуі де дұрыс. Бірден сынақ емтиханына өтуге болады.")
    : say(`Start with “${name}”.`, `Начните с темы «${name}».`, `«${name}» тақырыбынан бастаңыз.`);
}
asks.forEach(q => [...q.querySelectorAll("button")].forEach((b, i) => {
  b.onclick = () => { results.push(i === +q.dataset.right); at++; draw(); if (at === 4) $("again").focus({ preventScroll: true }) };
}));
$("again").onclick = () => { at = 0; results = []; draw() };
document.addEventListener("langchange", draw); draw();
