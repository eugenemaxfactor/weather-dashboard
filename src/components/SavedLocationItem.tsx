import type { SavedLocation } from '../types/savedLocation';
import { formatTemperature } from '../utils/temperature/temperature';
import { getWeatherDescription } from '../utils/weather/weather';

interface SavedLocationItemProps {
    city: SavedLocation;
    onRemove: (id: string) => void;
}

export function SavedLocationItem({
    city,
    onRemove,
}: SavedLocationItemProps) {
    return (
        <li>
            <h3>{city.name}</h3>

            {city.weather && (
                <>
                    <p>
                        {formatTemperature(city.weather.tempC, city.units)}
                    </p>
                    <p>
                        {getWeatherDescription(city.weather.code)}
                    </p>
                </>
            )}

            <button
                type="button"
                onClick={() => onRemove(city.id)}
            >
                Удалить
            </button>
        </li>
    );
}