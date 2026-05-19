import { useQuakeStore } from "../store/useQuakeStore";
import { SlidersHorizontal, Clock, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { useRef, useEffect, useState } from "react";
import Datepicker from "react-tailwindcss-datepicker";

export default function FilterBar() {
  const {
    minMag, setMinMag, timeLimit, setTimeLimit, isFilterOpen, setFilterOpen,
    startDate, endDate, setStartDate, setEndDate
  } = useQuakeStore();

  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);

  // ==============================================================
  // LOCAL STATE (Penampung sementara sebelum klik Terapkan)
  // ==============================================================
  const [localMinMag, setLocalMinMag] = useState(minMag);
  const [localTimeLimit, setLocalTimeLimit] = useState(timeLimit);
  const [localDateValue, setLocalDateValue] = useState<any>({
    startDate: startDate || null,
    endDate: endDate || null
  });

  // Sinkronisasi local state setiap kali pop-up filter dibuka
  useEffect(() => {
    if (isFilterOpen) {
      setLocalMinMag(minMag);
      setLocalTimeLimit(timeLimit);
      setLocalDateValue({
        startDate: startDate || null,
        endDate: endDate || null
      });
    }
  }, [isFilterOpen, minMag, timeLimit, startDate, endDate]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (localTimeLimit === -1) return; // Mencegah tutup otomatis saat kalender terbuka

      if (
        (desktopRef.current && !desktopRef.current.contains(event.target as Node)) &&
        (mobileRef.current && !mobileRef.current.contains(event.target as Node))
      ) {
        setFilterOpen(false);
      }
    }
    if (isFilterOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen, setFilterOpen, localTimeLimit]);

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

  // Handler untuk Datepicker Premium
  const handleValueChange = (newValue: any) => {
    setLocalDateValue(newValue);
  };

  // FUNGSI UTAMA: Menerapkan semua filter lokal ke Peta Global
  const handleApplyFilters = () => {
    setMinMag(localMinMag);
    setTimeLimit(localTimeLimit);
    
    if (localTimeLimit === -1) {
      setStartDate(localDateValue?.startDate || "");
      setEndDate(localDateValue?.endDate || "");
    } else {
      setStartDate("");
      setEndDate("");
    }
    setFilterOpen(false);
  };

  return (
    <>
      {/* ============================================================== */}
      {/* 1. VERSI DESKTOP: BAR HORIZONTAL DI TENGAH BAWAH */}
      {/* ============================================================== */}
      <div ref={desktopRef} className="hidden md:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-[80] items-center gap-1 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-gray-200 shadow-md">
        
        {/* Tombol Magnitudo Desktop (Langsung apply ke Peta & Sinkronisasi ke Local) */}
        {filters.map((f) => (
          <button
            key={f.label}
            onClick={() => {
              setMinMag(f.value);
              setLocalMinMag(f.value); 
            }}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all shrink-0 ${
              minMag === f.value ? "bg-[#1C2434] text-white shadow-md" : "text-gray-600 hover:bg-gray-100 hover:text-[#1C2434]"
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
              isFilterOpen || timeLimit === -1 ? "bg-[#1C2434] text-white shadow-md" : "text-gray-600 hover:bg-gray-100 hover:text-[#1C2434]"
            }`}
            title="Filter Rentang Waktu"
          >
            <SlidersHorizontal size={18} />
          </button>

          {/* POPUP WAKTU DESKTOP (Ukuran w-[300px] sesuai kodemu yang dikirim terakhir) */}
          {isFilterOpen && (
            <div className="absolute bottom-[130%] right-0 w-[300px] bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 flex flex-col p-2 animate-in fade-in slide-in-from-bottom-2 origin-bottom-right">
              <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2 mb-1">
                <Clock size={14} className="text-gray-400" />
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Rentang Waktu</span>
              </div>
              
              {/* Opsi Waktu */}
              {timeOptions.map((t) => (
                <div key={t.value} className="flex flex-col">
                  <button
                    onClick={() => setLocalTimeLimit(t.value)}
                    className={`text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      localTimeLimit === t.value && t.value !== -1 ? "bg-blue-50 text-blue-600" : "text-[#1C2434] hover:bg-gray-50"
                    }`}
                  >
                    {t.label}
                  </button>

                  {/* 👉 KALENDER PREMIUM UNTUK DESKTOP */}
                  {t.value === -1 && localTimeLimit === -1 && (
                    <div className="mt-1.5 mb-1 p-3 bg-gray-50/80 rounded-xl border border-blue-100/50 flex flex-col gap-2 relative z-[100]">
                      <label className="text-[10px] font-semibold text-gray-500 mb-0.5 block">Pilih Rentang Waktu:</label>
                      <Datepicker 
                        primaryColor={"blue"}
                        value={localDateValue}
                        onChange={handleValueChange}
                        showShortcuts={false}
                        displayFormat={"DD/MM/YYYY"}
                        placeholder={"Tgl Mulai ~ Tgl Akhir"}
                        containerClassName="relative z-[100]"
                        inputClassName="w-full text-xs font-bold p-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white shadow-sm"
                      />
                      
                      {/* Tombol Terapkan HANYA muncul untuk kalender */}
                      <button 
                        onClick={handleApplyFilters}
                        disabled={!localDateValue?.startDate || !localDateValue?.endDate}
                        className={`w-full py-2.5 mt-1 rounded-lg text-xs font-bold transition-colors ${
                          localDateValue?.startDate && localDateValue?.endDate 
                            ? "bg-[#1C2434] text-white hover:bg-gray-800 shadow-sm" 
                            : "bg-gray-200 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        Terapkan Waktu
                      </button>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Tombol Terapkan untuk filter jam standar (Muncul jika BUKAN custom date) */}
              {localTimeLimit !== -1 && (
                 <div className="mt-1 pt-2 border-t border-gray-100">
                    <button 
                      onClick={handleApplyFilters}
                      className="w-full bg-[#1C2434] hover:bg-gray-800 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
                    >
                      Terapkan Waktu
                    </button>
                 </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. VERSI MOBILE */}
      {/* ============================================================== */}
      <div ref={mobileRef} className="md:hidden fixed bottom-24 right-4 z-[80] flex flex-col items-end gap-3 pointer-events-auto">
        <div className={`bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl rounded-3xl w-[300px] max-h-[75vh] overflow-y-auto flex flex-col transition-all duration-300 origin-bottom-right ${
          isFilterOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4 pointer-events-none absolute bottom-12"
        }`}>
          <div className="p-4 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-20">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} className="text-orange-500" />
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Skala Magnitudo</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filters.map((f) => (
                <button
                  key={f.label}
                  onClick={() => setLocalMinMag(f.value)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    localMinMag === f.value ? "bg-[#1C2434] text-white border-[#1C2434] shadow-md" : "bg-gray-50 text-gray-600 hover:bg-gray-100 border-transparent"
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
            <div className="flex flex-col gap-1.5 relative z-10">
              {timeOptions.map((t) => (
                <div key={t.value} className="flex flex-col">
                  <button
                    onClick={() => setLocalTimeLimit(t.value)}
                    className={`text-left px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                      localTimeLimit === t.value && t.value !== -1 ? "bg-blue-50 text-blue-600 border-blue-100" : "text-[#1C2434] bg-white hover:bg-gray-50 border-transparent"
                    }`}
                  >
                    {t.label}
                  </button>

                  {/* 👉 KALENDER PREMIUM UNTUK MOBILE */}
                  {t.value === -1 && localTimeLimit === -1 && (
                    <div className="mt-2 mb-2 p-3 bg-gray-50 rounded-xl border border-gray-200/60 flex flex-col gap-2.5 relative z-50">
                      <label className="text-[10px] font-semibold text-gray-500 mb-0.5 block">Pilih Rentang Waktu:</label>
                      <Datepicker 
                        primaryColor={"blue"}
                        value={localDateValue}
                        onChange={handleValueChange}
                        showShortcuts={false}
                        useRange={false} 
                        displayFormat={"DD/MM/YYYY"}
                        placeholder={"Tgl Mulai ~ Tgl Akhir"}
                        popoverDirection="up"
                        containerClassName="relative z-50"
                        inputClassName="w-full text-xs font-bold p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-white shadow-sm"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            
             {/* Tombol Terapkan Utama (Mobile) */}
             <button 
                onClick={handleApplyFilters}
                disabled={localTimeLimit === -1 && (!localDateValue?.startDate || !localDateValue?.endDate)}
                className="w-full bg-[#1C2434] hover:bg-gray-800 text-white text-xs font-bold py-2 mt-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-colors"
              >
                Terapkan Filter
              </button>
          </div>
        </div>

        <button 
          onClick={() => setFilterOpen(!isFilterOpen)}
          className={`backdrop-blur-md border border-gray-200 shadow-xl rounded-full px-4 py-2 flex items-center gap-2 transition-all active:scale-95 ${
            isFilterOpen ? "bg-[#1C2434] text-white" : "bg-white/95 text-[#1C2434] hover:bg-gray-50"
          }`}
        >
          <SlidersHorizontal size={18} className={isFilterOpen ? "text-white" : "text-[#1C2434]"} />
          <span className="text-sm font-bold tracking-wide">Filter Peta</span>
          {isFilterOpen ? <ChevronDown size={16} className="ml-1 opacity-70" /> : <ChevronUp size={16} className="ml-1 opacity-50" />}
        </button>
      </div>
    </>
  );
}