const getTomorrowForecast = (forecast, now = Date.now()) => {
  const entries = forecast?.list;
  const timezoneOffset = forecast?.city?.timezone;

  if (!Array.isArray(entries) || !Number.isFinite(timezoneOffset)) return null;

  // Determine tomorrow's local calendar date
  const localTomorrow = new Date(now + timezoneOffset * 1000);

  localTomorrow.setUTCDate(localTomorrow.getUTCDate() + 1);

  const tomorrowDate = localTomorrow
    .toISOString()
    .split("T")[0];

  // Select forecast entries belonging to tomorrow
  const tomorrowEntries = entries.filter(entry => {
    if (!Number.isFinite(entry.dt)) return false;

    const localDate = new Date((entry.dt + timezoneOffset) * 1000);

    return localDate
      .toISOString()
      .split("T")[0] === tomorrowDate;
  });

  if (tomorrowEntries.length === 0) return null;

  // Helpers
  const validNumbers = values => values.filter(Number.isFinite);
  const minimum = values => values.length ? Math.round(Math.min(...values)) : null;
  const maximum = values => values.length ? Math.round(Math.max(...values)) : null;
  const average = values => values.length ? Math.round(values.reduce((sum, value) => 
    sum + value, 0)/ values.length) : null;

  // Extract meteorological readings
  const minTemps = validNumbers(tomorrowEntries.map(entry => entry.main?.temp_min));
  const maxTemps = validNumbers(tomorrowEntries.map(entry => entry.main?.temp_max));

  const humidityValues = validNumbers(tomorrowEntries.map(entry => entry.main?.humidity));
  const windValues = validNumbers(tomorrowEntries.map(entry => entry.wind?.speed)).map(speed => speed * 3.6);
  const rainValues = validNumbers(tomorrowEntries.map(entry => entry.pop))
    .filter(value => value >= 0 && value <= 1)
    .map(value => value * 100);

  // Determine the most frequent weather description
  const descriptions = tomorrowEntries
    .map(entry => entry.weather?.[0]?.description)
    .filter(value => typeof value === "string" && value.trim()
  );

  const descriptionCounts = new Map();

  descriptions.forEach(description => {
    descriptionCounts.set(
      description,
      (descriptionCounts.get(description) ?? 0) + 1
    );
  });

  const description = [...descriptionCounts.entries()].sort ((a,b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    dateKey: tomorrowDate,
    locationName: forecast.city?.name ?? null,
    lat: forecast.city?.coord?.lat ?? null,
    lon: forecast.city?.coord?.lon ?? null,
    minTemp: minimum(minTemps),
    maxTemp: maximum(maxTemps),
    humidity: average(humidityValues),
    windSpeed: average(windValues),
    rainChance: maximum(rainValues),
    description,
    entryCount: tomorrowEntries.length
  };
};

export default getTomorrowForecast;