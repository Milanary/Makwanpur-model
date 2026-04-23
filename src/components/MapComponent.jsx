import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PopupCard from './PopupCard';
import makwanpurData from '../makwanpur.json';

const LOCATIONS = [
  { id: 1, name: 'Hetauda Center', coordinates: [27.4333, 85.0333], description: 'Primary Unit' },
  { id: 2, name: 'Manahari Outreach', coordinates: [27.5500, 84.8167], description: 'Community Hub' },
  { id: 3, name: 'Bakaiya Health Post', coordinates: [27.3500, 85.1833], description: 'Rural Service' },
  { id: 4, name: 'Bagmati Clinic', coordinates: [27.2800, 85.3500], description: 'Mobile Base' },
  { id: 5, name: 'Makwanpurgadhi Hub', coordinates: [27.4167, 85.1000], description: 'Regional Center' },
  { id: 6, name: 'Bhimphedi Unit', coordinates: [27.5500, 85.1333], description: 'Transitional Care' },
  { id: 7, name: 'Kailash Wellness', coordinates: [27.6167, 84.8500], description: 'Remote Station' },
  { id: 8, name: 'Raksirang Center', coordinates: [27.5333, 84.7500], description: 'Indigenous Care' },
  { id: 9, name: 'Indrasarowar Base', coordinates: [27.6167, 85.2000], description: 'Lakeside Unit' },
  { id: 10, name: 'Thaha Municipality', coordinates: [27.6500, 85.0167], description: 'North District' },
];

const MapIcon = ({ size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;

const MapComponent = ({ onOpenSuite }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const [mapReady, setMapReady] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [hoveredLocation, setHoveredLocation] = useState(null);

  // 1. Initial Map Setup (Runs Once)
  useEffect(() => {
    if (!mapContainerRef.current) return;
    
    const container = mapContainerRef.current;
    const map = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      dragging: true,
      scrollWheelZoom: false,
    });

    mapRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map).on('load', () => setMapReady(true));

    const districtCoords = makwanpurData.geometry.type === 'Polygon'
      ? makwanpurData.geometry.coordinates[0].map(c => [c[1], c[0]])
      : makwanpurData.geometry.coordinates[0][0].map(c => [c[1], c[0]]);

    const world = [[90, -180], [90, 180], [-90, 180], [-90, -180], [90, -180]];

    L.polygon([world, districtCoords], {
      color: 'none',
      fillColor: '#ffffff',
      fillOpacity: 1,
      interactive: false,
      pane: 'overlayPane'
    }).addTo(map);

    L.polyline(districtCoords, {
      color: '#0ea5e9',
      weight: 4,
      dashArray: '10, 15',
      interactive: false
    }).addTo(map);

    map.fitBounds(L.latLngBounds(districtCoords), { padding: [-15, -15], animate: false });

    // Deselect logic
    map.on('click', () => {
      setSelectedLocation(null);
    });

    // Create markers once
    LOCATIONS.forEach((loc) => {
      const marker = L.marker(loc.coordinates, {
        interactive: true,
        riseOnHover: true,
      }).addTo(map);

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedLocation(loc);
      });
      
      marker.on('mouseover', () => setHoveredLocation(loc));
      marker.on('mouseout', () => setHoveredLocation(null));

      markersRef.current[loc.id] = marker;
    });

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Update Marker Styles (Runs on state changes)
  useEffect(() => {
    LOCATIONS.forEach((loc) => {
      const marker = markersRef.current[loc.id];
      if (!marker) return;

      const isSelected = selectedLocation?.id === loc.id;
      const isHovered = hoveredLocation?.id === loc.id;

      const icon = L.divIcon({
        className: 'custom-icon-wrapper',
        html: `<div class="marker-pin ${(isSelected || isHovered) ? 'scale-125 border-sky-600 ring-4 ring-sky-100 shadow-2xl' : ''} animate-bounce-subtle"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      marker.setIcon(icon);
      marker.setZIndexOffset(isSelected ? 3000 : (isHovered ? 2000 : 1000));
    });
  }, [selectedLocation, hoveredLocation]);

  const activeLocation = selectedLocation || hoveredLocation;

  return (
    <div className="w-full h-full flex bg-white overflow-hidden">
      {/* Map Column */}
      <div className="flex-grow relative h-full bg-slate-50 border-r border-slate-100">
        <div ref={mapContainerRef} className="absolute inset-0" style={{ zIndex: 1 }} />
        
        {/* Map Topic Header */}
        <div className="absolute top-8 left-8 z-10 pointer-events-none">
          <div className="bg-white/80 backdrop-blur-md px-6 py-2.5 rounded-2xl shadow-sm border border-white/40 flex flex-col items-start">
            <h1 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] font-display">
              Makwanpur Model
            </h1>
            <div className="w-8 h-1 bg-sky-500 rounded-full mt-1 opacity-60" />
          </div>
        </div>

        {!mapReady && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-white/50 backdrop-blur-sm">
              <div className="w-10 h-10 border-3 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[8px]">Syncing District Data</p>
          </div>
        )}
      </div>

      {/* Right Information Column */}
      <div className="w-[380px] h-full bg-slate-50/50 backdrop-blur-xl border-l border-white p-8 flex flex-col relative z-20 overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter mb-2">District Insights</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
            {selectedLocation ? 'Node Locked' : 'Live Monitoring'}
          </p>
        </div>

        <div className="flex-grow flex flex-col justify-center">
          {activeLocation ? (
            <PopupCard 
              location={activeLocation} 
              onNavigate={(cat) => onOpenSuite(cat)} 
            />
          ) : (
            <div className="bg-white/40 rounded-[32px] border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center text-center py-20 transition-all duration-500 animate-pulse-slow">
               <div className="w-16 h-16 rounded-3xl bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center mb-6 text-sky-500">
                  <MapIcon size={32} />
               </div>
               <h4 className="text-slate-900 font-black uppercase tracking-wider text-xs mb-2">Interactive Mode</h4>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                 Hover to peek<br/>Click to lock details
               </p>
            </div>
          )}
        </div>

        {selectedLocation && (
          <button 
            onClick={() => setSelectedLocation(null)}
            className="mt-4 text-[10px] font-black text-sky-500 uppercase tracking-widest hover:text-sky-600 transition-colors"
          >
            Clear Selection
          </button>
        )}

        <div className="mt-auto pt-8 border-t border-slate-200/50">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" />
              ))}
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">12 Officers Active in Field</p>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-container { background: transparent !important; cursor: default !important; }
        .custom-icon-wrapper { overflow: visible !important; }
        .marker-pin {
          width: 28px; height: 28px; background: white; border: 4px solid #0ea5e9;
          border-radius: 50%; box-shadow: 0 8px 24px rgba(14, 165, 233, 0.4);
          position: relative; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
          pointer-events: auto;
        }
        .marker-pin::after {
          content: ''; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: 10px; height: 10px; background: #0ea5e9; border-radius: 50%;
        }
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .animate-bounce-subtle { animation: bounce-subtle 2s infinite ease-in-out; }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-pulse-slow { animation: pulse-slow 4s infinite ease-in-out; }
      `}} />
    </div>
  );
};

export default MapComponent;
