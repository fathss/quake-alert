import { useState } from "react";
import { Bell, LogOut, Settings, User } from "lucide-react";

export default function Navbar() {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-[80] h-16 border-b border-gray-200 bg-white px-6">
      <div className="flex h-full items-center justify-between gap-4">
        <div className="flex items-center">
          <span className="text-[20px] font-bold tracking-tight text-[var(--text-h)]">
            QuakeAlert
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-[var(--text-h)]"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-3 rounded-full px-2 py-1.5 transition-colors hover:bg-gray-100"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              <img
                src="https://i.pravatar.cc/80?img=12"
                alt="User avatar"
                className="h-9 w-9 rounded-full object-cover"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-lg">
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--text-h)] transition-colors hover:bg-gray-50"
                >
                  <User size={18} className="text-gray-500" />
                  Profile
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--text-h)] transition-colors hover:bg-gray-50"
                >
                  <Settings size={18} className="text-gray-500" />
                  Settings
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--text-h)] transition-colors hover:bg-gray-50"
                >
                  <LogOut size={18} className="text-gray-500" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
