import { groupKickoffs, sectionLabel, changedFields, countChangedGames, tvChannelLabel } from './timeSlotPlanner';

const row = (overrides) => ({
    schedule_id: 1,
    home_team: 'Alabama',
    away_team: 'Georgia',
    game_day: 'SATURDAY',
    time_slot: 'PRIMETIME',
    kickoff: '7:30 PM',
    tv_channel: 'ABC',
    saved_game_day: 'SATURDAY',
    saved_time_slot: 'PRIMETIME',
    saved_tv_channel: 'ABC',
    ...overrides,
});

test('sectionLabel shows the day and kickoff time only, never a slot name', () => {
    expect(sectionLabel(row({ game_day: 'SATURDAY', time_slot: 'PRIMETIME' }))).toBe('Saturday, 7:30 PM ET');
    expect(sectionLabel(row({ game_day: 'FRIDAY', time_slot: 'LATE_NIGHT' }))).toBe('Friday, 10:30 PM ET');
    expect(sectionLabel(row({ game_day: 'SATURDAY', time_slot: 'NOON' }))).toBe('Saturday, 12:00 PM ET');
});

test('sectionLabel falls back to the row kickoff when the slot is unknown and drops rows without a day', () => {
    expect(sectionLabel(row({ time_slot: 'CUSTOM' }))).toBe('Saturday, 7:30 PM ET');
    expect(sectionLabel(row({ game_day: null }))).toBeNull();
});

test('sectionLabel keeps a zoned kickoff instead of appending another zone', () => {
    expect(sectionLabel(row({ time_slot: 'CUSTOM', kickoff: '7:30 PM CT' }))).toBe('Saturday, 7:30 PM CT');
    expect(sectionLabel(row({ time_slot: 'CUSTOM', kickoff: '7:30 PM ET' }))).toBe('Saturday, 7:30 PM ET');
});

test('groupKickoffs orders sections by day then by kickoff time', () => {
    const sections = groupKickoffs([
        row({ schedule_id: 1, game_day: 'SATURDAY', time_slot: 'PRIMETIME' }),
        row({ schedule_id: 2, game_day: 'FRIDAY', time_slot: 'LATE_NIGHT' }),
        row({ schedule_id: 3, game_day: 'SATURDAY', time_slot: 'AFTERNOON' }),
        row({ schedule_id: 4, game_day: 'TUESDAY', time_slot: 'NOON' }),
        row({ schedule_id: 5, game_day: 'SATURDAY', time_slot: 'NOON' }),
    ]);
    expect(sections.map((section) => section.label)).toEqual([
        'Tuesday, 12:00 PM ET',
        'Friday, 10:30 PM ET',
        'Saturday, 12:00 PM ET',
        'Saturday, 3:30 PM ET',
        'Saturday, 7:30 PM ET',
    ]);
});

test('groupKickoffs sorts games within a section by team names and skips unplanned rows', () => {
    const sections = groupKickoffs([
        row({ schedule_id: 1, home_team: 'Texas', away_team: 'Oklahoma', time_slot: 'PRIMETIME' }),
        row({ schedule_id: 2, home_team: 'Alabama', away_team: 'Georgia', time_slot: 'PRIMETIME' }),
        row({ schedule_id: 3, home_team: 'Alabama', away_team: 'LSU', time_slot: 'PRIMETIME' }),
        row({ schedule_id: 4, game_day: null, time_slot: 'PRIMETIME' }),
    ]);
    expect(sections).toHaveLength(1);
    expect(sections[0].games.map((g) => g.schedule_id)).toEqual([2, 3, 1]);
});

test('groupKickoffs handles an empty or missing list', () => {
    expect(groupKickoffs([])).toEqual([]);
    expect(groupKickoffs(null)).toEqual([]);
});

test('changedFields marks day, time and TV differences against saved values', () => {
    const changes = changedFields(
        row({
            game_day: 'SATURDAY',
            saved_game_day: 'FRIDAY',
            time_slot: 'PRIMETIME',
            saved_time_slot: 'AFTERNOON',
            tv_channel: 'ABC',
            saved_tv_channel: 'ESPN',
        })
    );
    expect(changes).toEqual([
        { field: 'day', label: 'Day: changed from Friday' },
        { field: 'slot', label: 'Time: changed from 3:30 PM ET' },
        { field: 'tv', label: 'TV: changed from ESPN' },
    ]);
});

test('changedFields reports nothing when planned and saved values match', () => {
    expect(changedFields(row())).toEqual([]);
});

test('changedFields treats missing saved values as unchanged, not as changes from nothing', () => {
    expect(changedFields(row({ saved_game_day: null, saved_time_slot: null, saved_tv_channel: null }))).toEqual([]);
});

test('changedFields skips notes it cannot label with a saved value', () => {
    expect(changedFields(row({ time_slot: 'PRIMETIME', saved_time_slot: 'MYSTERY' }))).toEqual([]);
    expect(changedFields(row({ tv_channel: 'ABC', saved_tv_channel: 'ESPN' }))).toEqual([
        { field: 'tv', label: 'TV: changed from ESPN' },
    ]);
});

test('changedFields labels TV channels through the display name, not the raw enum', () => {
    expect(changedFields(row({ tv_channel: 'NBC', saved_tv_channel: 'ESPN_PLUS' }))).toEqual([
        { field: 'tv', label: 'TV: changed from ESPN PLUS' },
    ]);
});

test('countChangedGames counts only rows with at least one change', () => {
    expect(
        countChangedGames([
            row(),
            row({ schedule_id: 2, time_slot: 'PRIMETIME', saved_time_slot: 'NOON' }),
            row({ schedule_id: 3, saved_game_day: null, saved_time_slot: null, saved_tv_channel: null }),
        ])
    ).toBe(1);
    expect(countChangedGames([])).toBe(0);
});

test('tvChannelLabel prettifies enum names and passes through plain channels', () => {
    expect(tvChannelLabel('ESPN_PLUS')).toBe('ESPN PLUS');
    expect(tvChannelLabel('THE_CW')).toBe('The CW');
    expect(tvChannelLabel('ABC')).toBe('ABC');
    expect(tvChannelLabel(null)).toBeNull();
    expect(tvChannelLabel('')).toBeNull();
});
