export default function Navbar({ setPage }) {
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
      <button onClick={() => setPage("dashboard")}>Dashboard</button>
      <button onClick={() => setPage("devices")}>Devices</button>
      <button onClick={() => setPage("events")}>Events</button>
      <button onClick={() => setPage("notifications")}>Notifications</button>
    </div>
  );
}