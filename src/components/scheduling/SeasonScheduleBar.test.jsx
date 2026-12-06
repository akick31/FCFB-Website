/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import SeasonScheduleBar from './SeasonScheduleBar';

test('the season pill ignores empty values and forwards real seasons as numbers', () => {
    const onSeasonChange = jest.fn();
    render(
        <SeasonScheduleBar
            season={12}
            seasons={[11, 12]}
            onSeasonChange={onSeasonChange}
            locked={false}
            lockKnown
            onToggleLock={() => {}}
            onGenerateOoc={() => {}}
            onValidate={() => {}}
            onNewSeason={() => {}}
        />
    );
    const select = screen.getByRole('combobox', { name: 'Season' });
    fireEvent.change(select, { target: { value: '' } });
    expect(onSeasonChange).not.toHaveBeenCalled();
    fireEvent.change(select, { target: { value: '11' } });
    expect(onSeasonChange).toHaveBeenLastCalledWith(11);
});
