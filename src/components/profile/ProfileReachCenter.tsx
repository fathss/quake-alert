import { MapPin, LocateFixed } from "lucide-react";

interface ProfileReachCenterProps {
  latitude?: number;
  longitude?: number;
  onUpdateLocation?: () => void;
}

export default function ProfileReachCenter({
  latitude = -6.2088,
  longitude = 106.8456,
  onUpdateLocation,
}: ProfileReachCenterProps) {
  const formatCoordinate = (lat: number, lon: number) => {
    const latDir = lat >= 0 ? "N" : "S";
    const lonDir = lon >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-base font-bold text-slate-900">Pusat Jangkauan</h1>
        <p className="text-xs text-slate-400">Titik Pemantauan Geografis</p>
      </div>

      {/* Map Container */}
      <div className="relative mb-4 h-64 overflow-hidden rounded-lg bg-gradient-to-br from-slate-800 via-slate-900 to-slate-900 shadow-md">
        {/* Map Background with subtle grid effect */}
        <div className="absolute inset-0 opacity-20">
          <div
            style={{
              backgroundImage:
                "linear-gradient(0deg, transparent 24%, rgba(255,255,255,.1) 25%, rgba(255,255,255,.1) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.1) 75%, rgba(255,255,255,.1) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255,255,255,.1) 25%, rgba(255,255,255,.1) 26%, transparent 27%, transparent 74%, rgba(255,255,255,.1) 75%, rgba(255,255,255,.1) 76%, transparent 77%, transparent)",
              backgroundSize: "50px 50px",
              width: "100%",
              height: "100%",
            }}
          />
        </div>

        {/* Central Focal Point with Pulse */}
        <style>{`
          @keyframes pulse-ring {
            0% {
              box-shadow: 0 0 0 0 rgba(31, 41, 55, 0.7);
            }
            50% {
              box-shadow: 0 0 0 10px rgba(31, 41, 55, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(31, 41, 55, 0);
            }
          }
          .pulse-point {
            animation: pulse-ring 2s infinite;
          }
        `}</style>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="pulse-point relative h-4 w-4 rounded-full bg-white shadow-lg">
            <div className="absolute inset-0 rounded-full bg-slate-900 opacity-50" />
          </div>
        </div>

        {/* Locate Button - Bottom Right */}
        <button
          onClick={onUpdateLocation}
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-lg transition-shadow hover:shadow-xl"
          aria-label="Locate"
        >
          <LocateFixed size={18} className="text-slate-900" />
        </button>
      </div>

      {/* Coordinate Information Bar */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-lg bg-slate-100 p-4 sm:flex-row sm:gap-6">
        {/* Left Side - Coordinate Info */}
        <div className="flex items-center gap-3">
          <MapPin
            size={20}
            className="text-slate-600"
            style={{ color: "var(--color-primary)" }}
          />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Koordinat Saat Ini
            </p>
            <p className="text-sm font-bold text-slate-900">
              {formatCoordinate(latitude, longitude)}
            </p>
          </div>
        </div>

        {/* Right Side - Update Button */}
        <button
          onClick={onUpdateLocation}
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
        >
          Perbarui Lokasi
        </button>
      </div>
    </div>
  );
}
