/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import PostseasonGamesTable from './PostseasonGamesTable';

jest.mock('../ui/TeamName', () => ({ __esModule: true, default: ({ name }) => <span>{name}</span> }));
jest.mock('../../utils/logoUrl', () => ({ resolveLogoUrl: (logo) => logo }));
jest.mock('../ui/DataTable', () => ({ __esModule: true, default: ({ children }) => <table>{children}</table> }));
jest.mock('../ui/Paged', () => ({
    __esModule: true,
    default: ({ rows, children }) => <div>{children(rows)}</div>,
}));

const game = (overrides) => ({
    id: 1,
    home_team: 'Georgia',
    away_team: 'Alabama',
    finished: true,
    ...overrides,
});

const renderTable = (games) =>
    render(<PostseasonGamesTable games={games} nameOf={(g) => g.id} emptyText="No games" onDelete={() => {}} />);

test('a finished game with missing scores shows a bare Final instead of a dash score', () => {
    renderTable([game({ home_score: null, away_score: null })]);
    expect(screen.getByText('Final')).toBeTruthy();
    expect(screen.queryByText('Final -')).toBeNull();
});

test('a finished game with both scores shows the final score', () => {
    renderTable([game({ home_score: 14, away_score: 10 })]);
    expect(screen.getByText('Final 10-14')).toBeTruthy();
});
