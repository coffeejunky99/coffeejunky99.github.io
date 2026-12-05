const sectionLinks = [...document.querySelectorAll(".mast nav a")];
function markSection() {
  for (const link of sectionLinks) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", markSection);
markSection();
