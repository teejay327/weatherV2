import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import RainViewerLayer from './RainViewerLayer';
import './WeatherMapStack.css';

// const { BaseLayer, Overlay } = LayersControl;
const MapInitializer = ({ setMap }) => {
  const map = useMap();
  useEffect(() => {
    setMap(map);
  }, [map]);
  return null;
}

const WeatherMapStack = () => {
  const key = import.meta.env.WEATHER_API_KEY;
  const [radarFrame, setRadarFrame] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);

  useEffect(() => {
    const fetchRadarFrame = async() => {
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const data = await res.json();
        const latestFrame = data.radar?.past?.slice(-1)[0];

        if (data.host && latestFrame?.path) {
          setRadarFrame({
            host: data.host,
            path: latestFrame.path,
            time: latestFrame.time
          });
        } else {
          console.warn('No valid Rainviewer radar frame found');
        }
      } catch (err) {
        console.log('Failed to fetch RainViewer radar frame:', err);
      }
    };
    fetchRadarFrame();
  },[]);

  return (
    <div className="w-full h-[500px] rounded-lg overflow-hidden shadow-lg border border-stone-300/40">
      <MapContainer
        center={[-28.04, 153.01]}
        // center={[-12.46,130.84]}
        zoom={7}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <MapInitializer setMap={setMapInstance} />

        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="@OpenStreetMap contributors"
          zIndex={1}
        />
        
        {/* OpenWeatherMap Cloud coverager layer */}
        {key && (
          <TileLayer 
            url={`https://tile.openweathermap.org/map/clouds/{z}/{x}/{y}.png?appid=${key}`}
            attribution="Clouds@OpenWeatherMap"
            opacity={0.7}
            zIndex={900}
            className="leaflet-clouds"
          />
        )}

        {/* Radar Cloud Layer */}
        {radarFrame && mapInstance && (
          <RainViewerLayer
            map={mapInstance}
            radarFrame={radarFrame}
          />
        )}

      </MapContainer>
    </div>
  )
}

export default WeatherMapStack ;