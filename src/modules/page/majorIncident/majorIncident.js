import { LightningElement } from 'lwc';
import {
    CLUSTER,
    CLUSTER_CASES,
    COMPANY,
    MAJOR_INCIDENT_MANAGER,
    acceptClusterIncident,
    getClusterIncident,
    subscribeClusterIncident,
} from 'data/cluster';

const CASE_COLUMNS = [
    { label: 'Case Number', fieldName: 'number', initialWidth: 110 },
    { label: 'Subject', fieldName: 'subject', initialWidth: 260, wrapText: true },
    { label: 'Relationship', fieldName: 'relationship', initialWidth: 120 },
    { label: 'Status', fieldName: 'status', initialWidth: 90 },
    { label: 'Contact', fieldName: 'contact', initialWidth: 140 },
    { label: 'Country', fieldName: 'country', initialWidth: 100 },
    { label: 'Opened', fieldName: 'opened', initialWidth: 140 },
];

/**
 * Raj's view of the Major Incident Maya proposed from the cluster (R266 beat 6, Handoff).
 * Reuses the Service Console record layout from page-case-record.
 */
export default class MajorIncident extends LightningElement {
    static renderMode = 'light';

    incident = getClusterIncident();
    activeTab = 'feed';
    caseColumns = CASE_COLUMNS;
    cases = CLUSTER_CASES.map((c) => ({ ...c, relationship: 'Child Case' }));
    suggestedCIs = CLUSTER.suggestedCIs;
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get confidenceLabel() {
        return `${CLUSTER.confidence}% Confidence`;
    }

    get signals() {
        return CLUSTER.signals.map((signal) => ({
            ...signal,
            scoreLabel: `${signal.score}%`,
            ariaLabel: `${signal.label} match ${signal.score}%`,
        }));
    }

    get accepted() {
        return this.incident.accepted;
    }

    get status() {
        return this.accepted ? 'In Progress' : 'Proposed';
    }

    get caseCount() {
        return this.cases.length;
    }

    get childCasesLabel() {
        return `Child Cases (${this.caseCount})`;
    }

    get childCasesNote() {
        return (
            `These ${this.caseCount} cases are children of ${this.incident.number}. ` +
            'Status updates on this incident post to every child case.'
        );
    }

    get proposalText() {
        return (
            `Proposed by ${this.incident.proposedBy}, Customer Care Manager, from Agentforce cluster ${CLUSTER.id}: ` +
            `${this.caseCount} child cases, ${CLUSTER.confidence}% confidence. Review and accept to start the swarm.`
        );
    }

    get acceptedText() {
        return (
            `Major Incident accepted. Swarm started in ${this.incident.swarmChannel}, and a broadcast ` +
            `to ${this.caseCount} impacted customers is queued.`
        );
    }

    get detailFields() {
        const i = this.incident;
        return [
            { label: 'Subject', value: i.subject },
            { label: 'Incident Number', value: i.number },
            { label: 'Impact', value: i.impact },
            { label: 'Urgency', value: i.urgency },
            { label: 'Status', value: this.status },
            { label: 'Major Incident', value: i.majorIncident ? 'Yes' : 'No' },
            { label: 'Reported Method', value: i.reportedMethod },
            { label: 'Detected', value: i.detected },
            { label: 'Category', value: i.category },
            { label: 'Sub Category', value: i.subCategory },
            { label: 'Incident Manager', value: this.accepted ? MAJOR_INCIDENT_MANAGER : 'Unassigned' },
            { label: 'Proposed By', value: i.proposedBy },
            { label: 'Child Cases', value: String(this.caseCount) },
        ];
    }

    get impactedCustomers() {
        return this.cases.map((c) => ({
            id: c.id,
            name: c.contact,
            meta: `${c.country} · Case ${c.number}`,
        }));
    }

    get pathSteps() {
        const accepted = this.accepted;
        return [
            { id: 'proposed', label: 'Proposed', state: accepted ? 'done' : 'current' },
            { id: 'accepted', label: 'Accepted', state: accepted ? 'done' : 'upcoming' },
            { id: 'swarming', label: 'Swarming', state: accepted ? 'current' : 'upcoming' },
            { id: 'restoring', label: 'Restoring', state: 'upcoming' },
            { id: 'resolved', label: 'Resolved', state: 'upcoming' },
        ].map((step) => ({
            ...step,
            className: `c-path__step c-path__step_${step.state}`,
        }));
    }

    get auditItems() {
        const i = this.incident;
        const items = [
            {
                id: 'first',
                title: 'First matching case',
                time: `Today · ${CLUSTER.firstSeen} AM`,
                description: `${this.cases[this.cases.length - 1].contact} reported a checkout timeout.`,
            },
            {
                id: 'cluster',
                title: `Agentforce flagged cluster ${CLUSTER.id}`,
                time: `Today · ${CLUSTER.lastSeen} AM`,
                description: `${CLUSTER.caseCount} similar cases across ${CLUSTER.region} in ${CLUSTER.windowMinutes} minutes.`,
            },
            {
                id: 'proposed',
                title: `Proposed by ${i.proposedBy}`,
                time: i.proposedAt,
                description: `Created from the ${COMPANY.queue} queue with ${this.caseCount} child cases.`,
            },
        ];
        if (this.accepted) {
            items.push({
                id: 'accepted',
                title: `Accepted by ${MAJOR_INCIDENT_MANAGER}`,
                time: 'Just now',
                description: `Swarm started in ${i.swarmChannel}.`,
            });
        }
        return items;
    }

    get feedItems() {
        const i = this.incident;
        const items = [
            {
                id: 'proposal',
                name: i.proposedBy,
                time: i.proposedAt,
                icon: 'standard:user',
                body: `Proposed this Major Incident from the ${COMPANY.queue} queue. All ${this.caseCount} cluster cases are linked as child cases.`,
            },
            {
                id: 'summary',
                name: 'Agentforce',
                time: i.proposedAt,
                icon: 'standard:bot',
                body: i.description,
            },
        ];
        if (this.accepted) {
            items.unshift(
                {
                    id: 'broadcast',
                    name: 'Agentforce',
                    time: 'Just now',
                    icon: 'standard:bot',
                    body: `Drafted a status update for ${this.caseCount} impacted customers. Their cases will update automatically as this incident changes.`,
                },
                {
                    id: 'swarm',
                    name: MAJOR_INCIDENT_MANAGER,
                    time: 'Just now',
                    icon: 'standard:user',
                    body: `Accepted the incident and started a swarm in ${i.swarmChannel} with the Checkout API and Payment Gateway owners.`,
                }
            );
        }
        return items;
    }

    get isFeedTab() {
        return this.activeTab === 'feed';
    }

    get isCasesTab() {
        return this.activeTab === 'cases';
    }

    get isDetailsTab() {
        return this.activeTab === 'details';
    }

    get feedTabClass() {
        return this.tabClass('feed');
    }

    get casesTabClass() {
        return this.tabClass('cases');
    }

    get detailsTabClass() {
        return this.tabClass('details');
    }

    tabClass(tab) {
        return this.activeTab === tab ? 'c-feed__tab c-feed__tab_active' : 'c-feed__tab';
    }

    handleTab(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }

    handleAccept() {
        acceptClusterIncident();
    }
}
