import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Box,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from '@mui/material';
import PropTypes from 'prop-types';
import SelectPill from '../ui/SelectPill';
import TeamMark from '../ui/TeamMark';
import { getTimeSlotPreview, assignTimeSlots } from '../../api/timeSlotApi';
import { getCurrentWeek } from '../../api/seasonApi';
import { groupKickoffs, changedFields, countChangedGames, tvChannelLabel } from '../../utils/timeSlotPlanner';
import { weekLabel } from '../../utils/formatText';
import { primaryButtonSx, secondaryButtonSx } from '../../styles/controls';

const WEEK_OPTIONS = Array.from({ length: 18 }, (_, i) => i + 1);

const weekNumber = (raw) =>
    typeof raw === 'number' ? raw : (raw?.week ?? raw?.current_week ?? raw?.currentWeek ?? null);

const KickoffPlannerGameRow = ({ row }) => {
    const changes = changedFields(row);
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' },
                alignItems: 'center',
                gap: '8px',
                px: '12px',
                py: '7px',
                background: 'var(--surface)',
                border: '1px solid var(--line-soft)',
                borderRadius: 'var(--r-sm)',
            }}
        >
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                <TeamMark team={{ name: row.away_team }} size={20} />
                <Box
                    sx={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        minWidth: 0,
                    }}
                >
                    {row.away_team}
                </Box>
                <Box sx={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>@</Box>
                <TeamMark team={{ name: row.home_team }} size={20} />
                <Box
                    sx={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        minWidth: 0,
                    }}
                >
                    {row.home_team}
                </Box>
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                    minWidth: 0,
                }}
            >
                {changes.length > 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1px',
                            alignItems: { xs: 'flex-start', sm: 'flex-end' },
                        }}
                    >
                        {changes.map((change) => (
                            <Box
                                key={change.field}
                                sx={{ fontSize: '0.68rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}
                            >
                                {change.label}
                            </Box>
                        ))}
                    </Box>
                )}
                {tvChannelLabel(row.tv_channel) && (
                    <Box
                        sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
                    >
                        {tvChannelLabel(row.tv_channel)}
                    </Box>
                )}
            </Box>
        </Box>
    );
};

KickoffPlannerGameRow.propTypes = {
    row: PropTypes.shape({
        schedule_id: PropTypes.number,
        home_team: PropTypes.string,
        away_team: PropTypes.string,
        tv_channel: PropTypes.string,
    }).isRequired,
};

const KickoffPlannerTab = ({ season, onShowSnackbar }) => {
    const [week, setWeek] = useState(null);
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [assigning, setAssigning] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const requestRef = useRef(0);

    useEffect(() => {
        let active = true;
        getCurrentWeek()
            .then((raw) => {
                if (active) {
                    setWeek((current) => current ?? weekNumber(raw));
                }
            })
            .catch((err) => {
                console.warn('Kickoff planner: failed to load the current week:', err);
            });
        return () => {
            active = false;
        };
    }, []);

    const loadPreview = useCallback(async (targetSeason, targetWeek) => {
        const request = ++requestRef.current;
        setLoading(true);
        setError(null);
        try {
            const data = await getTimeSlotPreview(targetSeason, targetWeek);
            if (request !== requestRef.current) {
                return;
            }
            setRows(data || []);
        } catch (err) {
            if (request !== requestRef.current) {
                return;
            }
            setRows([]);
            setError(err.message);
        } finally {
            if (request === requestRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        if (season == null || week == null) {
            return;
        }
        loadPreview(season, week);
    }, [season, week, loadPreview]);

    const changedCount = countChangedGames(rows);

    const runAssign = async () => {
        setAssigning(true);
        try {
            await assignTimeSlots(season, week);
            await loadPreview(season, week);
            onShowSnackbar(`Kickoff times assigned for Week ${week}`);
        } catch (err) {
            onShowSnackbar(`Failed to assign kickoff times: ${err.message}`, 'error');
        } finally {
            setAssigning(false);
        }
    };

    const handleAssignClick = () => {
        if (changedCount > 0) {
            setConfirmOpen(true);
        } else {
            runAssign();
        }
    };

    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px',
                    p: '10px 12px',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--r-md, 10px)',
                    background: 'var(--surface)',
                    mb: '8px',
                }}
            >
                <SelectPill
                    label="Week"
                    value={week ?? ''}
                    onChange={(value) => setWeek(value === '' ? null : Number(value))}
                    options={WEEK_OPTIONS.map((w) => ({ value: w, label: weekLabel(w) }))}
                    sx={{ height: '38px', minWidth: '150px' }}
                />
                <Box sx={{ flex: 1 }} />
                {rows.length > 0 && (
                    <Box sx={{ fontSize: '0.74rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {rows.length} games{changedCount > 0 ? `, ${changedCount} would change` : ''}
                    </Box>
                )}
                <Box
                    component="button"
                    type="button"
                    onClick={handleAssignClick}
                    disabled={loading || assigning || error != null || rows.length === 0}
                    sx={primaryButtonSx}
                >
                    {assigning ? 'Assigning...' : 'Assign kickoff times'}
                </Box>
            </Box>

            {loading ? (
                <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress size={40} />
                </Box>
            ) : error ? (
                <Alert
                    severity="error"
                    action={
                        <Box
                            component="button"
                            type="button"
                            onClick={() => loadPreview(season, week)}
                            sx={{ ...secondaryButtonSx, height: '30px', px: '10px', fontSize: '0.76rem' }}
                        >
                            Retry
                        </Box>
                    }
                >
                    {error}
                </Alert>
            ) : rows.length === 0 ? (
                <Box sx={{ py: 8, textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                    No games scheduled for this week
                </Box>
            ) : (
                groupKickoffs(rows).map((section, index) => (
                    <Box key={section.label}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                mt: index === 0 ? 0 : '14px',
                                mb: '6px',
                            }}
                        >
                            <Box
                                sx={{
                                    fontSize: '0.72rem',
                                    fontWeight: 800,
                                    color: 'var(--text-muted)',
                                    letterSpacing: '0.05em',
                                    textTransform: 'uppercase',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {section.label}
                            </Box>
                            <Box sx={{ flex: 1, borderBottom: '1px solid var(--line-soft)' }} />
                            <Box sx={{ fontSize: '0.68rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                                {section.games.length} {section.games.length === 1 ? 'game' : 'games'}
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {section.games.map((row) => (
                                <KickoffPlannerGameRow key={row.schedule_id} row={row} />
                            ))}
                        </Box>
                    </Box>
                ))
            )}

            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Assign kickoff times?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Week {week}: {changedCount} of {rows.length} games would change from their saved day, time or TV
                        channel.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Box component="button" type="button" sx={secondaryButtonSx} onClick={() => setConfirmOpen(false)}>
                        Cancel
                    </Box>
                    <Box
                        component="button"
                        type="button"
                        sx={{ ...primaryButtonSx, opacity: assigning ? 0.6 : 1 }}
                        disabled={assigning}
                        onClick={() => {
                            setConfirmOpen(false);
                            runAssign();
                        }}
                    >
                        Assign
                    </Box>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

KickoffPlannerTab.propTypes = {
    season: PropTypes.number,
    onShowSnackbar: PropTypes.func.isRequired,
};

export default KickoffPlannerTab;
