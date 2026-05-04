import { Map, Activity, History, Bell, User } from 'lucide-react';

export default function Sidebar() {
    return (
        <nav className="absolute top-0 left-0 bottom-0 w-64 z-[90] flex flex-col pt-20 px-3 pb-5 gap-1 bg-glass backdrop-blur-md border-r border-glass-border shadow-md rounded-r-3xl">
            <a href="#" className="flex items-center gap-3 p-3 rounded-xl bg-navy text-white text-sm font-medium">
                <Map size={20} /> Live Map
            </a>
            <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-navy text-sm font-medium transition-colors">
                <Activity size={20} /> Gempa Terkini
            </a>
            <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-navy text-sm font-medium transition-colors">
                <History size={20} /> Histori Gempa
            </a>
            <div className="h-px bg-gray-200 my-2"></div>
            <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-navy text-sm font-medium transition-colors">
                <Bell size={20} /> Notifikasi
            </a>
            <a href="#" className="flex items-center gap-3 p-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-navy text-sm font-medium transition-colors">
                <User size={20} /> Profil & Setting
            </a>
        </nav>
    );
}