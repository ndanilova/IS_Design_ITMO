import { useEffect, useMemo, useRef, useState } from "react";
import {
  clearNotifications,
  getNotifications,
  markNotificationRead,
  notificationsStreamUrl
} from "../api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const unreadCount = useMemo(
    () => notifications.filter(n => n.status !== "read").length,
    [notifications]
  );

  useEffect(() => {
    getNotifications().then(setNotifications);
  }, []);

  useEffect(() => {
    // real-time: SSE (fallback handled by periodic refresh on error)
    let es;
    let pollTimer;

    const startPolling = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        getNotifications().then(setNotifications).catch(() => {});
      }, 3000);
    };

    try {
      es = new EventSource(notificationsStreamUrl());
      es.addEventListener("message", e => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.event === "notification") {
            const n = msg.data;
            setNotifications(prev => [n, ...prev]);
            setToast(n.message);
            if (toastTimer.current) clearTimeout(toastTimer.current);
            toastTimer.current = setTimeout(() => setToast(null), 3500);
          }
        } catch (_) {}
      });
      es.addEventListener("error", () => {
        // if stream dies, switch to polling
        try {
          es.close();
        } catch (_) {}
        startPolling();
      });
    } catch (_) {
      startPolling();
    }

    return () => {
      if (es) es.close();
      if (pollTimer) clearInterval(pollTimer);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const markRead = async (id) => {
    const updated = await markNotificationRead(id);
    setNotifications(prev => prev.map(n => (n.id === id ? updated : n)));
  };

  const clearAll = async () => {
    await clearNotifications();
    setNotifications([]);
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Notifications</h2>
        <span style={{ opacity: 0.7 }}>Unread: {unreadCount}</span>
        <div style={{ marginLeft: "auto" }}>
          <button onClick={clearAll}>Clear all</button>
        </div>
      </div>

      {toast && (
        <div
          style={{
            position: "fixed",
            right: 16,
            bottom: 16,
            padding: "12px 14px",
            background: "#111827",
            color: "white",
            borderRadius: 12,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            maxWidth: 360
          }}
        >
          {toast}
        </div>
      )}

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        {notifications.map(n => (
          <div
            key={n.id}
            style={{
              padding: 12,
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: n.status === "read" ? "#f9fafb" : "white"
            }}
          >
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{n.message}</div>
                <div style={{ opacity: 0.7, fontSize: 12 }}>
                  {n.timestamp ? new Date(n.timestamp).toLocaleString() : ""}
                  {n.event_id ? ` • event #${n.event_id}` : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 12, opacity: 0.7 }}>{n.status}</span>
                {n.status !== "read" && (
                  <button onClick={() => markRead(n.id)}>Mark read</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <div style={{ opacity: 0.7, marginTop: 8 }}>
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
}