/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import ScoutingScenarioFilters from './ScoutingScenarioFilters';
import { OPERATORS_BY_TYPE } from '../../utils/scoutingReport';

const buildFilters = (customFilters) => ({
    sides: [],
    setSides: () => {},
    downs: [],
    setDowns: () => {},
    fieldPositions: [],
    setFieldPositions: () => {},
    playTypes: [],
    setPlayTypes: () => {},
    tempo: [],
    setTempo: () => {},
    previousNumber: { min: '', max: '' },
    setPreviousNumber: () => {},
    previousPlayCalls: [],
    setPreviousPlayCalls: () => {},
    previousResults: [],
    setPreviousResults: () => {},
    scoreMargin: { min: '', max: '' },
    setScoreMargin: () => {},
    addCustomFilter: () => {},
    customFilters,
    updateCustomFilter: () => {},
    removeCustomFilter: () => {},
});

test('a stale custom filter whose field left the catalog cannot blank the filter panel', () => {
    render(
        <ScoutingScenarioFilters
            filters={buildFilters([
                { id: 1, field: 'retired_key', operator: 'eq', value: '4' },
                { id: 2, field: 'quarter', operator: OPERATORS_BY_TYPE.number[0].value, value: '1' },
            ])}
        />
    );
    expect(screen.getByText('Side')).toBeTruthy();
    expect(screen.getByText('Custom filters')).toBeTruthy();
    const selectValues = screen.getAllByRole('combobox').map((select) => select.value);
    expect(selectValues).toContain('quarter');
    expect(selectValues).not.toContain('retired_key');
    expect(screen.getAllByRole('button', { name: 'Remove' }).length).toBe(1);
});
