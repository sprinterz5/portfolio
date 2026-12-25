// Two requests for one room. Whichever reaches the database first gets it; the other is refused.
const people = [0, 1].map(i => document.getElementById("p" + i)), both = document.getElementById("both");
const room = document.querySelector('[data-r="302"]');
let phase = "idle", winner = 0;
function draw() {
  room.className = phase === "done" ? "taken" : phase === "race" ? "race" : "free";
  people.forEach((p, i) => {
    const [, hint, res] = p.children, won = phase === "done" && i === winner;
    hint.textContent = phase === "race" ? say("Request sent…", "Запрос ушёл…", "Сұрау кетті…") : say("Wants room 302 at 10:00.", "Хочет комнату 302 в 10:00.", "302 бөлмені сағат 10:00-ге алғысы келеді.");
    if (i === 0 && phase !== "race") hint.textContent = say("You want room 302 at 10:00.", "Хотите комнату 302 в 10:00.", "302 бөлмені сағат 10:00-ге алғыңыз келеді.");
    res.replaceChildren();
    if (phase !== "done") return;
    const box = document.createElement("p"), b = document.createElement("b");
    box.className = won ? "stamp new" : "refused";
    b.textContent = won ? say("Booked", "Забронировано", "Брондалды") : say("Just taken", "Уже заняли", "Жаңа ғана алынды");
    b.prepend(icon(won ? "check" : "lock")); box.append(b, won ? say("Room 302, 10:00–11:00", "Комната 302, 10:00–11:00", "302 бөлме, 10:00–11:00") : say("Free and similar: 303 and 305", "Свободны похожие: 303 и 305", "Ұқсас бос бөлмелер: 303 және 305"));
    res.append(box);
  });
  for (const r of ["303", "305"]) document.querySelector(`[data-r="${r}"]`).className = phase === "done" ? "offer" : "";
  both.disabled = phase === "race";
}
both.onclick = async () => { phase = "race"; draw(); await wait(700); winner = Math.random() < .5 ? 0 : 1; phase = "done"; draw() };
document.addEventListener("langchange", draw); draw();
