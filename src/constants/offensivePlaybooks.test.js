import { offensivePlaybooks } from './offensivePlaybooks';
import { OFFENSIVE_PLAYBOOKS } from './teamEnums';

test('every offensive playbook enum value has a matching dropdown entry', () => {
    const values = offensivePlaybooks.map((playbook) => playbook.value);
    expect(values).toEqual(OFFENSIVE_PLAYBOOKS);
});

test('FLEXBONE keeps its display label', () => {
    expect(offensivePlaybooks.find((playbook) => playbook.value === 'FLEXBONE')).toEqual({
        value: 'FLEXBONE',
        label: 'Flexbone',
    });
});
