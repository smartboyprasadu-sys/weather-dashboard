
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import "./App.css";

import {
  CloudRain,
  Droplets,
  MapPin,
  Search,
  Sun,
  Wind,
  RefreshCw,
  Thermometer,
  AlertCircle,
} from "lucide-react";

import { getForecast, searchCities } from "./api/weather";
import MetricCard from "./components/MetricCard";
import WeatherChart from "./components/WeatherChart";
import { useDebounce } from "./hooks/useDebounce";

import {
  formatDay,
  weatherEmoji,
  weatherLabel,
} from "./utils/weather";

import type { City } from "./types";

const defaultCity: City = {
  id: 1271939,
  name: "Guntur",
  country: "India",
  admin1: "Andhra Pradesh",
  latitude: 16.3067,
  longitude: 80.4365,
  timezone: "Asia/Kolkata",
};

function App() {
  const [city, setCity] = useState<City>(defaultCity);
  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const cityQuery = useQuery({
    queryKey: ["cities", debouncedSearch],
    queryFn: () => searchCities(debouncedSearch),
    enabled: debouncedSearch.trim().length >= 2,
  });

  const forecastQuery = useQuery({
    queryKey: ["forecast", city.latitude, city.longitude],
    queryFn: () => getForecast(city),
  });

  const forecast = forecastQuery.data;

  const hourlyData = useMemo(() => {
    if (!forecast) {
      return {
        times: [] as string[],
        temperatures: [] as number[],
      };
    }

    return {
      times: forecast.hourly.time.slice(0, 12),
      temperatures: forecast.hourly.temperature_2m.slice(0, 12),
    };
  }, [forecast]);

  function selectCity(selectedCity: City) {
    setCity(selectedCity);
    setSearch("");
    setShowResults(false);
  }

  return (
    <main className="app-container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Sun size={24} />
          </div>

          <div>
            <h1>Weatherly</h1>
            <p>Weather Dashboard</p>
          </div>
        </div>

        <div className="search-wrapper">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search city..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
          />

          {showResults && search.trim().length >= 2 && (
            <div className="search-results">
              {cityQuery.isLoading && <p>Searching cities...</p>}

              {cityQuery.data?.map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectCity(item)}
                  className="search-result"
                >
                  <MapPin size={16} />
                  <span>
                    {item.name}, {item.country}
                  </span>
                </button>
              ))}

              {!cityQuery.isLoading &&
                cityQuery.data?.length === 0 && (
                  <p>No cities found.</p>
                )}
            </div>
          )}
        </div>

        <button
          className="refresh-button"
          onClick={() => forecastQuery.refetch()}
          title="Refresh weather"
        >
          <RefreshCw size={19} />
        </button>
      </header>

      <section className="welcome-section">
        <div>
          <p className="eyebrow">LIVE WEATHER UPDATE</p>
          <h2>Good day!</h2>

          <p className="location-text">
            <MapPin size={16} />
            {city.name}, {city.admin1 ?? city.country}
          </p>
        </div>

        <div className="date-text">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </section>

      {forecastQuery.isLoading && (
        <div className="status-message">
          <RefreshCw className="loading-icon" size={25} />
          <p>Loading weather information...</p>
        </div>
      )}

      {forecastQuery.isError && (
        <div className="error-message">
          <AlertCircle size={24} />
          <p>Unable to load weather. Please try again.</p>

          <button onClick={() => forecastQuery.refetch()}>
            Retry
          </button>
        </div>
      )}

      {forecast && (
        <>
          <section className="hero-weather glass-card">
            <div className="hero-info">
              <p className="eyebrow">CURRENT WEATHER</p>

              <h2>
                {weatherLabel(forecast.current.weather_code)}
              </h2>

              <p className="hero-location">
                {city.name}, {city.country}
              </p>

              <div className="temperature">
                {Math.round(forecast.current.temperature_2m)}
                <span>°C</span>
              </div>

              <p className="feels-like">
                Feels like{" "}
                {Math.round(forecast.current.apparent_temperature)}°C
              </p>
            </div>

            <div className="hero-weather-icon">
              {weatherEmoji(forecast.current.weather_code)}
            </div>
          </section>

          <section className="section-heading">
            <div>
              <p className="eyebrow">WEATHER DETAILS</p>
              <h2>Today's Highlights</h2>
            </div>
          </section>

          <section className="metrics-grid">
            <MetricCard
              label="Humidity"
              value={`${forecast.current.relative_humidity_2m}%`}
              detail="Relative humidity"
              icon={<Droplets size={22} />}
            />

            <MetricCard
              label="Wind Speed"
              value={`${forecast.current.wind_speed_10m} km/h`}
              detail="Current wind"
              icon={<Wind size={22} />}
            />

            <MetricCard
              label="Precipitation"
              value={`${forecast.current.precipitation} mm`}
              detail="Current rainfall"
              icon={<CloudRain size={22} />}
            />

            <MetricCard
              label="Feels Like"
              value={`${Math.round(forecast.current.apparent_temperature)}°C`}
              detail="Perceived temperature"
              icon={<Thermometer size={22} />}
            />
          </section>

          <section className="content-grid">
            <div className="glass-card chart-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">NEXT 12 HOURS</p>
                  <h2>Temperature Forecast</h2>
                </div>
              </div>

              <WeatherChart
                times={hourlyData.times}
                temperatures={hourlyData.temperatures}
              />
            </div>

            <div className="glass-card forecast-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">UPCOMING DAYS</p>
                  <h2>7-Day Forecast</h2>
                </div>
              </div>

              <div className="forecast-list">
                {forecast.daily.time.map(
                  (day: string, index: number) => (
                    <div className="forecast-row" key={day}>
                      <span className="forecast-day">
                        {index === 0 ? "Today" : formatDay(day)}
                      </span>

                      <span className="forecast-emoji">
                        {weatherEmoji(
                          forecast.daily.weather_code[index]
                        )}
                      </span>

                      <span className="forecast-condition">
                        {weatherLabel(
                          forecast.daily.weather_code[index]
                        )}
                      </span>

                      <span className="forecast-temperature">
                        {Math.round(
                          forecast.daily.temperature_2m_max[index]
                        )}°
                        <span>
                          {" "}
                          /{" "}
                          {Math.round(
                            forecast.daily.temperature_2m_min[index]
                          )}°
                        </span>
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </section>
        </>
      )}

      <footer className="footer">
        <p>Weatherly · Powered by Open-Meteo API</p>
        <p>Built with React & TypeScript</p>
      </footer>
    </main>
  );
}

export default App;
