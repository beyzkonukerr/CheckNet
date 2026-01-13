import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
import { Icon, LatLngTuple } from 'leaflet';
import { OutageService } from '../services/outageService';
import { MapMarker } from '../types';
import { SEO } from '../components/layout/SEO';
import 'leaflet/dist/leaflet.css';
import './OutageMapPage.css';

function MapCenter({ center }: { center: LatLngTuple }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 6);
  }, [map, center]);
  return null;
}

export function OutageMapPage() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'markers' | 'heatmap'>('markers');

  const defaultCenter: LatLngTuple = [39.9334, 32.8597]; // Ankara

  useEffect(() => {
    loadMarkers();
  }, []);

  const loadMarkers = async () => {
    try {
      const data = await OutageService.getMapMarkers();
      setMarkers(data);
    } catch (error) {
      console.error('Error loading markers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMarkerColor = (count: number) => {
    if (count >= 10) return '#ef4444'; // Red
    if (count >= 5) return '#f59e0b'; // Orange
    if (count >= 2) return '#eab308'; // Yellow
    return '#10b981'; // Green
  };

  const getHeatColor = (count: number): string => {
    if (count >= 10) return '#ef4444'; // Red - High
    if (count >= 5) return '#f97316'; // Orange
    if (count >= 3) return '#f59e0b'; // Yellow-Orange
    if (count >= 2) return '#eab308'; // Yellow
    return '#84cc16'; // Light Green - Low
  };

  const getHeatRadius = (count: number): number => {
    return Math.min(20 + (count * 5), 50); // 20-50px radius based on count
  };

  const getHeatOpacity = (count: number): number => {
    return Math.min(0.3 + (count * 0.1), 0.8); // 0.3-0.8 opacity
  };

  const createCustomIcon = (count: number) => {
    const color = getMarkerColor(count);
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
          <text x="16" y="21" font-size="12" font-weight="bold" text-anchor="middle" fill="white">${count}</text>
        </svg>
      `)}`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Kesinti Haritası"
        description="Türkiye genelinde internet kesintilerini interaktif harita üzerinde görüntüleyin. Bölgesel kesintileri analiz edin."
      />
      <div className="page-container">
        <div className="container">
          <div className="map-header">
          <h1 className="section-title">Kesinti Haritası</h1>
          <p className="map-description">
            Türkiye haritası üzerinde bildirilen kesintileri görüntüleyin. 
            Markerlar üzerine tıklayarak detayları görebilirsiniz.
          </p>
        </div>

        <div className="map-controls">
          <div className="view-mode-toggle">
            <button
              className={`view-mode-btn ${viewMode === 'markers' ? 'active' : ''}`}
              onClick={() => setViewMode('markers')}
            >
              📍 Marker
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'heatmap' ? 'active' : ''}`}
              onClick={() => setViewMode('heatmap')}
            >
              🔥 Isı Haritası
            </button>
          </div>

          <div className="map-legend">
            {viewMode === 'markers' ? (
              <>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#ef4444' }}></span>
                  <span>10+ bildirim</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#f59e0b' }}></span>
                  <span>5-9 bildirim</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#eab308' }}></span>
                  <span>2-4 bildirim</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#10b981' }}></span>
                  <span>1 bildirim</span>
                </div>
              </>
            ) : (
              <>
                <div className="legend-item">
                  <span className="legend-color heat-high"></span>
                  <span>Yüksek Yoğunluk</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color heat-medium"></span>
                  <span>Orta Yoğunluk</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color heat-low"></span>
                  <span>Düşük Yoğunluk</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="map-wrapper">
          <MapContainer
            center={defaultCenter}
            zoom={6}
            style={{ height: '600px', width: '100%', borderRadius: 'var(--radius-lg)' }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapCenter center={defaultCenter} />
            {viewMode === 'markers' ? (
              markers.map((marker) => (
                <Marker
                  key={marker.id}
                  position={[marker.lat, marker.lng]}
                  icon={createCustomIcon(marker.count)}
                >
                  <Popup>
                    <div className="popup-content">
                      <h3>{marker.district}</h3>
                      <p><strong>İl:</strong> {marker.province}</p>
                      <p><strong>ISS:</strong> {marker.isp}</p>
                      <p><strong>Bildirim Sayısı:</strong> {marker.count}</p>
                    </div>
                  </Popup>
                </Marker>
              ))
            ) : (
              markers.map((marker) => (
                <CircleMarker
                  key={marker.id}
                  center={[marker.lat, marker.lng]}
                  radius={getHeatRadius(marker.count)}
                  pathOptions={{
                    fillColor: getHeatColor(marker.count),
                    fillOpacity: getHeatOpacity(marker.count),
                    color: getHeatColor(marker.count),
                    weight: 2,
                    opacity: 0.8,
                  }}
                >
                  <Popup>
                    <div className="popup-content">
                      <h3>{marker.district}</h3>
                      <p><strong>İl:</strong> {marker.province}</p>
                      <p><strong>ISS:</strong> {marker.isp}</p>
                      <p><strong>Bildirim Sayısı:</strong> {marker.count}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))
            )}
          </MapContainer>
        </div>

        {markers.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🗺️</div>
            <h2>Henüz bildirim yok</h2>
            <p>İlk kesinti bildirimi siz yapın ve haritada görüntüleyin!</p>
          </div>
        )}
      </div>
      </div>
    </>
  );
}

