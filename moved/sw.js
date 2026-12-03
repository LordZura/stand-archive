/* the archive moved: this replaces the old offline helper, removes itself, and reloads any open tab so it reaches the new address */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll({ type: 'window' })).then(cs => cs.forEach(c => c.navigate(c.url)))));
