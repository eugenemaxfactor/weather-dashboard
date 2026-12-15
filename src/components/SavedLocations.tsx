import type { SavedLocation } from '../types/savedLocation';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
    cities: SavedLocation[];
    onRemove: (id: string) => void;
}

export function SavedLocations({
    cities,
    onRemove,
}: SavedLocationsProps) {
    return (
        <section>
            <h2>Сохранённые города</h2>

            {cities.length === 0 && <p>Список пока пуст</p>}

            <ul>
                {cities.map((city) => (
                    <SavedLocationItem
                        key={city.id}
                        city={city}
                        onRemove={onRemove}
                    />
                ))}
            </ul>
        </section>
    );
}