import test from "node:test";
import assert from "node:assert/strict";
import getTomorrowForecast from "./tomorrowForecast.js";

// Fixed reference time for predictable testing
const NOW = Date.parse("2027-01-02T08:00:00Z");

// Helper: create an individual forecast entry
const makeEntry = (date, overrides = {}) => ({
  dt: Date.parse(date) / 1000,
  main: {
    temp_min: 20,
    temp_max: 28,
    humidity: 60
  },
  wind: {
    speed: 5
  },
  pop: 0.2,
  weather: [
    { description: "scattered clouds" }
  ],
  ...overrides
});

// Helper: create a forecast response
const makeForecast = (list, timezone = 36000) => ({
  city: {
    name: "Brisbane",
    coord: {
      lat: -27.4679,
      lon: 153.0281
    },
    timezone
  },
  list
});

// TEST 1 — Correct local calendar date
test("selects tomorrow in the city's local timezone", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T13:00:00Z"),
    makeEntry("2027-01-02T16:00:00Z"),
    makeEntry("2027-01-03T04:00:00Z"),
    makeEntry("2027-01-03T16:00:00Z")
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.dateKey, "2027-01-03");
  assert.equal(result.entryCount, 2);
});

// TEST 2 — Minimum and maximum temperatures
test("calculates minimum and maximum temperatures", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      main: { temp_min: 19.4, temp_max: 25 }
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      main: { temp_min: 23, temp_max: 31.6 }
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.minTemp, 19);
  assert.equal(result.maxTemp, 32);
});

// TEST 3 — Average humidity
test("calculates average humidity", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      main: { humidity: 60 }
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      main: { humidity: 80 }
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.humidity, 70);
});

// TEST 4 — Average wind speed and conversion
test("converts average wind speed to km/h", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      wind: { speed: 5 }
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      wind: { speed: 10 }
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.windSpeed, 27);
});

// TEST 5 — Maximum interval rain probability
test("selects the highest rain probability", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      pop: 0.2
    }),
    makeEntry("2027-01-03T01:00:00Z", {
      pop: 0.8
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      pop: 0.4
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.rainChance, 80);
});

// TEST 6 — Most frequent weather description
test("selects the most frequent description", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      weather: [{ description: "clear sky" }]
    }),
    makeEntry("2027-01-03T01:00:00Z", {
      weather: [{ description: "light rain" }]
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      weather: [{ description: "light rain" }]
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.description, "light rain");
});

// TEST 7 — Zero values remain valid
test("preserves valid zero readings", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-03T04:00:00Z", {
      main: {
        temp_min: 0,
        temp_max: 0,
        humidity: 0
      },
      wind: { speed: 0 },
      pop: 0
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.minTemp, 0);
  assert.equal(result.maxTemp, 0);
  assert.equal(result.humidity, 0);
  assert.equal(result.windSpeed, 0);
  assert.equal(result.rainChance, 0);
});

// TEST 8 — Missing weather readings
test("returns null for missing weather readings", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-03T04:00:00Z", {
      main: {},
      wind: {},
      pop: undefined,
      weather: []
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.minTemp, null);
  assert.equal(result.maxTemp, null);
  assert.equal(result.humidity, null);
  assert.equal(result.windSpeed, null);
  assert.equal(result.rainChance, null);
  assert.equal(result.description, null);
});

// TEST 9 — No forecast entries for tomorrow
test("returns null when tomorrow's forecast is absent", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T10:00:00Z")
  ]);

  assert.equal(
    getTomorrowForecast(forecast, NOW),
    null
  );
});

// TEST 10 — Invalid forecast response
test("handles invalid forecast responses", () => {
  assert.equal(getTomorrowForecast(null, NOW), null);
  assert.equal(getTomorrowForecast({}, NOW), null);

  assert.equal(
    getTomorrowForecast({ list: [] }, NOW),
    null
  );
});

// TEST 11 — Negative timezone offset
test("handles locations west of UTC", () => {
  const now = Date.parse("2027-01-02T01:00:00Z");

  const forecast = makeForecast([
    makeEntry("2027-01-02T02:00:00Z"),
    makeEntry("2027-01-02T06:00:00Z"),
    makeEntry("2027-01-03T02:00:00Z"),
    makeEntry("2027-01-03T06:00:00Z")
  ], -18000);

  const result = getTomorrowForecast(forecast, now);

  assert.equal(result.dateKey, "2027-01-02");
  assert.equal(result.entryCount, 2);
});

// TEST 12 — Year rollover
test("handles December to January rollover", () => {
  const now = Date.parse("2026-12-31T08:00:00Z");

  const forecast = makeForecast([
    makeEntry("2026-12-31T16:00:00Z"),
    makeEntry("2027-01-01T04:00:00Z")
  ]);

  const result = getTomorrowForecast(forecast, now);

  assert.equal(result.dateKey, "2027-01-01");
  assert.equal(result.entryCount, 2);
});

// TEST 13 — Location metadata
test("preserves location metadata", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-03T04:00:00Z")
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.locationName, "Brisbane");
  assert.equal(result.lat, -27.4679);
  assert.equal(result.lon, 153.0281);
});

// TEST 14 — Invalid rain probabilities
test("ignores invalid rain probabilities", () => {
  const forecast = makeForecast([
    makeEntry("2027-01-02T16:00:00Z", {
      pop: -0.5
    }),
    makeEntry("2027-01-03T01:00:00Z", {
      pop: 1.5
    }),
    makeEntry("2027-01-03T04:00:00Z", {
      pop: 0.4
    })
  ]);

  const result = getTomorrowForecast(forecast, NOW);

  assert.equal(result.rainChance, 40);
});