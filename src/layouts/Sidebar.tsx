import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Map, ChartNoAxesColumn, Bell, User, LogOut } from "lucide-react";
import SideBarMenuItem from "../components/SideBarMenuItem";
import { useQuakeStore } from "../store/useQuakeStore";

export default function Sidebar() {
  const { setSidebar } = useQuakeStore();

  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const isMapPage = location.pathname === "/";

  useEffect(() => {
    setSidebar(collapsed);
  }, [collapsed]);

  return (
    <nav
      className={`absolute left-0 bottom-0 z-[90] flex flex-col pt-6 px-3 pb-5 gap-1 ${
        isMapPage
          ? collapsed
            ? "top-0"
            : "top-0 bg-white border-r border-[var(--border)] shadow-md rounded-r-3xl"
          : "top-16 bg-white border-r border-[var(--border)] shadow-md"
      } ${collapsed ? "w-18" : "w-64"}`}
    >
      <div
        className={`flex items-center ${isMapPage && collapsed ? "justify-center px-1 py-3" : "justify-between px-1 py-3"}`}
      >
        <button
          onClick={() => setCollapsed((s) => !s)}
          aria-label="Toggle menu"
          className={`p-3 transition-colors ${
            isMapPage && collapsed
              ? "rounded-full bg-white text-gray-600 shadow-md border border-[var(--border)] hover:bg-gray-50"
              : "rounded-full text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Menu size={20} />
        </button>
      </div>

      {!(isMapPage && collapsed) && (
        <>
          <div className="flex flex-col gap-1 mt-2">
            <SideBarMenuItem
              to="/"
              label="Peta Pantauan"
              icon={Map}
              collapsed={collapsed}
              end
            />

            <SideBarMenuItem
              to="/analisis"
              label="Analisis"
              icon={ChartNoAxesColumn}
              collapsed={collapsed}
            />

            <div className="h-px bg-gray-200 my-2"></div>

            <SideBarMenuItem
              to="/notifikasi"
              label="Notifikasi"
              icon={Bell}
              collapsed={collapsed}
            />

            <SideBarMenuItem
              to="/profil"
              label="Profil & Setting"
              icon={User}
              collapsed={collapsed}
            />
          </div>

          <div className="mt-auto px-1 w-full">
            <div className="h-px bg-gray-200 my-2" />
            <SideBarMenuItem
              to="/logout"
              label="Keluar"
              icon={LogOut}
              collapsed={collapsed}
              ariaLabel="Keluar"
            />
          </div>
        </>
      )}
    </nav>
  );
}
