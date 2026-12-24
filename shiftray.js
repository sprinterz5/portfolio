// What each situation sets, from Shiftray's README.
const sets = {
  go: { mode: ["Silent", "тихо", "тыныш"], gpu: ["Eco: the big one is off", "Eco: мощная выключена", "Eco: қуаттысы өшірулі"], screen: ["60 Hz", "60 Гц", "60 Гц"], light: ["dim", "слабая", "әлсіз"] },
  desk: { mode: ["Balanced", "сбалансированно", "теңгерімді"], gpu: ["Standard: on when needed", "Standard: включается, когда нужна", "Standard: керек кезде қосылады"], screen: ["max, 144 Hz", "максимум, 144 Гц", "ең жоғары, 144 Гц"], light: ["medium", "средняя", "орташа"] },
  gaming: { mode: ["Turbo", "турбо", "турбо"], gpu: ["Standard: on when needed", "Standard: включается, когда нужна", "Standard: керек кезде қосылады"], screen: ["max, 144 Hz", "максимум, 144 Гц", "ең жоғары, 144 Гц"], light: ["bright", "яркая", "жарық"] },
};
let chosen = "go";
function draw() {
  for (const dd of document.querySelectorAll("[data-k]")) dd.textContent = say(...sets[chosen][dd.dataset.k]);
  for (const b of document.querySelectorAll("button[data-s]")) b.setAttribute("aria-pressed", b.dataset.s === chosen);
  for (const i of document.querySelectorAll("img[data-s]")) i.classList.toggle("on", i.dataset.s === chosen);
}
for (const b of document.querySelectorAll("button[data-s]")) b.onclick = () => { chosen = b.dataset.s; draw() };
document.addEventListener("langchange", draw); draw();
