import React, { useState, useEffect, useRef } from 'react';
import { mapService } from '../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const binIcon = (fillLevel) => {
  const color = fillLevel >= 85 ? '#e74c3c' : fillLevel >= 60 ? '#f39c12' : '#2ecc71';
  return L.divIcon({
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-size:10px;font-weight:700;">${Math.round(fillLevel)}</div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const truckIcon = L.divIcon({
  html: `<div style="width:30px;height:30px;background:#0f3460;border-radius:6px;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-size:14px;">🚛</div>`,
  className: '',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

export default function MapPage() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [activeTab, setActiveTab] = useState('all');
  const [mapData, setMapData] = useState(null);

  useEffect(() => {
    mapService.getAllData().then((res) => {
      setMapData(res.data.data);
    });
  }, []);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    mapInstance.current = L.map(mapRef.current).setView([28.6200, 77.2200], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !mapData) return;

    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        mapInstance.current.removeLayer(layer);
      }
    });

    const bins = activeTab === 'trucks' ? [] : mapData.bins || [];
    const trucks = activeTab === 'bins' ? [] : mapData.trucks || [];
    const routes = activeTab === 'bins' || activeTab === 'trucks' ? [] : mapData.routes || [];

    bins.forEach((b) => {
      const marker = L.marker([b.latitude, b.longitude], { icon: binIcon(b.current_fill_level) })
        .addTo(mapInstance.current)
        .bindPopup(`
          <strong>${b.bin_code}</strong><br/>
          Zone: ${b.zone}<br/>
          Fill: ${b.current_fill_level}%<br/>
          Type: ${b.bin_type}<br/>
          Status: ${b.status}
        `);
    });

    trucks.forEach((t) => {
      L.marker([t.latitude, t.longitude], { icon: truckIcon })
        .addTo(mapInstance.current)
        .bindPopup(`
          <strong>${t.truck_code}</strong><br/>
          Load: ${t.load_percentage}%<br/>
          Fuel: ${t.fuel_percentage}%<br/>
          Status: ${t.status}
        `);
    });

    const routeColors = ['#00b4d8', '#e94560', '#2ecc71', '#f39c12', '#9b59b6'];
    routes.forEach((route, idx) => {
      if (route.waypoints && route.waypoints.length > 0) {
        const latlngs = route.waypoints.map((w) => [w.latitude, w.longitude]);
        L.polyline(latlngs, {
          color: routeColors[idx % routeColors.length],
          weight: 3,
          opacity: 0.8,
          dashArray: route.status === 'planned' ? '8, 8' : null,
        }).addTo(mapInstance.current).bindPopup(`Route: ${route.route_code}`);
      }
    });

    if (bins.length > 0) {
      const bounds = L.latLngBounds(bins.map((b) => [b.latitude, b.longitude]));
      trucks.forEach((t) => bounds.extend([t.latitude, t.longitude]));
      mapInstance.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [mapData, activeTab]);

  return (
    <div>
      <h1 className="page-title">Live Map View</h1>
      <div className="toolbar">
        <div className="toolbar-filters">
          {['all', 'bins', 'trucks'].map((tab) => (
            <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem' }}>
          <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: '#2ecc71', marginRight: 4 }} />Low Fill</span>
          <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: '#f39c12', marginRight: 4 }} />Medium</span>
          <span><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: '#e74c3c', marginRight: 4 }} />High/Overflow</span>
        </div>
      </div>
      <div className="map-container">
        <div ref={mapRef} style={{ height: '100%', width: '100%' }} />
      </div>
      {mapData && (
        <div className="stats-grid" style={{ marginTop: 20 }}>
          <div className="stat-card">
            <div className="stat-icon blue">🗑️</div>
            <div className="stat-info">
              <h3>{mapData.bins?.length || 0}</h3>
              <p>Total Bins on Map</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">🚛</div>
            <div className="stat-info">
              <h3>{mapData.trucks?.length || 0}</h3>
              <p>Active Trucks</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon cyan">📍</div>
            <div className="stat-info">
              <h3>{mapData.routes?.length || 0}</h3>
              <p>Active Routes</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
