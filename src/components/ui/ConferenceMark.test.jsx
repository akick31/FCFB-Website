/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import ConferenceMark from './ConferenceMark';

const mockColorMode = { mode: 'dark' };
const mockLogos = { logo: 'light-logo.png', logoDark: 'light-logo.png' };

jest.mock('../../context/ColorModeContext', () => ({
    useColorMode: () => mockColorMode,
}));

jest.mock('../../hooks/useConferencesMap', () => ({
    conferenceLabel: (code) => `${code}`,
    conferenceLogo: () => mockLogos.logo,
    conferenceLogoDark: () => mockLogos.logoDark,
}));

const backdropStyle = () => window.getComputedStyle(screen.getByRole('img').parentElement);
const isTransparent = (value) => value === '' || value === 'rgba(0, 0, 0, 0)';

afterEach(() => {
    mockColorMode.mode = 'dark';
    mockLogos.logo = 'light-logo.png';
    mockLogos.logoDark = 'light-logo.png';
});

test('light-only logos get a light backing in dark mode', () => {
    render(<ConferenceMark conference="COLONIAL" />);
    expect(backdropStyle().backgroundColor).toBe('rgb(255, 255, 255)');
    expect(backdropStyle().borderRadius).toBe('4px');
    expect(screen.getByRole('img')).toHaveAttribute('src', 'light-logo.png');
});

test('conferences with a true dark logo stay unbacked in dark mode', () => {
    mockLogos.logoDark = 'dark-logo.png';
    render(<ConferenceMark conference="SEC" />);
    expect(isTransparent(backdropStyle().backgroundColor)).toBe(true);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'dark-logo.png');
});

test('light mode never backs the mark', () => {
    mockColorMode.mode = 'light';
    render(<ConferenceMark conference="COLONIAL" />);
    expect(isTransparent(backdropStyle().backgroundColor)).toBe(true);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'light-logo.png');
});
