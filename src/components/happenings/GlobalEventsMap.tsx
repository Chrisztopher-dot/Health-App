import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BayAreaEvent } from '../../types/health';
import { ResolvedLocation, LocationService } from '../../services/locationService';

interface GlobalEventsMapProps {
  events: (BayAreaEvent & { distanceKm?: number })[];
  userLocation: ResolvedLocation | null;
  useMiles: boolean;
}

export const GlobalEventsMap: React.FC<GlobalEventsMapProps> = ({
  events,
  userLocation,
  useMiles,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter: [number, number] = userLocation
      ? [userLocation.latitude, userLocation.longitude]
      : [30, 10];
    const initialZoom = userLocation ? 9 : 2;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 2,
      maxBounds: [[-85, -180], [85, 180]],
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      noWrap: true,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds: [number, number][] = [];

    // User location marker
    if (userLocation) {
      bounds.push([userLocation.latitude, userLocation.longitude]);
      const userIcon = L.divIcon({
        className: 'user-location-pin',
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:#06b6d4;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(6,182,212,0.3);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon })
        .bindPopup(`<strong>Your Location</strong><br/>${userLocation.cityName}`)
        .addTo(group);
    }

    // Event markers
    events.forEach((ev) => {
      if (ev.latitude == null || ev.longitude == null) return;
      bounds.push([ev.latitude, ev.longitude]);

      const icon = L.divIcon({
        className: 'event-emoji-pin',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#0f172a;border:2px solid #f59e0b;box-shadow:0 4px 12px rgba(0,0,0,0.45);font-size:17px;">${ev.emoji || '📍'}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -16],
      });

      const distHtml =
        ev.distanceKm != null
          ? `<div style="color:#0891b2;font-weight:700;font-size:11px;margin-top:2px;">${LocationService.formatDistance(ev.distanceKm, useMiles)} away</div>`
          : '';
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${ev.latitude},${ev.longitude}`;
      const safeTitle = ev.title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeLoc = ev.locationName.replace(/</g, '&lt;').replace(/>/g, '&gt;');

      L.marker([ev.latitude, ev.longitude], { icon })
        .bindPopup(
          `<div style="min-width:180px;font-family:system-ui,sans-serif;">
            <div style="font-weight:800;font-size:13px;color:#0f172a;">${ev.emoji} ${safeTitle}</div>
            <div style="font-size:11px;color:#475569;margin-top:3px;">${safeLoc}</div>
            ${distHtml}
            <div style="font-size:11px;color:#059669;margin-top:4px;font-weight:600;">${ev.admission}</div>
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;padding:4px 10px;border-radius:8px;background:#f59e0b;color:#0f172a;font-weight:800;font-size:11px;text-decoration:none;">Directions ↗</a>
          </div>`
        )
        .addTo(group);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 11);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [events, userLocation, useMiles]);

  return (
    <div className="rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-xl">
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
        <span className="font-black text-amber-300">
          🗺️ Interactive Global Map ({events.filter((e) => e.latitude != null && e.longitude != null).length} pins)
        </span>
        <span className="text-slate-400 font-semibold">Tap any pin for access info &amp; directions</span>
      </div>
      <div ref={mapContainerRef} className="w-full h-[420px] sm:h-[480px] z-0" />
    </div>
  );
};
