import { useState } from 'react';
import { WeatherCard } from './components/WeatherCard';
import { SearchBar } from './components/SearchBar';
import { searchLocations } from './api/geocoding/geocoding';
import { fetchWeather, type WeatherData } from './api/weather/weather';
import { getWeatherDescription } from './utils/weather/weather';

const [city, setCity] = useState('Warsaw');
const [weather, setWeather] = useState<WeatherData | null>(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState('');

export function App() {

  async function handleSearch(newCity: string) {
    if (isLoading) return;

    setCity(newCity);
    setIsLoading(true);
    setError('');
    setWeather(null);

    try {
      const locations = await searchLocations(newCity);
      const location = locations[0];

      if (!location) {
        throw new Error('Город не найден');
      }

      const data = await fetchWeather({
        latitude: location.latitude,
        longitude: location.longitude,
        units: 'metric',
      });

      setWeather(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось загрузить погоду'
      );
    } finally {
      setIsLoading(false);
    }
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