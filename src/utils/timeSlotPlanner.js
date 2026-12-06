import { GAME_DAYS, TIME_SLOTS, gameDayLabel, timeSlotKickoff } from '../constants/gameEnums';

const dayOrder = (day) => {
    const index = GAME_DAYS.findIndex((entry) => entry.value === day);
    return index === -1 ? GAME_DAYS.length : index;
};

const slotOrder = (slot) => {
    const index = TIME_SLOTS.findIndex((entry) => entry.value === slot);
    return index === -1 ? TIME_SLOTS.length : index;
};

export const tvChannelLabel = (channel) => {
    if (!channel) {
        return null;
    }
    return String(channel)
        .split('_')
        .map((word) => (word === 'THE' ? 'The' : word))
        .join(' ');
};

const zoneSuffix = (time) => {
    const match = /([A-Z]{2})$/.exec(time);
    if (!match) {
        return null;
    }
    const token = match[1];
    if (token === 'AM' || token === 'PM') {
        return null;
    }
    return token;
};

export const sectionLabel = (row) => {
    const day = gameDayLabel(row.game_day);
    if (!day) {
        return null;
    }
    const kickoff = timeSlotKickoff(row.time_slot);
    if (kickoff) {
        return `${day}, ${kickoff}`;
    }
    if (row.kickoff) {
        const time = String(row.kickoff).trim();
        return `${day}, ${zoneSuffix(time) ? time : `${time} ET`}`;
    }
    return day;
};

export const groupKickoffs = (rows) => {
    const sections = new Map();
    (rows || []).forEach((row) => {
        const label = sectionLabel(row);
        if (!label) {
            return;
        }
        if (!sections.has(label)) {
            sections.set(label, {
                label,
                order: [dayOrder(row.game_day), slotOrder(row.time_slot)],
                games: [],
            });
        }
        sections.get(label).games.push(row);
    });
    const list = [...sections.values()].sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1]);
    list.forEach((section) => {
        section.games.sort(
            (a, b) =>
                (a.home_team || '').localeCompare(b.home_team || '') ||
                (a.away_team || '').localeCompare(b.away_team || '')
        );
        delete section.order;
    });
    return list;
};

export const changedFields = (row) => {
    const changes = [];
    if (row.game_day && row.saved_game_day && row.game_day !== row.saved_game_day) {
        const from = gameDayLabel(row.saved_game_day);
        if (from) {
            changes.push({ field: 'day', label: `Day: changed from ${from}` });
        }
    }
    if (row.time_slot && row.saved_time_slot && row.time_slot !== row.saved_time_slot) {
        const from = timeSlotKickoff(row.saved_time_slot);
        if (from) {
            changes.push({ field: 'slot', label: `Time: changed from ${from}` });
        }
    }
    if (row.tv_channel && row.saved_tv_channel && row.tv_channel !== row.saved_tv_channel) {
        changes.push({
            field: 'tv',
            label: `TV: changed from ${tvChannelLabel(row.saved_tv_channel) || row.saved_tv_channel}`,
        });
    }
    return changes;
};

export const countChangedGames = (rows) => (rows || []).filter((row) => changedFields(row).length > 0).length;
