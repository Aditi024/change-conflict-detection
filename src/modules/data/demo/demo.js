/**
 * Shared demo fixtures and session state for the Apex Fiber theater prototype.
 * Incident ID, ETA, priority, and impact counts stay consistent across Help Agent,
 * Coworker, and broadcast scenes.
 */

const listeners = new Set();

export const INCIDENT = {
    id: 'INC-00003115',
    number: 'INC-00003115',
    title: 'Bangalore Regional Fiber Cut',
    subject: 'Fiber internet outage',
    priority: 'P1 — Critical',
    priorityShort: 'Critical',
    status: 'Working',
    eta: '2 hours',
    firstSeen: '9/11/26, 9:18 AM',
    owner: 'Sandeep Kumar',
    affectedCi: 'Bangalore Fiber Line 1',
    assetId: 'i-0fcbb4af985e89e7e',
    impactedAccountCount: 12,
    openCaseCount: 3,
};

export const CUSTOMER = {
    name: 'Ankit Agarwal',
    firstName: 'Ankit',
    title: 'IT Director',
    account: 'Bangalore Tech Corp',
    email: 'ankit.agarwal@blrtech.example',
};

export const PERSONAS = {
    maya: {
        id: 'maya',
        name: 'Maya',
        firstName: 'Maya',
        initials: 'M',
        role: 'Customer Care Manager, EMEA · Halden Home',
        appId: 'csm',
    },
    ankit: {
        id: 'ankit',
        name: 'Ankit Agarwal',
        firstName: 'Ankit',
        initials: 'AA',
        role: 'Customer · Bangalore Tech Corp',
        appId: 'portal',
    },
    chris: {
        id: 'chris',
        name: 'Chris Baker',
        firstName: 'Chris',
        initials: 'CB',
        role: 'CSR · Service Console',
        appId: 'service',
        path: '/service/cases',
    },
    raj: {
        id: 'raj',
        name: 'Raj',
        firstName: 'Raj',
        initials: 'R',
        role: 'Major Incident Manager · Service Console',
        appId: 'service',
        path: '/service/major-incident',
    },
    lena: {
        id: 'lena',
        name: 'Lena Hoffmann',
        firstName: 'Lena',
        initials: 'LH',
        role: 'CS Agent, EMEA Customer Care · Halden Home',
        appId: 'csm',
        path: '/csm/case',
    },
    olivia: {
        id: 'olivia',
        name: 'Olivia Bennett',
        firstName: 'Olivia',
        initials: 'OB',
        role: 'Customer · Halden Home',
        appId: 'halden',
        path: '/halden',
    },
    sandeep: {
        id: 'sandeep',
        name: 'Sandeep Kumar',
        firstName: 'Sandeep',
        initials: 'SK',
        role: 'IT Operations · Agentic IT Service Desk',
        appId: 'itsm',
    },
};

export const SCENARIOS = [
    {
        id: 'clustering',
        label: 'R266 · Case Clustering',
        description: 'Emerging cluster to Major Incident',
        personaIds: ['maya', 'raj', 'lena', 'olivia'],
    },
    {
        id: 'reactive',
        label: 'Part 1 · Reactive',
        description: 'Case-to-incident flow',
        personaIds: ['ankit', 'chris'],
        // Earlier demo stories stay routable but are hidden from the presenter bar.
        hidden: true,
    },
    {
        id: 'proactive',
        label: 'Part 2 - IT specialist - Proactive',
        description: 'Incident-to-customer flow',
        personaIds: ['sandeep'],
        hidden: true,
    },
];

/** Persona for an app; a scenario that has its own persona in that app (e.g. Raj in R266) wins. */
export function personaForApp(appId, scenarioId) {
    const scenario = SCENARIOS.find((item) => item.id === scenarioId);
    const scoped = scenario?.personaIds.map((id) => PERSONAS[id]).find((p) => p.appId === appId);
    if (scoped) return scoped;
    if (appId === 'csm') return PERSONAS.maya;
    if (appId === 'service') return PERSONAS.chris;
    if (appId === 'itsm') return PERSONAS.sandeep;
    if (appId === 'halden') return PERSONAS.olivia;
    return PERSONAS.ankit;
}

export function scenarioForApp(appId) {
    if (appId === 'csm' || appId === 'halden') return 'clustering';
    return appId === 'itsm' ? 'proactive' : 'reactive';
}

export const CASE_RECORD = {
    id: '00001024',
    number: '00001024',
    subject: 'Total Internet Outage at Bangalore Office',
    description:
        'Complete service interruption in Bangalore headquarters. Entire team is offline.',
    priority: 'High',
    status: 'New',
    origin: 'Experience Cloud',
};

