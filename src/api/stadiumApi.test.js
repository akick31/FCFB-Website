import apiClient from './apiClient';
import { getMatchupPreview, releaseMatchupPreview } from './stadiumApi';

jest.mock('./apiClient', () => ({ get: jest.fn() }));

const ok = () => ({
    data: {},
    headers: { 'x-field-width': '1000', 'x-field-height': '440', 'x-field-margin': '80' },
});

const preview = { url: 'blob:test', width: 1000, height: 440, margin: 80 };

beforeAll(() => {
    URL.createObjectURL = jest.fn(() => 'blob:test');
    URL.revokeObjectURL = jest.fn();
});

beforeEach(() => jest.clearAllMocks());

test('a second call with the same schedule and view reuses the cached promise', async () => {
    apiClient.get.mockResolvedValue(ok());
    const first = getMatchupPreview(7, 'FIELD');
    const second = getMatchupPreview(7, 'FIELD');
    expect(second).toBe(first);
    await expect(first).resolves.toEqual({ url: 'blob:test', width: 1000, height: 440, margin: 80 });
    expect(apiClient.get).toHaveBeenCalledTimes(1);
    expect(apiClient.get).toHaveBeenCalledWith('/appearance-preview/matchup', {
        params: { scheduleId: 7, view: 'FIELD' },
        responseType: 'blob',
    });
});

test('a failed preview is evicted and retried on the next call', async () => {
    apiClient.get.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(ok());
    await expect(getMatchupPreview(8, 'FIELD')).rejects.toThrow('Failed to load the matchup preview');
    await expect(getMatchupPreview(8, 'FIELD')).resolves.toEqual(preview);
    expect(apiClient.get).toHaveBeenCalledTimes(2);
});

test('reopening after release fetches a fresh preview instead of the revoked URL', async () => {
    apiClient.get.mockResolvedValue(ok());
    await expect(getMatchupPreview(10, 'FIELD')).resolves.toEqual(preview);

    releaseMatchupPreview(10, 'FIELD');
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');

    apiClient.get.mockResolvedValue(ok());
    await expect(getMatchupPreview(10, 'FIELD')).resolves.toEqual(preview);
    expect(apiClient.get).toHaveBeenCalledTimes(2);
});

test('releasing a preview that is still loading revokes its URL once it settles', async () => {
    let resolveFetch;
    apiClient.get.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveFetch = () => resolve(ok());
            })
    );
    const request = getMatchupPreview(11, 'KICK');
    releaseMatchupPreview(11, 'KICK');
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    resolveFetch();
    await request;
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
});

test('releasing an unknown preview is a no-op', () => {
    expect(() => releaseMatchupPreview(99, 'FIELD')).not.toThrow();
    expect(apiClient.get).not.toHaveBeenCalled();
});
