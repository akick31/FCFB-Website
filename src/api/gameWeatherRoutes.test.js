import apiClient from './apiClient';
import { setGameWeather, resetGameWeather } from './gameApi';

jest.mock('./apiClient', () => ({ put: jest.fn(), delete: jest.fn() }));

const weather = { condition: 'HEAVY_SNOW', temperatureF: 24, windMph: 12 };

beforeEach(() => jest.clearAllMocks());

test('setGameWeather puts the camelCase body on the weather route and returns the game', async () => {
    const game = { game_id: 7, weather_condition: 'HEAVY_SNOW', weather_overridden: true };
    apiClient.put.mockResolvedValue({ data: game });
    await expect(setGameWeather(7, weather)).resolves.toBe(game);
    expect(apiClient.put).toHaveBeenCalledWith('/game/weather', weather, { params: { gameId: 7 } });
});

test('setGameWeather maps an indoor conflict without a body message to the fallback', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.put.mockRejectedValue({ response: { status: 409, data: {} } });
    try {
        await expect(setGameWeather(7, weather)).rejects.toThrow('The venue is indoor, so weather cannot be set.');
    } finally {
        log.mockRestore();
    }
});

test('setGameWeather keeps the backend message on any 409', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.put.mockRejectedValue({ response: { status: 409, data: { error: 'Game is locked' } } });
    try {
        await expect(setGameWeather(7, weather)).rejects.toThrow('Game is locked');
    } finally {
        log.mockRestore();
    }
});

test('setGameWeather retains the backend error', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.put.mockRejectedValue({ response: { status: 500, data: { error: 'Weather service unavailable' } } });
    try {
        await expect(setGameWeather(7, weather)).rejects.toThrow('Weather service unavailable');
    } finally {
        log.mockRestore();
    }
});

test('setGameWeather reports an unexpected error without a response', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.put.mockRejectedValue(new Error('network down'));
    try {
        await expect(setGameWeather(7, weather)).rejects.toThrow(
            'An unexpected error occurred while setting game weather'
        );
    } finally {
        log.mockRestore();
    }
});

test('resetGameWeather deletes on the weather route and returns the game', async () => {
    const game = { game_id: 7, weather_condition: 'PARTLY_CLOUDY', weather_overridden: false };
    apiClient.delete.mockResolvedValue({ data: game });
    await expect(resetGameWeather(7)).resolves.toBe(game);
    expect(apiClient.delete).toHaveBeenCalledWith('/game/weather', { params: { gameId: 7 } });
});

test('resetGameWeather retains the backend error', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.delete.mockRejectedValue({ response: { data: { error: 'Game could not be reset' } } });
    try {
        await expect(resetGameWeather(7)).rejects.toThrow('Game could not be reset');
    } finally {
        log.mockRestore();
    }
});
