import { Compass, MapPinned, Waves, X } from "lucide-react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import * as L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

type StatusLevel = "danger" | "warning" | "success";

export interface SeismicDetail {
  magnitude: number;
  statusText: string;
  updatedAgo: string;
  datetimeLabel: string;
  depthKm: number;
  latitude: number;
  longitude: number;
  distanceFromUser: number;
  areaDescription: string;
  potentialTitle: string;
  potentialDescription: string;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

interface NotificationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  level?: StatusLevel;
  detail?: SeismicDetail;
  userLocation?: UserLocation;
}

function MapBoundsController({
  quakePosition,
  userPosition,
}: {
  quakePosition: [number, number];
  userPosition?: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (userPosition) {
      const bounds = L.latLngBounds([quakePosition, userPosition]);
      map.fitBounds(bounds, { padding: [20, 20], maxZoom: 14 });
      return;
    }

    map.setView(quakePosition, 7);
  }, [map, quakePosition, userPosition]);

  return null;
}

const readStoredUserLocation = (): UserLocation | null => {
  if (typeof window === "undefined") return null;

  const lat = window.localStorage.getItem("quake_user_lat");
  const lng = window.localStorage.getItem("quake_user_lng");

  if (!lat || !lng) return null;

  const latitude = Number(lat);
  const longitude = Number(lng);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

  return { latitude, longitude };
};

