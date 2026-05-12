import { useQuakeStore } from "../store/useQuakeStore";
import { SlidersHorizontal, Clock, CalendarRange } from "lucide-react";
import { useRef, useEffect } from "react";

export default function FilterBar() {
  const {
    minMag,
    setMinMag,
    timeLimit,
    setTimeLimit,
    isFilterOpen,
    setFilterOpen,
    startDate,
    endDate,
    setStartDate,
    setEndDate
  } = useQuakeStore();

  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    }
    if (isFilterOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFilterOpen, setFilterOpen]);

  const filters = [
    { label: "Semua", value: 0 },
    { label: "M 4.0+", value: 4 },
    { label: "M 5.0+", value: 5 },
    { label: "M 6.0+", value: 6 },
  ];

  // Tambahkan value -1 sebagai penanda "Custom Date"
  const timeOptions = [
    { label: "6 Jam Terakhir", value: 6 },
    { label: "12 Jam Terakhir", value: 12 },
    { label: "24 Jam Terakhir", value: 24 },
    { label: "Semua Waktu", value: 9999 },
    { label: "Pilih Tanggal...", value: -1 }, 
  ];

  return (
    <div 
      ref={filterRef}
      className="absolute bottom-7 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-1 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-gray-200 shadow-md"
    >
      {filters.map((f) => (
        <button
          key={f.label}
          onClick={() => setMinMag(f.value)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            minMag === f.value
              ? "bg-[#1C2434] text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {f.label}
        </button>
      ))}
      
      <div className="w-px h-5 bg-gray-200 mx-1"></div>
      
      <div className="relative">
        <button 
          onClick={() => setFilterOpen(!isFilterOpen)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
            isFilterOpen || timeLimit === -1 ? "bg-[#1C2434] text-white shadow-md" : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <SlidersHorizontal size={18} />
        </button>

        {/* KOTAK POPUP FILTER JAM & TANGGAL */}
        {isFilterOpen && (
          <div className="absolute bottom-[130%] right-0 w-52 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 flex flex-col p-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2 mb-1">
              <Clock size={14} className="text-gray-400" />
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Rentang Waktu
              </span>
            </div>
            
            {timeOptions.map((t) => (
              <button
                key={t.value}
                onClick={() => {
                  setTimeLimit(t.value);
                  if (t.value !== -1) setFilterOpen(false); // Tutup otomatis KECUALI jika pilih "Pilih Tanggal"
                }}
                className={`text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  timeLimit === t.value
                    ? "bg-blue-50 text-blue-600"
                    : "text-[#1C2434] hover:bg-gray-50"
                }`}
              >
                {t.label}
              </button>
            ))}

            {/* MUNCUL JIKA "PILIH TANGGAL..." (-1) DIKLIK */}
            {timeLimit === -1 && (
              <div className="mt-2 p-3 bg-gray-50 rounded-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <CalendarRange size={14} className="text-blue-500" />
                  <span className="text-[10px] font-extrabold text-gray-500 uppercase">Tentukan Tanggal</span>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 mb-1">DARI TANGGAL</p>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full text-xs font-medium p-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white"
                    />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 mb-1">SAMPAI TANGGAL</p>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full text-xs font-medium p-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}