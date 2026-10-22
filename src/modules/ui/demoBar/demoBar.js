import { LightningElement, api } from 'lwc';
import { PERSONAS, SCENARIOS } from 'data/demo';

export default class DemoBar extends LightningElement {
    static renderMode = 'light';

    @api scenario = 'reactive';
    @api persona = 'ankit';

    get storyGroups() {
        return SCENARIOS.filter((item) => !item.hidden).map((item, index) => {
            const selected = item.id === this.scenario;
            return {
                id: item.id,
                label: item.label,
                showRule: index > 0,
                pressed: selected ? 'true' : 'false',
                tabClass: selected
                    ? 'c-demo-bar__tab c-demo-bar__tab_selected'
                    : 'c-demo-bar__tab',
                personas: item.personaIds.map((id) => {
                    const persona = PERSONAS[id];
                    const personaSelected = id === this.persona;
                    return {
                        ...persona,
                        title: `${persona.name} · ${persona.role}`,
                        pressed: personaSelected ? 'true' : 'false',
                        className: personaSelected
                            ? 'c-demo-bar__tab c-demo-bar__tab_selected'
                            : 'c-demo-bar__tab',
                    };
                }),
            };
        });
    }

    get personaRole() {
        return PERSONAS[this.persona]?.role || '';
    }

    handleScenarioClick(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(
            new CustomEvent('scenarioselect', {
                detail: { scenario: id },
                bubbles: true,
                composed: true,
            })
        );
    }

    handlePersonaClick(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(
            new CustomEvent('personaselect', {
                detail: { persona: id },
                bubbles: true,
                composed: true,
            })
        );
    }
}
