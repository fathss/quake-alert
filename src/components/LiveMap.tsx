import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { useQuakeStore } from '../store/useQuakeStore';
import 'leaflet/dist/leaflet.css';

interface QuakeData {
  id: number;
  lat: number;
  lng: number;
  magnitude: number;
  depth: number;
  location: string;
  dateTime: string;
}

export default function LiveMap() {
  const [earthquakes, setEarthquakes] = useState<QuakeData[]>([]);
  const minMag = useQuakeStore((state) => state.minMag);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/earthquake?minMag=${minMag}`)
      .then(res => {
        setEarthquakes(res.data);
      })
      .catch(err => {
        console.error("Gagal mengambil data gempa:", err);
      });
  }, [minMag]);

  const getColor = (mag: number) => {
    if (mag >= 6) return '#EF4444';
    if (mag >= 4) return '#F97316';
    return '#9DA5B4';
  };

  return (
    <div className="absolute inset-0 z-0">
      <MapContainer 
        center={[-2.5, 118]} 
        zoom={5} 
        zoomControl={false} 
        className="w-full h-full"
      >
        <TileLayer 
          attribution='&copy; <a href="https://carto.com/">Carto</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" 
        />

        {earthquakes.map((q) => {
          const color = getColor(q.magnitude);
          const radiusMeters = q.magnitude * 28000; 
          const radiusPixels = q.magnitude >= 6 ? 18 : q.magnitude >= 4 ? 12 : 7;

          const customIcon = L.divIcon({
            className: 'bg-transparent',
            html: `
              <div class="relative">
                <div style="
                  width:${radiusPixels * 2}px; 
                  height:${radiusPixels * 2}px; 
                  background:${color}; 
                  border:2.5px solid white; 
                  border-radius:50%; 
                  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                "></div>
              </div>`,
            iconSize: [radiusPixels * 2, radiusPixels * 2],
            iconAnchor: [radiusPixels, radiusPixels]
          });

          return (
            <div key={q.id}>
              <Circle 
                center={[q.lat, q.lng]} 
                radius={radiusMeters} 
                pathOptions={{ 
                  color: color, 
                  fillColor: color, 
                  fillOpacity: 0.08, 
                  weight: 1.5, 
                  opacity: 0.3 
                }} 
              />

              <Marker position={[q.lat, q.lng]} icon={customIcon}>
                <Popup minWidth={150}>
                  <div className="font-sans p-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white bg-navy px-2 py-0.5 rounded text-xs font-bold">
                        M {q.magnitude}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(q.dateTime).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <div className="text-navy font-bold text-sm leading-tight mb-1">
                      📍 {q.location}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-100">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase">Kedalaman</p>
                        <p className="text-xs font-semibold">{q.depth} km</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase">Koordinat</p>
                        <p className="text-[10px] font-semibold">{q.lat}, {q.lng}</p>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
}