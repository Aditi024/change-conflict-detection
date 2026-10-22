import { LightningElement, api } from 'lwc';
import {
    CLUSTER,
    CLUSTER_CASES,
    MAJOR_INCIDENT_MANAGER,
    getClusterIncident,
    proposeClusterIncident,
    subscribeClusterIncident,
} from 'data/cluster';
import Toast from 'lightning/toast';
import ProposeIncidentModal from 'ui/proposeIncidentModal';

export default class Panel extends LightningElement {
    static renderMode = 'light';
    @api selectedPanel = 'agentforce_panel';

    cluster = CLUSTER;
    clusterCases = CLUSTER_CASES;
    incidentManager = MAJOR_INCIDENT_MANAGER;
    incident = getClusterIncident();
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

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
        const incident = await ProposeIncidentModal.open({
            size: 'medium',
            label: 'New Incident',
            cluster: this.cluster,
            cases: this.clusterCases
        });
        if (incident) {
            proposeClusterIncident(incident);
            Toast.show({
                label: `Incident "${getClusterIncident().number}" was created.`,
                variant: 'success',
            });
        }
    }

    handleClosePanel() {
        this.dispatchEvent(new CustomEvent('panelclose', {
            bubbles: true,
            composed: true
        }));
    }
}