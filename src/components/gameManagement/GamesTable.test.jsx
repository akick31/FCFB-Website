/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import GamesTable from './GamesTable';

jest.mock('../../hooks/useTeamsMap', () => ({
    useTeamsMap: () => ({}),
    ensureTeam: jest.fn(),
    isTeamsListLoading: () => false,
}));

const props = {
    loading: false,
    currentPage: 0,
    pageSize: 20,
    totalGames: 2,
    pageCount: 1,
    onEditGame: () => {},
    onPageChange: () => {},
};

test('rows show the kickoff and weather when the game carries them', () => {
    render(
        <GamesTable
            {...props}
            games={[
                {
                    game_id: 1,
                    home_team: 'Georgia',
                    away_team: 'Alabama',
                    home_score: 0,
                    away_score: 0,
                    quarter: 1,
                    clock: '00:00',
                    game_type: 'CONFERENCE_GAME',
                    game_status: 'PREGAME',
                    game_day: 'SATURDAY',
                    time_slot: 'PRIMETIME',
                    weather_condition: 'CLEAR',
                    temperature_f: 58,
                },
            ]}
        />
    );
    expect(screen.getByText('Saturday, 7:30 PM ET')).toBeTruthy();
    expect(screen.getByTitle('Clear, 58°F')).toBeTruthy();
});

test('rows without a day, slot or weather leave the kickoff cell empty', () => {
    render(
        <GamesTable
            {...props}
            games={[
                {
                    game_id: 2,
                    homeTeam: 'Oklahoma',
                    awayTeam: 'Texas',
                    homeScore: 3,
                    awayScore: 0,
                    quarter: 2,
                    clock: '09:14',
                    gameType: 'OUT_OF_CONFERENCE',
                    gameStatus: 'IN_PROGRESS',
                },
            ]}
        />
    );
    expect(screen.queryByText('Saturday, 7:30 PM ET')).toBeNull();
    expect(screen.getByText('In Progress')).toBeTruthy();
});
