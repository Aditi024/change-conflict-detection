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
    caseColumns = CASE_COLUMNS;
    cases = CLUSTER_CASES.map((c) => ({ ...c, relationship: 'Child Case' }));
    suggestedCIs = CLUSTER.suggestedCIs;
    collapsedAuditIds = [];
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
            `Status updates on ${this.incident.number} post to all ${this.caseCount} child cases.`
        );
    }

    get proposalText() {
        return (
            `Created from Agentforce cluster ${CLUSTER.id} · ${this.caseCount} child cases · ` +
            `${CLUSTER.confidence}% confidence.`
        );
    }

    get acceptedText() {
        return (
            `Status: In Progress · Swarm channel ${this.incident.swarmChannel} · ` +
            `Update sent to ${this.caseCount} contacts.`
        );
    }

    get detailFields() {
        const i = this.incident;
        return [
            { label: 'Subject', value: i.subject, wide: true },
            { label: 'Reported Method', value: i.reportedMethod, wide: true },
            { label: 'Incident Number', value: i.number },
            { label: 'Impact', value: i.impact },
            { label: 'Urgency', value: i.urgency },
            { label: 'Status', value: this.status },
            { label: 'Major Incident', value: i.majorIncident ? 'Yes' : 'No' },
            { label: 'Detected', value: i.detected },
            { label: 'Category', value: i.category },
            { label: 'Sub Category', value: i.subCategory },
            { label: 'Incident Manager', value: this.accepted ? MAJOR_INCIDENT_MANAGER : 'Unassigned' },
            { label: 'Proposed By', value: i.proposedBy },
            { label: 'Child Cases', value: String(this.caseCount) },
        ].map((field) => ({
            ...field,
            className: `slds-col slds-m-bottom_x-small ${field.wide ? 'slds-size_1-of-1' : 'slds-size_1-of-2'}`,
        }));
    }

    get impactedCustomers() {
        return this.cases.map((c) => ({
            id: c.id,
            name: c.contact,
            meta: `${c.country} · Case ${c.number}`,
        }));
    }

    get objectLabel() {
        return `Major Incident · ${this.incident.number}`;
    }

    get impactedTitle() {
        return `Impacted Customers (${this.caseCount})`;
    }

    get pathSteps() {
        return [
            { value: 'proposed', label: 'Proposed' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'swarming', label: 'Swarming' },
            { value: 'restoring', label: 'Restoring' },
            { value: 'resolved', label: 'Resolved' },
        ];
    }

    get currentStep() {
        return this.accepted ? 'swarming' : 'proposed';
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
                title: 'Incident created',
                time: i.proposedAt,
                description: `Created by ${i.proposedBy} from the ${COMPANY.queue} queue · ${this.caseCount} child cases.`,
            },
        ];
        if (this.accepted) {
            items.push({
                id: 'accepted',
                title: 'Status changed to In Progress',
                time: 'Just now',
                description: `Incident Manager: ${MAJOR_INCIDENT_MANAGER} · Swarm channel ${i.swarmChannel}.`,
            });
        }
        return items.map((item) => {
            const open = !this.collapsedAuditIds.includes(item.id);
            return {
                ...item,
                className: `slds-timeline__item_expandable slds-timeline__item_event${open ? ' slds-is-open' : ''}`,
                ariaExpanded: String(open),
                toggleLabel: `Toggle details for ${item.title}`,
            };
        });
    }

    get feedItems() {
        const i = this.incident;
        const items = [
            {
                id: 'proposal',
                name: i.proposedBy,
                time: i.proposedAt,
                icon: 'standard:user',
                body: `Created this incident and linked ${this.caseCount} child cases.`,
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
                    body: `Sent a status update to ${this.caseCount} child case contacts.`,
                },
                {
                    id: 'swarm',
                    name: MAJOR_INCIDENT_MANAGER,
                    time: 'Just now',
                    icon: 'standard:user',
                    body: `Changed the status to In Progress and opened ${i.swarmChannel}.`,
                }
            );
        }
        return items;
    }

    handleTimelineToggle(event) {
        const { id } = event.currentTarget.dataset;
        this.collapsedAuditIds = this.collapsedAuditIds.includes(id)
            ? this.collapsedAuditIds.filter((collapsedId) => collapsedId !== id)
            : [...this.collapsedAuditIds, id];
    }

    handleAccept() {
        acceptClusterIncident();
    }
}
