/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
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

test('the edit button passes the game id whether the row is camelCase or snake_case', () => {
    const onEditGame = jest.fn();
    const { rerender } = render(
        <GamesTable {...props} onEditGame={onEditGame} games={[{ game_id: 17, home_team: 'A', away_team: 'B' }]} />
    );
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEditGame).toHaveBeenLastCalledWith(17);
    rerender(<GamesTable {...props} onEditGame={onEditGame} games={[{ gameId: 18, homeTeam: 'A', awayTeam: 'B' }]} />);
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEditGame).toHaveBeenLastCalledWith(18);
});
