/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import PostseasonView from './PostseasonView';

jest.mock('react-router-dom', () => ({ Link: ({ children, to }) => <a href={to}>{children}</a> }));
jest.mock('../../hooks/useTeamsMap', () => ({ ensureTeam: jest.fn(), isTeamsListLoading: () => false }));
jest.mock('../../hooks/useConferencesMap', () => ({ conferenceLabel: (conference) => conference }));
jest.mock('../ui/TeamMark', () => ({ __esModule: true, default: () => null }));
jest.mock('../ui/ConferenceMark', () => ({ __esModule: true, default: () => null }));
jest.mock('../ui/Panel', () => ({
    __esModule: true,
    default: ({ children }) => <section>{children}</section>,
}));
jest.mock('../ui/SectionTitle', () => ({ __esModule: true, default: ({ title }) => <h2>{title}</h2> }));
jest.mock('../ui/StatusPill', () => ({ __esModule: true, default: ({ children }) => <span>{children}</span> }));
jest.mock('./PlayoffBracket', () => ({ __esModule: true, default: () => null }));
jest.mock('./MatchupPreviewDialog', () => ({ __esModule: true, default: () => null }));

const bowl = {
    id: 31,
    game_id: 91,
    game_type: 'BOWL',
    home_team: 'Alabama',
    away_team: 'Georgia',
    home_score: null,
    away_score: null,
    finished: false,
    postseason_game_name: 'Tuscaloosa Bowl',
};

test('bowl rows show the kickoff only when the row carries a day or slot', () => {
    render(
        <PostseasonView
            teamsMap={{}}
            postseasonSchedule={[
                { ...bowl, game_day: 'SATURDAY', time_slot: 'PRIMETIME' },
                { ...bowl, id: 32 },
            ]}
        />
    );
    expect(screen.getAllByText('Saturday, 7:30 PM ET')).toHaveLength(1);
});

test('conference championship rows show the kickoff with the same rule', () => {
    render(
        <PostseasonView
            teamsMap={{}}
            postseasonSchedule={[
                { ...bowl, id: 41, game_id: 92, game_type: 'CONFERENCE_CHAMPIONSHIP', postseason_game_name: null },
            ]}
        />
    );
    expect(screen.queryByText('Saturday, 7:30 PM ET')).toBeNull();
});
