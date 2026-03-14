self.addEventListener("push", (event) => {
  if (!event.data) return;

  const payload = event.data.json();
  const title = payload.title || "CareRemind";
  const options = {
    body: payload.body,
    data: {
      path: payload.path || "/reminders"
    }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetPath = event.notification.data?.path || "/reminders";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          client.navigate(targetPath);
          return client.focus();
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(targetPath);
      }
    })
  );
});
