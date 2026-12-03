import { kickoffSummary, weatherSummary } from './gameSummaries';

test('kickoffSummary joins the full day and kickoff time with a comma', () => {
    expect(kickoffSummary({ game_day: 'SATURDAY', time_slot: 'PRIMETIME' })).toBe('Saturday, 7:30 PM ET');
    expect(kickoffSummary({ game_day: 'TUESDAY', time_slot: 'NOON' })).toBe('Tuesday, 12:00 PM ET');
});

test('kickoffSummary returns the parts it has when one side is missing', () => {
    expect(kickoffSummary({ game_day: 'FRIDAY' })).toBe('Friday');
    expect(kickoffSummary({ time_slot: 'LATE_NIGHT' })).toBe('10:30 PM ET');
});

test('kickoffSummary keeps the short day when asked for it', () => {
    expect(kickoffSummary({ game_day: 'SATURDAY', time_slot: 'PRIMETIME' }, { short: true })).toBe('Sat 7:30 PM ET');
    expect(kickoffSummary({ game_day: 'FRIDAY' }, { short: true })).toBe('Fri');
});

test('kickoffSummary is null when neither day nor slot is present', () => {
    expect(kickoffSummary({})).toBeNull();
    expect(kickoffSummary({ game_day: 'MONDAY', time_slot: 'MIDDAY' })).toBeNull();
});

test('weatherSummary lists condition, temperature and wind in order', () => {
    expect(weatherSummary({ weather_condition: 'HEAVY_SNOW', temperature_f: 24, wind_mph: 12 })).toBe(
        'Heavy Snow, 24°F, wind 12 mph'
    );
});

test('weatherSummary skips missing temperature and wind', () => {
    expect(weatherSummary({ weather_condition: 'RAIN' })).toBe('Rain');
    expect(weatherSummary({ weather_condition: 'FOG', temperature_f: 41 })).toBe('Fog, 41°F');
});

test('weatherSummary names indoor games without temperature or wind', () => {
    expect(weatherSummary({ weather_condition: 'INDOOR', temperature_f: 70, wind_mph: 5 })).toBe('Indoor');
});

test('weatherSummary is null for an unknown condition even with numbers present', () => {
    expect(weatherSummary({ weather_condition: 'ALIENT', temperature_f: 24, wind_mph: 12 })).toBeNull();
    expect(weatherSummary({})).toBeNull();
});
