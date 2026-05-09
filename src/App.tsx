import { useLocation } from "react-router-dom";
import Navbar from "./layouts/Navbar";
import Sidebar from "./layouts/Sidebar";

export default function App() {
  const location = useLocation();
  const hideNavbar = location.pathname === "/";

  return (
    <div className="relative min-h-screen bg-gray-50 font-sans text-[var(--text)]">
      {!hideNavbar && <Navbar />}
      <Sidebar />
    </div>
  );
}
