import { useEffect, useState } from "react";
import { getDevices, addDevice, updateDevice } from "../api";

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState({
    name: "",
    type: "motion_sensor",
    location: "",
    status: "active"
  });

  useEffect(() => {
    load();
  }, []);

  const load = () => getDevices().then(setDevices);

  const create = async () => {
    await addDevice(form);
    setForm({ name: "", type: "motion_sensor", location: "", status: "active" });
    load();
  };

  const setStatus = async (id, status) => {
    const updated = await updateDevice(id, { status });
    setDevices(prev => prev.map(d => (d.id === id ? updated : d)));
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Devices</h2>
        <span style={{ opacity: 0.7 }}>{devices.length} total</span>
      </div>

      <div
        style={{
          marginTop: 12,
          padding: 12,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          background: "white",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr auto",
          gap: 10,
          alignItems: "end"
        }}
      >
        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
            Name
          </div>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Front Door Sensor"
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
            Type
          </div>
          <select
            value={form.type}
            onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
            style={{ width: "100%" }}
          >
            <option value="motion_sensor">Motion sensor</option>
            <option value="camera">Camera</option>
            <option value="door_lock">Door lock</option>
          </select>
        </div>
        <div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
            Location
          </div>
          <input
            value={form.location}
            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            placeholder="Living room"
            style={{ width: "100%" }}
          />
        </div>
        <button
          onClick={create}
          disabled={!form.name.trim() || !form.location.trim()}
        >
          Add device
        </button>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        {devices.map(d => (
          <div
            key={d.id}
            style={{
              padding: 12,
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white",
              display: "flex",
              gap: 12,
              alignItems: "center"
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>
                {d.name}{" "}
                <span style={{ fontWeight: 500, opacity: 0.7 }}>
                  ({d.type})
                </span>
              </div>
              <div style={{ opacity: 0.75, fontSize: 13 }}>{d.location}</div>
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 12, opacity: 0.7 }}>Status</span>
              <select
                value={d.status || "active"}
                onChange={e => setStatus(d.id, e.target.value)}
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
                <option value="offline">offline</option>
              </select>
            </div>
          </div>
        ))}
        {devices.length === 0 && (
          <div style={{ opacity: 0.7, marginTop: 8 }}>
            No devices yet. Add one above.
          </div>
        )}
      </div>
    </div>
  );
}