/** @jest-environment jsdom */
import React, { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import GameEditDialog from './GameEditDialog';
import { getGameById, updateGame, restartGame, setGameWeather, resetGameWeather } from '../../api/gameApi';
import { getAllPlaysByGameId, rollbackPlay } from '../../api/playApi';
import { generateGameStats } from '../../api/gameStatsApi.jsx';

let mockGameId;
const EditGame = () => <GameEditDialog gameId={mockGameId} onClose={() => {}} />;
jest.mock('../ui/TeamMark', () => ({ __esModule: true, default: () => null }));
jest.mock('../../hooks/useTeamsMap', () => ({ useTeamsMap: () => ({}) }));
jest.mock('../../api/gameApi', () => ({
    getGameById: jest.fn(),
    updateGame: jest.fn(),
    restartGame: jest.fn(),
    setGameWeather: jest.fn(),
    resetGameWeather: jest.fn(),
}));
jest.mock('../../api/playApi', () => ({ getAllPlaysByGameId: jest.fn(), rollbackPlay: jest.fn() }));
jest.mock('../../api/gameStatsApi.jsx', () => ({ generateGameStats: jest.fn() }));
jest.mock('../ui/Panel', () => ({
    __esModule: true,
    default: ({ header, more, children }) => (
        <section>
            <h2>{header}</h2>
            {more}
            {children}
        </section>
    ),
}));
jest.mock('../ui/DataTable', () => ({
    __esModule: true,
    default: ({ children }) => <table>{children}</table>,
}));
const alpha = {
    id: 'A',
    homeTeam: 'Home A',
    awayTeam: 'Away A',
    season: 11,
    week: 1,
    weather_condition: 'HEAVY_SNOW',
    temperature_f: 24,
    wind_mph: 12,
    weather_overridden: true,
};
const beta = { id: 'B', homeTeam: 'Home B', awayTeam: 'Away B', season: 11, week: 1 };
const alphaWire = {
    id: 'A',
    home_team: 'Home A',
    away_team: 'Away A',
    season: 11,
    week: 1,
    weather_condition: 'HEAVY_SNOW',
    temperature_f: 24,
    wind_mph: 12,
    weather_overridden: true,
};
const actions = [
    ['Save changes', updateGame, 'Game updated successfully!', 'Failed to update game'],
    ['Restart game', restartGame, 'Game restarted successfully!', 'Failed to restart game'],
    ['Rollback play', rollbackPlay, 'Play rolled back successfully!', 'Failed to rollback play'],
    ['Regenerate stats', generateGameStats, 'Stats regenerated successfully!', 'Failed to regenerate stats'],
];
beforeEach(() => {
    jest.resetAllMocks();
    mockGameId = 'A';
    getGameById.mockImplementation(async (id) => (id === 'A' ? alpha : beta));
    getAllPlaysByGameId.mockImplementation(async (id) => [{ id: 1, result: `Play ${id}` }]);
    updateGame.mockResolvedValue(undefined);
    restartGame.mockResolvedValue(undefined);
    rollbackPlay.mockResolvedValue(undefined);
    generateGameStats.mockResolvedValue(undefined);
    setGameWeather.mockResolvedValue(undefined);
    resetGameWeather.mockResolvedValue(undefined);
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
const actionButton = (label) => screen.getByRole('button', { name: new RegExp(label) });
const showPlays = () => fireEvent.click(screen.getByRole('tab', { name: 'Plays' }));
const switchToBeta = async (rerender) => {
    mockGameId = 'B';
    await act(async () => rerender(<EditGame />));
};

test('an old game and its plays cannot replace the new route', async () => {
    let resolveGame;
    let resolvePlays;
    getGameById.mockReturnValueOnce(
        new Promise((resolve) => {
            resolveGame = resolve;
        })
    );
    getAllPlaysByGameId.mockReturnValueOnce(
        new Promise((resolve) => {
            resolvePlays = resolve;
        })
    );
    const { rerender } = render(<EditGame />);
    await switchToBeta(rerender);
    await act(async () => {
        resolveGame(alpha);
        resolvePlays([{ id: 2, result: 'Obsolete play' }]);
    });
    expect(screen.getAllByRole('heading')[0].textContent).toBe('Edit game: Away B @ Home B');
    showPlays();
    expect(screen.getByText('Play B')).toBeTruthy();
    expect(screen.queryByText('Obsolete play')).toBeNull();
});

test('old read failures cannot end the current route loading state', async () => {
    let rejectGame;
    let rejectPlays;
    getGameById
        .mockReturnValueOnce(
            new Promise((resolve, reject) => {
                rejectGame = reject;
            })
        )
        .mockReturnValueOnce(new Promise(() => {}));
    getAllPlaysByGameId
        .mockReturnValueOnce(
            new Promise((resolve, reject) => {
                rejectPlays = reject;
            })
        )
        .mockReturnValueOnce(new Promise(() => {}));
    const { rerender } = render(<EditGame />);
    await switchToBeta(rerender);
    await act(async () => {
        rejectGame(new Error('Old game failure'));
        rejectPlays(new Error('Old plays failure'));
    });
    expect(screen.getByRole('progressbar')).toBeTruthy();
    expect(console.error).not.toHaveBeenCalled();
});

test('a route change hides loaded game fields and clears plays until current reads finish', async () => {
    let resolveGame;
    getGameById.mockResolvedValueOnce(alpha).mockReturnValueOnce(
        new Promise((resolve) => {
            resolveGame = resolve;
        })
    );
    getAllPlaysByGameId
        .mockResolvedValueOnce([{ id: 1, result: 'Old play' }])
        .mockReturnValueOnce(new Promise(() => {}));
    const { rerender } = render(<EditGame />);
    await act(async () => {});
    await switchToBeta(rerender);
    expect(screen.queryByLabelText('Season')).toBeNull();
    await act(async () => resolveGame(beta));
    showPlays();
    expect(screen.getByRole('progressbar')).toBeTruthy();
    expect(screen.queryByText('Old play')).toBeNull();
});

test.each(actions)('%s completion cannot update or reload a different game', async (label, api, successMessage) => {
    let resolveWrite;
    api.mockReturnValueOnce(
        new Promise((resolve) => {
            resolveWrite = resolve;
        })
    );
    const { rerender } = render(<EditGame />);
    await act(async () => {});
    fireEvent.click(actionButton(label));
    await switchToBeta(rerender);
    await act(async () => resolveWrite());
    expect(screen.queryByText(successMessage)).toBeNull();
    expect(actionButton('Save changes').disabled).toBe(false);
    expect(api).toHaveBeenCalledWith(label === 'Save changes' ? alphaWire : 'A');
    expect(getGameById).toHaveBeenCalledTimes(2);
    expect(getAllPlaysByGameId).toHaveBeenCalledTimes(2);
});

test.each(actions)('%s obsolete failure cannot clear a newer save or surface feedback', async (label, api) => {
    let rejectOld;
    api.mockReturnValueOnce(
        new Promise((resolve, reject) => {
            rejectOld = reject;
        })
    );
    const { rerender } = render(<EditGame />);
    await act(async () => {});
    fireEvent.click(actionButton(label));
    await switchToBeta(rerender);
    updateGame.mockReturnValueOnce(new Promise(() => {}));
    fireEvent.click(actionButton('Save changes'));
    await act(async () => rejectOld(new Error('Old write failed')));
    expect(screen.queryByText(/Old write failed/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Saving...' }).disabled).toBe(true);
});

test.each(actions)('%s preserves its current success, payload and reload behavior', async (label, api, message) => {
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(actionButton(label)));
    expect(screen.getByText(message)).toBeTruthy();
    expect(api).toHaveBeenCalledWith(label === 'Save changes' ? alphaWire : 'A');
    expect(getGameById).toHaveBeenCalledTimes(['Restart game', 'Rollback play'].includes(label) ? 2 : 1);
    expect(getAllPlaysByGameId).toHaveBeenCalledTimes(label === 'Rollback play' ? 2 : 1);
});

test.each(actions)('%s retains the existing current failure feedback', async (label, api, success, failure) => {
    api.mockRejectedValueOnce(new Error('Unavailable'));
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(actionButton(label)));
    expect(screen.getByText(`${failure}: Unavailable`)).toBeTruthy();
    expect(actionButton('Save changes').disabled).toBe(false);
});

test.each(actions.slice(1))('%s still requires confirmation', async (label, api) => {
    window.confirm.mockReturnValueOnce(false);
    render(<EditGame />);
    await act(async () => {});
    fireEvent.click(actionButton(label));
    expect(api).not.toHaveBeenCalled();
});

test('a rollback reload takes precedence over a pending initial play read', async () => {
    let resolveInitial;
    getAllPlaysByGameId
        .mockReturnValueOnce(
            new Promise((resolve) => {
                resolveInitial = resolve;
            })
        )
        .mockResolvedValueOnce([{ id: 2, result: 'Reloaded play' }]);
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(actionButton('Rollback play')));
    await act(async () => resolveInitial([{ id: 1, result: 'Obsolete play' }]));
    showPlays();
    expect(screen.getByText('Reloaded play')).toBeTruthy();
    expect(screen.queryByText('Obsolete play')).toBeNull();
});

test('StrictMode cleanup invalidates the first reads', async () => {
    let resolveGame;
    let resolvePlays;
    getGameById.mockReturnValueOnce(
        new Promise((resolve) => {
            resolveGame = resolve;
        })
    );
    getAllPlaysByGameId.mockReturnValueOnce(
        new Promise((resolve) => {
            resolvePlays = resolve;
        })
    );
    render(
        <StrictMode>
            <EditGame />
        </StrictMode>
    );
    await act(async () => {});
    await act(async () => {
        resolveGame(beta);
        resolvePlays([{ id: 2, result: 'Obsolete play' }]);
    });
    expect(screen.getAllByRole('heading')[0].textContent).toBe('Edit game: Away A @ Home A');
    showPlays();
    expect(screen.getByText('Play A')).toBeTruthy();
});

test('the weather section hydrates from the game and shows the override tag', async () => {
    render(<EditGame />);
    await act(async () => {});
    expect(screen.getByText('Overridden')).toBeTruthy();
    expect(screen.getByLabelText('Condition').value).toBe('HEAVY_SNOW');
    expect(screen.getByLabelText('Temperature (°F)').value).toBe('24');
    expect(screen.getByLabelText('Wind (mph)').value).toBe('12');
});

test('saving weather posts the camelCase body, confirms, and reloads the game', async () => {
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save weather' })));
    expect(setGameWeather).toHaveBeenCalledWith('A', { condition: 'HEAVY_SNOW', temperatureF: 24, windMph: 12 });
    expect(screen.getByText('Weather saved.')).toBeTruthy();
    expect(getGameById).toHaveBeenCalledTimes(2);
});

test('a sub-freezing temperature stays negative and is sent in the save body', async () => {
    render(<EditGame />);
    await act(async () => {});
    fireEvent.change(screen.getByLabelText('Temperature (°F)'), { target: { value: '-5' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save weather' })));
    expect(setGameWeather).toHaveBeenCalledWith('A', { condition: 'HEAVY_SNOW', temperatureF: -5, windMph: 12 });
    expect(screen.getByText('Weather saved.')).toBeTruthy();
});

test('an indoor conflict keeps the inline error and skips the reload', async () => {
    setGameWeather.mockRejectedValueOnce(new Error('The venue is indoor, so weather cannot be set.'));
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save weather' })));
    expect(screen.getByText('Failed to save weather: The venue is indoor, so weather cannot be set.')).toBeTruthy();
    expect(getGameById).toHaveBeenCalledTimes(1);
});

test('resetting weather calls the reset route, confirms, and reloads the game', async () => {
    render(<EditGame />);
    await act(async () => {});
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reset to computed' })));
    expect(resetGameWeather).toHaveBeenCalledWith('A');
    expect(screen.getByText('Weather reset to computed.')).toBeTruthy();
    expect(getGameById).toHaveBeenCalledTimes(2);
});

test('save sends a snake_case wire payload after editing multi-word fields', async () => {
    render(<EditGame />);
    await act(async () => {});
    fireEvent.change(screen.getByLabelText('Game type'), { target: { value: 'SCRIMMAGE' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Score & state' }));
    fireEvent.change(screen.getByLabelText('Home score'), { target: { value: '28' } });
    await act(async () => fireEvent.click(actionButton('Save changes')));
    expect(updateGame).toHaveBeenCalledTimes(1);
    const [payload] = updateGame.mock.calls[0];
    expect(Object.keys(payload).some((key) => /[a-z][A-Z]/.test(key))).toBe(false);
    expect(payload.game_type).toBe('SCRIMMAGE');
    expect(payload.home_score).toBe(28);
});

test('the flow tab no longer exposes upset alert toggles', async () => {
    render(<EditGame />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('tab', { name: 'Flow & alerts' }));
    expect(screen.getByText('Clock stopped')).toBeTruthy();
    expect(screen.getByText('Close game')).toBeTruthy();
    expect(screen.queryByText('Upset alert')).toBeNull();
    expect(screen.queryByText('Upset alert pinged')).toBeNull();
});

test('a game without a weather condition disables saving until one is chosen', async () => {
    const { rerender } = render(<EditGame />);
    await act(async () => {});
    await switchToBeta(rerender);
    await act(async () => {});
    expect(screen.queryByText('Overridden')).toBeNull();
    expect(screen.getByText('Choose a condition')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save weather' }).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Condition'), { target: { value: 'RAIN' } });
    expect(screen.queryByText('Choose a condition')).toBeNull();
    expect(screen.getByRole('button', { name: 'Save weather' }).disabled).toBe(false);
});
