import React, { useEffect, useMemo, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import Panel from '../ui/Panel';
import SectionTitle from '../ui/SectionTitle';
import StatusPill from '../ui/StatusPill';
import TeamMark from '../ui/TeamMark';
import ConferenceMark from '../ui/ConferenceMark';
import PlayoffBracket from './PlayoffBracket';
import MatchupPreviewDialog from './MatchupPreviewDialog';
import { isUpcomingGame, scheduleIdOf } from './matchupPreview';
import { conferenceLabel } from '../../hooks/useConferencesMap';
import { ensureTeam } from '../../hooks/useTeamsMap';
import { compact, secondaryButtonSx } from '../../styles/controls';
import { kickoffSummary } from '../../utils/gameSummaries';

const PostseasonRow = ({ game, label, teamsMap, onPreview }) => {
    useEffect(() => {
        ensureTeam(game.home_team);
        ensureTeam(game.away_team);
    }, [game.home_team, game.away_team]);

    const homeWin = game.home_score > game.away_score;
    const markFor = (name) => {
        if (!name) {
            return { name };
        }
        return teamsMap[name] || { name };
    };
    const side = (name, score, isWinner) => (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.84rem',
                color: game.finished && !isWinner ? 'var(--text-dim)' : 'var(--text)',
            }}
        >
            <TeamMark team={markFor(name)} size={20} />
            <Box
                component="span"
                sx={{ fontWeight: 700, width: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
                {name}
            </Box>
            <Box
                component="span"
                sx={{ fontFamily: 'var(--cond)', fontWeight: 800, fontSize: '1.05rem', width: 28, textAlign: 'right' }}
            >
                {game.finished ? score : ''}
            </Box>
        </Box>
    );
    const upcoming = isUpcomingGame(game);
    const kickoff = kickoffSummary(game);
    return (
        <Box
            component={game.game_id ? Link : 'div'}
            to={game.game_id ? `/game-details/${game.game_id}` : undefined}
            sx={{
                display: 'grid',
                gridTemplateColumns: '1fr auto auto',
                gap: '14px',
                alignItems: 'center',
                px: 1.75,
                py: 1.1,
                borderBottom: '1px solid var(--line-soft)',
                cursor: game.game_id ? 'pointer' : 'default',
                textDecoration: 'none',
                color: 'inherit',
                '&:hover': { background: 'var(--surface-2)' },
                '&:last-of-type': { borderBottom: 'none' },
                '&:focus-visible': { outline: '2px solid var(--brand)', outlineOffset: '-2px' },
            }}
        >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                {side(game.away_team, game.away_score, game.away_score > game.home_score)}
                {side(game.home_team, game.home_score, homeWin)}
                {kickoff && (
                    <Box component="span" sx={{ color: 'var(--text-dim)', fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                        {kickoff}
                    </Box>
                )}
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: 'var(--text-dim)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                }}
            >
                {label}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <StatusPill variant={game.finished ? 'final' : 'ghost'}>
                    {game.finished ? 'Final' : 'Upcoming'}
                </StatusPill>
                {upcoming && (
                    <Box
                        component="button"
                        type="button"
                        onClick={() => onPreview?.(game)}
                        title="Preview the matchup"
                        sx={compact(secondaryButtonSx)}
                    >
                        Preview
                    </Box>
                )}
            </Box>
        </Box>
    );
};

PostseasonRow.propTypes = {
    game: PropTypes.object.isRequired,
    label: PropTypes.node,
    teamsMap: PropTypes.object.isRequired,
    onPreview: PropTypes.func,
};

const bowlLabel = (game) => (
    <>
        {game.postseason_game_logo && (
            <img src={game.postseason_game_logo} alt="" style={{ height: 20, width: 'auto', objectFit: 'contain' }} />
        )}
        {game.postseason_game_name || 'Bowl'}
    </>
);

const PostseasonView = ({ postseasonSchedule, teamsMap, loading }) => {
    const [previewGame, setPreviewGame] = useState(null);
    const { rounds, conferenceChampionships, bowls, playoffField } = useMemo(() => {
        const roundMap = {};
        const ccg = [];
        const bowlGames = [];
        let maxSeed = 0;
        for (const game of postseasonSchedule) {
            if (game.playoff_round != null) {
                if (!roundMap[game.playoff_round]) {
                    roundMap[game.playoff_round] = [];
                }
                roundMap[game.playoff_round].push(game);
                maxSeed = Math.max(maxSeed, game.playoff_home_seed || 0, game.playoff_away_seed || 0);
            } else if (game.game_type === 'CONFERENCE_CHAMPIONSHIP') {
                ccg.push(game);
            } else if (game.game_type === 'BOWL') {
                bowlGames.push(game);
            }
        }
        return { rounds: roundMap, conferenceChampionships: ccg, bowls: bowlGames, playoffField: maxSeed };
    }, [postseasonSchedule]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {Object.keys(rounds).length > 0 && (
                <>
                    <SectionTitle title="Playoff bracket" note={playoffField ? `${playoffField}-team field` : null} />
                    <PlayoffBracket rounds={rounds} teamsMap={teamsMap} />
                </>
            )}

            {bowls.length > 0 && (
                <>
                    <SectionTitle title="Bowls" note={`${bowls.length} games`} />
                    <Panel>
                        {bowls.map((game) => (
                            <PostseasonRow
                                key={game.game_id || game.id}
                                game={game}
                                teamsMap={teamsMap}
                                label={bowlLabel(game)}
                                onPreview={setPreviewGame}
                            />
                        ))}
                    </Panel>
                </>
            )}

            {conferenceChampionships.length > 0 && (
                <>
                    <SectionTitle title="Conference championships" />
                    <Panel>
                        {conferenceChampionships.map((game) => {
                            const conference = teamsMap[game.home_team]?.conference;
                            return (
                                <PostseasonRow
                                    key={game.game_id || game.id}
                                    game={game}
                                    teamsMap={teamsMap}
                                    onPreview={setPreviewGame}
                                    label={
                                        <>
                                            <ConferenceMark conference={conference} size={18} />
                                            {conference
                                                ? `${conferenceLabel(conference)} Championship`
                                                : 'Conference Championship'}
                                        </>
                                    }
                                />
                            );
                        })}
                    </Panel>
                </>
            )}
            <MatchupPreviewDialog
                open={Boolean(previewGame)}
                scheduleId={previewGame ? scheduleIdOf(previewGame) : null}
                onClose={() => setPreviewGame(null)}
            />
        </Box>
    );
};

PostseasonView.propTypes = {
    postseasonSchedule: PropTypes.array.isRequired,
    teamsMap: PropTypes.object.isRequired,
    loading: PropTypes.bool,
};

export default PostseasonView;
