import { LightningElement, api } from 'lwc';

export default class GlobalHeader extends LightningElement {
    static renderMode = 'light';
    @api colorMode = 'light';
    @api sldsVersion = 2;
    @api verticalNav = false;
    @api personaName = 'Chris Baker';
    @api personaInitials = 'CB';
    @api showAsk = false;
    @api searchPlaceholder = 'Search...';

    handleAsk() {
        this.dispatchEvent(
            new CustomEvent('ask', {
                bubbles: true,
                composed: true,
            })
        );
    }

    handleAgentforceClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'agentforce_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleTrailheadClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'trailhead_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleSettingsClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'settings_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleNotificationClick() {
        this.dispatchEvent(new CustomEvent('panelselect', {
            detail: { name: 'notification_panel' },
            bubbles: true,
            composed: true
        }));
    }
}