const calculateDistanceKm = (
  startLatitude: number,
  startLongitude: number,
  endLatitude: number,
  endLongitude: number,
) => {
  const earthRadiusKm = 6371;
  const latitudeDistance = ((endLatitude - startLatitude) * Math.PI) / 180;
  const longitudeDistance = ((endLongitude - startLongitude) * Math.PI) / 180;

  const a =
    Math.sin(latitudeDistance / 2) * Math.sin(latitudeDistance / 2) +
    Math.cos((startLatitude * Math.PI) / 180) *
      Math.cos((endLatitude * Math.PI) / 180) *
      Math.sin(longitudeDistance / 2) *
      Math.sin(longitudeDistance / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const defaultDetail: SeismicDetail = {
  magnitude: 7.2,
  statusText: "Sangat Kuat (Kritis)",
  updatedAgo: "12 menit yang lalu",
  datetimeLabel: "09 Mei 2026, 10:32 WIB",
  depthKm: 35,
  latitude: -7.250445,
  longitude: 112.768845,
  distanceFromUser: 125,
  areaDescription: "Wilayah Pulau Jawa, Indonesia dan sekitarnya.",
  potentialTitle: "Berpotensi Tsunami",
  potentialDescription: "Gelombang dapat mencapai pesisir dalam waktu singkat.",
};

const levelStyles: Record<
  StatusLevel,
  {
    softBgClass: string;
    borderClass: string;
    titleClass: string;
    subtitleClass: string;
    magnitudeTextClass: string;
    magnitudeBg: string;
    iconClass: string;
  }
> = {
  danger: {
    softBgClass: "bg-red-50",
    borderClass: "border-red-100",
    titleClass: "text-red-700",
    subtitleClass: "text-red-400",
    magnitudeTextClass: "text-white",
    magnitudeBg: "var(--color-danger)",
    iconClass: "text-red-600",
  },
  warning: {
    softBgClass: "bg-orange-50",
    borderClass: "border-orange-100",
    titleClass: "text-orange-700",
    subtitleClass: "text-orange-400",
    magnitudeTextClass: "text-white",
    magnitudeBg: "var(--color-warning)",
    iconClass: "text-orange-500",
  },
  success: {
    softBgClass: "bg-green-50",
    borderClass: "border-green-100",
    titleClass: "text-green-700",
    subtitleClass: "text-green-400",
    magnitudeTextClass: "text-white",
    magnitudeBg: "var(--color-success)",
    iconClass: "text-green-600",
  },
};

export default function NotificationDetailModal({
  isOpen,
  onClose,
  level = "danger",
  detail = defaultDetail,
  userLocation,
}: NotificationDetailModalProps) {
  if (!isOpen) return null;

  const styles = levelStyles[level];
  const coordinates = `${detail.latitude.toFixed(4)}, ${detail.longitude.toFixed(4)}`;
  const quakePosition: [number, number] = [detail.latitude, detail.longitude];
  const resolvedUserLocation = userLocation ?? readStoredUserLocation();
  const userPosition = resolvedUserLocation
    ? ([resolvedUserLocation.latitude, resolvedUserLocation.longitude] as [number, number])
    : null;
  const distanceFromUser = resolvedUserLocation
    ? Math.round(
        calculateDistanceKm(
          resolvedUserLocation.latitude,
          resolvedUserLocation.longitude,
          detail.latitude,
          detail.longitude,
        ),
      )
    : detail.distanceFromUser;
  const rippleIcon = L.divIcon({
    html: '<div class="custom-ripple-icon"><span class="ripple-ring"></span><span class="ripple-center"></span></div>',
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  const userIcon = L.divIcon({
    html: '<div class="user-dot-icon"></div>',
    className: "",
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  return (
    <div className="fixed inset-0 z-[320] bg-slate-900/40 backdrop-blur-sm p-4 sm:p-6">
      <style>{`
        .custom-ripple-icon{
          width:24px;height:24px;display:inline-block;position:relative;pointer-events:none;
        }
        .custom-ripple-icon .ripple-center{
          width:12px;height:12px;border-radius:50%;background:#ef4444;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
        }
        .custom-ripple-icon .ripple-ring{
          position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;border:2px solid rgba(239,68,68,0.6);animation:ripple 1.6s infinite;
        }
        .user-dot-icon{
          width:10px;height:10px;border-radius:50%;background:#2563eb;border:2px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.16),0 0 4px rgba(37,99,235,0.55);
        }
        @keyframes ripple{0%{transform:translate(-50%,-50%) scale(1);opacity:0.9}70%{transform:translate(-50%,-50%) scale(3);opacity:0}100%{opacity:0}}
      `}</style>
      <div className="mx-auto flex min-h-full w-full max-w-2xl items-center justify-center">
        <div className="w-full rounded-xl bg-white p-5 shadow-xl sm:p-6">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Detail Kejadian Seismik
                </h2>
                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  BARU
                </span>
              </div>
              <p className="text-xs text-slate-400">{detail.datetimeLabel}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup detail"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className={`mb-5 flex gap-4 rounded-xl border p-4 ${styles.softBgClass} ${styles.borderClass}`}
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-xl text-xl font-bold ${styles.magnitudeTextClass}`}
              style={{ backgroundColor: styles.magnitudeBg }}
            >
              {detail.magnitude} M
            </div>
            <div className="flex flex-col justify-center">
              <p className={`text-sm font-bold ${styles.titleClass}`}>
                Status: {detail.statusText}
              </p>
              <p className={`text-xs ${styles.subtitleClass}`}>
                {detail.updatedAgo}
              </p>
            </div>
          </div>

          <section className="mb-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <MapPinned size={16} />
              <h3>Informasi Lokasi</h3>
            </div>

            <div className="relative mb-3 overflow-hidden rounded-lg border border-slate-200">
              <MapContainer
                center={quakePosition}
                zoom={7}
                scrollWheelZoom={false}
                zoomControl={false}
                dragging={false}
                touchZoom={false}
                doubleClickZoom={false}
                boxZoom={false}
                keyboard={false}
                className="h-44 w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://carto.com/">Carto</a> | Data source: <a href="https://data.bmkg.go.id/gempabumi/" target="_blank" rel="noreferrer">BMKG</a>'
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />

                <MapBoundsController
                  quakePosition={quakePosition}
                  userPosition={userPosition}
                />

                {userPosition ? (
                  <Polyline
                    positions={[userPosition, quakePosition]}
                    pathOptions={{
                      color: "#64748b",
                      weight: 2,
                      dashArray: "6 8",
                      opacity: 0.9,
                    }}
                  >
                    <Tooltip
                      permanent
                      direction="top"
                      className="distance-tooltip"
                      opacity={1}
                    >
                      {distanceFromUser} km
                    </Tooltip>
                  </Polyline>
                ) : null}

                <Marker position={quakePosition} icon={rippleIcon} />

                {userPosition ? (
                  <Marker position={userPosition} icon={userIcon} />
                ) : null}
              </MapContainer>
              <div className="absolute left-3 top-3 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                Kedalaman: {detail.depthKm} km
              </div>
              <div className="absolute bottom-3 right-3 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
                {coordinates}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <Waves size={16} className={styles.iconClass} />
                  <p className="text-sm font-bold text-slate-900">
                    {detail.potentialTitle}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  {detail.potentialDescription}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <Compass size={16} className="text-[var(--color-primary)]" />
                  <p className="text-sm font-bold text-slate-900">
                    {coordinates}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  {detail.areaDescription}
                </p>
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:w-40"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
