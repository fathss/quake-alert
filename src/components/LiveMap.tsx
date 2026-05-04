import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const dummyEarthquakes = [
  { id: 1, lat: -6.2, lng: 106.8, mag: 5.5, loc: "Jakarta", depth: 10 },
  { id: 2, lat: -8.4, lng: 116.2, mag: 4.2, loc: "Lombok", depth: 25 },
  { id: 3, lat: -0.789, lng: 119.848, mag: 7.4, loc: "Palu", depth: 10 },
  { id: 4, lat: -3.316, lng: 114.590, mag: 3.8, loc: "Banjarmasin", depth: 15 }
];

export default function LiveMap() {
  return (
    <div className="absolute inset-0 z-0 h-screen w-screen">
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

        {dummyEarthquakes.map((quake) => (
          <CircleMarker
            key={quake.id}
            center={[quake.lat, quake.lng]}
            radius={quake.mag * 3} 
            pathOptions={{ 
              color: quake.mag >= 5 ? '#EF4444' : '#F97316', 
              fillColor: quake.mag >= 5 ? '#EF4444' : '#F97316',
              fillOpacity: 0.5,
              weight: 1
            }}
          >
            <Popup>
              <div className="font-sans">
                <p className="font-bold text-navy text-lg">M {quake.mag}</p>
                <p className="text-gray-600">📍 {quake.loc}</p>
                <p className="text-xs text-gray-400 mt-1">Kedalaman: {quake.depth} km</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}