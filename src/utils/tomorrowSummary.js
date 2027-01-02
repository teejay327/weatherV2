import { getUVComment } from "../components/shared/util/uvIndex.js";

const isRealTime = (t) =>
  typeof t === "string" &&
  t.trim() !== "" &&
  t.trim() !== "--";

const fmtTempRange = (minTemp, maxTemp) => {
  const hasMin = Number.isFinite(minTemp);
  const hasMax = Number.isFinite(maxTemp);

  if (hasMin && hasMax) {
    return `temperatures ranging from ${minTemp}°C to ${maxTemp}°C`;
  }

  if (hasMax) {
    return `a high near ${maxTemp}°C`;
  }

  if (hasMin) {
    return `a low near ${minTemp}°C`;
  }

  return "";
};

const generateTomorrowSummary = ({
  locationName = "this location",
  minTemp,
  maxTemp,
  description = null,
  humidity,
  windSpeed,
  rainChance,
  sunrise = "--",
  sunset = "--",
  tomorrowUV = null
} = {}) => {

  const parts = [];

  // 1. Weather conditions and temperatures
  const tempPhrase = fmtTempRange(minTemp, maxTemp);

  const hasDescription =
    typeof description === "string" &&
    description.trim() !== "";

  if (hasDescription && tempPhrase) {
    parts.push(
      `Tomorrow at ${locationName}, expect mainly ${description}, with ${tempPhrase}.`
    );
  } else if (hasDescription) {
    parts.push(
      `Tomorrow at ${locationName}, expect mainly ${description}.`
    );
  } else if (tempPhrase) {
    parts.push(
      `Tomorrow at ${locationName}, expect ${tempPhrase}.`
    );
  } else {
    parts.push(
      `Detailed weather conditions for ${locationName} are currently unavailable.`
    );
  }

  // 2. Maximum interval rain probability
  if (
    Number.isFinite(rainChance) &&
    rainChance >= 0 &&
    rainChance <= 100
  ) {
    if (rainChance >= 60) {
      parts.push("Rain is likely at times.");
    } else if (rainChance >= 30) {
      parts.push(
        "Rain is possible, so make sure you have a backup plan."
      );
    } else {
      parts.push(
        "The forecast indicates a low chance of rain in each forecast period."
      );
    }
  }

  // 3. Average humidity
  if (
    Number.isFinite(humidity) &&
    humidity >= 0 &&
    humidity <= 100
  ) {
    if (humidity >= 75) {
      parts.push(
        "Average humidity will be high, so it may feel a bit sticky."
      );
    } else if (humidity >= 60) {
      parts.push("Average humidity will be moderate.");
    } else {
      parts.push("Average humidity will be relatively low.");
    }
  }

  // 4. Average wind speed
  if (Number.isFinite(windSpeed) && windSpeed >= 0) {
    if (windSpeed < 10) {
      parts.push("Winds will be light on average.");
    } else if (windSpeed < 20) {
      parts.push("A gentle breeze is expected on average.");
    } else if (windSpeed < 30) {
      parts.push("A fresh breeze is expected on average.");
    } else {
      parts.push("Average wind speeds will be fairly high.");
    }
  }

  // 5. Sunrise and sunset
  if (isRealTime(sunrise) && isRealTime(sunset)) {
    parts.push(
      `Sunrise will be around ${sunrise} and sunset around ${sunset}.`
    );
  } else if (isRealTime(sunrise)) {
    parts.push(`Sunrise will be around ${sunrise}.`);
  } else if (isRealTime(sunset)) {
    parts.push(`Sunset will be around ${sunset}.`);
  }

  // 6. UV advice
  if (Number.isFinite(tomorrowUV) && tomorrowUV >= 0) {
    const uvComment = getUVComment(tomorrowUV);

    if (uvComment) {
      parts.push(uvComment);
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
};

export default generateTomorrowSummary;