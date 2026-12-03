/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import KickoffPlannerTab from './KickoffPlannerTab';
import { getTimeSlotPreview, assignTimeSlots } from '../../api/timeSlotApi';
import { getCurrentWeek } from '../../api/seasonApi';

jest.mock('../ui/TeamMark', () => ({ __esModule: true, default: () => null }));
jest.mock('../../api/timeSlotApi', () => ({
    getTimeSlotPreview: jest.fn(),
    assignTimeSlots: jest.fn(),
}));
jest.mock('../../api/seasonApi', () => ({ getCurrentWeek: jest.fn() }));

const changedRow = {
    schedule_id: 10,
    home_team: 'Alabama',
    away_team: 'Georgia',
    game_day: 'SATURDAY',
    time_slot: 'PRIMETIME',
    kickoff: '7:30 PM',
    tv_channel: 'ABC',
    saved_game_day: 'SATURDAY',
    saved_time_slot: 'AFTERNOON',
    saved_tv_channel: 'ESPN',
};
const unchangedRow = {
    schedule_id: 11,
    home_team: 'Texas',
    away_team: 'Oklahoma',
    game_day: 'SATURDAY',
    time_slot: 'AFTERNOON',
    kickoff: '3:30 PM',
    tv_channel: 'FOX',
    saved_game_day: null,
    saved_time_slot: null,
    saved_tv_channel: null,
};

const showSnackbar = jest.fn();

const setup = (rowsData) => {
    getCurrentWeek.mockResolvedValue({ current_week: 5 });
    getTimeSlotPreview.mockResolvedValue(rowsData);
    assignTimeSlots.mockResolvedValue({});
    return render(<KickoffPlannerTab season={2026} onShowSnackbar={showSnackbar} />);
};

beforeEach(() => {
    jest.clearAllMocks();
});

test('lists both teams, the TV channel and changed-value notes under day/time section headers', async () => {
    setup([changedRow, unchangedRow]);
    expect(await screen.findByText('Saturday, 7:30 PM ET')).toBeTruthy();
    expect(screen.getByText('Saturday, 3:30 PM ET')).toBeTruthy();
    expect(screen.getByText('Georgia')).toBeTruthy();
    expect(screen.getByText('Alabama')).toBeTruthy();
    expect(screen.getByText('ABC')).toBeTruthy();
    expect(screen.getByText('FOX')).toBeTruthy();
    expect(screen.getByText('Time: changed from 3:30 PM ET')).toBeTruthy();
    expect(screen.getByText('TV: changed from ESPN')).toBeTruthy();
    expect(screen.getByText('2 games, 1 would change')).toBeTruthy();
    expect(screen.queryByText(/primetime/i)).toBeNull();
});

test('defaults the week from the current week and reloads when the week changes', async () => {
    setup([changedRow, unchangedRow]);
    await screen.findByText('Saturday, 7:30 PM ET');
    expect(getTimeSlotPreview).toHaveBeenCalledWith(2026, 5);
    fireEvent.change(screen.getByLabelText('Week'), { target: { value: '6' } });
    await waitFor(() => expect(getTimeSlotPreview).toHaveBeenLastCalledWith(2026, 6));
});

test('shows the empty state when the preview has no rows', async () => {
    setup([]);
    expect(await screen.findByText('No games scheduled for this week')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Assign kickoff times' }).hasAttribute('disabled')).toBe(true);
});

test('shows the error state with a retry action', async () => {
    getCurrentWeek.mockResolvedValue({ current_week: 5 });
    getTimeSlotPreview.mockRejectedValue(new Error('Preview exploded'));
    assignTimeSlots.mockResolvedValue({});
    render(<KickoffPlannerTab season={2026} onShowSnackbar={showSnackbar} />);
    expect(await screen.findByText('Preview exploded')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(getTimeSlotPreview).toHaveBeenCalledTimes(2));
});

test('asking for the assign with changes opens a confirm step that can cancel without calling the API', async () => {
    setup([changedRow, unchangedRow]);
    await screen.findByText('Saturday, 7:30 PM ET');
    fireEvent.click(screen.getByRole('button', { name: 'Assign kickoff times' }));
    expect(await screen.findByText('Assign kickoff times?')).toBeTruthy();
    expect(screen.getByText(/1 of 2 games would change from their saved day, time or TV channel\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(assignTimeSlots).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText('Assign kickoff times?')).toBeNull());
});

test('confirming the assign calls the route, reloads the preview and reports success', async () => {
    setup([changedRow, unchangedRow]);
    await screen.findByText('Saturday, 7:30 PM ET');
    fireEvent.click(screen.getByRole('button', { name: 'Assign kickoff times' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Assign' }));
    expect(assignTimeSlots).toHaveBeenCalledWith(2026, 5);
    await waitFor(() => expect(getTimeSlotPreview).toHaveBeenCalledTimes(2));
    expect(showSnackbar).toHaveBeenCalledWith('Kickoff times assigned for Week 5');
});

test('assigns straight away when no saved values would change', async () => {
    setup([unchangedRow]);
    await screen.findByText('Saturday, 3:30 PM ET');
    fireEvent.click(screen.getByRole('button', { name: 'Assign kickoff times' }));
    expect(screen.queryByText('Assign kickoff times?')).toBeNull();
    await waitFor(() => expect(assignTimeSlots).toHaveBeenCalledWith(2026, 5));
    await waitFor(() => expect(getTimeSlotPreview).toHaveBeenCalledTimes(2));
    expect(showSnackbar).toHaveBeenCalledWith('Kickoff times assigned for Week 5');
});

test('reports an assign failure through the snackbar without crashing', async () => {
    setup([changedRow, unchangedRow]);
    getTimeSlotPreview
        .mockResolvedValueOnce([changedRow, unchangedRow])
        .mockRejectedValueOnce(new Error('Save failed'));
    assignTimeSlots.mockRejectedValue(new Error('The schedule is locked'));
    await screen.findByText('Saturday, 7:30 PM ET');
    fireEvent.click(screen.getByRole('button', { name: 'Assign kickoff times' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Assign' }));
    await waitFor(() =>
        expect(showSnackbar).toHaveBeenCalledWith('Failed to assign kickoff times: The schedule is locked', 'error')
    );
});
