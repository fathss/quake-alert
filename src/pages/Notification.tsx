import { useState } from "react";
import { Check } from "lucide-react";
import NotificationDetailModal, {
  type SeismicDetail,
} from "../components/notification/NotificationDetailModal";
import NotificationCard from "../components/notification/NotificationCard";
import NotificationStatCard from "../components/notification/NotificationStatCard";

interface AlertData {
  id: number;
  type: string;
  magnitude: number;
  location: string;
  timeAgo: string;
  severity: "critical" | "high" | "medium";
  isRead: boolean;
  latitude: number;
  longitude: number;
  distanceFromUser: number;
}

const mockUserLocation = {
  latitude: -6.2088,
  longitude: 106.8456,
};

type MagnitudeTone = "critical" | "high" | "medium";

const magnitudeToneStyles: Record<
  MagnitudeTone,
  {
    accent: string;
    unreadBg: string;
    unreadBorder: string;
    badgeBg: string;
    badgeText: string;
    shadow: string;
  }
> = {
  critical: {
    accent: "var(--color-danger)",
    unreadBg: "color-mix(in srgb, var(--color-danger) 8%, white)",
    unreadBorder: "color-mix(in srgb, var(--color-danger) 28%, white)",
    badgeBg: "color-mix(in srgb, var(--color-danger) 16%, white)",
    badgeText: "var(--color-danger)",
    shadow: "inset 4px 0 0 var(--color-danger)",
  },
  high: {
    accent: "var(--color-warning)",
    unreadBg: "color-mix(in srgb, var(--color-warning) 10%, white)",
    unreadBorder: "color-mix(in srgb, var(--color-warning) 32%, white)",
    badgeBg: "color-mix(in srgb, var(--color-warning) 20%, white)",
    badgeText: "color-mix(in srgb, var(--color-warning) 72%, black)",
    shadow: "inset 4px 0 0 var(--color-warning)",
  },
  medium: {
    accent: "var(--color-primary)",
    unreadBg: "color-mix(in srgb, var(--color-primary) 7%, white)",
    unreadBorder: "color-mix(in srgb, var(--color-primary) 24%, white)",
    badgeBg: "color-mix(in srgb, var(--color-primary) 12%, white)",
    badgeText: "var(--color-primary)",
    shadow: "inset 4px 0 0 var(--color-primary)",
  },
};

const mockAlerts: AlertData[] = [
  {
    id: 1,
    type: "Gempa Besar",
    magnitude: 7.2,
    location: "Selatan Daerah Istimewa Yogyakarta",
    timeAgo: "Baru saja",
    severity: "critical",
    isRead: false,
    latitude: -8.45,
    longitude: 110.35,
    distanceFromUser: 456,
  },
  {
    id: 2,
    type: "Getaran Kuat",
    magnitude: 5.8,
    location: "Barat Laut Sumur, Banten",
    timeAgo: "12 menit lalu",
    severity: "high",
    isRead: false,
    latitude: -6.55,
    longitude: 105.45,
    distanceFromUser: 158,
  },
  {
    id: 3,
    type: "Gempa Sedang",
    magnitude: 4.2,
    location: "Darat, Cianjur, Jawa Barat",
    timeAgo: "2 jam lalu",
    severity: "medium",
    isRead: true,
    latitude: -6.82,
    longitude: 107.14,
    distanceFromUser: 75,
  },
  {
    id: 4,
    type: "Gempa Besar",
    magnitude: 6.8,
    location: "Selatan Pacitan, Jawa Timur",
    timeAgo: "5 jam lalu",
    severity: "critical",
    isRead: true,
    latitude: -8.95,
    longitude: 111.1,
    distanceFromUser: 563,
  },
];

