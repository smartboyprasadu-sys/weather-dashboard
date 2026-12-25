
import type { City, ForecastResponse } from "../types";

const WEATHER_API = "https://api.open-meteo.com/v1";
const GEO_API = "https://geocoding-api.open-meteo.com/v1";

async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function searchCities(
  query: string
): Promise<City[]> {
  const params = new URLSearchParams({
    name: query,
    count: "6",
    language: "en",
    format: "json",
  });

  const data = await fetchData<{
    results?: Array<{
      id: number;
      name: string;
      country: string;
      admin1?: string;
      latitude: number;
      longitude: number;
      timezone?: string;
    }>;
  }>(`${GEO_API}/search?${params}`);

  return (data.results ?? []).map((city) => ({
    ...city,
    timezone: city.timezone ?? "auto",
  }));
}

export async function getForecast(
  city: City
): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
  });

  return fetchData<ForecastResponse>(
    `${WEATHER_API}/forecast?${params}`
  );
}
