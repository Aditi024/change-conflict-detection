import { LightningElement, api } from 'lwc';
import { BANDS } from 'data/changeRisk';

/**
 * Four risk bands (Low, Medium, High, Critical) with a marker at the score.
 * Colour is never the only signal: labels sit under each band and the whole bar has a text alternative.
 */
export default class RiskBandBar extends LightningElement {
    static renderMode = 'light';

    @api score = 0;
    @api bandLabel = '';
    @api nextBand = '';
    @api toNext = null;
    @api compact = false;
    @api dimmed = false;

    get bands() {
        return BANDS.map((b) => ({
            ...b,
            className: `c-band c-band_${b.id}${b.label === this.bandLabel ? ' c-band_current' : ''}`,
            range: `${b.min}–${b.max}`,
        }));
    }

    get rootClass() {
        const classes = ['c-band-bar'];
        if (this.compact) classes.push('c-band-bar_compact');
        if (this.dimmed) classes.push('c-band-bar_dimmed');
        return classes.join(' ');
    }

    get showLabels() {
        return !this.compact;
    }

    get altText() {
        const next = this.nextBand ? ` ${this.nextBand} starts at ${Number(this.score) + Number(this.toNext)}.` : '';
        return `Risk ${this.score} out of 100, ${this.bandLabel}.${next}`;
    }

    renderedCallback() {
        // Position is data-driven, so it is set as a custom property rather than an inline style attribute.
        const track = this.querySelector('.c-band-bar__track');
        if (track) {
            const pct = Math.min(100, Math.max(0, Number(this.score) || 0));
            track.style.setProperty('--c-band-marker', `${pct}%`);
        }
    }
}
