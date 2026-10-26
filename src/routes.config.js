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
    path: '/intelligence',
    component: 'page-case-intelligence',
    title: 'Case Intelligence',
    navPage: 'csmIntelligence',
    navLabel: 'Case Intelligence',
    app: 'csm',
  },
  {
    path: '/queue',
    component: 'page-case-queue',
    title: 'Case Queue',
    navPage: 'csmQueue',
    navLabel: 'Case Queue',
    app: 'csm',
  },
  {
    path: '/case',
    component: 'page-child-case',
    title: 'Case 05218734',
    app: 'csm',
  },
  {
    path: '/',
    component: 'page-halden-home',
    title: 'Halden Home Support',
    navPage: 'haldenHome',
    navLabel: 'Home',
    app: 'halden',
  },
  {
    path: '/help',
    component: 'page-halden-help',
    title: 'Help Centre',
    navPage: 'haldenHelp',
    navLabel: 'Help',
    app: 'halden',
  },
  {
    path: '/',
    component: 'page-portal-home',
    title: 'Apex Fiber Portal',
    navPage: 'portalHome',
    navLabel: 'Home',
    app: 'portal',
  },
  {
    path: '/cases',
    component: 'page-portal-tickets',
    title: 'My Cases',
    navPage: 'portalTickets',
    navLabel: 'My Cases',
    app: 'portal',
  },
  {
    path: '/tickets',
    component: 'page-portal-tickets',
    title: 'My Cases',
    navHighlight: 'portalTickets',
    app: 'portal',
  },
  {
    path: '/knowledge',
    component: 'page-portal-knowledge',
    title: 'Knowledge Base',
    navPage: 'portalKnowledge',
    navLabel: 'Knowledge Base',
    app: 'portal',
  },
  {
    path: '/services',
    component: 'page-portal-services',
    title: 'My Services',
    navPage: 'portalServices',
    navLabel: 'My Services',
    app: 'portal',
  },
  {
    path: '/major-incident',
    component: 'page-major-incident',
    title: 'INC-00004217',
    navPage: 'serviceMajorIncident',
    navLabel: 'Major Incidents',
    app: 'service',
  },
  {
    path: '/cases',
    component: 'page-case-record',
    title: 'Case 00001024',
    navPage: 'serviceCase',
    navLabel: 'Cases',
    app: 'service',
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
    path: '/',
    component: 'page-home',
    title: 'Home',
    navPage: 'home',
    navLabel: 'Home',
  },
  {
    path: '/icons',
    component: 'page-icon-test',
    title: 'Icons',
    navPage: 'icons',
    navLabel: 'Icons',
  },
  {
    path: '/contacts',
    component: 'page-contacts',
    title: 'Contacts',
    navPage: 'contacts',
    navLabel: 'Contacts',
  },
  {
    path: '/contacts/:id',
    component: 'page-contact-detail',
    title: (params) => `Contact ${params.id}`,
    navHighlight: 'contacts',
  },
  {
    path: '/',
    component: 'page-builder',
    title: 'Builder',
    app: 'builder',
  },
];
