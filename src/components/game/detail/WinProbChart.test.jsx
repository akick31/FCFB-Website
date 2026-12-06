/** @jest-environment jsdom */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import WinProbChart from './WinProbChart';

jest.mock('../../../context/ColorModeContext', () => ({ useColorMode: () => ({ mode: 'light' }) }));
jest.mock('../../../hooks/useTeamsMap', () => ({
    isTeamsListLoading: () => false,
    ensureTeam: jest.fn(),
    useTeamsMap: () => ({}),
    toEntry: ({ name }) => ({ name, abbreviation: name }),
}));

const homeMark = { name: 'Alabama', abbreviation: 'ALA' };
const awayMark = { name: 'Georgia', abbreviation: 'UGA' };
const series = [
    { index: 0, homeWinProb: 60, quarter: 1, clock: '15:00', awayScore: 0, homeScore: 0 },
    { index: 1, homeWinProb: 45, quarter: 1, clock: '10:00', awayScore: 7, homeScore: 0 },
    { index: 2, homeWinProb: 55, quarter: 2, clock: '14:00', awayScore: 7, homeScore: 3 },
    { index: 3, homeWinProb: 40, quarter: 2, clock: '5:00', awayScore: 14, homeScore: 3 },
];
const quarterMarks = [
    { index: 0, label: 'Q1' },
    { index: 2, label: 'Q2' },
];

// The exact `points` strings below are hand-derived from the chart's fixed
// geometry (W=440, H=214 and the PAD_* constants in WinProbChart.jsx feed
// xOf/yOf). They pin the layout down but are brittle: any change to the size,
// padding, or cross-segment math rewrites every string. Kept intentionally to
// catch accidental geometry drift, not because the numbers themselves matter.

test('full render draws every play without a marker', () => {
    const { container } = render(
        <WinProbChart series={series} homeMark={homeMark} awayMark={awayMark} quarterMarks={quarterMarks} />
    );
    const lines = container.querySelectorAll('polyline');
    expect(lines).toHaveLength(4);
    expect(lines[0].getAttribute('points')).toBe('46.0,119.2 131.3,101.0');
    expect(lines[3].getAttribute('points')).toBe('344.7,101.0 430.0,82.8');
    expect(container.querySelector('circle')).toBeNull();
    expect(screen.getByText('40%')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('Q2')).toBeInTheDocument();
});

test('visibleCount slices the line, keeps the full-game x scale and marks the current play', () => {
    const { container } = render(
        <WinProbChart
            series={series}
            homeMark={homeMark}
            awayMark={awayMark}
            quarterMarks={quarterMarks}
            visibleCount={2}
        />
    );
    const lines = container.querySelectorAll('polyline');
    expect(lines).toHaveLength(2);
    expect(lines[0].getAttribute('points')).toBe('46.0,119.2 131.3,101.0');
    expect(lines[1].getAttribute('points')).toBe('131.3,101.0 174.0,91.9');
    const marker = container.querySelector('circle');
    expect(marker).not.toBeNull();
    expect(marker.getAttribute('cx')).toBe('174.0');
    expect(marker.getAttribute('cy')).toBe('91.9');
    expect(screen.getByText('45%')).toBeInTheDocument();
    expect(screen.getByText('55%')).toBeInTheDocument();
    expect(screen.getByText('Q1')).toBeInTheDocument();
    expect(screen.queryByText('Q2')).not.toBeInTheDocument();
});

test('a quarter mark sitting on the current-play marker is not drawn twice', () => {
    const { container } = render(
        <WinProbChart
            series={series}
            homeMark={homeMark}
            awayMark={awayMark}
            quarterMarks={quarterMarks}
            visibleCount={3}
        />
    );
    expect(screen.getByText('Q1')).toBeInTheDocument();
    expect(screen.queryByText('Q2')).not.toBeInTheDocument();
    const marker = container.querySelector('circle');
    expect(marker.getAttribute('cx')).toBe('302.0');
    const lineXs = Array.from(container.querySelectorAll('line')).map((line) => line.getAttribute('x1'));
    expect(lineXs).toHaveLength(3);
    expect(lineXs.filter((x) => x === '302.0')).toHaveLength(1);
});
