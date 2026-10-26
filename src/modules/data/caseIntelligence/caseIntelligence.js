/**
 * Mock data for Maya's Case intelligence dashboard (R266).
 * Groups the same Halden queue cases into clusters so every count matches the Case Queue.
 * CL-0042 is the emerging checkout cluster from data/cluster; the rest are steady backlog themes.
 */
import { CLUSTER, QUEUE_CASES } from 'data/cluster';

/** Demo clock: the dashboard is looked at just after the CL-0042 spike. */
export const NOW = { date: '22/10/2026', time: '09:16' };

export const CLUSTERS = [
    {
        id: CLUSTER.id,
        label: 'Checkout timeouts',
        summary: CLUSTER.symptom,
        tone: 'red',
        severity: 'Emerging · Critical',
        impactRank: 1,
        velocity: { pct: 700, delta: 8, up: true },
        match: CLUSTER.confidence,
        agent: { done: 0, status: 'approval', note: 'Major incident proposal ready' },
        playbook: [
            'Group the 8 cases under one major incident',
            'Post a holding reply in each customer’s language',
            'Page the Checkout API owner and open a swarm channel',
            'Close child cases when the incident resolves',
        ],
        subjects: [],
    },
    {
        id: 'CL-0039',
        label: 'App connectivity',
        summary: 'Thermostat and battery apps lose their connection',
        tone: 'violet',
        severity: 'Rising · High',
        impactRank: 2,
        velocity: { pct: 40, delta: 3, up: true },
        match: 88,
        agent: { done: 4, status: 'running', note: 'Sending re-pair steps' },
        playbook: [
            'Send the Bluetooth re-pair guide',
            'Check firmware version from the device record',
            'Offer a remote reset when firmware is current',
        ],
        subjects: [
            'Smart thermostat app will not pair over Bluetooth',
            'Battery storage app shows offline',
            'Energy report in the app shows no data',
            'Home battery firmware update failed',
        ],
    },
    {
        id: 'CL-0040',
        label: 'Heat pump faults',
        summary: 'Noise, error codes and lost schedules after install',
        tone: 'orange',
        severity: 'Steady · High',
        impactRank: 3,
        velocity: { pct: 10, delta: 1, up: true },
        match: 81,
        agent: { done: 0, status: 'approval', note: 'Field visit playbook drafted' },
        playbook: [
            'Collect the unit serial and error code',
            'Book a field technician for hardware faults',
            'Send the schedule restore guide for power cuts',
        ],
        subjects: [
            'Heat pump making a loud humming noise at night',
            'Solar inverter shows error code E-21',
            'Mi termostato no muestra la temperatura',
            'Thermostat schedule resets after power cut',
        ],
    },
    {
        id: 'CL-0038',
        label: 'Delivery changes',
        summary: 'Customers changing dates, addresses or cancelling',
        tone: 'blue',
        severity: 'Steady · Medium',
        impactRank: 4,
        velocity: { pct: 5, delta: 1, up: false },
        match: 84,
        agent: { done: 7, status: 'running', note: 'Rebooking deliveries' },
        playbook: [
            'Look up the order and carrier slot',
            'Offer the next three delivery slots',
            'Cancel before dispatch when asked',
        ],
        subjects: [
            'Wie kann ich meinen Liefertermin ändern?',
            'Livraison prévue mais aucun transporteur',
            'Bestelling kwijt na adreswijziging',
            'Request to cancel order before dispatch',
            'Change delivery address on order HH-4471920',
        ],
    },
    {
        id: 'CL-0036',
        label: 'Billing and refunds',
        summary: 'Wrong VAT, duplicate charges and missing refunds',
        tone: 'teal',
        severity: 'Steady · Medium',
        impactRank: 5,
        velocity: { pct: 15, delta: 2, up: false },
        match: 79,
        agent: { done: 6, status: 'done', note: 'Resolved by agent' },
        playbook: [
            'Match the charge to the order in billing',
            'Reissue the invoice or start the refund',
            'Confirm the outcome to the customer',
        ],
        subjects: [
            'Invoice shows wrong VAT number',
            'Duplicate charge on my bank statement',
            'Promo code not applied to my order',
            'Refund for returned radiator valves not received',
        ],
    },
];

function clusterFor(c) {
    if (c.clusterId) return c.clusterId;
    return CLUSTERS.find((cluster) => cluster.subjects.includes(c.subject))?.id ?? '';
}

/** A stable per-case match score near its cluster's score. */
function matchScore(c, cluster) {
    if (!cluster) return 0;
    const seed = Number(c.number.slice(-3));
    return Math.min(99, cluster.match - 6 + (seed % 11));
}

const minutesOf = (opened) => {
    const [date, time] = opened.split(', ');
    const [h, m] = time.split(':').map(Number);
    return (date === NOW.date ? 24 * 60 : 0) + h * 60 + m;
};

const [nowH, nowM] = NOW.time.split(':').map(Number);
const NOW_MINUTES = 24 * 60 + nowH * 60 + nowM;

function ageLabel(opened) {
    const mins = NOW_MINUTES - minutesOf(opened);
    if (mins < 60) return `${mins}m`;
    if (mins < 24 * 60) return `${Math.floor(mins / 60)}h`;
    return `${Math.floor(mins / (24 * 60))}d`;
}

export const INTELLIGENCE_CASES = QUEUE_CASES.map((c) => {
    const clusterId = clusterFor(c);
    const cluster = CLUSTERS.find((item) => item.id === clusterId);
    return {
        ...c,
        clusterId,
        clusterLabel: cluster?.label ?? 'Unclustered',
        tone: cluster?.tone ?? 'neutral',
        score: matchScore(c, cluster),
        age: ageLabel(c.opened),
        isToday: c.opened.startsWith(NOW.date),
    };
});

export function casesInCluster(clusterId) {
    return INTELLIGENCE_CASES.filter((c) => c.clusterId === clusterId);
}
