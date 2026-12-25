/* Domi Clean — service worker
   Met en cache la coquille de l'application. Les données (Supabase) passent
   toujours par le réseau : on ne sert jamais une facture périmée depuis le cache. */

// À chaque changement du logo ou des icônes, augmentez ce numéro : les téléphones déjà installés se mettront à jour.
const CACHE = "domiclean-v2";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// La copie est prise tout de suite : une fois la réponse lue par la page, elle n'est plus copiable.
function garder(cle, reponse) {
  const copie = reponse.clone();
  caches.open(CACHE).then(c => c.put(cle, copie));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // Tout ce qui vient d'ailleurs (données et connexion Supabase, police) : réseau uniquement, jamais gardé ici.
  if (req.method !== "GET" || url.origin !== location.origin) return;

  // Navigation : réseau d'abord, coquille en secours si hors ligne. Une page d'erreur ne remplace jamais la coquille.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then(r => {
          if (r.ok && (r.headers.get("content-type") || "").includes("text/html")) garder("./index.html", r);
          return r;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Ressources statiques : cache d'abord, mise à jour en arrière-plan.
  e.respondWith(
    caches.match(req).then(hit => {
      const reseau = fetch(req).then(r => {
        if (r.ok) garder(req, r);
        return r;
      }).catch(() => hit);
      return hit || reseau;
    })
  );
});
