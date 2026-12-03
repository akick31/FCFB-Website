import React, { useEffect, useRef, useState } from 'react';
import { Box, Alert, CircularProgress } from '@mui/material';
import PropTypes from 'prop-types';
import { useParams, useNavigate } from 'react-router-dom';
import PageWrap from '../../components/layout/PageWrap';
import BackButton from '../../components/ui/BackButton';
import PageTabs from '../../components/ui/PageTabs';
import AppearanceHeader from '../../components/appearance/editor/AppearanceHeader';
import AppearanceEditor from '../../components/team/appearance/AppearanceEditor';
import GameStadiumPanel from '../../components/stadium/GameStadiumPanel';
import { TEAM_FIELD_SECTIONS } from '../../components/team/appearance/appearanceSections';
import { getGameById } from '../../api/gameApi';
import { getTeamColors } from '../../api/teamAppearanceApi';
import { getGameField, updateGameField } from '../../api/fieldAppearanceApi';
import { checkIfUserIsAdmin } from '../../utils/utils';

const GAME_TABS = [
    { value: 'field', label: 'Field' },
    { value: 'stadium', label: 'Stadium' },
];

const GameAppearance = () => {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const isAdmin = checkIfUserIsAdmin();
    const [game, setGame] = useState(null);
    const [field, setField] = useState(null);
    const [colors, setColors] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tab, setTab] = useState('field');
    const loadScopeRef = useRef(null);

    useEffect(() => {
        const scope = { active: true };
        loadScopeRef.current = scope;
        setLoading(true);
        setError(null);
        setGame(null);
        setField(null);
        setColors(null);
        getGameById(gameId)
            .then((loadedGame) => {
                if (!scope.active) {
                    return null;
                }
                setGame(loadedGame);
                return Promise.all([getGameField(gameId), getTeamColors(loadedGame.home_team).catch(() => null)]);
            })
            .then((loaded) => {
                if (!scope.active || !loaded) {
                    return;
                }
                setField(loaded[0]);
                setColors(loaded[1]);
            })
            .catch((err) => {
                if (scope.active) {
                    setError(err.message || 'Failed to load game appearance');
                }
            })
            .finally(() => {
                if (scope.active) {
                    setLoading(false);
                }
            });
        return () => {
            scope.active = false;
        };
    }, [gameId]);

    if (loading) {
        return (
            <PageWrap>
                <Box sx={{ display: 'flex', justifyContent: 'center', p: '40px' }}>
                    <CircularProgress />
                </Box>
            </PageWrap>
        );
    }
    if (error || !game) {
        return (
            <PageWrap>
                <BackButton onBack={() => navigate(-1)} />
                <Alert severity="error">{error || 'Game not found.'}</Alert>
            </PageWrap>
        );
    }

    const isFinal = game.game_status === 'FINAL';
    const canEdit = isAdmin && !isFinal;

    return (
        <PageWrap>
            <AppearanceHeader
                onBack={() => navigate(`/game-details/${gameId}`)}
                title={`${game.away_team} at ${game.home_team}`}
                subtitle="Game appearance"
            />
            <PageTabs value={tab} onChange={setTab} options={GAME_TABS} ariaLabel="Game appearance section" />
            {isFinal && (
                <Alert severity="info" sx={{ mb: '10px', py: 0 }}>
                    This game is final. Its field is frozen and can no longer be changed.
                </Alert>
            )}
            {!isAdmin && (
                <Alert severity="info" sx={{ mb: '10px', py: 0 }}>
                    Only admins or commissioners can change a game&apos;s field.
                </Alert>
            )}
            <Box sx={{ display: tab === 'stadium' ? 'block' : 'none' }}>
                <GameStadiumPanel
                    gameId={gameId}
                    venue={game.venue}
                    homeTeam={game.home_team}
                    awayTeam={game.away_team}
                    canEdit={canEdit}
                    onChanged={(venue) => setGame((current) => ({ ...current, venue }))}
                />
            </Box>
            {field && (
                <Box sx={{ display: tab === 'field' ? 'block' : 'none' }}>
                    <AppearanceEditor
                        team={game.home_team}
                        view="FIELD"
                        half="field"
                        sections={TEAM_FIELD_SECTIONS}
                        source={field}
                        teamColors={colors}
                        wallTextDefault={game.home_team}
                        canEdit={canEdit}
                        onSave={async (payload) => {
                            const scope = loadScopeRef.current;
                            const savedField = await updateGameField(gameId, payload);
                            if (scope.active) {
                                setField(savedField);
                            }
                            return savedField;
                        }}
                    />
                </Box>
            )}
        </PageWrap>
    );
};

GameAppearance.propTypes = { user: PropTypes.object };

export default GameAppearance;
