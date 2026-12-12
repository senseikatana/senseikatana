---
title: 'Kestrel'
summary: 'An accessibility audit tool that ships fixes into the codebase instead of another PDF.'
tags: ['accessibility', 'tooling', 'typescript']
image: 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/46b75bc0-3637-45aa-b061-4e3f396a846d.jpg'
imageAlt: 'A computer monitor showing a code editor on a desk'
liveUrl: 'https://example.com'
sourceUrl: 'https://github.com/'
year: '2024'
role: 'Design engineering'
client: 'Kestrel · open source, two maintainers'
challenge: 'Accessibility audits kept arriving as forty-page PDFs, and almost nothing in them reached the codebase. Teams agreed with every finding and fixed none of them. The tooling that existed could detect problems but stopped short of proposing the change.'
approach: 'With two accessibility specialists I designed a rule engine that only reports what it can prove, writes a plain-language explanation for each finding, and drafts the smallest diff that resolves it. I designed the review interface and built the TypeScript rule layer, including the tests that keep each rule honest.'
outcome: 'Across four pilot projects the tool opened 61 pull requests, and 47 were merged. Reviewers describe it as reviewing a diff rather than reading a report, which was the entire point.'
sortOrder: 3
featured: false
shots:
  - imageUrl: '/case-studies/kestrel-overview.svg'
    caption: 'Run summary, grouped by WCAG technique.'
  - imageUrl: '/case-studies/kestrel-flow.svg'
    caption: 'A finding, with the diff it proposes.'
  - imageUrl: '/case-studies/kestrel-system.svg'
    caption: 'The rule engine’s contract, documented in the repo.'
---

Audits kept ending as PDFs nobody actioned. Kestrel walks a codebase, flags the issues it can prove, and opens a pull request with the fixes it is confident about.

The rule engine, the review interface and the plain-language explanations were built with two accessibility specialists. Every finding links to the technique it cites.
