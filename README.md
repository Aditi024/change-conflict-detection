# Incident Case Comments demo

An LWC + SLDS prototype of **New Case Comment**: from an Incident, post one comment to its related Cases.

- Run: `npm install && npm run dev`, then open `http://localhost:3000/itsm/incidents`.
- Page: `src/modules/page/incidentRecord` (Incident INC-00003115, "Comment on Related Cases" button).
- Modal: `src/modules/ui/incidentCaseCommentModal` (comment, Public/Internal sharing, related Cases picker).
- Audit list: `src/modules/ui/incidentCaseCommentLog` (per-case delivery status, shown on the Related tab).

Built on the Design System 2 starter kit (LWC, Vite, SLDS).
