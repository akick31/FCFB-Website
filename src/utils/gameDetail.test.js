import { scoreSeriesDomain } from './gameDetail';

test('scoreSeriesDomain spans home and away scores across the full series', () => {
    expect(
        scoreSeriesDomain([
            { home: 0, away: 0 },
            { home: 7, away: 3 },
            { home: 7, away: 35 },
        ])
    ).toEqual([0, 35]);
});

test('scoreSeriesDomain skips null and non-finite values', () => {
    expect(
        scoreSeriesDomain([
            { home: null, away: 4 },
            { home: 10, away: Number.NaN },
        ])
    ).toEqual([4, 10]);
});

test('scoreSeriesDomain falls back to a minimal range when scores are flat or missing', () => {
    expect(scoreSeriesDomain([{ home: 0, away: 0 }])).toEqual([0, 1]);
    expect(scoreSeriesDomain([])).toEqual([0, 1]);
});
