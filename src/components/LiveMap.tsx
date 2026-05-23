import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import { useQuakeStore } from "../store/useQuakeStore";
import "leaflet/dist/leaflet.css";
import { Bell, User, Activity, Clock, X, ChevronUp, ChevronDown, LogOut, Settings, ChevronRight, LogIn } from "lucide-react";
import FilterBar from "./FilterBar";
import { useNavigate } from "react-router-dom";

const sonarStyle = `
  @keyframes pulse-red {
    0% { transform: scale(0.8); opacity: 0.8; }
    100% { transform: scale(2.5); opacity: 0; }
  }
  @keyframes pulse-orange {
    0% { transform: scale(0.8); opacity: 0.6; }
    100% { transform: scale(2); opacity: 0; }
  }
  @keyframes pulse-gray {
    0% { transform: scale(0.8); opacity: 0.5; }
    100% { transform: scale(1.5); opacity: 0; }
  }

  .leaflet-popup-content-wrapper {
    padding: 0 !important;
    border-radius: 16px !important;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
    border: 1px solid #f3f4f6 !important;
    overflow: hidden;
  }
  .leaflet-popup-content {
    margin: 0 !important;
    width: 240px !important;
  }
  .leaflet-popup-close-button {
    color: #9CA3AF !important;
    padding: 12px 10px 0 0 !important;
    z-index: 10 !important;
  }
  .leaflet-popup-close-button:hover {
    color: #1C2434 !important;
    background: transparent !important;
  }

  @keyframes water-ripple {
    0% { transform: scale(0.6); opacity: 0.9; }
    100% { transform: scale(4.5); opacity: 0; }
  }

  .sonar-ripple {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    border-radius: 50%;
    will-change: transform, opacity;
    animation: water-ripple 2s cubic-bezier(0, 0.2, 0.8, 1) infinite;
    z-index: -1;
  }

  .ripple-red { animation: pulse-red 1.2s ease-out infinite; }
  .ripple-red-2 { animation: pulse-red 1.2s ease-out infinite; animation-delay: 0.6s; }
  .ripple-orange { animation: pulse-orange 2s ease-out infinite; }
  .ripple-orange-2 { animation: pulse-orange 2s ease-out infinite; animation-delay: 1s; }
  .ripple-gray { animation: pulse-gray 3s ease-out infinite; }
  .ripple-gray-2 { animation: pulse-gray 3s ease-out infinite; animation-delay: 1.5s; }
`;

interface QuakeData {
  id: number;
  lat: number;
  lng: number;
  magnitude: number;
  depth: number;
  location: string;
  dateTime: string;
}

