import { R1_GAMES, R2_OPPONENT_R1 } from './playoffBracket';

test('R1_GAMES derives the same first-round pairings as R2_OPPONENT_R1', () => {
    expect(R1_GAMES).toEqual(R2_OPPONENT_R1.map(({ h, l }) => ({ highSeed: h, lowSeed: l })));
    expect(R1_GAMES).toEqual([
        { highSeed: 16, lowSeed: 17 },
        { highSeed: 9, lowSeed: 24 },
        { highSeed: 13, lowSeed: 20 },
        { highSeed: 12, lowSeed: 21 },
        { highSeed: 14, lowSeed: 19 },
        { highSeed: 11, lowSeed: 22 },
        { highSeed: 15, lowSeed: 18 },
        { highSeed: 10, lowSeed: 23 },
    ]);
});
