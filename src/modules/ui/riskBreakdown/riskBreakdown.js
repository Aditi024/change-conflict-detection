import { LightningElement, api } from 'lwc';
import { CONTEXT_ITEMS, bandBadgeClass } from 'data/changeRisk';

const TOP_N = 5;

const ROW_ACTIONS = [
    { value: 'requestchange', label: 'Request a change to this' },
    { value: 'condition', label: 'Approve with a condition on this' },
];

/**
 * S2 · Risk tab: "Why this score". Every number comes from the factor rows (the engine trace);
 * the total row always shows the conversion to the 0–100 score.
 */
export default class RiskBreakdown extends LightningElement {
    static renderMode = 'light';

    @api risk;
    @api scoreState = 'current';
    @api calculatedAt = '';
    @api conditionFactorIds = [];
    @api requestedFactorIds = [];
    @api showAgentButton = false;
    /** Row menus (request a change / add a condition) only make sense where the reviewer decides. */
    @api showRowActions = false;

    showAll = false;
    expanded = new Set();
    _highlightId = '';
    _scrollPending = false;

    @api
    get highlightId() {
        return this._highlightId;
    }

    set highlightId(value) {
        this._highlightId = value || '';
        if (!value) return;
        const index = (this.risk?.factors ?? []).findIndex((f) => f.id === value);
        if (index >= TOP_N) this.showAll = true;
        this.expanded = new Set([...this.expanded, value]);
        this._scrollPending = true;
    }

    renderedCallback() {
        if (!this._scrollPending) return;
        this._scrollPending = false;
        const row = this.querySelector(`[data-row="${this._highlightId}"]`);
        if (row) {
            row.scrollIntoView({ block: 'center', behavior: 'smooth' });
            row.querySelector('lightning-button-icon')?.focus();
        }
    }

    /* ---------- state ---------- */

    get isNotAssessed() {
        return this.scoreState === 'notAssessed';
    }

    get isRecalculating() {
        return this.scoreState === 'recalculating';
    }

    get isTraceUnavailable() {
        return this.scoreState === 'traceUnavailable';
    }

    get isStale() {
        return this.scoreState === 'stale';
    }

    get isBaseline() {
        return this.scoreState === 'baseline';
    }

    get showBreakdown() {
        return !this.isTraceUnavailable;
    }

    /* ---------- header ---------- */

    get bandLabel() {
        return this.risk.band.label;
    }

    get badgeClass() {
        return bandBadgeClass(this.risk.band.id);
    }

    get pointsLine() {
        const r = this.risk;
        let line = `${r.total} of ${r.max} possible points`;
        if (r.toNext !== null) {
            line += ` · ${r.toNext} ${r.toNext === 1 ? 'point' : 'points'} from ${r.nextBand} (${r.score + r.toNext})`;
        }
        return line;
    }

    get metaLine() {
        return `${this.risk.mode} assessment · ${this.risk.modeDetail} · calculated ${this.calculatedAt} by Risk Engine`;
    }

    get formulaHelp() {
        const r = this.risk;
        return `Each answer has points, multiplied by its weight (×3 for most factors, ×2 for the rest). The score is the total points × 100 ÷ ${r.max}, so ${r.total} points is ${r.score}. Levels: Low 1–25, Medium 26–50, High 51–75, Critical 76–100. Your admin owns the weights and questions.`;
    }

    get deltaText() {
        const r = this.risk;
        if (r.previous === null || r.previous === r.score) return '';
        return `Resubmitted after you requested changes: ${r.previous} → ${r.score}. Changed rows are highlighted.`;
    }

    /* ---------- factor rows ---------- */