export default function Notification() {
  const [alerts, setAlerts] = useState<AlertData[]>(mockAlerts);
  const [activeFilter, setActiveFilter] = useState<"all" | "critical" | "high">(
    "all",
  );
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null);

  const filteredAlerts = alerts.filter((alert) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "critical") return alert.severity === "critical";
    if (activeFilter === "high") return alert.severity === "high";
    return true;
  });

  // Coordinates are part of the alert model now; card-level tone logic
  // is handled inside the `NotificationCard` component to reduce prop complexity.

  const handleRemoveAlert = (id: number) => {
    setAlerts(alerts.filter((alert) => alert.id !== id));
  };

  const handleMarkAllRead = () => {
    setAlerts(alerts.map((alert) => ({ ...alert, isRead: true })));
  };

  const handleMarkAsRead = (id: number) => {
    setAlerts(
      alerts.map((alert) =>
        alert.id === id ? { ...alert, isRead: true } : alert,
      ),
    );
  };

  const getModalLevel = (severity: AlertData["severity"]) => {
    if (severity === "critical") return "danger" as const;
    if (severity === "high") return "warning" as const;
    return "success" as const;
  };

  const getStatusLabel = (severity: AlertData["severity"]) => {
    if (severity === "critical") return "Sangat Kuat (Kritis)";
    if (severity === "high") return "Kuat (Waspada)";
    return "Menengah (Aman)";
  };

  const mapAlertToDetail = (alert: AlertData): SeismicDetail => ({
    magnitude: alert.magnitude,
    statusText: getStatusLabel(alert.severity),
    updatedAgo: alert.timeAgo,
    datetimeLabel: "09 Mei 2026, 10:32 WIB",
    depthKm:
      alert.severity === "critical" ? 35 : alert.severity === "high" ? 42 : 58,
    latitude: alert.latitude,
    longitude: alert.longitude,
    distanceFromUser: alert.distanceFromUser,
    areaDescription: `Wilayah ${alert.location} dan sekitarnya.`,
    potentialTitle:
      alert.severity === "critical"
        ? "Berpotensi Tsunami"
        : "Potensi Dampak Lokal",
    potentialDescription:
      alert.severity === "critical"
        ? "Gelombang dapat mencapai pesisir dalam waktu singkat."
        : "Pantau informasi resmi dan hindari area bangunan rentan.",
  });

  const unreadCount = alerts.filter((alert) => !alert.isRead).length;
  const criticalCount = alerts.filter(
    (alert) => alert.severity === "critical",
  ).length;
  const highCount = alerts.filter((alert) => alert.severity === "high").length;
  const mediumCount = alerts.filter(
    (alert) => alert.severity === "medium",
  ).length;

  return (
    <div className="mx-auto max-w-7xl p-6 sm:p-8">
      {/* Header Section */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-lg font-bold text-slate-800">Peringatan Terbaru</h1>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
            {["Semua", "Kritis", "Tinggi"].map((label, idx) => (
              <button
                key={idx}
                onClick={() =>
                  setActiveFilter(
                    idx === 0 ? "all" : idx === 1 ? "critical" : "high",
                  )
                }
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  (idx === 0 && activeFilter === "all") ||
                  (idx === 1 && activeFilter === "critical") ||
                  (idx === 2 && activeFilter === "high")
                    ? "bg-white shadow-sm font-semibold text-slate-900"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Mark All Read */}
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <Check size={16} />
            Tandai semua telah dibaca
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Alert Cards List */}
        <div className="flex flex-col gap-3">
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-slate-500 shadow-sm">
              <p className="text-sm">Tidak ada peringatan untuk filter ini.</p>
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
              />
            ))
          )}
        </div>

        <NotificationStatCard
          totalCount={alerts.length}
          unreadCount={unreadCount}
          criticalCount={criticalCount}
          highCount={highCount}
          mediumCount={mediumCount}
        />
      </div>

      <NotificationDetailModal
        isOpen={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
        level={selectedAlert ? getModalLevel(selectedAlert.severity) : "danger"}
        detail={selectedAlert ? mapAlertToDetail(selectedAlert) : undefined}
        userLocation={mockUserLocation}
      />
    </div>
  );
}
