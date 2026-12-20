export interface AffiliatePillar {
  title: string;
  body: string;
}

export interface AffiliateStep {
  n: string;
  title: string;
  body: string;
}

export interface AffiliateFaq {
  q: string;
  a: string;
}

export const pillars: AffiliatePillar[] = [
  {
    title: 'Tested in real work',
    body: 'Every recommendation has to survive a real project — an ERP build, a warehouse shift or a video edit. If it only looks good in a demo, it does not make the list.',
  },
  {
    title: 'Three lenses, one page',
    body: 'I work across fullstack development, logistics operations and visual content creation. That mix shapes the categories I follow: developer tooling, inventory and commerce software, and production resources.',
  },
  {
    title: 'The reader comes before the commission',
    body: 'No commission is worth recommending something that does not fit. If a better free option exists, I will say so before mentioning a paid one.',
  },
];

export const steps: AffiliateStep[] = [
  {
    n: '01',
    title: 'Start from a real problem',
    body: 'A tool earns a place only when it removes a specific friction: a manual stock count, a repeated deployment or a slow edit. Start with the workflow, not the catalogue.',
  },
  {
    n: '02',
    title: 'Read the price, licence and limits',
    body: 'Check renewals, seats, export options, data handling and the refund window before spending time on it. A cheap tool that traps your data is expensive.',
  },
  {
    n: '03',
    title: 'Use it on a real project',
    body: 'Build the feature, run the inventory or finish the edit. Keep notes on setup time, rough edges and the things the documentation hides.',
  },
  {
    n: '04',
    title: 'Write the trade-offs, then the link',
    body: 'Publish what it solved and where it fell short, including who should not buy it. Disclose the affiliate relationship clearly above the first link.',
  },
  {
    n: '05',
    title: 'Review and retire',
    body: 'Recheck prices and features on a schedule. When a product changes terms or stops being worth it, remove it. A stale recommendation costs trust.',
  },
];

export const faqs: AffiliateFaq[] = [
  {
    q: 'Do affiliate links cost me more?',
    a: 'No. The price is set by the seller and is the same whether you use my link or not. If a link is an affiliate link, it is labelled.',
  },
  {
    q: 'Do you only recommend what pays?',
    a: 'No. Plenty of tools I use daily have no affiliate programme at all, and they can be mentioned just as easily. Commission never decides whether something is worth writing about.',
  },
  {
    q: 'What topics do you cover?',
    a: 'Fullstack development, logistics and inventory operations, and visual content production — the three areas in my CV. If I have not used a tool in one of those areas, I do not review it.',
  },
  {
    q: 'Can I suggest a tool or course?',
    a: 'Yes. Send it through the contact page with what problem it solves and what you liked or disliked. I test suggestions the same way as everything else.',
  },
];
