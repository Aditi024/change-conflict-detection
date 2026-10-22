import { INCIDENT, AI_DRAFT } from 'data/demo';

export function itsmTurns() {
    const query = `Associate the impacted customers and notify them`;
    return [
        {
            id: 'turn-1',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: query,
            intro: `I've triaged ${INCIDENT.number}. Using CMDB service topology, I'm checking Salesforce for impacted customers and already-open cases.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 't1',
                    text: `Searching CMDB service topology for ${INCIDENT.affectedCi}`,
                    count: 1,
                },
                {
                    id: 't2',
                    text: 'Finding impacted enterprise accounts on this fiber ring',
                    count: INCIDENT.impactedAccountCount,
                },
                {
                    id: 't3',
                    text: 'Finding already-open cases related to this fiber cut',
                    count: INCIDENT.openCaseCount,
                },
            ],
            recordCard: {
                number: INCIDENT.number,
                subtitle: `Incident · "${INCIDENT.title}" · ${INCIDENT.priorityShort} priority`,
            },
            sections: [
                {
                    id: 's1',
                    heading: 'Incident Summary',
                    body: `${INCIDENT.number} is a ${INCIDENT.priorityShort} priority incident opened ${INCIDENT.firstSeen}. ${INCIDENT.title} took Bangalore-region internet offline. CMDB topology shows ${INCIDENT.impactedAccountCount} impacted enterprise accounts and ${INCIDENT.openCaseCount} already-open cases. Restoration ETA is ${INCIDENT.eta}.`,
                },
                {
                    id: 's2',
                    heading: 'Recommended Actions:',
                    inlineHeading: true,
                    body: 'Associate the impacted customers, link the open cases, and send a proactive notification to all affected contacts so Sandeep can stay on the fiber cut.',
                },
            ],
            quickActionsTitle: 'Quick actions',
            quickActions: [
                {
                    id: 'doit',
                    text: 'Associate impacted customers and queue a proactive notification.',
                    link: 'Do it',
                },
            ],
            showFeedback: true,
        },
        {
            id: 'turn-2',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: 'Do it',
            intro: `Associating impacted customers and queueing the proactive notification for ${INCIDENT.number}.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'a1',
                    text: 'Associating impacted enterprise accounts to this incident',
                    count: INCIDENT.impactedAccountCount,
                },
                {
                    id: 'a2',
                    text: 'Linking already-open cases related to this fiber cut',
                    count: INCIDENT.openCaseCount,
                },
                {
                    id: 'a3',
                    text: 'Queueing a proactive notification to affected contacts',
                    count: 1,
                },
            ],
            sections: [
                {
                    id: 'done-1',
                    heading: 'Done',
                    body: `${INCIDENT.impactedAccountCount} accounts and ${INCIDENT.openCaseCount} cases are associated. Recipients from linked cases are ready. I can broadcast a proactive update to the primary IT contacts so those accounts hear from us before they open cases.`,
                },
            ],
            quickActionsTitle: 'Quick actions',
            quickActions: [
                {
                    id: 'broadcast',
                    text: 'Notify all impacted enterprise accounts via Email.',
                    link: 'Broadcast Communication',
                },
            ],
            showFeedback: true,
        },
        {
            id: 'turn-3',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: 'Broadcast Communication',
            intro: `Opening Broadcast Communication for ${INCIDENT.number}. I'm gathering primary IT contacts on this fiber ring and setting the channel to Email.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'b1',
                    text: 'Aggregating primary IT contacts for impacted enterprise accounts',
                    count: INCIDENT.impactedAccountCount,
                },
                {
                    id: 'b2',
                    text: 'Selecting Email as the communication channel',
                    count: 1,
                },
            ],
            sections: [
                {
                    id: 'b-s1',
                    heading: 'Broadcast ready',
                    body: `Email is selected. ${INCIDENT.impactedAccountCount} primary IT contacts across the impacted enterprise accounts are on the recipient list.`,
                },
                {
                    id: 'b-s2',
                    heading: 'Recommended Actions:',
                    inlineHeading: true,
                    body: 'Draft the message with AI so the update matches this P1 fiber cut and the 2-hour restoration ETA.',
                },
            ],
            quickActionsTitle: 'Quick actions',
            quickActions: [
                {
                    id: 'draft',
                    text: 'Write a customer-ready update from the incident details.',
                    link: 'Draft with AI',
                },
            ],
        },
        {
            id: 'turn-4',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: 'Draft with AI',
            intro: `Drafting a proactive email from ${INCIDENT.number} — regional fiber cut, ${INCIDENT.priorityShort} priority, restoration in ${INCIDENT.eta}.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'd1',
                    text: 'Reading incident priority, affected region, and restoration ETA',
                    count: 1,
                },
                {
                    id: 'd2',
                    text: 'Drafting a customer-ready Email update',
                    count: 1,
                },
            ],
            sections: [
                {
                    id: 'd-s1',
                    heading: 'Draft',
                    body: AI_DRAFT,
                    preformatted: true,
                },
                {
                    id: 'd-s2',
                    heading: 'Recommended Actions:',
                    inlineHeading: true,
                    body: 'Send this broadcast to all affected contacts.',
                },
            ],
            quickActionsTitle: 'Quick actions',
            quickActions: [
                {
                    id: 'send',
                    text: 'Queue the Email to every primary IT contact on this incident.',
                    link: 'Send broadcast',
                },
            ],
        },
        {
            id: 'turn-5',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: 'Send broadcast',
            intro: `Sending the Email broadcast for ${INCIDENT.number} now.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'x1',
                    text: 'Queueing the Email broadcast to primary IT contacts',
                    count: INCIDENT.impactedAccountCount,
                },
            ],
            sections: [
                {
                    id: 'x-s1',
                    heading: 'Sent',
                    body: `Proactive update queued to all affected contacts. Accounts on the Bangalore fiber ring will hear about the outage before they open cases.`,
                },
            ],
            showFeedback: true,
        },
    ];
}

export function csrTurns() {
    const query = `Link this case to ${INCIDENT.number}`;
    return [
        {
            id: 'turn-1',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: query,
            intro: `Let me match this case to live incidents. I'm checking Salesforce for the most recent open P1 related to Bangalore Tech Corp.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'c1',
                    text: 'Searching for P1 incidents affecting Bangalore Tech Corp',
                    count: 4,
                },
                {
                    id: 'c2',
                    text: 'Searching related cases on the Bangalore regional fiber ring',
                    count: INCIDENT.openCaseCount,
                },
                {
                    id: 'c3',
                    text: `Fetching full incident details for ${INCIDENT.number}`,
                    count: 1,
                },
            ],
            recordCard: {
                number: INCIDENT.number,
                subtitle: `Incident · "${INCIDENT.title}" · ${INCIDENT.priorityShort} priority`,
            },
            sections: [
                {
                    id: 's1',
                    heading: 'Incident Summary',
                    body: `${INCIDENT.number} is a ${INCIDENT.priorityShort} priority incident opened ${INCIDENT.firstSeen}. ${INCIDENT.title} matches this case's outage window and account.`,
                },
                {
                    id: 's2',
                    heading: 'Recommended Actions:',
                    inlineHeading: true,
                    body: `Link case 00001024 to ${INCIDENT.number} so Chris can keep the customer on the same restoration path.`,
                },
            ],
            quickActionsTitle: 'Quick actions',
            quickActions: [
                {
                    id: 'link',
                    text: `Link this case to ${INCIDENT.number}.`,
                    link: 'Add to Case',
                },
            ],
            showFeedback: true,
        },
        {
            id: 'turn-2',
            tabTitle: `Ask: ${INCIDENT.number}`,
            userMessage: 'Add to Case',
            intro: `Linking this case to ${INCIDENT.number} so Bangalore Tech Corp stays on the same restoration path.`,
            thinkingUnit: 'results',
            thinking: [
                {
                    id: 'l1',
                    text: `Linking case 00001024 to ${INCIDENT.number}`,
                    count: 1,
                },
                {
                    id: 'l2',
                    text: 'Updating the case with the incident restoration window',
                    count: 1,
                },
            ],
            sections: [
                {
                    id: 'done-csr',
                    heading: 'Linked',
                    body: `The incident banner is on the case, and Bangalore Tech Corp will receive proactive updates from ${INCIDENT.number}.`,
                },
            ],
            showFeedback: true,
        },
    ];
}
