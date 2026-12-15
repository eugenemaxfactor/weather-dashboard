import { useState, useEffect, useCallback } from 'react';
import { WeatherCard } from './components/WeatherCard';
import { SearchBar } from './components/SearchBar';
import { searchLocations } from './api/geocoding/geocoding';
import { fetchWeather, type WeatherData, type Units } from './api/weather/weather';
import { getWeatherDescription } from './utils/weather/weather';
import type { Location } from './api/geocoding/geocoding';
import type { SavedLocation, SavedLocationChanges } from './types/savedLocation';
import { createSavedLocation } from './utils/createSavedLocation/createSavedLocation';
import { SavedLocations } from './components/SavedLocations';



export function App() {

  const [city, setCity] = useState('Warsaw');
  const [units, setUnits] = useState<Units>('metric');
  const [weather, setWeather] = useState<(WeatherData & { fetchedAt: number }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);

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
          units: units,
        });

        if (!ignore) {
          setCurrentLocation(location);

          setWeather({
            ...data,
            fetchedAt: Date.now(),
          });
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
  }, [city, units]);

  function handleSearch(newCity: string, newUnits: Units) {
    if (isLoading) return;

    if (newCity === city && newUnits === units) return;

    setCity(newCity);
    setUnits(newUnits);
    setIsLoading(true);
    setError('');
    setWeather(null);
    setCurrentLocation(null);
  }

  function handleSaveCurrentLocation() {
    if (!currentLocation || !weather || isLoading || error) return;

    const newLocation = createSavedLocation(
      currentLocation,
      weather,
      units,
      weather.fetchedAt
    );

    setSavedLocations((prev) => {
      const exists = prev.some(
        (location) => location.id === newLocation.id
      );

      if (exists) return prev;

      return [...prev, newLocation];
    });
  }

  function handleRemoveLocation(id: string) {
    setSavedLocations(prev =>
      prev.filter(city => city.id !== id)
    );
  }

  const handleRefreshResult = useCallback(
    (id: string, changes: SavedLocationChanges) => {
      setSavedLocations((prev) =>
        prev.map((city) => {
          if (city.id === id) {
            return { ...city, ...changes };
          }

          return city;
        })
      );
    },
    [setSavedLocations]
  );

  function handleRefreshLocation(id: string) {
    handleRefreshResult(id, {
      status: 'loading',
      error: undefined,
    });
  }

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';

  const temperature = isLoading
    ? 'Загрузка...'
    : weather
      ? `${weather.temperature} ${temperatureUnit}`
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

      {currentLocation && weather && !isLoading && !error && (
        <button onClick={handleSaveCurrentLocation}>
          Сохранить текущий город
        </button>
      )}

      <SavedLocations
        cities={savedLocations}
        onRemove={handleRemoveLocation}
        onRefresh={handleRefreshLocation}
        onWeatherUpdate={handleRefreshResult}
      />
    </main>
  );
}