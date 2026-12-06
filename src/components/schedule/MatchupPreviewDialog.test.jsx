/** @jest-environment jsdom */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import MatchupPreviewDialog from './MatchupPreviewDialog';
import { getMatchupPreview, releaseMatchupPreview } from '../../api/stadiumApi';

jest.mock('../../api/stadiumApi', () => ({
    getMatchupPreview: jest.fn(),
    releaseMatchupPreview: jest.fn(),
}));

const field = { url: 'blob:field', width: 1000, height: 440, margin: 80 };
const kick = { url: 'blob:kick', width: null, height: null, margin: null };

beforeEach(() => {
    jest.clearAllMocks();
    getMatchupPreview.mockImplementation((scheduleId, view) => Promise.resolve(view === 'FIELD' ? field : kick));
});

afterEach(() => jest.restoreAllMocks());

test('renders Field and Stadium tabs and requests each view', async () => {
    render(<MatchupPreviewDialog open scheduleId={7} onClose={() => {}} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Matchup preview' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Field' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Stadium' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Done' })).toBeTruthy();

    await screen.findByRole('img', { name: 'Overhead field preview' });
    expect(getMatchupPreview).toHaveBeenCalledTimes(1);
    expect(getMatchupPreview).toHaveBeenCalledWith(7, 'FIELD');

    fireEvent.click(screen.getByRole('tab', { name: 'Stadium' }));
    await screen.findByRole('img', { name: 'Stadium view from the kicker' });
    expect(getMatchupPreview).toHaveBeenCalledTimes(2);
    expect(getMatchupPreview).toHaveBeenLastCalledWith(7, 'KICK');
    expect(screen.queryByRole('img', { name: 'Overhead field preview' })).toBeNull();
});

test('a failed view shows an error state', async () => {
    getMatchupPreview.mockRejectedValueOnce(new Error('Preview unavailable'));
    render(<MatchupPreviewDialog open scheduleId={8} onClose={() => {}} />);
    expect(await screen.findByText('Preview unavailable')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
});

test('closing the dialog releases both previews', async () => {
    const { rerender } = render(<MatchupPreviewDialog open scheduleId={7} onClose={() => {}} />);
    await screen.findByRole('img', { name: 'Overhead field preview' });
    fireEvent.click(screen.getByRole('tab', { name: 'Stadium' }));
    await screen.findByRole('img', { name: 'Stadium view from the kicker' });

    act(() => {
        rerender(<MatchupPreviewDialog open={false} scheduleId={null} onClose={() => {}} />);
    });
    await act(async () => {});
    expect(releaseMatchupPreview).toHaveBeenCalledWith(7, 'FIELD');
    expect(releaseMatchupPreview).toHaveBeenCalledWith(7, 'KICK');
});

test('reopening the dialog fetches the preview again', async () => {
    const { rerender } = render(<MatchupPreviewDialog open scheduleId={7} onClose={() => {}} />);
    await screen.findByRole('img', { name: 'Overhead field preview' });
    expect(getMatchupPreview).toHaveBeenCalledTimes(1);

    jest.useFakeTimers();
    try {
        act(() => {
            rerender(<MatchupPreviewDialog open={false} scheduleId={7} onClose={() => {}} />);
        });
        await act(async () => {
            // Let the exit transition finish so the panes unmount before reopening.
            jest.advanceTimersByTime(400);
        });
        act(() => {
            rerender(<MatchupPreviewDialog open scheduleId={7} onClose={() => {}} />);
        });
    } finally {
        jest.useRealTimers();
    }

    await screen.findByRole('img', { name: 'Overhead field preview' });
    expect(getMatchupPreview).toHaveBeenCalledTimes(2);
    expect(getMatchupPreview).toHaveBeenLastCalledWith(7, 'FIELD');
});

test('the dialog releases its previews when it unmounts', async () => {
    const { unmount } = render(<MatchupPreviewDialog open scheduleId={9} onClose={() => {}} />);
    await screen.findByRole('img', { name: 'Overhead field preview' });
    fireEvent.click(screen.getByRole('tab', { name: 'Stadium' }));
    await screen.findByRole('img', { name: 'Stadium view from the kicker' });
    act(() => unmount());
    expect(releaseMatchupPreview).toHaveBeenCalledWith(9, 'FIELD');
    expect(releaseMatchupPreview).toHaveBeenCalledWith(9, 'KICK');
});
