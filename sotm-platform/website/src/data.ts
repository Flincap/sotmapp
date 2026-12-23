/* =========================================================================
   SOTM WEBSITE CONTENT
   Everything editable lives in this one file. Update content here and the
   whole site updates. You never need to touch a component.
   Placeholders you must replace are marked with: TODO
   ========================================================================= */

/* ---------- Site constants ---------- */

// TODO: swap this when the real domain is attached (used for SEO, canonical
// URLs and share links). No trailing slash.
export const SITE_URL = 'https://segunobadje.org'

export const SITE_NAME = 'Segun Obadje Teaching Ministries'
export const SITE_SHORT = 'SOTM'

export const SITE_DESCRIPTION =
  'Segun Obadje Teaching Ministries (SOTM) is an apostolic and prophetic teaching ministry taking the Gospel of Christ to the nations, revealing the healing and miracle power of Jesus.'

/* ---------- Contact ---------- */

// Ministry email confirmed 23 December 2026. Prayer line still to come.
export const CONTACT_EMAIL = 'info@segunobadje.org'
export const PRAYER_LINE_PHONE: string = '' // e.g. '+234 800 000 0000', hidden until filled
export const PRAYER_LINE_EMAIL: string = '' // e.g. 'prayer@segunobadje.org', hidden until filled

// Optional form endpoint (e.g. Formspree: 'https://formspree.io/f/xxxxxxx').
// Leave empty and the Contact page shows "Send us an email" buttons instead,
// so nothing is ever silently dropped.
export const FORM_ENDPOINT: string = ''

/* ---------- External links ---------- */

export const LINKS = {
  glt: 'https://www.glt.church',
  sotmUK: 'https://sotmuk.org',
  sotmNA: 'https://sotmna.org',
  bookstore: 'https://books.segunobadje.org/shop/',
  booksAmazon: 'https://www.amazon.com/Books-Segun-Obadje/s?rh=n:283155,p_27:Segun%2BObadje',
  booksSelar: 'https://selar.com/m/SOTMBOOKS',
  booksWhatsApp: 'https://wa.me/2347033613762',
  leverageWhatsApp: 'https://bit.ly/WhatsAppLeverageDevotional',
  leverageTelegram: 'https://t.me/LeverageDevotional',
  bibleApp: 'https://www.bible.com/organizations/3ea423bd-4b17-4c7e-b01b-1ef9b59ed254',
  youtube: 'https://www.youtube.com/@segunobadje',
  morningDewMixlr: 'https://mixlr.com/pastor-segun-obadje',
  morningDewYouTube: 'https://www.youtube.com/@segunobadje/streams',
  morningDewTestimonies: 'https://t.me/officialmorningdew',
  spotify: 'https://open.spotify.com/show/1VIUzwf90hcsVHJ9oBjIe7',
  applePodcasts: 'https://podcasts.apple.com/ng/podcast/apostle-segun-obadje-ph-d/id1872027528',
  onlineGiving: 'https://paystack.com/pay/partnersaccount',
}

/* ---------- Morning Dew ----------
   Time as printed on the current Morning Dew flyer and in the daily Leverage
   posts: Mondays to Fridays, 6:00am to 6:30am Nigerian time (WAT). */

export const MORNING_DEW = {
  startHourWat: 6,
  minutes: 30,
  timeLabel: '6:00am WAT',
  scheduleLabel: 'Mondays to Fridays, 6:00am to 6:30am Nigerian time (WAT)',
  playlistId: 'PLAbiJDbINw7yAEWvqDMvNNsmqMVAcgsQf',
}

/* ---------- Teaching series on YouTube ---------- */

export interface TeachingSeries {
  title: string
  description: string
  url: string
  /** A YouTube video id, used for the picture */
  videoId: string
}

export const TEACHING_SERIES: TeachingSeries[] = [
  {
    title: 'Walking in the Light',
    description: 'Dynamics of the Spirit School of Ministry (DOSSOM) 2026',
    url: 'https://www.youtube.com/playlist?list=PLBuQk8x8vbUc',
    videoId: 'dmsnctGFSXM',
  },
  {
    title: 'The Move of the Spirit',
    description: 'Dynamics of the Spirit School of Ministry (DOSSOM) 2025',
    url: 'https://www.youtube.com/playlist?list=PLAbiJDbINw7wYZGWGqT83QO7FmfrhMRui',
    videoId: 'efhDkiJ4LCo',
  },
  {
    title: 'Online Mega Crusade',
    description: 'Healing, miracles and the preaching of the Gospel',
    url: 'https://www.youtube.com/playlist?list=PLAbiJDbINw7y2AfcFDJwIJoDdqdJVjKl7',
    videoId: '63vZVI2BAlw',
  },
]

