import axios from 'axios';

const getWeatherByCity = async(req,res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ message: "city is required"});
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Weather API key not configured"});
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
  
    const response = await axios.get(url, { timeout: 10000 });
    const data = response.data;

    const iconCode = data.weather?.[0]?.icon ?? "";
    const icon = iconCode ? `https://openweathermap.org/img/wn/${iconCode}@2x.png` : null;

    const windKph = typeof data.wind?.speed === "number" ? data.wind.speed * 3.6 : null;
    const rainfall = typeof data.rain?.["1h"] === "number" ? data.rain["1h"] : 0;
    
    return res.status(200).json({
      city: data.name,
      temperature: data.main.temp,
      condition: data.weather?.[0]?.description ?? "",
      icon,
      humidity: data.main.humidity,
      wind_kph: windKph,
      rainfall,
      lat: data.coord?.lat,
      lon: data.coord?.lon,
      sunrise: data.sys?.sunrise ?? null,
      sunset: data.sys?.sunset ?? null,
      timezoneOffset: data.timezone ?? 0
    });

  } catch(err) {
    console.error("[DEBUG getWeatherByCity] error:", err?.response?.data || err);
    return res.status(500).json({ message:"Failed to fetch weather from city api"});
  }
};

const getWeatherByCoords = async(req,res) => {
  try {
    const {lat,lon} = req.query;

    if (!lat || !lon) {
      return res
        .status(400)
        .json({message: "latitude and longitude are required!"});
    }
      
    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      return res 
        .status(500)
        .json({ message: "Weather API key not yet configured" })
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;

    const response = await axios.get(url, { timeout: 10000});
    const data = response.data;

    return res.status(200).json({
      city: data.name,
      temp: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      lat: data.coord?.lat,
      lon: data.coord?.lon,
      timezoneOffset: data.timezone
    })
    
  } catch(err) {
    console.error("[getWeatherByCoords] error:", err?.response?.data || err?.message || err);
    return res.status(500).json({message: "Failed to fetch weather data"});
  }
}

const getFiveDayForecastByCity = async(req,res) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ message: "city is required"});
    }

    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "weather api key not configured!"});
    }

    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
    
    const response = await axios.get(url, { timeout: 10000 });
    return res.status(200).json(response.data);

  } catch(err) {
    const status = err?.response?.status || 500;
    const upstream = err?.response?.data;

    console.error(
      "[getFiveDayForecastByCity] error:",
      status,
      upstream || err?.message || err,
    );

    return res.status(status).json({ message: upstream?.message || err?.message || "Failed to fetch 5-day forecast"});
  }
};

const getUVIndex = async(req,res) => {
  try {
    const { lat, lon } = req.query;

    // validate co-ordinates
    if (
      typeof lat !== "string" ||
      typeof lon !== "string" ||
      !lat.trim() ||
      !lon.trim()
    ) {
      return res.status(400).json({
        message: "Latitude and longitude are required"
      });
    }

    const latitude = Number(lat);
    const longitude = Number(lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return res.status(400).json({
        message: "Invalid latitude or longitude"
      });
    }

    // Request UV data from Open-Meteo
    const url = "https://api.open-meteo.com/v1/forecast";

    const response = await axios.get(url, {
      params: {
        latitude,
        longitude,
        current: "uv_index",
        daily: "uv_index_max,sunrise,sunset",
        timezone: "auto",
        forecast_days: 6
      },
      timeout: 10000
    });

    const data = response.data;

    // extract current UV Index & forecast arrays
    const currentUV = data.current?.uv_index ?? null;
    const dates = data.daily?.time;
    const maxUVValues = data.daily?.uv_index_max;

    const sunriseValues = data.daily?.sunrise;
    const sunsetValues = data.daily?.sunset;

    // check daily forecast integrity
    if (
      !Array.isArray(dates) ||
      !Array.isArray(maxUVValues) ||
      dates.length === 0 ||
      dates.length !== maxUVValues.length
    ) {
      return res.status(502).json({
        message: "Invalid UV forecast data"
      });
    }

    // combine forecast dates and maximum UV values
    const forecastUV = dates.map((date, index) => ({
      date,
      maxUV: maxUVValues[index] ?? null,
      sunrise: sunriseValues?.[index] ?? null,
      sunset: sunsetValues?.[index] ?? null
    }));

    // return simplified UV data
    return res.status(200).json({
      currentUV,
      forecastUV
    })

  } catch(err) {
    console.error("[getUVIndex] error:",
      err?.response?.data || err?.message
    );

    return res.status(502).json({
      message: "Failed to fetch UV Index data"
    });
  }
};

export { getWeatherByCity, getWeatherByCoords, getFiveDayForecastByCity, getUVIndex };