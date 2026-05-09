import { useEffect, useState } from "react";
import axios from "axios";
import { MapPin, AlertTriangle } from 'lucide-react';

export default function QuakeCard() {
    const [latest, setLatest] = useState<any>(null);

    useEffect(() => {
        axios.get('http://localhost:5100/api/earthquake/latest')
            .then(res => setLatest(res.data))
            .catch(err => console.error(err));
    }, []);

    if (!latest) return null;

    return (
    <div className="absolute top-20 right-5 z-[80] w-72 rounded-2xl overflow-hidden border-l-4 border-l-red bg-glass backdrop-blur-md border-y border-r border-glass-border shadow-md p-5">
        <div className="flex justify-between items-start mb-4">
            <span className="font-display font-bold text-navy text-[15px]">Gempa Terkini</span>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-red-light text-red tracking-wide">M {latest.magnitude}+</span>
        </div>

        <div className="flex items-center gap-4 mb-4">
            <div className="w-[72px] h-[72px] rounded-full bg-red flex items-center justify-center font-display font-bold text-2xl text-white shadow-[0_4px_20px_rgba(239,68,68,0.4)]">
                {latest.magnitude}
            </div>
            <div className="flex-1">
                <div className="text-[13px] text-gray-600 mb-1">Kedalaman: <span className="text-navy font-semibold">{latest.depth} km</span></div>
                <div className="text-[13px] text-gray-600">Waktu: <span className="text-navy font-semibold">Baru Saja</span></div>
            </div>
        </div>

        <div className="border-t border-gray-200 pt-3">
            <div className="flex items-start gap-2 mb-2">
                <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <p className="text-[13px] text-gray-800 leading-snug">{latest.location}</p>
            </div>
            {latest.magnitude >= 6 && (
                <div className="flex items-center gap-2 p-2 bg-red-light rounded-lg mb-3">
                    <AlertTriangle size={15} className="text-red shrink-0" />
                    <p className="text-xs font-semibold text-red">Siaga Gempa Besar</p>
                </div>
            )}
            <button className="w-full p-2.5 rounded-xl bg-navy hover:bg-navy-light text-white text-[13px] font-semibold transition-colors">
                Lihat Detail
            </button>
        </div>
    </div>
  );
}