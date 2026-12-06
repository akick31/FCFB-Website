/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { useGameField } from './useGameField';
import { getGameFieldPreview, releaseGameField } from '../api/stadiumApi';

jest.mock('../api/stadiumApi', () => ({ getGameFieldPreview: jest.fn(), releaseGameField: jest.fn() }));

test('a failed field load logs the error instead of failing silently', async () => {
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
        getGameFieldPreview.mockRejectedValueOnce(new Error('Preview unavailable'));
        const { result } = renderHook(() => useGameField(7));
        await act(async () => {});
        expect(result.current).toBeNull();
        expect(errorLog).toHaveBeenCalledWith('Failed to load game field:', expect.any(Error));
    } finally {
        errorLog.mockRestore();
    }
});

test('a late rejection after unmount does not log', async () => {
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
    let rejectLoad;
    try {
        getGameFieldPreview.mockReturnValueOnce(
            new Promise((resolve, reject) => {
                rejectLoad = reject;
            })
        );
        const { unmount } = renderHook(() => useGameField(7));
        unmount();
        await act(async () => {
            rejectLoad(new Error('Late failure'));
        });
        expect(errorLog).not.toHaveBeenCalled();
        expect(releaseGameField).toHaveBeenCalledWith(7);
    } finally {
        errorLog.mockRestore();
    }
});
