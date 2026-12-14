import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import makwanpurData from '../makwanpur.json';
import { fetchLocations } from '../utils/api';

const MapComponent = ({ selectedLocation, onLocationSelect }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    fetchLocations()
      .then(data => setLocations(data || []))
      .catch(e => console.error("Failed to load locations", e));
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const container = mapContainerRef.current;
    const map = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
    });

    mapRef.current = map;

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    }).addTo(map);

    const districtCoords = makwanpurData.geometry.type === 'Polygon'
      ? makwanpurData.geometry.coordinates[0].map(c => [c[1], c[0]])
      : makwanpurData.geometry.coordinates[0][0].map(c => [c[1], c[0]]);

    L.polyline(districtCoords, {
      color: '#ffffff',
      weight: 3.5,
      opacity: 0.8,
      interactive: false
    }).addTo(map);

    map.fitBounds(L.latLngBounds(districtCoords));

    map.on('click', () => {
      onLocationSelect(null);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, [onLocationSelect]);

  useEffect(() => {
    if (!mapRef.current) return;

    Object.values(markersRef.current).forEach(marker => marker.remove());
    markersRef.current = {};

    locations.forEach((loc) => {
      const isSelected = selectedLocation?.id === loc.id;

      const icon = L.divIcon({
        className: 'custom-icon-wrapper',
        html: `
          <div class="flex items-center gap-2 pointer-events-none whitespace-nowrap">
            <div class="w-5 h-5 rounded-full border-2 border-white shadow-md transition-all ${isSelected ? 'bg-blue-600 scale-110 ring-2 ring-blue-200' : 'bg-blue-500'}"></div>
            <span class="text-[10px] font-black tracking-wide text-red-600 bg-white/95 px-2 py-0.5 rounded-lg shadow-sm border border-slate-200">${loc.name}</span>
          </div>
        `,
        iconSize: [180, 24],
        iconAnchor: [10, 12],
      });

      const marker = L.marker([loc.lat, loc.lng], {
        icon,
        interactive: true,
      }).addTo(mapRef.current);

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onLocationSelect(loc);
      });

      markersRef.current[loc.id] = marker;
    });
  }, [locations, selectedLocation, onLocationSelect]);

  return (
    <div className="w-full h-full relative bg-slate-50 overflow-hidden">
      <div ref={mapContainerRef} className="absolute inset-0" style={{ zIndex: 1 }} />

      <style dangerouslySetInnerHTML={{
        __html: `
        .leaflet-container { background: #0f172a !important; cursor: default !important; }
        .custom-icon-wrapper { overflow: visible !important; }
      `}} />
    </div>
  );
};

export default MapComponent;
