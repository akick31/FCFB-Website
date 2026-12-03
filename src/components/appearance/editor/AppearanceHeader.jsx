import React from 'react';
import { Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PropTypes from 'prop-types';

const AppearanceHeader = ({ onBack, mark, title, subtitle, trailing }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', py: '6px', mb: '6px' }}>
        <Box
            component="button"
            type="button"
            onClick={onBack}
            aria-label="Back"
            sx={{
                border: '1px solid var(--line)',
                background: 'transparent',
                color: 'var(--text-muted)',
                borderRadius: 'var(--r-sm)',
                width: 34,
                height: 34,
                flexShrink: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
            }}
        >
            <ArrowBackIcon sx={{ fontSize: '1.1rem' }} />
        </Box>
        {mark}
        <Box component="h1" sx={{ m: 0, fontSize: '1.25rem', fontWeight: 900, lineHeight: 1.1, minWidth: 0 }}>
            {title}
            <Box
                component="span"
                sx={{
                    display: { xs: 'block', sm: 'inline' },
                    color: 'var(--text-dim)',
                    fontWeight: 600,
                    ml: { xs: 0, sm: '8px' },
                    mt: { xs: '2px', sm: 0 },
                    fontSize: '0.95rem',
                }}
            >
                {subtitle}
            </Box>
        </Box>
        <Box sx={{ flex: 1 }} />
        {trailing}
    </Box>
);

AppearanceHeader.propTypes = {
    onBack: PropTypes.func.isRequired,
    mark: PropTypes.node,
    title: PropTypes.node.isRequired,
    subtitle: PropTypes.string.isRequired,
    trailing: PropTypes.node,
};

export default AppearanceHeader;
