/**
 * Change request + risk score data for the "Change risk score for reviewers" prototype.
 *
 * Numbers follow the Salesforce Help worked example: Σ(points × weight) normalized ×100 ÷ 126.
 * Each factor row is what the engine's match trace would return (attribute or question, answer,
 * points, max). A small store holds the reviewer's actions and the demo score state.
 */

export const MAX_POINTS = 126;

export const BANDS = [
    { id: 'low', label: 'Low', min: 1, max: 25 },
    { id: 'medium', label: 'Medium', min: 26, max: 50 },
    { id: 'high', label: 'High', min: 51, max: 75 },
    { id: 'critical', label: 'Critical', min: 76, max: 100 },
];

/** SLDS badge theme per risk level. The label always carries the meaning; colour only reinforces it. */
const BAND_BADGE = {
    low: 'slds-theme_success',
    medium: '',
    high: 'slds-theme_warning',
    critical: 'slds-theme_error',
};

export function bandBadgeClass(bandId) {
    return BAND_BADGE[bandId] ?? '';
}

export const CHANGE = {
    number: 'CHG-00001482',
    title: 'Upgrade core payments database cluster to 19c',
    type: 'Normal',
    stage: 'Authorize',
    requester: 'Arjun Mehta',
    requesterInitials: 'AM',
    owner: 'Priya Nair',
    ownerInitials: 'PN',
    group: 'Database Engineering',
    plannedStart: 'Dec 11, 2026, 2:00 PM',
    plannedEnd: 'Dec 11, 2026, 5:00 PM',
    submitted: 'Nov 29, 2026, 9:14 AM',
    ci: 'PAYDB-PRD-01',
    service: 'Card Payments',
    description:
        'Rolling upgrade of the 3-node PAYDB production cluster from 12c to 19c. Each node is drained, upgraded and rejoined. Card Payments stays online on the remaining nodes.',
    calculatedAt: '10:42 AM today',
};

export const STAGES = ['New', 'Assess', 'Authorize', 'Scheduled', 'Implement', 'Review', 'Closed'];

/**
 * Factor rows, in engine order. `scale` is the answer scale shown in the row drawer
 * (raw points before weight is applied are hidden; we show the weighted points).
 * `lower` is the next realistic answer the requester could choose.
 */
