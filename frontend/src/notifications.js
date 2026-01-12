let memoryStore = [];

export function getNotifications() {
  return [...memoryStore];
}

export function addNotification(notification) {
  const entry = {
    id: `${Date.now()}-${Math.random()}`,
    createdAt: Date.now(),
    ...notification,
  };
  const exists = memoryStore.find(
    (n) => n.message === entry.message && n.type === entry.type
  );
  if (exists) {
    return exists;
  }
  memoryStore = [entry, ...memoryStore].slice(0, 6);
  return entry;
}

export function clearNotifications() {
  memoryStore = [];
}
