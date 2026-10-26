import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { getClusterIncident, subscribeClusterIncident } from 'data/cluster';
import { CLUSTERS, INTELLIGENCE_CASES, NOW, casesInCluster } from 'data/caseIntelligence';

const LIVE_ROWS = 8;

// Bubble centres in the 600 × 320 map, by business-impact rank; radii grow with case count.
const MAP_SLOTS = [
    [230, 170],
    [420, 95],
    [480, 235],
    [85, 95],
    [110, 240],
];

const STATUS = {
    approval: { label: 'Needs approval', className: 'c-chip c-chip_warning' },
    running: { label: 'Agent resolving', className: 'c-chip c-chip_info' },
    done: { label: 'Resolved by agent', className: 'c-chip c-chip_success' },
};

const toneClass = (base, tone) => `${base} c-tone_${tone}`;

/**
 * Maya's landing page: live case intake, the cluster map and the clusters ranked by impact.
 * Modern take on SLDS: SLDS type and hooks, soft surfaces instead of bordered cards.
 */
export default class CaseIntelligence extends LightningElement {
    static renderMode = 'light';

    selectedId = '';
    expandedIds = [];
    approvedIds = [];
    incident = getClusterIncident();
    lastRefreshed = NOW.time;
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get clusters() {
        return CLUSTERS.map((cluster) => {
            const cases = casesInCluster(cluster.id);
            const total = cases.length;
            const open = cases.filter((c) => c.status !== 'Closed').length;
            const status = this._statusFor(cluster);
            const done = status === 'done' ? total : cluster.agent.done;
            const expanded = this.expandedIds.includes(cluster.id);
            const selected = this.selectedId === cluster.id;
            const v = cluster.velocity;
            return {
                ...cluster,
                total,
                open,
                status,
                statusLabel: STATUS[status].label,
                statusClass: STATUS[status].className,
                needsApproval: status === 'approval' && cluster.id !== CLUSTERS[0].id,
                agentLabel: `${done}/${total}`,
                agentNote: this.approvedIds.includes(cluster.id) ? 'Playbook approved · running' : cluster.agent.note,
                agentBarClass: `c-meter__fill c-meter__fill_${status} ${this._widthClass((done / total) * 100)}`,
                matchLabel: `${cluster.match}%`,
                matchBarClass: toneClass(`c-meter__fill ${this._widthClass(cluster.match)}`, cluster.tone),
                velocityLabel: `${v.up ? '↗' : '↘'} ${v.pct}%`,
                velocityDelta: `${v.up ? '+' : '−'}${v.delta} in 1h`,
                velocityClass: v.up && v.pct >= 100 ? 'c-velocity c-velocity_hot' : 'c-velocity',
                dotClass: toneClass('c-dot', cluster.tone),
                rowClass: `c-table__row c-table__row_cluster${selected ? ' is-selected' : ''}`,
                expanded,
                ariaExpanded: String(expanded),
                toggleIcon: expanded ? 'utility:chevrondown' : 'utility:chevronright',
                toggleLabel: `${expanded ? 'Hide' : 'Show'} playbook for ${cluster.label}`,
                playbookSteps: cluster.playbook.map((text, index) => this._step(text, index, status)),
                selectLabel: `Review ${cluster.label}`,
            };
        });
    }

    get mapBubbles() {
        return this.clusters.map((cluster, index) => {
            const [cx, cy] = MAP_SLOTS[index];
            const r = Math.round(30 + cluster.total * 3.5);
            const selected = this.selectedId === cluster.id;
            const emerging = cluster.severity.startsWith('Emerging');
            return {
                id: cluster.id,
                cx,
                cy,
                r,
                pulseR: r + 8,
                emerging,
                countY: cy - 2,
                labelY: cy + 16,
                count: cluster.total,
                label: cluster.label,
                groupClass: toneClass(`c-map__bubble${selected ? ' is-selected' : ''}`, cluster.tone),
                ariaLabel: `${cluster.label}, ${cluster.total} cases, ${cluster.severity}`,
                ariaPressed: String(selected),
            };
        });
    }

    get legend() {
        return this.clusters.map((cluster) => ({
            id: cluster.id,
            label: cluster.label,
            meta: cluster.severity,
            dotClass: cluster.dotClass,
        }));
    }

