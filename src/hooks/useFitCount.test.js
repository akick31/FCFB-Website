/** @jest-environment jsdom */
import React from 'react';
import { act, render } from '@testing-library/react';
import useFitCount from './useFitCount';

const ROW_HEIGHT = 40;
const FOOTER = 60;
const VIEWPORT = 1000;

// The hook reserves footerHeight() below the content bottom when ownBottom is false.
const maxFitting = Math.floor((VIEWPORT - FOOTER) / ROW_HEIGHT);

class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
}

const Probe = ({ options }) => {
    const [attach, pageSize] = useFitCount({ itemSelector: '.row', ...options });
    return (
        <div ref={attach} data-testid="container">
            {Array.from({ length: pageSize }, (_, i) => (
                <div key={i} className="row" />
            ))}
            <span data-testid="pageSize">{pageSize}</span>
        </div>
    );
};

const stubGeometry = (container) => {
    const rows = container.querySelectorAll('.row').length;
    container.getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        right: 300,
        width: 300,
        bottom: ROW_HEIGHT * rows,
        height: ROW_HEIGHT * rows,
    });
    container.querySelectorAll('.row').forEach((row, i) => {
        row.getBoundingClientRect = () => ({
            top: ROW_HEIGHT * i,
            left: 0,
            right: 120,
            width: 120,
            bottom: ROW_HEIGHT * (i + 1),
            height: ROW_HEIGHT,
        });
    });
};

const remeasure = () => {
    act(() => {
        window.dispatchEvent(new Event('resize'));
    });
};

beforeEach(() => {
    window.innerWidth = 1200;
    window.innerHeight = VIEWPORT;
    globalThis.ResizeObserver = ResizeObserver;
});

test('useFitCount converges to the row count that fits the viewport and holds it', () => {
    const { getByTestId } = render(
        <Probe
            options={{
                rowHeight: ROW_HEIGHT,
                minRows: 1,
                maxRows: 50,
                initialRows: maxFitting + 1,
            }}
        />
    );
    const container = getByTestId('container');

    // The mount-time measure sees zero geometry and over-grows, so an explicit
    // re-measure trims the overflowing count back toward the fitting count.
    stubGeometry(container);
    remeasure();
    let pageSize = Number(getByTestId('pageSize').textContent);
    expect(pageSize).toBeLessThanOrEqual(maxFitting);

    let previous = null;
    for (let i = 0; i < 6 && pageSize !== previous; i += 1) {
        previous = pageSize;
        stubGeometry(container);
        remeasure();
        pageSize = Number(getByTestId('pageSize').textContent);
    }

    expect(pageSize).toBe(maxFitting);
    stubGeometry(container);
    remeasure();
    expect(Number(getByTestId('pageSize').textContent)).toBe(maxFitting);
});

test('useFitCount shrinks no further than minRows when the viewport is too short', () => {
    window.innerHeight = 100;
    const { getByTestId } = render(
        <Probe options={{ rowHeight: ROW_HEIGHT, minRows: 2, maxRows: 50, initialRows: 8 }} />
    );
    const container = getByTestId('container');

    let previous = null;
    let pageSize;
    do {
        previous = pageSize;
        stubGeometry(container);
        remeasure();
        pageSize = Number(getByTestId('pageSize').textContent);
    } while (pageSize !== previous);

    expect(pageSize).toBe(2);
});
