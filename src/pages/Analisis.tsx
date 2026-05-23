import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Activity, AlertTriangle, Waves, MapPin, Loader2, Globe2, CalendarDays } from "lucide-react";
import { MapContainer, TileLayer, CircleMarker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useQuakeStore } from "../store/useQuakeStore";

// --- INTERFACES ---
interface HotspotRow { rank: number; wilayah: string; kejadian: number; level: "Ekstrem" | "Tinggi" | "Sedang" | "Normal"; }

const LEVEL_STYLE: Record<HotspotRow["level"], string> = {
  Ekstrem: "bg-red-100 text-red-700", Tinggi: "bg-orange-100 text-orange-600",
  Sedang: "bg-yellow-100 text-yellow-700", Normal: "bg-gray-100 text-gray-500",
};

// KOMPONEN OVERLAY LOADER
const CardOverlayLoader = ({ isLoading }: { isLoading: boolean }) => {
  if (!isLoading) return null;
  return (
    <div className="absolute inset-0 z-[10] bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-200 rounded-2xl">
      <Loader2 className="w-8 h-8 text-[#1B2A4A] animate-spin" />
    </div>
  );
};

// KOMPONEN STAT CARD DENGAN SKELETON
function StatCardItem({ icon, iconBg, label, value, isLoading }: { icon: React.ReactNode; iconBg: string; label: string; value: string | number; isLoading: boolean; }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 flex flex-col justify-center transition-all hover:shadow-md">
      <div className="flex items-center gap-3 md:gap-3.5">
        <div className={`w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
        {isLoading ? (
          <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
        ) : (
          <p className="text-2xl md:text-3xl font-black text-[#1B2A4A] leading-none tracking-tight">
            {value}
          </p>
        )}
      </div>
      <p className="text-[11px] md:text-xs text-gray-500 font-medium mt-3 md:mt-4 leading-snug line-clamp-2">
        {label}
      </p>
    </div>
  );
}

// --- Tooltips ---
const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1B2A4A] text-white px-3 py-2 rounded-xl text-sm shadow-lg">
        <p className="font-semibold">{label}</p>
        <p>{payload[0].value.toLocaleString()} gempa</p>
      </div>
    );
  }
  return null;
};

const CustomLineTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 shadow-lg px-3 py-2 rounded-xl text-sm">
        <p className="font-semibold text-[#1B2A4A] mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analisis() {
  const [activeYear, setActiveYear] = useState(new Date().getFullYear().toString()); 
  const [dataAnalitik, setDataAnalitik] = useState<any>(null);
  const [mapData, setMapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 👉 STATE UNTUK MENCEGAH LAG SAAT SIDEBAR BERGERAK
  const isSidebarNotOpen = useQuakeStore((state) => state.isSidebarNotOpen);
  const [isSidebarMoving, setIsSidebarMoving] = useState(false);

  useEffect(() => {
    setIsSidebarMoving(true);
    const timer = setTimeout(() => {
      setIsSidebarMoving(false);
    }, 300); // Tunda render grafik selama 300ms
    return () => clearTimeout(timer);
  }, [isSidebarNotOpen]);

  // FETCH DATA
  useEffect(() => {
    setLoading(true);
    const fetchSummary = axios.get(`http://localhost:5100/api/earthquake/summary?year=${activeYear}`);
    const fetchMap = axios.get(`http://localhost:5100/api/earthquake?minMag=0&year=${activeYear}`);

    Promise.all([fetchSummary, fetchMap])
      .then(([summaryRes, mapRes]) => {
        setDataAnalitik(summaryRes.data);
        setMapData(mapRes.data);
      })
      .catch((err) => {
        console.error("Gagal mengambil data:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeYear]);

  const stat = dataAnalitik?.stat || { total: 0, bigQuakes: 0, avgMagnitude: 0, affectedAreas: 0, totalDelta: 0, bigQuakesDelta: 0, avgMagDelta: 0, affectedAreasDelta: 0 };
  const magSummary = dataAnalitik?.magSummary || { globalAvg: 0, peakMag: 0, peakLocation: "-", peakYear: "-", scaleBelow4: 0, scale4to6: 0, scaleAbove6: 0 };
  const yearlyData = dataAnalitik?.yearlyData || [];
  const magYearly = dataAnalitik?.magYearly || [];
  const monthlyData = dataAnalitik?.monthlyData || [];
  const hotspots = dataAnalitik?.hotspots || [];
  const dynamicYears = yearlyData.length > 0 ? yearlyData.map((d: any) => d.year).reverse() : [activeYear];

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-8 pb-20 md:pb-12 min-h-screen pt-10 md:pt-8 font-sans bg-gray-50/50">

      {/* ========================================================= */}
      {/* HEADER UTAMA */}
      {/* ========================================================= */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-[#1B2A4A] tracking-tight mb-1">Pusat Analisis Data</h1>
      </div>

      {/* ========================================================= */}
      {/* ZONA 1: DATA HISTORIS (KESELURUHAN WAKTU) */}
      {/* ========================================================= */}
      <div className="mb-12 relative">
        <div className="flex items-center gap-2.5 mb-5 border-b border-gray-200 pb-3">
          <Globe2 className="text-[#1B2A4A]" size={20} />
          <h2 className="text-lg font-bold text-[#1B2A4A]">Ringkasan Historis Keseluruhan</h2>
          <span className="ml-auto text-[10px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5 bg-white">ALL TIME</span>
        </div>

        {/* SUMMARY CARDS (GLOBAL) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-5 text-blue-900"><Waves size={100} /></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Rata-rata Global</p>
            {loading && !dataAnalitik ? <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" /> : <p className="text-3xl font-black text-[#1B2A4A]">M {magSummary.globalAvg}</p>}
          </div>

          <div className="bg-gradient-to-br from-red-50 to-white rounded-2xl border border-red-100 shadow-sm p-5 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-10 text-red-500"><AlertTriangle size={100} /></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-1">Rekor Puncak Tertinggi</p>
            {loading && !dataAnalitik ? (
              <div className="h-8 w-20 bg-red-200 rounded animate-pulse" />
            ) : (
              <>
                <p className="text-3xl font-black text-red-600">M {magSummary.peakMag}</p>
                <p className="text-xs text-red-400 mt-1 font-semibold line-clamp-1">{magSummary.peakLocation} ({magSummary.peakYear})</p>
              </>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col justify-center relative">
            <CardOverlayLoader isLoading={loading && !dataAnalitik} />
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Distribusi Skala Keseluruhan</p>
            <div className="space-y-2.5">
              {[
                { label: "M < 4", pct: magSummary.scaleBelow4, color: "bg-gray-300" },
                { label: "M 4–5.9", pct: magSummary.scale4to6, color: "bg-orange-400" },
                { label: "M ≥ 6", pct: magSummary.scaleAbove6, color: "bg-red-500" },
              ].map(({ label, pct, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-gray-500 w-14">{label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-black text-[#1B2A4A] w-8 text-right">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* GRAFIK HISTORIS (BAR & LINE) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden min-w-0">
            <CardOverlayLoader isLoading={loading && !dataAnalitik} />
            <div className="mb-4">
              <p className="font-bold text-[#1B2A4A] text-sm">Tren Jumlah Gempa per Tahun</p>
            </div>
            
            {/* 👉 PROTEKSI RENDER GRAFIK BAR */}
            <div className="h-56 w-full mt-2">
              {isSidebarMoving ? (
                <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl flex items-center justify-center border border-slate-100">
                  <span className="text-xs font-bold text-slate-400">Menyesuaikan Layout...</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearlyData} barCategoryGap="20%">
                    <CartesianGrid vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} interval={0} angle={-45} textAnchor="end" />
                    <YAxis tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} width={30} />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(27,42,74,0.04)" }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {yearlyData.map((entry: any, index: number) => (
                        <rect key={index} fill={entry.year === activeYear ? "#ef4444" : "#c7d0e0"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative overflow-hidden min-w-0">
            <CardOverlayLoader isLoading={loading && !dataAnalitik} />
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-bold text-[#1B2A4A] text-sm">Evolusi Kekuatan Magnitudo</p>
              </div>
              <div className="flex gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest"><span className="w-3 border-t-2 border-gray-400" /> Rata-rata</span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-red-400 uppercase tracking-widest"><span className="w-3 border-t-2 border-red-400 border-dashed" /> Puncak</span>
              </div>
            </div>

            {/* 👉 PROTEKSI RENDER GRAFIK LINE TAHUNAN */}
            <div className="h-56 w-full mt-2">
              {isSidebarMoving ? (
                <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl flex items-center justify-center border border-slate-100">
                  <span className="text-xs font-bold text-slate-400">Menyesuaikan Layout...</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={magYearly}>
                    <CartesianGrid vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} interval={0} angle={-45} textAnchor="end" />
                    <YAxis tickFormatter={(v) => `M ${v}`} tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} domain={['dataMin - 1', 'dataMax + 1']} width={35} />
                    <Tooltip content={<CustomLineTooltip />} />
                    <Line type="monotone" dataKey="avg" name="Rata-rata" stroke="#374151" strokeWidth={2.5} dot={{ r: 0 }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="peak" name="Puncak" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 0 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ZONA 2: ANALISIS TAHUNAN (DIPENGARUHI FILTER) */}
      {/* ========================================================= */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="text-[#1B2A4A]" size={20} />
            <h2 className="text-lg font-bold text-[#1B2A4A]">Analisis Spesifik Tahun</h2>
          </div>

          <div className="relative group">
            <div className="flex items-center gap-1 bg-white border border-gray-200/80 rounded-xl px-1.5 py-1.5 shadow-sm overflow-x-auto flex-nowrap w-full max-w-[300px] sm:max-w-[400px] relative scrollbar-hide">
              {loading && dataAnalitik && (
                <div className="absolute top-1 right-2 w-2 h-2 rounded-full bg-blue-500 animate-ping z-20"></div>
              )}
              {dynamicYears.map((y: string) => (
                <button
                  key={y}
                  onClick={() => setActiveYear(y)}
                  className={`px-5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    activeYear === y 
                      ? "bg-[#1B2A4A] text-white shadow-md scale-105" 
                      : "text-gray-400 hover:text-[#1B2A4A] hover:bg-gray-50"
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none z-10 rounded-r-xl"></div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-4">
          <StatCardItem isLoading={loading} icon={<Activity size={18} className="text-rose-500" />} iconBg="bg-rose-50" label={`Total Gempa (${activeYear})`} value={stat.total.toLocaleString()} />
          <StatCardItem isLoading={loading} icon={<AlertTriangle size={18} className="text-orange-500" />} iconBg="bg-orange-50" label={`Gempa M ≥ 5.0 (${activeYear})`} value={stat.bigQuakes} />
          <StatCardItem isLoading={loading} icon={<Waves size={18} className="text-blue-500" />} iconBg="bg-blue-50" label={`Rata-rata Magnitudo (${activeYear})`} value={stat.avgMagnitude} />
          <StatCardItem isLoading={loading} icon={<MapPin size={18} className="text-teal-500" />} iconBg="bg-teal-50" label={`Wilayah Terdampak (${activeYear})`} value={stat.affectedAreas} />
        </div>

        {/* HEATMAP & HOTSPOT TAHUNAN */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 mb-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 flex flex-col relative overflow-hidden min-w-0">
            <CardOverlayLoader isLoading={loading} />
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-bold text-[#1B2A4A] text-sm">Peta Densitas Gempa ({activeYear})</p>
              </div>
              <span className="text-[9px] font-bold tracking-widest text-white bg-red-500 rounded px-2 py-0.5 shadow-sm">HEATMAP</span>
            </div>
            
            {/* 👉 PROTEKSI RENDER PETA LEAFLET */}
            <div className="mt-2 flex-1 rounded-xl overflow-hidden border border-gray-200 min-h-[250px] relative z-0">
              {isSidebarMoving ? (
                <div className="w-full h-full bg-slate-50 animate-pulse flex items-center justify-center">
                   <MapPin className="text-slate-300 w-8 h-8 animate-bounce" />
                </div>
              ) : (
                <>
                  <MapContainer center={[-2.5, 118]} zoom={4} zoomControl={true} dragging={true} scrollWheelZoom={true} className="w-full h-full z-0 absolute inset-0">
                    <TileLayer attribution='&copy; Carto' url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                    {mapData && mapData.map((quake: any) => (
                      <CircleMarker key={quake.id} center={[quake.lat, quake.lng]} radius={6} pathOptions={{ color: "transparent", fillColor: "#ef4444", fillOpacity: 0.4 }} />
                    ))}
                  </MapContainer>
                  <div className="absolute bottom-3 left-3 z-[1000] bg-white/90 backdrop-blur px-2 py-1.5 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2 pointer-events-none">
                    <div className="w-16 h-2 rounded-full bg-gradient-to-r from-red-500/10 to-red-600"></div>
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Kepadatan</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 relative">
            <CardOverlayLoader isLoading={loading} />
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-bold text-[#1B2A4A] text-sm">Top Hotspot Wilayah ({activeYear})</p>
              </div>
            </div>
            <div className="space-y-0 overflow-x-auto">
              <div className="grid grid-cols-[20px_1fr_56px_56px] md:grid-cols-[24px_1fr_64px_56px] gap-2 pb-2 border-b border-gray-100 mb-1">
                <span className="text-[9px] font-bold text-gray-400">#</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Wilayah</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider text-right">Total</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider text-right">Level</span>
              </div>
              {hotspots && hotspots.length > 0 ? hotspots.map((row: HotspotRow) => (
                <div key={row.rank} className="grid grid-cols-[20px_1fr_56px_56px] md:grid-cols-[24px_1fr_64px_56px] gap-2 items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xs font-bold text-gray-400">{row.rank}</span>
                  <span className="text-xs font-bold text-[#1B2A4A] truncate">{row.wilayah}</span>
                  <span className="text-[11px] font-medium text-gray-500 text-right">{row.kejadian.toLocaleString()}</span>
                  <div className="flex justify-end">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md text-center w-full max-w-[60px] ${LEVEL_STYLE[row.level]}`}>{row.level}</span>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-center text-gray-400 py-6">Data tidak cukup untuk tahun {activeYear}.</p>
              )}
            </div>
          </div>
        </div>

        {/* GRAFIK BULANAN (TAHUNAN) */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5 relative overflow-hidden min-w-0">
          <CardOverlayLoader isLoading={loading} />
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Distribusi Bulanan pada Tahun {activeYear}</p>
            </div>
            <span className="text-[9px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5">LINE</span>
          </div>

          {/* 👉 PROTEKSI RENDER GRAFIK LINE BULANAN */}
          <div className="h-56 w-full mt-2">
            {isSidebarMoving ? (
              <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl flex items-center justify-center border border-slate-100">
                <span className="text-xs font-bold text-slate-400">Menyesuaikan Layout...</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} tickLine={false} axisLine={false} width={35} />
                  <Tooltip content={<CustomLineTooltip />} />
                  <Line type="monotone" dataKey="count" name="Kejadian" stroke="#1B2A4A" strokeWidth={3} dot={{ r: 4, fill: "#fff", stroke: "#1B2A4A", strokeWidth: 2 }} activeDot={{ r: 6, fill: "#ef4444", strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}