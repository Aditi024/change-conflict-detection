import { LightningElement } from 'lwc';
import { subscribe, navigate, linkHref, setCurrentAppForLinks } from '../../../router';
import { routes } from '../../../routes.config';
import {
    apps,
    getAppById,
    getPersistedAppId,
    persistAppId,
    DEFAULT_APP_ID,
} from '../../../apps.config';
import { toggleSLDS, activeSLDSVersion, STORAGE_KEY_SLDS_VERSION } from '../../../build/slds-loader';
import Home from 'page/home';
import IconTest from 'page/iconTest';
import Contacts from 'page/contacts';
import ContactDetail from 'page/contactDetail';
import Builder from 'page/builder';
import NotFound from 'page/notFound';
import PortalHome from 'page/portalHome';
import PortalTickets from 'page/portalTickets';
import PortalKnowledge from 'page/portalKnowledge';
import PortalServices from 'page/portalServices';
import CaseRecord from 'page/caseRecord';
import IncidentRecord from 'page/incidentRecord';
import CaseQueue from 'page/caseQueue';
import CaseIntelligence from 'page/caseIntelligence';
import MajorIncident from 'page/majorIncident';
import ChildCase from 'page/childCase';
import HaldenHome from 'page/haldenHome';
import HaldenHelp from 'page/haldenHelp';
import {
    PERSONAS,
    SCENARIOS,
    personaForApp,
    scenarioForApp,
    CASE_RECORD,
    CUSTOMER,
    INCIDENT,
} from 'data/demo';
import { CHILD_CASE, COMPANY, getClusterIncident } from 'data/cluster';

/** Option A: explicit registration – add one import + one entry here when adding a route */
const ROUTE_COMPONENTS = {
    'page-home': Home,
    'page-icon-test': IconTest,
    'page-contacts': Contacts,
    'page-contact-detail': ContactDetail,
    'page-builder': Builder,
    'page-portal-home': PortalHome,
    'page-portal-tickets': PortalTickets,
    'page-portal-knowledge': PortalKnowledge,
    'page-portal-services': PortalServices,
    'page-case-record': CaseRecord,
    'page-incident-record': IncidentRecord,
    'page-case-queue': CaseQueue,
    'page-case-intelligence': CaseIntelligence,
    'page-major-incident': MajorIncident,
    'page-child-case': ChildCase,
    'page-halden-home': HaldenHome,
    'page-halden-help': HaldenHelp,
};

/** Pages that belong to one demo story; landing on them switches the demo bar to it. */
const ROUTE_SCENARIOS = {
    'page-case-intelligence': 'clustering',
    'page-major-incident': 'clustering',
    'page-child-case': 'clustering',
    'page-halden-home': 'clustering',
    'page-halden-help': 'clustering',
    'page-case-record': 'reactive',
};

/** Derived from routes.config: component name → nav page id (includes navHighlight for child routes) */
const ROUTE_TO_NAV_PAGE = Object.fromEntries(
    routes.filter((r) => r.navPage || r.navHighlight).map((r) => [r.component, r.navPage ?? r.navHighlight])
);

/** Derived from routes.config: nav page id → path for navigate() */
const NAV_PAGE_TO_PATH = Object.fromEntries(
    routes.filter((r) => r.navPage).map((r) => [r.navPage, r.navPath ?? r.path])
);

/** Derived from routes.config: nav page id → full route entry (label, icon, etc.) */
const NAV_PAGE_TO_ROUTE = Object.fromEntries(
    routes.filter((r) => r.navPage).map((r) => [r.navPage, r])
);

const STORAGE_KEY_DARK_MODE = 'slds-ui-dark-mode';
const STORAGE_KEY_COLOR_MODE = 'slds-ui-color-mode';
const STORAGE_KEY_VERTICAL_NAV = 'slds-ui-vertical-nav';
const STORAGE_KEY_SCENARIO = 'apex-fiber-demo-scenario';
const COLOR_MODES = new Set(['light', 'dark', 'system']);
const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

