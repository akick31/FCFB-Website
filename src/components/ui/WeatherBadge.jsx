import React from 'react';
import { Box } from '@mui/material';
import { WbSunny, CloudCircle, Cloud, WaterDrop, AcUnit, Grain, Dehaze, Home } from '@mui/icons-material';
import PropTypes from 'prop-types';
import { weatherConditionLabel } from '../../constants/gameEnums';
import { weatherSummary } from '../../utils/gameSummaries';

export const WEATHER_ICONS = {
    CLEAR: WbSunny,
    PARTLY_CLOUDY: CloudCircle,
    OVERCAST: Cloud,
    RAIN: WaterDrop,
    HEAVY_RAIN: WaterDrop,
    SNOW: AcUnit,
    HEAVY_SNOW: Grain,
    FOG: Dehaze,
    INDOOR: Home,
};

const WeatherBadge = ({ condition, temperatureF, windMph }) => {
    if (weatherConditionLabel(condition) === undefined) {
        return null;
    }
    const Icon = WEATHER_ICONS[condition];
    const summary = weatherSummary({ weather_condition: condition, temperature_f: temperatureF, wind_mph: windMph });
    return (
        <Box
            component="span"
            title={summary}
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
            }}
        >
            {Icon && <Icon sx={{ fontSize: '1rem' }} aria-hidden />}
            {temperatureF != null && <Box component="span">{`${temperatureF}°`}</Box>}
        </Box>
    );
};

WeatherBadge.propTypes = {
    condition: PropTypes.string,
    temperatureF: PropTypes.number,
    windMph: PropTypes.number,
};

export default WeatherBadge;
