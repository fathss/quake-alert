import { useState } from "react";

interface ProfileDataProps {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  onUpdate: (data: { firstName: string; lastName: string }) => void;
}

export default function ProfileData({
  firstName,
  lastName,
  email,
  password,
  onUpdate,
}: ProfileDataProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ firstName, lastName });

  const handleSave = () => {
    onUpdate(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({ firstName, lastName });
    setIsEditing(false);
  };

  const handleInputChange = (
    field: "firstName" | "lastName",
    value: string,
  ) => {
    setIsEditing(true);
    setEditData({ ...editData, [field]: value });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-base font-bold text-slate-900">Data Pribadi</h1>
        <p className="text-xs text-slate-400">Manajemen Profil Pengguna</p>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        {/* Form Fields (Right Side) */}
        <div className="flex-1 space-y-4">
          {/* Name Row - Two Columns */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Nama Depan */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">
                Nama Depan
              </label>
              <input
                type="text"
                value={editData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                className="w-full rounded-lg bg-slate-100 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:bg-slate-200"
                placeholder="Nama depan"
              />
            </div>

            {/* Nama Belakang */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">
                Nama Belakang
              </label>
              <input
                type="text"
                value={editData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                className="w-full rounded-lg bg-slate-100 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:bg-slate-200"
                placeholder="Nama belakang"
              />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-500">
              Email
            </label>
            <div className="rounded-lg bg-slate-100 px-3 py-2.5 text-sm text-slate-500">
              {email}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Email tidak dapat diubah untuk keamanan akun
            </p>
          </div>

          {/* Password Field */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-500">
              Kata Sandi
            </label>
            <div className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2.5">
              <span className="text-sm text-slate-500">{password}</span>
              <button
                className="text-xs font-semibold transition-colors"
                style={{ color: "var(--color-primary)" }}
              >
                Ubah Kata Sandi
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors sm:flex-none"
                style={{ backgroundColor: "var(--color-primary)" }}
              >
                Simpan Perubahan
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:flex-none"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
