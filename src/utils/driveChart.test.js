import { playMoveKind } from './driveChart';

test('playMoveKind maps play_call to pass, run and kick', () => {
    expect(playMoveKind({ play_call: 'PASS' })).toBe('pass');
    expect(playMoveKind({ play_call: 'pass' })).toBe('pass');
    expect(playMoveKind({ play_call: 'RUN' })).toBe('run');
    expect(playMoveKind({ play_call: 'RUSH' })).toBe('run');
    expect(playMoveKind({ play_call: 'KNEEL' })).toBe('run');
    expect(playMoveKind({ play_call: '' })).toBe('run');
    expect(playMoveKind(null)).toBe('run');
    expect(playMoveKind({ play_call: 'PUNT' })).toBe('kick');
    expect(playMoveKind({ play_call: 'FIELD_GOAL_GOOD' })).toBe('kick');
    expect(playMoveKind({ play_call: 'FIELD_GOAL_MISS' })).toBe('kick');
    expect(playMoveKind({ play_call: 'PAT' })).toBe('kick');
    expect(playMoveKind({ play_call: 'TWO_POINT' })).toBe('kick');
    expect(playMoveKind({ play_call: 'KICKOFF_NORMAL' })).toBe('kick');
});