    get metrics() {
        const all = INTELLIGENCE_CASES;
        const today = all.filter((c) => c.isToday);
        const clustered = all.filter((c) => c.clusterId);
        const lastHour = all.filter((c) => c.isToday && c.age.endsWith('m'));
        const emerging = CLUSTERS.filter((c) => c.severity.startsWith('Emerging')).length;
        return [
            { id: 'open', label: 'Open cases', value: all.length, meta: `${today.length} opened today` },
            { id: 'clusters', label: 'Active clusters', value: CLUSTERS.length, meta: `${emerging} emerging`, hot: emerging > 0 },
            {
                id: 'clustered',
                label: 'Clustered automatically',
                value: `${Math.round((clustered.length / all.length) * 100)}%`,
                meta: `${all.length - clustered.length} cases still unclustered`,
            },
            {
                id: 'hour',
                label: 'New in the last hour',
                value: lastHour.length,
                meta: `${lastHour.filter((c) => c.priority === 'High').length} high priority`,
            },
        ].map((metric) => ({
            ...metric,
            metaClass: metric.hot ? 'c-metric__meta c-metric__meta_hot' : 'c-metric__meta',
        }));
    }

    get liveCases() {
        return INTELLIGENCE_CASES.slice(0, LIVE_ROWS).map((c) => ({
            ...c,
            scoreLabel: c.clusterId ? String(c.score) : '—',
            scoreClass: c.score >= 90 ? 'c-score c-score_high' : c.clusterId ? 'c-score' : 'c-score c-score_none',
            pillClass: toneClass('c-pill', c.tone),
            priorityClass: c.priority === 'High' ? 'c-priority c-priority_high' : 'c-priority',
        }));
    }

    get selected() {
        return this.clusters.find((cluster) => cluster.id === this.selectedId) ?? null;
    }

    get selectedCases() {
        if (!this.selectedId) return [];
        return casesInCluster(this.selectedId).map((c) => ({
            ...c,
            meta: `${c.number} · ${c.contact} · ${c.country}`,
            scoreLabel: `${c.score}%`,
        }));
    }

    get selectedTitle() {
        return this.selected ? `${this.selected.label} · ${this.selected.total} cases` : '';
    }

    get selectedDotClass() {
        return this.selected?.dotClass ?? '';
    }

    get isCheckoutSelected() {
        return this.selectedId === CLUSTERS[0].id;
    }

    get incidentNote() {
        if (this.incident.accepted) return `${this.incident.number} accepted by Raj · swarm is running`;
        if (this.incident.proposed) return `${this.incident.number} proposed · waiting for Raj`;
        return 'Agentforce is ready to propose a major incident for these cases.';
    }

    _statusFor(cluster) {
        if (cluster.id === CLUSTERS[0].id && this.incident.proposed) return 'running';
        if (this.approvedIds.includes(cluster.id)) return 'running';
        return cluster.agent.status;
    }

    _step(text, index, status) {
        const doneSteps = status === 'done' ? Infinity : status === 'running' ? 1 : 0;
        const state = index < doneSteps ? 'done' : index === doneSteps && status === 'running' ? 'active' : 'todo';
        return {
            id: `${index}`,
            text,
            className: `c-step c-step_${state}`,
            icon: state === 'done' ? 'utility:check' : state === 'active' ? 'utility:sync' : 'utility:record',
            iconLabel: state === 'done' ? 'Done' : state === 'active' ? 'In progress' : 'Not started',
        };
    }

    /** Bars use 5% width steps so the CSS can size them without inline styles. */
    _widthClass(pct) {
        return `c-w-${Math.round(pct / 5) * 5}`;
    }

    handleSelectCluster(event) {
        const { id } = event.currentTarget.dataset;
        this.selectedId = this.selectedId === id ? '' : id;
    }

    handleReviewCluster(event) {
        this.selectedId = event.currentTarget.dataset.id;
    }

    handleBubbleKey(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleSelectCluster(event);
        }
    }

    handleClearSelection() {
        this.selectedId = '';
    }

    handleToggleRow(event) {
        const { id } = event.currentTarget.dataset;
        this.expandedIds = this.expandedIds.includes(id)
            ? this.expandedIds.filter((expandedId) => expandedId !== id)
            : [...this.expandedIds, id];
    }

    handleApprove(event) {
        const { id } = event.currentTarget.dataset;
        if (!this.approvedIds.includes(id)) this.approvedIds = [...this.approvedIds, id];
    }

    handleRefresh() {
        this.lastRefreshed = 'just now';
    }

    handleOpenQueue() {
        navigate('/queue');
    }
}
