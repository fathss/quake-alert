import { Routes, Route } from "react-router-dom";
import Analisis from "./pages/Analisis";
import LiveMap from "./components/LiveMap";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LiveMap />} />
      <Route path="/analisis" element={<Analisis />} />
    </Routes>
  );
}

export default AppRoutes;
