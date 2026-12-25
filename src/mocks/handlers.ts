
import { http, HttpResponse } from "msw";

const mockCity = {
  id: 1271939,
  name: "Guntur",
  country: "India",
  admin1: "Andhra Pradesh",
  latitude: 16.3067,
  longitude: 80.4365,
  timezone: "Asia/Kolkata",
};

export const handlers = [
  http.get(
    "https://geocoding-api.open-meteo.com/v1/search",
    () => {
      return HttpResponse.json({
        results: [mockCity],
      });
    }
  ),

  http.get(
    "https://api.open-meteo.com/v1/forecast",
    () => {
      const today = new Date();
      const hours = Array.from({ length: 24 }, (_, i) => {
        const date = new Date(today);
        date.setHours(i, 0, 0, 0);
        return date.toISOString().slice(0, 16);
      });

      const days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        return date.toISOString().slice(0, 10);
      });

      return HttpResponse.json({
        current: {
          temperature_2m: 29,
          relative_humidity_2m: 65,
          apparent_temperature: 32,
          is_day: 1,
          precipitation: 0,
          weather_code: 1,
          wind_speed_10m: 12,
        },
        hourly: {
          time: hours,
          temperature_2m: hours.map((_, i) => 26 + Math.round(Math.sin(i / 3) * 5)),
          precipitation_probability: hours.map(() => 10),
        },
        daily: {
          time: days,
          weather_code: days.map(() => 1),
          temperature_2m_max: days.map(() => 34),
          temperature_2m_min: days.map(() => 24),
          sunrise: days.map((day) => `${day}T06:00`),
          sunset: days.map((day) => `${day}T18:00`),
        },
        timezone: "Asia/Kolkata",
      });
    }
  ),
];
