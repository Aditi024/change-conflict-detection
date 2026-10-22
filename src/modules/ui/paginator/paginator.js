import { LightningElement, api } from 'lwc';

/**
 * Page controls for a list: "1–15 of 73" plus previous / page numbers / next.
 * No Lightning Base Component covers pagination, so this composes lightning-button(-icon).
 * Fires pagechange (detail: { page }) — the parent owns the current page.
 */
export default class Paginator extends LightningElement {
    static renderMode = 'light';

    @api total = 0;
    @api pageSize = 15;
    @api page = 1;

    get pageCount() {
        return Math.max(1, Math.ceil(this.total / this.pageSize));
    }

    get rangeText() {
        if (!this.total) return '0 items';
        const start = (this.page - 1) * this.pageSize + 1;
        const end = Math.min(this.page * this.pageSize, this.total);
        return `${start}–${end} of ${this.total}`;
    }

    get pages() {
        return Array.from({ length: this.pageCount }, (_, i) => {
            const number = i + 1;
            const current = number === this.page;
            return {
                number,
                label: String(number),
                variant: current ? 'brand' : 'neutral',
                ariaCurrent: current ? 'page' : null,
                title: `Page ${number}`,
            };
        });
    }

    get isFirst() {
        return this.page <= 1;
    }

    get isLast() {
        return this.page >= this.pageCount;
    }

    handlePrevious() {
        this.goTo(this.page - 1);
    }

    handleNext() {
        this.goTo(this.page + 1);
    }

    handlePage(event) {
        this.goTo(Number(event.currentTarget.dataset.page));
    }

    goTo(page) {
        if (page < 1 || page > this.pageCount || page === this.page) return;
        this.dispatchEvent(new CustomEvent('pagechange', { detail: { page } }));
    }
}
