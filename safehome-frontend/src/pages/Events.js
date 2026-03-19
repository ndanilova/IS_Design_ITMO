import { useEffect, useMemo, useState } from "react";
import { clearEvents, createEvent, getDevices, getEvents } from "../api";

export default function Events() {
  const [type, setType] = useState("motion");
  const [deviceId, setDeviceId] = useState(null);
  const [devices, setDevices] = useState([]);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  const badge = (severity) => {
    const s = (severity || "").toLowerCase();
    const styles = {
      critical: { background: "#fee2e2", color: "#991b1b", border: "#fecaca" },
      high: { background: "#fef3c7", color: "#92400e", border: "#fde68a" },
      low: { background: "#dcfce7", color: "#166534", border: "#bbf7d0" }
    }[s] || { background: "#e5e7eb", color: "#111827", border: "#d1d5db" };

    return (
      <span
        style={{
          padding: "2px 8px",
          borderRadius: 999,
          border: `1px solid ${styles.border}`,
          background: styles.background,
          color: styles.color,
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase"
        }}
      >
        {severity || "unknown"}
      </span>
    );
  };

  const load = async () => {
    const [ds, evs] = await Promise.all([getDevices(), getEvents()]);
    setDevices(ds);
    setEvents(evs);
    if (deviceId == null && ds.length > 0) setDeviceId(ds[0].id);
  };

  useEffect(() => {
    load().catch(e => setError(String(e.message || e)));
    // light polling for events list (keeps UI fresh without refresh)
    const t = setInterval(() => {
      getEvents().then(setEvents).catch(() => {});
    }, 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const simulate = async () => {
    setError("");
    try {
      const body = await createEvent({
        device_id: deviceId,
        type
      });
      await load();
      return body;
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const clearAll = async () => {
    await clearEvents();
    setEvents([]);
  };

  const headerStats = useMemo(() => {
    const counts = { critical: 0, high: 0, low: 0 };
    for (const e of events) {
      const s = (e.severity || e.threat_level || "").toLowerCase();
      if (s in counts) counts[s] += 1;
    }
    return counts;
  }, [events]);

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Events</h2>
        <span style={{ opacity: 0.7, fontSize: 12 }}>
          critical: {headerStats.critical} • high: {headerStats.high} • low:{" "}
          {headerStats.low}
        </span>
        <div style={{ marginLeft: "auto" }}>
          <button onClick={clearAll}>Clear all</button>
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          padding: 12,
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          background: "white",
          display: "grid",
          gridTemplateColumns: "1fr 1fr auto",
          gap: 10,
          alignItems: "center"
        }}
      >
        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
            Device
          </div>
          <select
            value={deviceId ?? ""}
            onChange={e => setDeviceId(Number(e.target.value))}
            style={{ width: "100%" }}
          >
            {devices.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} • {d.location}
              </option>
            ))}
          </select>
          {devices.length === 0 && (
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
              Add a device first.
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
            Event type
          </div>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{ width: "100%" }}
          >
            <option value="motion">Motion</option>
            <option value="intrusion">Intrusion</option>
            <option value="fire">Fire</option>
            <option value="gas">Gas</option>
          </select>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "end" }}>
          <button disabled={!deviceId} onClick={simulate}>
            Trigger event
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginTop: 10,
            padding: 10,
            borderRadius: 12,
            background: "#fee2e2",
            border: "1px solid #fecaca",
            color: "#991b1b"
          }}
        >
          {error}
        </div>
      )}

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        {events.map(e => (
          <div
            key={e.id}
            style={{
              padding: 12,
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ fontWeight: 700 }}>
                {e.type} {badge(e.severity || e.threat_level)}
              </div>
              <div style={{ marginLeft: "auto", opacity: 0.7, fontSize: 12 }}>
                {e.timestamp ? new Date(e.timestamp).toLocaleString() : ""}
              </div>
            </div>
            <div style={{ marginTop: 6, opacity: 0.85, fontSize: 13 }}>
              {e.device ? (
                <>
                  Device: <b>{e.device.name}</b> • {e.device.type} •{" "}
                  {e.device.location}
                </>
              ) : (
                <>Device: #{e.device_id}</>
              )}
              {typeof e.confidence === "number" && (
                <> • Confidence: {(e.confidence * 100).toFixed(0)}%</>
              )}
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div style={{ opacity: 0.7, marginTop: 8 }}>No events yet.</div>
        )}
      </div>
    </div>
  );
}