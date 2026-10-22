/**
 * Mock data for the AI Case Clustering demo (R266, PCO-004).
 * Story: Maya (Customer Care Manager, EMEA) spots a "checkout timeout" spike.
 *
 * Company is fictional: Halden Home, an online retailer of home energy and
 * comfort products (smart thermostats, heat pumps, home batteries). ~11,000
 * employees across the EU and North America; customer care runs on Service
 * Cloud and internal IT moved from ServiceNow to Agentforce IT Service.
 * Profile mirrors live ITSM customers (Sunrun, CoolSys) without naming one.
 */

export const COMPANY = {
    name: 'Halden Home',
    storefront: 'halden.eu',
    queue: 'EMEA Customer Care',
};

export const CLUSTER = {
    id: 'CL-0042',
    symptom: 'Checkout times out at the payment step',
    caseCount: 8,
    windowMinutes: 12,
    newInLastFiveMinutes: 3,
    region: 'EMEA',
    countries: ['UK', 'Germany', 'France', 'Spain', 'Netherlands', 'Ireland', 'Italy', 'Poland'],
    suggestedCIs: ['Checkout API · halden.eu', 'Payment Gateway · EU-West'],
    firstSeen: '09:02',
    lastSeen: '09:14',
    confidence: 94,
    // The four clustering signals from R266 Flow 2, each with its own match score (they average to the 94%).
    signals: [
        { id: 'description', label: 'Description', score: 96, detail: 'Same symptom, written in 5 languages' },
        { id: 'cis', label: 'Affected CIs', score: 93, detail: 'Checkout API and Payment Gateway' },
        { id: 'geography', label: 'Geography', score: 91, detail: '8 countries, all in EMEA' },
        { id: 'time', label: 'Time of arrival', score: 97, detail: '8 cases in 12 minutes' },
    ],
};

const OPENED_DATE = '22/10/2026';

const queueCase = ({ number, subject, contact, country, channel, priority, time, date = OPENED_DATE, status = 'New', clusterId = '' }) => ({
    id: number,
    number,
    subject,
    contact,
    country,
    channel,
    priority,
    status,
    opened: `${date}, ${time}`,
    clusterId,
});

const inCluster = (fields) => queueCase({ ...fields, clusterId: CLUSTER.id });

// Everyday backlog behind the cluster: older, unrelated cases so the queue feels real.
const BACKLOG_SUBJECTS = [
    'Heat pump making a loud humming noise at night',
    'Smart thermostat app will not pair over Bluetooth',
    'Invoice shows wrong VAT number',
    'Installer arrived without the right mounting kit',
    'Wie kann ich meinen Liefertermin ändern?',
    'Home battery firmware update failed',
    'Request to cancel order before dispatch',
    'Radiator valves missing from delivered box',
    'Garantie für Wärmepumpe verlängern',
    'Thermostat schedule resets after power cut',
    'Promo code not applied to my order',
    'Livraison prévue mais aucun transporteur',
    'Warranty registration form keeps erroring',
    'Need a copy of my installation certificate',
    'Solar inverter shows error code E-21',
    'Duplicate charge on my bank statement',
    'Mi termostato no muestra la temperatura',
    'Question about financing options for heat pumps',
    'Return label never arrived by email',
    'Energy report in the app shows no data',
    'Bestelling kwijt na adreswijziging',
    'Battery storage app shows offline',
    'Book a maintenance visit for my boiler swap',
    'Change of ownership for installed heat pump',
];

const BACKLOG_CONTACTS = [
    ['Liam Walsh', 'Ireland'], ['Anna Schmidt', 'Germany'], ['Pierre Dubois', 'France'],
    ['Emma de Jong', 'Netherlands'], ['Javier Ruiz', 'Spain'], ['Giulia Bianchi', 'Italy'],
    ['Oskar Nilsson', 'Sweden'], ['Freya Hansen', 'Denmark'], ['Mateusz Kowalski', 'Poland'],
    ['Charlotte Hughes', 'UK'], ['Lukas Gruber', 'Austria'], ['Margaux Petit', 'France'],
    ['Sofia Costa', 'Portugal'], ['Ruben Peeters', 'Belgium'], ['Aino Virtanen', 'Finland'],
    ['Felix Wagner', 'Germany'], ['Chloé Martin', 'France'], ['James Taylor', 'UK'],
    ['Elena Moreno', 'Spain'], ['Noah Meier', 'Switzerland'], ['Ingrid Berg', 'Norway'],
];

