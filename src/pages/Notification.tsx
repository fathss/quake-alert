import { useState, useEffect } from "react";
import axios from "axios";
import { Check } from "lucide-react";
import NotificationDetailModal, { type SeismicDetail } from "../components/notification/NotificationDetailModal";
import NotificationCard from "../components/notification/NotificationCard";
import NotificationStatCard from "../components/notification/NotificationStatCard";
import * as signalR from "@microsoft/signalr";

// 1. STRUKTUR DATA DIPERBARUI SESUAI DATABASE BMKG
interface AlertData {
  id: number;
  type: string;
  magnitude: number;
  location: string;
  timeAgo: string;
  severity: "critical" | "high" | "medium";
  isRead: boolean;
  rawDateTime: string;
  depth: number;
  lat: number;
  lng: number;
}

type MagnitudeTone = "critical" | "high" | "medium";

const magnitudeToneStyles: Record<MagnitudeTone, { accent: string; unreadBg: string; unreadBorder: string; badgeBg: string; badgeText: string; shadow: string; }> = {
  critical: { accent: "var(--color-danger)", unreadBg: "color-mix(in srgb, var(--color-danger) 8%, white)", unreadBorder: "color-mix(in srgb, var(--color-danger) 28%, white)", badgeBg: "color-mix(in srgb, var(--color-danger) 16%, white)", badgeText: "var(--color-danger)", shadow: "inset 4px 0 0 var(--color-danger)", },
  high: { accent: "var(--color-warning)", unreadBg: "color-mix(in srgb, var(--color-warning) 10%, white)", unreadBorder: "color-mix(in srgb, var(--color-warning) 32%, white)", badgeBg: "color-mix(in srgb, var(--color-warning) 20%, white)", badgeText: "color-mix(in srgb, var(--color-warning) 72%, black)", shadow: "inset 4px 0 0 var(--color-warning)", },
  medium: { accent: "var(--color-primary)", unreadBg: "color-mix(in srgb, var(--color-primary) 7%, white)", unreadBorder: "color-mix(in srgb, var(--color-primary) 24%, white)", badgeBg: "color-mix(in srgb, var(--color-primary) 12%, white)", badgeText: "var(--color-primary) 40%", shadow: "inset 4px 0 0 var(--color-primary)", },
};

// --- KOMPONEN SKELETON LOADING TAMPILAN ---
const SkeletonNotificationCard = () => (
  <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex gap-4 w-full animate-pulse">
    <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0"></div>
    <div className="flex flex-col gap-2 flex-1 justify-center">
      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
    </div>
    <div className="w-8 h-8 rounded-lg bg-slate-100 shrink-0"></div>
  </div>
);

const SkeletonStatCard = () => (
  <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 w-full animate-pulse flex flex-col gap-4">
    <div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div>
    <div className="h-12 bg-slate-200 rounded w-1/3 mb-4"></div>
    <div className="flex justify-between gap-2 border-t border-slate-100 pt-4">
      <div className="h-10 bg-slate-100 rounded flex-1"></div>
      <div className="h-10 bg-slate-100 rounded flex-1"></div>
      <div className="h-10 bg-slate-100 rounded flex-1"></div>
    </div>
  </div>
);
// ------------------------------------------

// Fungsi menghitung selisih waktu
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

// Fungsi format tanggal rapi untuk Modal Detail
const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) + ", " + 
         date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + " WIB";
};

