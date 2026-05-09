import { useLocation } from "react-router-dom";
import Navbar from "./layouts/Navbar";
import Sidebar from "./layouts/Sidebar";
import AppRoutes from "./AppRoutes";
import { useQuakeStore } from "./store/useQuakeStore";

export default function App() {
  const { isSidebarNotOpen } = useQuakeStore();
  const location = useLocation();
  const hideNavbar = location.pathname === "/";

  return (
    <div className="relative min-h-screen bg-gray-50 font-sans text-[var(--text)]">
      {!hideNavbar && <Navbar />}
      <Sidebar />
      <main className={`${isSidebarNotOpen ? "" : "ml-64"}`}>
        <AppRoutes />
      </main>
    </div>
  );
}
