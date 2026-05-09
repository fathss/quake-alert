interface NotificationStatCardProps {
  totalCount: number;
  unreadCount: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
}

export default function NotificationStatCard({
  totalCount,
  unreadCount,
  criticalCount,
  highCount,
  mediumCount,
}: NotificationStatCardProps) {
  return (
    <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-6">
      <h2 className="mb-3 text-sm font-bold text-slate-900">Ringkasan Cepat</h2>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            Total
          </p>
          <p className="text-lg font-bold text-slate-900">{totalCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">
            Belum Dibaca
          </p>
          <p
            className="text-lg font-bold"
            style={{ color: "var(--color-danger)" }}
          >
            {unreadCount}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-danger) 10%, white)",
          }}
        >
          <span className="text-xs font-medium text-slate-700">Kritis</span>
          <span
            className="text-sm font-bold"
            style={{ color: "var(--color-danger)" }}
          >
            {criticalCount}
          </span>
        </div>
        <div
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-warning) 14%, white)",
          }}
        >
          <span className="text-xs font-medium text-slate-700">Tinggi</span>
          <span
            className="text-sm font-bold"
            style={{
              color: "color-mix(in srgb, var(--color-warning) 72%, black)",
            }}
          >
            {highCount}
          </span>
        </div>
        <div
          className="flex items-center justify-between rounded-lg px-3 py-2"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-primary) 10%, white)",
          }}
        >
          <span className="text-xs font-medium text-slate-700">Sedang</span>
          <span
            className="text-sm font-bold"
            style={{ color: "var(--color-primary)" }}
          >
            {mediumCount}
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-700">Tips Interaksi</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Klik kartu untuk membuka detail seismik. Kartu yang belum dibaca akan
          otomatis ditandai sudah dibaca setelah dibuka.
        </p>
      </div>
    </aside>
  );
}
