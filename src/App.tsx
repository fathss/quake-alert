import { BrowserRouter, Routes, Route } from 'react-router-dom';

function LiveMap() { return <div className="p-4">Halaman Peta (Belum Dibuat)</div>; }
function Analisis() { return <div className="p-4">Halaman Analisis (Belum Dibuat)</div>; }

export default function App() {
  return (
    <BrowserRouter>
      <div className="w-screen h-screen bg-gray-50 text-navy font-sans overflow-hidden relative">
        <nav className="absolute top-0 w-full p-4 bg-white/80 backdrop-blur-md border-b z-50 flex gap-4">
          <a href="/" className="font-bold">QuakeAlert</a>
          <a href="/analisis">Analisis</a>
        </nav>
        
        <Routes>
          <Route path="/" element={<LiveMap />} />
          <Route path="/analisis" element={<Analisis />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}