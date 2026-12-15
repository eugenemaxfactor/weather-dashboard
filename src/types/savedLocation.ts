import type { Units } from '../api/weather/weather';

export type SavedLocation = {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    units: Units;
    status: 'idle' | 'loading' | 'success' | 'error';
    weather?: {
        tempC: number;
        code: number;
        fetchedAt: number;
    };
    error?: string;
};

export type SavedLocationChanges = Pick<SavedLocation, 'status' | 'weather' | 'error'>;