/* ---------- Bible reading plans on the YouVersion Bible App ---------- */

const PLAN = 'https://www.bible.com/reading-plans/'
export const BIBLE_PLANS: { title: string; url: string }[] = [
  { title: 'The Believer’s Identity', url: `${PLAN}80070-the-believers-identity` },
  { title: 'How to Be Led by the Holy Spirit', url: `${PLAN}79194-how-to-be-led-by-the-holy-spirit` },
  { title: 'The Ladder of Christian Virtue', url: `${PLAN}82123-the-ladder-of-christian-virtue` },
  { title: 'A Season of Grace and Love', url: `${PLAN}80247-a-season-of-grace-and-love` },
  { title: 'Becoming by Grace', url: `${PLAN}75365-becoming-by-grace` },
  { title: 'What to Do in a Crisis', url: `${PLAN}77739-what-to-do-in-a-crisis` },
  { title: 'Life Lessons From the Bible', url: `${PLAN}79833-life-lessons-from-the-bible` },
]

/* ---------- Photos (files are in /public/images/photos) ---------- */

export type PhotoName =
  | 'segun-and-funke-obadje'
  | 'preaching-open-hand'
  | 'preaching-with-notes'
  | 'portrait-arms-folded'
  | 'portrait-wide'
  | 'desk-thinking'
  | 'writing'
  | 'writing-smiling'
  | 'desk-smiling'
  | 'standing-navy'
  | 'portrait-close'
  | 'portrait-grey-suit'

/* ---------- Socials (icons stay hidden until a URL is pasted in) ---------- */

export const SOCIALS: { name: 'Instagram' | 'X' | 'YouTube' | 'Telegram'; url: string }[] = [
  { name: 'Instagram', url: 'https://www.instagram.com/officialpastorsegunobadje/' },
  { name: 'X', url: 'https://x.com/PstSegunObadje' },
  { name: 'YouTube', url: LINKS.youtube },
  { name: 'Telegram', url: LINKS.leverageTelegram },
]

export const MINISTRY_INSTAGRAM = 'https://www.instagram.com/sotmonline/'

/* ---------- Giving details ---------- */

export interface BankAccount {
  currency: string
  bank: string
  accountName: string
  accountNumber: string
  extra?: string
}

export const GIVING: BankAccount[] = [
  {
    currency: 'Naira (NGN)',
    bank: 'GTBank',
    accountName: 'SOTM Partnership',
    accountNumber: '0270156587',
  },
  {
    currency: 'Naira (NGN)',
    bank: 'Providus Bank',
    accountName: 'SOTM Partnership',
    accountNumber: '5403470467',
  },
  {
    currency: 'Dollars (USD)',
    bank: 'Bank of America',
    accountName: 'Segun Obadje Teaching Ministries, Inc',
    accountNumber: '488069573637',
  },
  {
    currency: 'Pounds (GBP)',
    bank: 'Lloyds Bank',
    accountName: 'Segun Obadje Teaching Ministries, Ltd.',
    accountNumber: '68647663',
    extra: 'Sort code: 30-99-50. Reference: SOTM Partnership',
  },
]

export const ZELLE_PAYPAL_EMAIL = 'sotmamerica@gmail.com'

/* ---------- Vision & Mission ---------- */

export const VISION =
  'Taking the entire Gospel of Christ to the ends of the world from coast to coast, revealing the healing and miracle presence and power of Jesus Christ, and making disciples of all nations of the world.'
export const VISION_REF = 'Matthew 28:18–20 and Mark 16:15–20'

export const MISSION = "Manifesting God's Kingdom life, power and glory."
export const MISSION_REF = 'Colossians 1:13–14'

/* ---------- Messages library ----------
   The message library is now LIVE, powered by the SOTM sermon-library API
   (see src/lib/api.ts and the /api folder in this repo). Messages, series,
   ministers and categories are managed in the admin panel (/admin folder)
   and audio files are hosted on OneDrive for direct download. Nothing to
   edit here anymore. */

