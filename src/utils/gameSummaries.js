import { gameDayLabel, gameDayShortLabel, timeSlotKickoff, weatherConditionLabel } from '../constants/gameEnums';

export const kickoffSummary = (game, { short = false } = {}) => {
    const day = short ? gameDayShortLabel(game.game_day) : gameDayLabel(game.game_day);
    const time = timeSlotKickoff(game.time_slot);
    if (day && time) {
        return short ? `${day} ${time}` : `${day}, ${time}`;
    }
    return day || time || null;
};

export const weatherSummary = (game) => {
    if (game.weather_condition === 'INDOOR') {
        return 'Indoor';
    }
    const label = weatherConditionLabel(game.weather_condition);
    if (label === undefined) {
        return null;
    }
    const parts = [label];
    if (game.temperature_f != null) {
        parts.push(`${game.temperature_f}°F`);
    }
    if (game.wind_mph != null) {
        parts.push(`wind ${game.wind_mph} mph`);
    }
    return parts.join(', ');
};
