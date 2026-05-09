import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Import Halaman Utama
import LiveMap from './components/LiveMap';
import Analisis from './pages/Analisis';

// Import Komponen Layout & Overlay
import Sidebar from './components/Sidebar';
import NotificationPanel from './components/NotificationPanel';
import ProfileModal from './components/ProfileModal';

// Import Global Store
import { useQuakeStore } from './store/useQuakeStore';

export default function App() {
  // Ambil state DAN fungsinya dari store
  const { isNotifOpen, setNotifOpen, isProfileOpen, setProfileOpen } = useQuakeStore();

  return (
    <BrowserRouter>
      <div className="flex w-screen h-screen bg-gray-50 text-navy font-sans overflow-hidden relative">
        
        {/* 1. SIDEBAR */}
        <Sidebar />
        
        {/* 2. MAIN CONTENT */}
        <main className="flex-1 relative w-full h-full overflow-hidden">
          <Routes>
            <Route path="/" element={<LiveMap />} />
            <Route path="/analisis" element={<Analisis />} />
          </Routes>
        </main>

        {/* 3. OVERLAYS (Panel & Modal) */}
        
        {/* Kirim props isOpen dan onClose sesuai permintaan TypeScript */}
        <div className="absolute right-0 top-0 h-full z-[1000]">
          <NotificationPanel 
            isOpen={isNotifOpen} 
            onClose={() => setNotifOpen(false)} 
          />
        </div>

        <div className="absolute inset-0 z-[2000] pointer-events-none flex items-center justify-center">
          {/* pointer-events-none di div atas agar tidak memblokir klik saat modal tertutup.
              Modalnya sendiri akan menangani background overlay-nya saat isOpen=true */}
          <ProfileModal 
            isOpen={isProfileOpen} 
            onClose={() => setProfileOpen(false)} 
          />
        </div>

      </div>
    </BrowserRouter>
  );
}