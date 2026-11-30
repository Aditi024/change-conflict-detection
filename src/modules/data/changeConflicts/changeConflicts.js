/**
 * Conflict state for the change record, shared by the Conflicts Detected card and the
 * Change Request Conflicts related list. Statuses follow the current product: New, Ignored,
 * System Ignored. Open conflicts are the ones still in status New.
 */
const TYPES = {
    ci: 'Configuration Item Conflict',
    event: 'Event Conflict',
    resource: 'Resource Conflict',
};

const INITIAL = [
    {
        id: 'c1',
        name: 'CNFL-000000110',
        type: 'event',
        status: 'New',
        severity: 'hard',
        source: 'Holiday freeze: Year-end payments',
        overlap: 'Dec 11, 2:00 PM – 5:00 PM',
        detail: 'Production changes to Card Payments are blocked during this period.',
    },
    {
        id: 'c2',
        name: 'CNFL-000000111',
        type: 'ci',
        status: 'New',
        severity: 'soft',
        source: 'CHG-00001490 · PAYDB-PRD-01',
        overlap: 'Dec 11, 4:00 PM – 5:00 PM',
        detail: 'Same CI is changed by CHG-00001490 in an overlapping window.',
    },
    {
        id: 'c3',
        name: 'CNFL-000000112',
        type: 'resource',
        status: 'New',
        severity: 'soft',
        source: 'CHG-00001477 · Priya Nair',
        overlap: 'Dec 11, 2:00 PM – 3:00 PM',
        detail: 'Priya Nair is already scheduled on CHG-00001477.',
    },
    {
        id: 'c4',
        name: 'CNFL-000000114',
        type: 'ci',
        status: 'System Ignored',
        severity: 'soft',
        source: 'CHG-00001302 · PAYDB-PRD-01',
        overlap: 'Dec 11, 1:00 PM – 2:00 PM',
        detail: 'Ignored by the system: the other change is closed.',
    },
];

export const SLOTS = [
    { id: 's1', label: 'Dec 12, 9:00 AM – 12:00 PM', why: 'No freeze period, no other change on PAYDB-PRD-01, and Priya Nair is free.' },
    { id: 's2', label: 'Dec 13, 1:00 PM – 4:00 PM', why: 'Outside business hours for Card Payments, and no other change on PAYDB-PRD-01.' },
    { id: 's3', label: 'Dec 16, 2:00 PM – 5:00 PM', why: 'Same time of day as planned. The freeze ends Dec 14.' },
];

const DEFAULT_STATE = { conflicts: INITIAL, appliedSlot: null, override: null, checkedAt: 'Checked 10:42 AM today' };

let state = { ...DEFAULT_STATE };
const listeners = new Set();

function setState(patch) {
    state = { ...state, ...patch };
    listeners.forEach((fn) => fn(state));
}

export function getState() {
    return state;
}

export function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function typeLabel(type) {
    return TYPES[type];
}

export function openConflicts(s = state) {
    return s.conflicts.filter((c) => c.status === 'New');
}

export function markIgnored(ids) {
    setState({ conflicts: state.conflicts.map((c) => (ids.includes(c.id) && c.status === 'New' ? { ...c, status: 'Ignored' } : c)) });
}

export function applySlot(slotId) {
    const slot = SLOTS.find((s) => s.id === slotId);
    if (!slot) return null;
    setState({
        appliedSlot: slot,
        override: null,
        conflicts: state.conflicts.map((c) => (c.status === 'New' ? { ...c, status: 'Resolved' } : c)),
        checkedAt: 'Checked just now',
    });
    return slot;
}

export function setOverride(override) {
    setState({ override });
}

export function recheck() {
    setState({ checkedAt: 'Checked just now' });
}

export function resetConflicts() {
    state = { ...DEFAULT_STATE };
    listeners.forEach((fn) => fn(state));
}