export default class App extends LightningElement {
    static renderMode = 'light';
    route;
    _sldsVersion = 2;
    _colorMode = 'light';
    _verticalNav = false;
    _systemColorSchemeMediaQuery = null;
    _handleSystemColorSchemeChange = null;
    _currentApp = getPersistedAppId() || DEFAULT_APP_ID;
    selectedPanel = 'agentforce_panel';
    isPanelOpen = false;
    _scenario = 'reactive';
    askOpen = false;
    askScreen = 'home';
    askQuery = '';
    _askActive = false;

    get componentCtor() {
        if (!this.route) return NotFound;
        const name = this.route.component;
        return ROUTE_COMPONENTS[name] ?? NotFound;
    }

    get currentNavPage() {
        const name = this.route?.component;
        return name ? (ROUTE_TO_NAV_PAGE[name] ?? 'home') : 'home';
    }

    get currentApp() {
        return this._currentApp;
    }

    get currentAppVariant() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        return app?.variant ?? 'standard';
    }

    get isBuilderApp() {
        return this.currentAppVariant === 'builder';
    }

    get isPortalApp() {
        return this.currentAppVariant === 'portal';
    }

    get showDemoChrome() {
        return !this.isBuilderApp;
    }

    /** A story can have two personas in one app (Maya and Lena), so the persona whose page is open wins. */
    get currentPersona() {
        const app = getAppById(this._currentApp);
        const routePath = this.route ? `${app?.pathPrefix ?? ''}${this.route.path === '/' ? '' : this.route.path}` : '';
        const story = SCENARIOS.find((item) => item.id === this.currentScenario);
        const onPage = story?.personaIds
            .map((id) => PERSONAS[id])
            .find((p) => p.appId === this._currentApp && p.path === routePath);
        return onPage || personaForApp(this._currentApp, this.currentScenario);
    }

    get isApexPortal() {
        return this._currentApp === 'portal';
    }

    get portalBrand() {
        return this._currentApp === 'halden'
            ? { name: COMPANY.name, icon: 'utility:home', homePage: 'haldenHome' }
            : { name: 'Apex Fiber', icon: 'utility:world', homePage: 'portalHome' };
    }

    get currentPersonaId() {
        return this.currentPersona.id;
    }

    get currentPersonaName() {
        return this.currentPersona.name;
    }

    get currentPersonaInitials() {
        return this.currentPersona.initials;
    }

    get currentPersonaFirstName() {
        return this.currentPersona.firstName;
    }

    get headerSearchPlaceholder() {
        return this.isConsoleApp ? 'Search or ask anything...' : 'Search...';
    }

    get isAskVisible() {
        return this.askOpen && this._askActive;
    }

    get askTabLabel() {
        if (!this.askQuery) return 'Ask';
        return `Ask: ${this.askQuery}`;
    }

    get coworkerPersona() {
        return this._currentApp === 'itsm' ? 'itsm' : 'csr';
    }

    get askPlaceholder() {
        return this._currentApp === 'itsm'
            ? `Try "Associate impacted customers on ${INCIDENT.number}"`
            : `Try "Link this case to ${INCIDENT.number}"`;
    }

    get askPrefill() {
        return this._currentApp === 'itsm'
            ? 'Associate the impacted customers and notify them'
            : `Link this case to ${INCIDENT.number}`;
    }

    get currentScenario() {
        return this._scenario || scenarioForApp(this._currentApp);
    }

    get isVerticalNavOn() {
        return this._verticalNav;
    }

    get isConsoleApp() {
        return this.currentAppVariant === 'console';
    }

    get workspaceTabs() {
        const askActive = this.askOpen && this._askActive;
        if (this._currentApp === 'csm') {
            const queueTab = { id: 'queue', label: COMPANY.queue, icon: 'standard:queue', active: true };
            if (this.currentPersonaId !== 'lena') return [queueTab];
            return [
                { id: 'case', label: `${CHILD_CASE.number} · ${CHILD_CASE.contact}`, icon: 'standard:case', active: true },
                { ...queueTab, active: false },
            ];
        }
        if (this.currentPersonaId === 'raj') {
            const incident = getClusterIncident();
            return [
                {
                    id: 'incident',
                    label: `${incident.number} · ${COMPANY.storefront} checkout`,
                    icon: 'standard:incident',
                    active: !askActive,
                },
                { id: 'queue', label: 'Incident Queue', icon: 'standard:queue', active: false },
            ];
        }
        const recordTab =
            this._currentApp === 'itsm'
                ? {
                      id: 'incident',
                      label: `${INCIDENT.number} · ${INCIDENT.title}`,
                      icon: 'standard:incident',
                      active: !askActive,
                  }
                : {
                      id: 'case',
                      label: `${CASE_RECORD.number} · ${CUSTOMER.name}`,
                      icon: 'standard:case',
                      active: !askActive,
                  };
        const tabs = [
            recordTab,
            {
                id: 'queue',
                label: this._currentApp === 'itsm' ? 'Incident Queue' : 'Case Queue',
                icon: 'standard:queue',
                active: false,
            },
        ];
        if (this.askOpen) {
            tabs.push({
                id: 'ask',
                label: this.askTabLabel,
                icon: 'utility:sparkle',
                active: askActive,
            });
        }
        return tabs;
    }

    get rootClass() {
        const classes = ['app-root'];
        if (this.isVerticalNavOn) classes.push('app-root_with-vertical-nav');
        if (this.isConsoleApp) classes.push('app-root_console');
        return classes.join(' ');
    }

    /** Pages exposed in the current app's primary nav (Standard tabs). */
    get navItems() {
        const app = getAppById(this._currentApp) || getAppById(DEFAULT_APP_ID);
        return app.pages
            .map((pageId) => NAV_PAGE_TO_ROUTE[pageId])
            .filter(Boolean)
            .map((r) => {
                const path = r.navPath ?? r.path;
                return { page: r.navPage, label: r.navLabel, path, href: linkHref(path) };
            });
    }

    /**
     * Pages in the current app, shaped for the Console object switcher menu:
     * label, icon, and an isCurrent flag to drive the selected indicator.
     */
    get pagesInCurrentApp() {
        const current = this.currentNavPage;
        return this.navItems.map((item) => ({
            page: item.page,
            label: item.label,
            href: item.href,
            isCurrent: item.page === current,
        }));
    }

    /** All apps for the App Launcher (waffle), with isCurrent flag and href to defaultPath. */
    get appItems() {
        return apps.map((a) => ({
            id: a.id,
            label: a.label,
            icon: a.icon,
            href: linkHref(a.defaultPath, a.id),
            isCurrent: a.id === this._currentApp,
        }));
    }

    connectedCallback() {
        this.style.display = 'contents';
        this._restorePreferences();
        this._sldsVersion = activeSLDSVersion();
        setCurrentAppForLinks(this._currentApp);
        this._scenario = this._readStoredScenario() || scenarioForApp(this._currentApp);
        const startPersona = personaForApp(this._currentApp, this._scenario);
        const startStory = SCENARIOS.find((item) => item.id === this._scenario);
        if (!startStory?.personaIds.includes(startPersona.id)) {
            this._setScenario(scenarioForApp(this._currentApp));
        }
        this.unsubscribe = subscribe((route) => {
            this.route = route;
            this._openClusterPanelOnQueue(route);
            const newApp = route?.app;
            if (newApp && newApp !== this._currentApp) {
                this._currentApp = newApp;
                persistAppId(newApp);
                setCurrentAppForLinks(newApp);
                this._resetAsk();
                const persona = personaForApp(newApp, this._scenario);
                const keep = SCENARIOS.find((item) => item.id === this._scenario);
                if (!keep?.personaIds.includes(persona.id)) {
                    this._setScenario(scenarioForApp(newApp));
                }
            }
            const routeScenario = ROUTE_SCENARIOS[route?.component];
            if (routeScenario && routeScenario !== this._scenario) {
                this._setScenario(routeScenario);
            }
            this._syncDemoRoot();
        });
        this._syncDemoRoot();
    }

    /** The Agentforce panel holds Maya's cluster alert, so it belongs to the queue only. */
    _openClusterPanelOnQueue(route) {
        const component = route?.component;
        const entering = component !== this._lastComponent;
        this._lastComponent = component;
        if (component === 'page-case-queue') {
            if (entering) {
                this.selectedPanel = 'agentforce_panel';
                this.isPanelOpen = true;
            }
        } else if (this.selectedPanel === 'agentforce_panel') {
            this.isPanelOpen = false;
        }
    }

    _syncDemoRoot() {
        document.documentElement.classList.toggle('builder-active', this.isBuilderApp);
        if (this.isBuilderApp) {
            delete document.documentElement.dataset.demoApp;
        } else {
            document.documentElement.dataset.demoApp = this.isPortalApp ? 'portal' : this.currentAppVariant;
        }
    }

    _restorePreferences() {
        const savedVersion = localStorage.getItem(STORAGE_KEY_SLDS_VERSION);
        const savedColorMode = localStorage.getItem(STORAGE_KEY_COLOR_MODE);
        const savedDarkMode = localStorage.getItem(STORAGE_KEY_DARK_MODE);
        const savedVerticalNav = localStorage.getItem(STORAGE_KEY_VERTICAL_NAV);
        const version = savedVersion === '1' ? 1 : 2;
        let colorMode = 'light';
        if (savedColorMode && COLOR_MODES.has(savedColorMode)) {
            colorMode = savedColorMode;
        } else if (savedDarkMode === 'true') {
            colorMode = 'dark';
            localStorage.setItem(STORAGE_KEY_COLOR_MODE, colorMode);
            localStorage.removeItem(STORAGE_KEY_DARK_MODE);
        } else if (savedDarkMode === 'false') {
            colorMode = 'light';
            localStorage.setItem(STORAGE_KEY_COLOR_MODE, colorMode);
            localStorage.removeItem(STORAGE_KEY_DARK_MODE);
        }
        if (version !== 2 && colorMode === 'dark') {
            colorMode = 'light';
        }
        this._applyColorMode(colorMode);
        this._verticalNav = savedVerticalNav === 'true';
    }

    _applyColorMode(colorMode) {
        this._colorMode = colorMode;
        this._unbindSystemColorScheme();
        let effective = colorMode;
        if (colorMode === 'system') {
            const mq = window.matchMedia(SYSTEM_DARK_QUERY);
            effective = mq.matches ? 'dark' : 'light';
            this._handleSystemColorSchemeChange = (event) => {
                document.body.classList.toggle('slds-color-scheme_dark', event.matches);
            };
            mq.addEventListener('change', this._handleSystemColorSchemeChange);
            this._systemColorSchemeMediaQuery = mq;
        }
        document.body.classList.toggle('slds-color-scheme_dark', effective === 'dark');
    }

    _unbindSystemColorScheme() {
        if (this._systemColorSchemeMediaQuery && this._handleSystemColorSchemeChange) {
            this._systemColorSchemeMediaQuery.removeEventListener('change', this._handleSystemColorSchemeChange);
        }
        this._systemColorSchemeMediaQuery = null;
        this._handleSystemColorSchemeChange = null;
    }

    disconnectedCallback() {
        this.unsubscribe?.();
        document.documentElement.classList.remove('builder-active');
        delete document.documentElement.dataset.demoApp;
        this._unbindSystemColorScheme();
    }

    async _setSldsVersion(version) {
        if (version === this._sldsVersion) return;
        await toggleSLDS();
        this._sldsVersion = activeSLDSVersion();
        localStorage.setItem(STORAGE_KEY_SLDS_VERSION, String(this._sldsVersion));
        if (this._sldsVersion !== 2 && this._colorMode !== 'light') {
            this._applyColorMode('light');
            localStorage.setItem(STORAGE_KEY_COLOR_MODE, 'light');
        }
    }

    handleColorModeChange(event) {
        const value = event.detail?.value;
        if (!COLOR_MODES.has(value)) return;
        if (value !== 'light' && this._sldsVersion !== 2) return;
        this._applyColorMode(value);
        localStorage.setItem(STORAGE_KEY_COLOR_MODE, value);
    }

    handleSldsVersionChange(event) {
        const value = event.detail?.value;
        if (value !== 1 && value !== 2) return;
        this._setSldsVersion(value);
    }

    handleVerticalNavChange(event) {
        const value = Boolean(event.detail?.value);
        this._verticalNav = value;
        localStorage.setItem(STORAGE_KEY_VERTICAL_NAV, String(this._verticalNav));
    }

    handleNavNavigate(event) {
        const page = event.detail?.page;
        const path = page ? NAV_PAGE_TO_PATH[page] : '/';
        navigate(path);
    }

    handleAppSwitch(event) {
        const appId = event.detail?.app;
        this._switchApp(appId);
    }

    handlePersonaSelect(event) {
        const persona = PERSONAS[event.detail?.persona];
        if (!persona) return;
        const keep = SCENARIOS.find((item) => item.id === this._scenario);
        const scenarioId = keep?.personaIds.includes(persona.id)
            ? this._scenario
            : scenarioForApp(persona.appId);
        this._switchApp(persona.appId, scenarioId, persona.path);
    }

    handleScenarioSelect(event) {
        const scenarioId = event.detail?.scenario;
        const scenario = SCENARIOS.find((item) => item.id === scenarioId);
        if (!scenario) return;
        const next = PERSONAS[scenario.personaIds[0]];
        if (next) this._switchApp(next.appId, scenarioId, next.path);
    }

    _readStoredScenario() {
        const stored = localStorage.getItem(STORAGE_KEY_SCENARIO);
        return SCENARIOS.some((item) => item.id === stored) ? stored : null;
    }

    _setScenario(scenarioId) {
        this._scenario = scenarioId;
        localStorage.setItem(STORAGE_KEY_SCENARIO, scenarioId);
    }

    _switchApp(appId, scenarioId, path) {
        const target = getAppById(appId);
        if (!target) return;
        this._currentApp = appId;
        persistAppId(appId);
        setCurrentAppForLinks(appId);
        this._setScenario(scenarioId || scenarioForApp(appId));
        this._resetAsk();
        navigate(path || target.defaultPath);
    }

    handleBuilderExit() {
        const target = getAppById(DEFAULT_APP_ID);
        if (!target) return;
        this._currentApp = target.id;
        persistAppId(target.id);
        setCurrentAppForLinks(target.id);
        navigate(target.defaultPath);
    }

    handlePanelSelect(event) {
        this.selectedPanel = event.detail?.name ?? this.selectedPanel;
        this.isPanelOpen = true;
    }

    handlePanelClose() {
        this.isPanelOpen = false;
    }

    handleAsk() {
        this.askOpen = true;
        this._askActive = true;
    }

    handleAskHomeSend(event) {
        this.askQuery = event.detail?.value || this.askPrefill;
        this.askScreen = 'conversation';
    }

    handleAskOpenRecord() {
        this._askActive = false;
    }

    handleWorkspaceTabSelect(event) {
        const id = event.detail?.id;
        if (id === 'ask' && this.askOpen) {
            this._askActive = true;
            return;
        }
        if (id === 'incident' || id === 'case') {
            this._askActive = false;
        }
    }

    handleWorkspaceTabClose(event) {
        if (event.detail?.id === 'ask') {
            this._resetAsk();
        }
    }

    _resetAsk() {
        this.askOpen = false;
        this._askActive = false;
        this.askScreen = 'home';
        this.askQuery = '';
    }

    get panelClasses() {
        return `slds-panel slds-size_medium slds-panel_docked slds-panel_docked-right ${this.isPanelOpen ? 'slds-is-open' : ''}`;
    }

    handleNavigateBack() {
        history.back();
    }
}
