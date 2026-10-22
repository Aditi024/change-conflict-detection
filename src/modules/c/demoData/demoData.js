/**
 * Static mock data for the Coworker x IT Fulfiller demo.
 * Nothing here calls a real system — every value mirrors the Figma design.
 */
import { FEED_AVATAR_1, FEED_AVATAR_2 } from "./avatars";

export const FULFILLER = {
  firstName: "Carmen",
  fullName: "Sarah Chen",
  team: "Payments Platform"
};

export const CASE_RECORD = {
  number: "00005146",
  status: "New",
  priority: "Medium",
  owner: "Bob",
  productFamily: "Commercial Projects",
  type: "Product Support"
};

export const CONTACT = {
  name: "Alice",
  accountName: "Acme Corp",
  email: "alice@acme.co",
  phone: "--"
};

export const ACCOUNT = {
  name: "Acme Corp",
  title: "Acme Corp",
  employees: "450",
  type: "Partner",
  annualRevenue: "$84,000,000"
};

export const FEED = [
  {
    id: "feed-1",
    author: "System",
    avatar: FEED_AVATAR_1,
    badge: "Internal",
    badgeLabel: "Major Incident Resolved",
    timestamp: "November 11th, 2024 at 9:00 PM",
    body: "BGP routing issues have been fixed. Services to be restored anytime now."
  },
  {
    id: "feed-2",
    author: "Bob",
    avatar: FEED_AVATAR_2,
    timestamp: "November 11th, 2024 at 9:00 PM",
    body:
      "We wanted to share an update on the ongoing network disruption affecting your services. Our engineering teams have identified the root cause as a failure at a regional network hub and are actively working on rerouting traffic and restoring full connectivity.\n\nEstimated time to resolution: ~1 hour.\n\nSome customers may already see partial service restoration. We'll continue to…"
  }
];

export const SMART_ASSIST = {
  title: "Service Assistant",
  draftedOn: "Drafted on 3/6/2025, 12:45 PM",
  body:
    "Case alert: Alice (ACME Corp) reported a total internet outage. We're seeing a surge in similar cases with matching attributes (region, time, network hub). This could be a potential incident.",
  triageTitle: "Case Triage",
  triage: [
    { id: "t1", text: "View and cluster similar cases", action: "Find Similar Cases" },
    {
      id: "t2",
      text: "An incident has been detected for the given case",
      action: "Create or Associate Incident"
    }
  ]
};

/* ------------------------------------------------------------------ *
 * Incident record page (ITSM) — matches the 258 Agentforce ITSM Figma
 * ------------------------------------------------------------------ */
export const INCIDENT = {
  number: "INC001356",
  objectType: "Incident",
  subject: "ZScaler is not working",
  priority: "Critical",
  startDateTime: "9/10/24, 9:30 AM",
  endDateTime: "—",
  status: "Resolved",
  majorIncident: true
};

export const REQUESTER = {
  email: "julia.green@nto.com",
  phone: "+1(987) 654-3210",
  location: "Mission St Branch, Austin, TX",
  source: "Portal Request"
};

/** SLDS path stages. state: "complete" | "current" | "upcoming" */
export const STATUS_PATH = [
  { id: "p0", label: "", state: "complete" },
  { id: "p1", label: "Working", state: "current" },
  { id: "p2", label: "Qualified", state: "upcoming" },
  { id: "p3", label: "On Hold", state: "upcoming" },
  { id: "p4", label: "Resolved", state: "upcoming" }
];

export const INCIDENT_FEED = [
  {
    id: "inc-feed-1",
    kind: "agent",
    author: "Agent Process",
    avatar: FEED_AVATAR_1,
    metaIcon: "incident",
    metaText: "Incident Created",
    expanded: false,
    divider: true
  },
  {
    id: "inc-feed-2",
    kind: "person",
    author: "Jane Melas",
    avatar: FEED_AVATAR_2,
    metaIcon: "email",
    metaText: "Subject: ZScaler not working",
    body:
      "Hello,\nAfter the latest update, ZScaler has not been working properly. It launches fine but does not connect to any service. I cannot use the web applications on my laptop. Please help. Urgent !\n\nBest regards,\nJane Melas",
    expanded: true,
    divider: false
  }
];

export const SMART_SERVICE_HUB = {
  title: "Smart Assist Hub",
  assistant: {
    cardTitle: "Service assistant",
    timestamp: "Last updated on Today at 10:37 AM",
    summaryTitle: "Incident - ZScaler not working",
    summaryBody:
      "The employee reports that after the latest update, ZScaler launches but fails to connect to any service, blocking access to web applications on their laptop. The issue is urgent and impacting their ability to work.",
    sections: [
      {
        id: "sec-check",
        heading: "Check information",
        items: [
          {
            id: "chk-1",
            type: "primary",
            label: "Validate category & priority",
            checked: true
          },
          {
            id: "chk-2",
            type: "action",
            label: "Check for attributes",
            checked: true
          }
        ]
      },
      {
        id: "sec-gather",
        heading: "Gather information",
        items: [
          {
            id: "gth-1",
            type: "primary",
            label: "Find root cause",
            checked: true
          },
          {
            id: "gth-2",
            type: "action",
            label: "Incident root cause",
            checked: true
          },
          {
            id: "gth-3",
            type: "primary",
            label: "Find similar records",
            checked: true
          },
          {
            id: "gth-4",
            type: "action",
            label: "Associate similar records",
            checked: true
          },
          {
            id: "gth-5",
            type: "primary",
            label: "Inform CI Owner",
            checked: false
          },
          {
            id: "gth-6",
            type: "button",
            label: "Send email"
          }
        ]
      },
      {
        id: "sec-resolution",
        heading: "Resolution",
        items: [
          {
            id: "res-1",
            type: "primary",
            label: "Check past incident for resolution patterns",
            checked: true
          },
          {
            id: "res-2",
            type: "action",
            label: "Propose incident resolution",
            checked: true
          }
        ]
      }
    ],
    redraftLabel: "Redraft"
  },
  catchUpTitle: "Conversation Catch Up",
  catchUpBody:
    "Agentforce reached out to users impacted by the Zscaler authentication failure. Customers were unable to log in or access connected applications",
  catchUpIssueLabel: "Issue",
  catchUpIssue:
    "Customer reported login errors and requested confirmation once access is restored.",
  askPlaceholder: "Get help resolving this issue..."
};

export const CONNECTIONS_LABEL = "3 more available";

/** Skill palette shown when the fulfiller types "/". Matches Figma skill list. */
export const SKILLS = [
  {
    id: "roll-back-change",
    name: "Roll Back Change",
    chipLabel: "RollbackChange",
    description:
      "Identifies the most recent deployment for a given service, verifies it against the incident timeline, and initiates a rollback to the last known stable version. Confirms the rollback target before executing."
  },
  { id: "post-to-it-swarm", name: "Post to IT Swarm", chipLabel: "PostToITSwarm" },
  { id: "update-incident", name: "Update Incident", chipLabel: "UpdateIncident" },
  {
    id: "escalation-path-finder",
    name: "Escalation Path Finder",
    chipLabel: "EscalationPathFinder"
  },
  {
    id: "knowledge-article-search",
    name: "Knowledge Article Search",
    chipLabel: "KnowledgeArticleSearch"
  },
  {
    id: "sla-compliance-tracker",
    name: "SLA Compliance Tracker",
    chipLabel: "SLAComplianceTracker"
  },
  { id: "root-cause-analyzer", name: "Root Cause Analyzer", chipLabel: "RootCauseAnalyzer" }
];
