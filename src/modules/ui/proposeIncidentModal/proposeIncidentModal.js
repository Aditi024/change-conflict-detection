import LightningModal from 'lightning/modal';
import { api } from 'lwc';

const toOptions = (values) => values.map((v) => ({ label: v, value: v }));

const IMPACT_OPTIONS = toOptions(['1-High', '2-Medium', '3-Low']);
const URGENCY_OPTIONS = toOptions(['High', 'Medium', 'Low']);
const STATUS_OPTIONS = toOptions(['New', 'In Progress', 'On Hold', 'Resolved']);
const REPORTED_METHOD_OPTIONS = toOptions(['AI Detection — Agentforce', 'Phone', 'Email', 'Web', 'Monitoring']);
const CATEGORY_OPTIONS = toOptions(['Application', 'Network', 'Hardware', 'Database']);
const SUB_CATEGORY_OPTIONS = toOptions(['Checkout & Payments', 'Authentication', 'Performance', 'Integration']);

// Cluster detection time (cluster.lastSeen on the demo day), shown in UTC so it reads the same anywhere.
const DETECTED_AT = '2026-10-22T09:14:00.000Z';
const CONFIDENCE = 94;

/**
 * New Incident modal, pre-filled from an Emerging Cluster.
 * Opened via ProposeIncidentModal.open({ size, label, cluster, cases }).
 * Closes with the incident fields plus { caseCount, saveAndNew } when saved.
 */
export default class ProposeIncidentModal extends LightningModal {
    @api cluster;
    @api cases = [];

    impactOptions = IMPACT_OPTIONS;
    urgencyOptions = URGENCY_OPTIONS;
    statusOptions = STATUS_OPTIONS;
    reportedMethodOptions = REPORTED_METHOD_OPTIONS;
    categoryOptions = CATEGORY_OPTIONS;
    subCategoryOptions = SUB_CATEGORY_OPTIONS;

    subject = '';
    description = '';
    impact = '1-High';
    urgency = 'High';
    majorIncident = true;
    status = 'New';
    reportedMethod = 'AI Detection — Agentforce';
    detectedAt = DETECTED_AT;
    category = 'Application';
    subCategory = 'Checkout & Payments';

    connectedCallback() {
        const c = this.cluster;
        if (!c) {
            return;
        }
        this.subject = `${c.region} Checkout Outage — Cluster of ${c.caseCount} Related Cases`;
        this.description =
            `Multiple customers reporting checkout timeouts at the payment step across the ${c.region} region. ` +
            `Affected CI: ${c.suggestedCIs[0]}. ${c.caseCount} cases detected within a ` +
            `${c.windowMinutes}-minute window with ${CONFIDENCE}% clustering confidence.`;
    }

    get caseSummary() {
        return `${this.cases.length} cases from cluster ${this.cluster?.id}`;
    }

    get suggestedCIs() {
        return this.cluster ? this.cluster.suggestedCIs.join('; ') : '';
    }

    handleChange(event) {
        const { name, type } = event.target;
        this[name] = type === 'checkbox' ? event.detail.checked : event.detail.value;
    }

    handleCancel() {
        this.close();
    }

    handleSave() {
        this.save(false);
    }

    handleSaveAndNew() {
        this.save(true);
    }

    save(saveAndNew) {
        const inputs = this.template.querySelectorAll('lightning-input, lightning-combobox, lightning-textarea');
        const valid = [...inputs].reduce((ok, el) => el.reportValidity() && ok, true);
        if (!valid) {
            return;
        }
        this.close({
            subject: this.subject,
            description: this.description,
            impact: this.impact,
            urgency: this.urgency,
            majorIncident: this.majorIncident,
            status: this.status,
            reportedMethod: this.reportedMethod,
            detectedAt: this.detectedAt,
            category: this.category,
            subCategory: this.subCategory,
            caseCount: this.cases.length,
            saveAndNew
        });
    }
}
