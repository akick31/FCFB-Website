/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Home from './Home';
import { getAllTeams } from '../../api/teamApi';
import { getFilteredGames } from '../../api/gameApi';
import { getCurrentSeason, getLatestCompletedSeason } from '../../api/seasonApi';
import { getPostseasonSchedule } from '../../api/scheduleApi';

jest.mock('../../api/teamApi', () => ({ getAllTeams: jest.fn() }));
jest.mock('../../api/gameApi', () => ({ getFilteredGames: jest.fn() }));
jest.mock('../../api/seasonApi', () => ({ getCurrentSeason: jest.fn(), getLatestCompletedSeason: jest.fn() }));
jest.mock('../../api/scheduleApi', () => ({ getPostseasonSchedule: jest.fn() }));
jest.mock('../../hooks/useSeo', () => ({ useSeo: () => {} }));
jest.mock('../../hooks/useWeekHighlights', () => ({
    __esModule: true,
    default: () => ({
        rankings: [],
        loaded: true,
        week: null,
        remaining: 0,
        marquee: null,
        upsets: null,
        brewing: 0,
        swing: null,
        pollMoves: [],
        eloMoves: [],
    }),
}));
jest.mock('../../hooks/useConferencesMap', () => ({
    useConferencesMap: () => ({}),
    activeConferenceCodes: () => ['SEC', 'ACC'],
}));
jest.mock('../../components/home/HomeHeader', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/UpsetsTile', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/SwingTile', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/TopRankingsPanel', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/MoversPanel', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/OpenJobsPanel', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/HomeGameRow', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/home/ScoreboardLink', () => ({ __esModule: true, default: () => null }));
jest.mock('../../components/ui/StatTile', () => ({
    __esModule: true,
    TileGrid: ({ children }) => <div>{children}</div>,
    default: () => null,
}));
jest.mock('../../components/ui/TeamName', () => ({
    __esModule: true,
    default: ({ name }) => <span>{name}</span>,
}));
jest.mock('../../components/home/ColumnSwitch', () => ({
    __esModule: true,
    default: ({ options, onChange, ariaLabel }) => (
        <div data-testid={`col-${ariaLabel.toLowerCase()}`}>
            {options.map((option) => (
                <button key={option.value} type="button" onClick={() => onChange(option.value)}>
                    {option.label}
                </button>
            ))}
        </div>
    ),
}));
jest.mock('../../components/home/ConferenceLeadersPanel', () => ({
    __esModule: true,
    default: ({ rows }) => (
        <div data-testid="leaders-rows">
            {rows.map((row) => `${row.conference}:${row.team.name}:${row.champion ? 1 : 0}`).join('|')}
        </div>
    ),
}));

const oleMiss = { id: 1, name: 'Ole Miss', conference: 'SEC', active: true, is_taken: true, current_elo: 1520 };
const alabama = {
    id: 2,
    name: 'Alabama',
    conference: 'SEC',
    active: true,
    is_taken: true,
    current_elo: 1490,
    current_conference_wins: 4,
    current_conference_losses: 1,
};

beforeEach(() => {
    jest.resetAllMocks();
    getAllTeams.mockResolvedValue([oleMiss, alabama]);
    getFilteredGames.mockResolvedValue({ content: [] });
    getCurrentSeason.mockResolvedValue(null);
    getLatestCompletedSeason.mockResolvedValue({ season_number: 10 });
});

test('conference champions come from the finished championship games', async () => {
    getPostseasonSchedule.mockResolvedValue([
        {
            game_type: 'CONFERENCE_CHAMPIONSHIP',
            home_team: 'Ole Miss',
            away_team: 'Alabama',
            home_score: 30,
            away_score: 17,
        },
        { game_type: 'NATIONAL_CHAMPIONSHIP', home_team: 'Ole Miss', away_team: 'Utah', home_score: 7, away_score: 31 },
    ]);
    render(<Home />);
    await waitFor(() => expect(screen.getByTestId('col-programs')).toHaveTextContent('Conference champions'));
    expect(getPostseasonSchedule).toHaveBeenCalledWith(10);
    fireEvent.click(screen.getByRole('button', { name: 'Conference champions' }));
    await waitFor(() => expect(screen.getByTestId('leaders-rows')).toHaveTextContent('SEC:Ole Miss:1'));
    expect(screen.queryByText('Conference leaders')).toBeNull();
});