export const IMPACTED_ACCOUNTS = [
    { id: 'a1', name: 'Bangalore Tech Corp', contact: 'Ankit Agarwal', tier: 'Strategic' },
    { id: 'a2', name: 'Nimbus Payments', contact: 'Priya Shah', tier: 'Enterprise' },
    { id: 'a3', name: 'Deccan Health Systems', contact: 'Rahul Iyer', tier: 'Enterprise' },
    { id: 'a4', name: 'Harbor Logistics', contact: 'Meera Rao', tier: 'Enterprise' },
    { id: 'a5', name: 'Lotus Retail Group', contact: 'Kavya Nair', tier: 'Enterprise' },
    { id: 'a6', name: 'Summit Bank APAC', contact: 'Arjun Mehta', tier: 'Strategic' },
    { id: 'a7', name: 'Orbit Media', contact: 'Neha Kapoor', tier: 'Enterprise' },
    { id: 'a8', name: 'Cauvery Foods', contact: 'Vikram Reddy', tier: 'Enterprise' },
    { id: 'a9', name: 'Indigo Labs', contact: 'Sana Qureshi', tier: 'Enterprise' },
    { id: 'a10', name: 'Peninsula Hotels', contact: 'David Chen', tier: 'Strategic' },
];

export const IMPACTED_ASSETS = [
    {
        id: 'i-0fcbb4af985e89e7e',
        name: 'Bangalore Fiber Line 1',
        type: 'Fiber circuit',
        account: 'Bangalore Tech Corp',
    },
    {
        id: 'i-0aa11bb22cc33dd44',
        name: 'Bangalore POP Router 1',
        type: 'Network device',
        account: 'Bangalore Tech Corp',
    },
    {
        id: 'i-0bb22cc33dd44ee55',
        name: 'Chennai Regional Fiber Line 2',
        type: 'Fiber circuit',
        account: 'Nimbus Payments',
    },
    {
        id: 'i-0cc33dd44ee55ff66',
        name: 'Hyderabad Edge Switch 4',
        type: 'Network device',
        account: 'Deccan Health Systems',
    },
];

export const AFFECTED_CIS = [
    {
        id: 'i-0fcbb4af985e89e7e',
        name: 'Bangalore Fiber Line 1',
        ciClass: 'Fiber circuit',
        owner: 'Sandeep Kumar',
        asset: 'i-0fcbb4af985e89e7e',
    },
];

export const IMPACTED_CIS = [
    {
        id: 'ci-pop-1',
        name: 'Bangalore POP Router 1',
        ciClass: 'Network device',
        owner: 'Sandeep Kumar',
        asset: 'i-0aa11bb22cc33dd44',
    },
    {
        id: 'ci-edge-blr',
        name: 'Bangalore Edge Switch 2',
        ciClass: 'Network device',
        owner: 'Sandeep Kumar',
        asset: 'i-0dd44ee55ff6677aa',
    },
    {
        id: 'ci-chennai',
        name: 'Chennai Regional Fiber Line 2',
        ciClass: 'Fiber circuit',
        owner: 'Network Operations',
        asset: 'i-0bb22cc33dd44ee55',
    },
    {
        id: 'ci-hyd',
        name: 'Hyderabad Edge Switch 4',
        ciClass: 'Network device',
        owner: 'Network Operations',
        asset: 'i-0cc33dd44ee55ff66',
    },
];

export const SERVICE_GRAPH = {
    nodes: [
        {
            id: 'fiber',
            name: 'Bangalore Fiber Line 1',
            typeLabel: 'Fiber circuit',
            icon: 'utility:wifi',
            tone: 'fiber',
            x: 48,
            y: 176,
            root: true,
            incident: true,
            warning: true,
        },
        {
            id: 'pop',
            name: 'Bangalore POP Router 1',
            typeLabel: 'Network device',
            icon: 'utility:hierarchy',
            tone: 'network',
            x: 368,
            y: 0,
        },
        {
            id: 'edge',
            name: 'Bangalore Edge Switch 2',
            typeLabel: 'Network device',
            icon: 'utility:hierarchy',
            tone: 'network',
            x: 368,
            y: 64,
        },
        {
            id: 'chennai',
            name: 'Chennai Regional Fiber Line 2',
            typeLabel: 'Fiber circuit',
            icon: 'utility:wifi',
            tone: 'fiber',
            x: 368,
            y: 192,
        },
        {
            id: 'hyd',
            name: 'Hyderabad Edge Switch 4',
            typeLabel: 'Network device',
            icon: 'utility:hierarchy',
            tone: 'network',
            x: 368,
            y: 320,
        },
        {
            id: 'blrtech',
            name: 'Bangalore Tech Corp',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 0,
            incident: true,
        },
        {
            id: 'nimbus',
            name: 'Nimbus Payments',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 64,
        },
        {
            id: 'lotus',
            name: 'Lotus Retail Group',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 128,
        },
        {
            id: 'deccan',
            name: 'Deccan Health Systems',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 192,
        },
        {
            id: 'summit',
            name: 'Summit Bank APAC',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 256,
        },
        {
            id: 'harbor',
            name: 'Harbor Logistics',
            typeLabel: 'Business service',
            icon: 'utility:company',
            tone: 'account',
            x: 688,
            y: 320,
        },
    ],
    edges: [
        { id: 'e1', from: 'fiber', to: 'pop', incident: true },
        { id: 'e2', from: 'fiber', to: 'edge' },
        { id: 'e3', from: 'fiber', to: 'chennai' },
        { id: 'e4', from: 'fiber', to: 'hyd' },
        { id: 'e5', from: 'pop', to: 'blrtech', incident: true },
        { id: 'e6', from: 'edge', to: 'nimbus' },
        { id: 'e7', from: 'edge', to: 'lotus' },
        { id: 'e8', from: 'chennai', to: 'deccan' },
        { id: 'e9', from: 'chennai', to: 'summit' },
        { id: 'e10', from: 'hyd', to: 'harbor' },
    ],
};

