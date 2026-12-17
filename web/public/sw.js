// Parmak Dizi bildirim servis çalışanı: yalnızca "yeni bölüm" bildirimlerini gösterir (önbellekleme yapmaz).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let v = {};
  try { v = e.data ? e.data.json() : {}; } catch { v = { mesaj: e.data && e.data.text() }; }
  const baslik = v.baslik || 'Parmak Dizi';
  e.waitUntil(self.registration.showNotification(baslik, {
    body: v.mesaj || 'Yeni bölüm yayında!',
    icon: '/ikon-512.png',
    badge: '/ikon-512.png',
    image: v.gorsel || undefined,
    tag: 'pd-yeni-bolum',
    renotify: true,
    data: { url: v.url || '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const hedef = new URL(e.notification.data && e.notification.data.url || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const pencereler = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const p of pencereler) {
      if (new URL(p.url).origin === self.location.origin && 'navigate' in p) { await p.focus(); return p.navigate(hedef); }
    }
    return self.clients.openWindow(hedef);
  })());
});
