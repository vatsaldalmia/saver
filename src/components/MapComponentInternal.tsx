'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default leaflet icons not loading in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: Array<{ lat: number; lng: number; title?: string; color?: string }>;
  routes?: Array<{ coords: [number, number][]; color: string }>;
  children?: React.ReactNode;
}

export default function MapComponentInternal({ center, zoom = 14, markers = [], routes = [], children }: MapProps) {
  return (
    <MapContainer 
      center={center} 
      zoom={zoom} 
      scrollWheelZoom={true} 
      className="w-full h-full z-0"
      style={{ background: '#1a1a2e' }}
    >
      {/* Dark themed map tiles */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      {markers.map((marker, idx) => (
        <Marker key={idx} position={[marker.lat, marker.lng]}>
          {marker.title && (
            <Popup className="custom-popup">
              <div className="font-semibold text-sm">{marker.title}</div>
            </Popup>
          )}
        </Marker>
      ))}
      {routes.map((route, idx) => (
        <Polyline 
          key={idx} 
          positions={route.coords} 
          color={route.color} 
          weight={5} 
          opacity={0.8}
          dashArray={idx > 0 ? '10 6' : undefined}
        />
      ))}
      {children}
    </MapContainer>
  );
}
