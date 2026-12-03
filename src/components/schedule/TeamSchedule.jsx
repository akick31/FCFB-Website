import React, { useEffect, useMemo, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import Panel from '../ui/Panel';
import TeamMark from '../ui/TeamMark';
import MatchupPreviewDialog from './MatchupPreviewDialog';
import { isUpcomingGame, scheduleIdOf } from './matchupPreview';
import { ensureTeam } from '../../hooks/useTeamsMap';
import { camelOrSnakeField } from '../../utils/fieldHelper';
import { kickoffSummary } from '../../utils/gameSummaries';
import { compact, secondaryButtonSx } from '../../styles/controls';

const markFor = (teamsMap, name) => {
    if (!name) {
        return { name };
    }
    return teamsMap[name] || { name };
};

const REGULAR_SEASON_WEEKS = 12;

const withUnscheduledWeeks = (schedule) => {
    const gamesByWeek = {};
    schedule.forEach((game) => {
        if (game.week != null) {
            gamesByWeek[game.week] = game;
        }
    });
    const regularWeeks = Array.from({ length: REGULAR_SEASON_WEEKS }, (_, index) => index + 1).map(
        (week) => gamesByWeek[week] || { week, unscheduled: true }
    );
    const laterGames = schedule.filter((game) => (game.week || 0) > REGULAR_SEASON_WEEKS);
    return [...regularWeeks, ...laterGames];
};

const TeamSchedule = ({ teamName, schedule, season, teamsMap, loading, subtitle, showSeason = false }) => {
    const rows = useMemo(() => (showSeason ? schedule : withUnscheduledWeeks(schedule)), [schedule, showSeason]);
    const [previewGame, setPreviewGame] = useState(null);
    useEffect(() => {
        if (!loading) {
            ensureTeam(teamName);
            rows.forEach((game) => {
                if (!game.unscheduled) {
                    ensureTeam(game.home_team === teamName ? game.away_team : game.home_team);
                }
            });
        }
    }, [teamName, rows, loading]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Panel
            header={
                <>
                    <TeamMark team={markFor(teamsMap, teamName)} size={22} />
                    {teamName}
                </>
            }
            more={subtitle || `Season ${season}`}
        >
            {rows.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center', color: 'var(--text-muted)' }}>No games scheduled.</Box>
            ) : (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        gridAutoFlow: { md: 'column' },
                        gridTemplateRows: { md: `repeat(${Math.ceil(rows.length / 2)}, auto)` },
                        columnGap: '1px',
                        background: { md: 'var(--line-soft)' },
                        '& > *': { background: 'var(--surface)' },
                    }}
                >
                    {rows.map((game) => {
                        if (game.unscheduled) {
                            return (
                                <Box
                                    key={`unscheduled-${game.week}`}
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: '46px 1fr auto',
                                        alignItems: 'center',
                                        gap: '10px',
                                        px: 1.75,
                                        py: 1,
                                        borderBottom: '1px solid var(--line-soft)',
                                        fontSize: '0.82rem',
                                    }}
                                >
                                    <Box
                                        sx={{ color: 'var(--text-dim)', fontWeight: 800, fontSize: '0.66rem' }}
                                    >{`WK ${game.week}`}</Box>
                                    <Box sx={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>Unscheduled</Box>
                                    <Box sx={{ fontWeight: 800, fontFamily: 'var(--cond)', color: 'var(--text-dim)' }}>
                                        -
                                    </Box>
                                </Box>
                            );
                        }
                        const isHome = game.home_team === teamName;
                        const opponent = isHome ? game.away_team : game.home_team;
                        const us = isHome ? game.home_score : game.away_score;
                        const them = isHome ? game.away_score : game.home_score;
                        const win = us > them;
                        const isNeutralSite = Boolean(camelOrSnakeField(game, 'neutralSite', 'neutral_site'));
                        const venue = game.venue;
                        const kickoff = kickoffSummary(game);
                        return (
                            <Box
                                key={game.game_id || game.id}
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: `${showSeason ? 68 : 46}px 1fr auto`,
                                    alignItems: 'center',
                                    gap: '10px',
                                    px: 1.75,
                                    py: 1,
                                    borderBottom: '1px solid var(--line-soft)',
                                    fontSize: '0.82rem',
                                }}
                            >
                                <Box sx={{ color: 'var(--text-dim)', fontWeight: 800, fontSize: '0.66rem' }}>
                                    {showSeason ? `S${game.season} Wk ${game.week}` : `WK ${game.week}`}
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                                    <Box
                                        component={game.game_id ? Link : 'div'}
                                        to={game.game_id ? `/game-details/${game.game_id}` : undefined}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontWeight: 600,
                                            cursor: game.game_id ? 'pointer' : 'default',
                                            minWidth: 0,
                                            textDecoration: 'none',
                                            color: 'inherit',
                                        }}
                                    >
                                        <Box component="span" sx={{ color: 'var(--text-dim)' }}>
                                            {isHome ? 'vs' : 'at'}
                                        </Box>
                                        <TeamMark team={markFor(teamsMap, opponent)} size={20} />
                                        <Box
                                            component="span"
                                            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                        >
                                            {opponent}
                                            {isNeutralSite && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        color: 'var(--text-dim)',
                                                        fontWeight: 400,
                                                        fontStyle: 'italic',
                                                    }}
                                                >
                                                    {venue ? ` (Neutral site at ${venue})` : ' (Neutral site)'}
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>
                                    {kickoff && (
                                        <Box
                                            component="span"
                                            sx={{ color: 'var(--text-dim)', fontSize: '0.7rem', whiteSpace: 'nowrap' }}
                                        >
                                            {kickoff}
                                        </Box>
                                    )}
                                </Box>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'flex-end',
                                        gap: '8px',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            fontWeight: 800,
                                            fontFamily: 'var(--cond)',
                                            color: game.finished
                                                ? win
                                                    ? 'var(--field)'
                                                    : 'var(--live)'
                                                : 'var(--text-dim)',
                                        }}
                                    >
                                        {game.finished ? `${win ? 'W' : 'L'} ${us}-${them}` : '-'}
                                    </Box>
                                    {isUpcomingGame(game) && (
                                        <Box
                                            component="button"
                                            type="button"
                                            onClick={() => setPreviewGame(game)}
                                            title="Preview the matchup"
                                            sx={compact(secondaryButtonSx)}
                                        >
                                            Preview
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            )}
            <MatchupPreviewDialog
                open={Boolean(previewGame)}
                scheduleId={previewGame ? scheduleIdOf(previewGame) : null}
                onClose={() => setPreviewGame(null)}
            />
        </Panel>
    );
};

TeamSchedule.propTypes = {
    teamName: PropTypes.string,
    schedule: PropTypes.array.isRequired,
    season: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    teamsMap: PropTypes.object.isRequired,
    loading: PropTypes.bool,
    subtitle: PropTypes.string,
    showSeason: PropTypes.bool,
};

export default TeamSchedule;
