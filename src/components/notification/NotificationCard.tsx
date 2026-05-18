import { MapPin, X } from "lucide-react";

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
}

type MagnitudeTone = "critical" | "high" | "medium";

interface NotificationCardProps {
  alert: AlertData;
  magnitudeToneStyles: Record<
    MagnitudeTone,
    {
      accent: string;
      unreadBg: string;
      unreadBorder: string;
      badgeBg: string;
      badgeText: string;
      shadow: string;
    }
  >;
  onCardClick: () => void;
  onRemove: (id: number) => void;
  onMarkAsRead: (id: number) => void;
}

export default function NotificationCard({
  alert,
  magnitudeToneStyles,
  onCardClick,
  onRemove,
  onMarkAsRead,
}: NotificationCardProps) {
  const getSeverityStyles = (severity: AlertData["severity"]) => {
    switch (severity) {
      case "critical":
        return { tone: "critical" as const };
      case "high":
        return { tone: "high" as const };
      default:
        return { tone: "medium" as const };
    }
  };

  const getUnreadTone = (magnitude: number): MagnitudeTone => {
    if (magnitude >= 6.5) return "critical";
    if (magnitude >= 5) return "high";
    return "medium";
  };

  const styles = getSeverityStyles(alert.severity);
  const unreadTone = getUnreadTone(alert.magnitude);
  const toneStyles = magnitudeToneStyles[unreadTone];
  const severityToneStyles = magnitudeToneStyles[styles.tone];
  const isUnread = !alert.isRead;
  const badgeToneStyles = isUnread ? toneStyles : severityToneStyles;

  return (
    <div
      className={`rounded-lg border p-4 transition-all hover:shadow-md ${
        isUnread ? "cursor-pointer" : "bg-white border-slate-200"
      }`}
      onClick={() => {
        if (isUnread) {
          onMarkAsRead(alert.id);
        }
        onCardClick();
      }}
      style={
        isUnread
          ? {
              backgroundColor: toneStyles.unreadBg,
              borderColor: toneStyles.unreadBorder,
              boxShadow: `${toneStyles.shadow}, 0 10px 24px rgba(15, 23, 42, 0.06)`,
            }
          : undefined
      }
    >
      {/* Top Row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-bold px-2 py-1 rounded-md"
            style={{
              backgroundColor: badgeToneStyles.badgeBg,
              color: badgeToneStyles.badgeText,
            }}
          >
            M {alert.magnitude}
          </span>
          {isUnread ? (
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: toneStyles.accent }}
              aria-hidden="true"
            />
          ) : null}
          <span className="text-xs text-slate-500 font-medium">
            {alert.timeAgo}
          </span>
        </div>
        <button
          onClick={(event) => {
            event.stopPropagation();
            onRemove(alert.id);
          }}
          className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Tutup"
        >
          <X size={16} />
        </button>
      </div>

      {/* Title */}
      <h3 className="text-base font-bold text-slate-900 mb-2">{alert.type}</h3>

      {/* Location */}
      <div className="flex items-center gap-2">
        <MapPin size={16} className="text-slate-400" />
        <p className="text-sm text-slate-500">{alert.location}</p>
      </div>
    </div>
  );
}