const BACKLOG_CHANNELS = ['Email', 'Web', 'Phone', 'Chat', 'Email', 'Web', 'Phone'];
const BACKLOG_PRIORITIES = ['Medium', 'Low', 'Medium', 'High', 'Low'];
const BACKLOG_STATUSES = ['New', 'Working', 'New', 'On Hold', 'Escalated', 'Working'];
const BACKLOG_SIZE = 60;

const pad = (n) => String(n).padStart(2, '0');

function buildBacklog() {
    const cases = [];
    let minutes = 8 * 60 + 55; // 08:55 today, counting back
    let date = OPENED_DATE;
    for (let i = 0; i < BACKLOG_SIZE; i++) {
        if (minutes < 0) {
            minutes += 24 * 60;
            date = '21/10/2026';
        }
        const [contact, country] = BACKLOG_CONTACTS[i % BACKLOG_CONTACTS.length];
        cases.push(queueCase({
            number: String(5218686 - i * 7).padStart(8, '0'),
            subject: BACKLOG_SUBJECTS[i % BACKLOG_SUBJECTS.length],
            contact,
            country,
            channel: BACKLOG_CHANNELS[i % BACKLOG_CHANNELS.length],
            priority: BACKLOG_PRIORITIES[i % BACKLOG_PRIORITIES.length],
            status: BACKLOG_STATUSES[i % BACKLOG_STATUSES.length],
            time: `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
            date,
        }));
        minutes -= 6 + ((i * 5) % 11); // irregular 6-16 minute gaps
    }
    return cases;
}

export const QUEUE_CASES = [
    inCluster({ number: '05218734', subject: 'Checkout keeps timing out when I pay for my heat pump order', contact: 'Olivia Bennett', country: 'UK', channel: 'Web', priority: 'High', time: '09:14' }),
    queueCase({ number: '05218731', subject: 'Installer has not confirmed my thermostat fitting date', contact: 'Thomas Müller', country: 'Germany', channel: 'Email', priority: 'Medium', time: '09:13' }),
    inCluster({ number: '05218729', subject: 'Zahlungsseite lädt endlos, dann Fehler', contact: 'Jonas Weber', country: 'Germany', channel: 'Chat', priority: 'High', time: '09:12' }),
    inCluster({ number: '05218726', subject: 'Order failed at payment, was my card charged?', contact: 'Camille Laurent', country: 'France', channel: 'Web', priority: 'High', time: '09:11' }),
    queueCase({ number: '05218722', subject: 'Home battery delivered with damaged packaging', contact: 'Sophie Janssen', country: 'Belgium', channel: 'Email', priority: 'Medium', time: '09:10' }),
    inCluster({ number: '05218719', subject: 'Timeout when placing order for smart thermostat', contact: 'Lucía García', country: 'Spain', channel: 'Web', priority: 'High', time: '09:09' }),
    inCluster({ number: '05218715', subject: 'Cannot complete purchase, payment page times out', contact: 'Daan de Vries', country: 'Netherlands', channel: 'Phone', priority: 'High', time: '09:07' }),
    queueCase({ number: '05218712', subject: 'Refund for returned radiator valves not received', contact: 'Erik Lindqvist', country: 'Sweden', channel: 'Email', priority: 'Medium', time: '09:06' }),
    inCluster({ number: '05218708', subject: 'Checkout stuck on "Processing payment"', contact: 'Siobhan Murphy', country: 'Ireland', channel: 'Chat', priority: 'High', time: '09:05' }),
    inCluster({ number: '05218705', subject: 'Payment step timed out twice, basket still full', contact: 'Marco Rossi', country: 'Italy', channel: 'Web', priority: 'Medium', time: '09:04' }),
    queueCase({ number: '05218701', subject: 'Change delivery address on order HH-4471920', contact: 'Hannah Novak', country: 'Austria', channel: 'Web', priority: 'Low', time: '09:03' }),
    inCluster({ number: '05218698', subject: 'Checkout timeout in the Halden app', contact: 'Zofia Nowak', country: 'Poland', channel: 'Web', priority: 'High', time: '09:02' }),
    queueCase({ number: '05218690', subject: 'Password reset email not arriving', contact: 'Ines Carvalho', country: 'Portugal', channel: 'Email', priority: 'Low', time: '08:58' }),
    ...buildBacklog(),
];

export const CLUSTER_CASES = QUEUE_CASES.filter((c) => c.clusterId === CLUSTER.id);

export const MAJOR_INCIDENT_MANAGER = 'Raj';

/** Defaults for the Major Incident Maya proposes; her New Incident form can override the editable fields. */
const INCIDENT_DEFAULTS = {
    number: 'INC-00004217',
    subject: `${CLUSTER.region} Checkout Outage — Cluster of ${CLUSTER.caseCount} Related Cases`,
    description:
        `Multiple customers reporting checkout timeouts at the payment step across the ${CLUSTER.region} region. ` +
        `Affected CI: ${CLUSTER.suggestedCIs[0]}. ${CLUSTER.caseCount} cases detected within a ` +
        `${CLUSTER.windowMinutes}-minute window with ${CLUSTER.confidence}% clustering confidence.`,
    impact: '1-High',
    urgency: 'High',
    majorIncident: true,
    reportedMethod: 'AI Detection — Agentforce',
    detected: 'Today · 9:14 AM',
    category: 'Application',
    subCategory: 'Checkout & Payments',
    proposedBy: 'Maya',
    proposedAt: 'Today · 9:16 AM',
    swarmChannel: '#inc-4217-eu-checkout',
};

// Session state shared by Maya's queue (propose) and Raj's console (accept).
const incidentListeners = new Set();
const incidentState = { proposed: false, accepted: false, fields: {} };

function emitIncident() {
    const snapshot = getClusterIncident();
    incidentListeners.forEach((listener) => listener(snapshot));
}

export function getClusterIncident() {
    return {
        ...INCIDENT_DEFAULTS,
        ...incidentState.fields,
        proposed: incidentState.proposed,
        accepted: incidentState.accepted,
    };
}

export function subscribeClusterIncident(listener) {
    incidentListeners.add(listener);
    return () => incidentListeners.delete(listener);
}

export function proposeClusterIncident({ subject, description, impact, urgency, category, subCategory } = {}) {
    incidentState.fields = { subject, description, impact, urgency, category, subCategory };
    // Drop empty values so the defaults still show.
    Object.keys(incidentState.fields).forEach((key) => {
        if (!incidentState.fields[key]) delete incidentState.fields[key];
    });
    incidentState.proposed = true;
    emitIncident();
}

export function acceptClusterIncident() {
    incidentState.proposed = true;
    incidentState.accepted = true;
    emitIncident();
}

/** Queue cases with the Parent Incident field filled in once the cluster's incident is proposed. */
export function withParentIncident(cases, incident = getClusterIncident()) {
    return cases.map((c) => ({
        ...c,
        parentIncident: incident.proposed && c.clusterId === CLUSTER.id ? incident.number : '',
    }));
}

export const CS_AGENT = 'Lena Hoffmann';

/** Olivia's case: the child case Lena works and the case Olivia sees in the Halden portal. */
export const CHILD_CASE = {
    ...CLUSTER_CASES[0],
    email: 'olivia.bennett@example.co.uk',
    order: 'HH-4472518 · Air-source heat pump',
    description:
        'I have tried to pay for my heat pump order three times this morning and the payment page times out ' +
        'every time. Has my card been charged?',
};

/** Self-service topics on the Halden Home portal. */
export const HELP_TOPICS = [
    { id: 'delivery', label: 'Track my delivery', icon: 'utility:truck' },
    { id: 'returns', label: 'Returns and refunds', icon: 'utility:undo' },
    { id: 'payments', label: 'Payments and billing', icon: 'utility:moneybag' },
    { id: 'installation', label: 'Installation visits', icon: 'utility:event' },
];

/** The customer update Raj's acceptance sends to every child case's contact (R264 broadcast). */
export const INCIDENT_BROADCAST = {
    title: `Checkout issue on ${COMPANY.storefront}`,
    body:
        'Some customers in Europe cannot complete payment at checkout. Our engineers are working on a fix, ' +
        'and orders that timed out were not charged. Next update by 10:00 AM.',
    sentAt: 'Just now',
};
