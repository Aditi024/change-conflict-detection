import { LightningElement, api } from 'lwc';
import 'ui/riskBandBar';
import { bandBadgeClass } from 'data/changeRisk';

/**
 * S1 · Left-column Risk Score card. Score, level on the band scale, distance to the next level,
 * the top 3 drivers with points, and the biggest single reduction. The footer opens the full
 * breakdown on the Risk Evaluation tab.
 */
export default class RiskScoreTile extends LightningElement {
    static renderMode = 'light';

    @api risk;
    @api scoreState = 'current';
    @api calculatedAt = '';
    /**
     * How much the card shows before the reviewer opens the full breakdown.
     * v1 minimum: score, level, the single biggest driver, freshness.
     * v2 medium: adds the band scale, distance to the next level and the top 3 drivers by points.
     * v3 full: adds each driver's answer and max points, the biggest reduction, and the formula help.
     */
    @api variant = 'v3';

    get isV1() {
        return this.variant === 'v1';
    }

    get isV3() {
        return this.variant !== 'v1' && this.variant !== 'v2';
    }

    get showFormulaHelp() {
        return !this.isV1;
    }

    get showBandBar() {
        return !this.isV1;
    }

    get showDriverList() {
        return this.showDrivers && !this.isV1;
    }

    get showMainDriver() {
        return this.showDrivers && this.isV1;
    }

    get mainDriver() {
        return this.topDrivers[0] ?? null;
    }

    get showBestLower() {
        return this.showDrivers && this.isV3 && Boolean(this.bestLower);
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

    get topDrivers() {
        return (this.risk?.factors ?? []).slice(0, 3).map((f) => ({ id: f.id, label: f.label, answer: f.answer, points: f.points, max: f.max }));
    }

    get bestLower() {
        return this.risk?.lowers?.[0] ?? null;
    }

    get formulaHelp() {
        return 'Points from 5 change fields and the 10-question risk questionnaire, converted to 0–100. Low 1–25, Medium 26–50, High 51–75, Critical 76–100.';
    }

    get bandLabel() {
        return this.risk?.band.label;
    }

    get badgeClass() {
        return bandBadgeClass(this.risk?.band.id);
    }

    get progressLabel() {
        return `Risk ${this.risk?.score} out of 100`;
    }

    get distanceText() {
        const r = this.risk;
        if (!r) return '';
        if (r.toNext !== null && r.toNext <= 10) {
            return `${r.toNext} ${r.toNext === 1 ? 'pt' : 'pts'} from ${r.nextBand}`;
        }
        if (r.toPrev !== null && r.toPrev <= 10) {
            return `${r.toPrev} ${r.toPrev === 1 ? 'pt' : 'pts'} above ${r.prevBand}`;
        }
        return '';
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

    get footerText() {
        if (this.isBaseline) return `Baseline · questionnaire not completed · ${this.calculatedAt}`;
        return `${this.risk?.mode} · calculated ${this.calculatedAt}`;
    }

    handleOpen() {
        this.dispatchEvent(new CustomEvent('openrisk'));
    }

    handleRecalculate() {
        this.dispatchEvent(new CustomEvent('recalculate'));
    }
}
