import { Compass, MapPinned, Waves, X } from "lucide-react";

type StatusLevel = "danger" | "warning" | "success";

export interface SeismicDetail {
  magnitude: number;
  statusText: string;
  updatedAgo: string;
  datetimeLabel: string;
  depthKm: number;
  latitude: number;
  longitude: number;
  areaDescription: string;
  potentialTitle: string;
  potentialDescription: string;
}

interface NotificationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  level?: StatusLevel;
  detail?: SeismicDetail;
}

const defaultDetail: SeismicDetail = {
  magnitude: 7.2,
  statusText: "Sangat Kuat (Kritis)",
  updatedAgo: "12 menit yang lalu",
  datetimeLabel: "09 Mei 2026, 10:32 WIB",
  depthKm: 35,
  latitude: 61.2176,
  longitude: -149.8997,
  areaDescription: "Wilayah Anchorage, Alaska dan sekitarnya.",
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
}: NotificationDetailModalProps) {
  if (!isOpen) return null;

  const styles = levelStyles[level];
  const coordinates = `${detail.latitude.toFixed(4)}, ${detail.longitude.toFixed(4)}`;

  return (
    <div className="fixed inset-0 z-[320] bg-slate-900/40 backdrop-blur-sm p-4 sm:p-6">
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
              <div className="h-44 w-full bg-[radial-gradient(circle_at_20%_20%,_#dbeafe_0%,_#bfdbfe_35%,_#e2e8f0_100%)]" />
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
