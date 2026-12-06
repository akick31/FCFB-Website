import apiClient from './apiClient';
import {
    startGame,
    startScrimmage,
    startOvertimeGame,
    restartGame,
    endGameByGameId,
    endAllOngoingGames,
} from './gameApi';

jest.mock('./apiClient', () => ({ post: jest.fn() }));

const request = { homeTeam: 'Texas', awayTeam: 'Oklahoma', gameType: 'CONFERENCE_GAME' };
const operations = [
    [() => startGame(request), ['/game-creation', request]],
    [() => startScrimmage(request), ['/game-creation', { ...request, gameType: 'SCRIMMAGE' }]],
    [() => startOvertimeGame(request), ['/game-creation/overtime', request]],
    [() => restartGame(123), ['/game-creation/restart?channelId=123']],
    [() => endGameByGameId(7), ['/game-finalization', null, { params: { gameId: 7 } }]],
    [() => endAllOngoingGames(), ['/game-finalization/all']],
];

beforeEach(() => jest.clearAllMocks());

test.each(operations)('lifecycle helper posts to its new route with the right payload', async (call, args) => {
    apiClient.post.mockResolvedValue({ data: {} });
    await call();
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(apiClient.post).toHaveBeenCalledWith(...args);
});

test.each(operations)('lifecycle helper retains the backend error', async (call) => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiClient.post.mockRejectedValue({ response: { data: { error: 'Game could not be saved' } } });
    try {
        await expect(call()).rejects.toThrow('Game could not be saved');
    } finally {
        log.mockRestore();
    }
});
