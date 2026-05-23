import { Mail, Globe, Lock, ChevronDown } from "lucide-react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useState } from "react";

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
  isGuest?: boolean;
}

// 👉 1. Ganti dengan Public Key dari teman Backend-mu nanti!
const PUBLIC_VAPID_KEY = "BDmEpWTXGAGdgvIpZ78BJ5-_g8vVrHb51yJSG3MEcMfVoXCvew2mMdJLJ98jLJ3V44DixbWvrVb64Qz8qSbuwDM";

// 👉 2. Fungsi helper untuk mengubah VAPID key agar bisa dibaca browser
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function ProfileNotificationParams({
  radius,
  magnitude,
  channels,
  onRadiusChange,
  onMagnitudeChange,
  onChannelToggle,
  isGuest = false,
}: ProfileNotificationParamsProps) {

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const options = [
    { value: "3.0", label: "M 3.0+ (Minor)" },
    { value: "4.0", label: "M 4.0+ (Light)" },
    { value: "5.0", label: "M 5.0+ (Moderate)" },
    { value: "6.0", label: "M 6.0+ (Strong)" },
    { value: "7.0", label: "M 7.0+ (Major)" },
  ];

  // 👉 FUNGSI AUTO-SYNC: Cek izin setiap kali halaman dimuat
  useEffect(() => {
    const checkPermission = async () => {
      // Jika izin di browser "denied" tapi di UI masih "true" (channels.web), paksa bersihkan
      if (Notification.permission === 'denied' && channels.web) {
        try {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.getSubscription();
          
          if (subscription) {
            // Hapus dari database karena user memblokir notifikasi
            await axios.post("http://localhost:5100/api/Notification/unsubscribe", {
              endpoint: subscription.endpoint
            });
            console.log("Auto-cleanup: Izin diblokir browser, token dibersihkan dari DB.");
          }
          // Matikan toggle di UI agar sesuai kenyataan
          onChannelToggle("web");
        } catch (error) {
          console.error("Gagal sinkronisasi izin:", error);
        }
      }
    };
    checkPermission();
  }, []); // Hanya jalan sekali saat load

  useEffect(() => {
  if (isDropdownOpen) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = 'unset';
  }
  
  // Cleanup: Pastikan scroll menyala kembali jika komponen di-unmount
  return () => { document.body.style.overflow = 'unset'; };
}, [isDropdownOpen]);

  // 👉 3. Fungsi Utama untuk Mendaftar/Menghapus Push Notification
  const handleWebPushToggle = async () => {
    const toastId = toast.loading(channels.web ? "Mematikan notifikasi..." : "Mengaktifkan notifikasi...");

    try {
      // ==========================================
      // A. JIKA TOMBOL SEDANG NYALA (PROSES MEMATIKAN)
      // ==========================================
      if (channels.web) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (subscription) {
          // 1. Hapus dari browser
          await subscription.unsubscribe();

          // 2. Beri tahu backend untuk hapus dari Database PostgreSQL
          await axios.post("http://localhost:5100/api/Notification/unsubscribe", {
            endpoint: subscription.endpoint
          });
        }

        onChannelToggle("web"); // Matikan toggle UI
        toast.success("Notifikasi web dimatikan.", { id: toastId });
        return;
      }

      // ==========================================
      // B. JIKA TOMBOL SEDANG MATI (PROSES MENYALAKAN)
      // ==========================================
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error("Browser Anda tidak mendukung notifikasi Web Push.");
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        throw new Error("Izin notifikasi ditolak oleh pengguna.");
      }

      const registration = await navigator.serviceWorker.register('/sw.js');
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true, 
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY)
      });

      // Simpan ke Database PostgreSQL
      await axios.post("http://localhost:5100/api/Notification/subscribe", subscription);
      
      onChannelToggle("web"); // Nyalakan toggle UI
      toast.success("Notifikasi Web berhasil diaktifkan!", { id: toastId });

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Gagal memproses notifikasi.", { id: toastId });
    }
  };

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
            <div className="relative w-full">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between bg-slate-100 px-3 py-2.5 text-sm text-slate-900 rounded-lg outline-none transition-all hover:bg-slate-200"
              >
                {options.find(o => o.value === magnitude)?.label}
                {/* Pastikan ChevronDown sudah di-import dari lucide-react */}
                <ChevronDown size={16} className="text-slate-500" />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-lg border border-slate-200 shadow-xl z-50 overflow-hidden">
                  {options.map((opt) => (
                    <div
                      key={opt.value}
                      onClick={() => {
                        onMagnitudeChange(opt.value);
                        setIsDropdownOpen(false);
                      }}
                      className="px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      {opt.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side - Notification Channels */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-slate-900">
            Saluran Notifikasi
          </h3>
          <div className="space-y-3">
            {/* Email Channel */}
            <div className={`flex items-center justify-between rounded-lg px-4 py-3 transition-all ${isGuest ? 'bg-slate-50 opacity-70' : 'bg-slate-100'}`}>
              <div className="flex items-center gap-3">
                <Mail
                  size={18}
                  className={isGuest ? "text-slate-400" : "text-slate-600"}
                  style={!isGuest ? { color: "var(--color-primary)" } : {}}
                />
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isGuest ? "text-slate-500" : "text-slate-900"}`}>
                    Email
                  </span>
                  {isGuest && (
                    <span className="flex items-center gap-1 bg-orange-100 text-orange-600 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                      <Lock size={10} /> Login
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  if (!isGuest) onChannelToggle("email");
                }}
                disabled={isGuest}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  isGuest 
                    ? "bg-slate-200 cursor-not-allowed" 
                    : channels.email 
                      ? "bg-slate-900" 
                      : "bg-slate-300"
                }`}
                style={
                  channels.email && !isGuest
                    ? { backgroundColor: "var(--color-primary)" }
                    : {}
                }
              >
                <div
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    channels.email && !isGuest ? "translate-x-5" : "translate-x-0.5"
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
                onClick={handleWebPushToggle}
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