import { useEffect, useState } from "react";
import { getEvents, getNotifications, getSystemStatus, toggleSystem } from "../api";

export default function Dashboard() {
  const [enabled, setEnabled] = useState(false);
  const [stats, setStats] = useState({ events: 0, notifications: 0 });

  useEffect(() => {
    getSystemStatus().then(data => setEnabled(data.enabled));
    Promise.all([getEvents(), getNotifications()]).then(([e, n]) => {
      setStats({ events: e.length, notifications: n.length });
    }).catch(() => {});
  }, []);

  const toggle = async () => {
    const newState = !enabled;
    await toggleSystem(newState);
    setEnabled(newState);
  };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>SafeHome Dashboard</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12
        }}
      >
        <div
          style={{
            padding: 14,
            borderRadius: 14,
            background: "white",
            border: "1px solid #e5e7eb"
          }}
        >
          <div style={{ opacity: 0.7, fontSize: 12 }}>System</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
            {enabled ? "Armed" : "Disarmed"}
          </div>
          <div style={{ marginTop: 10 }}>
            <button onClick={toggle}>
              {enabled ? "Disarm system" : "Arm system"}
            </button>
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 14,
            background: "white",
            border: "1px solid #e5e7eb"
          }}
        >
          <div style={{ opacity: 0.7, fontSize: 12 }}>Events</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
            {stats.events}
          </div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Recorded in database</div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 14,
            background: "white",
            border: "1px solid #e5e7eb"
          }}
        >
          <div style={{ opacity: 0.7, fontSize: 12 }}>Notifications</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
            {stats.notifications}
          </div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>
            Real-time popups enabled
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, opacity: 0.8, fontSize: 13 }}>
        Demo flow: sensor event → AI threat analysis → automated actions → UI
        notification.
      </div>
    </div>
  );
}