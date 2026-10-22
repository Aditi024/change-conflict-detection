import { LightningElement, api } from 'lwc';

export default class GlobalShell extends LightningElement {
    static renderMode = 'light';
    @api currentPage = 'home';
    @api navItems = [];
    @api currentAppVariant = 'standard';
    @api appItems = [];
    @api pagesInCurrentApp = [];
    @api hideWaffle = false;
    @api colorMode = 'light';
    @api sldsVersion = 2;
    @api verticalNav = false;
    @api personaName = 'Chris Baker';
    @api personaInitials = 'CB';
    @api workspaceTabs = [];
    @api showAsk = false;
    @api searchPlaceholder = 'Search...';

    handleNavigate(event) {
        // Prevent the original child event from continuing to bubble, then relay once.
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('navigate', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleAppSwitch(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('appswitch', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handlePanelSelect(event) {
        this.dispatchEvent(
            new CustomEvent('panelselect', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleAsk(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('ask', {
                bubbles: true,
                composed: true,
            })
        );
    }

    handleWorkspaceTabSelect(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('workspacetabselect', {
                detail: event.detail,
                bubbles: true,
                composed: true,
            })
        );
    }

    handleWorkspaceTabClose(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('workspacetabclose', {
                detail: event.detail,
                bubbles: true,
                composed: true,
            })
        );
    }
}
