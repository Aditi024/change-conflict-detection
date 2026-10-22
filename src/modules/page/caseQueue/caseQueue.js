import { LightningElement } from 'lwc';
import {
    COMPANY,
    CLUSTER,
    QUEUE_CASES,
    getClusterIncident,
    subscribeClusterIncident,
    withParentIncident,
} from 'data/cluster';

const COLUMNS = [
    { label: 'Case Number', fieldName: 'number', initialWidth: 120 },
    { label: 'Subject', fieldName: 'subject', initialWidth: 300, wrapText: true },
    { label: 'Status', fieldName: 'status', initialWidth: 100 },
    { label: 'Parent Incident', fieldName: 'parentIncident', initialWidth: 140 },
    { label: 'Contact Name', fieldName: 'contact', initialWidth: 150 },
    { label: 'Country', fieldName: 'country', initialWidth: 110 },
    { label: 'Channel', fieldName: 'channel', initialWidth: 90 },
    { label: 'Priority', fieldName: 'priority', initialWidth: 90 },
    { label: 'Date/Time Opened', fieldName: 'opened', initialWidth: 160 },
    { label: 'AI Cluster', fieldName: 'clusterId', initialWidth: 100 },
];

const PAGE_SIZE = 15;

/**
 * EMEA Customer Care queue. The Emerging Cluster nudge arrives in the Agentforce panel.
 * Beat 3 of the demo story: the nudge.
 */
export default class CaseQueue extends LightningElement {
    static renderMode = 'light';

    cluster = CLUSTER;
    columns = COLUMNS;
    showCard = true; // shows the cluster filter button
    clusterOnly = false;
    pageSize = PAGE_SIZE;
    page = 1;
    incident = getClusterIncident();
    _unsub;

    connectedCallback() {
        // Proposing the incident makes the cluster cases its children, so the Parent Incident column fills in.
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get cases() {
        const cases = withParentIncident(QUEUE_CASES, this.incident);
        return this.clusterOnly ? cases.filter((c) => c.clusterId === CLUSTER.id) : cases;
    }

    get pagedCases() {
        const start = (this.page - 1) * this.pageSize;
        return this.cases.slice(start, start + this.pageSize);
    }

    get listTitle() {
        return `${COMPANY.queue} · Open Cases`;
    }

    get metaText() {
        const n = this.cases.length;
        return this.clusterOnly
            ? `${n} cases in cluster ${CLUSTER.id}${this.incident.proposed ? ` · child cases of ${this.incident.number}` : ''}`
            : `${n} items · Sorted by Date/Time Opened · Updated a few seconds ago`;
    }

    get filterLabel() {
        return this.clusterOnly ? 'Show all cases' : 'Show cluster cases';
    }

    handleToggleFilter() {
        this.clusterOnly = !this.clusterOnly;
        this.page = 1;
    }

    handlePageChange(event) {
        this.page = event.detail.page;
    }
}
