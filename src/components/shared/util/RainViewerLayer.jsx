import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const RainViewerLayer = ({ map, radarFrame }) => {
  useEffect(() => {
    if (!map || !radarFrame) return;

    const tileLayer = L.tileLayer(
      `${radarFrame.host}${radarFrame.path}/256/{z}/{x}/{y}/2/1_1.png`,
      {
        tileSize: 256,
        maxNativeZoom: 7,
        opacity: 0.7,
        zIndex: 1000,
        attribution: 'Radar data & copy; <a href="https://www.rainviewer.com/">RainViewer</a>'
      }
    );

    tileLayer.on('tileerror', (err) => {
      return console.error('RainViewer tile failed to load:', err.tile?.src);
    })
    tileLayer.addTo(map);

    return () => {
      tileLayer.off('tilerror');
      map.removeLayer(tileLayer);
    };
  }, [map, radarFrame]);

  return null;
};

export default RainViewerLayer;