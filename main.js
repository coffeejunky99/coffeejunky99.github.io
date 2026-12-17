const sectionLinks = [...document.querySelectorAll(".mast nav a")];
function markSection() {
  for (const link of sectionLinks) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", markSection);
markSection();

const drawer = document.querySelector(".desk-drawer");
const scene = drawer.querySelector(".search-scene");
const statusLine = drawer.querySelector(".drawer-status");
const items = [...scene.querySelectorAll(".thing")];
const defaultStatus = statusLine.textContent;
let press = null;
let suppressUntil = 0;

function highlight(item) {
  for (const link of items) link.classList.toggle("near", link === item);
  statusLine.textContent = item ? item.dataset.name : defaultStatus;
}

function sweep(x, y) {
  const bounds = scene.getBoundingClientRect();
  const clamp = (value, max) => Math.max(0, Math.min(max, value));
  scene.style.setProperty("--sx", `${clamp(x - bounds.left - scene.clientLeft, scene.clientWidth)}px`);
  scene.style.setProperty("--sy", `${clamp(y - bounds.top - scene.clientTop, scene.clientHeight)}px`);
  scene.classList.add("search-lit");
  const hit = document.elementFromPoint(x, y)?.closest(".thing");
  if (hit && scene.contains(hit)) {
    highlight(hit);
    return;
  }
  let closest = null;
  let distance = Math.min(57, Math.max(36, bounds.width * .16));
  for (const item of items) {
    const box = item.getBoundingClientRect();
    const next = Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y);
    if (next < distance) {
      distance = next;
      closest = item;
    }
  }
  highlight(closest);
}

function samePress(event) {
  return press && event.pointerId === press.id;
}

scene.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressUntil = 0;
  press = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
  sweep(event.clientX, event.clientY);
});

scene.addEventListener("pointermove", (event) => {
  if (samePress(event) && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 11) {
    press.dragged = true;
  }
  if (event.pointerType === "mouse" || samePress(event)) sweep(event.clientX, event.clientY);
});

function endPress(event) {
  if (!samePress(event)) return;
  const dragged = press.dragged || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 11;
  suppressUntil = dragged || event.type === "pointercancel" ? performance.now() + 500 : 0;
  press = null;
}

window.addEventListener("pointerup", endPress);
window.addEventListener("pointercancel", endPress);
scene.addEventListener("dragstart", (event) => event.preventDefault());
scene.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse") {
    scene.classList.remove("search-lit");
    highlight(null);
  }
});
for (const item of items) {
  item.addEventListener("focus", () => {
    const box = item.getBoundingClientRect();
    sweep(box.left + box.width / 2, box.top + box.height / 2);
  });
}

drawer.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  if (scene.contains(link) && (event.detail > 0 || event.pointerType === "touch") && performance.now() < suppressUntil) {
    event.preventDefault();
    return;
  }
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const section = document.getElementById(link.hash.slice(1));
  section?.focus({ preventScroll: true });
});
drawer.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawer.open) {
    event.preventDefault();
    drawer.open = false;
    drawer.querySelector("summary").focus();
  }
});
drawer.addEventListener("toggle", () => {
  if (drawer.open) return;
  press = null;
  suppressUntil = 0;
  highlight(null);
  scene.classList.remove("search-lit");
  scene.style.removeProperty("--sx");
  scene.style.removeProperty("--sy");
});

const brewDial = document.querySelector(".hero-figure .instrument");
if (brewDial && "IntersectionObserver" in window &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const watchBrew = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.55)) {
      brewDial.classList.add("brew-in-view");
      observer.disconnect();
    }
  }, { threshold: 0.55 });
  watchBrew.observe(brewDial);
}
