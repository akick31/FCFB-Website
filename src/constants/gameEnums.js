export const TV_CHANNELS = [
    'ABC',
    'CBS',
    'ESPN',
    'ESPN2',
    'FOX',
    'FS1',
    'FS2',
    'NBC',
    'ACC_NETWORK',
    'BIG_TEN_NETWORK',
    'CBS_SPORTS_NETWORK',
    'THE_CW',
    'ESPNU',
    'ESPN_PLUS',
    'SEC_NETWORK',
    'TNT',
    'PEACOCK',
    'PAC_12_NETWORK',
    'ESPNEWS',
];

export const GAME_DAYS = [
    { value: 'TUESDAY', label: 'Tuesday', short: 'Tue' },
    { value: 'WEDNESDAY', label: 'Wednesday', short: 'Wed' },
    { value: 'THURSDAY', label: 'Thursday', short: 'Thu' },
    { value: 'FRIDAY', label: 'Friday', short: 'Fri' },
    { value: 'SATURDAY', label: 'Saturday', short: 'Sat' },
];

export const TIME_SLOTS = [
    { value: 'NOON', label: 'Noon', kickoff: '12:00 PM ET' },
    { value: 'AFTERNOON', label: 'Afternoon', kickoff: '3:30 PM ET' },
    { value: 'PRIMETIME', label: 'Primetime', kickoff: '7:30 PM ET' },
    { value: 'LATE_NIGHT', label: 'Late Night', kickoff: '10:30 PM ET' },
];

export const WEATHER_CONDITIONS = [
    { value: 'CLEAR', label: 'Clear' },
    { value: 'PARTLY_CLOUDY', label: 'Partly Cloudy' },
    { value: 'OVERCAST', label: 'Overcast' },
    { value: 'RAIN', label: 'Rain' },
    { value: 'HEAVY_RAIN', label: 'Heavy Rain' },
    { value: 'SNOW', label: 'Snow' },
    { value: 'HEAVY_SNOW', label: 'Heavy Snow' },
    { value: 'FOG', label: 'Fog' },
    { value: 'INDOOR', label: 'Indoor' },
];

export const gameDayLabel = (day) => GAME_DAYS.find((entry) => entry.value === day)?.label;

export const gameDayShortLabel = (day) => GAME_DAYS.find((entry) => entry.value === day)?.short;

export const timeSlotKickoff = (slot) => TIME_SLOTS.find((entry) => entry.value === slot)?.kickoff;

export const weatherConditionLabel = (condition) =>
    WEATHER_CONDITIONS.find((entry) => entry.value === condition)?.label;

export const TEAM_SIDES = ['HOME', 'AWAY'];

export const DEFAULT_PLATFORM = 'DISCORD';

export const COIN_TOSS_CHOICES = ['RECEIVE', 'DEFER'];

export const GAME_WARNINGS = ['NONE', 'FIRST_WARNING', 'SECOND_WARNING'];

export const PLAY_TYPES = ['NORMAL', 'KICKOFF', 'PAT'];

export const GAME_STATUSES = [
    'PREGAME',
    'OPENING_KICKOFF',
    'IN_PROGRESS',
    'HALFTIME',
    'FINAL',
    'END_OF_REGULATION',
    'OVERTIME',
];

export const GAME_TYPES = [
    'OUT_OF_CONFERENCE',
    'CONFERENCE_GAME',
    'CONFERENCE_CHAMPIONSHIP',
    'PLAYOFFS',
    'NATIONAL_CHAMPIONSHIP',
    'BOWL',
    'SCRIMMAGE',
];

export const GAME_MODES = ['NORMAL', 'CHEW'];

export const GAME_STATUS_DESCRIPTIONS = {
    PREGAME: 'Pregame',
    OPENING_KICKOFF: 'Opening Kickoff',
    IN_PROGRESS: 'In Progress',
    HALFTIME: 'Halftime',
    FINAL: 'Final',
    END_OF_REGULATION: 'End of Regulation',
    OVERTIME: 'Overtime',
};

export const GAME_TYPE_DESCRIPTIONS = {
    OUT_OF_CONFERENCE: 'Out of Conference',
    CONFERENCE_GAME: 'Conference Game',
    CONFERENCE_CHAMPIONSHIP: 'Conference Championship',
    PLAYOFFS: 'Playoffs',
    NATIONAL_CHAMPIONSHIP: 'National Championship',
    BOWL: 'Bowl',
    SCRIMMAGE: 'Scrimmage',
};

export const GAME_MODE_DESCRIPTIONS = {
    NORMAL: 'Normal',
    CHEW: 'Chew',
};

export const POSTSEASON_GAME_TYPES = ['BOWL', 'PLAYOFFS', 'CONFERENCE_CHAMPIONSHIP', 'NATIONAL_CHAMPIONSHIP'];