export const IMPACTED_CONTACTS = [
    {
        id: 'c-ankit',
        name: 'Ankit Agarwal',
        account: 'Bangalore Tech Corp',
        email: 'ankit.agarwal@blrtech.example',
        phone: '(80) 4000-1024',
    },
    {
        id: 'c-priya',
        name: 'Priya Shah',
        account: 'Nimbus Payments',
        email: 'priya.shah@nimbus.example',
        phone: '(80) 4000-2218',
    },
    {
        id: 'c-rahul',
        name: 'Rahul Iyer',
        account: 'Deccan Health Systems',
        email: 'rahul.iyer@deccan.example',
        phone: '(80) 4000-3341',
    },
    {
        id: 'c-meera',
        name: 'Meera Rao',
        account: 'Harbor Logistics',
        email: 'meera.rao@harbor.example',
        phone: '(80) 4000-4472',
    },
];

export const RELATED_CASES = [
    {
        id: '00001024',
        subject: 'Total Internet Outage at Bangalore Office',
        account: 'Bangalore Tech Corp',
        contact: 'Ankit Agarwal',
        status: 'New',
    },
    {
        id: '00001018',
        subject: 'Intermittent packet loss — Bangalore DC',
        account: 'Nimbus Payments',
        contact: 'Priya Shah',
        status: 'Working',
    },
    {
        id: '00001021',
        subject: 'VPN dropouts after morning failover',
        account: 'Deccan Health Systems',
        contact: 'Rahul Iyer',
        status: 'New',
    },
];

const EXISTING_CASES = [
    {
        id: '00001042',
        subject: 'VPN connectivity drops intermittently',
        category: 'Network Issue',
        status: 'In Progress',
        priority: 'High',
        dateCreated: 'Jul 22, 2026',
        isNew: false,
    },
    {
        id: '00001038',
        subject: 'Unable to access SharePoint site',
        category: 'Access Request',
        status: 'Open',
        priority: 'Medium',
        dateCreated: 'Jul 20, 2026',
        isNew: false,
    },
    {
        id: '00001035',
        subject: 'Outlook crashes on startup',
        category: 'Software Bug',
        status: 'Resolved',
        priority: 'High',
        dateCreated: 'Jul 18, 2026',
        isNew: false,
    },
    {
        id: '00001031',
        subject: 'New laptop setup request',
        category: 'Hardware',
        status: 'Pending',
        priority: 'Low',
        dateCreated: 'Jul 17, 2026',
        isNew: false,
    },
    {
        id: '00001027',
        subject: 'Database query timeout errors',
        category: 'Software Bug',
        status: 'In Progress',
        priority: 'Critical',
        dateCreated: 'Jul 15, 2026',
        isNew: false,
    },
    {
        id: '00001021',
        subject: 'Printer not showing in print queue',
        category: 'Hardware',
        status: 'Open',
        priority: 'Medium',
        dateCreated: 'Jul 12, 2026',
        isNew: false,
    },
];

const NEW_CASE = {
    id: CASE_RECORD.number,
    subject: CASE_RECORD.subject,
    category: 'Network Issue',
    status: 'New',
    priority: 'High',
    dateCreated: 'Sep 11, 2026',
    isNew: true,
};

const state = {
    caseSubmitted: false,
    ticketSubmitted: false,
    caseLinked: false,
    associated: false,
    notified: false,
    draftReady: false,
    broadcastSent: false,
};

function emit() {
    const snapshot = getState();
    listeners.forEach((listener) => listener(snapshot));
}

export function getState() {
    return { ...state };
}

export function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function submitCase() {
    state.caseSubmitted = true;
    state.ticketSubmitted = true;
    emit();
}

export function submitTicket() {
    submitCase();
}

export function getCases() {
    return state.caseSubmitted ? [NEW_CASE, ...EXISTING_CASES] : [...EXISTING_CASES];
}

export function getTickets() {
    return getCases();
}

export function linkCase() {
    state.caseLinked = true;
    emit();
}

export function associateImpact() {
    state.associated = true;
    emit();
}

export function queueNotify() {
    state.notified = true;
    emit();
}

export function markDraftReady() {
    state.draftReady = true;
    emit();
}

export function sendBroadcast() {
    state.broadcastSent = true;
    emit();
}

export const AI_DRAFT = `Dear B2B Partner,

We have detected a fiber cut impacting your service in the Bangalore area (Incident ${INCIDENT.number}). Our engineers are onsite, and we expect full restoration within ${INCIDENT.eta}.

We understand how disruptive this is and appreciate your patience while we restore the service.

Apex Fiber Network Operations`;
