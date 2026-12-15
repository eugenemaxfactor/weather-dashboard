import { useEffect } from 'react';

import type {
    SavedLocation,
    SavedLocationChanges,
} from '../types/savedLocation';

import { fetchWeather } from '../api/weather/weather';

import {
    formatTemperature,
    normalizeTemperature,
} from '../utils/temperature/temperature';

import { getWeatherDescription } from '../utils/weather/weather';

interface SavedLocationItemProps {
    city: SavedLocation;
    onRemove: (id: string) => void;
    onRefresh: (id: string) => void;
    onWeatherUpdate: (
        id: string,
        changes: SavedLocationChanges
    ) => void;
}

export function SavedLocationItem({
    city,
    onRemove,
    onRefresh,
    onWeatherUpdate,
}: SavedLocationItemProps) {

    useEffect(() => {
        if (city.status !== 'loading') return;

        let ignore = false;

        async function loadWeather() {
            try {
                const data = await fetchWeather({
                    latitude: city.latitude,
                    longitude: city.longitude,
                    units: city.units,
                });

                if (ignore) return;

                onWeatherUpdate(city.id, {
                    status: 'success',
                    weather: {
                        tempC: normalizeTemperature(
                            data.temperature,
                            city.units
                        ),
                        code: data.weatherCode,
                        fetchedAt: Date.now(),
                    },
                    error: undefined,
                });
            } catch {
                if (ignore) return;

                onWeatherUpdate(city.id, {
                    status: 'error',
                    error: 'Не удалось обновить погоду',
                });
            }
        }

        loadWeather();

        return () => {
            ignore = true;
        };
    }, [
        city.status,
        city.id,
        city.latitude,
        city.longitude,
        city.units,
        onWeatherUpdate,
    ]);

    return (
        <li>
            <h3>{city.name}</h3>

            {city.status === 'idle' && (
                <p>Нет данных о погоде</p>
            )}

            {city.status === 'loading' && (
                <p>Загрузка...</p>
            )}

            {city.status === 'success' && city.weather && (
                <>
                    <p>
                        {formatTemperature(city.weather.tempC, city.units)}
                    </p>
                    <p>
                        {getWeatherDescription(city.weather.code)}
                    </p>
                </>
            )}

            {city.status === 'error' && (
                <p role="alert">{city.error}</p>
            )}

            <button
                type="button"
                onClick={() => onRefresh(city.id)}
                disabled={city.status === 'loading'}
            >
                Обновить
            </button>

            <button
                type="button"
                onClick={() => onRemove(city.id)}
            >
                Удалить
            </button>
        </li>
    );
}