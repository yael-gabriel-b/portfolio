/* ============================================================
   HOMEPAGE: CONTENT ONLY
   Words, images and links for the homepage. Layout and motion
   live in css/home.css and js/home.js.
   ============================================================ */

window.HOME = {
  hello: '<span class="hola">Hola!</span><br>I’m Yael',
  about: 'I’m a product designer who loves figuring out what’s worth building. I ask questions, connect dots, get my hands dirty, and care deeply about what we end up building.',

  /* the globe: where I'm from, shown on hover */
  origin: [
    { k: 'Born', place: 'Venezuela', flag: '🇻🇪', lat: 10.48, lng: -66.9 },
    { k: 'Raised', place: 'Costa Rica', flag: '🇨🇷', lat: 9.93, lng: -84.08 },
    { k: 'Based', place: 'Tel Aviv', flag: '🇮🇱', lat: 32.08, lng: 34.78 }
  ],

  traitsLabel: 'A few things about me',
  aboutLabel: 'About',

  /* the three things, in order. The last one's visual is the case study itself */
  traits: [
    {
      kind: 'prs',
      title: 'I ship code',
      text: 'Some of my PRs, as I sent them to the team on Slack.',
      images: [
        { src: 'media/home/pr1.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr2.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr3.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr4.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr5.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr6.webp', alt: 'Slack message: sent a PR' },
        { src: 'media/home/pr12.webp', alt: 'Slack message: AND WE’RE LIVE!!!! Good luck to us', live: true }
      ]
    },
    {
      kind: 'video',
      title: 'I think in systems',
      text: 'Yotpo’s billing page. Every product gets its own, built from the same blocks.',
      src: 'media/home/billing-modular.mp4',
      alt: 'The modular billing page, moving between products',
      hint: 'What is this?',
      explain: 'Yotpo sells several products, and each one bills differently. Instead of designing a page per product, I designed the blocks once (plan, usage, payment). Every new product’s billing is assembled from them, not redesigned.'
    },
    {
      kind: 'case',
      href: 'peek.html',
      kick: 'Product strategy + design',
      name: 'Peek',
      line: 'Yotpo’s first B2C product: growing a community of shoppers, and building the product that could give them a reason to stay.',
      img: { src: 'media/peek-cover-v8.jpg' },
      video: 'media/peek-cover-v8.mp4',
      cta: 'Read the case study'
    }
  ],

  /* "Other cool stuff": the header link */
  other: {
    href: 'other.html',
    title: 'Other cool stuff'
  }
};
