
import WindyRadar from '../components/shared/FormElements/WindyRadar.jsx';
import WeatherMapStack from '../components/shared/util/WeatherMapStack.jsx';

const Charts = ({ lat, lon }) => {

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return (
      <p className="text-stone-300 p-4">
        Location coordinates are unavailable.
      </p>
    );
  }

  return (
    <div className="bg-weather-teal text-stone-200 mb-6">

      {/* Page heading */}
      <h2 className="text-2xl font-semibold mb-2">
        Weather Charts
      </h2>

      <hr className="border-stone-300/40 mb-6" />

      {/* Rain and Thunder Forecast */}
      <section className="mb-8">

        <h3 className="text-xl font-semibold text-amber-400 mb-1">
          Rain &amp; Thunder Forecast
        </h3>

        <p className="text-sm text-stone-300 mb-3">
          Explore forecast rainfall, thunderstorms and wind patterns.
        </p>

        <div className="border border-stone-300/40 rounded-lg
                        shadow-lg overflow-hidden">
          <WindyRadar lat={lat} lon={lon} />
        </div>
      </section>

      {/* Rainfall Radar */}
      <section>

        <h3 className="text-xl font-semibold text-amber-400 mb-1">
          Rainfall Radar
        </h3>

        <p className="text-sm text-stone-300 mb-3">
          View the latest available rainfall radar observations.
        </p>

        <WeatherMapStack lat={lat} lon={lon} />
      </section>
    </div>
  );
};

export default Charts;
