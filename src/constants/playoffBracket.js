export const CFP_LOGO_URL = '/playoff-placeholder.svg';

export const R2_BYE_SEEDS = [1, 8, 4, 5, 3, 6, 2, 7];

export const R2_OPPONENT_R1 = [
    { h: 16, l: 17 },
    { h: 9, l: 24 },
    { h: 13, l: 20 },
    { h: 12, l: 21 },
    { h: 14, l: 19 },
    { h: 11, l: 22 },
    { h: 15, l: 18 },
    { h: 10, l: 23 },
];

export const R1_GAMES = R2_OPPONENT_R1.map(({ h, l }) => ({ highSeed: h, lowSeed: l }));

export const QF_SEED_GROUPS = [
    [1, 16, 17, 8, 9, 24],
    [4, 13, 20, 5, 12, 21],
    [3, 14, 19, 6, 11, 22],
    [2, 15, 18, 7, 10, 23],
];

export const SF_SEED_GROUPS = [
    [1, 16, 17, 8, 9, 24, 4, 13, 20, 5, 12, 21],
    [3, 14, 19, 6, 11, 22, 2, 15, 18, 7, 10, 23],
];

export const ROUND_LABELS = {
    1: 'First Round',
    2: 'Second Round',
    3: 'Quarterfinal',
    4: 'Semifinal',
    5: 'National Championship',
};

export const playoffWeekForRound = (round) => 13 + round;
