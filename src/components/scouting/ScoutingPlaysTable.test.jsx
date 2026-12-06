/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import ScoutingPlaysTable from './ScoutingPlaysTable';

jest.mock('react-router-dom', () => ({
    Link: ({ children, to }) => <a href={to}>{children}</a>,
}));
jest.mock('../ui/DataTable', () => ({ __esModule: true, default: ({ children }) => <table>{children}</table> }));

const renderTable = (filteredPlays) => (
    <ScoutingPlaysTable visibleColumns={['play_id', 'game_id']} filteredPlays={filteredPlays} />
);

test('a play with a game id links to its game details', () => {
    render(renderTable([{ play_id: 1, game_id: 17 }]));
    expect(screen.getByRole('link', { name: '17' })).toHaveAttribute('href', '/game-details/17');
});

test('a play without a game id does not link to a null game', () => {
    render(renderTable([{ play_id: 1, game_id: null }]));
    expect(screen.queryByRole('link')).toBeNull();
});
