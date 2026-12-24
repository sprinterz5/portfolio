// Five big projects, one shown at a time. A link to any of them (the list above, the address) opens its card.
// The next one opens by itself; a cursor on the interactive part stops the clock and sets it back to zero.
const TURN = 15000, calmly = matchMedia("(prefers-reduced-motion:reduce)");
const works = document.getElementById("works"), cards = [...works.querySelectorAll("[data-open]")];
const ACTIVE = ".board,.scene,.boardbar";
let clock = null, inView = false, using = false;
const restart = () => {
  clock?.cancel(); clock = null;
  const now = cards.findIndex(c => c.getAttribute("aria-selected") === "true");
  if (now < 0 || !inView || using || document.hidden || calmly.matches) return;
  clock = cards[now].querySelector("u").animate([{ transform: "scaleX(0)" }, { transform: "none" }], TURN);
  clock.onfinish = () => openCard(cards[(now + 1) % cards.length].dataset.open);
};
const openCard = (id, focus) => {
  for (const c of cards) {
    const on = c.dataset.open === id, panel = document.getElementById(c.dataset.open);
    c.setAttribute("aria-selected", on); c.tabIndex = on ? 0 : -1; c.classList.toggle("on", on);
    panel.hidden = !on; panel.classList.toggle("shown", on);
    if (!on) continue;
    const row = c.parentElement; row.scrollTo({ left: c.offsetLeft - row.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: "smooth" });
    if (focus) c.focus({ preventScroll: true });
  }
  using = !!works.querySelector(`#${id} :is(${ACTIVE}):hover`) && matchMedia("(hover:hover)").matches;
  restart();
};
const known = hash => cards.some(c => "#" + c.dataset.open === hash);
for (const [i, c] of cards.entries()) {
  c.onclick = () => { openCard(c.dataset.open); history.replaceState(null, "", "#" + c.dataset.open) };
  c.onkeydown = e => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: cards.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); openCard(cards[(to + cards.length) % cards.length].dataset.open, true);
  };
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'), hash = a?.getAttribute("href");
  if (!hash || !known(hash)) return;
  e.preventDefault(); openCard(hash.slice(1)); history.pushState(null, "", hash); works.scrollIntoView();
});
for (const el of works.querySelectorAll(ACTIVE)) {
  el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { using = true; restart() } });
  el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { using = !!el.closest(".panel").querySelector(`:is(${ACTIVE}):hover`); restart() } });
  el.addEventListener("pointerdown", restart); el.addEventListener("input", restart);
}
for (const p of works.querySelectorAll(".panel")) {
  p.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) { using = true; restart() } });
  p.addEventListener("focusout", () => { using = false; restart() });
}
new IntersectionObserver(([e]) => { inView = e.isIntersecting; restart() }, { threshold: .6 }).observe(works.querySelector(".picker"));
document.addEventListener("visibilitychange", restart); calmly.addEventListener("change", restart);
const fromAddress = behavior => { if (known(location.hash)) { openCard(location.hash.slice(1)); works.scrollIntoView({ behavior }) } };
openCard(cards[0].dataset.open); fromAddress("instant");
addEventListener("hashchange", () => fromAddress()); addEventListener("popstate", () => fromAddress());
