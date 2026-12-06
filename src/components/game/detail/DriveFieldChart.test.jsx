/** @jest-environment jsdom */
import React from 'react';
import { render, act, fireEvent } from '@testing-library/react';
import DriveFieldChart from './DriveFieldChart';

jest.mock('../../../hooks/useGameField', () => ({
    useGameField: () => ({ url: 'blob:field', width: 1000, height: 440, margin: 80 }),
}));

const play = { play_id: 1, ball_location: 25, yards: 10, down: 1, yards_to_go: 10, clock: 600 };
const drive = (possession) => ({ possession, outcome: 'Punt', plays: [play] });
const marks = {
    homeMark: { name: 'Wyoming', primaryColor: '#492f24', secondaryColor: '#ffc425' },
    awayMark: { name: 'Utah', primaryColor: '#c8102e', secondaryColor: '#ffffff' },
};

const renderChart = (possession) => render(<DriveFieldChart drive={drive(possession)} gameId={7} {...marks} />);

const PHONE_QUERY = '(max-width:599.95px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// MUI useMediaQuery subscribes via addListener/removeListener on the mock.
const setMediaMatches = (matches) => {
    const previous = window.matchMedia;
    window.matchMedia = (query) => ({
        matches: matches(query),
        addListener: () => {},
        removeListener: () => {},
    });
    return () => {
        window.matchMedia = previous;
    };
};

const withPhoneMedia = (fn, reducedMotion = false) => {
    const restore = setMediaMatches(
        (query) => query === PHONE_QUERY || (reducedMotion && query === REDUCED_MOTION_QUERY)
    );
    try {
        fn();
    } finally {
        restore();
    }
};

test('the rendered game field is the chart background', () => {
    const { container } = renderChart('HOME');
    expect(container.querySelector('image').getAttribute('href')).toBe('blob:field');
});

test('the drive bar uses the offense color that stands out on the turf', () => {
    expect(renderChart('HOME').container.querySelector('rect[rx]').getAttribute('fill')).toBe('#ffc425');
    expect(renderChart('AWAY').container.querySelector('rect[rx]').getAttribute('fill')).toBe('#ffffff');
});

test('an away drive runs toward the left end zone', () => {
    const barX = (possession) => Number(renderChart(possession).container.querySelector('rect[rx]').getAttribute('x'));
    expect(barX('AWAY')).toBeGreaterThan(barX('HOME'));
});

const passPlay = { play_id: 2, ball_location: 30, yards: 17, down: 2, yards_to_go: 8, clock: 880, play_call: 'PASS' };
const puntPlay = { play_id: 2, ball_location: 30, yards: 40, down: 4, yards_to_go: 44, clock: 400, play_call: 'PUNT' };

const arcPeak = (lastPlay) => {
    const { container, unmount } = render(
        <DriveFieldChart
            drive={{ possession: 'HOME', outcome: 'Punt', plays: [play, lastPlay] }}
            gameId={7}
            live
            animationSpeed={200}
            {...marks}
        />
    );
    // The arc's peak is its parabola vertex at 50% progress, so by 150 ms of the
    // 200 ms animation the full peak is already drawn. At 200 ms the component
    // completes the animation and clears the polyline, so that is not a valid
    // sampling point for the arc.
    act(() => {
        jest.advanceTimersByTime(150);
    });
    const staticBar = container.querySelector('rect[rx]');
    const barTop = Number(staticBar.getAttribute('y'));
    const points = container.querySelector('polyline').getAttribute('points').trim().split(/\s+/).filter(Boolean);
    unmount();
    expect(points.length).toBeGreaterThan(0);
    const peakY = Math.min(...points.map((point) => Number(point.split(',')[1])));
    return { barTop, peakY };
};

test('animated pass and kick arcs stay inside their row band, with kicks arcing higher than passes', () => {
    jest.useFakeTimers();
    const pass = arcPeak(passPlay);
    const kick = arcPeak(puntPlay);
    jest.useRealTimers();
    expect(pass.peakY).toBeGreaterThanOrEqual(pass.barTop);
    expect(kick.peakY).toBeGreaterThanOrEqual(kick.barTop);
    expect(kick.peakY).toBeLessThan(pass.peakY);
});

const liveDrive = (plays) => ({ possession: 'HOME', outcome: 'Punt', plays });
const liveProps = { gameId: 7, live: true, animationSpeed: 200, ...marks };

test('reduced motion draws the newest play instantly with no animation', () => {
    jest.useFakeTimers();
    const restoreMedia = setMediaMatches((query) => query === REDUCED_MOTION_QUERY);
    try {
        const { container } = render(<DriveFieldChart drive={liveDrive([play, passPlay])} {...liveProps} />);
        const rows = container.querySelectorAll('g');
        expect(rows).toHaveLength(2);
        expect(rows[1].querySelector('rect[rx]')).not.toBeNull();
        expect(rows[1].querySelector('line, polyline')).toBeNull();
        act(() => {
            jest.advanceTimersByTime(100);
        });
        expect(rows[1].querySelector('rect[rx]')).not.toBeNull();
        expect(container.querySelectorAll('line, polyline')).toHaveLength(0);
    } finally {
        restoreMedia();
        jest.useRealTimers();
    }
});

const steppedRun = { play_id: 3, ball_location: 50, yards: 12, down: 1, yards_to_go: 10, clock: 240 };

