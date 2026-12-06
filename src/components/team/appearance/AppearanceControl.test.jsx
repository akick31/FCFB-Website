/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import AppearanceControl from './AppearanceControl';

jest.mock('./ConferenceColorsControl', () => ({ __esModule: true, default: () => null }));
jest.mock('./FontControl', () => ({ __esModule: true, default: () => null }));
jest.mock('../../appearance/editor/ScaleControl', () => ({ __esModule: true, default: () => null }));
jest.mock('../../ui/Toggle', () => ({ __esModule: true, default: () => null }));
jest.mock('../../admin/LogoUrlField', () => ({ __esModule: true, default: () => null }));

const hexFlag = 'Use #RGB or #RRGGBB';

const renderColor = (definition, value, onChange) =>
    render(<AppearanceControl definition={definition} value={value} onChange={onChange} />);

test('a complete 6-digit hex is propagated without a flag', () => {
    const onChange = jest.fn();
    renderColor({ type: 'color', label: 'Color' }, '#123456', onChange);
    fireEvent.change(screen.getByPlaceholderText('#RRGGBB'), { target: { value: '#ABCDEF' } });
    expect(onChange).toHaveBeenCalledWith('#ABCDEF');
    expect(screen.queryByText(hexFlag)).toBeNull();
});

test('a 3-digit hex is accepted', () => {
    const onChange = jest.fn();
    renderColor({ type: 'color', label: 'Color' }, '#123456', onChange);
    fireEvent.change(screen.getByPlaceholderText('#RRGGBB'), { target: { value: '#abc' } });
    expect(onChange).toHaveBeenCalledWith('#abc');
    expect(screen.queryByText(hexFlag)).toBeNull();
});

test('an incomplete hex is flagged and not propagated', () => {
    const onChange = jest.fn();
    renderColor({ type: 'color', label: 'Color' }, '#123456', onChange);
    const input = screen.getByPlaceholderText('#RRGGBB');
    fireEvent.change(input, { target: { value: '#12' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(hexFlag)).toBeInTheDocument();
    expect(input).toHaveValue('#123456');
});

test('non-hex text is flagged and not propagated', () => {
    const onChange = jest.fn();
    renderColor({ type: 'color', label: 'Color' }, '', onChange);
    fireEvent.change(screen.getByPlaceholderText('#RRGGBB'), { target: { value: 'midnight blue' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(hexFlag)).toBeInTheDocument();
});

test('a valid entry clears the flag and resumes propagation', () => {
    const onChange = jest.fn();
    renderColor({ type: 'color', label: 'Color' }, '#123456', onChange);
    const input = screen.getByPlaceholderText('#RRGGBB');
    fireEvent.change(input, { target: { value: 'nope' } });
    expect(screen.getByText(hexFlag)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '#ABC' } });
    expect(onChange).toHaveBeenLastCalledWith('#ABC');
    expect(screen.queryByText(hexFlag)).toBeNull();
});

test('the color picker still propagates uppercased hex', () => {
    const onChange = jest.fn();
    const { container } = renderColor({ type: 'color', label: 'Color' }, '#123456', onChange);
    fireEvent.change(container.querySelector('input[type="color"]'), { target: { value: '#123abc' } });
    expect(onChange).toHaveBeenCalledWith('#123ABC');
    expect(screen.queryByText(hexFlag)).toBeNull();
});

test('Clear on an optional color still propagates an empty value', () => {
    const onChange = jest.fn();
    renderColor({ type: 'optionalColor', label: 'Optional' }, '#123456', onChange);
    fireEvent.click(screen.getByText('Clear'));
    expect(onChange).toHaveBeenCalledWith('');
});
