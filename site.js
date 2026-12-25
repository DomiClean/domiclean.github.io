/* Domi Clean : menu sur téléphone et sommaire des pages légales. */

/* ---- Menu ---- */
(function () {
  const bouton = document.querySelector(".bouton-menu");
  const menu = document.getElementById("menu");
  if (!bouton || !menu) return;

  function ouvrir(oui) {
    menu.classList.toggle("ouvert", oui);
    bouton.setAttribute("aria-expanded", String(oui));
    bouton.textContent = oui ? "Fermer" : "Menu";
  }
  const estOuvert = () => menu.classList.contains("ouvert");

  bouton.addEventListener("click", () => ouvrir(!estOuvert()));
  menu.addEventListener("click", e => { if (e.target.closest("a")) ouvrir(false); });
  document.addEventListener("click", e => { if (estOuvert() && !e.target.closest(".entete")) ouvrir(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && estOuvert()) { ouvrir(false); bouton.focus(); }
  });
  // Tabulation après le dernier lien : le panneau se referme au lieu de rester devant la page.
  menu.addEventListener("focusout", e => {
    if (estOuvert() && e.relatedTarget && !e.relatedTarget.closest(".entete")) ouvrir(false);
  });
})();

/* ---- Sommaire des pages légales ---- */
(function () {
  const sommaire = document.querySelector(".sommaire");
  if (!sommaire) return;

  // Ouvert à côté du texte sur grand écran, replié au-dessus sur téléphone. Même seuil que dans style.css.
  const large = matchMedia("(min-width: 62.5625em)");
  const titre = sommaire.querySelector("summary");
  const regler = () => { sommaire.open = large.matches; titre.tabIndex = large.matches ? -1 : 0; };
  regler();
  large.addEventListener("change", regler);

  // La section en cours de lecture est signalée dans le sommaire.
  const liens = [...sommaire.querySelectorAll("a")];
  const sections = liens.map(a => document.getElementById(a.hash.slice(1)));
  function reperer() {
    let i = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .35).length - 1;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = sections.length - 1;
    liens.forEach((a, n) => n === Math.max(i, 0) ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }
  addEventListener("scroll", reperer, { passive: true });
  reperer();
})();
