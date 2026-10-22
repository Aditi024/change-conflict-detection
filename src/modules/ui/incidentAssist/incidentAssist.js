import { LightningElement } from 'lwc';
import { CASE_RECORD, INCIDENT } from 'data/demo';

export default class IncidentAssist extends LightningElement {
    static renderMode = 'light';

    searchValue = '';
    slaLabel = '[SLA] Acknowledge Within';
    slaRemaining = '1 hr, 12 min, 37 sec remaining';
    lastRefreshed = 'Last refreshed on 9/11/2026 at 9:22 AM.';
    contributingIntro = 'These could be the likely causes and not definitive:';

    get attributeRows() {
        return [
            { id: 'priority', label: 'Priority', value: INCIDENT.priorityShort },
            { id: 'ci', label: 'Affected CI', value: INCIDENT.affectedCi },
            {
                id: 'accounts',
                label: 'Impacted accounts',
                value: String(INCIDENT.impactedAccountCount),
            },
            { id: 'cases', label: 'Open cases', value: String(INCIDENT.openCaseCount) },
        ];
    }

    get rootCauseSummary() {
        return `${INCIDENT.affectedCi} is down after a regional fiber cut. Downstream POP and edge devices lost upstream, which is why ${INCIDENT.impactedAccountCount} enterprise accounts and ${INCIDENT.openCaseCount} open cases share the same outage window. Restoration ETA is ${INCIDENT.eta}.`;
    }

    get issueSummary() {
        return `${INCIDENT.number} reported a fiber cut on ${INCIDENT.affectedCi} that took Bangalore-region internet offline. CMDB topology shows ${INCIDENT.impactedAccountCount} impacted enterprise accounts and ${INCIDENT.openCaseCount} already-open cases. No unrelated CIs were documented.`;
    }

    get contributingFactors() {
        return [
            {
                id: 'fiber',
                text: `Physical fiber cut on ${INCIDENT.affectedCi}, with loss of light on the Bangalore regional span.`,
            },
            {
                id: 'downstream',
                text: `POP Router 1 and Edge Switch 2 sit downstream of the cut, so ${INCIDENT.impactedAccountCount} accounts lost service together.`,
            },
            {
                id: 'cases',
                text: `${INCIDENT.openCaseCount} cases are already open against this outage, including ${CASE_RECORD.number}.`,
            },
        ];
    }

    handleSearch(event) {
        this.searchValue = event.detail.value;
    }

    handleNoop(event) {
        event.preventDefault();
    }
}
