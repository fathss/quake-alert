import { LogOut } from "lucide-react";

interface ProfileLogoutProps {
  onLogout?: () => void;
}

export default function ProfileLogout({ onLogout }: ProfileLogoutProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Keluar dari Akun
          </p>
          <p className="text-xs text-slate-500">
            Anda akan keluar dari semua perangkat yang terhubung
          </p>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: "var(--color-danger)" }}
        >
          <LogOut size={16} />
          Keluar
        </button>
      </div>
    </div>
  );
}
