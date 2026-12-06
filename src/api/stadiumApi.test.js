import apiClient from './apiClient';
import { getGameFieldPreview, getMatchupPreview, releaseGameField, releaseMatchupPreview } from './stadiumApi';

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

test('a second call with the same game reuses the cached promise and the last release revokes the URL', async () => {
    apiClient.get.mockResolvedValue(ok());
    const first = getGameFieldPreview(20);
    const second = getGameFieldPreview(20);
    expect(second).toBe(first);
    await expect(first).resolves.toEqual(preview);
    expect(apiClient.get).toHaveBeenCalledTimes(1);
    expect(apiClient.get).toHaveBeenCalledWith('/appearance-preview/game-field', {
        params: { gameId: 20 },
        responseType: 'blob',
    });
    releaseGameField(20);
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    releaseGameField(20);
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
});

test('two consumers sharing one in-flight load need two releases before the URL is revoked', async () => {
    let resolveFetch;
    apiClient.get.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveFetch = () => resolve(ok());
            })
    );
    const first = getGameFieldPreview(25);
    const second = getGameFieldPreview(25);
    resolveFetch();
    await first;
    await second;
    releaseGameField(25);
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    releaseGameField(25);
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
});

test('reopening after the last release fetches a fresh field instead of the revoked URL', async () => {
    apiClient.get.mockResolvedValue(ok());
    await expect(getGameFieldPreview(22)).resolves.toEqual(preview);
    releaseGameField(22);
    await new Promise((resolve) => setImmediate(resolve));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');

    await expect(getGameFieldPreview(22)).resolves.toEqual(preview);
    expect(apiClient.get).toHaveBeenCalledTimes(2);
});

test('releasing a field that is still loading revokes its URL once it settles', async () => {
    let resolveFetch;
    apiClient.get.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveFetch = () => resolve(ok());
            })
    );
    const request = getGameFieldPreview(23);
    releaseGameField(23);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    resolveFetch();
    await request;
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
});

test('a failed field is evicted and retried on the next call', async () => {
    apiClient.get.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(ok());
    await expect(getGameFieldPreview(24)).rejects.toThrow('Failed to load the game field');
    await expect(getGameFieldPreview(24)).resolves.toEqual(preview);
    expect(apiClient.get).toHaveBeenCalledTimes(2);
});

test('releasing an unknown game field is a no-op', () => {
    expect(() => releaseGameField(99)).not.toThrow();
    expect(apiClient.get).not.toHaveBeenCalled();
});
