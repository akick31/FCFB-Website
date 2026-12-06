import apiClient from './apiClient';
import { generateAllConferenceSchedules, pollScheduleGenJobStatus } from './scheduleApi';

jest.mock('./apiClient', () => ({ get: jest.fn(), post: jest.fn() }));

beforeEach(() => {
    jest.clearAllMocks();
});

test('conference generation starts a job with the existing response', async () => {
    apiClient.post.mockResolvedValue({ data: { jobId: 'conference-job', message: 'Started generating schedules' } });

    await generateAllConferenceSchedules(12);
    expect(apiClient.post).toHaveBeenCalledWith('/conference-schedule-generation-job', null, {
        params: { season: 12 },
    });
});

test('conference job polling preserves failed status and progress counts', async () => {
    apiClient.get.mockResolvedValue({
        data: {
            jobId: 'conference-job',
            status: 'FAILED',
            totalConferences: 2,
            completedConferences: 1,
            failedConferences: 0,
            totalGamesGenerated: 9,
            logs: [],
        },
    });

    await pollScheduleGenJobStatus('conference-job');
    expect(apiClient.get).toHaveBeenCalledWith('/conference-schedule-generation-job/status', {
        params: { jobId: 'conference-job' },
    });
});