export default function Notification() {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true); // Default true agar skeleton langsung muncul
  const [activeFilter, setActiveFilter] = useState<"all" | "critical" | "high">("all");
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);

  // TARIK DATA DARI BACKEND
  useEffect(() => {
    setLoading(true);
    
    // 1. AMBIL DATA AWAL (24 JAM TERAKHIR) SAAT HALAMAN DIBUKA
    axios.get("http://localhost:5100/api/earthquake?minMag=0&hours=24")
      .then((res) => {
        const mappedAlerts: AlertData[] = res.data.map((q: any) => {
          const isCritical = q.magnitude >= 6.0;
          const isHigh = q.magnitude >= 5.0 && q.magnitude < 6.0;
          
          return {
            id: q.id,
            type: isCritical ? "Gempa Besar" : isHigh ? "Getaran Kuat" : "Gempa Sedang",
            magnitude: q.magnitude,
            location: q.location,
            timeAgo: getTimeAgo(q.dateTime), // Ini akan dihitung ulang secara otomatis oleh React
            severity: isCritical ? "critical" : isHigh ? "high" : "medium",
            isRead: false,
            rawDateTime: q.dateTime,
            depth: q.depth,
            lat: q.lat,
            lng: q.lng
          };
        });
        setAlerts(mappedAlerts);
      })
      .catch((err) => console.error("Gagal mengambil notifikasi:", err))
      .finally(() => setLoading(false));


    // 2. PASANG TELINGA SIGNALR UNTUK GEMPA BARU YANG DATANG TIBA-TIBA
    const connection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5100/quakehub") // Sesuai dengan app.MapHub di Program.cs
      .withAutomaticReconnect()
      .build();

    // Pastikan nama event SAMA PERSIS dengan di BmkgWorker ("ReciveNewQuake")
    connection.on("ReciveNewQuake", (newQuake: any) => {
      console.log("🚨 ALARM: Gempa Baru Masuk!", newQuake);
      
      // Terjemahkan data baru dari C# ke format kartu UI
      const isCritical = newQuake.magnitude >= 6.0;
      const isHigh = newQuake.magnitude >= 5.0 && newQuake.magnitude < 6.0;

      const newAlert: AlertData = {
        id: newQuake.id,
        type: isCritical ? "Gempa Besar" : isHigh ? "Getaran Kuat" : "Gempa Sedang",
        magnitude: newQuake.magnitude,
        location: newQuake.location,
        timeAgo: "Baru saja", // Karena baru masuk detik ini
        severity: isCritical ? "critical" : isHigh ? "high" : "medium",
        isRead: false, // Ditandai titik merah karena baru
        rawDateTime: newQuake.dateTime,
        depth: newQuake.depth,
        lat: newQuake.lat,
        lng: newQuake.lng
      };

      // Trik Sakti React: Masukkan gempa baru ke URUTAN PALING ATAS daftar,
      // dan geser sisa gempa lama ke bawah.
      setAlerts((prevAlerts) => [newAlert, ...prevAlerts]);
    });

    connection.start()
      .then(() => console.log("SignalR: Terhubung! Menunggu siaran gempa BMKG..."))
      .catch(err => console.error("SignalR: Gagal terhubung.", err));

    // Cleanup: Matikan koneksi saat user pindah ke halaman lain
    return () => {
      connection.off("ReciveNewQuake");
      connection.stop();
    };

  }, []);

  const filteredAlerts = alerts.filter((alert) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "critical") return alert.severity === "critical";
    if (activeFilter === "high") return alert.severity === "high";
    return true;
  });

  const getSeverityStyles = (severity: AlertData["severity"]) => ({ tone: severity });
  const getUnreadTone = (magnitude: number): MagnitudeTone => magnitude >= 6.0 ? "critical" : magnitude >= 5.0 ? "high" : "medium";
  const handleRemoveAlert = (id: number) => setAlerts(alerts.filter((alert) => alert.id !== id));
  const handleMarkAllRead = () => setAlerts(alerts.map((alert) => ({ ...alert, isRead: true })));
  const handleMarkAsRead = (id: number) => setAlerts(alerts.map((alert) => alert.id === id ? { ...alert, isRead: true } : alert));
  const getModalLevel = (severity: AlertData["severity"]) => severity === "critical" ? "danger" : severity === "high" ? "warning" : "success";
  
  const getStatusLabel = (severity: AlertData["severity"]) => {
    if (severity === "critical") return "Sangat Kuat (Kritis)";
    if (severity === "high") return "Kuat (Waspada)";
    return "Menengah (Aman)";
  };

  const mapAlertToDetail = (alert: AlertData): SeismicDetail => ({
    magnitude: alert.magnitude,
    statusText: getStatusLabel(alert.severity),
    updatedAgo: alert.timeAgo,
    datetimeLabel: formatDateTime(alert.rawDateTime),
    depthKm: alert.depth,
    latitude: alert.lat,
    longitude: alert.lng, 
    areaDescription: `Pusat gempa berada di ${alert.location}.`,
    potentialTitle: alert.severity === "critical" ? "Berpotensi Merusak / Tsunami" : "Potensi Dampak Lokal",
    potentialDescription: alert.severity === "critical" 
      ? "Guncangan kuat berpotensi menimbulkan kerusakan bangunan. Harap ikuti arahan BPBD setempat." 
      : "Pantau informasi resmi BMKG dan hindari area bangunan yang terlihat retak atau rentan.",
  });

  const unreadCount = alerts.filter((alert) => !alert.isRead).length;
  const criticalCount = alerts.filter((alert) => alert.severity === "critical").length;
  const highCount = alerts.filter((alert) => alert.severity === "high").length;
  const mediumCount = alerts.filter((alert) => alert.severity === "medium").length;

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-8 pt-20 md:pt-8 pb-20 md:pb-12 min-h-screen">
      {/* Struktur Header Tetap Ter-render Meskipun Sedang Loading */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Pusat Peringatan</h1>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex gap-2 bg-slate-100 p-1.5 rounded-lg overflow-x-auto w-full sm:w-auto relative">
            {/* Animasi titik biru ping untuk menandakan API sedang bekerja */}
            {loading && <div className="absolute top-1 right-2 w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>}
            
            {["Semua", "Kritis", "Tinggi"].map((label, idx) => {
              const filterValue = idx === 0 ? "all" : idx === 1 ? "critical" : "high";
              return (
                <button
                  key={idx}
                  onClick={() => setActiveFilter(filterValue)}
                  className={`px-4 py-1.5 rounded-md text-xs md:text-sm transition-all whitespace-nowrap shrink-0 ${
                    activeFilter === filterValue
                      ? "bg-white shadow-sm font-bold text-slate-900"
                      : "text-slate-500 hover:text-slate-800 font-medium"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleMarkAllRead}
            className="flex items-center justify-center gap-1.5 text-xs md:text-sm text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-3 py-2 rounded-lg transition-colors w-full sm:w-auto"
          >
            <Check size={16} />
            <span>Tandai semua telah dibaca</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Kolom Kanan (Statistik) */}
        <div className="order-1 lg:order-2">
          {loading ? (
            <SkeletonStatCard /> // Munculkan Kotak Abu-abu saat loading
          ) : (
            <NotificationStatCard
              totalCount={alerts.length}
              unreadCount={unreadCount}
              criticalCount={criticalCount}
              highCount={highCount}
              mediumCount={mediumCount}
            />
          )}
        </div>

        {/* Kolom Kiri (Daftar Alert) */}
        <div className="flex flex-col gap-3 order-2 lg:order-1">
          {loading ? (
            // Munculkan 4 baris kartu skeleton saat loading
            Array(4).fill(0).map((_, i) => <SkeletonNotificationCard key={i} />)
          ) : filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 py-16 text-slate-500 shadow-sm">
              <span className="text-4xl mb-3 opacity-50">✨</span>
              <p className="text-sm font-semibold">Tidak ada peringatan untuk filter ini.</p>
              <p className="text-xs text-slate-400 mt-1">Kondisi saat ini terpantau aman.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <NotificationCard
                key={alert.id}
                alert={alert}
                magnitudeToneStyles={magnitudeToneStyles}
                onCardClick={() => setSelectedAlert(alert)}
                onRemove={handleRemoveAlert}
                onMarkAsRead={handleMarkAsRead}
                getUnreadTone={getUnreadTone}
                getSeverityStyles={getSeverityStyles}
              />
            ))
          )}
        </div>
      </div>

      <NotificationDetailModal
        isOpen={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
        level={selectedAlert ? getModalLevel(selectedAlert.severity) : "danger"}
        detail={selectedAlert ? mapAlertToDetail(selectedAlert) : undefined}
      />
    </div>
  );
}