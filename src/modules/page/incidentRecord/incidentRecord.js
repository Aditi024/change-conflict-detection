import { LightningElement } from 'lwc';
import IncidentCaseCommentModal from 'ui/incidentCaseCommentModal';
import CaseCommentOutcomeModal from 'ui/caseCommentOutcomeModal';
import {
    INCIDENT,
    CUSTOMER,
    PERSONAS,
    AFFECTED_CIS,
    IMPACTED_CIS,
    IMPACTED_CONTACTS,
    RELATED_CASES,
    AI_DRAFT,
    getState,
    subscribe,
    markDraftReady,
    sendBroadcast,
} from 'data/demo';
import { INCIDENT_AUTHOR, getPosts, subscribePosts, addPost, runBatches } from 'data/caseComments';

function recordField({
    id,
    label,
    value = '',
    meta = '',
    isLink = false,
    hasAvatar = false,
    initials = '',
    isLocked = false,
    isEmail = false,
    isPhone = false,
    isCheckbox = false,
    checked = false,
}) {
    return {
        id,
        label,
        value,
        meta,
        isLink,
        hasAvatar,
        initials,
        isLocked,
        isEmail,
        isPhone,
        isCheckbox,
        checked,
    };
}

const CASE_OWNERS = {
    '00001024': 'Rebecca Stone',
    '00001018': 'Dev Patel',
    '00001021': 'Rebecca Stone',
};

const CI_ROW_ACTIONS = [{ label: 'View Service Graph', name: 'view_service_graph' }];

const ROW_ACTIONS = [{ label: 'Show details', name: 'show_details' }];

const CI_ACTION_COLUMN = {
    type: 'action',
    typeAttributes: { rowActions: CI_ROW_ACTIONS, menuAlignment: 'right' },
};

const ACTION_COLUMN = {
    type: 'action',
    typeAttributes: { rowActions: ROW_ACTIONS, menuAlignment: 'right' },
};

const CI_COLUMNS = [
    { label: 'Name', fieldName: 'name', type: 'text' },
    { label: 'Class', fieldName: 'ciClass', type: 'text' },
    { label: 'Owner', fieldName: 'owner', type: 'text' },
    { label: 'Asset', fieldName: 'asset', type: 'text' },
    CI_ACTION_COLUMN,
];

const CONTACT_COLUMNS = [
    { label: 'Contact', fieldName: 'name', type: 'text' },
    { label: 'Account Name', fieldName: 'account', type: 'text' },
    { label: 'Email', fieldName: 'email', type: 'email' },
    { label: 'Phone', fieldName: 'phone', type: 'phone' },
    ACTION_COLUMN,
];

const ASSOCIATION_COLUMNS = [
    { label: 'Case', fieldName: 'id', type: 'text' },
    { label: 'Subject', fieldName: 'subject', type: 'text' },
    { label: 'Account', fieldName: 'account', type: 'text' },
    { label: 'Status', fieldName: 'status', type: 'text' },
    ACTION_COLUMN,
];

export default class IncidentRecord extends LightningElement {
    static renderMode = 'light';
    associated = false;
    draftReady = false;
    broadcastSent = false;
    publicPost = false;
    noReplies = false;
    whatsappOn = true;
    smsOn = true;
    postBody = '';
    activeTab = 'details';
    highlightsOpen = true;
    actionsTab = 'actions';
    addButtonStretch = true;
    emptyStateTasksSrc = '/images/illustrations/empty-state-tasks.svg';
    emptyStateEventsSrc = '/images/illustrations/empty-state-events.svg';
    incidentSectionOpen = true;
    workingSectionOpen = true;
    commsSectionOpen = true;
    showServiceGraph = false;
    commentPosts = getPosts();
    commentToast = '';
    _unsub;

    connectedCallback() {
        this._unsub = subscribe(() => this._sync());
        this._unsubPosts = subscribePosts((posts) => {
            this.commentPosts = posts;
        });
        this.commentPosts = getPosts();
        this._sync();
    }

