self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Word Streak', {body:'Complete today’s three tasks to keep your streak.', icon:'icon.png'})));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./')) });
