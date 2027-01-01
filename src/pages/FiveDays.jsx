import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { WeatherIcon } from '../components/weather/WeatherIcons.jsx';

// NEW: UV component
import UVIndex from '../components/UI/Elements/UVIndex.jsx';

const FiveDays = ({ uvForecast }) => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const place = params.get('place') || 'Brisbane';

  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const controller = new AbortController();

    const fetchForecast = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${API_BASE}/api/weather/forecast?city=${encodeURIComponent(place)}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "failed to fetch forecast");
        }

        const data = await res.json();

        if (!data?.list) {
          throw new Error(data?.message || "forecast data missing!");
        }

        // NEW: Timezone offset for the selected city
        const timezoneOffset = data.city?.timezone ?? 0;

        // Group forecast into local calendar days
        const grouped = {};

        data.list.forEach(entry => {
          const localDate = new Date(
            (entry.dt + timezoneOffset) * 1000
          );

          const date = localDate.toISOString().split('T')[0];

          if (!grouped[date]) grouped[date] = [];

          grouped[date].push(entry);
        });

        const daily = Object.entries(grouped)
          .slice(0, 5)
          .map(([date, entries]) => {

            const descriptions = entries.map(
              e => e.weather[0].description
            );

            const min = Math.min(
              ...entries.map(e => e.main.temp_min)
            );

            const max = Math.max(
              ...entries.map(e => e.main.temp_max)
            );

            const rainChances = entries.map(e => e.pop);

            const totalRain = entries.reduce((acc, e) => {
              return acc + (e.rain?.['3h'] || 0);
            }, 0);

            return {
              // NEW: Retain original date for UV matching
              dateKey: date,

              date: format(parseISO(date), 'EEEE, d MMMM'),
              description: descriptions[
                Math.floor(descriptions.length / 2)
              ],
              minTemp: min.toFixed(0),
              maxTemp: max.toFixed(0),
              rainChance: Math.round(
                Math.max(...rainChances) * 100
              ),
              rainAmount: totalRain.toFixed(1)
            };
          });

        if (!controller.signal.aborted) {
          setForecastData(daily);
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('error retrieving the forecast', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (place) fetchForecast();

    return () => {
      controller.abort();
    };

  }, [place]);

  if (loading) {
    return (
      <p className="text-stone-200 p-4">
        Loading 5-day forecast ...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-red-400 p-4">
        Error: {error}
      </p>
    );
  }

  return (
    <div className="bg-stone-800 text-stone-200 p-6 rounded-lg shadow-lg">

      <h2 className="text-2xl mb-4">
        5 day forecast for {place}
      </h2>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-4">

        {forecastData.map(day => {

          // NEW: Match UV forecast by calendar date
          const dailyUV = uvForecast?.find(
            entry => entry.date === day.dateKey
          );

          return (
            <div
              key={day.dateKey}
              className="bg-stone-600 text-stone-200 text-center rounded px-2 py-4 min-w-0 shadow
                transition-transform duration-200 hover:scale-[1.03] hover:shadow-xl"
            >

              <p className="font-semibold mt-2">
                {day.date}
              </p>

              <p className="flex flex-col items-center mt-2">
                <WeatherIcon type={day.description} />
                <span className="text-sm">
                  {day.description}
                </span>
              </p>

              <p className="text-lg">
                <span className="font-bold">
                  {day.minTemp}
                </span> -{' '}
                <span className="font-bold">
                  {day.maxTemp}°C
                </span>
              </p>

              <p className="text-sm mt-1">
                Chance of rain: {day.rainChance}%
              </p>

              <p className="text-sm">
                Amount of rain: {Number(day.rainAmount).toFixed(0)}mm
              </p>

              <div className="flex justify-center mt-3 text-sm">
                <UVIndex 
                  uv={dailyUV?.maxUV} 
                  label="Max UV"
                />
              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
};

export default FiveDays;