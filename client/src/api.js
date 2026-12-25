// Tiny API client. Sends the browser's local date so streaks follow the user's own calendar.
export function localToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

async function call(method, path, body) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`/api${path}${sep}today=${localToday()}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify({ ...body, today: localToday() }) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  list: () => call("GET", "/habits"),
  summary: () => call("GET", "/habits/summary"),
  create: habit => call("POST", "/habits", habit),
  update: (id, patch) => call("PATCH", `/habits/${id}`, patch),
  toggle: (id, date) => call("POST", `/habits/${id}/toggle`, date ? { date } : {}),
  remove: id => call("DELETE", `/habits/${id}`),
};
