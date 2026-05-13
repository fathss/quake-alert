import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import { useQuakeStore } from "../store/useQuakeStore";
import "leaflet/dist/leaflet.css";
import { Bell, User, Activity, Clock } from "lucide-react";
import FilterBar from "./FilterBar";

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

  .sonar-emitter {
    position: relative;
    border-radius: 50%;
    z-index: 10;
  }
  .sonar-ripple {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    border-radius: 50%;
    will-change: transform, opacity;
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
  const [allEarthquakes, setAllEarthquakes] = useState<QuakeData[]>([]);
  const { minMag, setNotifOpen, setProfileOpen, timeLimit, startDate, endDate } = useQuakeStore();
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    axios
      .get(`http://localhost:5100/api/earthquake?minMag=0`)
      .then((res) => {
        setAllEarthquakes(res.data);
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
        matchTime = true;
      }
    } else {
      matchTime = diffInHours <= timeLimit;
    }

    return matchMag && matchTime;
  });

  const getColor = (mag: number) => {
    if (mag >= 6) return "#EF4444";
    if (mag >= 4) return "#F97316";
    return "#9DA5B4";
  };

  const todayCount = earthquakes.length;
  const maxMag =
    earthquakes.length > 0
      ? Math.max(...earthquakes.map((q) => q.magnitude))
      : 0;
  const latestQuake = earthquakes.length > 0 ? earthquakes[0] : null;

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMin = Math.round((now.getTime() - past.getTime()) / 60000);

    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    return `${diffHour} jam lalu`;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-100 font-sans">
      <style>{sonarStyle}</style>

      <div className="absolute inset-0 z-0">
        <MapContainer
          center={[-2.5, 118]}
          zoom={5}
          zoomControl={false}
          className="w-full h-full"
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">Carto</a> | Data source: <a href="https://data.bmkg.go.id/gempabumi/" target="_blank" rel="noreferrer">BMKG</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {earthquakes.map((q) => {
            const color = getColor(q.magnitude);
            const radiusMeters = Math.exp(q.magnitude / 1.2) * 1000;

            const pastTime = new Date(q.dateTime).getTime();
            const nowTime = new Date().getTime();
            const diffInHours = (nowTime - pastTime) / (1000 * 60 * 60);

            const dynamicOpacity = Math.max(0.3, 1 - (diffInHours / 24) * 0.7).toFixed(2);

            const isRecent = (latestQuake && q.id === latestQuake.id) || diffInHours <= timeLimit;

            const baseRadius = q.magnitude >= 6 ? 8 : q.magnitude >= 4 ? 6 : 4;
            const radiusPixels = isRecent ? baseRadius + 2 : baseRadius;

            let rippleClass = "ripple-gray";
            let rippleClass2 = "ripple-gray-2";
            if (q.magnitude >= 6) {
              rippleClass = "ripple-red";
              rippleClass2 = "ripple-red-2";
            } else if (q.magnitude >= 4) {
              rippleClass = "ripple-orange";
              rippleClass2 = "ripple-orange-2";
            }

            const customIcon = L.divIcon({
              className: "bg-transparent",
              html: isRecent ? 
              `
                <div class="sonar-emitter" style="
                    width:${radiusPixels * 2}px; 
                    height:${radiusPixels * 2}px; 
                    background:${color}; 
                    border:2px solid rgba(255,255,255,0.9); 
                    box-shadow: 0 0 12px ${color};
                    opacity: ${dynamicOpacity};
                  ">
                    <div class="sonar-ripple ${rippleClass}" style="background:${color};"></div>
                    <div class="sonar-ripple ${rippleClass2}" style="background:${color};"></div>
                </div>
              `
              :
              `
                <div class="relative flex items-center justify-center" style="opacity: ${dynamicOpacity};">
                  <div style="
                    width:${radiusPixels * 2}px; 
                    height:${radiusPixels * 2}px; 
                    background:${color}; 
                    border:1px solid rgba(255,255,255,0.8); 
                    border-radius:50%; 
                  "></div>
                </div>`,
              iconSize: [radiusPixels * 2, radiusPixels * 2],
              iconAnchor: [radiusPixels, radiusPixels],
            });

            return (
              <div key={q.id}>
                {isRecent && (
                  <Circle
                    center={[q.lat, q.lng]}
                    radius={radiusMeters}
                    pathOptions={{
                      color: color,
                      fillColor: color,
                      fillOpacity: 0.08,
                      weight: 1.5,
                      opacity: 0.3 * Number(dynamicOpacity),
                    }}
                  />
                )}

                <Marker position={[q.lat, q.lng]} icon={customIcon}>
                  <Popup>
                    <div className="bg-white p-4 font-sans">
                      {/* Header: Magnitudo & Waktu */}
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

                      {/* Baris Lokasi */}
                      <div className="flex items-start gap-2.5 mb-3">
                        <div className="mt-0.5 bg-red-50/80 p-1.5 rounded-lg text-red-500 shrink-0 text-xs">📍</div>
                        <h4 className="text-[#1C2434] font-bold text-xs leading-relaxed pt-0.5">
                          {q.location}
                        </h4>
                      </div>

                      {/* Grid Kedalaman & Koordinat */}
                      <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-3 border border-gray-100">
                        <div>
                          <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mb-1">Kedalaman</p>
                          <p className="text-[11px] font-bold text-[#1C2434]">{q.depth} km</p>
                        </div>
                        <div>
                          <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mb-1">Koordinat</p>
                          <p className="text-[11px] font-bold text-[#1C2434]">
                            {q.lat.toFixed(2)}, {q.lng.toFixed(2)}
                          </p>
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

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-6 px-6 py-3 bg-white/80 backdrop-blur-md border border-gray-200 shadow-md rounded-full">
        <div className="flex items-center gap-2">
          <Activity className="text-[#1C2434]" size={24} />
          <h1 className="text-xl font-bold text-[#1C2434] tracking-tight">
            QuakeAlert
          </h1>
        </div>
        <div className="w-px h-6 bg-gray-300"></div>
        <span className="text-sm font-medium text-gray-500">
          Web GIS Monitoring
        </span>
        <div className="flex gap-4 ml-4 border-l border-gray-300 pl-4">
          <button
            onClick={() => setNotifOpen(true)}
            className="text-gray-600 hover:text-[#1C2434] relative"
          >
            <Bell size={20} />
          </button>
          <button
            onClick={() => setProfileOpen(true)}
            className="text-gray-600 hover:text-[#1C2434]"
          >
            <User size={20} />
          </button>
        </div>
      </div>

      <div className="absolute top-6 right-6 z-10 px-4 py-2 bg-white rounded-full shadow-md flex items-center gap-2 border border-gray-100">
        <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
        <span className="text-sm font-bold text-gray-700">LIVE</span>
      </div>

      <div className="absolute bottom-6 left-6 z-10 flex flex-col gap-3">
        <div className="flex items-center gap-4 px-5 py-3 bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl shadow-md">
          <div className="text-red-500 bg-red-50 p-2 rounded-lg">
            <Activity size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1C2434] leading-none">
              {todayCount}
            </h2>
            <p className="text-[11px] text-gray-500 font-medium uppercase mt-1">
              total gempa
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 px-5 py-3 bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl shadow-md">
          <div className="text-blue-500 bg-blue-50 p-2 rounded-lg">
            <Clock size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1C2434] leading-none">
              {maxMag.toFixed(1)}
            </h2>
            <p className="text-[11px] text-gray-500 font-medium uppercase mt-1">
              Magnitudo max
            </p>
          </div>
        </div>
      </div>

      {/* LEGENDA PETA */}
      {/* LEGENDA PETA */}
      <div className="absolute bottom-6 right-6 z-[1000] p-4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 w-56">
        <h3 className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-4">Skala Magnitudo</h3>

        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-3.5 h-3.5 rounded-full bg-[#9DA5B4] shadow-inner"></div>
            <span className="text-xs font-bold text-[#1C2434]">{'< 4.0'} <span className="text-gray-400 font-medium ml-1">(Minor)</span></span>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-4 h-4 rounded-full bg-[#F97316] shadow-sm"></div>
            <span className="text-xs font-bold text-[#1C2434]">4.0 - 5.9 <span className="text-gray-400 font-medium ml-1">(Moderat)</span></span>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-5 h-5 rounded-full bg-[#EF4444] shadow-md border-2 border-white ring-2 ring-red-100"></div>
            <span className="text-xs font-bold text-[#1C2434]">{'≥ 6.0'} <span className="text-red-400 font-bold ml-1">(Kritis)</span></span>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center gap-3.5">
          <div className="w-7 h-7 rounded-full border-[1.5px] border-red-300 bg-red-50/50 flex items-center justify-center shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-red-400/60"></div>
          </div>
          <span className="text-[10px] font-semibold text-gray-500 leading-snug">Estimasi Radius<br/>Guncangan (km)</span>
        </div>
      </div>

      <FilterBar />

      {latestQuake && (
        <div className="absolute top-24 right-6 z-10 w-80 bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
          <div className="flex justify-between items-center px-5 pt-5 pb-2">
            <h3 className="font-bold text-[#1C2434] text-sm tracking-wide">
              Gempa Terkini
            </h3>
            <span
              className={`text-[10px] font-bold px-2 py-1 rounded-md ${
                latestQuake.magnitude >= 6
                  ? "bg-red-100 text-red-600"
                  : latestQuake.magnitude >= 4
                    ? "bg-orange-100 text-orange-600"
                    : "bg-gray-100 text-gray-600"
              }`}
            >
              M {latestQuake.magnitude.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-5 px-5 py-3">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg shrink-0 ${
                latestQuake.magnitude >= 6
                  ? "bg-[#EF4444] shadow-red-500/40"
                  : latestQuake.magnitude >= 4
                    ? "bg-[#F97316] shadow-orange-500/40"
                    : "bg-[#9DA5B4] shadow-gray-500/40"
              }`}
            >
              {latestQuake.magnitude.toFixed(1)}
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-[#1C2434]">
                <span className="text-gray-400 inline-block w-20">
                  Kedalaman:
                </span>
                <span className="font-bold">{latestQuake.depth} km</span>
              </p>
              <p className="text-xs text-[#1C2434]">
                <span className="text-gray-400 inline-block w-20">Waktu:</span>
                <span className="font-bold">
                  {getTimeAgo(latestQuake.dateTime)}
                </span>
              </p>
            </div>
          </div>
          <div className="px-5 py-2 flex items-start gap-2">
            <span className="text-gray-400 text-sm mt-0.5">📍</span>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              {latestQuake.location}
            </p>
          </div>
          {latestQuake.magnitude >= 6 && (
            <div className="mx-5 mt-2 bg-red-50 border border-red-100 text-red-600 text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2">
              <span className="text-sm">⚠️</span> Peringatan Tsunami Diterbitkan
            </div>
          )}
          <div className="p-5">
            <button
              onClick={() => {
                if (mapRef.current) {
                  // JURUS SMOOTH 1: Menentukan Zoom Level Lokal Kontraks
                const zoomLevel = latestQuake.magnitude >= 6 ? 7 : latestQuake.magnitude >= 4 ? 9 : 11;

                  // JURUS SMOOTH 2: Seni Parameter map.flyTo()
                  mapRef.current.flyTo(
                    [latestQuake.lat, latestQuake.lng], // Tujuan: Koordinat
                    zoomLevel, // Zoom: Ketinggian Lokal (kita buat lebih dalam/detail untuk gempa kecil M2.9 agar context kotanya kelihatan)
                    {
                      animate: true, // Wajib ON
                      duration: 2.0, // Detik: Lama perjalanan. 1.5s - 2.5s adalah 'golden number' agar tidak kaget tapi tidak membosankan.
                      easeLinearity: 0.1, // Kelenturan: Makin kecil makin lentur dan 'berayun'. 0.1-0.25 adalah area terbaik.
                    noMoveStart: true // Mencegah konflik visual di awal animasi
                  }
                  );
                }
              }}
              className="w-full bg-[#1C2434] hover:bg-gray-800 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              Lokasi Peta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}