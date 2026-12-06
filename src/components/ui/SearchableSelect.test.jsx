/** @jest-environment jsdom */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import SearchableSelect from './SearchableSelect';

jest.mock('./TeamMark', () => ({ __esModule: true, default: ({ team }) => <span className="mark">{team.name}</span> }));

const options = [
    { value: 'a', label: 'Alpha', team: 'Alpha' },
    { value: 'b', label: 'Beta', team: 'Beta' },
];

test('a selected option shows its team mark', () => {
    render(<SearchableSelect id="s" value="Beta" onChange={() => {}} options={options} />);
    expect(screen.getByRole('textbox').value).toBe('Beta');
    expect(screen.getByText('Beta')).toBeTruthy();
});

test('typing then choosing a duplicate label keeps the mark of the chosen option', () => {
    const duplicated = [
        { value: 'a', label: 'Gamma', team: 'Alpha' },
        { value: 'b', label: 'Gamma', team: 'Beta' },
    ];
    render(<SearchableSelect id="s" value="" onChange={() => {}} options={duplicated} />);
    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Gamma' } });
    fireEvent.mouseDown(screen.getAllByText('Gamma')[1]);
    expect(input.value).toBe('Gamma');
    expect(screen.getByText('Beta')).toBeTruthy();
    expect(screen.queryByText('Alpha')).toBeNull();
});

test('a programmatic value change still resolves to the matching option', async () => {
    const { rerender } = render(<SearchableSelect id="s" value="Alpha" onChange={() => {}} options={options} />);
    expect(screen.getByText('Alpha')).toBeTruthy();
    await act(async () => rerender(<SearchableSelect id="s" value="Beta" onChange={() => {}} options={options} />));
    expect(screen.getByText('Beta')).toBeTruthy();
});
