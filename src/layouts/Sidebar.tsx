import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Map, ChartNoAxesColumn, Bell, User, LogOut } from "lucide-react";
import SideBarMenuItem from "../components/SideBarMenuItem";
import { useQuakeStore } from "../store/useQuakeStore";

export default function Sidebar() {
  const { setSidebar } = useQuakeStore();
  
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const isMapPage = location.pathname === "/";

  useEffect(() => {
    setSidebar(collapsed);
  }, [collapsed, setSidebar]);

  return (
    <nav
      className={`fixed left-0 bottom-0 top-0 z-[100] flex flex-col overflow-hidden transition-all duration-300 ease-out ${
        isMapPage
          ? collapsed
            ? "w-24 bg-transparent shadow-none pointer-events-none"
            : "w-64 bg-white/95 backdrop-blur-md border-r border-gray-200 shadow-2xl rounded-r-3xl pointer-events-auto"
          : `bg-white border-r border-gray-200 shadow-md pointer-events-auto ${
              collapsed ? "w-20" : "w-64"
            }`
      }`}
    >
      {/* 1. TOMBOL HAMBURGER: Pakai justify-center saat collapsed agar pas di tengah */}
      <div className={`flex items-center pt-6 mb-4 pointer-events-auto shrink-0 ${
        collapsed ? "justify-center w-full" : "px-5"
      }`}>
        <button
          onClick={() => setCollapsed((s) => !s)}
          aria-label="Toggle menu"
          className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 ${
            isMapPage && collapsed
              ? "bg-white shadow-md text-[#1C2434] hover:scale-105"
              : "bg-transparent text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Menu size={22} />
        </button>
      </div>

      {/* 2. AREA MENU: Pakai items-center saat collapsed agar ikon berbaris rapi di tengah */}
      <div
        className={`flex flex-col h-full w-full whitespace-nowrap transition-opacity duration-300 pointer-events-auto ${
          collapsed ? "px-2 items-center" : "px-4"
        } ${
          isMapPage && collapsed ? "opacity-0 invisible pointer-events-none" : "opacity-100 visible"
        }`}
      >
        <div className={`flex flex-col gap-1 w-full ${collapsed ? "items-center" : ""}`}>
          <SideBarMenuItem to="/" label="Peta Pantauan" icon={Map} collapsed={!isMapPage ? collapsed : false} end />
          <SideBarMenuItem to="/analisis" label="Analisis" icon={ChartNoAxesColumn} collapsed={!isMapPage ? collapsed : false} />
          
          {/* Garis Pemisah: Dikecilkan jadi w-8 saat collapsed agar tidak nabrak pinggir */}
          <div className={`h-px bg-gray-200 my-3 shrink-0 ${collapsed ? "w-8" : "mx-2"}`}></div>
          
          <SideBarMenuItem to="/notifikasi" label="Notifikasi" icon={Bell} collapsed={!isMapPage ? collapsed : false} />
          <SideBarMenuItem to="/profil" label="Profil & Setting" icon={User} collapsed={!isMapPage ? collapsed : false} />
        </div>

        <div className={`mt-auto w-full pb-6 ${collapsed ? "flex flex-col items-center" : ""}`}>
          <div className={`h-px bg-gray-200 my-3 shrink-0 ${collapsed ? "w-8" : "mx-2"}`} />
          <SideBarMenuItem to="/logout" label="Keluar" icon={LogOut} collapsed={!isMapPage ? collapsed : false} ariaLabel="Keluar" />
        </div>
      </div>
    </nav>
  );
}