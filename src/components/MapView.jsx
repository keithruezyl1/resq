import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { colors } from '../constants/colors';

// Ensure leafet assets are properly referenced or simply use customized divIcons which we want anyway

export default function MapView({ callerLoc = { lat: 10.3157, lng: 123.8922 }, resource, progress = 0 }) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !resource) return;

    // Initialize map
    const map = L.map(containerRef.current, {
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false
    });
    
    mapRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Custom Pulse Icon for Caller
    const callerHtml = `
      <div style="
        width: 16px; 
        height: 16px; 
        background: ${colors.primary}; 
        border-radius: 50%; 
        position: relative;
      ">
        <div style="
          content: ''; 
          position: absolute; 
          top: -4px; 
          left: -4px; 
          right: -4px; 
          bottom: -4px; 
          border: 2px solid ${colors.primary}; 
          border-radius: 50%; 
          animation: pulse-ring 1.5s infinite ease-out;
        "></div>
      </div>
    `;
    const callerIcon = L.divIcon({ html: callerHtml, className: '', iconSize: [16, 16], iconAnchor: [8, 8] });
    L.marker([callerLoc.lat, callerLoc.lng], { icon: callerIcon }).addTo(map);

    // Custom Icon for Resource
    const resourceHtml = `
      <div style="
        width: 24px; 
        height: 24px; 
        background: ${colors.danger}; 
        border: 2px solid white;
        border-radius: 50%; 
        display: flex;
        align-items: center;
        justifyContent: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2)
      "></div>
    `;
    const resourceIcon = L.divIcon({ html: resourceHtml, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
    const resourceMarker = L.marker([resource.lat, resource.lng], { icon: resourceIcon }).addTo(map);
    markerRef.current = resourceMarker;

    // Draw Dashed Route
    const latlngs = [
      [resource.lat, resource.lng],
      [callerLoc.lat, callerLoc.lng]
    ];
    L.polyline(latlngs, {
      color: colors.primary,
      weight: 3,
      dashArray: '6 8'
    }).addTo(map);

    // Fit Bounds
    const bounds = L.latLngBounds(latlngs);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });

    return () => {
      map.remove();
    };
  }, [callerLoc, resource]);

  // Handle animation updates
  useEffect(() => {
    if (markerRef.current && resource && callerLoc) {
      const lat = resource.lat + (callerLoc.lat - resource.lat) * progress;
      const lng = resource.lng + (callerLoc.lng - resource.lng) * progress;
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [progress, resource, callerLoc]);

  return (
    <div style={styles.wrapper}>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.2); opacity: 0; }
        }
      ` }} />
      <div ref={containerRef} style={styles.mapContainer} />
    </div>
  );
}

const styles = {
  wrapper: {
    width: '100%',
    height: '48vh',
    minHeight: '300px',
    position: 'relative',
    zIndex: 1, // Leaflet needs low zIndex so card can overlap
  },
  mapContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F4FF', // placeholder while loading
  }
};
