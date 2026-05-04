import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Activity, Map as MapIcon, BarChart3 } from 'lucide-react';
import LiveMap from './components/LiveMap';

function Analisis() {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50 relative z-10">
      <BarChart3 className="mb-4 text-navy opacity-20" size={80} />
      <h2 className="text-3xl font-display font-bold text-navy">Analisis Data</h2>
      <p className="text-gray-500">Modul statistik akan tersedia di Fase 6.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="w-screen h-screen bg-gray-50 text-navy font-sans overflow-hidden relative">
        
        <nav className="absolute top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl p-4 bg-white/80 backdrop-blur-md border border-white/50 rounded-2xl z-[1000] shadow-lg flex items-center justify-between px-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red rounded-lg flex items-center justify-center shadow-sm">
              <Activity size={18} className="text-white" />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight text-navy">QuakeAlert</h1>
          </div>

          <div className="flex gap-8 font-medium text-sm">
            <Link to="/" className="hover:text-red transition-all flex items-center gap-2 group">
              <MapIcon size={18} className="group-hover:scale-110 transition-transform" /> 
              <span>Peta Utama</span>
            </Link>
            <Link to="/analisis" className="hover:text-red transition-all flex items-center gap-2 group">
              <BarChart3 size={18} className="group-hover:scale-110 transition-transform" /> 
              <span>Analisis</span>
            </Link>
          </div>
        </nav>
        
        <main className="w-full h-full relative">
          <Routes>
            <Route path="/" element={<LiveMap />} />
            <Route path="/analisis" element={<Analisis />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}