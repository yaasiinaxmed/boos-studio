// Keep a complete, versioned shell for offline launches. Project data stays in localStorage.
const params = new URL(self.location.href).searchParams;
const prefix = "boos-shell-";
const cacheName = prefix + params.get("v");
const assets = [
  "/manifest.webmanifest",
  "/boos-180.png",
  "/boos-192.png",
  "/boos-512.png",
  ...Array.from(
    { length: Math.min(100, Number(params.get("styles"))) },
    (_, i) => "/styles/" + i + ".webp",
  ),
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const shell = await fetch("/", { cache: "reload" });
      if (!shell.ok) throw Error("Studio unavailable");
      const html = await shell.clone().text();
      const urls = new Set(assets);
      for (const match of html.matchAll(
        /(?:src|href)="(\/_next\/static\/[^"]+|\/icon\.svg[^"]*)"/g,
      ))
        urls.add(match[1].replaceAll("&amp;", "&"));
      await cache.addAll([...urls]);
      for (const path of urls) {
        if (!path.split("?")[0].endsWith(".css")) continue;
        const css = await (await cache.match(path)).text();
        const fonts = new Set();
        for (const item of css.matchAll(/url\(["']?([^"')]+\.woff2[^"')]*)/g)) {
          const file = new URL(item[1], new URL(path, self.location.origin));
          if (file.origin === self.location.origin) fonts.add(file.href);
        }
        await cache.addAll([...fonts]);
      }
      await cache.put("/", shell);
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (req.mode === "navigate" && url.pathname === "/") {
    event.respondWith(
      fetch(req).catch(
        async () =>
          (await (await caches.open(cacheName)).match("/")) || Response.error(),
      ),
    );
  } else if (
    url.pathname.startsWith("/_next/static/") ||
    assets.includes(url.pathname) ||
    url.pathname === "/icon.svg"
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName);
        const hit = await cache.match(req, { ignoreSearch: true });
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) await cache.put(req, res.clone());
        return res;
      })(),
    );
  }
});
