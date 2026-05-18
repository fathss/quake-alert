import { useEffect, useState } from "react";
import { MapPin, LocateFixed } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMap, Circle } from "react-leaflet";
import L from "leaflet";

interface ProfileReachCenterProps {
  latitude?: number;
  longitude?: number;
  radius?: number;
  onUpdateLocation?: () => void;
}

const getZoomLevel = (radius: number) => {
  if (radius > 500) return 5;
  if (radius > 200) return 6;
  if (radius >= 100 && radius <= 200) return 7; // Mengisi celah yang hilang
  return 8; // Menangani radius < 100 dan fallback otomatis
};

function RecenterMap({
  lat,
  lon,
  radius,
}: {
  lat: number;
  lon: number;
  radius: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // Menghitung zoom level yang sesuai berdasarkan radius (pendekatan sederhana)
    // Semakin besar radius, semakin kecil zoom levelnya
    const zoom = getZoomLevel(radius);

    const currentCenter = map.getCenter();
    if (currentCenter.lat !== lat || currentCenter.lng !== lon) {
      map.flyTo([lat, lon], zoom, {
        animate: true,
        duration: 1.5,
      });
    }
  }, [lat, lon, radius, map]);

  return null;
}

function MapInstanceTracker({
  setMapInstance,
}: {
  setMapInstance: (map: L.Map) => void;
}) {
  const map = useMap();
  useEffect(() => {
    if (map) {
      setMapInstance(map);
    }
  }, [map, setMapInstance]);
  return null;
}

export default function ProfileReachCenter({
  latitude = -6.2088,
  longitude = 106.8456,
  radius = 250,
  onUpdateLocation,
}: ProfileReachCenterProps) {
  const [isMounted] = useState(() => typeof window !== "undefined");
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  useEffect(() => {
    // Fix untuk icon marker default Leaflet yang sering hilang saat di-bundling webpack/vite
    // @ts-expect-error - Leaflet's private property deletion for icon URL resolution
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
      iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    });
  }, []);

  const handleFocusCurrentMarker = () => {
    const zoom = getZoomLevel(radius);

    if (mapInstance) {
      mapInstance.setView([latitude, longitude], zoom, {
        animate: true,
        duration: 1,
      });
    }
  };

  const handleLocate = () => {
    if (onUpdateLocation) {
      onUpdateLocation();
    }
  };

  const formatCoordinate = (lat: number, lon: number) => {
    const latDir = lat >= 0 ? "N" : "S";
    const lonDir = lon >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-base font-bold text-slate-900">
            Pusat Jangkauan
          </h1>
          <p className="text-xs text-slate-400">
            Titik Pemantauan & Radius Notifikasi
          </p>
        </div>
      </div>

      <div className="relative mb-4 h-64 overflow-hidden rounded-lg bg-slate-100 shadow-md z-0">
        {isMounted ? (
          <MapContainer
            center={[latitude, longitude]}
            zoom={6}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {/* Marker posisi user */}
            <Marker position={[latitude, longitude]} />

            {/* Visualisasi Radius */}
            <Circle
              center={[latitude, longitude]}
              radius={radius * 1000} // Radius dikonversi dari KM ke Meter
              pathOptions={{
                fillColor: "var(--color-primary, #3b82f6)",
                fillOpacity: 0.1,
                color: "var(--color-primary, #3b82f6)",
                weight: 2,
                dashArray: "5, 10", // Membuat garis putus-putus
              }}
            />

            {/* Trigger pemindahan kamera yang sekarang juga mengamati radius */}
            <RecenterMap lat={latitude} lon={longitude} radius={radius} />

            <MapInstanceTracker setMapInstance={setMapInstance} />
          </MapContainer>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400 text-sm">
            Memuat Peta...
          </div>
        )}

        {/* Locate Button */}
        <button
          onClick={handleFocusCurrentMarker}
          className="absolute bottom-4 right-4 z-[400] flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-lg transition-all hover:bg-slate-50 active:scale-95"
          aria-label="Locate and Zoom"
        >
          <LocateFixed size={18} className="text-slate-900" />
        </button>
      </div>

      {/* Bar Informasi Koordinat */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-lg bg-slate-100 p-4 sm:flex-row sm:gap-6">
        <div className="flex items-center gap-3">
          <MapPin size={20} className="text-slate-600" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Koordinat & Radius
            </p>
            <p className="text-sm font-bold text-slate-900">
              {formatCoordinate(latitude, longitude)} ({radius} km)
            </p>
          </div>
        </div>

        <button
          onClick={handleLocate}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
        >
          Perbarui Lokasi
        </button>
      </div>
    </div>
  );
}
