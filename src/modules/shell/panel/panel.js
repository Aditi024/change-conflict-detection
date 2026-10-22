import { LightningElement, api } from 'lwc';
import { CLUSTER, QUEUE_CASES } from 'data/cluster';
import ProposeIncidentModal from 'ui/proposeIncidentModal';

export default class Panel extends LightningElement {
    static renderMode = 'light';
    @api selectedPanel = 'agentforce_panel';

    cluster = CLUSTER;
    clusterCases = QUEUE_CASES.filter((c) => c.clusterId === CLUSTER.id);

    get showAgentforcePanel() {
        return this.selectedPanel === 'agentforce_panel';
    }

    get showTrailheadPanel() {
        return this.selectedPanel === 'trailhead_panel';
    }

    get showNotificationPanel() {
        return this.selectedPanel === 'notification_panel';
    }

    get showSettingsPanel() {
        return this.selectedPanel === 'settings_panel';
    }

    get panelTitle() {
        const titles = {
            'agentforce_panel': 'Agentforce',
            'trailhead_panel': 'Guidance Center',
            'notification_panel': 'Notifications',
            'settings_panel': 'Setup'
        };
        return titles[this.selectedPanel] || 'Panel Header';
    }

    get panelContent() {
        const content = {
            'agentforce_panel': 'Agentforce panel content',
            'trailhead_panel': 'Trailhead guidance content',
            'notification_panel': 'Notifications panel content',
            'settings_panel': 'Settings panel content'
        };
        return content[this.selectedPanel] || 'A panel body accepts any layout or component';
    }

    async handleCreateIncident() {
        await ProposeIncidentModal.open({
            size: 'medium',
            label: 'New Incident',
            cluster: this.cluster,
            cases: this.clusterCases
        });
    }

    handleClosePanel() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }
}