    get rows() {
        const conditions = new Set(this.conditionFactorIds || []);
        const asked = new Set(this.requestedFactorIds || []);
        const factors = this.showAll ? this.risk.factors : this.risk.factors.slice(0, TOP_N);
        return factors.map((f) => {
            const isOpen = this.expanded.has(f.id);
            const classes = ['slds-hint-parent'];
            if (f.id === this._highlightId || f.changedFrom) classes.push('slds-is-selected');
            return {
                ...f,
                key: f.id,
                drawerKey: `${f.id}-drawer`,
                drawerId: `factor-drawer-${f.id}`,
                className: classes.join(' '),
                isOpen,
                ariaExpanded: isOpen ? 'true' : 'false',
                toggleIcon: isOpen ? 'utility:chevrondown' : 'utility:chevronright',
                toggleLabel: `${isOpen ? 'Hide' : 'Show'} answer scale for ${f.label}`,
                pct: Math.round((f.points / f.max) * 100),
                pointsLabel: `${f.points} of ${f.max} points`,
                hasCondition: conditions.has(f.id),
                isAsked: asked.has(f.id),
                changedText: f.changedFrom ? `was ${f.changedFrom.answer} (${f.changedFrom.points})` : '',
                weightText: `Weight ×${f.weight}`,
                answeredText: `Answered by ${f.answeredBy}`,
                menuLabel: `Actions for ${f.label}`,
                scale: f.scale.map((s) => ({
                    ...s,
                    key: `${f.id}-${s.answer}`,
                    isCurrent: s.answer === f.answer,
                    className: s.answer === f.answer ? 'slds-badge_inverse' : 'slds-badge_lightest',
                    text: `${s.answer} · ${s.points}`,
                })),
            };
        });
    }

    get spanColumns() {
        return this.showRowActions ? 4 : 3;
    }

    get rowActions() {
        return ROW_ACTIONS;
    }

    get hasMore() {
        return this.risk.factors.length > TOP_N;
    }

    get moreLabel() {
        return this.showAll ? `Show top ${TOP_N}` : `Show all ${this.risk.factors.length} factors`;
    }

    get totalConversion() {
        const r = this.risk;
        return `${r.total} × 100 ÷ ${r.max} = ${r.score}`;
    }

    get totalPoints() {
        return `${this.risk.total} of ${this.risk.max}`;
    }

    get unansweredText() {
        return `${this.risk.unanswered} questionnaire questions not answered yet. They will add to the score once completed.`;
    }

    /* ---------- lower it ---------- */

    get lowers() {
        return this.risk.lowers.map((l) => ({
            ...l,
            result: `−${l.saved} pts → ${l.newScore} · ${l.newBand}`,
        }));
    }

    get hasLowers() {
        return this.lowers.length > 0;
    }

    get lowerNote() {
        const r = this.risk;
        const anyChangesBand = r.lowers.some((l) => l.newBand !== r.band.label);
        if (anyChangesBand) return '';
        if (r.allBand !== r.band.label) {
            return `No single change moves this to ${r.prevBand}. All ${r.lowers.length} together bring it to ${r.allScore}.`;
        }
        return `None of these moves this to ${r.prevBand ?? 'a lower level'}. All ${r.lowers.length} together bring it to ${r.allScore}, still ${r.band.label}.`;
    }

    get contextItems() {
        return CONTEXT_ITEMS;
    }

    /* ---------- events ---------- */

    handleToggleRow(event) {
        const id = event.currentTarget.dataset.id;
        const next = new Set(this.expanded);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        this.expanded = next;
    }

    handleShowAll() {
        this.showAll = !this.showAll;
    }

    handleRowAction(event) {
        const factorId = event.currentTarget.dataset.id;
        const name = event.detail.value === 'requestchange' ? 'requestchange' : 'addcondition';
        this.dispatchEvent(new CustomEvent(name, { detail: { factorId } }));
    }

    handleContextLink(event) {
        event.preventDefault();
    }

    handleAskAgent() {
        this.dispatchEvent(new CustomEvent('askagent'));
    }

    handleRecalculate() {
        this.dispatchEvent(new CustomEvent('recalculate'));
    }
}
