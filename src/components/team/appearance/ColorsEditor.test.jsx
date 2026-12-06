/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import ColorsEditor from './ColorsEditor';

jest.mock('./useAppearancePreview', () => ({ useAppearancePreview: () => ({ loading: false }) }));
jest.mock('../../ui/Panel', () => ({ __esModule: true, default: ({ children }) => <div>{children}</div> }));

const hexFlag = 'Use #RGB or #RRGGBB';

const renderEditor = () =>
    render(
        <ColorsEditor
            team="SEC"
            source={{ primary_color: '#111111', secondary_color: '#222222', tertiary_color: '#333333' }}
            isAdmin
            canEditTertiary
            onSave={jest.fn()}
        />
    );

test('an invalid hex in the primary row is flagged and left out of the draft', () => {
    renderEditor();
    const [primary] = screen.getAllByPlaceholderText('#RRGGBB');
    fireEvent.change(primary, { target: { value: 'blue' } });
    expect(screen.getByText(hexFlag)).toBeInTheDocument();
    expect(primary).toHaveValue('#111111');
});

test('a valid hex updates the draft without a flag', () => {
    renderEditor();
    const [primary] = screen.getAllByPlaceholderText('#RRGGBB');
    fireEvent.change(primary, { target: { value: '#ABC' } });
    expect(primary).toHaveValue('#ABC');
    expect(screen.queryByText(hexFlag)).toBeNull();
});

test('each row flags independently and a valid entry clears only its own flag', () => {
    renderEditor();
    const [primary, secondary] = screen.getAllByPlaceholderText('#RRGGBB');
    fireEvent.change(primary, { target: { value: 'x' } });
    fireEvent.change(secondary, { target: { value: 'y' } });
    expect(screen.getAllByText(hexFlag)).toHaveLength(2);
    fireEvent.change(primary, { target: { value: '#ABC' } });
    expect(screen.getAllByText(hexFlag)).toHaveLength(1);
    expect(primary).toHaveValue('#ABC');
    expect(secondary).toHaveValue('#222222');
});
