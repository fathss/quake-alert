import { Mail, Globe } from "lucide-react";

interface NotificationChannels {
  email: boolean;
  web: boolean;
}

interface ProfileNotificationParamsProps {
  radius: number;
  magnitude: string;
  channels: NotificationChannels;
  onRadiusChange: (value: number) => void;
  onMagnitudeChange: (value: string) => void;
  onChannelToggle: (channel: "email" | "web") => void;
}

export default function ProfileNotificationParams({
  radius,
  magnitude,
  channels,
  onRadiusChange,
  onMagnitudeChange,
  onChannelToggle,
}: ProfileNotificationParamsProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-base font-bold text-slate-900">
          Parameter Notifikasi
        </h1>
        <p className="text-xs text-slate-400">
          Ambang Batas & Saluran Peringatan
        </p>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1fr]">
        {/* Left Side - Radius & Magnitude */}
        <div className="space-y-6">
          {/* Radius Pemantauan */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Radius Pemantauan
              </h3>
              <p className="text-sm font-bold text-slate-900">{radius} km</p>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              value={radius}
              onChange={(e) => onRadiusChange(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
              style={{
                background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${((radius - 50) / 950) * 100}%, #e2e8f0 ${((radius - 50) / 950) * 100}%, #e2e8f0 100%)`,
              }}
            />
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>50 km</span>
              <span>1000 km</span>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Peringatan hanya akan aktif untuk kejadian di atas ambang batas
              ini
            </p>
          </div>

          {/* Magnitudo Minimum */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-900">
              Magnitudo Minimum (M)
            </label>
            <select
              value={magnitude}
              onChange={(e) => onMagnitudeChange(e.target.value)}
              className="w-full appearance-none rounded-lg bg-slate-100 px-3 py-2.5 pr-8 text-sm text-slate-900 outline-none transition-colors focus:bg-slate-200"
            >
              <option value="3.0">M 3.0+ (Minor)</option>
              <option value="4.0">M 4.0+ (Light)</option>
              <option value="5.0">M 5.0+ (Moderate)</option>
              <option value="6.0">M 6.0+ (Strong)</option>
              <option value="7.0">M 7.0+ (Major)</option>
            </select>
          </div>
        </div>

        {/* Right Side - Notification Channels */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-slate-900">
            Saluran Notifikasi
          </h3>
          <div className="space-y-3">
            {/* Email Channel */}
            <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <Mail
                  size={18}
                  className="text-slate-600"
                  style={{ color: "var(--color-primary)" }}
                />
                <span className="text-sm font-medium text-slate-900">
                  Email
                </span>
              </div>
              <button
                onClick={() => onChannelToggle("email")}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  channels.email ? "bg-slate-900" : "bg-slate-300"
                }`}
                style={
                  channels.email
                    ? { backgroundColor: "var(--color-primary)" }
                    : {}
                }
              >
                <div
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    channels.email ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            {/* Web Channel */}
            <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <Globe
                  size={18}
                  className="text-slate-600"
                  style={{ color: "var(--color-primary)" }}
                />
                <span className="text-sm font-medium text-slate-900">
                  Real-Time Web
                </span>
              </div>
              <button
                onClick={() => onChannelToggle("web")}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  channels.web ? "bg-slate-900" : "bg-slate-300"
                }`}
                style={
                  channels.web
                    ? { backgroundColor: "var(--color-primary)" }
                    : {}
                }
              >
                <div
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    channels.web ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