/* ---------- Books ----------
   Covers are in /public/images/books. Each format opens its own page in the
   bookstore. The first six show on the Home page, so put the ones you want to
   push at the top. */

export interface Book {
  title: string
  author: string
  blurb: string
  coverImage: string
  formats: { label: 'Paperback' | 'Hardcover' | 'E-book' | 'Free e-book'; url: string }[]
}

const SHOP = 'https://books.segunobadje.org/product/'

export const BOOKS: Book[] = [
  {
    title: 'The Power of the Blessing',
    author: 'Apostle Segun Obadje',
    blurb: 'Follows the blessing from Adam to Abraham to Christ, and shows how to walk in it.',
    coverImage: '/images/books/the-power-of-the-blessing.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}the-power-of-the-blessing/` },
      { label: 'E-book', url: `${SHOP}the-power-of-the-blessing-ebook/` },
    ],
  },
  {
    title: 'ZOE: Realities of the Divine Life',
    author: 'Apostle Segun Obadje',
    blurb: 'The God kind of life: what it is, where it comes from and how to live from it.',
    coverImage: '/images/books/zoe.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}zoe-realities-of-the-divine-life/` },
      { label: 'E-book', url: `${SHOP}zoe-realities-of-the-divine-life-ebook/` },
    ],
  },
  {
    title: 'Realities of the New Man in Christ',
    author: 'Apostle Segun Obadje',
    blurb: 'Who you became when you were born again, and what now belongs to you.',
    coverImage: '/images/books/realities-of-the-new-man-in-christ.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}realities-of-the-new-man-in-christ-2/` },
      { label: 'Hardcover', url: `${SHOP}realities-of-the-new-man-in-christ-hardcover/` },
      { label: 'E-book', url: `${SHOP}realities-of-the-new-man-in-christ-e-book/` },
    ],
  },
  {
    title: 'The Hidden Man of the Heart',
    author: 'Apostle Segun Obadje',
    blurb: 'How to feed, train and strengthen the human spirit.',
    coverImage: '/images/books/the-hidden-man-of-the-heart.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}the-hidden-man-of-the-heart/` },
      { label: 'E-book', url: `${SHOP}the-hidden-man-of-the-heart-developing-the-human-spirit-ebook/` },
    ],
  },
  {
    title: 'Dominion over the Spirit of Jezebel',
    author: 'Apostle Segun Obadje',
    blurb: 'A biblical and practical guide for pastors, leaders and intercessors.',
    coverImage: '/images/books/dominion-over-the-spirit-of-jezebel.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}dominion-over-the-spirit-of-jezebel/` },
      { label: 'E-book', url: `${SHOP}dominion-over-the-spirit-of-jezebel-ebook/` },
    ],
  },
  {
    title: 'Biblical Laws of Productivity',
    author: 'Apostle Segun Obadje',
    blurb: 'The laws God built into creation for work, rest, faithfulness and stewardship.',
    coverImage: '/images/books/biblical-laws-of-productivity.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}biblical-laws-of-productivity/` },
      { label: 'E-book', url: `${SHOP}biblical-laws-of-productivity-ebook/` },
    ],
  },
  {
    title: 'Biblical Keys to Protection',
    author: 'Apostle Segun Obadje',
    blurb: 'A scriptural case for living free from fear, drawn from the Psalms, Isaiah and Paul.',
    coverImage: '/images/books/biblical-keys-to-protection.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}biblical-keys-to-protection/` },
      { label: 'E-book', url: `${SHOP}biblical-keys-to-protection-ebook/` },
    ],
  },
  {
    title: 'The Covenant Power of the Blood of Jesus',
    author: 'Apostle Segun Obadje',
    blurb: 'What the blood of Jesus purchased, and the covenant standing it gives the believer.',
    coverImage: '/images/books/the-covenant-power-of-the-blood-of-jesus.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}the-covenant-power-of-the-blood-of-jesus-2/` },
      { label: 'Hardcover', url: `${SHOP}the-covenant-power-of-the-blood-of-jesus-hardcover/` },
      { label: 'E-book', url: `${SHOP}the-covenant-power-of-the-blood-of-jesus-e-book/` },
    ],
  },
  {
    title: 'The Business of Soul Winning',
    author: 'Apostle Segun Obadje',
    blurb: 'The basics and dynamics of evangelism, for every believer.',
    coverImage: '/images/books/the-business-of-soul-winning.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}the-business-of-soul-winning-understanding-the-basics-and-dynamics-of-evangelism/` },
      { label: 'E-book', url: `${SHOP}the-business-of-soul-winning-e-book/` },
    ],
  },
  {
    title: '5Ms of Ministry',
    author: 'Apostle Segun Obadje',
    blurb: 'For ministers who want to go beyond passion and finish well.',
    coverImage: '/images/books/5ms-of-ministry.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}5ms-of-ministry/` },
      { label: 'E-book', url: `${SHOP}5ms-of-ministry-e-copy/` },
    ],
  },
  {
    title: 'Your Authority in Christ',
    author: 'Apostle Segun Obadje',
    blurb: 'Authority begins with knowing who you are in Christ Jesus.',
    coverImage: '/images/books/your-authority-in-christ.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}your-authority-in-christ-paperback/` },
      { label: 'Hardcover', url: `${SHOP}your-authority-in-christ/` },
      { label: 'E-book', url: `${SHOP}your-authority-in-christ-e-book/` },
    ],
  },
  {
    title: 'Living by the Word',
    author: 'Apostle Segun Obadje',
    blurb: 'How to feed on the Word, grow by it and build your life on it.',
    coverImage: '/images/books/living-by-the-word.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}living-by-the-word/` },
      { label: 'Hardcover', url: `${SHOP}living-by-the-word-hardcover/` },
      { label: 'E-book', url: `${SHOP}living-by-the-word-e-book/` },
    ],
  },
  {
    title: 'Walking in the Light of Life',
    author: 'Apostle Segun Obadje',
    blurb: 'The life of God in the believer, and how to walk in its light.',
    coverImage: '/images/books/walking-in-the-light-of-life.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}walking-in-the-light-of-life/` },
      { label: 'E-book', url: `${SHOP}walking-in-the-light-of-life-e-book/` },
    ],
  },
  {
    title: '25 Life-Transforming Instructions',
    author: 'Apostle Segun Obadje',
    blurb: 'Twenty-five keys to success and purpose, first taught in a live mentoring session.',
    coverImage: '/images/books/25-life-transforming-instructions.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}25-life-transforming-instructions/` },
      { label: 'E-book', url: `${SHOP}25-life-transforming-instructions-e-book/` },
    ],
  },
  {
    title: 'Faith for the Next Level',
    author: 'Apostle Segun Obadje',
    blurb: 'What faith is, how it grows and how to use it.',
    coverImage: '/images/books/faith-for-the-next-level.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}faith-for-the-next-level/` },
      { label: 'E-book', url: `${SHOP}faith-for-the-next-level-e-book/` },
    ],
  },
  {
    title: 'The ABC of Faith',
    author: 'Apostle Segun Obadje',
    blurb: 'Faith made simple, for any believer at any stage.',
    coverImage: '/images/books/the-abc-of-faith.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}abc-of-faith/` },
      { label: 'E-book', url: `${SHOP}abc-of-faith-faith-simplified-e-book/` },
    ],
  },
  {
    title: 'The Miracle Prayer',
    author: 'Apostle Segun Obadje',
    blurb: 'A New Testament prayer that changes the one who prays it.',
    coverImage: '/images/books/the-miracle-prayer.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}miracle-prayer/` },
      { label: 'E-book', url: `${SHOP}miracle-prayer-e-book/` },
    ],
  },
  {
    title: '360 Degrees',
    author: 'Apostle Segun Obadje',
    blurb: 'Word-based confessions to speak over every part of your life.',
    coverImage: '/images/books/360-degrees.webp',
    formats: [
      { label: 'Free e-book', url: `${SHOP}360-degrees-e-book/` },
    ],
  },
  {
    title: 'Pure Milk',
    author: 'Pastor Funke Obadje',
    blurb: 'A good foundation in the truths of Christianity for the new believer.',
    coverImage: '/images/books/pure-milk.webp',
    formats: [
      { label: 'Paperback', url: `${SHOP}pure-milk/` },
      { label: 'E-book', url: `${SHOP}pure-milk-e-b/` },
    ],
  },
  {
    title: 'Pregnancy Companion',
    author: 'Pastor Funke Obadje',
    blurb: 'Written for young mothers with questions about pregnancy.',
    coverImage: '/images/books/pregnancy-companion.webp',
    formats: [
      { label: 'Hardcover', url: `${SHOP}pregnancy-companion/` },
      { label: 'E-book', url: `${SHOP}pregnancy-companion-e-book/` },
    ],
  },
]