test("a fast step never draws the old play's animation on the new row", () => {
    jest.useFakeTimers();
    try {
        const { container, rerender } = render(<DriveFieldChart drive={liveDrive([play, passPlay])} {...liveProps} />);
        act(() => {
            jest.advanceTimersByTime(50);
        });
        expect(container.querySelectorAll('polyline')).toHaveLength(1);

        rerender(<DriveFieldChart drive={liveDrive([play, passPlay, steppedRun])} {...liveProps} />);
        expect(container.querySelectorAll('line, polyline')).toHaveLength(0);

        act(() => {
            jest.advanceTimersByTime(100);
        });
        const rows = Array.from(container.querySelectorAll('g'));
        expect(rows).toHaveLength(3);
        const animatedRows = rows.filter((row) => row.querySelector('line, polyline'));
        expect(animatedRows).toEqual([rows[2]]);
        expect(rows[1].querySelector('rect[rx]')).not.toBeNull();
    } finally {
        jest.useRealTimers();
    }
});

const phonePlays = [
    { ...play, actual_result: 'FIRST_DOWN' },
    { ...passPlay, actual_result: 'FIRST_DOWN' },
    { ...steppedRun, actual_result: 'FIRST_DOWN' },
];

const phoneRender = (driveArg, props = {}) =>
    render(<DriveFieldChart drive={driveArg} gameId={7} {...marks} {...props} />);

test('phone layout draws one field with a bar per play and an in-order play list', () => {
    withPhoneMedia(() => {
        const { container } = phoneRender(liveDrive(phonePlays));
        expect(container.querySelectorAll('svg')).toHaveLength(1);
        expect(container.querySelectorAll('svg text')).toHaveLength(0);
        const bars = Array.from(container.querySelectorAll('svg rect[rx]'));
        expect(bars).toHaveLength(3);
        const barYs = bars.map((bar) => Number(bar.getAttribute('y')));
        expect(barYs).toEqual([...barYs].sort((a, b) => a - b));
        const rows = Array.from(container.querySelectorAll('button'));
        expect(rows).toHaveLength(3);
        expect(rows[0].textContent).toBe('10:00 - 1st & 10  Gain of 10 yards, first down');
        expect(rows[1].textContent).toBe('14:40 - 2nd & 8  Pass for 17 yards, first down');
        expect(rows[2].textContent).toBe('4:00 - 1st & 10  Gain of 12 yards, first down');
        rows.forEach((row) => expect(row.querySelector('span[aria-hidden]')).not.toBeNull());
    });
});

test('phone field keeps the desktop geometry at the field image aspect ratio', () => {
    withPhoneMedia(() => {
        const { container } = phoneRender(drive('HOME'));
        const svg = container.querySelector('svg');
        expect(svg.getAttribute('viewBox')).toBe('0 0 800 352');
        expect(svg.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');
        const bar = svg.querySelector('rect[rx]');
        expect(Number(bar.getAttribute('y'))).toBeCloseTo(31.4);
        expect(Number(bar.getAttribute('height'))).toBeCloseTo(19.2);
    });
});

test('tapping a phone list row highlights its bar and tapping again clears it', () => {
    withPhoneMedia(() => {
        const { container } = phoneRender(liveDrive(phonePlays));
        const rows = Array.from(container.querySelectorAll('button'));
        const strokeAt = (index) => container.querySelectorAll('svg rect[rx]')[index].getAttribute('stroke');
        expect(strokeAt(1)).toBe('rgba(0,0,0,0.45)');
        expect(rows[1].getAttribute('aria-pressed')).toBe('false');
        fireEvent.click(rows[1]);
        expect(strokeAt(1)).toBe('#fff');
        expect(rows[1].getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(rows[1]);
        expect(strokeAt(1)).toBe('rgba(0,0,0,0.45)');
        expect(rows[1].getAttribute('aria-pressed')).toBe('false');
    });
});

test('phone layout animates the newest live play on the shared field', () => {
    jest.useFakeTimers();
    try {
        withPhoneMedia(() => {
            const { container } = phoneRender(liveDrive(phonePlays), { live: true, animationSpeed: 200 });
            act(() => {
                jest.advanceTimersByTime(100);
            });
            expect(container.querySelectorAll('svg')).toHaveLength(1);
            expect(container.querySelectorAll('line, polyline')).toHaveLength(1);
            expect(container.querySelector('svg line')).not.toBeNull();
            expect(container.querySelectorAll('svg rect[rx]')).toHaveLength(2);
        });
    } finally {
        jest.useRealTimers();
    }
});

test('phone layout with reduced motion draws the newest play instantly', () => {
    jest.useFakeTimers();
    try {
        withPhoneMedia(() => {
            const { container } = phoneRender(liveDrive(phonePlays), { live: true, animationSpeed: 200 });
            expect(container.querySelectorAll('line, polyline')).toHaveLength(0);
            expect(container.querySelectorAll('svg rect[rx]')).toHaveLength(3);
            act(() => {
                jest.advanceTimersByTime(100);
            });
            expect(container.querySelectorAll('line, polyline')).toHaveLength(0);
            expect(container.querySelectorAll('svg rect[rx]')).toHaveLength(3);
        }, true);
    } finally {
        jest.useRealTimers();
    }
});
