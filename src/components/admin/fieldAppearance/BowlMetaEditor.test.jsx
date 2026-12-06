/** @jest-environment jsdom */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import BowlMetaEditor from './BowlMetaEditor';
import { updateBowlMeta } from '../../../api/fieldAppearanceApi';
import { getBowl } from '../../../api/scheduleApi';
jest.mock('../../../api/fieldAppearanceApi', () => ({ updateBowlMeta: jest.fn(), renderPostseasonPreview: jest.fn() }));
jest.mock('../../../api/scheduleApi', () => ({ getBowl: jest.fn(() => Promise.resolve(null)) }));
jest.mock('../../ui/Panel', () => ({ __esModule: true, default: ({ children }) => <div>{children}</div> }));
jest.mock('../LogoUrlField', () => ({
    __esModule: true,
    default: ({ value, onChange }) => (
        <input aria-label="Logo" value={value} onChange={(e) => onChange(e.target.value)} />
    ),
}));

beforeEach(() => {
    jest.clearAllMocks();
});

const nameBox = () => screen.getAllByRole('textbox')[0];

test('a transfer draft from a rename keeps the untouched stored logo', async () => {
    getBowl.mockResolvedValueOnce({ name: 'Alpha', logo: 'stored.png' });
    let finish;
    updateBowlMeta.mockReturnValueOnce(
        new Promise((resolve) => {
            finish = resolve;
        })
    );
    const onSaved = jest.fn();
    render(<BowlMetaEditor bowl="Alpha" onSaved={onSaved} />);
    const logo = await screen.findByDisplayValue('stored.png');
    await act(async () => {});
    fireEvent.change(nameBox(), { target: { value: 'Beta' } });
    fireEvent.click(screen.getByText('Save bowl details'));
    fireEvent.change(nameBox(), { target: { value: 'Beta II' } });
    await act(async () => finish({ bowl: 'Beta' }));
    expect(updateBowlMeta).toHaveBeenCalledWith('Alpha', { name: 'Beta', logo: 'stored.png' });
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledWith('Beta', { name: 'Beta II', logo: 'stored.png' });
    expect(logo.value).toBe('stored.png');
});

test('a failed bowl lookup shows its error in the editor', async () => {
    getBowl.mockRejectedValueOnce(new Error('bowl unavailable'));
    const { container } = render(<BowlMetaEditor bowl="Alpha" onSaved={jest.fn()} />);
    expect((await screen.findByText('bowl unavailable')).closest('[role="alert"]')).toBe(
        container.querySelector('.MuiAlert-root')
    );
    expect(screen.getByText('Save bowl details').disabled).toBe(false);
});
