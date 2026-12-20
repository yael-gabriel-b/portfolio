/* ============================================================
   MODERATION CASE STUDY: CONTENT ONLY
   Same format as content/peek.js, read by the same js/engine.js.

   The story: what the page is, the problem, then four chapters:
   Research (who, sources, findings, what we heard) → The fixes (one per
   pain point) → Testing (method, what it changed, the result) → Building it.

   Screens from Yotpo were staged with sample reviews (names, emails and
   review text are not real shoppers).
   ============================================================ */

window.CASE_STUDY = {
  title: 'Reviews Moderation',
  homeHref: 'index.html',
  homeLabel: 'Yael Gabriel',
  /* sections land almost at once: contrasts read together, nothing waits for a click */
  reveal: 'quick',
  /* the top bar matches the homepage: same names, same places */
  nav: [
    { label: 'Peek', href: 'peek.html' },
    { label: '<span class="nl-x">Reviews </span>Moderation', href: '#top', cur: true },
    { label: 'Other cool stuff', href: 'other.html' },
    { label: 'CV', href: 'media/Yael-Gabriel-CV.pdf', blank: true }
  ],
  chapterNames: { 'The four pain points': 'Pain points', 'Building it myself': 'Building it' },

  sections: [

    /* ---------- OPENING ---------- */
    {
      id: 'top', layout: 'cover', dot: 'Intro',
      title: 'Reviews Moderation',
      lede: 'Yotpo Reviews’ most used page, redesigned so brands get to work in less than half the time.',
      body: [
        'Yotpo Reviews collects reviews for online stores, and this page is where each brand decides which ones go live. But the page buried that decision: it was cluttered, slow to set up, and unclear about what was published. Brands were slow to act, and support tickets piled up.',
        '<strong class="sb">The goal: make deciding fast, without taking away control.</strong> After interviewing 30+ brands, I redesigned the page around that one decision and tested it with 5 brands. I also built its frontend, the first project on Yotpo’s new design system. It’s now live for every brand.'
      ],
      facts: [
        { label: 'My role', text: 'Product designer, working with a PM and a dev lead. I owned the research, UX and UI, and built the frontend.' },
        { label: 'Impact',
          stats: [ { n: '−57%', l: 'Support tickets' }, { n: '~6 → 2.6 min', l: 'Time to a first action on the page' } ] }
      ],
      visual: { frame: 'desk', src: 'media/mod/page-desk-published.webp', alt: 'The redesigned Manage Reviews page on desktop: the Reviews sidebar, tabs for All, Pending reviews and Pending media, a New View button, and a published lip gloss review, its photos each marked live or hidden, and the store’s public reply under it, and Show details' }
    },

    {
      id: 'anatomy', layout: 'stacked', dot: 'The page',
      kick: 'The page',
      title: 'Moderation is where brands decide which reviews go live on their store',
      body: [ 'Every review lands on this page, and about <b class="ink">13K people open it every month</b>. They come for one main job: decide. A few side jobs support it.' ],
      /* the jobs to be done, on the page: the main job first, then what happens around it. x, y = the point; lx, ly = the label, in % of the screenshot */
      visual: { type: 'anatomy', src: 'media/mod/page-desk-published.webp', alt: 'The Manage Reviews page, with the jobs marked on it: the main job, getting to what is waiting (the Pending tabs) and deciding (the status on each card), and around it, finding reviews with saved Views and acting on them with reply, tag and share',
        items: [
          { x: 24.2, y: 18.4, lx: -3, ly: 18.4, side: 'r', at: 0, tag: 'Main job', t: 'Get to what’s waiting' },
          { x: 24.3, y: 35, lx: -3, ly: 35, side: 'r', at: 1, tag: 'Main job', t: 'Decide: publish or hide' },
          { x: 96.3, y: 18.15, lx: 103, ly: 12, side: 'l', at: 2, tag: 'Side job', t: 'Find the reviews to reply to, tag or escalate' },
          { x: 93.1, y: 35, lx: 103, ly: 35, side: 'l', at: 3, tag: 'Side job', t: 'Act on them, before or after deciding' }
        ] }
    },

    {
      id: 'persona', layout: 'stacked', dot: 'Who it’s for',
      kick: 'Who it’s for',
      title: 'Moderation isn’t their <span class="nw">full-time</span> job, so the page has to get them in and out fast',
      body: [ 'Customer care teams moderate hundreds of reviews a month, between everything else they do.' ],
      /* each trait leads to a need, one pair per step */
      visual: { type: 'needs', heads: [ 'Who they are', 'What they need' ],
        rows: [
          { a: 'They moderate 2 to 5 times a week.', b: 'To know when they’re done for the day.' },
          { a: 'They do it between other work.', b: 'A flow that’s easy to pick up again.' },
          { a: 'They trust the automation.', b: 'To see only the reviews that need them.' }
        ] }
    },

    {
      id: 'sources', layout: 'split', dot: 'Research',
      kick: 'Research',
      title: 'I gathered what brands said, then checked it against what they actually did',
      body: [ 'Every note went on one board. Most of it was usability pain points.' ],
      points: [
        { t: 'People', d: '30+ brand interviews, moderators, support.' },
        { t: 'Feedback', d: 'NPS, churn reasons, tickets.' },
        { t: 'Behavior', d: 'Fullstory sessions, competitors.' }
      ],
      visual: { type: 'image', src: 'media/mod/research-board-clean.webp', alt: 'My research board: four columns of sticky notes, for insights, usability pain points, technical pain points and possible solutions. The usability column is the biggest.' }
    },

    {
      id: 'findings', layout: 'split', beats: 2, dot: 'Findings',
      kick: 'Findings',
      title: 'Six pain points came up. Four blocked the daily work.',
      body: [ 'The other two, seeing negative reviews first and using moderation for insights, are real needs. They didn’t stop anyone from finishing the day’s reviews, so they waited.' ],
      visual: { type: 'findings', painAt: 1,
        items: [
          { t: 'Cluttered and hard to scan.', pain: 1, tag: '1 · Hard to scan' },
          { t: 'Setting up the page, every single time.', pain: 2, tag: '2 · Setup' },
          { t: 'What must I do? What can I do?', pain: 3, tag: '3 · Priority' },
          { t: 'Text and media follow different rules.', pain: 4, tag: '4 · Media approval' },
          { t: 'Negative reviews come first.' },
          { t: 'Using moderation for insights.' }
        ] }
    },
    {
      id: 'problem', layout: 'stacked', dot: 'The problem',
      kick: 'The problem',
      title: 'Yotpo’s most used page was also its most confusing',
      body: [ 'Brands spent about 6 minutes before their first action, and the page drove <b class="ink">72 support tickets a week</b>. The challenge: make it simple, without taking away control.' ],
      /* the old page, taken apart: one problem lands per step */
      visual: { type: 'anatomy', src: 'media/mod/old-page-full.webp', alt: 'The old Moderation page: a long filters sidebar, then a review with three photos, each with a blue checkbox, the shopper details in the same gray as the review, and the Published status at the bottom, in the row of action buttons', label: 'Page before the redesign',
        items: [
          { box: [41.8, 10.8, 55.8, 89.2], tone: 'flat', x: 97.6, y: 22, lx: 104, ly: 22, side: 'l', at: 0, tag: '1 · Hard to scan', t: 'No hierarchy, every review looks alike' },
          { box: [17.9, 10.5, 21.8, 89.5], tone: 'flat', x: 17.9, y: 30, lx: -4, ly: 30, side: 'r', at: 0, tag: '2 · Setup', t: 'Set up from scratch, every session' },
          { box: [45.2, 69.4, 52, 3.4], tone: 'flat', x: 97.2, y: 71.1, lx: 104, ly: 71.1, side: 'l', at: 0, tag: '3 · Priority', t: 'The status, one more button' },
          { box: [45.2, 35.8, 15.6, 20.1], tone: 'flat', x: 60.8, y: 45.8, lx: 104, ly: 45.8, side: 'l', at: 0, tag: '4 · Media approval', t: 'Media: a checkbox, not a status' }
        ] }
    },
    {
      id: 'heard', layout: 'stacked', dot: 'The redesign',
      kick: 'The redesign',
      title: 'Each pain point, and how the new page answers it',
      body: [],
      /* the whole page first; each fix lands on it in turn, with what we heard and what changed */
      visual: { type: 'anatomy', src: 'media/mod/page-desk-counts.webp', alt: 'The redesigned Manage Reviews page: View tabs, the Pending reviews tab, a review waiting for a decision with Publish and Hide first, its photo pending with its own publish and hide buttons, and Show details under the review',
        items: [
          { x: 96.3, y: 18.15, lx: 103, ly: 6.5, side: 'l', at: 0, tag: '2 · Setup', t: 'Views', d: 'The team saves its filters once, as tabs. No setup per session.' },
          { x: 27.8, y: 19.3, lx: -3, ly: 6, side: 'r', at: 1, tag: '3 · Priority', t: 'Pending tab', d: 'Everything that still needs a decision, in one tab.' },
          { x: 24.3, y: 35, lx: -3, ly: 42, side: 'r', at: 2, tag: '3 · Priority', t: 'Decision first', d: 'Publish and Hide lead the card. The other actions step back.',
            also: [ { x: 87.6, y: 35, via: [[87.6, 31.2], [24.3, 31.2]] } ] },
          { x: 30, y: 84.7, lx: 103, ly: 84.7, side: 'l', at: 3, tag: '1 · Hard to scan', t: 'A clear order', d: 'Review first, details one click away.' },
          { x: 89.3, y: 46.7, via: [[101.5, 46.7]], lx: 103, ly: 46.7, side: 'l', at: 4, tag: '4 · Media approval', t: 'Each photo, decided on its own', d: 'Approve or hide photos separately from the text, right on the thumbnail.' }
        ] }
    },


    {
      id: 'clutter', layout: 'stacked', beats: 2, dot: 'Pain point 1 · Hard to scan',
      kick: 'Pain point 1 · Hard to scan',
      title: 'To understand where a review stood, brands had to read all of it',
      body: [ 'Is it published? Does it need a reply? Every part of the card had the same weight, and the status sat at the bottom. Now it comes first.' ],
      list: { title: 'Hypothesis', card: true, items: [
        { title: 'If each part of a review has its own place, brands find what matters without reading everything.', text: 'After launch, brands got from opening the page to their first action in 2.6 minutes, down from ~6.' }
      ] },
      visual: { type: 'anatomy', panels: [
        { label: 'Before, every section open', src: 'media/mod/old-review-full.webp', alt: 'The whole old review, with every hidden section opened: date, stars, title, text and three photos with checkboxes, then shopper details, a details table, the store’s reply, a history log, and the Published status at the very bottom', at: 0,
          items: [
            { box: [5.4, 49.6, 66.4, 14.6], tone: 'flat', x: 5.4, y: 56.9, lx: -4, ly: 56.9, side: 'r', tag: 'Same weight', at: 1, t: 'Details' },
            { box: [5.4, 66, 58, 12.8], tone: 'flat', x: 5.4, y: 72.4, lx: -4, ly: 72.4, side: 'r', tag: 'Same weight', at: 1, t: 'The reply' },
            { box: [5.4, 95.4, 15.4, 3.4], tone: 'flat', x: 5.4, y: 97.1, lx: -4, ly: 92, side: 'r', tag: 'Last', at: 1, t: 'The status' }
          ] },
        { label: 'After, every section open', src: 'media/mod/card-full-open.webp', alt: 'The same review on the new card with its details open: Published status at the top, the review and its photos, the store’s reply in its own box right under it, then Review info and History log tabs with the order, product and specs, in a lighter gray', at: 0,
          items: [
            { box: [3.6, 2, 11.4, 3.3], tone: 'must', x: 15, y: 3.7, via: [[101.5, 3.7]], lx: 104, ly: 3.7, side: 'l', tag: 'First', at: 1, t: 'The status' },
            { box: [4.1, 49.2, 91.8, 5.7], tone: 'can', x: 95.9, y: 52, lx: 104, ly: 52, side: 'l', tag: 'Under it', at: 1, t: 'The reply' },
            { box: [3.8, 57.4, 92.2, 41], tone: 'can', x: 96, y: 78, lx: 104, ly: 78, side: 'l', tag: 'Last, quieter', at: 1, t: 'Details and history' }
          ] }
      ] }
    },

    {
      id: 'views', layout: 'stacked', beats: 2, dot: 'Pain point 2 · Setup',
      kick: 'Pain point 2 · Setup',
      title: 'Brands had to set up the page, every single time.',
      body: [ 'Every session started the same way: rebuild the filters for the job at hand. Now it’s saved as a View: a set of filters that lives as a tab on the page, for everyone on the store. One click, and the reviews for that job are waiting.' ],
      list: { title: 'Hypothesis', card: true, items: [
        { title: 'Teams repeat the same setup every day. Saving it gets them to the reviews faster.', text: 'After launch, layout and filter tickets went from 36 to 3.' }
      ] },
      visual: { type: 'anatomy', panels: [
        { label: 'Before', src: 'media/mod/old-page.webp', alt: 'The old Moderation page with its long filters sidebar', at: 0,
          items: [ { box: [16, 13.6, 19.6, 85], tone: 'flat', x: 16, y: 45, lx: -4, ly: 45, side: 'r', tag: 'Before', at: 1,
            t: 'Set up from scratch, every session' } ] },
        { label: 'After: saving a View', src: 'media/mod/views-save-counts.webp', alt: 'A short loop: New View opens a panel, the filters Published, 2 stars, 1 star and Negative are picked, Create View is clicked, and a new tab called Negative, needs a reply appears, showing a 1-star negative review', at: 0,
          items: [ { x: 57, y: 22.3, lx: 104, ly: 22.3, side: 'l', tag: 'After', at: 1, t: 'Set up once, one click every session' } ] }
      ] }
    },

    {
      id: 'pending', layout: 'stacked', beats: 2, dot: 'Pain point 3 · Priority',
      kick: 'Pain point 3 · Priority',
      title: 'Every action looked equally important.',
      body: [ 'Publish or hide is a must. The rest are options. Now the must comes first.' ],
      list: { title: 'Hypothesis', card: true, items: [
        { title: 'If people can tell a must from an option, they decide faster.', text: 'After launch, tickets about publishing, hiding and replying fell 71%.' }
      ] },
      /* step 1: the old card, everything at the same weight. step 2: the new card. step 3: its hierarchy, must do vs can do */
      visual: { type: 'anatomy', panels: [
        { label: 'Before', src: 'media/mod/card-before.webp', alt: 'The old review card for a pending 1-star review: Publish, Reject, Escalate and Comment buttons in one row, all the same size', at: 0,
          items: [ { box: [4.5, 80.5, 94, 13], tone: 'flat', x: 4.5, y: 87, lx: -4, ly: 87, side: 'r', tag: 'Before', at: 1,
            t: 'Four equal actions' } ] },
        { label: 'After', src: 'media/mod/card-must-first.webp', alt: 'The same review on the new card, still pending: Publish and Hide buttons first at the top left, small reply, share, tag and more icons at the top right', at: 0,
          items: [
            { box: [3.9, 4.6, 15.6, 6.6], tone: 'must', x: 11.7, y: 4.6, via: [[11.7, -4], [101, -4]], lx: 104, ly: -4, side: 'l', tag: 'After', at: 1,
              t: 'One decision first' },
            { box: [83.6, 5.4, 11.6, 5.2], tone: 'can', x: 95.2, y: 8, via: [[101, 8], [101, 38]], lx: 104, ly: 38, side: 'l', tag: 'After', at: 1,
              t: 'Everything else, quieter' }
          ] }
      ] }
    },

    {
      id: 'media', layout: 'stacked', dot: 'Pain point 4 · Media approval',
      kick: 'Pain point 4 · Media approval',
      title: 'Text and media follow different rules, but the card showed one status.',
      body: [ 'Text can be published on its own, while photos and videos wait for the brand. The old card had one status for both, so brands couldn’t tell what shoppers could see. Now the text and each photo get their own status.' ],
      list: { title: 'Hypothesis', card: true, items: [
        { title: 'If the text and each photo show their own status, brands can tell what shoppers see.', text: 'In usability testing, all 5 brands understood a review with text and media both pending, and acted on it correctly.' }
      ] },
      visual: { type: 'states',
        cols: [
          { before: true, at: 0, tag: 'Before', label: 'One status for the whole review', d: 'Photos only had a checkbox, so brands couldn’t tell which ones shoppers could see.', src: 'media/mod/old-card-media.webp', alt: 'The old review card: three photos, each with a blue checkbox, and the review’s Published button at the very bottom of the card', marks: [ [6.1, 41.9, 3.1, 3.9], [20.6, 41.9, 3.1, 3.9], [6.1, 61.6, 3.1, 3.9], [5.7, 92.2, 15.2, 5.1] ],},
          { at: 0, tag: 'After', label: 'A status for the text, and one for each photo', d: 'Here the text is live, and the third photo still waits for a decision.', src: 'media/mod/state-media-one-pending.webp', alt: 'The new review card: a Published status for the review at the top, and its media box marked Pending media moderation: the third photo selected, with publish and hide buttons on it, and three thumbnails, the first two with a check mark', marks: [ [3.7, 3.7, 10.8, 5.3], [75.3, 24.0, 14.5, 4.8], [78.2, 73.4, 8.9, 6.5] ],}
        ] }
    },
    {
      id: 'photos', layout: 'stacked', beats: 3, dot: 'Pain point 4 · Each photo',
      title: 'One review can have many photos and videos. Each one gets its own decision.',
      body: [ 'Brands only publish their best photos, so one decision for all media wasn’t enough. Each photo gets its own status, right on its thumbnail.' ],
      visual: { type: 'states',
        rows: [ 'Media', 'On the store' ],
        cols: [
          { at: 0, label: 'Waiting for a decision', src: 'media/mod/m-one-decide3-gloss.webp', alt: 'The media box of the same review, marked Pending media moderation: publish and hide buttons on the large photo, and three thumbnails with no mark yet', marks: [ [33.1, 84, 34.3, 9.9] ],
            vals: [ 'No mark yet. Publish or hide, right on the photo', 'Text only, for now' ] },
          { at: 1, label: 'All published', src: 'media/mod/m-several3-gloss.webp', alt: 'The media box of a review with three lip gloss photos: a large preview marked Published, and three thumbnails, each with a check mark', marks: [ [33.1, 84, 34.3, 9.9] ],
            vals: [ 'A ✓ on every thumbnail', 'All three' ] },
          { at: 2, label: 'Mixed', src: 'media/mod/m-mixed3-gloss.webp', alt: 'The media box of a review with three lip gloss photos: the selected one is marked Hidden. Its thumbnails show a check on the first, a crossed-out eye on the second, and nothing on the third, which still waits for a decision', marks: [ [44.9, 84, 10.5, 9.9], [56.7, 84, 10.5, 9.9] ],
            vals: [ 'Published, hidden, pending', 'Only the published one' ] }
        ] }
    },

    {
      id: 'method', layout: 'split', beats: 3, dot: 'Usability testing',
      kick: 'Usability testing',
      title: 'How I tested every fix',
      bullets: [ '5 brands used the page as they normally would', 'Each feature was one task, scored on its own', 'Every task scored on three levels', 'Then a closed beta with 24 brands' ],
      task: '“Go through today’s reviews as you normally would, until you feel your work is done.”',
      visual: { type: 'levels',
        items: [
          { at: 0, t: 'Saw it', q: 'Did they notice it, without being told?' },
          { at: 1, t: 'Understood it', q: 'Could they say what it means?' },
          { at: 2, t: 'Used it correctly', q: 'Did they act on it the right way?' }
        ] }
    },

    {
      id: 'tested', layout: 'stacked', dot: 'Usability testing',
      kick: 'Usability testing',
      title: 'Brands performed four of six tasks as designed. The two they missed, I fixed or cut.',
      body: [],
      visual: { type: 'dots', levels: [ 'Saw', 'Understood', 'Used correctly' ], who: [ 'A', 'B', 'C', 'D', 'E' ], notesTitle: 'What changed', notesAt: 1,
        rows: [
          { f: 'Filters', s: [ 'YYYYY', 'YYYYY', 'YYYYY' ] },
          { f: 'Only media pending', s: [ 'YYYYY', 'YYYYY', 'YYYYY' ] },
          { f: 'Text and media pending', s: [ 'YYYYY', 'YYYYY', 'YYYYY' ] },
          { f: 'Reply templates', s: [ 'YYNYY', 'YYYYY', 'YYYYY' ] },
          { f: 'Views', s: [ 'NNNNY', 'NYYYY', 'NYYYY' ], note: [ 'Added: onboarding', 'Views now show where people filter.' ] },
          { f: 'Catch up mode', s: [ 'NNNNN', 'YYYYY', 'NYYYY' ], note: [ 'Cut', 'The Pending tab already solved it.' ] }
        ],
        caption: 'Brands A to E.' }
    },
    {
      id: 'faster', layout: 'split', beats: 2, dot: 'Impact',
      kick: 'Impact',
      title: 'Brands get to their first action in less than half the time',
      body: [ 'From opening the page to the first action of the day.' ],
      visual: { type: 'impact',
        hero: { was: '~6 min', now: '2.6 min', delta: 'Less than half', unit: 'Time to first action' },
        rows: [
          { label: 'Old page', bars: [ { v: 100, t: '~6 min', tone: 'was' } ] },
          { label: 'New page', bars: [ { v: 43.3, t: '2.6 min', tone: 'now' } ] }
        ],
        scale: [ '0', '1', '2', '3', '4', '5', '6 min' ] }
    },

    {
      id: 'result', layout: 'split', beats: 2, dot: 'Impact',
      kick: 'Impact',
      title: 'Support tickets dropped 57%, most of it <mark>exactly where the page changed</mark>',
      body: [ 'Almost half the tickets asked how the page works.' ],
      visual: { type: 'impact',
        hero: { was: '72', now: '~31', delta: '57% fewer', unit: 'Support tickets a week' },
        lead: 'Where the page changed, tickets a week',
        rows: [
          { label: 'Layout and filters', pair: [ '3', '&lt;1' ], delta: '92% fewer' },
          { label: 'Publishing, hiding and replying', pair: [ '32', '9' ], delta: '71% fewer' }
        ],
        source: 'Weekly averages, 12 weeks before launch against the last 12 weeks. Source: Salesforce.' }
    },

    {
      id: 'built', layout: 'split', beats: 4, dot: 'Frontend',
      kick: 'Design to code',
      title: 'Live in 1.5 quarters, against an estimate of 5',
      body: [ 'The pilot: could a designer own the frontend? I built it on the new design system while engineering built the backend in parallel. No handoff rounds.', '<b class="ink"><mark class="hl-y">Now designers across the team open their own PRs.</mark></b>' ],
      visual: { type: 'prs', steps: 4, items: [
        { src: 'media/mod/pr1.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/mod/pr2.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/mod/pr3.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/mod/pr4.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/mod/pr5.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/mod/pr6.webp', alt: 'Slack: Yael sent a PR, link blurred' },
        { src: 'media/home/pr12.webp', alt: 'Slack: AND WE’RE LIVE!!!! Good luck to us', live: true }
      ] }
    },

    /* ---------- CLOSE ---------- */

    {
      id: 'stands', layout: 'statement', dot: 'Next',
      /* Dec 20: the closing statement was removed; only the next-case link and contact stay */
      bare: true,
      footer: [
        { kick: 'Next', title: 'Peek', href: 'peek.html', label: 'Read it' },
        { kick: 'Next', title: 'Other cool stuff', href: 'other.html', label: 'Take a look' }
      ],
      contact: true
    },

  ]
};
