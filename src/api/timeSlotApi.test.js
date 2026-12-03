import apiClient from './apiClient';
import { getTimeSlotPreview, assignTimeSlots } from './timeSlotApi';

jest.mock('./apiClient', () => ({ get: jest.fn(), post: jest.fn() }));

const preview = [
    {
        schedule_id: 10,
        home_team: 'Alabama',
        away_team: 'Georgia',
        game_day: 'SATURDAY',
        time_slot: 'PRIMETIME',
        kickoff: '7:30 PM',
        tv_channel: 'ABC',
        saved_game_day: null,
        saved_time_slot: null,
        saved_tv_channel: null,
    },
];

beforeEach(() => {
    jest.clearAllMocks();
});

test('getTimeSlotPreview gets the preview route with season and week params', async () => {
    apiClient.get.mockResolvedValue({ data: preview });
    await expect(getTimeSlotPreview(2026, 5)).resolves.toBe(preview);
    expect(apiClient.get).toHaveBeenCalledWith('/schedule/time-slots/preview', {
        params: { season: 2026, week: 5 },
    });
});

test('getTimeSlotPreview treats a non-array payload as an empty list', async () => {
    apiClient.get.mockResolvedValue({ data: { error: 'unexpected' } });
    await expect(getTimeSlotPreview(2026, 5)).resolves.toEqual([]);
});

test('getTimeSlotPreview keeps the backend error message', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.get.mockRejectedValue({ response: { status: 400, data: { error: 'No such week' } } });
    try {
        await expect(getTimeSlotPreview(2026, 99)).rejects.toThrow('No such week');
    } finally {
        log.mockRestore();
    }
});

test('getTimeSlotPreview falls back when the error has no body message', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.get.mockRejectedValue({ response: { status: 500, data: {} } });
    try {
        await expect(getTimeSlotPreview(2026, 5)).rejects.toThrow('Failed to fetch time slot preview');
    } finally {
        log.mockRestore();
    }
});

test('getTimeSlotPreview reports network-level failures', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.get.mockRejectedValue(new Error('ECONNREFUSED'));
    try {
        await expect(getTimeSlotPreview(2026, 5)).rejects.toThrow(
            'An unexpected error occurred while fetching the time slot preview'
        );
    } finally {
        log.mockRestore();
    }
});

test('assignTimeSlots posts to the assign route with season and week params and no body', async () => {
    apiClient.post.mockResolvedValue({ data: { assigned: 25 } });
    await expect(assignTimeSlots(2026, 5)).resolves.toEqual({ assigned: 25 });
    expect(apiClient.post).toHaveBeenCalledWith('/schedule/time-slots', null, {
        params: { season: 2026, week: 5 },
    });
});

test('assignTimeSlots keeps the backend error message', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.post.mockRejectedValue({ response: { status: 409, data: { error: 'Schedule is locked' } } });
    try {
        await expect(assignTimeSlots(2026, 5)).rejects.toThrow('Schedule is locked');
    } finally {
        log.mockRestore();
    }
});

test('assignTimeSlots reports network-level failures', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.post.mockRejectedValue(new Error('ECONNREFUSED'));
    try {
        await expect(assignTimeSlots(2026, 5)).rejects.toThrow(
            'An unexpected error occurred while assigning time slots'
        );
    } finally {
        log.mockRestore();
    }
});
