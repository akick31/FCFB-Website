import { isUpcomingGame, scheduleIdOf } from './matchupPreview';

const row = (overrides) => ({ id: 41, game_id: null, started: false, finished: false, ...overrides });

test('the preview uses the schedule row id, never the game id', () => {
    expect(scheduleIdOf(row({ game_id: 900 }))).toBe(41);
});

test('only rows without a created game are upcoming', () => {
    expect(isUpcomingGame(row())).toBe(true);
    expect(isUpcomingGame(row({ game_id: 900 }))).toBe(false);
    expect(isUpcomingGame(row({ started: true }))).toBe(false);
    expect(isUpcomingGame(row({ home_score: 7, away_score: 3 }))).toBe(false);
});
