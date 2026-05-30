import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Map, ChartNoAxesColumn, Bell, User, LogOut } from "lucide-react";
import SideBarMenuItem from "../components/SideBarMenuItem";
import { useQuakeStore } from "../store/useQuakeStore";

export default function Sidebar() {
  const { setSidebar } = useQuakeStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const isMapPage = location.pathname === "/";

  useEffect(() => {
    setSidebar(collapsed);
  }, [collapsed, setSidebar]);

  const isActive = (path: string): boolean => location.pathname === path;

  return (
    <>
      {/* ========================================================= */}
      {/* 1. SIDEBAR DESKTOP (Hanya muncul di md ke atas)           */}
      {/* ========================================================= */}
      <nav
        // 👉 PERUBAHAN 1: Ganti transition-[width] menjadi transition-all agar background & shadow ikut teranimasi
        className={`fixed left-0 bottom-0 top-0 z-[100] hidden md:flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
          isMapPage
            ? collapsed
              ? "w-20 bg-transparent border-transparent shadow-none pointer-events-none" // Menghilang & transparan
              : "w-64 bg-white/95 backdrop-blur-md border-r border-gray-200 shadow-2xl rounded-r-3xl pointer-events-auto"
            : `bg-white border-r border-gray-200 shadow-md pointer-events-auto ${
                collapsed ? "w-20" : "w-64"
              }`
        }`}
      >
        <div className="flex items-center pt-4 md:pt-6 mb-2 md:mb-4 px-4 pointer-events-auto shrink-0">
          <button
            onClick={() => setCollapsed((s) => !s)}
            className={`flex items-center justify-center w-[48px] h-[48px] rounded-2xl transition-all duration-300 ${
              isMapPage && collapsed
                ? "bg-white/90 backdrop-blur-md border border-gray-200 shadow-lg text-[#1C2434] hover:scale-105 hover:bg-white"
                : "bg-transparent border-transparent text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Menu size={22} />
          </button>
        </div>

        <div
          // 👉 PERUBAHAN 2: Hapus 'invisible', tambahkan '-translate-x-8' agar menu meluncur mulus ke kiri saat ditutup
          className={`flex flex-col h-full w-full whitespace-nowrap transition-all duration-300 px-4 ${
            isMapPage && collapsed 
              ? "opacity-0 -translate-x-8 pointer-events-none" 
              : "opacity-100 translate-x-0"
          }`}
        >
          <div className="flex flex-col gap-1 w-full">
            <SideBarMenuItem to="/" label="Peta Pantauan" icon={Map} collapsed={!isMapPage ? collapsed : false} end />
            <SideBarMenuItem to="/analisis" label="Analisis" icon={ChartNoAxesColumn} collapsed={!isMapPage ? collapsed : false} />
            <div className="h-px w-full bg-gray-200 my-3 transition-opacity duration-300" />
            <SideBarMenuItem to="/notifikasi" label="Notifikasi" icon={Bell} collapsed={!isMapPage ? collapsed : false} />
            <SideBarMenuItem to="/profil" label="Profil & Setting" icon={User} collapsed={!isMapPage ? collapsed : false} />
          </div>

          <div className="mt-auto w-full pb-6">
            <div className="h-px w-full bg-gray-200 my-3 transition-opacity duration-300" />
            <SideBarMenuItem to="/logout" label="Keluar" icon={LogOut} collapsed={!isMapPage ? collapsed : false} />
          </div>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* 2. BOTTOM NAVIGATION MOBILE (Hanya muncul di bawah md)    */}
      {/* ========================================================= */}
      <div 
        className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-t border-gray-100 px-4 pt-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-3xl"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }} 
      >
        <div className="flex justify-around items-center gap-1">
          <button onClick={() => navigate("/")} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${isActive("/") ? "text-red-500 scale-110" : "text-gray-400"}`}>
            <Map size={20} strokeWidth={isActive("/") ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Peta</span>
          </button>
          <button onClick={() => navigate("/analisis")} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${isActive("/analisis") ? "text-[#1C2434] scale-110" : "text-gray-400"}`}>
            <ChartNoAxesColumn size={20} strokeWidth={isActive("/analisis") ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Analisis</span>
          </button>
          <button onClick={() => navigate("/notifikasi")} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${isActive("/notifikasi") ? "text-[#1C2434] scale-110" : "text-gray-400"}`}>
            <Bell size={20} strokeWidth={isActive("/notifikasi") ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Notif</span>
          </button>
          <button onClick={() => navigate("/profil")} className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${isActive("/profil") ? "text-[#1C2434] scale-110" : "text-gray-400"}`}>
            <User size={20} strokeWidth={isActive("/profil") ? 2.5 : 2} />
            <span className="text-[10px] font-bold">Profil</span>
          </button>
        </div>
      </div>
    </>
  );
}