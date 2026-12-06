/** @jest-environment jsdom */
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import ConferenceColorsControl from './ConferenceColorsControl';
import { getConferenceLogoColors } from '../../../api/teamAppearanceApi';

jest.mock('../../../api/teamAppearanceApi', () => ({ getConferenceLogoColors: jest.fn() }));

const controlProps = (team) => ({ team, value: '', onChange: () => {}, teamColors: {} });

test('loaded logo colors get a token selector each', async () => {
    getConferenceLogoColors.mockResolvedValue(['#AB1245', '#FFFFFF']);
    render(<ConferenceColorsControl {...controlProps('SEC')} />);
    await act(async () => {});
    expect(getConferenceLogoColors).toHaveBeenCalledWith('SEC');
    expect(screen.getAllByRole('combobox').length).toBe(2);
});

test('a team with no logo keeps its existing message', async () => {
    getConferenceLogoColors.mockResolvedValue([]);
    render(<ConferenceColorsControl {...controlProps('SEC')} />);
    await act(async () => {});
    expect(screen.getByText('No conference logo to recolor.')).toBeTruthy();
});

test('a failed colors read shows a distinct error instead of the no-logo message', async () => {
    getConferenceLogoColors.mockRejectedValueOnce(new Error('network down'));
    render(<ConferenceColorsControl {...controlProps('SEC')} />);
    await act(async () => {});
    expect(screen.getByText("Couldn't load conference logo colors.")).toBeTruthy();
    expect(screen.queryByText('No conference logo to recolor.')).toBeNull();
});

test('a later successful no-logo read clears an earlier failure', async () => {
    getConferenceLogoColors.mockRejectedValueOnce(new Error('network down')).mockResolvedValueOnce([]);
    const { rerender } = render(<ConferenceColorsControl {...controlProps('SEC')} />);
    await act(async () => {});
    expect(screen.getByText("Couldn't load conference logo colors.")).toBeTruthy();
    await act(async () => rerender(<ConferenceColorsControl {...controlProps('ACC')} />));
    await act(async () => {});
    expect(screen.getByText('No conference logo to recolor.')).toBeTruthy();
});