export default function LiveMap() {
  const navigate = useNavigate();

  // 1. STATE PETA & FILTER (Asli)
  const [allEarthquakes, setAllEarthquakes] = useState<QuakeData[]>([]);
  const [latestQuake, setLatestQuake] = useState<QuakeData | null>(null);
  const [isLatestQuakeOpen, setIsLatestQuakeOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(window.innerWidth > 768);
  const isLoggedIn = !!localStorage.getItem("token");
  const { minMag, timeLimit, startDate, endDate } = useQuakeStore();
  const mapRef = useRef<L.Map | null>(null);

  // 2. STATE KHUSUS NAVBAR DROPDOWN
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [navAlerts, setNavAlerts] = useState<any[]>([]);
  const navMenuRef = useRef<HTMLDivElement>(null);

  // 👉 TAMBAHKAN EFFECT INI:
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Jika yang diklik BUKAN bagian dari menu kanan, maka tutup semua pop-up
      if (navMenuRef.current && !navMenuRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    }
    // Pasang sensor mousedown ke seluruh layar
    document.addEventListener("mousedown", handleClickOutside);
    // Bersihkan sensor saat komponen ditutup
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. FUNGSI HELPER WAKTU (Dinaikkan agar bisa diakses oleh useEffect Notif)
  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMin = Math.round((now.getTime() - past.getTime()) / 60000);

    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    return `${Math.floor(diffHour / 24)} hari lalu`;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("quake_user_name");
    localStorage.removeItem("quake_user_email");
    window.location.reload(); // Refresh untuk kembali ke mode tamu
  };

  // 4. FETCH DATA NAVBAR (Pop-up Notifikasi)
  useEffect(() => {
    axios.get("http://localhost:5100/api/earthquake?minMag=0&hours=24")
      .then((res) => {
        const mappedAlerts = res.data.slice(0, 3).map((q: any) => {
          const isCritical = q.magnitude >= 6.0;
          const isHigh = q.magnitude >= 5.0 && q.magnitude < 6.0;
          return {
            id: q.id,
            type: isCritical ? "Gempa Besar" : isHigh ? "Getaran Kuat" : "Gempa Sedang",
            magnitude: q.magnitude,
            location: q.location,
            timeAgo: getTimeAgo(q.dateTime),
            depth: q.depth ?? 10,
            lat: q.lat,
            lng: q.lng,
            severity: isCritical ? "critical" : isHigh ? "high" : "medium",
            isRead: false,
          };
        });
        setNavAlerts(mappedAlerts);
      })
      .catch((err) => console.error("Gagal load notif dropdown:", err));
  }, []);

  const unreadCount = navAlerts.filter((a) => !a.isRead).length;
  const handleRemoveNavAlert = (id: number) => setNavAlerts(navAlerts.filter((a) => a.id !== id));

  // 5. FETCH DATA MAP UTAMA
  useEffect(() => {
    const fetchAllQuakes = axios.get(`http://localhost:5100/api/earthquake?minMag=0`);
    const fetchLatestQuake = axios.get(`http://localhost:5100/api/earthquake/latest`);

    Promise.all([fetchAllQuakes, fetchLatestQuake])
      .then(([allRes, latestRes]) => {
        setAllEarthquakes(allRes.data);
        setLatestQuake(latestRes.data);
      })
      .catch((err) => {
        console.error("Gagal mengambil data gempa:", err);
      });
  }, []);

  const earthquakes = allEarthquakes.filter((q) => {
    const matchMag = q.magnitude >= minMag;
    const pastTime = new Date(q.dateTime).getTime();
    const nowTime = new Date().getTime();
    const diffInHours = (nowTime - pastTime) / (1000 * 60 * 60);

    let matchTime = false;
    if (timeLimit >= 9999) {
      matchTime = true;
    } else if (timeLimit === -1) {
      if (startDate && endDate) {
        const sTime = new Date(startDate).setHours(0, 0, 0, 0);
        const eTime = new Date(endDate).setHours(23, 59, 59, 999);
        matchTime = pastTime >= sTime && pastTime <= eTime;
      } else {
        matchTime = false;
      }
    } else {
      matchTime = diffInHours <= timeLimit;
    }
    return matchMag && matchTime;
  });

  const todayCount = earthquakes.length;
  const maxMag = earthquakes.length > 0 ? Math.max(...earthquakes.map((q) => q.magnitude)) : 0;

  const isLatestQuakeToday = latestQuake 
    ? new Date(latestQuake.dateTime).toDateString() === new Date().toDateString() 
    : false;

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-100 font-sans">
      <style>{sonarStyle}</style>

      {/* MAP CONTAINER */}
      <div className="absolute inset-0 z-0">
        <MapContainer center={[-2.5, 118]} zoom={5} zoomControl={false} className="w-full h-full" ref={mapRef}>
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">Carto</a> | BMKG'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {earthquakes.map((q) => {
            const mainColor = "#F94F16";
            const pastTime = new Date(q.dateTime).getTime();
            const nowTime = new Date().getTime();
            const diffInHours = (nowTime - pastTime) / (1000 * 60 * 60);

            const pulseDuration = diffInHours <= 168 ? `${(0.8 + (diffInHours / 168) * 2.2).toFixed(1)}s` : "3s";
            const dynamicOpacity = Math.max(0.4, 1 - (diffInHours / 24) * 0.6).toFixed(2);
            const radiusPixels = q.magnitude >= 6 ? 10 : q.magnitude >= 4 ? 7 : 4.5;
            const radiusMeters = Math.exp(q.magnitude / 1.2) * 1000;
            const isRecent = (latestQuake && q.id === latestQuake.id) || diffInHours <= timeLimit;

            const customIcon = L.divIcon({
              className: "bg-transparent",
              html: `
                <div style="position: relative; width: ${radiusPixels * 2}px; height: ${radiusPixels * 2}px;">
                  <div style="width: 100%; height: 100%; background: ${mainColor}; border: 1.5px solid white; box-shadow: 0 0 10px ${mainColor}66; border-radius: 50%; position: relative; z-index: 10; opacity: ${dynamicOpacity};">
                    <div class="sonar-ripple" style="background:${mainColor}; animation-duration: ${pulseDuration};"></div>
                    <div class="sonar-ripple" style="background:${mainColor}; animation-duration: ${pulseDuration}; animation-delay: ${(parseFloat(pulseDuration)/2)}s;"></div>
                  </div>
                  <div style="position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 4px; font-weight: 900; font-size: 11px; color: ${mainColor}; text-shadow: -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff; opacity: ${dynamicOpacity}; z-index: 20;">
                    ${q.magnitude.toFixed(1)}
                  </div>
                </div>
              `,
              iconSize: [radiusPixels * 2, radiusPixels * 2],
              iconAnchor: [radiusPixels, radiusPixels],
            });

            return (
              <div key={q.id}>
                {isRecent && (
                  <Circle center={[q.lat, q.lng]} radius={radiusMeters} pathOptions={{ color: mainColor, fillColor: mainColor, fillOpacity: 0.08, weight: 1.5, opacity: 0.3 * Number(dynamicOpacity) }} />
                )}
                <Marker position={[q.lat, q.lng]} icon={customIcon}>
                  <Popup>
                    <div className="bg-white p-3 md:p-4 font-sans">
                      <div className="flex justify-between items-start mb-3 border-b border-gray-100 pb-3">
                        <div>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Magnitudo</p>
                          <p className={`text-xl font-black leading-none ${q.magnitude >= 6 ? "text-red-500" : q.magnitude >= 4 ? "text-orange-500" : "text-gray-600"}`}>
                            {q.magnitude.toFixed(1)}
                          </p>
                        </div>
                        <div className="text-right pr-3">
                          <p className="text-[10px] font-bold text-[#1C2434]">{new Date(q.dateTime).toLocaleDateString("id-ID")}</p>
                          <p className="text-[9px] font-medium text-gray-400 mt-0.5">{new Date(q.dateTime).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })} WIB</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 mb-3">
                        <div className="mt-0.5 bg-red-50/80 p-1.5 rounded-lg text-red-500 shrink-0 text-xs">📍</div>
                        <h4 className="text-[#1C2434] font-bold text-xs leading-relaxed pt-0.5">{q.location}</h4>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-3 border border-gray-100">
                        <div>
                          <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mb-1">Kedalaman</p>
                          <p className="text-[11px] font-bold text-[#1C2434]">{q.depth} km</p>
                        </div>
                        <div>
                          <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mb-1">Koordinat</p>
                          <p className="text-[11px] font-bold text-[#1C2434]">{q.lat.toFixed(2)}, {q.lng.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </div>
            );
          })}
        </MapContainer>
      </div>

      {/* ============================================================== */}
      {/* HEADER LIVEMAP DENGAN POPUP NOTIFIKASI */}
      {/* ============================================================== */}
      <div className="absolute top-4 left-4 right-4 md:top-6 md:left-1/2 md:right-auto md:-translate-x-1/2 z-[60] flex items-center justify-between md:justify-center gap-2 md:gap-6 px-4 md:px-6 h-[46px] md:h-[50px] bg-white/90 backdrop-blur-md border border-gray-200 shadow-md rounded-2xl md:rounded-full">
        
        {/* LOGO & JUDUL */}
        <div className="flex items-center gap-1.5 md:gap-2">
          <Activity className="text-[#1C2434] w-[18px] h-[18px] md:w-6 md:h-6" />
          <h1 className="text-[15px] md:text-xl font-bold text-[#1C2434] tracking-tight mt-0.5">QuakeAlert</h1>
        </div>
        
        <div className="hidden md:block w-px h-6 bg-gray-300"></div>
        <span className="hidden md:inline-block text-sm font-medium text-gray-500">Web GIS Monitoring</span>
        
        {/* ===================== MENU KANAN ===================== */}
        <div ref={navMenuRef} className="flex items-center gap-1 md:gap-3 md:ml-4 md:border-l md:border-gray-300 md:pl-4 relative">
          
          {/* PEMBUNGKUS LONCENG & DROPDOWN */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsNotifOpen(!isNotifOpen);
                setIsProfileOpen(false);
              }}
              className={`relative p-1.5 md:p-2 rounded-full transition-colors ${
                isNotifOpen ? "bg-red-50 text-red-600" : "text-gray-600 hover:text-[#1C2434] hover:bg-gray-100"
              }`}
            >
              <Bell className="w-[18px] h-[18px] md:w-5 md:h-5" />
              {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 md:right-2 md:top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>}
            </button>

            {/* POPUP NOTIFIKASI (SOLUSI FIXED UNTUK HP, ABSOLUTE UNTUK LAPTOP) */}
            {isNotifOpen && (
              // PERBAIKAN: fixed top-[75px] left-4 right-4 untuk layar HP.
              <div className="fixed top-[75px] left-4 right-4 w-auto sm:absolute sm:top-[45px] sm:left-auto sm:right-0 md:-right-12 sm:w-[360px] md:w-[420px] overflow-hidden rounded-3xl border border-gray-200 bg-[#f8fafc] shadow-2xl flex flex-col max-h-[80vh] z-[9999] animate-in fade-in slide-in-from-top-4 duration-200 cursor-default text-left">
                
                <div className="px-5 py-4 border-b border-gray-200 bg-white flex justify-between items-center z-10 sticky top-0">
                  <h3 className="font-bold text-[#1C2434] text-sm tracking-wide">Peringatan Terbaru</h3>
                  {unreadCount > 0 && <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2.5 py-1 rounded-lg">{unreadCount} Baru</span>}
                </div>

                <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3">
                  {navAlerts.length === 0 ? (
                    <div className="py-8 text-center text-gray-400 text-sm font-medium">Kondisi saat ini terpantau aman.</div>
                  ) : (
                    navAlerts.map((alert) => (
                      <div key={alert.id} className="w-full bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col p-3 transition-all hover:shadow-md text-left">
                        
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md shrink-0 ${alert.magnitude >= 6 ? "bg-red-100 text-red-700" : alert.magnitude >= 5 ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-[#1C2434]"}`}>
                              M {alert.magnitude.toFixed(1)}
                            </span>
                            <span className="text-[10px] text-gray-500 font-medium truncate">
                              {alert.timeAgo}
                            </span>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleRemoveNavAlert(alert.id); }} 
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors shrink-0"
                          >
                            <X size={14} strokeWidth={3} />
                          </button>
                        </div>

                        <h3 className="text-sm font-bold text-[#1C2434] mb-1.5 line-clamp-1">{alert.type}</h3>

                        <div className="flex items-start gap-1.5 mb-2.5">
                          <span className="text-gray-400 shrink-0 text-xs mt-0.5">📍</span>
                          <p className="text-[11px] text-gray-500 font-medium leading-snug line-clamp-2">{alert.location}</p>
                        </div>

                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-2 mb-2">
                          <span className="text-[10px] text-gray-500">Kedalaman Pusat Gempa</span>
                          <span className="text-[10px] font-bold text-[#1C2434]">{alert.depth} km</span>
                        </div>
                        
                        {alert.magnitude >= 6 && (
                          <div className="mb-2 bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold py-1.5 px-2 rounded-lg flex items-center gap-1.5">
                            <span className="animate-pulse">⚠️</span> Potensi Tsunami Diterbitkan
                          </div>
                        )}
                        
                        <button 
                          onClick={() => navigate("/notifikasi")} 
                          className="w-full bg-white hover:bg-gray-50 text-[#1C2434] text-xs font-bold py-2 rounded-lg border border-gray-200 transition-colors"
                        >
                          Lihat Detail Notifikasi
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-3 border-t border-gray-200 bg-white">
                  <button onClick={() => navigate("/notifikasi")} className="w-full py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                    Buka Pusat Peringatan <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* PEMBUNGKUS PROFIL */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsProfileOpen(!isProfileOpen);
                setIsNotifOpen(false);
              }}
              className={`p-1.5 md:p-2 rounded-full transition-colors ${
                isProfileOpen ? "bg-gray-100 text-[#1C2434]" : "text-gray-600 hover:text-[#1C2434] hover:bg-gray-100"
              }`}
            >
              <User className="w-[18px] h-[18px] md:w-5 md:h-5" />
            </button>

            {/* POPUP PROFIL */}
            {isProfileOpen && (
              // PERBAIKAN: top-[85px] untuk mobile dan sm:top-[55px] untuk desktop agar ada celah (gap) yang rapi
              <div className="fixed top-[55px] right-4 w-[220px] sm:absolute sm:top-[55px] sm:right-0 sm:w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl z-[9999] animate-in fade-in slide-in-from-top-4 duration-200 text-left">
                
                {isLoggedIn ? (
                  // ==========================================
                  // TAMPILAN JIKA SUDAH LOGIN
                  // ==========================================
                  <>
                    <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                      <p className="text-xs font-bold text-[#1C2434]">
                        {localStorage.getItem("quake_user_name") || "Pengguna"}
                      </p>
                      <p className="text-[10px] text-gray-500 truncate">
                        {localStorage.getItem("quake_user_email") || "user@email.com"}
                      </p>
                    </div>
                    <button onClick={() => navigate("/profil")} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <User size={16} className="text-gray-400" /> Profil Saya
                    </button>
                    <button onClick={() => navigate("/profil")} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <Settings size={16} className="text-gray-400" /> Pengaturan
                    </button>
                    <div className="h-px w-full bg-gray-100"></div>
                    <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut size={16} className="text-red-500" /> Keluar
                    </button>
                  </>
                ) : (
                  // ==========================================
                  // TAMPILAN JIKA BELUM LOGIN (GUEST)
                  // ==========================================
                  <>
                    <div className="bg-slate-50 px-4 py-3 border-b border-gray-100">
                      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-0.5">Mode Tamu</p>
                      <p className="text-xs text-gray-500 font-medium leading-tight">Masuk untuk simpan setelan notifikasi.</p>
                    </div>
                    <button onClick={() => navigate("/profil")} className="flex w-full items-center gap-3 px-4 py-3.5 text-sm font-bold text-[#1C2434] hover:bg-gray-50 transition-colors">
                      <LogIn size={16} className="text-gray-400" /> Masuk / Daftar
                    </button>
                    <div className="h-px w-full bg-gray-100"></div>
                    <button onClick={() => navigate("/profil")} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                      <Settings size={16} className="text-gray-400" /> Pengaturan Publik
                    </button>
                  </>
                )}

              </div>
            )}
          </div>

        </div>
      </div>



      {/* WIDGET STATISTIK */}
      <div className="absolute bottom-24 left-4 md:bottom-6 md:left-6 z-[60] flex flex-col items-start gap-3">
        <div className={`flex flex-col gap-3 transition-all duration-300 origin-bottom-left ${isStatsOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4 pointer-events-none"}`}>
          <div className="flex items-center gap-3 px-4 py-2.5 bg-white/95 backdrop-blur-md border border-gray-100 rounded-2xl shadow-xl">
            <div className="text-red-500 bg-red-50 p-1.5 rounded-lg shrink-0"><Activity size={18} /></div>
            <div><h2 className="text-lg font-black text-[#1C2434] leading-none">{todayCount}</h2><p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">Total Gempa</p></div>
          </div>
          <div className="flex items-center gap-3 px-4 py-2.5 bg-white/95 backdrop-blur-md border border-gray-100 rounded-2xl shadow-xl">
            <div className="text-blue-500 bg-blue-50 p-1.5 rounded-lg shrink-0"><Clock size={18} /></div>
            <div><h2 className="text-lg font-black text-[#1C2434] leading-none">{maxMag.toFixed(1)}</h2><p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">Magnitudo Max</p></div>
          </div>
        </div>
        <button onClick={() => setIsStatsOpen(!isStatsOpen)} className="bg-white/95 backdrop-blur-md border border-gray-200 shadow-md rounded-full px-4 py-2.5 flex items-center gap-2 text-[#1C2434] hover:bg-gray-50 transition-all active:scale-95">
          <Activity size={16} className="text-red-500" /><span className="text-xs font-bold tracking-wide">Statistik</span>
          {isStatsOpen ? <ChevronDown size={14} className="text-gray-400 ml-1" /> : <ChevronUp size={14} className="text-gray-400 ml-1" />}
        </button>
      </div>

      <FilterBar />

      {/* ========================================================= */}
      {/* TOMBOL INFO TERKINI (Hanya muncul jika gempa terjadi hari ini) */}
      {/* ========================================================= */}
      {!isLatestQuakeOpen && isLatestQuakeToday && (
        <button onClick={() => setIsLatestQuakeOpen(true)} className="absolute top-[80px] md:top-8 right-4 md:right-6 z-[50] bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-full shadow-lg border border-gray-100 flex items-center gap-2 font-bold text-[#1C2434] text-xs transition-all hover:bg-gray-50 active:scale-95 animate-in fade-in zoom-in duration-200">
          <span className="text-red-500 animate-pulse text-sm">🚨</span> Info Terkini
        </button>
      )}

      {/* ========================================================= */}
      {/* KARTU GEMPA TERKINI (Hanya muncul jika gempa terjadi hari ini) */}
      {/* ========================================================= */}
      {isLatestQuakeOpen && isLatestQuakeToday && (
        <div className="absolute top-[72px] md:top-24 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-6 z-[50] w-[calc(100%-2rem)] md:w-80 bg-white/95 backdrop-blur-md rounded-2xl md:rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center px-4 md:px-5 pt-4 md:pt-5 pb-2">
            <h3 className="font-bold text-[#1C2434] text-sm tracking-wide">Gempa Terkini</h3>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black px-2.5 py-1 rounded-lg bg-gray-100 text-[#1C2434] border border-gray-200">M {latestQuake!.magnitude.toFixed(1)}</span>
              <button onClick={() => setIsLatestQuakeOpen(false)} className="w-6 h-6 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-red-500 rounded-full transition-colors"><X size={14} strokeWidth={3} /></button>
            </div>
          </div>
          <div className="flex items-center gap-4 md:gap-5 px-4 md:px-5 py-2 md:py-3">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-2xl md:text-3xl font-black text-white shadow-xl shrink-0 bg-[#1C2434] shadow-[#1C2434]/30 ring-4 ring-gray-50">
              {latestQuake!.magnitude.toFixed(1)}
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-[11px] md:text-xs text-[#1C2434]"><span className="text-gray-400 inline-block w-16 md:w-20">Kedalaman:</span><span className="font-bold">{latestQuake!.depth} km</span></p>
              <p className="text-[11px] md:text-xs text-[#1C2434]"><span className="text-gray-400 inline-block w-16 md:w-20">Waktu:</span><span className="font-bold">{getTimeAgo(latestQuake!.dateTime)}</span></p>
            </div>
          </div>
          <div className="px-4 md:px-5 py-2 flex items-start gap-2">
            <span className="text-gray-400 text-sm mt-0.5">📍</span><p className="text-[11px] md:text-xs text-gray-500 font-medium leading-relaxed line-clamp-2">{latestQuake!.location}</p>
          </div>
          {latestQuake!.magnitude >= 6 && (
            <div className="mx-4 md:mx-5 mt-2 bg-red-50 border border-red-100 text-red-600 text-[10px] md:text-xs font-bold py-2 md:py-2.5 px-3 rounded-xl flex items-center gap-2"><span className="text-xs md:text-sm">⚠️</span> Peringatan Tsunami Diterbitkan</div>
          )}
          <div className="p-4 md:p-5">
            <button
              onClick={() => {
                if (mapRef.current) {
                  const zoomLevel = latestQuake!.magnitude >= 6 ? 7 : latestQuake!.magnitude >= 4 ? 9 : 11;
                  mapRef.current.flyTo([latestQuake!.lat, latestQuake!.lng], zoomLevel, { animate: true, duration: 2.0, easeLinearity: 0.1, noMoveStart: true });
                }
              }}
              className="w-full bg-[#1C2434] hover:bg-gray-800 text-white text-[11px] md:text-sm font-bold py-2.5 md:py-3 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              Lokasi Peta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}