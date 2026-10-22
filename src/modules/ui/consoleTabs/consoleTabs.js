import { LightningElement, api } from 'lwc';

export default class ConsoleTabs extends LightningElement {
    static renderMode = 'light';

    _tabs = [];

    @api
    get tabs() {
        return this._tabs;
    }

    set tabs(value) {
        this._tabs = (value || []).map((tab) => ({
            ...tab,
            selected: tab.active ? 'true' : 'false',
            tabClass: tab.active
                ? 'c-console-tabs__tab c-console-tabs__tab_active'
                : 'c-console-tabs__tab',
        }));
    }
}