    disconnectedCallback() {
        this._unsub?.();
        this._unsubPosts?.();
    }

    _sync() {
        const state = getState();
        this.associated = state.associated;
        this.draftReady = state.draftReady;
        this.broadcastSent = state.broadcastSent;
    }

    get incident() {
        return INCIDENT;
    }

    get customerName() {
        return CUSTOMER.name;
    }

    get customerInitials() {
        return PERSONAS.ankit.initials;
    }

    get customerEmail() {
        return CUSTOMER.email;
    }

    get customerPhone() {
        return IMPACTED_CONTACTS[0]?.phone || '';
    }

    get customerLocation() {
        return 'Bangalore headquarters';
    }

    get highlightLeftFields() {
        return [
            recordField({ id: 'h-number', label: 'Incident Number', value: INCIDENT.number }),
            recordField({ id: 'h-status', label: 'Status', value: INCIDENT.status }),
            recordField({
                id: 'h-created',
                label: 'Created By',
                value: INCIDENT.owner,
                meta: INCIDENT.firstSeen,
                isLink: true,
                hasAvatar: true,
                initials: PERSONAS.sandeep.initials,
            }),
            recordField({ id: 'h-milestone', label: 'Milestone Status', value: 'In Progress' }),
        ];
    }

    get highlightRightFields() {
        return [
            recordField({ id: 'h-priority', label: 'Priority', value: INCIDENT.priorityShort }),
            recordField({
                id: 'h-reported',
                label: 'Reported By',
                value: CUSTOMER.name,
                isLink: true,
            }),
            recordField({
                id: 'h-owner',
                label: 'Incident Owner',
                value: INCIDENT.owner,
                isLink: true,
                hasAvatar: true,
                initials: PERSONAS.sandeep.initials,
            }),
        ];
    }

    get detailsFullFields() {
        return [
            recordField({ id: 'd-number', label: 'Incident Number', value: INCIDENT.number }),
            recordField({ id: 'd-subject', label: 'Subject', value: INCIDENT.title }),
            recordField({
                id: 'd-description',
                label: 'Description',
                value: `Physical cut on ${INCIDENT.affectedCi}. Primary customer traffic is down across the Bangalore regional ring; restoration is in progress.`,
            }),
        ];
    }

    get detailsPairLeftFields() {
        return [
            recordField({ id: 'd-impact', label: 'Impact', value: 'High' }),
            recordField({
                id: 'd-major',
                label: 'Major Incident',
                isCheckbox: true,
                checked: true,
            }),
        ];
    }

    get detailsPairRightFields() {
        return [
            recordField({ id: 'd-urgency', label: 'Urgency', value: INCIDENT.priorityShort }),
            recordField({ id: 'd-major-comments', label: 'Major Incident Status Comments', value: '' }),
        ];
    }

    get workingLeftFields() {
        return [
            recordField({ id: 'w-status', label: 'Status', value: INCIDENT.status }),
            recordField({ id: 'w-detected', label: 'Detected Date Time', value: INCIDENT.firstSeen }),
            recordField({ id: 'w-modified', label: 'Last Modified Date', value: INCIDENT.firstSeen }),
            recordField({ id: 'w-group', label: 'Assigned Group', value: 'Network Operations' }),
            recordField({ id: 'w-category', label: 'Category', value: 'Network' }),
            recordField({
                id: 'w-accounts',
                label: 'Impacted Account Count',
                value: String(INCIDENT.impactedAccountCount),
            }),
        ];
    }

    get workingRightFields() {
        return [
            recordField({ id: 'w-method', label: 'Reported Method', value: 'Event Management' }),
            recordField({ id: 'w-start', label: 'Start Date Time', value: INCIDENT.firstSeen }),
            recordField({
                id: 'w-modified-by',
                label: 'Last Modified By',
                value: INCIDENT.owner,
                meta: INCIDENT.firstSeen,
                isLink: true,
            }),
            recordField({ id: 'w-sub', label: 'Sub Category', value: 'Fiber' }),
            recordField({
                id: 'w-cases',
                label: 'Linked Case Count',
                value: String(INCIDENT.openCaseCount),
            }),
        ];
    }

