import apiClient from './apiClient';
import { updateScoutingReportHiddenColumns } from './userApi';

jest.mock('./apiClient', () => ({ put: jest.fn() }));

beforeEach(() => {
    jest.clearAllMocks();
});

test('scouting column preferences are saved for the token user without a client id', async () => {
    apiClient.put.mockResolvedValue({ data: { id: 7 } });

    await expect(updateScoutingReportHiddenColumns(['play_id'])).resolves.toEqual({ id: 7 });
    expect(apiClient.put).toHaveBeenCalledWith('/user/scouting-report-columns', ['play_id']);
});

test('scouting column preference failures keep the backend message', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.put.mockRejectedValue({ response: { data: { error: 'Preferences unavailable' } } });
    try {
        await expect(updateScoutingReportHiddenColumns([])).rejects.toThrow('Preferences unavailable');
    } finally {
        log.mockRestore();
    }
});
