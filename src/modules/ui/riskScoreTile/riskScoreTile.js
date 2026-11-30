import { LightningElement, api } from 'lwc';
import { bandBadgeClass } from 'data/changeRisk';

/**
 * S1 · Left-column Risk Score card. Score, level, the single biggest driver and freshness.
 * The footer opens the full breakdown on the Risk Evaluation tab.
 */
export default class RiskScoreTile extends LightningElement {
    static renderMode = 'light';

    @api risk;
    @api scoreState = 'current';
    @api calculatedAt = '';

    get showMainDriver() {
        return this.showDrivers;
    }

    get mainDriver() {
        return this.risk?.factors?.[0] ?? null;
    }

    get freshnessText() {
        if (this.isBaseline) return `Baseline · questionnaire not completed`;
        return `Calculated ${this.calculatedAt}`;
    }

    get isCurrent() {
        return this.scoreState === 'current';
    }

    get isStale() {
        return this.scoreState === 'stale';
    }

    get isRecalculating() {
        return this.scoreState === 'recalculating';
    }

    get isNotAssessed() {
        return this.scoreState === 'notAssessed';
    }

    get isBaseline() {
        return this.scoreState === 'baseline';
    }

    get isTraceUnavailable() {
        return this.scoreState === 'traceUnavailable';
    }

    get hasScore() {
        return !this.isNotAssessed && !this.isRecalculating;
    }

    get showDrivers() {
        return (this.isCurrent || this.isBaseline || this.isStale) && Boolean(this.risk?.factors?.length);
    }

    get bandLabel() {
        return this.risk?.band.label;
    }

    get badgeClass() {
        return bandBadgeClass(this.risk?.band.id);
    }

    get deltaText() {
        const r = this.risk;
        if (!r || r.previous === null || r.previous === r.score) return '';
        const diff = r.score - r.previous;
        return diff < 0 ? `Down ${Math.abs(diff)} since you requested changes (was ${r.previous})` : `Up ${diff} since you requested changes (was ${r.previous})`;
    }

    get deltaIcon() {
        return this.risk && this.risk.score < this.risk.previous ? 'utility:arrowdown' : 'utility:arrowup';
    }

    handleOpen() {
        this.dispatchEvent(new CustomEvent('openrisk'));
    }

    handleRecalculate() {
        this.dispatchEvent(new CustomEvent('recalculate'));
    }
}
