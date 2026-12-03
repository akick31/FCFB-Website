import React, { useEffect, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import PropTypes from 'prop-types';
import { useGameField } from '../../../hooks/useGameField';
import { pickMatchupColors } from '../../../utils/chartColor';
import { playMoveKind } from '../../../utils/driveChart';
import { ordinalDown, formatDownDistanceSpot, describePlay } from '../../../utils/formatPlay';
import { formatClock } from '../../../utils/gameDetail';

const FIELD_TOP_BAND = 26;
const MAX_ROW_HEIGHT = 30;
const MIN_ROW_HEIGHT = 22;
const TEXT_BASELINE = 0.42;
const BAR_TOP = 0.56;
const BAR_SHARE = 0.32;
const PHONE_BAR_SHARE = BAR_SHARE * 2;
const MIN_FONT_SIZE = 9;
const FONT_SHARE = 0.34;
const PAD_BOTTOM = 6;
const MIN_ROW_COUNT = 10;
const BORDER_WIDTH = 3;
const BASE_WIDTH = 800;
const FALLBACK_TURF = '#1a5c2a';
const ROW_TEXT_WIDTH_FACTOR = 0.54;
const TEXT_HALO = { stroke: 'rgba(0,0,0,0.55)', strokeWidth: 3, paintOrder: 'stroke', strokeLinejoin: 'round' };

const PHONE_QUERY = '(max-width:599.95px)';

const fitRowTextX = (desiredX, text, fontSize, width) => {
    const estimatedWidth = text.length * fontSize * ROW_TEXT_WIDTH_FACTOR;
    return Math.min(desiredX, width - BORDER_WIDTH - estimatedWidth);
};

// Arc peak is yMid - lift/2; these lifts keep it at or below barY,
// the top of the row's bar band, so the arc never covers the label.
const renderAnimatedMove = (x1, x2, yMid, barHeight, kind, progress, barColor) => {
    if (kind !== 'run') {
        const lift = kind === 'kick' ? barHeight : barHeight * 0.75;
        const midX = (x1 + x2) / 2;
        const steps = 24;
        const n = Math.max(1, Math.round(steps * progress));
        const points = [];
        for (let i = 0; i <= n; i += 1) {
            const s = i / steps;
            const u = 1 - s;
            const px = u * u * x1 + 2 * u * s * midX + s * s * x2;
            const py = u * u * yMid + 2 * u * s * (yMid - lift) + s * s * yMid;
            points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
        }
        return (
            <polyline
                points={points.join(' ')}
                fill="none"
                stroke={barColor}
                strokeWidth={barHeight}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        );
    }
    const endX = x1 + (x2 - x1) * progress;
    return (
        <line x1={x1} y1={yMid} x2={endX} y2={yMid} stroke={barColor} strokeWidth={barHeight} strokeLinecap="round" />
    );
};

const DriveFieldChart = ({ drive = null, gameId = null, homeMark, awayMark, live = false, animationSpeed = 1000 }) => {
    const field = useGameField(gameId);
    const phone = useMediaQuery(PHONE_QUERY);
    const [hoverIndex, setHoverIndex] = useState(null);
    const newestPlay = live && drive ? (drive.plays[drive.plays.length - 1] ?? null) : null;
    const [animation, setAnimation] = useState(null);

    useEffect(() => {
        const reduceMotion =
            typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!live || !newestPlay || reduceMotion) {
            setAnimation(null);
            return undefined;
        }
        const duration = Math.max(200, animationSpeed);
        const startedAt = performance.now();
        let raf = 0;
        const tick = (now) => {
            const t = Math.min(1, (now - startedAt) / duration);
            if (t < 1) {
                setAnimation({ playId: newestPlay.play_id, progress: t });
                raf = requestAnimationFrame(tick);
            } else {
                setAnimation(null);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [live, newestPlay, animationSpeed]);

    if (!drive || drive.plays.length === 0) {
        return null;
    }

    const homeTeam = homeMark?.name;
    const awayTeam = awayMark?.name;
    const offenseIsHome = drive.possession === 'HOME';

    const rowCount = Math.max(drive.plays.length, MIN_ROW_COUNT);
    const naturalHeight = field ? (field.height * BASE_WIDTH) / field.width : null;
    const fittedRowHeight = naturalHeight ? (naturalHeight - FIELD_TOP_BAND - PAD_BOTTOM) / rowCount : MAX_ROW_HEIGHT;
    const rowHeight = Math.min(MAX_ROW_HEIGHT, Math.max(MIN_ROW_HEIGHT, fittedRowHeight));
    const fontSize = Math.max(MIN_FONT_SIZE, rowHeight * FONT_SHARE);
    const neededHeight = FIELD_TOP_BAND + rowCount * rowHeight + PAD_BOTTOM;
    const zoom = field ? Math.max(1, neededHeight / naturalHeight) : 1;
    const width = BASE_WIDTH * zoom;
    const H = field ? naturalHeight * zoom : neededHeight;
    const imageScale = field ? width / field.width : 1;
    const endZoneWidth = field ? field.margin * imageScale : 0;
    const fieldSpan = width - 2 * endZoneWidth;
    const fieldX = (abs) => endZoneWidth + ((offenseIsHome ? abs : 100 - abs) / 100) * fieldSpan;

    const { home: homeColor, away: awayColor } = pickMatchupColors(homeMark, awayMark, FALLBACK_TURF);
    const driveColor = offenseIsHome ? homeColor : awayColor;
    const isTouchdownDrive = drive.outcome.startsWith('Touchdown');

    const rows = drive.plays.map((play, index) => {
        const startAbs = play.ball_location;
        const endAbs = Math.max(0, Math.min(100, play.ball_location + (play.yards || 0)));
        const rowTop = FIELD_TOP_BAND + index * rowHeight;
        const x1 = fieldX(startAbs);
        const x2 = fieldX(endAbs);
        const isLast = index === drive.plays.length - 1;
        const isScore =
            isLast && (live ? String(play.actual_result || '').toUpperCase() === 'TOUCHDOWN' : isTouchdownDrive);
        const clockText = formatClock(play.clock);
        const downDistanceText = play.down ? `${ordinalDown(play.down)} & ${play.yards_to_go}` : '';
        const barHeight = phone ? rowHeight * PHONE_BAR_SHARE : rowHeight * BAR_SHARE;
        const barY = phone ? rowTop + (rowHeight - barHeight) / 2 : rowTop + rowHeight * BAR_TOP;
        return {
            play,
            startAbs,
            endAbs,
            barY,
            barHeight,
            textY: rowTop + rowHeight * TEXT_BASELINE,
            x1,
            x2,
            barX: Math.min(x1, x2),
            isLast,
            barColor: isScore ? '#5fd97a' : driveColor,
            label: [clockText, downDistanceText].filter(Boolean).join(' - '),
            resultText: describePlay(play, { homeName: homeTeam, awayTeam: awayTeam }),
        };
    });

    const hoverRow = hoverIndex != null ? rows[hoverIndex] : null;

    const renderBar = (row, index) => {
        if (row.isLast && animation && animation.playId === row.play.play_id) {
            return renderAnimatedMove(
                row.x1,
                row.x2,
                row.barY + row.barHeight / 2,
                row.barHeight,
                playMoveKind(row.play),
                animation.progress,
                row.barColor
            );
        }
        const hovered = hoverIndex === index;
        return (
            <rect
                x={row.barX}
                y={row.barY}
                width={Math.max(3, Math.abs(row.x2 - row.x1))}
                height={row.barHeight}
                rx={3}
                fill={row.barColor}
                stroke={hovered ? '#fff' : 'rgba(0,0,0,0.45)'}
                strokeWidth="1.5"
                opacity={hovered ? 1 : 0.92}
            />
        );
    };

    const toggleRowHighlight = (index) => setHoverIndex((prev) => (prev === index ? null : index));

    if (phone) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Box
                    component="svg"
                    viewBox={`0 0 ${width} ${H}`}
                    preserveAspectRatio="xMidYMid meet"
                    sx={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                        background: FALLBACK_TURF,
                        borderRadius: 'var(--r-sm)',
                    }}
                >
                    {field && (
                        <image href={field.url} x={0} y={0} width={width} height={H} preserveAspectRatio="none" />
                    )}
                    <rect
                        x={BORDER_WIDTH / 2}
                        y={BORDER_WIDTH / 2}
                        width={width - BORDER_WIDTH}
                        height={H - BORDER_WIDTH}
                        fill="none"
                        stroke={driveColor}
                        strokeWidth={BORDER_WIDTH}
                    />
                    {rows.map((row, index) => (
                        <g key={row.play.play_id}>{renderBar(row, index)}</g>
                    ))}
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {rows.map((row, index) => (
                        <Box
                            key={row.play.play_id}
                            component="button"
                            type="button"
                            onClick={() => toggleRowHighlight(index)}
                            aria-pressed={hoverIndex === index}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                width: '100%',
                                px: '8px',
                                py: '7px',
                                boxSizing: 'border-box',
                                border: '1px solid transparent',
                                borderRadius: 'var(--r-sm)',
                                background: hoverIndex === index ? 'var(--surface-2)' : 'transparent',
                                color: row.isScore ? '#5fd97a' : 'var(--text)',
                                font: 'inherit',
                                fontSize: '0.9375rem',
                                lineHeight: 1.4,
                                textAlign: 'left',
                                cursor: 'pointer',
                                '&:focus-visible': { outline: '2px solid var(--brand)', outlineOffset: '1px' },
                            }}
                        >
                            <Box
                                component="span"
                                aria-hidden
                                sx={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '2px',
                                    background: row.barColor,
                                    flexShrink: 0,
                                }}
                            />
                            <Box component="span">
                                <Box component="span" sx={{ fontWeight: 800 }}>
                                    {row.label}
                                </Box>
                                {`  ${row.resultText}`}
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ position: 'relative' }}>
            <Box
                component="svg"
                viewBox={`0 0 ${width} ${H}`}
                preserveAspectRatio="none"
                sx={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    background: FALLBACK_TURF,
                    borderRadius: 'var(--r-sm)',
                }}
            >
                {field && <image href={field.url} x={0} y={0} width={width} height={H} preserveAspectRatio="none" />}
                <rect
                    x={BORDER_WIDTH / 2}
                    y={BORDER_WIDTH / 2}
                    width={width - BORDER_WIDTH}
                    height={H - BORDER_WIDTH}
                    fill="none"
                    stroke={driveColor}
                    strokeWidth={BORDER_WIDTH}
                />
                {rows.map((row, index) => (
                    <g
                        key={row.play.play_id}
                        onMouseEnter={() => setHoverIndex(index)}
                        onMouseLeave={() => setHoverIndex((prev) => (prev === index ? null : prev))}
                        style={{ cursor: 'pointer' }}
                    >
                        <text
                            x={fitRowTextX(row.barX, `${row.label}  ${row.resultText}`, fontSize, width)}
                            y={row.textY}
                            fontSize={fontSize}
                            fontWeight="700"
                            fill={row.isScore ? '#5fd97a' : 'rgba(255,255,255,0.95)'}
                            {...TEXT_HALO}
                        >
                            <tspan fontWeight="800">{row.label}</tspan>
                            {`  ${row.resultText}`}
                        </text>
                        {renderBar(row, index)}
                    </g>
                ))}
            </Box>
            {hoverRow && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: `${((FIELD_TOP_BAND + hoverIndex * rowHeight) / H) * 100}%`,
                        left: `${(Math.min(fieldX(hoverRow.startAbs), fieldX(hoverRow.endAbs)) / width) * 100}%`,
                        transform: 'translateY(-100%)',
                        background: 'var(--surface-2)',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--r-sm)',
                        px: 1,
                        py: 0.75,
                        fontSize: '0.68rem',
                        lineHeight: 1.4,
                        color: 'var(--text)',
                        boxShadow: 'var(--shadow)',
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none',
                        zIndex: 1,
                    }}
                >
                    <Box component="b">{formatDownDistanceSpot(hoverRow.play, homeTeam, awayTeam)}</Box>
                    <br />
                    {describePlay(hoverRow.play, { homeName: homeTeam, awayName: awayTeam })}
                </Box>
            )}
        </Box>
    );
};

DriveFieldChart.propTypes = {
    drive: PropTypes.shape({
        possession: PropTypes.string,
        outcome: PropTypes.string,
        plays: PropTypes.array,
    }),
    gameId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    homeMark: PropTypes.object,
    awayMark: PropTypes.object,
    live: PropTypes.bool,
    animationSpeed: PropTypes.number,
};

export default DriveFieldChart;