/* ---------- Free downloads (study notes) ----------
   Add real files to /public/downloads and list them here. Section hides
   automatically while the list is empty of real files. */

export interface Download {
  title: string
  description: string
  fileUrl: string // TODO: e.g. '/downloads/new-creation-study-notes.pdf'
}

export const DOWNLOADS: Download[] = [
  // { title: 'New Creation Realities, Study Notes', description: 'Companion notes for the series.', fileUrl: '/downloads/new-creation-study-notes.pdf' },
]

/* ---------- Events & itinerary ----------
   Add a confirmed meeting here and it shows on the Home and Events pages.
   A meeting drops off by itself once its date has passed. Example:
   {
     title: 'Faith Seminar & Healing School',
     dateLabel: '14 to 16 March 2027',
     isoDate: '2027-03-16', // the LAST day, year-month-day
     city: 'Lagos, Nigeria',
     venue: 'Name of venue',
     host: 'SOTM',
   }, */

export interface MinistryEvent {
  title: string
  dateLabel: string
  isoDate: string
  city: string
  venue: string
  host: string
}

export const EVENTS: MinistryEvent[] = []

export function upcomingEvents(now: Date = new Date()): MinistryEvent[] {
  const today = now.toISOString().slice(0, 10)
  return EVENTS.filter((e) => e.isoDate >= today).sort((a, b) => a.isoDate.localeCompare(b.isoDate))
}

