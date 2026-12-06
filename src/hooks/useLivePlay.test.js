/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import useLivePlay from './useLivePlay';
import { getPreviousPlay } from '../api/playApi';

jest.mock('../api/playApi', () => ({ getPreviousPlay: jest.fn() }));

test('a failed previous-play load logs the error instead of failing silently', async () => {
    const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
        getPreviousPlay.mockRejectedValueOnce(new Error('Play unavailable'));
        const { result } = renderHook(() => useLivePlay({ game_id: 7 }, true));
        await act(async () => {});
        expect(result.current).toBeNull();
        expect(errorLog).toHaveBeenCalledWith('Failed to load previous play:', expect.any(Error));
    } finally {
        errorLog.mockRestore();
    }
});
