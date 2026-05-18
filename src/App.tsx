import { useLocation } from "react-router-dom";
import Sidebar from "./layouts/Sidebar";
import AppRoutes from "./AppRoutes";
import { useQuakeStore } from "./store/useQuakeStore";

export default function App() {
  const { isSidebarNotOpen } = useQuakeStore();
  const location = useLocation();
  const isLiveMap = location.pathname === "/";

  return (
    <div className="relative min-h-screen bg-gray-50 font-sans text-[var(--text)] overflow-x-hidden">
      <Sidebar />
      <main className={`transition-all duration-300 ease-out ${
        isLiveMap 
          ? "w-full h-screen" 
          : `min-h-screen ${isSidebarNotOpen ? "ml-0" : "ml-64"}`
      }`}>
        <AppRoutes />
      </main>
    </div>
  );
}
