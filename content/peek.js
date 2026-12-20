/* ============================================================
   PEEK CASE STUDY: CONTENT ONLY
   Edit words, numbers and images here. Nothing in this file
   controls layout or animation, so editing it can't break the page.

   Each section has:
     id        short name, used for links (#growing etc.)
     chapter   which chapter it belongs to (shown in the top bar)
     layout    "cover" | "split" | "stacked" | "chapter" | "statement" | "next"
     kick      small gray label above the title
     title     the key fact of the section
     body      list of paragraphs
     visual    what appears next to or under the text (see engine.js)
     beats     optional: how many states the section steps through while it
               holds still on scroll (desktop only). Leave it out for a normal section.
     waits     optional: which text parts wait for a beat, e.g. { body: 1 }
     dot       optional: the short name shown next to this section's dot on the right
   Images live in /media. A missing image becomes a placeholder.
   ============================================================ */

window.CASE_STUDY = {
  title: 'Peek',
  homeHref: 'index.html',
  homeLabel: 'Yael Gabriel',
  /* same motion as Reviews Moderation: sections land almost at once, steps play by themselves */
  reveal: 'quick',
  /* the top bar matches the homepage: same names, same places */
  nav: [
    { label: 'Peek', href: '#top', cur: true },
    { label: '<span class="nl-x">Reviews </span>Moderation', href: 'moderation.html' },
    { label: 'Other cool stuff', href: 'other.html' },
    { label: 'CV', href: 'media/Yael-Gabriel-CV.pdf', blank: true }
  ],
  /* chapters live on the dots at the right edge, not in the top bar */
  chapterIndex: true,
  chapterNames: { 'Growing Peek': 'Growing Peek', 'Retaining Peek members': 'Retaining members', 'The Peek brand': 'The brand' },

  sections: [

    /* ---------- OPENING ---------- */
    {
      id: 'top', layout: 'cover', dot: 'Intro',
      title: 'Peek',
      lede: 'Yotpo’s first B2C product: growing a community of shoppers, and building the product that could give them a reason to stay.',
      body: [
        'I led the shopper experience, from growing the community to designing the Peek app: a place to discover opportunities, apply to try products, and follow their participation.',
        'My work here is a constant dance between <strong class="sb">product strategy and hands on design</strong>. On the product side, I decide what’s worth building and what isn’t. On the design side, I turn it into something real, then learn from how members use it.'
      ],
      facts: [
        { label: 'Growth', text: 'Owned end to end, by me. I found where shoppers dropped off and redesigned the join page.',
          stats: [ { n: '80K', l: 'Members in Peek today' }, { n: '+56%', l: 'New members joining daily since my redesign' } ] },
        { label: 'Retention', text: 'Ongoing, with a PM and a lead developer. I designed the Peek web app, built its frontend, and use it to test what brings shoppers back.' }
      ],
      visual: { type: 'pk', alt: 'Three Peek app screens: the Explore tab, looking for your next match, and a product ready to try and review' }
    },

    {
      id: 'what', layout: 'split',
      kick: 'What Peek is',
      title: 'Brands need their first reviews. Yotpo already has the reviewers.',
      body: [
        'Shoppers want to read reviews before buying, but getting those first reviews requires people to try the product.',
        'Peek is Yotpo’s product sampling community. It connects brands with shoppers whose interests fit their products. Brands get honest reviews from real experience; shoppers get to discover and try something new for free.'
      ],
      visual: { type: 'collage', items: [
        { src: 'media/webapp-desktop-explore.webp', alt: 'Peek web app on desktop: Explore, with a Picked for you invite', role: 'desktop' },
        { src: 'media/email-apply.webp', alt: 'Peek email: We found something for you', role: 'phone email' },
        { src: 'media/webapp-picked-v2.webp', alt: 'Peek web app on mobile: you have 1 in progress, preparing your order', role: 'phone' }
      ] }
    },

    {
      id: 'how', layout: 'stacked',
      kick: 'How it works',
      title: 'From writing a review to trying something new',
      body: [
        'Shoppers join Peek after leaving a review and choose the categories they’re interested in. When a matching campaign comes along, they’re invited to apply. The brand selects participants, and the product ships for free. Members try it, share an honest review, and keep it.'
      ],
      visual: { type: 'screens', journey: true, items: [
        { src: 'media/invite-thank-you.webp', alt: 'The invite on the thank you page: Leave a review, get free products', label: '01 Invite after a review', note: '<b>80K+</b> members joined from here' },
        { src: 'media/join-interests.webp', alt: 'Joining Peek: What products would you like to try? Pick your categories', label: '02 Tell us about you' },
        { src: 'media/joining-v3.mp4', alt: 'Joined Peek: Looking for your next match, with the product lens moving', label: '03 Joined' },
        { src: 'media/webapp-match-v2.webp', alt: 'Web app: We found you a match, a free sample of Milk RX Hand Renewal Cream. Apply to get it', label: '04 Get matched', note: '<b>30 min</b> average time for a campaign to fill' },
        { src: 'media/webapp-picked-v2.webp', alt: 'Picked for a product: the order is being prepared', label: '05 Get picked' },
        { src: 'media/review-stars.webp', alt: 'Rating the product: five stars', label: '06 Review it', note: '<b>91%</b> of members who got a sample left a review' }
      ] }
    },

    {
      id: 'now', layout: 'steps',
      kick: 'Current state',
      title: 'Peek started as an email list. Now it’s becoming a web app.',
      body: [ 'Today Peek runs on both: the emails bring members into the web app, where they apply, track their order and review.' ],
      visual: { type: 'pairs', steps: [
        { kick: 'Step 1', title: 'Apply to get a free sample', text: 'Email “We found something for you” → web app',
          a: { src: 'media/email-apply.webp', alt: 'The Peek email: We found something for you', label: 'Email' },
          b: { src: 'media/webapp-match-v2.webp', alt: 'Web app: We found your match. Apply to get it', label: 'Web app' } },
        { kick: 'Step 2', title: 'Get picked', text: 'Email “The product is on its way to you” → web app',
          a: { src: 'media/email-picked.webp', alt: 'The Peek email: The product is on its way to you', label: 'Email' },
          b: { src: 'media/webapp-picked-v2.webp', alt: 'Picked for a product: the order is being prepared', label: 'Web app' } },
        { kick: 'Step 3', title: 'Review it', text: 'Email “So… what did you think?” → web app',
          a: { src: 'media/email-review.webp', alt: 'The Peek email: So… what did you think?', label: 'Email' },
          b: { src: 'media/review.mp4', alt: 'Writing a review with photos and videos', label: 'Web app' } }
      ] }
    },

    /* ---------- CHAPTER ONE ---------- */
    {
      id: 'growing', chapter: 'Growing Peek', layout: 'chapter',
      title: 'Growing Peek',
      stats: [ { n: '80K', l: 'Members in Peek today', short: 'members today' }, { n: '+56%', l: 'New members joining daily since my redesign', short: 'new members a day' } ]
    },

    {
      id: 'join', chapter: 'Growing Peek', layout: 'split',
      kick: 'How was the community growing?',
      title: 'Shoppers see an invite to join Peek right after they review a product they bought',
      body: [ 'They bought something from a brand, chose to write a review, and landed on a thank you page. That’s where we invite them to join Peek.' ],
      list: { title: 'Why this audience?', items: [
        { title: 'They already write reviews.', text: 'Nobody asked or paid them. They chose to share their opinion.' },
        { title: 'They’re already on our page.', text: 'The invite sits right below their thank you.' }
      ] },
      visual: { type: 'image', src: 'media/invite-variant-a.webp', alt: 'The thank you page invitation, as it was (variant A)', frame: 'shadow', size: 'narrow' }
    },

    {
      id: 'options', chapter: 'Growing Peek', layout: 'stacked', beats: 2,
      kick: 'The next goal',
      title: 'Keep the community growing. How?',
      /* step 1: two options, side by side. step 2: one is ruled out, the other is what we did */
      visual: { type: 'options', items: [
        { title: 'Open new channels',
          stats: [
            { big: '~$12K', what: 'Paid ads', why: 'a day, ~$30 per new member' },
            { big: '6', what: 'Brand partners', why: 'of 101 brands agreed' }
          ],
          verdict: 'Too costly, and brands didn’t bite' },
        { title: 'Optimize the channel we had',
          stats: [
            { big: '$0', what: 'The invite', why: 'extra cost, ~400 new members a day' }
          ],
          img: { src: 'media/invite-variant-a.webp', alt: 'The thank you page invitation, as it was (variant A)' },
          verdict: 'Free, and already working', badge: 'What we did', chosen: true }
      ] }
    },

    {
      id: 'funnel', chapter: 'Growing Peek', layout: 'split', beats: 2, autoplay: 1900, waits: { list: 1 },
      kick: 'Optimize the channel we had',
      title: 'I found the biggest drop at the invite: most shoppers never even entered the flow.<span class="t-next">So I A/B tested it.</span>',
      list: { title: 'Hypothesis', card: true, items: [
        { title: 'More people in means more people join Peek.', bench: 'We were at 6.5%. The benchmark was 12 to 15%, where the best loyalty programs are (Loyoly).' }
      ] },
      /* on landing: the bars rise, then the green line marks the biggest drop. beat 1: focus on the two numbers we set out to move */
      visual: { type: 'funnel', dropAt: 0, focusAt: 1,
        rows: [
          { label: 'Saw the thank you page', v: 100 },
          { label: 'Clicked Join', v: 9.3, gap: '91% never clicked Join', drop: true, chip: '↑ Traffic', focus: true },
          { label: 'Finished step 1', v: 7.0 },
          { label: 'Finished step 2', v: 6.9 },
          { label: 'Finished step 3', v: 6.9 },
          { label: 'Finished step 4', v: 6.8 },
          { label: 'Joined Peek', v: 6.5, chip: '↑ Peek joins', focus: true }
        ],
        thumb: { at: 0, src: 'media/invite-a-thumb.webp', alt: 'The invite on the thank you page, with its Join button', cap: 'The invite to join' },
        bracket: { from: 2, to: 6, text: '<b>70%</b> of those who clicked Join went on to join' } }
    },

    {
      id: 'variant-b', chapter: 'Growing Peek', layout: 'split', beats: 4,
      kick: 'A/B testing',
      title: 'What I changed in variant B',
      body: [ 'Three changes at once, on purpose. The drop was too big, so I prioritized validating the combined impact of the redesign before investing in isolated experiments.' ],
      list: { follow: true, followFrom: 1, items: [
        { title: 'It ignored the moment.', text: 'The shopper had just written a review, and A asked them to “share your opinion” as if they hadn’t. B starts from what they just did.' },
        { title: 'It asked for too much, too early.', text: '“Join Yotpo community” sounds like a big commitment. B shows three simple steps and a button that names the reward.' },
        { title: 'It undersold its own proof.', text: 'A showed 864 members. The real number was over 8,000.' }
      ] },
      visual: { type: 'compare', zoomFrom: 1, items: [
        /* zooms: one per change, [left, top, width, height] of the detail, then where it grows to (all in %) */
        { label: 'Variant A', src: 'media/invite-variant-a.webp', alt: 'Original version of the thank you page invitation',
          zooms: [ [5, 19.9, 75, 12.3, -40, 14.6, 140, 23], [4, 47.4, 88, 18.5, -40, 41.9, 140, 29.4], [30, 66.8, 40, 4.6, -4, 63.1, 104, 12] ] },
        { label: 'Variant B', src: 'media/invite-variant-b.webp', alt: 'Redesign version of the thank you page invitation',
          zooms: [ [5, 20.9, 90, 14.2, -25, 17, 140, 22.1], [4, 46, 92, 15.2, -25, 42, 140, 23.1], [25, 61.6, 50, 6.8, -20, 56.2, 130, 17.7] ] }
      ] }
    },

    {
      id: 'result', chapter: 'Growing Peek', layout: 'split',
      kick: 'The result',
      title: 'Variant B converted 11.1%, vs 7.1% for A',
      body: [ 'The hypothesis held: more people stepped in at the invite, so more people joined Peek.' ],
      visual: { type: 'ab', series: [ 'Variant A', 'Variant B' ],
        rows: [
          { label: 'Saw the thank you page', a: 100, b: 100 },
          { label: 'Clicked Join', a: 10.9, b: 16.4, lift: '↑ 50%' },
          { label: 'Finished step 1', a: 7.5, b: 12.1 },
          { label: 'Finished step 2', a: 7.5, b: 11.8 },
          { label: 'Finished step 3', a: 7.5, b: 11.8 },
          { label: 'Finished step 4', a: 7.4, b: 11.7 },
          { label: 'Joined Peek', a: 7.1, b: 11.1, lift: '↑ 56%' }
        ],
        source: 'Tested on 26,060 shoppers over 4 days, August 9 to 12, 2026. Source: Amplitude.' }
    },

    {
      id: 'held', chapter: 'Growing Peek', layout: 'split',
      kick: 'It held over time',
      title: '56% more new members every day, <span class="reread"><mark>only from changing the design</mark><span class="reread-note"><svg viewBox="0 0 40 34" aria-hidden="true"><path d="M6 30 C 10 18, 18 10, 30 6"/><path d="M22 4 L 31 5.5 L 28 14"/></svg>yes, just design.</span></span>',
      body: [ 'No new reward, no new product. Only the page changed. We opened variant B to everyone, and it held: from about 400 to over 600 new members a day.' ],
      visual: { type: 'daily',
        legend: { pre: 'Before the test', test: 'A/B test', post: 'Variant B for everyone' },
        marks: [ { phase: 'pre', text: '~400 a day' }, { phase: 'post', text: '~630 a day', lift: '↑ 56%' } ],
        source: 'New members per day, July 14 to September 30, 2026. Source: Amplitude.',
        /* [date, phase, new members] */
        days: [["2026-07-14","pre",434],["2026-07-15","pre",420],["2026-07-16","pre",452],["2026-07-17","pre",389],["2026-07-18","pre",349],["2026-07-19","pre",371],["2026-07-20","pre",522],["2026-07-21","pre",563],["2026-07-22","pre",435],["2026-07-23","pre",463],["2026-07-24","pre",342],["2026-07-25","pre",354],["2026-07-26","pre",383],["2026-07-27","pre",454],["2026-07-28","pre",418],["2026-07-29","pre",432],["2026-07-30","pre",389],["2026-07-31","pre",311],["2026-08-01","pre",333],["2026-08-02","pre",378],["2026-08-03","pre",398],["2026-08-04","pre",394],["2026-08-05","pre",381],["2026-08-06","pre",392],["2026-08-07","pre",363],["2026-08-08","test",345],["2026-08-09","test",451],["2026-08-10","test",540],["2026-08-11","test",637],["2026-08-12","test",826],["2026-08-13","test",733],["2026-08-14","post",642],["2026-08-15","post",563],["2026-08-16","post",609],["2026-08-17","post",706],["2026-08-18","post",692],["2026-08-19","post",690],["2026-08-20","post",692],["2026-08-21","post",649],["2026-08-22","post",550],["2026-08-23","post",569],["2026-08-24","post",757],["2026-08-25","post",722],["2026-08-26","post",690],["2026-08-27","post",644],["2026-08-28","post",569],["2026-08-29","post",570],["2026-08-30","post",545],["2026-08-31","post",760],["2026-09-01","post",613],["2026-09-02","post",627],["2026-09-03","post",607],["2026-09-04","post",508],["2026-09-05","post",483],["2026-09-06","post",525],["2026-09-07","post",638],["2026-09-08","post",723],["2026-09-09","post",652],["2026-09-10","post",639],["2026-09-11","post",654],["2026-09-12","post",512],["2026-09-13","post",605],["2026-09-14","post",662],["2026-09-15","post",660],["2026-09-16","post",660],["2026-09-17","post",665],["2026-09-18","post",555],["2026-09-19","post",586],["2026-09-20","post",670],["2026-09-21","post",682],["2026-09-22","post",640],["2026-09-23","post",769],["2026-09-24","post",698],["2026-09-25","post",587],["2026-09-26","post",519],["2026-09-27","post",567],["2026-09-28","post",723],["2026-09-29","post",681],["2026-09-30","post",667]] }
    },

    /* ---------- CHAPTER TWO ----------
       Two arcs: Part one builds the foundation (problem → decision → UX infrastructure),
       Part two discovers what makes Peek valuable (opportunity → matrix → first experiment). */
    {
      id: 'retaining', chapter: 'Retaining Peek members', layout: 'chapter',
      title: 'Retaining Peek members',
      sticker: { title: 'Ongoing', text: 'An open question, exploring now' },
    },

    /* PART ONE: BUILDING THE FOUNDATION */
    {
      id: 'problem', chapter: 'Retaining Peek members', layout: 'split', dot: 'The problem',
      kick: 'The problem',
      title: 'Sampling got shoppers to join, but knowing them is the business.',
      body: [
        'With Peek, Yotpo owns a direct relationship with shoppers. Brands pay a lot to find new buyers, and the better we know our shoppers, the better we can match them with the right brands.',
        'Sampling alone can’t get us there. Most members never got an offer, and the ones who did had no reason to come back.',
        '<b class="ink"><mark class="hl-y">The challenge: keep them, and get to know them.</mark></b>'
      ],
      /* Dec 5: one screen, no steps. The 62% is the hero; the sampling journey shrinks to a small strip */
      visual: { type: 'reach', hollow: 62, n: '62%', t: 'of 80K members haven’t had a sampling opportunity yet',
        legend: [ 'No opportunity yet', 'Had one' ] }
    },

    {
      id: 'decision', chapter: 'Retaining Peek members', layout: 'split', dot: 'The decision',
      kick: 'The decision',
      title: 'We didn’t know yet what would keep them, so we built a place to find out',
      body: [
        'Email worked well for sampling, but every interaction depended on us reaching out first.',
        'A dedicated home lets shoppers explore, express interest, and engage on their own terms, while giving us a place to test new offerings.',
        '<b class="ink"><mark class="hl-y">But we still didn’t know what would make them stay.</mark></b>'
      ],
      /* step 1: the emails. step 2: the web app arrives, the first product reveal */
      visual: { type: 'shift', beforeDelay: 0, nowDelay: 0.4, link: 'lead into',
        before: { k: 'Emails', t: 'Still the way in', items: [
          { src: 'media/email-apply.webp', alt: 'Peek email: We found something for you' },
          { src: 'media/email-picked.webp', alt: 'Peek email: The product is on its way to you' },
          { src: 'media/email-review.webp', alt: 'Peek email: So… what did you think?' }
        ] },
        now: { k: 'Web app', t: 'A home for members', src: 'media/webapp-match-v2.webp', alt: 'The Peek web app on mobile: We found your match' } }
    },

    {
      id: 'infrastructure', chapter: 'Retaining Peek members', layout: 'split', dot: 'UX infrastructure',
      kick: 'UX infrastructure',
      title: 'How do you design a product when you don’t yet know what it will become?',
      body: [
        '<b class="ink"><mark class="hl-y">You build infrastructure.</mark></b> I structured the app around three lasting member needs.',
        'This allowed us to experiment with what Peek offered while keeping the experience consistent.'
      ],
      /* the three phones show the real screens; hover a phone to see its job */
      visual: { type: 'screens', size: 'large', jobs: true, jobsLabel: 'The job', items: [
        { src: 'media/tab-explore-v2.mp4', alt: 'Dragging around the Explore grid and expressing interest', label: 'Explore', title: 'Discover what’s available.', note: 'Browse what brands are offering and express interest.', delay: 0 },
        { src: 'media/tab-invites-v2.mp4', alt: 'Receiving an invitation and managing participation in the Matches tab', label: 'Matches', title: 'See what we’ve found for you.', note: 'Receive opportunities and manage participation.', delay: .1 },
        { src: 'media/tab-profile-v4.mp4', alt: 'Sharing and updating interests in the Profile tab', label: 'Profile', title: 'Tell us who you are.', note: 'Share and manage your preferences.', delay: .2 }
      ] }
    },

    {
      id: 'sampling-first', chapter: 'Retaining Peek members', layout: 'split', dot: 'Sampling first',
      kick: 'Sampling first',
      title: 'First, we built it for sampling, then we made it infrastructure for everything else',
      body: [ 'Sampling was the use case already running, and the first reason shoppers would open the app. The structure underneath was built so new offerings could plug in.' ],
      visual: { type: 'image', src: 'media/sampling-sheet-v2.mp4', alt: 'The Peek web app: a match, tapping Apply, then the sheet moving through Applied, Preparing your order, On its way, Try and review, and Reviewed', frame: 'plain', size: 'narrow', caption: 'Sampling in the web app' }
    },

    {
      id: 'invites', chapter: 'Retaining Peek members', layout: 'stacked', dot: 'One Matches tab',
      kick: 'Infrastructure for experimentation',
      title: 'One Matches tab, same building blocks, any kind of invitation',
      body: [
        'Sampling was the first invitation, not the only one. I designed a shared structure for invitations, allowing different product teams to test new offerings without redesigning the experience.',
        'Teams can experiment independently. Shoppers always know where to go.'
      ],
      /* the kinds of invitation first, then the building blocks they share */
      /* each invitation is a column: the screen on top, its building blocks read straight down below it */
      visual: { type: 'invgrid',
        title: '',
        rows: [ 'From', 'You get', 'Action', 'Journey' ],
        cols: [
          { label: 'Sampling', status: 'Testing', src: 'media/invites/sampling-v3.webp', alt: 'Matches tab: we found you a match, a free sample of Milk RX Hand Cream by Beekman 1802, Apply to get it', vals: [ 'Brand', 'Free product', 'Apply', 'Apply → Try → Review' ] },
          { label: 'Interview', status: 'Future', src: 'media/invites/interview-v3.webp', alt: 'Matches tab: a 30 min call with Built, Book a time', vals: [ 'Peek', 'Gift card', 'Book', 'Book → Talk → Reward' ] },
          { label: 'Gift card', status: 'Testing', src: 'media/invites/gift-card-v3.webp', alt: 'Matches tab: review it for a $25 Kestrel & Fen gift card, Claim gift card', vals: [ 'Brand', 'Gift card', 'Claim', 'Claim → Use' ] },
          { label: 'Early access', status: 'Future', src: 'media/invites/early-access-v3.webp', alt: 'Matches tab: be first to try the Omorovicza Elixir Serum Mini, Get early access', vals: [ 'Brand', 'Early access', 'Unlock', 'Unlock → Use' ] },
          { label: 'Gifts', status: 'Testing', src: 'media/invites/perk-v3.webp', alt: 'Matches tab: Gifts from Peek, Disney+ and Hulu for $2.99/mo for 4 months, Claim on Disney+', vals: [ 'Peek', 'A benefit', 'Unlock', 'Unlock → Use' ] }
        ] }
    },

    /* PART TWO: DISCOVERING WHAT MAKES PEEK VALUABLE */
    {
      /* Dec 20: the infrastructure, tested. Feedback said the Matches page was unclear; the fix rearranged
         the same building blocks instead of rebuilding the app. Shown the way Moderation shows screens:
         the screenshot leads, a few labels point at what changed. */
      id: 'split', chapter: 'Retaining Peek members', layout: 'stacked', beats: 2, autoplay: 500, dot: 'Infrastructure in practice',
      kick: 'Infrastructure in practice',
      title: 'The Matches tab was doing two jobs, so I split them',
      body: [ 'Shoppers found it unclear: it offered and tracked at once. The same building blocks let me separate the two, without rebuilding.' ],
      visual: { type: 'anatomy', panels: [
        { label: 'Matches tab · Before', src: 'media/matches/before.webp', alt: 'The old Matches page: the Milk RX Hand Renewal Cream match with Apply to get it, then In progress and Done tabs, with Energy Multiplier marked Review now and Velvet Harvest Candle Preparing below', at: 0,
          items: [
            { x: 4.5, y: 79.3, via: [[-4, 79.3], [-4, 60]], lx: -8, ly: 60, side: 'r', tag: 'Before', at: 1, t: 'Two jobs on one page', d: 'New offers and your ongoing orders compete for the same screen.',
              also: [ { x: 4, y: 42, via: [[-4, 42], [-4, 79.3]] } ] }
          ] },
        { label: 'Matches tab · After', src: 'media/tab-invites-v2.mp4', poster: 'media/matches/after.webp', alt: 'The new Matches page: a Yours row with Energy Multiplier marked Review now and a red dot, then the match, Milk RX Hand Renewal Cream. Tapping See all opens Yours, the full tracker', at: 0,
          items: [
            { x: 94, y: 67.3, via: [[104, 67.3], [104, 40]], lx: 108, ly: 40, side: 'l', tag: 'After', at: 1, t: 'Offers first, orders one tap away', d: 'The page leads with the match. A row of your orders opens Yours, the full tracker.',
              also: [ { x: 75.5, y: 19, via: [[104, 19], [104, 67.3]] } ] }
          ] }
      ] }
    },

    {
      id: 'opportunity', chapter: 'Retaining Peek members', layout: 'split', beats: 2, autoplay: 150, dot: 'The opportunity',
      kick: 'The opportunity',
      title: 'With a home in place, what would make shoppers come back beyond free products?',
      body: [
        'Returning needs to be valuable for shoppers and create value for brands.',
        'So we looked for value exchanges that could serve both.'
      ],
      /* Dec 20: one motion. Both paragraphs show at once; the circles come together right as the slide
         arrives (autoplay 150ms) and the overlap lights up */
      visual: { type: 'venn', joinAt: 1,
        alt: 'Two circles. Shoppers: something worth returning for. Brands: something worth paying for. Where they overlap: the opportunity.',
        left: { t: 'Shoppers', d: [ 'Something', 'worth', 'returning for.' ] },
        right: { t: 'Brands', d: [ 'Something', 'worth', 'paying for.' ] },
        tags: { left: [ 'Discovery', 'Confidence', 'Rewards', 'Belonging', 'Visibility' ], right: [ { t: 'Data (Customer Acquisition)', to: 'Data' }, 'Content' ] },
        center: [ 'The', 'opportunity' ] }
    },

    {
      id: 'matrix', chapter: 'Retaining Peek members', layout: 'split', beats: 2, autoplay: 1000, dot: 'The matrix',
      kick: 'The matrix',
      title: 'Instead of betting on one idea, I mapped the value exchanges we could test',
      body: [
        'What could shoppers give, and what would they find valuable enough to receive in return?',
        'Each exchange became a hypothesis we could test.'
      ],
      /* step 1: the two axes. step 2: the possible exchanges. step 3: the one we look at next.
         In cells: "!" = established today, "*" = the experiment shown next, "o" = a possible exchange, "" = none */
      visual: { type: 'vx', popAt: 0, hlAt: 1,
        colsLabel: 'What shoppers give&nbsp;→<small>Things brands would pay for</small>', rowsLabel: 'What shoppers get&nbsp;↓<small>Things shoppers would come back for</small>',
        cols: [ { t: 'Data', s: 'Who I am &amp; what I want' }, { t: 'Content', s: 'What I think &amp; create' } ],
        rows: [
          { t: 'Discovery', cells: [ 'o', '' ] },
          { t: 'Confidence', cells: [ 'o', '' ] },
          { t: 'Rewards', cells: [ '*', '!Sampling' ] },
          { t: 'Belonging', cells: [ '', 'o' ] },
          { t: 'Visibility', cells: [ '', 'o' ] }
        ],
        legend: [ 'Established today', 'Possible value exchange', 'The experiment we’ll look at' ],
        note: 'Adapted from my internal research framework.' }
    },

    {
      id: 'experiment', chapter: 'Retaining Peek members', layout: 'split', dot: 'The experiment',
      kick: 'Experiment 01 · Testing now',
      /* Dec 20: the research question is the title now, so the slide asks one question, not two */
      title: 'Can <mark class="hl-y">access to creator </mark><span class="k-nw"><mark class="hl-y">campaigns</mark><i class="k-pill">Rewards</i></span> motivate shoppers to <mark class="hl-y">share their social </mark><span class="k-nw"><mark class="hl-y">accounts</mark><i class="k-pill">Data</i></span>?',
      body: [
        'With content emerging as a commercial opportunity, we chose creator campaigns as our first test of this value exchange.',
        '<span class="xf"><span><small>What this unlocks</small>An early signal of shoppers’ willingness to share data, and a potential creator pool to explore a new offering for brands.</span></span>'
      ],
      /* the designed experience, in three moments */
      visual: { type: 'experiment',
        moments: [
          { t: 'The offer', d: 'An invitation to future creator campaigns.', src: 'media/xp/offer.webp', alt: 'Matches tab with a card: Enjoy making content? Join our creator list. Add social accounts' },
          { t: 'The exchange', d: 'Sharing their social accounts.', src: 'media/xp/exchange.webp', alt: 'Sheet: Add your socials, Instagram, Facebook and TikTok handles' },
          { t: 'The confirmation', d: 'A Creator badge on their profile.', src: 'media/xp/payoff-profile-v2.webp', alt: 'Dana’s profile: a Creator badge, earned Dec 10, unlocking photo and video campaigns' }
        ] }
    },

    {
      id: 'ahead', chapter: 'Retaining Peek members', layout: 'split', dot: 'Looking ahead',
      kick: 'Looking ahead',
      title: 'We built the foundation, now we’re discovering what makes it valuable',
      body: [
        'Ultimately, success isn’t just about getting shoppers to come back. It’s about finding a reason to return that creates lasting value for both shoppers and brands.'
      ],
      visual: { type: 'roadmap', steps: [
        { n: '01', t: 'Build the foundation', d: 'A dedicated, adaptable member experience.', status: 'Built', state: 'done' },
        { n: '02', t: 'Test the value exchanges', d: 'Discover what matters to shoppers and brands.', status: 'We are here', state: 'now' },
        { n: '03', t: 'Grow what works', d: 'Invest in validated opportunities.', status: 'Future', state: 'future' }
      ] }
    },

    /* ---------- CHAPTER THREE ---------- */
    {
      id: 'brand', chapter: 'The Peek brand', layout: 'chapter',
      title: 'The Peek brand'
    },

    {
      id: 'origin', chapter: 'The Peek brand', layout: 'split', dot: 'Why a new brand',
      kick: 'Where it started',
      title: 'It launched as the Yotpo Community, but shoppers don’t know Yotpo',
      body: [ 'Yotpo is B2B, so the name meant nothing to shoppers. And “community” felt like a big commitment.',
        'So I created a brand of its own: shopper facing, light, easy to say yes to.' ],
      visual: { type: 'compare', items: [
        { label: 'Before: Yotpo Community', src: 'media/invite-variant-a.webp', alt: 'The original invitation: Join Yotpo community, powered by Yotpo' },
        { label: 'After: Peek', src: 'media/invite-variant-b.webp', alt: 'The same invitation as Peek: the Peek logo and Join to try products' }
      ] }
    },



    {
      id: 'name', chapter: 'The Peek brand', layout: 'split', dot: 'The name',
      kick: 'The name',
      title: 'Why “Peek”?',
      body: [ 'A peek is just a first look. No big commitment.' ],
      /* the three meanings under the title, the logo exploration on the right from the start; next scroll, the logo plays */
      points: [
        { t: 'Low commitment', d: 'Just take a peek.' },
        { t: 'A peek into a product', d: 'A sample lets them try it first.' },
        { t: 'Room for more', d: 'The name can hold what Peek becomes.' }
      ],
      visual: { type: 'trio', logoAt: 0, logo: { src: 'media/logo-exploration.svg', alt: 'Logo exploration for Peek: handwritten, typographic and symbol directions, with the final logo highlighted', label: 'Logo exploration' },
        play: { src: 'media/logo-play.mp4', alt: 'A playful animation: the Peek logo as a claw that picks up a parcel', label: 'Playing with the logo' }, items: [] }
    },

    {
      id: 'look', chapter: 'The Peek brand', layout: 'split', dot: 'Look and feel',
      kick: 'Look and feel',
      title: 'I also own how Peek looks and feels',
      body: [ 'I designed and built the landing page, and designed the emails members get.',
        '<b>Emails you understand from the title alone.</b> Each one leads with a bold, oversized headline, like “We found something for you” or “So… what did you think?”, so a glance is enough. Big type and a confident voice give Peek a personality of its own.' ],
      link: { href: 'https://sampling.yotpo.com/#/community', label: 'Visit the landing page ↗' },
      /* the landing page and the emails arrive together */
      visual: { type: 'brand', emailsAt: 0, captions: false,
        site: { hero: 'media/landing-hero.webp', rest: 'media/landing-rest.webp', scroll: true, alt: 'Peek’s landing page, from the hero down to the footer', url: 'sampling.yotpo.com' },
        emails: [
          { label: 'Invite to apply', src: 'media/brand-email-invite.webp', alt: 'The Peek email inviting a member to apply for a product' },
          { label: 'You’re selected', src: 'media/brand-email-selected.webp', alt: 'The Peek email confirming the product is on its way' },
          { label: 'Review reminder', src: 'media/brand-email-reminder.webp', alt: 'The Peek email reminding a member to write a review' },
          { label: 'Campaign update', src: 'media/brand-email-update.webp', alt: 'The Peek email telling a member a campaign was canceled' }
        ] }
    },

    /* ---------- CLOSE ---------- */
    {
      id: 'stands', chapter: 'The Peek brand', layout: 'statement',
      kick: 'Where Peek stands today',
      title: 'We unlocked growth through an existing channel.<span class="t-next">Now we’re discovering what makes Peek worth returning to, testing assumptions to learn <mark class="hl-y">what to kill and what to build</mark>.</span>',
      footer: [
        { kick: 'Next', title: 'Reviews Moderation', href: 'moderation.html', label: 'Read it' },
        { kick: 'Next', title: 'Other cool stuff', href: 'other.html', label: 'Take a look' }
      ],
      contact: true
    },

  ]
};
