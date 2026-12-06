import { getFonts } from './fontApi';
import apiClient from './apiClient';

jest.mock('./apiClient', () => ({ get: jest.fn() }));

beforeEach(() => jest.resetAllMocks());

test('font retrieval reads from the font endpoint', async () => {
    apiClient.get.mockResolvedValue({ data: [{ value: 'font', label: 'Font' }] });
    await getFonts();
    expect(apiClient.get).toHaveBeenCalledWith('/font');
});

test('font retrieval rejects failures instead of representing them as an empty catalog', async () => {
    const error = new Error('Unavailable');
    apiClient.get.mockRejectedValue(error);
    await expect(getFonts()).rejects.toBe(error);
});
