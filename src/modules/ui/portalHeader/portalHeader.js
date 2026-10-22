import { LightningElement, api } from 'lwc';
import { CUSTOMER } from 'data/demo';

export default class PortalHeader extends LightningElement {
    static renderMode = 'light';

    @api currentPage;
    @api navItems = [];

    get firstName() {
        return CUSTOMER.firstName;
    }

    get customerName() {
        return CUSTOMER.name;
    }

    get customerInitials() {
        return CUSTOMER.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }

    get navItemsWithActive() {
        return (this.navItems || []).map((item) => {
            const isActive = item.page === this.currentPage;
            return {
                ...item,
                isActive,
                ariaCurrent: isActive ? 'page' : null,
                linkClass: isActive
                    ? 'c-portal-header__link c-portal-header__link_active'
                    : 'c-portal-header__link',
            };
        });
    }

    handleNavItemClick(event) {
        event.preventDefault();
        const page = event.currentTarget.dataset.page;
        this.dispatchEvent(
            new CustomEvent('navigate', {
                detail: { page },
                bubbles: true,
                composed: true,
            })
        );
    }
}
