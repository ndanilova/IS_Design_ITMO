import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Events from "./pages/Events";
import Notifications from "./pages/Notifications";
import Navbar from "./components/Navbar";

function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div>
      <Navbar setPage={setPage} />

      {page === "dashboard" && <Dashboard />}
      {page === "devices" && <Devices />}
      {page === "events" && <Events />}
      {page === "notifications" && <Notifications />}
    </div>
  );
}

export default App;