/** @jest-environment jsdom */
import React from 'react';
import { render } from '@testing-library/react';
import { ReferenceLine, YAxis } from 'recharts';
import ScoreChart from './ScoreChart';

let mockResponsiveChildren = null;
jest.mock('recharts', () => ({
    ...jest.requireActual('recharts'),
    ResponsiveContainer: ({ children }) => {
        mockResponsiveChildren = children;
        return null;
    },
}));

const series = [
    { index: 0, away: 0, home: 0, quarter: 1, clock: '15:00' },
    { index: 1, away: 7, home: 0, quarter: 1, clock: '10:00' },
    { index: 2, away: 7, home: 3, quarter: 2, clock: '14:00' },
    { index: 3, away: 14, home: 3, quarter: 2, clock: '5:00' },
];

const chartChildren = () => React.Children.toArray(mockResponsiveChildren.props.children);
const childOf = (type) => chartChildren().find((child) => React.isValidElement(child) && child.type === type);

beforeEach(() => {
    mockResponsiveChildren = null;
});

test('visibleCount nulls the score tail while the data keeps the full game', () => {
    render(<ScoreChart series={series} homeColor="#ff0000" awayColor="#0000ff" />);
    expect(mockResponsiveChildren.props.data).toHaveLength(4);
    expect(mockResponsiveChildren.props.data.every((point) => point.home != null && point.away != null)).toBe(true);
    expect(childOf(ReferenceLine)).toBeUndefined();
    expect(childOf(YAxis).props.domain).toBeUndefined();

    render(<ScoreChart series={series} homeColor="#ff0000" awayColor="#0000ff" visibleCount={2} domain={[0, 14]} />);
    const data = mockResponsiveChildren.props.data;
    expect(data).toHaveLength(4);
    expect(data.slice(0, 2).every((point) => point.home != null && point.away != null)).toBe(true);
    expect(data.slice(2).every((point) => point.home === null && point.away === null)).toBe(true);
    const marker = childOf(ReferenceLine);
    expect(marker).toBeDefined();
    expect(marker.props.x).toBe(1);
    expect(marker.props.stroke).toBe('var(--brand)');
    expect(marker.props.strokeDasharray).toBe('3 3');
    expect(childOf(YAxis).props.domain).toEqual([0, 14]);
});
