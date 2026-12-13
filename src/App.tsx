import { useState, useEffect } from 'react';
import { WeatherCard } from './components/WeatherCard';
import { SearchBar } from './components/SearchBar';
import { searchLocations } from './api/geocoding/geocoding';
import { fetchWeather, type WeatherData } from './api/weather/weather';
import { getWeatherDescription } from './utils/weather/weather';



export function App() {

  const [city, setCity] = useState('Warsaw');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadWeather() {
      try {
        const locations = await searchLocations(city);
        const location = locations[0];

        if (ignore) return;

        if (!location) {
          throw new Error('Город не найден');
        }

        const data = await fetchWeather({
          latitude: location.latitude,
          longitude: location.longitude,
          units: 'metric',
        });

        if (!ignore) {
          setWeather(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не удалось загрузить погоду'
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      ignore = true;
    };
  }, [city]);

  function handleSearch(newCity: string) {
    if (isLoading || newCity === city) return;

    setCity(newCity);
    setIsLoading(true);
    setError('');
    setWeather(null);
  }

  const temperature = isLoading
    ? 'Загрузка...'
    : weather
      ? `${weather.temperature} °C`
      : '-';

  const description = isLoading
    ? 'Загрузка...'
    : weather
      ? getWeatherDescription(weather.weatherCode)
      : '-';

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar
        onSearch={handleSearch}
        isLoading={isLoading} />

      <WeatherCard
        city={city}
        temperature={temperature}
        description={description}
      />

      {error && <p role="alert">{error}</p>}
    </main>
  );
}