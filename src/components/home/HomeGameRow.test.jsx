/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import HomeGameRow from './HomeGameRow';

jest.mock('react-router-dom', () => ({ Link: ({ children, to }) => <a href={to}>{children}</a> }));
jest.mock('../../hooks/useTeamsMap', () => ({
    useTeamsMap: () => ({}),
    ensureTeam: jest.fn(),
    isTeamsListLoading: () => false,
}));
jest.mock('../../hooks/useLivePlay', () => ({ __esModule: true, default: () => null }));
jest.mock('../../context/ColorModeContext', () => ({ useColorMode: () => ({ mode: 'light' }) }));
jest.mock('../game/cards/GameTypeLabel', () => ({ __esModule: true, default: () => null }));

const game = {
    game_id: 7,
    game_status: 'FINAL',
    home_team: 'Alabama',
    away_team: 'Georgia',
    home_score: 24,
    away_score: 17,
};

test('a finished row shows the kickoff and weather when the game carries them', () => {
    render(
        <HomeGameRow
            game={{
                ...game,
                game_day: 'SATURDAY',
                time_slot: 'PRIMETIME',
                weather_condition: 'RAIN',
                temperature_f: 44,
                wind_mph: 9,
            }}
        />
    );
    expect(screen.getByText('Saturday, 7:30 PM ET')).toBeTruthy();
    expect(screen.getByTitle('Rain, 44°F, wind 9 mph')).toBeTruthy();
});

test('a finished row hides the kickoff and weather when neither exists', () => {
    render(<HomeGameRow game={game} />);
    expect(screen.queryByText('Saturday, 7:30 PM ET')).toBeNull();
    expect(screen.queryByTitle(/wind/)).toBeNull();
});
