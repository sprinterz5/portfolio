if (document.getElementById("raw")) {
  // The tea keyboard: every key drags a neighbour along, as in the filter's own log.
  const raw = document.getElementById("raw"), clean = document.getElementById("clean");
  let typed = [["1", "z"], ["2", "x"]];
  for (const key of document.querySelectorAll("[data-ghost]")) key.onclick = () => {
    typed = [...typed, [key.textContent, key.dataset.ghost]].slice(-6);
    raw.textContent = typed.flat().join(""); clean.textContent = typed.map(t => t[0]).join("");
  };
}

if (document.getElementById("mousefig")) {
  // The mouse: its colour follows the cursor around it.
  const fig = document.getElementById("mousefig"), hue = document.getElementById("hue");
  const paint = () => fig.style.setProperty("--hue", hue.value);
  hue.oninput = paint;
  fig.onpointermove = e => {
    if (e.pointerType !== "mouse" || e.target === hue) return;
    const r = fig.firstElementChild.getBoundingClientRect();
    hue.value = (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 360) % 360;
    paint();
  };
  paint();
}
