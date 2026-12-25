// Language and theme, shared by every page. All three languages are in the HTML; CSS shows one.
const root = document.documentElement;
const keep = (key, value) => { try { localStorage.setItem(key, value) } catch { /* storage can be blocked */ } };

function setLang(lang) {
  root.lang = lang;
  for (const el of document.querySelectorAll("[data-ru]")) {
    const attr = el.tagName === "IMG" ? "alt" : el.tagName === "TITLE" ? null : "aria-label";
    el.dataset.en ??= attr ? el.getAttribute(attr) : el.textContent;
    if (attr) el.setAttribute(attr, el.dataset[lang]); else el.textContent = el.dataset[lang];
  }
  for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
  document.dispatchEvent(new Event("langchange"));
}
for (const b of document.querySelectorAll("[data-lang]")) {
  b.onclick = () => { setLang(b.dataset.lang); keep("portfolio-lang", b.dataset.lang === "kk" ? "kz" : b.dataset.lang) };
}
setLang(root.lang);

document.getElementById("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  keep("portfolio-theme", root.dataset.theme);
};

// Three-language text for scripts: say("en", "ru", "kk")
const say = (en, ru, kk) => ({ en, ru, kk })[root.lang];
// Icons live in one file; setIcon swaps the sign inside an existing one.
const ICONS = document.querySelector("use").getAttribute("href").split("#")[0];
function setIcon(svg, name) {
  const use = svg.firstElementChild, href = ICONS + "#" + name;
  if (use.getAttribute("href") === href) return;
  use.setAttribute("href", href); svg.classList.remove("pop"); svg.getBoundingClientRect(); svg.classList.add("pop");
}
function icon(name, cls = "") {
  const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), use = document.createElementNS(ns, "use");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", ("ic " + cls).trim());
  use.setAttribute("href", ICONS + "#" + name); svg.append(use); return svg;
}
const wait = ms => new Promise(done => setTimeout(done, ms));
