import { LightningElement, api } from 'lwc';

/**
 * S1 · Left-column Risk Score tile. Summary only: score, level, distance to the next level and
 * the top driver. The summary is one button that opens the Risk tab.
 */
export default class RiskScoreTile extends LightningElement {
    static renderMode = 'light';

    @api risk;
    @api scoreState = 'current';
    @api calculatedAt = '';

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

    get showDriver() {
        return (this.isCurrent || this.isBaseline || this.isStale) && Boolean(this.risk?.top);
    }

    get bandLabel() {
        return this.risk?.band.label;
    }

    get badgeClass() {
        return `c-risk-badge c-risk-badge_${this.risk?.band.id}`;
    }

    get scoreClass() {
        return this.isStale ? 'c-risk-tile__score c-risk-tile__score_dimmed' : 'c-risk-tile__score';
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

    get driverText() {
        const top = this.risk?.top;
        return top ? `${top.label}: ${top.answer}` : '';
    }

    get deltaText() {
        const r = this.risk;
        if (!r || r.previous === null || r.previous === r.score) return '';
        const diff = r.score - r.previous;
        return diff < 0 ? `Down ${Math.abs(diff)} since you sent it back (was ${r.previous})` : `Up ${diff} since you sent it back (was ${r.previous})`;
    }

    get deltaIcon() {
        return this.risk && this.risk.score < this.risk.previous ? 'utility:arrowdown' : 'utility:arrowup';
    }

    get footerText() {
        if (this.isBaseline) return `Baseline · questionnaire not completed · ${this.calculatedAt}`;
        return `${this.risk?.mode} · calculated ${this.calculatedAt}`;
    }

    get openLabel() {
        return `Risk score ${this.risk?.score} out of 100, ${this.bandLabel}. Open the risk breakdown.`;
    }

    handleOpen() {
        this.dispatchEvent(new CustomEvent('openrisk'));
    }

    handleRecalculate() {
        this.dispatchEvent(new CustomEvent('recalculate'));
    }
}
