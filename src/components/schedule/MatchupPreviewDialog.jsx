import React, { useEffect, useState } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import PropTypes from 'prop-types';
import EditDialog from '../ui/EditDialog';
import { getMatchupPreview, releaseMatchupPreview } from '../../api/stadiumApi';

const VIEW_ALTS = {
    FIELD: 'Overhead field preview',
    KICK: 'Stadium view from the kicker',
};

const MatchupPreviewPane = ({ scheduleId, view, label }) => {
    const [state, setState] = useState({ status: 'loading' });

    useEffect(() => {
        let active = true;
        setState({ status: 'loading' });
        getMatchupPreview(scheduleId, view)
            .then((loaded) => {
                if (!active) {
                    return;
                }
                setState({ status: 'done', ...loaded });
            })
            .catch((error) => {
                if (active) {
                    setState({ status: 'error', message: error.message || 'Preview unavailable' });
                }
            });
        return () => {
            active = false;
        };
    }, [scheduleId, view]);

    return (
        <Box sx={{ flex: '1 1 auto', display: 'flex', minHeight: 140 }}>
            {state.status === 'error' ? (
                <Alert severity="error" sx={{ margin: 'auto' }}>
                    {state.message}
                </Alert>
            ) : state.status === 'loading' ? (
                <Box
                    sx={{
                        margin: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        color: 'var(--text-dim)',
                        fontSize: '0.82rem',
                    }}
                >
                    <CircularProgress size={20} />
                    Loading {label}…
                </Box>
            ) : (
                <Box
                    component="img"
                    src={state.url}
                    alt={VIEW_ALTS[view]}
                    sx={{
                        margin: 'auto',
                        maxWidth: '100%',
                        maxHeight: 'calc(100vh - 250px)',
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--r-sm)',
                    }}
                />
            )}
        </Box>
    );
};

MatchupPreviewPane.propTypes = {
    scheduleId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    view: PropTypes.oneOf(['FIELD', 'KICK']).isRequired,
    label: PropTypes.string.isRequired,
};

const MatchupPreviewDialog = ({ open, scheduleId, onClose, title = 'Matchup preview' }) => {
    useEffect(() => {
        if (!open || scheduleId == null) {
            return;
        }
        return () => {
            releaseMatchupPreview(scheduleId, 'FIELD');
            releaseMatchupPreview(scheduleId, 'KICK');
        };
    }, [open, scheduleId]);

    const tabs = [
        {
            value: 'FIELD',
            label: 'Field',
            content: <MatchupPreviewPane scheduleId={scheduleId} view="FIELD" label="field" />,
        },
        {
            value: 'KICK',
            label: 'Stadium',
            content: <MatchupPreviewPane scheduleId={scheduleId} view="KICK" label="stadium view" />,
        },
    ];

    return <EditDialog open={open} title={title} onClose={onClose} tabs={tabs} />;
};

MatchupPreviewDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    scheduleId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    onClose: PropTypes.func.isRequired,
    title: PropTypes.string,
};

export default MatchupPreviewDialog;
