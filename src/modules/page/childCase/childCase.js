import { LightningElement } from 'lwc';
import {
    CHILD_CASE,
    CLUSTER,
    INCIDENT_BROADCAST,
    MAJOR_INCIDENT_MANAGER,
    getClusterIncident,
    subscribeClusterIncident,
} from 'data/cluster';

/** Read-only fields sit two per row; long values (`wide`) take the full row. */
const withColumnClass = (field) => ({
    ...field,
    className: `slds-col slds-m-bottom_x-small ${field.wide ? 'slds-size_1-of-1' : 'slds-size_1-of-2'}`,
});

/**
 * Lena's view of Olivia's case once Maya links the cluster to a Major Incident (R266, CS Agent).
 * The case shows its parent incident and picks up incident updates without Lena replying.
 */
export default class ChildCase extends LightningElement {
    static renderMode = 'light';

    incident = getClusterIncident();
    childCase = CHILD_CASE;
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get linked() {
        return this.incident.proposed;
    }

    get accepted() {
        return this.incident.accepted;
    }

    get status() {
        return this.linked ? 'Waiting on Incident' : this.childCase.status;
    }

    get parentIncident() {
        return this.linked ? this.incident.number : 'None';
    }

    get alertClass() {
        return this.accepted
            ? 'slds-notify slds-notify_alert slds-theme_success c-child-alert'
            : 'slds-notify slds-notify_alert c-child-alert';
    }

    get alertIcon() {
        if (this.accepted) return 'utility:success';
        return this.linked ? 'utility:link' : 'utility:einstein';
    }

    get alertText() {
        if (this.accepted) {
            return `Linked to parent incident ${this.incident.number} · In Progress. Contact notified.`;
        }
        if (this.linked) {
            return `Linked to parent incident ${this.incident.number}.`;
        }
        return `Part of cluster ${CLUSTER.id} · ${CLUSTER.caseCount} similar cases.`;
    }

    get detailFields() {
        const c = this.childCase;
        return [
            { label: 'Case Number', value: c.number },
            { label: 'Status', value: this.status },
            { label: 'Contact', value: c.contact },
            { label: 'Country', value: c.country },
            { label: 'Priority', value: c.priority },
            { label: 'Channel', value: c.channel },
            { label: 'Order', value: c.order, wide: true },
            { label: 'Opened', value: c.opened },
            { label: 'Parent Incident', value: this.parentIncident },
        ].map(withColumnClass);
    }

    get incidentFields() {
        const i = this.incident;
        return [
            { label: 'Incident', value: i.number },
            { label: 'Status', value: this.accepted ? 'In Progress' : 'Proposed' },
            { label: 'Subject', value: i.subject, wide: true },
            { label: 'Incident Manager', value: this.accepted ? MAJOR_INCIDENT_MANAGER : 'Unassigned' },
        ].map(withColumnClass);
    }

    get objectLabel() {
        return `Case · ${this.childCase.number}`;
    }

    get pathSteps() {
        return [
            { value: 'new', label: 'New' },
            { value: 'waiting', label: 'Waiting on Incident' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
        ];
    }

    get currentStep() {
        return this.linked ? 'waiting' : 'new';
    }

    get feedItems() {
        const i = this.incident;
        const c = this.childCase;
        const items = [];
        if (this.accepted) {
            items.push(
                {
                    id: 'broadcast',
                    name: 'Agentforce',
                    time: INCIDENT_BROADCAST.sentAt,
                    icon: 'standard:bot',
                    body: `Incident update sent to ${c.contact} by email and portal: "${INCIDENT_BROADCAST.body}"`,
                },
                {
                    id: 'accepted',
                    name: MAJOR_INCIDENT_MANAGER,
                    time: 'Just now',
                    icon: 'standard:user',
                    body: `Changed the status of ${i.number} to In Progress.`,
                }
            );
        }
        if (this.linked) {
            items.push({
                id: 'linked',
                name: 'Agentforce',
                time: i.proposedAt,
                icon: 'standard:bot',
                body: `Linked this case to parent incident ${i.number}.`,
            });
        }
        items.push({
            id: 'customer',
            name: c.contact,
            time: `Today · ${CLUSTER.lastSeen} AM`,
            icon: 'standard:contact',
            body: c.description,
        });
        return items;
    }
}