/* ---------- Ministry platforms ---------- */

export interface Platform {
  name: string
  category: 'Conferences & Events' | 'Schools & Mentoring' | 'Online Programs' | 'Outreach'
  description: string
  links?: { label: string; url: string }[]
}

export const PLATFORMS: Platform[] = [
  {
    name: 'Sons, Daughters & Partners Conference (SDPC)',
    category: 'Conferences & Events',
    description:
      'The annual family gathering of sons, daughters and partners of SOTM from across the nations, sitting under the Word with impartation and fellowship.',
  },
  {
    name: 'Dynamics of the Spirit School of Ministry (DOSSOM)',
    category: 'Conferences & Events',
    description:
      'An intensive gathering on the person, gifts and operations of the Holy Spirit for believers and ministers hungry for the deep things of God.',
    links: [{ label: 'Watch DOSSOM 2026', url: 'https://www.youtube.com/playlist?list=PLBuQk8x8vbUc' }],
  },
  {
    name: 'All Ladies Word & Worship Conference (ALWWC)',
    category: 'Conferences & Events',
    description:
      'A life-transforming gathering of women in the Word and in worship, convened by Pastor Funke Obadje, that has impacted countless women.',
  },
  {
    name: 'Ministers Conference for Campus Leaders (MCCL)',
    category: 'Conferences & Events',
    description:
      'Equipping campus fellowship leaders and student ministers with sound doctrine, leadership and grace for their assignment.',
  },
  {
    name: 'School of Ministry (SOM)',
    category: 'Schools & Mentoring',
    description:
      'A six-week, new-creation-based Bible training institute preparing believers for their God-given assignments. Through the ministry of God’s Word and the impartation of the Holy Spirit, participants gain a clear-cut understanding of ministry and the knowledge required to locate and occupy their rightful place in the Body of Christ, whether called to the five-fold ministry or to excel in their God-ordained field.',
  },
  {
    name: 'School of Global Missions',
    category: 'Schools & Mentoring',
    description:
      'A Spirit-filled training institution equipping men and women for effective ministry and global impact through theology, pneumatology, church planting, prayer, administration, discipleship, leadership and cross-cultural studies, raising kingdom ambassadors who are sound in doctrine, fervent in spirit and ready to disciple nations for Christ.',
  },
  {
    name: 'BASE 314',
    category: 'Schools & Mentoring',
    description: 'A discipleship and grounding platform of the ministry.', // TODO: expand this description
  },
  {
    name: 'Special Mentoring School for Men (SMSM)',
    category: 'Schools & Mentoring',
    description:
      'Born of a mandate Apostle Segun Obadje received from the Lord in 2019, teaching and grooming men from all walks of life toward maturity, purpose fulfilment and godly leadership, through in-depth teaching, study, prayer and impartation.',
  },
  {
    name: 'Segun & Funke Obadje Mentoring School (SAFOMS)',
    category: 'Schools & Mentoring',
    description:
      'Raising and equipping Kingdom ambassadors through Spirit-led mentorship and practical impartation, with a strong emphasis on clarity of purpose, divine alignment and empowerment.',
  },
  {
    name: 'Mentoring Women for Pastoring',
    category: 'Schools & Mentoring',
    description:
      'Led by Pastor Funke Obadje, mentorship, teaching and impartation for pastors’ wives, female church founders and women called into ministry, establishing them to fulfil their pastoral assignments with grace, boldness and excellence.',
  },
  {
    name: 'REFINED',
    category: 'Schools & Mentoring',
    description:
      'An intensive three-month online mentoring platform for women in ministry, facilitated by Pastor Funke Obadje, with teachings, group discussions, seminars and impartations covering ministry, marriage, intercession, parenting and work-life balance.',
  },
  {
    name: 'Online Healing School',
    category: 'Online Programs',
    description:
      'The finished work of Christ concerning healing, expounded. Jesus procured healing for all mankind through His death and resurrection. As the word of healing goes out, the Lord confirms it with signs, wonders and miraculous healings, to the glory of God.',
  },
  {
    name: 'Online Mega Crusade',
    category: 'Online Programs',
    description:
      'A spiritually charged virtual gathering of miracles, healing, signs and wonders, featuring collaborative live ministrations with renowned ministers such as Bishop Francis Wale Oke.',
    links: [{ label: 'Watch on YouTube', url: 'https://www.youtube.com/playlist?list=PLAbiJDbINw7y2AfcFDJwIJoDdqdJVjKl7' }],
  },
  {
    name: 'Morning Dew',
    category: 'Online Programs',
    description:
      '“Rain is seasonal, but the dew of the morning is constant.” An online prayer altar every weekday morning with Apostle Segun Obadje that has blessed thousands for over six years, with a global family across Europe, North America, Africa, Asia and beyond.',
    links: [
      { label: 'Listen on Mixlr', url: LINKS.morningDewMixlr },
      { label: 'Watch on YouTube', url: LINKS.morningDewYouTube },
    ],
  },
  {
    name: '3-Minute Charge with ASO',
    category: 'Online Programs',
    description:
      'Brief devotional audio messages by Apostle Segun Obadje, spiritual teaching and prayer to charge believers daily in faith and the Word.',
  },
  {
    name: 'Sphere of Grace',
    category: 'Online Programs',
    description:
      'A daily video broadcast by Apostle Segun Obadje offering teaching, insight and daily spiritual upliftment, available on the official ministry YouTube channel.',
    links: [{ label: 'Watch on YouTube', url: LINKS.youtube }],
  },
  {
    name: 'Shout the Word Loud',
    category: 'Online Programs',
    description: 'A confession-of-the-Word platform of the ministry.', // TODO: expand this description
  },
  {
    name: 'Bible Truths on Air (BTOA)',
    category: 'Online Programs',
    description:
      'A podcast by Apostle Segun Obadje on the power of faith, the doctrine of Christ, the anointing of God and the governing principles of the man in Christ, available on Spotify and other platforms.',
    links: [{ label: 'Listen on Spotify', url: LINKS.spotify }, { label: 'Apple Podcasts', url: LINKS.applePodcasts }],
  },
  {
    name: 'Apostolic & Prophetic Visits',
    category: 'Outreach',
    description:
      'Apostle Segun and Pastor Funke Obadje minister in churches, conferences and gatherings across Nigeria and the nations. Invite SOTM to your location through the Contact page.',
  },
  {
    name: 'Faith Seminar & Healing School',
    category: 'Outreach',
    description:
      'Teaching meetings where faith is built by the Word and the sick are ministered to, with testimonies of healing following.',
  },
  {
    name: 'Charity Outreaches',
    category: 'Outreach',
    description:
      'Practical demonstrations of God’s love, reaching communities with care, supplies and the good news of Jesus Christ.',
  },
]
