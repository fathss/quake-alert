import { Routes, Route } from "react-router-dom";
import Analisis from "./pages/Analisis";
import Notification from "./pages/Notification";
import LiveMap from "./components/LiveMap";
import Profile from "./pages/Profile";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LiveMap />} />
      <Route path="/analisis" element={<Analisis />} />
      <Route path="/notifikasi" element={<Notification />} />
      <Route path="/profil" element={<Profile />} />
    </Routes>
  );
}

export default AppRoutes;
