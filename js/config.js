/* =====================================================================
   SITE SETTINGS — everything you will want to change is in this one file.
   Edit the text between the quotes, save, and refresh the page.
   Leave a value empty ('') to hide that item.
   Use \n inside a title to start a new line.
   ===================================================================== */
window.SITE = {

  /* ---------- Your brand ---------- */
  brand: {
    name: 'Gentry & Blade',        // shop name (header, footer, booking message, browser tab)
    tagline: 'Barber Co.',         // small line under the name ('' to hide)
    logo: '',                      // your logo image, e.g. 'images/my-logo.png'. Empty = the built-in scissors mark
    favicon: ''                    // small browser-tab icon, e.g. 'images/favicon.png'. Empty = built-in
  },

  /* ---------- Contact: bookings arrive on WhatsApp ---------- */
  contact: {
    whatsapp: '201043886923',      // WhatsApp number: country code + number, digits only (e.g. 201001234567)
    phone: '+1 555 012 3456',      // shown in the footer ('' to hide)
    email: 'hello@gentryblade.com',// shown in the footer ('' to hide)
    address: '123 Main Street, Downtown'   // shown in the footer ('' to hide)
  },

  /* ---------- Social media (footer icons). Empty link = icon hidden ---------- */
  social: [
    { icon: 'facebook',  label: 'Facebook',  url: 'https://facebook.com/' },
    { icon: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
    { icon: 'whatsapp',  label: 'WhatsApp',  url: 'auto' },          // 'auto' = opens your WhatsApp number above
    { icon: 'tiktok',    label: 'TikTok',    url: '' },
    { icon: 'youtube',   label: 'YouTube',   url: '' },
    { icon: 'twitter-x', label: 'X',         url: '' }
  ],

  /* ---------- Mobile app buttons in the footer ('' = hidden) ---------- */
  apps: {
    googlePlay: '#',
    appStore: '#'
  },

  /* ---------- Browser tab & link previews ---------- */
  seo: {
    title: 'Gentry & Blade | Premium Men\'s Barber Shop',
    description: 'Gentry & Blade is a premium men\'s salon. Precision cuts, beard sculpting and refined styling. Book your appointment today.',
    shareImage: 'images/bg-salon.jpg'   // picture shown when the link is shared (use the full web address after publishing)
  },

  /* ---------- Images ---------- */
  images: {
    background: 'images/bg-salon.jpg'   // the shop photo behind every scene
  },

  /* ---------- Top menu ---------- */
  nav: {
    home: 'Home',
    services: 'Services',
    downtown: 'Downtown',
    about: 'About',
    button: 'Book Appointment'
  },

  /* ---------- Page 1: the opening ---------- */
  hero: {
    eyebrow: 'Premium Men\'s Salon',
    title: 'Precision. Style.\nConfidence.',
    text: 'More than a haircut. A complete grooming experience designed for the modern gentleman.',
    button: 'Book Your Appointment',
    link: 'Explore Services',
    scroll: 'Scroll to explore'
  },

  /* ---------- Page 2: tools + services ---------- */
  signature: {
    eyebrow: 'Premium Experience',
    title: 'Signature\nExperience',
    text: 'Premium cuts, hot-towel shaves and personalized styling, crafted by master barbers with only the finest tools.',
    button: 'Book An Appointment',
    link: 'Explore Services'
  },

  /* ---------- Page 2b: the services scene (its own title above the three cards) ---------- */
  servicesIntro: {
    eyebrow: 'What We Offer',
    title: 'Our Services',
    text: 'Choose your service and book your chair in a minute.'
  },

  /* ---------- The three service cards (title also appears in the booking form) ---------- */
  services: [
    { title: 'Haircut',         text: 'Precision cuts and fades tailored to your style.',      tag: 'Popular',   image: 'images/service-haircut.jpg' },
    { title: 'Beard Sculpting', text: 'Hot towel, expert shaping and a razor-sharp finish.',   tag: 'Signature', image: 'images/service-beard.jpg' },
    { title: 'Premium Styling', text: 'Tonic, pomade and finishing touches for any occasion.', tag: 'New',       image: 'images/service-styling.jpg' }
  ],
  serviceButton: 'Book Now',
  extraServices: ['Haircut + Beard'],   // more choices for the booking form only (no card)

  /* ---------- Page 3: the craft, the shop, the last call to action ---------- */
  craft: {
    eyebrow: 'The Craft',
    title: 'The Craft',
    text: 'Every cut is a ritual. Sharpened steel, steady hands and over a decade of experience in every detail.',
    button: 'Book Appointment'
  },
  shop: {
    eyebrow: 'Premium Grooming Experience',
    title: 'Premium Grooming\nExperience',
    text: 'Step into a space built for comfort, conversation and a cut you\'ll be proud to walk out with.',
    button: 'Book Your Appointment',
    link: 'Explore Services'
  },
  cta: {
    eyebrow: 'Premium CTA',
    title: 'Your Next Look\nStarts Here.',
    text: 'Book in under a minute. Walk-ins welcome, appointments preferred.',
    button: 'Book Appointment'
  },

  /* ---------- Footer ---------- */
  footer: {
    menuTitle: 'Home',
    menu: ['Home', 'About Us', 'Services', 'Contact Us'],
    contactTitle: 'Contact Us',
    search: true,                       // the little search box (true / false)
    bookTitle: 'Book Appointment',
    bookText: 'Reserve your chair online or call us. We\'ll take care of the rest.',
    bookButton: 'Book Appointment',
    copyright: '',                      // '' = automatic: "Copyright © <year> <your shop name>"
    links: [                            // the small links at the bottom
      { label: 'Privacy Policy', url: '#' },
      { label: 'Terms & Policy', url: '#' },
      { label: 'FAQ',            url: '#' },
      { label: 'Disclaimer',     url: '#' }
    ]
  },

  /* ---------- Booking window ---------- */
  booking: {
    title: 'Reserve your chair',
    text: 'Fill in the details and we\'ll confirm on WhatsApp.',
    button: 'Send on WhatsApp',
    message: 'Hello {shop}, I would like to book an appointment.',   // first line of the WhatsApp message ({shop} = your shop name)
    opens: '10:00',                     // first time offered
    closes: '20:00'                     // last time offered (every 30 minutes)
  }
};
