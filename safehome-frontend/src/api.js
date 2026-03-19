const API = "http://localhost:5000/api";

export const getDevices = () => fetch(`${API}/devices`).then(r => r.json());

export const addDevice = (data) =>
  fetch(`${API}/devices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

export const updateDevice = (id, data) =>
  fetch(`${API}/devices/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(r => r.json());

export const getEvents = () => fetch(`${API}/events`).then(r => r.json());

export const createEvent = (data) =>
  fetch(`${API}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(async r => {
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || "Request failed");
    return body;
  });

export const clearEvents = () =>
  fetch(`${API}/events`, { method: "DELETE" }).then(r => r.json());

export const getNotifications = () =>
  fetch(`${API}/notifications`).then(r => r.json());

export const markNotificationRead = (id) =>
  fetch(`${API}/notifications/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "read" })
  }).then(r => r.json());

export const clearNotifications = () =>
  fetch(`${API}/notifications`, { method: "DELETE" }).then(r => r.json());

export const notificationsStreamUrl = () => `${API}/notifications/stream`;

export const toggleSystem = (enabled) =>
  fetch(`${API}/system/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled })
  });

export const getSystemStatus = () =>
  fetch(`${API}/system/status`).then(r => r.json());