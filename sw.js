// Service Worker: macht die App offline nutzbar und zeigt Check-in-Erinnerungen.
// Er spricht mit keinem Server außer der eigenen App-Adresse.
const VERSION = "gg-v12";
const FILES = ["./", "index.html", "styles.css", "app.js", "exercises.js", "manifest.webmanifest", "icons/app-192.png", "icons/app-512.png", "icons/badge-ring-96.png", "icons/mark.png", "icons/logo.png", "icons/isa.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== "gg-state").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst Netz (für Updates), sonst Cache (offline)
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    // no-cache: immer beim Server nachfragen, damit Updates sofort ankommen
    fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./")))
  );
});

function slotsToday(s, now) {
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (s.pause && s.pause.from <= d && d <= s.pause.to) return [];
  if (!s.days.includes(now.getDay())) return [];
  const [fh, fm] = s.from.split(":").map(Number), [th, tm] = s.to.split(":").map(Number), out = [];
  for (let m = fh * 60 + fm; m <= th * 60 + tm; m += Math.max(30, s.every)) out.push(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, m).getTime());
  return out;
}
async function maybeRemind() {
  const c = await caches.open("gg-state");
  const r = await c.match("./__state"); if (!r) return;
  const st = await r.json();
  if (!st.settings || !st.settings.notify) return;
  const now = new Date();
  const slot = slotsToday(st.settings, now).filter((t) => t <= now.getTime()).pop();
  if (!slot || st.last >= slot || st.notified >= slot) return;
  st.notified = slot;
  await c.put("./__state", new Response(JSON.stringify(st)));
  await self.registration.showNotification("Achtsam mit Goldgrund", { body: "Wie gestresst bist du gerade?", icon: "icons/app-192.png", badge: "icons/badge-ring-96.png", tag: "checkin" });
}
self.addEventListener("periodicsync", (e) => { if (e.tag === "checkin") e.waitUntil(maybeRemind()); });
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.includes(self.registration.scope));
    if (c) { c.navigate(self.registration.scope + "#heute").catch(() => {}); return c.focus(); }
    return self.clients.openWindow("./#heute");
  }));
});

// Push vom Erinnerungs-Server: ohne Inhalt, der Text kommt von hier
self.addEventListener("push", (e) => {
  e.waitUntil(self.registration.showNotification("Achtsam mit Goldgrund", { body: "Wie gestresst bist du gerade?", icon: "icons/app-192.png", badge: "icons/badge-ring-96.png", tag: "checkin", renotify: true }));
});
