import { useQuakeStore } from "../store/useQuakeStore";
import { SlidersHorizontal } from "lucide-react";

export default function FilterBar() {
  const { minMag, setMinMag } = useQuakeStore();

  const filters = [
    { label: "Semua", value: 0 },
    { label: "M 4.0+", value: 4 },
    { label: "M 5.0+", value: 5 },
    { label: "M 6.0+", value: 6 },
  ];

  return (
    <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-1 p-1.5 rounded-full bg-glass backdrop-blur-md border border-glass-border shadow-md">
      {filters.map((f) => (
        <button
          key={f.label}
          onClick={() => setMinMag(f.value)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            minMag === f.value
              ? "bg-navy text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {f.label}
        </button>
      ))}
      <div className="w-px h-5 bg-gray-200 mx-1"></div>
      <button className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-all">
        <SlidersHorizontal size={18} />
      </button>
    </div>
  );
}
