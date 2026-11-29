/**
 * Single source of truth for app routes.
 * Consumed by router.js (matching, titles) and app (nav maps, nav items).
 *
 * Fields:
 *   path       - URL pattern (use :param for dynamic segments). Logical, no app prefix.
 *   component  - LWC component name (must be registered in app.js ROUTE_COMPONENTS)
 *   title      - Document title (string or (params) => string)
 *   navPage    - Id for nav active state and navigate({ page }) (omit to hide from nav)
 *   navLabel   - Label shown in nav bar and in the Console object switcher
 *   navPath    - Optional; for dynamic routes, path used in nav links (e.g. /users/42)
 *   navHighlight - Optional; nav page id to highlight when this route is active
 *   app        - Optional; restrict the route to a single app id
 */

export const routes = [
  {
    path: '/changes',
    component: 'page-change-record',
    title: 'CHG-00001482',
    navPage: 'changeRecord',
    navLabel: 'Changes',
    app: 'itsm',
  },
  {
    path: '/incidents',
    component: 'page-incident-record',
    title: 'INC-00003115',
    navPage: 'incidentRecord',
    navLabel: 'Incidents',
    app: 'itsm',
  },
  {
    path: '/case',
    component: 'page-case-record',
    title: 'Case 00001024',
    navHighlight: 'incidentRecord',
    app: 'itsm',
  },
  {
    path: '/portal',
    component: 'page-customer-portal',
    title: 'Acme Payments Support',
    navHighlight: 'incidentRecord',
    app: 'itsm',
  },
];