const BASE_FACTORS = [
    {
        id: 'when',
        label: 'When scheduled',
        source: 'Questionnaire',
        answer: 'Peak business hours',
        points: 12,
        max: 15,
        weight: 3,
        scale: [
            { answer: 'Moratorium', points: 15 },
            { answer: 'Peak business hours', points: 12 },
            { answer: 'Non-peak business hours', points: 9 },
            { answer: 'Non-business hours', points: 6 },
            { answer: 'Maintenance window', points: 3 },
        ],
        lower: { answer: 'Non-business hours', points: 6, action: 'Schedule in non-business hours' },
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'impact',
        label: 'Impact',
        source: 'Change field',
        answer: 'High',
        points: 9,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'High', points: 9 },
            { answer: 'Medium', points: 6 },
            { answer: 'Low', points: 3 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'criticality',
        label: 'Criticality of impact',
        source: 'Questionnaire',
        answer: 'Critical',
        points: 9,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'Critical', points: 9 },
            { answer: 'Important', points: 6 },
            { answer: 'Minor', points: 3 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'rollback',
        label: 'Rollback difficulty',
        source: 'Questionnaire',
        answer: 'Complex',
        points: 9,
        max: 12,
        weight: 3,
        scale: [
            { answer: 'Not possible', points: 12 },
            { answer: 'Complex', points: 9 },
            { answer: 'Somewhat complex', points: 6 },
            { answer: 'Simple', points: 3 },
        ],
        lower: { answer: 'Somewhat complex', points: 6, action: 'Simplify rollback to somewhat complex' },
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'urgency',
        label: 'Urgency',
        source: 'Change field',
        answer: 'Medium',
        points: 6,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'High', points: 9 },
            { answer: 'Medium', points: 6 },
            { answer: 'Low', points: 3 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'leadtime',
        label: 'Schedule lead time',
        source: 'Change field',
        answer: '12 days',
        points: 6,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'Under 7 days', points: 9 },
            { answer: '7–14 days', points: 6 },
            { answer: 'Over 14 days', points: 3 },
        ],
        answeredBy: 'Calculated from planned start',
    },
    {
        id: 'issues',
        label: 'Associated issues',
        source: 'Change field',
        answer: '3 linked',
        points: 6,
        max: 9,
        weight: 3,
        scale: [
            { answer: '5 or more', points: 9 },
            { answer: '2–4', points: 6 },
            { answer: '1', points: 3 },
        ],
        answeredBy: 'Calculated from related issues',
    },
    {
        id: 'complexity',
        label: 'Complexity',
        source: 'Questionnaire',
        answer: 'Somewhat complex',
        points: 6,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'Complex', points: 9 },
            { answer: 'Somewhat complex', points: 6 },
            { answer: 'Simple', points: 3 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'redundancy',
        label: 'Redundancy plan',
        source: 'Questionnaire',
        answer: 'No',
        points: 6,
        max: 6,
        weight: 3,
        scale: [
            { answer: 'No', points: 6 },
            { answer: 'Yes', points: 3 },
        ],
        lower: { answer: 'Yes', points: 3, action: 'Add a redundancy plan' },
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'experience',
        label: 'Team experience',
        source: 'Questionnaire',
        answer: 'Familiar',
        points: 6,
        max: 9,
        weight: 3,
        scale: [
            { answer: 'New to this', points: 9 },
            { answer: 'Familiar', points: 6 },
            { answer: 'Done it often', points: 3 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'type',
        label: 'Change type',
        source: 'Change field',
        answer: 'Normal',
        points: 4,
        max: 6,
        weight: 2,
        scale: [
            { answer: 'Emergency', points: 6 },
            { answer: 'Normal', points: 4 },
            { answer: 'Standard', points: 2 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'window',
        label: 'Window adequacy',
        source: 'Questionnaire',
        answer: 'Moderate risk of exceeding',
        points: 4,
        max: 6,
        weight: 2,
        scale: [
            { answer: 'High risk of exceeding', points: 6 },
            { answer: 'Moderate risk of exceeding', points: 4 },
            { answer: 'Fits comfortably', points: 2 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'hours',
        label: 'Hours required',
        source: 'Questionnaire',
        answer: '1–4 h',
        points: 4,
        max: 6,
        weight: 2,
        scale: [
            { answer: 'Over 4 h', points: 6 },
            { answer: '1–4 h', points: 4 },
            { answer: 'Under 1 h', points: 2 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'testability',
        label: 'Post-deployment testability',
        source: 'Questionnaire',
        answer: 'Partial',
        points: 4,
        max: 6,
        weight: 2,
        scale: [
            { answer: 'None', points: 6 },
            { answer: 'Partial', points: 4 },
            { answer: 'Full', points: 2 },
        ],
        answeredBy: 'Arjun Mehta',
    },
    {
        id: 'environment',
        label: 'Environment stability',
        source: 'Questionnaire',
        answer: 'Stable',
        points: 2,
        max: 6,
        weight: 2,
        scale: [
            { answer: 'Unstable', points: 6 },
            { answer: 'Some issues', points: 4 },
            { answer: 'Stable', points: 2 },
        ],
        answeredBy: 'Arjun Mehta',
    },
];

const ATTRIBUTE_IDS = new Set(['impact', 'urgency', 'leadtime', 'issues', 'type']);

export const CONTEXT_ITEMS = [
    { id: 'incidents', icon: 'standard:incident', label: '3 open incidents on PAYDB-PRD-01', detail: 'INC-00003091, INC-00003102, INC-00003110' },
    { id: 'overlap', icon: 'standard:change_request', label: '1 overlapping change', detail: 'CHG-00001477 · Network patch on the same rack, Dec 11, 3:00 PM' },
    { id: 'failed', icon: 'utility:warning', label: '1 failed change in the last 90 days', detail: 'CHG-00001355 · Rolled back on Sep 18' },
];

export const AGENT_PROMPTS = [
    { id: 'explain', label: 'Explain why this is High' },
    { id: 'medium', label: 'What would make this Medium?' },
    { id: 'similar', label: 'Compare with similar past changes' },
    { id: 'check', label: 'What should I check before approving?' },
];

/** Canned Agentforce answers. Every claim cites a factor row via `factors`. */
export const AGENT_ANSWERS = {
    explain: {
        text: 'It is High mainly because it runs in peak business hours on a critical, high-impact service, and the rollback is complex. Those four rows add 39 of the 93 points.',
        factors: ['when', 'impact', 'criticality', 'rollback'],
    },
    medium: {
        text: 'Medium needs 50 or less, so the total would have to drop by 30 points. The three changes the requester can make save 12 points together and bring it to 64, still High. Impact and Criticality are set by the service, so this change is likely to stay High.',
        factors: ['when', 'redundancy', 'rollback'],
    },
    similar: {
        text: 'The last 2 upgrades on PAYDB scored 68 and 71. CHG-00001355 was rolled back after running in peak hours. The successful one ran in the Sunday maintenance window.',
        factors: ['when', 'rollback'],
    },
    check: {
        text: 'Check that the rollback runbook is tested, ask whether it can move outside business hours, and confirm a redundancy plan for the node being drained.',
        factors: ['rollback', 'when', 'redundancy'],
    },
};

/* ---------------- Store ---------------- */

const DEFAULT_STATE = {
    scoreState: 'current', // current | stale | baseline | notAssessed | traceUnavailable | recalculating
    decision: null, // null | approved | conditional | changesRequested | rejected
    conditions: [], // { factorIds, condition, confirmer } · each one adds a pre-implementation checkpoint
    changeRequest: null, // { factorIds, note }
    resubmitted: false,
};

let state = { ...DEFAULT_STATE };
const listeners = new Set();

export function getState() {
    return state;
}

export function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

function setState(patch) {
    state = { ...state, ...patch };
    listeners.forEach((fn) => fn(state));
}

export function setScoreState(scoreState) {
    setState({ scoreState });
}

export function resetDemo() {
    state = { ...DEFAULT_STATE };
    listeners.forEach((fn) => fn(state));
}

export function approve() {
    setState({ decision: 'approved' });
}

export function reject() {
    setState({ decision: 'rejected' });
}

/** Approval that only holds if the conditions are confirmed before the Implement stage starts. */
export function approveWithConditions(conditions) {
    setState({ decision: 'conditional', conditions: [...state.conditions, conditions] });
}

export function requestChanges(request) {
    setState({ decision: 'changesRequested', changeRequest: request });
}

/** Simulates the requester resubmitting after moving the change to non-business hours. */
export function simulateResubmit() {
    setState({ decision: null, resubmitted: true, scoreState: 'current' });
}

export function recalculate() {
    setState({ scoreState: 'recalculating' });
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    setTimeout(() => setState({ scoreState: 'current' }), 1200);
}

/* ---------------- Derived risk ---------------- */

export function scoreFromPoints(points, max = MAX_POINTS) {
    return Math.round((points * 100) / max);
}

export function bandFor(score) {
    return BANDS.find((b) => score >= b.min && score <= b.max) ?? BANDS[0];
}

function factorsFor(current) {
    return BASE_FACTORS.map((f) => {
        if (current.resubmitted && f.id === 'when') {
            return {
                ...f,
                answer: 'Non-business hours',
                points: 6,
                lower: { answer: 'Maintenance window', points: 3, action: 'Move into the maintenance window' },
                changedFrom: { answer: 'Peak business hours', points: 12 },
            };
        }
        return f;
    });
}

/**
 * Everything the tile, Risk tab and Agentforce panel need, derived from the store.
 * Baseline mode keeps only the 5 attributes, so its max is their max.
 */
export function getRisk(current = state) {
    const all = factorsFor(current);
    const baseline = current.scoreState === 'baseline';
    const factors = baseline ? all.filter((f) => ATTRIBUTE_IDS.has(f.id)) : all;
    const max = factors.reduce((sum, f) => sum + f.max, 0);
    const total = factors.reduce((sum, f) => sum + f.points, 0);
    const score = scoreFromPoints(total, max);
    const band = bandFor(score);
    const nextBand = BANDS[BANDS.indexOf(band) + 1];
    const prevBand = BANDS[BANDS.indexOf(band) - 1];
    const sorted = [...factors].sort((a, b) => b.points - a.points || b.max - a.max);
    const top = sorted.find((f) => f.lower) ?? sorted[0];

    const lowers = sorted
        .filter((f) => f.lower)
        .map((f) => {
            const saved = f.points - f.lower.points;
            const newScore = scoreFromPoints(total - saved, max);
            return {
                id: f.id,
                action: f.lower.action,
                saved,
                newScore,
                newBand: bandFor(newScore).label,
            };
        })
        .sort((a, b) => b.saved - a.saved);
    const allSaved = lowers.reduce((sum, l) => sum + l.saved, 0);
    const allScore = scoreFromPoints(total - allSaved, max);

    const previous = current.resubmitted ? scoreFromPoints(93, MAX_POINTS) : null;

    return {
        factors: sorted,
        total,
        max,
        score,
        band,
        toNext: nextBand ? nextBand.min - score : null,
        nextBand: nextBand?.label ?? null,
        toPrev: prevBand ? score - prevBand.max : null,
        prevBand: prevBand?.label ?? null,
        top,
        lowers,
        allScore,
        allBand: bandFor(allScore).label,
        previous,
        mode: baseline ? 'Baseline' : 'Enhanced',
        modeDetail: baseline ? '5 attributes · questionnaire not completed' : '5 attributes and 10 questions',
        unanswered: baseline ? all.length - factors.length : 0,
    };
}
