import { useState } from 'react';

interface SearchBarProps {
    onSearch: (city: string) => void;
    isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
    const [inputCity, setInputCity] = useState('');

    return (
        <section>
            <h2>Поиск города</h2>

            <input
                value={inputCity}
                onChange={(event) => setInputCity(event.target.value)}
                placeholder="Введите город"
            />

            <button onClick={() => onSearch(inputCity.trim())}
                disabled={!inputCity.trim() || isLoading}>
                Найти
            </button>
        </section>
    );
}