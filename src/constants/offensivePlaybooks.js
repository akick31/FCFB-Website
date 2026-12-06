import { OFFENSIVE_PLAYBOOKS } from './teamEnums';

const PLAYBOOK_LABELS = {
    FLEXBONE: 'Flexbone',
    AIR_RAID: 'Air Raid',
    PRO: 'Pro',
    SPREAD: 'Spread',
    WEST_COAST: 'West Coast',
};

export const offensivePlaybooks = OFFENSIVE_PLAYBOOKS.map((value) => ({
    value,
    label: PLAYBOOK_LABELS[value] || value,
}));
