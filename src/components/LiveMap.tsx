import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import { useQuakeStore } from "../store/useQuakeStore";
import "leaflet/dist/leaflet.css";
import { Menu, Bell, User, Activity, Clock } from "lucide-react";
import FilterBar from "./FilterBar";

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
  const [earthquakes, setEarthquakes] = useState<QuakeData[]>([]);
  const { minMag, setNotifOpen, setProfileOpen, isSidebarNotOpen } =
    useQuakeStore();

  useEffect(() => {
    axios
      .get(`http://localhost:5100/api/earthquake?minMag=${minMag}`)
      .then((res) => {
        setEarthquakes(res.data);
      })
      .catch((err) => {
        console.error("Gagal mengambil data gempa:", err);
      });
  }, [minMag]);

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
    <div
      className="relative h-screen bg-gray-100 font-sans"
      style={{ width: isSidebarNotOpen ? "100vw" : "100%" }}
    >
      <div className="absolute inset-0 z-0">
        <MapContainer
          center={[-2.5, 118]}
          zoom={5}
          zoomControl={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">Carto</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {earthquakes.map((q) => {
            const color = getColor(q.magnitude);
            const radiusMeters = q.magnitude * 28000;
            const radiusPixels =
              q.magnitude >= 6 ? 18 : q.magnitude >= 4 ? 12 : 7;

            const customIcon = L.divIcon({
              className: "bg-transparent",
              html: `
                <div class="relative">
                  <div style="
                    width:${radiusPixels * 2}px; 
                    height:${radiusPixels * 2}px; 
                    background:${color}; 
                    border:2.5px solid white; 
                    border-radius:50%; 
                    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                  "></div>
                </div>`,
              iconSize: [radiusPixels * 2, radiusPixels * 2],
              iconAnchor: [radiusPixels, radiusPixels],
            });

            return (
              <div key={q.id}>
                <Circle
                  center={[q.lat, q.lng]}
                  radius={radiusMeters}
                  pathOptions={{
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.08,
                    weight: 1.5,
                    opacity: 0.3,
                  }}
                />

                <Marker position={[q.lat, q.lng]} icon={customIcon}>
                  <Popup minWidth={150}>
                    <div className="font-sans p-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white bg-navy px-2 py-0.5 rounded text-xs font-bold">
                          M {q.magnitude}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {new Date(q.dateTime).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                      <div className="text-navy font-bold text-sm leading-tight mb-1">
                        📍 {q.location}
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-100">
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase">
                            Kedalaman
                          </p>
                          <p className="text-xs font-semibold">{q.depth} km</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase">
                            Koordinat
                          </p>
                          <p className="text-[10px] font-semibold">
                            {q.lat}, {q.lng}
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
              Gempa hari ini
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
      <FilterBar />
      {latestQuake && (
        <div className="absolute top-24 right-6 z-10 w-80 bg-white rounded-3xl shadow-xl border border-gray-100 p-6 ">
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
            <button className="w-full bg-[#1C2434] hover:bg-gray-800 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95">
              Lihat Detail
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