    get communicationFields() {
        return [recordField({ id: 'c-summary', label: 'Customer Facing Summary', value: '' })];
    }

    get highlightsClass() {
        return this.highlightsOpen ? 'c-console-card' : 'c-console-card c-console-card_collapsed';
    }

    get highlightsToggleIcon() {
        return this.highlightsOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get highlightsToggleLabel() {
        return this.highlightsOpen ? 'Collapse Incident Details' : 'Expand Incident Details';
    }

    get incidentSectionClass() {
        return this._sectionClass(this.incidentSectionOpen);
    }

    get workingSectionClass() {
        return this._sectionClass(this.workingSectionOpen);
    }

    get commsSectionClass() {
        return this._sectionClass(this.commsSectionOpen);
    }

    _sectionClass(open) {
        return open ? 'c-expand-section c-expand-section_open' : 'c-expand-section';
    }

    get isActionsTab() {
        return this.actionsTab === 'actions';
    }

    get isHistoryTab() {
        return this.actionsTab === 'history';
    }

    get actionsTabClass() {
        return this.actionsTab === 'actions' ? 'c-mini-tab c-mini-tab_active' : 'c-mini-tab';
    }

    get historyTabClass() {
        return this.actionsTab === 'history' ? 'c-mini-tab c-mini-tab_active' : 'c-mini-tab';
    }

    get isDetailsTab() {
        return this.activeTab === 'details';
    }

    get isRelatedTab() {
        return this.activeTab === 'related';
    }

    get isTasksTab() {
        return this.activeTab === 'tasks';
    }

    get isAssociationsTab() {
        return this.activeTab === 'associations';
    }

    get isCommsTab() {
        return this.activeTab === 'communications';
    }

    get detailsTabClass() {
        return this._tabClass('details');
    }

    get relatedTabClass() {
        return this._tabClass('related');
    }

    get tasksTabClass() {
        return this._tabClass('tasks');
    }

    get associationsTabClass() {
        return this._tabClass('associations');
    }

    get commsTabClass() {
        return this._tabClass('communications');
    }

    _tabClass(id) {
        return this.activeTab === id ? 'c-workspace__tab c-workspace__tab_active' : 'c-workspace__tab';
    }

    get ciColumns() {
        return CI_COLUMNS;
    }

    get contactColumns() {
        return CONTACT_COLUMNS;
    }

    get associationColumns() {
        return ASSOCIATION_COLUMNS;
    }

    get affectedCiRows() {
        return AFFECTED_CIS;
    }

    get impactedCiRows() {
        return IMPACTED_CIS;
    }

    get impactedContactRows() {
        return IMPACTED_CONTACTS;
    }

    get associationRows() {
        return RELATED_CASES;
    }

    get selectedAffectedCiIds() {
        return AFFECTED_CIS[0] ? [AFFECTED_CIS[0].id] : [];
    }

    get selectedContactIds() {
        return IMPACTED_CONTACTS[0] ? [IMPACTED_CONTACTS[0].id] : [];
    }

    get affectedCiTitle() {
        return `Affected CIs (${AFFECTED_CIS.length})`;
    }

    get impactedCiTitle() {
        return `Impacted CIs (${IMPACTED_CIS.length})`;
    }

    get impactedContactTitle() {
        return 'Impacted Contacts (11)';
    }

    get affectedCiMeta() {
        return `${AFFECTED_CIS.length} item · Updated a few seconds ago`;
    }

    get impactedCiMeta() {
        return `${IMPACTED_CIS.length} items · Updated a few seconds ago`;
    }

    get impactedContactMeta() {
        return '11 items · Updated a few seconds ago';
    }

    get postedCopy() {
        if (this.broadcastSent) {
            return this.postBody || AI_DRAFT;
        }
        return 'Hi #allaccount names, We are aware of an issue impacting internet connectivity for some customers, including your organization. Our teams are actively investigating and working to restore this as soon as possible.';
    }

    get whatsappVariant() {
        return this.whatsappOn ? 'brand' : 'neutral';
    }

    get smsVariant() {
        return this.smsOn ? 'brand' : 'neutral';
    }

    handleTab(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }

    handleActionsTab(event) {
        this.actionsTab = event.currentTarget.dataset.tab;
    }

    handleHighlightsToggle() {
        this.highlightsOpen = !this.highlightsOpen;
    }

    handleIncidentSection() {
        this.incidentSectionOpen = !this.incidentSectionOpen;
    }

    handleWorkingSection() {
        this.workingSectionOpen = !this.workingSectionOpen;
    }

    handleCommsSection() {
        this.commsSectionOpen = !this.commsSectionOpen;
    }

    handlePublicToggle(event) {
        this.publicPost = event.detail.checked;
    }

    handleRepliesToggle(event) {
        this.noReplies = event.detail.checked;
    }

    handleWhatsApp() {
        this.whatsappOn = !this.whatsappOn;
    }

    handleSms() {
        this.smsOn = !this.smsOn;
    }

    handlePostChange(event) {
        this.postBody = event.detail.value;
    }

    handleDraft() {
        this.postBody = AI_DRAFT;
        markDraftReady();
    }

    handleSend() {
        if (!this.postBody) {
            this.postBody = AI_DRAFT;
        }
        sendBroadcast();
    }

    get relatedCaseOptions() {
        return RELATED_CASES.map((c) => ({ ...c, owner: CASE_OWNERS[c.id] ?? 'Unassigned' }));
    }

    get noRelatedCases() {
        return RELATED_CASES.length === 0;
    }

    async handleCommentOnCases() {
        const result = await IncidentCaseCommentModal.open({
            size: 'medium',
            label: 'Comment on Related Cases',
            incidentNumber: INCIDENT.number,
            cases: this.relatedCaseOptions,
        });
        if (!result) return;
        const post = {
            postKey: `post-${Date.now()}`,
            postedBy: INCIDENT_AUTHOR,
            postedDate: 'Just now',
            isPublished: result.isPublished,
            commentBody: result.commentBody,
            rows: result.caseIds.map((caseId) => ({ caseId, status: 'Queued', failureReason: '' })),
        };
        addPost(post);
        const n = result.caseIds.length;
        this.commentToast = `Posting to ${n} ${n === 1 ? 'case' : 'cases'} in batches. Progress appears in Related Case Comments.`;
        this.activeTab = 'related';
        runBatches(post.postKey, (done) => {
            this.commentToast = done.isPublished
                ? `Posted to ${n} ${n === 1 ? 'case' : 'cases'}. Case Contacts see it in the portal and by email. Logged in Communications.`
                : `Posted to ${n} ${n === 1 ? 'case' : 'cases'} as an internal comment. Logged in Communications.`;
        });
    }

    get caseUpdates() {
        return this.commentPosts
            .filter((p) => p.rows.some((r) => r.status === 'Sent'))
            .map((p) => ({
                key: p.postKey,
                label: p.isPublished ? 'External' : 'Internal',
                meta: `${p.postedBy} · ${p.postedDate} · ${p.rows.length} Cases`,
                body: p.commentBody,
            }));
    }

    get hasCaseUpdates() {
        return this.caseUpdates.length > 0;
    }

    async handleViewOutcome(event) {
        const post = this.commentPosts.find((p) => p.postKey === event.detail.postKey);
        if (!post) return;
        await CaseCommentOutcomeModal.open({
            size: 'medium',
            label: 'After the comment is posted',
            incidentNumber: INCIDENT.number,
            post,
            cases: this.relatedCaseOptions,
        });
    }

    handleRowAction(event) {
        if (event.detail?.action?.name === 'view_service_graph') {
            this.showServiceGraph = true;
        }
    }

    handleCloseGraph() {
        this.showServiceGraph = false;
        this.activeTab = 'related';
    }
}
