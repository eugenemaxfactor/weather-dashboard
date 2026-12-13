import { useState } from 'react';
import type { Units } from '../api/weather/weather';

interface SearchBarProps {
    onSearch: (city: string, units: Units) => void;
    isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
    const [inputCity, setInputCity] = useState('');
    const [inputUnits, setInputUnits] = useState<Units>('metric');


    return (
        <section>
            <h2>Поиск города</h2>

            <input
                value={inputCity}
                onChange={(event) => setInputCity(event.target.value)}
                placeholder="Введите город"
            />

            <select
                value={inputUnits}
                onChange={(event) => setInputUnits(event.target.value as Units)}
            >
                <option value="metric">Цельсий (°C)</option>
                <option value="imperial">Фаренгейт (°F)</option>
            </select>

            <button
                onClick={() => onSearch(inputCity.trim(), inputUnits)}
                disabled={!inputCity.trim() || isLoading}>
                Найти
            </button>
        </section>
    );
}