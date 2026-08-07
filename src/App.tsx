import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "./pages/patient/Login";
import { Appointment } from "./pages/patient/Appointment";
import { PreCheckIn } from "./pages/patient/PreCheckIn";
import { HospitalPass } from "./pages/patient/HospitalPass";
import { LiveQueue } from "./pages/patient/LiveQueue";
import { Dashboard } from "./pages/dashboard/Dashboard";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/appointment" element={<Appointment />} />
      <Route path="/precheckin" element={<PreCheckIn />} />
      <Route path="/pass" element={<HospitalPass />} />
      <Route path="/queue" element={<LiveQueue />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
