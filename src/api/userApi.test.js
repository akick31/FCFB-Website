import { getUserByUsernameOrCoachName } from './userApi';
import apiClient from './apiClient';

jest.mock('./apiClient', () => ({ get: jest.fn() }));

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

test('a missing coach resolves null instead of a rejection', async () => {
    apiClient.get.mockRejectedValue({ response: { status: 404 } });
    await expect(getUserByUsernameOrCoachName('nobody')).resolves.toBeNull();
    expect(apiClient.get).toHaveBeenCalledWith('/user/username-or-coach-name', { params: { name: 'nobody' } });
});

test('a transport failure rejects with a readable message and logs it', async () => {
    apiClient.get.mockRejectedValue(new Error('network down'));
    await expect(getUserByUsernameOrCoachName('Alpha')).rejects.toThrow(
        'An unexpected error occurred while fetching user by username or coach name'
    );
    expect(console.error).toHaveBeenCalled();
});
