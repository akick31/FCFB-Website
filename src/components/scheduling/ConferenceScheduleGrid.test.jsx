/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ConferenceScheduleGrid from './ConferenceScheduleGrid';

jest.mock('@mui/material', () => ({
    ...jest.requireActual('@mui/material'),
    useMediaQuery: () => true,
}));
jest.mock('../ui/TeamMark', () => ({ __esModule: true, default: () => null }));
jest.mock('../ui/TeamSelect', () => ({
    __esModule: true,
    default: ({ value, onChange, teams, ariaLabel }) => (
        <select aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)}>
            {teams.map((team) => (
                <option key={team} value={team}>
                    {team}
                </option>
            ))}
        </select>
    ),
}));
jest.mock('./grid/TeamWeekList', () => ({ __esModule: true, default: () => null }));
jest.mock('./grid/ScheduleLegend', () => ({ __esModule: true, default: () => null }));

const props = {
    selectedConference: 'MOUNTAIN_WEST',
    conferenceTeams: [
        { name: 'Wyoming', abbreviation: 'WYO' },
        { name: 'Boise State', abbreviation: 'BSU' },
    ],
    teamMap: {},
    numConferenceGames: 8,
    onEmptyCellClick: jest.fn(),
    onFilledCellClick: jest.fn(),
    onGameDrop: jest.fn(),
};

const game = (home, away) => ({
    home_team: home,
    away_team: away,
    week: 1,
    game_type: 'CONFERENCE_GAME',
    season: 12,
});

test('teams short on conference games are flagged', () => {
    render(<ConferenceScheduleGrid {...props} conferenceSchedule={[game('Wyoming', 'Boise State')]} />);
    expect(screen.getByText(/Short on conference games/)).toBeTruthy();
});

test('a schedule still loaded from the previous conference flags nobody', () => {
    render(<ConferenceScheduleGrid {...props} conferenceSchedule={[game('Clemson', 'Duke')]} />);
    expect(screen.queryByText(/Short on conference games/)).toBeNull();
});

test('switching conferences clears the phone team selection', () => {
    const { rerender } = render(
        <ConferenceScheduleGrid
            {...props}
            conferenceSchedule={[game('Wyoming', 'Boise State')]}
            conferenceTeams={[
                { name: 'Wyoming', abbreviation: 'WYO' },
                { name: 'Boise State', abbreviation: 'BSU' },
            ]}
        />
    );
    const teamSelect = () => screen.getByRole('combobox', { name: 'Team' });
    fireEvent.change(teamSelect(), { target: { value: 'Boise State' } });
    expect(teamSelect().value).toBe('Boise State');
    rerender(
        <ConferenceScheduleGrid
            {...props}
            selectedConference="BIG_TEN"
            conferenceSchedule={[game('Ohio State', 'Penn State')]}
            conferenceTeams={[
                { name: 'Penn State', abbreviation: 'PSU' },
                { name: 'Ohio State', abbreviation: 'OSU' },
            ]}
        />
    );
    expect(teamSelect().value).toBe('Penn State');
});
