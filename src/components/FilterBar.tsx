import { useQuakeStore } from "../store/useQuakeStore";
import { SlidersHorizontal, Clock, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { useRef, useEffect } from "react";

export default function FilterBar() {
  const {
    minMag, setMinMag, timeLimit, setTimeLimit, isFilterOpen, setFilterOpen,
    startDate, endDate, setStartDate, setEndDate
  } = useQuakeStore();

  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        (desktopRef.current && !desktopRef.current.contains(event.target as Node)) &&
        (mobileRef.current && !mobileRef.current.contains(event.target as Node))
      ) {
        setFilterOpen(false);
      }
    }
    if (isFilterOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen, setFilterOpen]);

  const filters = [
    { label: "Semua", value: 0 },
    { label: "M 4.0+", value: 4 },
    { label: "M 5.0+", value: 5 },
    { label: "M 6.0+", value: 6 },
  ];

  const timeOptions = [
    { label: "6 Jam Terakhir", value: 6 },
    { label: "12 Jam Terakhir", value: 12 },
    { label: "24 Jam Terakhir", value: 24 },
    { label: "Semua Waktu", value: 9999 },
    { label: "Pilih Tanggal...", value: -1 }, 
  ];

  return (
    <>
      {/* ============================================================== */}
      {/* 1. VERSI DESKTOP: BAR HORIZONTAL DI TENGAH BAWAH */}
      {/* ============================================================== */}
      <div ref={desktopRef} className="hidden md:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-[80] items-center gap-1 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-gray-200 shadow-md">
        {filters.map((f) => (
          <button
            key={f.label}
            onClick={() => setMinMag(f.value)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all shrink-0 ${
              minMag === f.value ? "bg-[#1C2434] text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {f.label}
          </button>
        ))}
        
        <div className="w-px h-5 bg-gray-200 mx-1 shrink-0"></div>
        
        <div className="relative shrink-0">
          <button 
            onClick={() => setFilterOpen(!isFilterOpen)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isFilterOpen || timeLimit === -1 ? "bg-[#1C2434] text-white shadow-md" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <SlidersHorizontal size={18} />
          </button>

          {/* POPUP WAKTU (Hanya terbuka kalau diklik) */}
          {isFilterOpen && (
            <div className="absolute bottom-[130%] right-0 w-52 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 flex flex-col p-2 animate-in fade-in slide-in-from-bottom-2 origin-bottom-right">
              <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2 mb-1">
                <Clock size={14} className="text-gray-400" />
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Rentang Waktu</span>
              </div>
              {timeOptions.map((t) => (
                <button
                  key={t.value}
                  onClick={() => {
                    setTimeLimit(t.value);
                    if (t.value !== -1) setFilterOpen(false);
                  }}
                  className={`text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    timeLimit === t.value ? "bg-blue-50 text-blue-600" : "text-[#1C2434] hover:bg-gray-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
              {timeLimit === -1 && (
                <div className="mt-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full text-xs font-medium p-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/50 mb-2"/>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full text-xs font-medium p-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/50"/>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. VERSI MOBILE: TOMBOL MELAYANG KANAN BAWAH (BUKA KE ATAS) */}
      {/* ============================================================== */}
      <div ref={mobileRef} className="md:hidden absolute bottom-24 right-4 z-[20] flex flex-col items-end gap-3 pointer-events-auto">
        <div className={`bg-white/95 backdrop-blur-md border border-gray-100 shadow-2xl rounded-3xl w-[260px] flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
          isFilterOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4 pointer-events-none absolute bottom-12"
        }`}>
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} className="text-orange-500" />
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Skala Magnitudo</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filters.map((f) => (
                <button
                  key={f.label}
                  onClick={() => setMinMag(f.value)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    minMag === f.value ? "bg-[#1C2434] text-white shadow-md" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={14} className="text-blue-500" />
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Waktu Kejadian</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {timeOptions.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTimeLimit(t.value)}
                  className={`text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    timeLimit === t.value ? "bg-blue-50 text-blue-600" : "text-[#1C2434] hover:bg-gray-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={() => setFilterOpen(!isFilterOpen)}
          className={`backdrop-blur-md border border-gray-200 shadow-md rounded-full px-4 py-2.5 flex items-center gap-2 transition-all active:scale-95 ${
            isFilterOpen ? "bg-[#1C2434] text-white" : "bg-white/95 text-[#1C2434] hover:bg-gray-50"
          }`}
        >
          <SlidersHorizontal size={16} className={isFilterOpen ? "text-white" : "text-[#1C2434]"} />
          <span className="text-xs font-bold tracking-wide">Filter Peta</span>
          {isFilterOpen ? <ChevronDown size={14} className="ml-1 opacity-70" /> : <ChevronUp size={14} className="ml-1 opacity-50" />}
        </button>
      </div>
    </>
  );
}