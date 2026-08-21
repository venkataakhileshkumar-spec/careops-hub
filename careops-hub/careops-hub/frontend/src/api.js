const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  stats: () => request("/stats"),

  members: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/members${qs ? `?${qs}` : ""}`);
    },
    get: (id) => request(`/members/${id}`),
    create: (data) => request("/members", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/members/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id) => request(`/members/${id}`, { method: "DELETE" }),
  },

  tasks: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/tasks${qs ? `?${qs}` : ""}`);
    },
    create: (data) => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
    update: (id, data) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    remove: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
  },
};
