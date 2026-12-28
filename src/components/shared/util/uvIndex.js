const getUVLevel = (uv) => {
  if ( !Number.isFinite(uv) || uv < 0) {
    return "UV level unavailable";
  }

  const value = Math.round(uv);

  switch(true) {
    case value <= 2: return "Low";

    case value <= 5: return "Moderate";

    case value <= 7: return "High";

    case value <= 10: return "Very High";

    default: return "Extreme";
  }
};

const getUVColour = (uv) => {
  switch (getUVLevel(uv)) {
    case "Low": return "text-green-400";

    case "Moderate": return "text-yellow-400";

    case "High": return "text-orange-400";

    case "Very High": return "text-red-400";

    case "Extreme": return "text-purple-400";

    default: return "text-gray-400";
  }
};

const getUVComment = (uv) => {
  switch (getUVLevel(uv)) {
    case "Low": return "Low UV levels are expected";

    case "Moderate": return "Moderate UV levels are expected and sun protection is recommended.";

    case "High": return "High UV levels are expected - use sun protection and seek shade.";

    case "Very High": return "Very high UV levels are expected - use sun protection and minimise sun exposure.";

    case "Extreme": return "Extreme UV levels are expected - avoid sun exposure."

    default: return "";
  }
};

export { getUVLevel, getUVColour, getUVComment };