export interface MainCategorySeed {
  title: string
  slug: string
  description: string
  imageUrl: string
  subcategories: Array<{
    title: string
    slug: string
    description: string
  }>
}

export interface ProductSeed {
  mainCategory: string
  subcategory: string
  title: string
  shortDescription: string
  customisationOptions: string
  searchTags: string
  occasion: string
  moqNote: string
  primaryCta: 'enquiry_quote' | 'add_to_cart' | 'both'
  listingStatus: 'proposed' | 'active' | 'out_of_stock'
  seoTitle: string
  seoDescription: string
  slug: string
}

export const CATALOGUE_CATEGORIES: MainCategorySeed[] = [
  {
    title: 'Corporate Gifts',
    slug: 'corporate-gifts',
    description: 'Premium corporate gifting solutions for leadership, clients, teams, and events.',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&q=80',
    subcategories: [
      { title: 'Executive Gifts', slug: 'executive-gifts', description: 'Premium gifts for leadership, clients and business associates.' },
      { title: 'Office Essentials', slug: 'office-essentials', description: 'Useful everyday stationery and desk products for teams.' },
      { title: 'Drinkware', slug: 'corporate-drinkware', description: 'Branded drinkware for employees, clients and events.' },
      { title: 'Desk Accessories', slug: 'desk-accessories', description: 'Functional and decorative products for office desks.' },
      { title: 'Corporate Gift Sets', slug: 'corporate-gift-sets', description: 'Coordinated gifting combinations for professional occasions.' },
    ],
  },
  {
    title: 'Personalised Gifts',
    slug: 'personalised-gifts',
    description: 'Bespoke gifts customised with photographs, names, initials, and personal messages.',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900&q=80',
    subcategories: [
      { title: 'Photo Gifts', slug: 'photo-gifts', description: 'Personalised products featuring photographs and memories.' },
      { title: 'Name & Message Gifts', slug: 'name-message-gifts', description: 'Gifts customised with names, initials or messages.' },
      { title: 'Home & Lifestyle Gifts', slug: 'home-lifestyle-gifts', description: 'Personalised products for home and everyday use.' },
    ],
  },
  {
    title: 'Promotional & Branding Gifts',
    slug: 'promotional-branding-gifts',
    description: 'Everyday stationery and branded merchandise for campaigns, exhibitions, and events.',
    imageUrl: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=900&q=80',
    subcategories: [
      { title: 'Branded Stationery', slug: 'branded-stationery', description: 'Everyday stationery customised with company branding.' },
      { title: 'Promotional Merchandise', slug: 'promotional-merchandise', description: 'Useful branded merchandise for campaigns and events.' },
    ],
  },
  {
    title: 'Gift Hampers & Combos',
    slug: 'gift-hampers-combos',
    description: 'Curated corporate, employee, and festive gift hampers with bespoke presentation.',
    imageUrl: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=900&q=80',
    subcategories: [
      { title: 'Corporate Hampers', slug: 'corporate-hampers', description: 'Curated gift collections for business relationships.' },
      { title: 'Employee Hampers', slug: 'employee-hampers', description: 'Welcome, festive and appreciation gift combinations.' },
      { title: 'Festive & Premium Hampers', slug: 'festive-premium-hampers', description: 'Seasonal and premium gift boxes with custom presentation.' },
    ],
  },
  {
    title: 'Tech & Electronic Gifts',
    slug: 'tech-electronic-gifts',
    description: 'Modern charging, audio, and smart desk accessories for work and travel.',
    imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=80',
    subcategories: [
      { title: 'Mobile & Charging Accessories', slug: 'mobile-charging-accessories', description: 'Useful tech accessories for work and travel.' },
      { title: 'Audio & Smart Accessories', slug: 'audio-smart-accessories', description: 'Portable audio and smart accessories for gifting.' },
    ],
  },
  {
    title: 'Drinkware & Lifestyle',
    slug: 'drinkware-lifestyle',
    description: 'Reusable insulated bottles, flasks, mugs, and tumblers built for daily use.',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900&q=80',
    subcategories: [
      { title: 'Bottles & Flasks', slug: 'bottles-flasks', description: 'Reusable bottles and insulated drinkware.' },
      { title: 'Mugs & Tumblers', slug: 'mugs-tumblers', description: 'Everyday and premium drinkware options.' },
    ],
  },
  {
    title: 'Eco-Friendly Gifts',
    slug: 'eco-friendly-gifts',
    description: 'Sustainable stationery, reusable bags, and natural bamboo gifting kits.',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=900&q=80',
    subcategories: [
      { title: 'Sustainable Stationery', slug: 'sustainable-stationery', description: 'Responsible stationery and paper-based gifting.' },
      { title: 'Reusable & Natural Products', slug: 'reusable-natural-products', description: 'Reusable bags, bamboo products and sustainable kits.' },
    ],
  },
  {
    title: 'Awards & Mementos',
    slug: 'awards-mementos',
    description: 'Custom trophies, plaques, and commemorative mementos for milestones and recognition.',
    imageUrl: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=900&q=80',
    subcategories: [
      { title: 'Trophies & Awards', slug: 'trophies-awards', description: 'Recognition products for achievements and events.' },
      { title: 'Mementos & Plaques', slug: 'mementos-plaques', description: 'Custom commemorative products and appreciation pieces.' },
    ],
  },
  {
    title: 'Apparel & Accessories',
    slug: 'apparel-accessories',
    description: 'Branded team apparel, uniforms, laptop bags, and travel accessories.',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80',
    subcategories: [
      { title: 'Custom Apparel', slug: 'custom-apparel', description: 'Branded clothing for teams, events and promotions.' },
      { title: 'Bags & Accessories', slug: 'bags-accessories', description: 'Customisable bags and useful accessories.' },
    ],
  },
  {
    title: 'Festival & Occasion Gifts',
    slug: 'festival-occasion-gifts',
    description: 'Curated collections for Indian festivals, corporate milestones, and personal celebrations.',
    imageUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=900&q=80',
    subcategories: [
      { title: 'Festival Gifting', slug: 'festival-gifting', description: 'Gifting collections for Indian festivals and celebrations.' },
      { title: 'Personal & Special Occasions', slug: 'personal-special-occasions', description: 'Gifts for birthdays, anniversaries and celebrations.' },
    ],
  },
]

const rawRows = [
  ['Corporate Gifts', 'Executive Gifts', 'Executive Pen Set', 'A refined pen set suited to client appreciation and professional milestones.', 'Logo printing; name engraving', 'executive, pen, client gift', 'Corporate gifting', 'Confirm with supplier', 'Executive Pen Set | The9 Gifts', 'A refined pen set suited to client appreciation and professional milestones.', 'executive-pen-set'],
  ['Corporate Gifts', 'Executive Gifts', 'Business Card Holder', 'A compact card holder for meetings, conferences and executive desks.', 'Logo engraving', 'business card, executive', 'Corporate gifting', 'Confirm with supplier', 'Business Card Holder | The9 Gifts', 'A compact card holder for meetings, conferences and executive desks.', 'business-card-holder'],
  ['Corporate Gifts', 'Executive Gifts', 'Premium Desk Organiser', 'A practical organiser to keep work essentials neatly arranged.', 'Logo engraving; logo printing', 'desk, office, executive', 'Corporate gifting', 'Confirm with supplier', 'Premium Desk Organiser | The9 Gifts', 'A practical organiser to keep work essentials neatly arranged.', 'premium-desk-organiser'],
  ['Corporate Gifts', 'Executive Gifts', 'Executive Gift Set', 'A coordinated collection of premium business accessories.', 'Logo printing; name personalisation', 'gift set, executive', 'Corporate gifting', 'Confirm with supplier', 'Executive Gift Set | The9 Gifts', 'A coordinated collection of premium business accessories.', 'executive-gift-set'],
  ['Corporate Gifts', 'Office Essentials', 'Corporate Notebook', 'A versatile notebook for meetings, planning and everyday notes.', 'Cover logo; name printing', 'notebook, stationery', 'Corporate gifting', 'Confirm with supplier', 'Corporate Notebook | The9 Gifts', 'A versatile notebook for meetings, planning and everyday notes.', 'corporate-notebook'],
  ['Corporate Gifts', 'Office Essentials', 'Corporate Diary', 'A dated or undated diary for work planning and note-taking.', 'Cover branding; name personalisation', 'diary, planner', 'Corporate gifting', 'Confirm with supplier', 'Corporate Diary | The9 Gifts', 'A dated or undated diary for work planning and note-taking.', 'corporate-diary'],
  ['Corporate Gifts', 'Office Essentials', 'Desk Calendar', 'A branded calendar for desks and year-round visibility.', 'Logo printing; custom design', 'calendar, office', 'Corporate gifting', 'Confirm with supplier', 'Desk Calendar | The9 Gifts', 'A branded calendar for desks and year-round visibility.', 'desk-calendar'],
  ['Corporate Gifts', 'Office Essentials', 'Sticky Note Set', 'A handy set of sticky notes for reminders and daily tasks.', 'Custom cover branding', 'sticky notes, stationery', 'Corporate gifting', 'Confirm with supplier', 'Sticky Note Set | The9 Gifts', 'A handy set of sticky notes for reminders and daily tasks.', 'sticky-note-set'],
  ['Corporate Gifts', 'Drinkware', 'Corporate Coffee Mug', 'A classic mug for office desks, employee kits and client gifts.', 'Logo printing; name printing', 'mug, drinkware', 'Corporate gifting', 'Confirm with supplier', 'Corporate Coffee Mug | The9 Gifts', 'A classic mug for office desks, employee kits and client gifts.', 'corporate-coffee-mug'],
  ['Corporate Gifts', 'Drinkware', 'Insulated Travel Mug', 'A portable mug designed for beverages on the move.', 'Logo printing; name engraving', 'travel mug, drinkware', 'Corporate gifting', 'Confirm with supplier', 'Insulated Travel Mug | The9 Gifts', 'A portable mug designed for beverages on the move.', 'insulated-travel-mug'],
  ['Corporate Gifts', 'Drinkware', 'Corporate Sipper', 'A reusable sipper for teams, events and everyday use.', 'Logo printing; name printing', 'sipper, bottle', 'Corporate gifting', 'Confirm with supplier', 'Corporate Sipper | The9 Gifts', 'A reusable sipper for teams, events and everyday use.', 'corporate-sipper'],
  ['Corporate Gifts', 'Desk Accessories', 'Metal Calendar with Clock', 'A functional desk accessory combining a calendar and clock.', 'Logo engraving', 'metal calendar, clock, desk', 'Corporate gifting', 'Confirm with supplier', 'Metal Calendar with Clock | The9 Gifts', 'A functional desk accessory combining a calendar and clock.', 'metal-calendar-with-clock'],
  ['Corporate Gifts', 'Desk Accessories', 'Crystal Globe Lamp', 'A decorative globe-style lamp with a wooden base.', 'Wooden base logo engraving', 'globe lamp, lamp, bestseller', 'Corporate gifting', 'Confirm with supplier', 'Crystal Globe Lamp | The9 Gifts', 'A decorative globe-style lamp with a wooden base.', 'crystal-globe-lamp'],
  ['Corporate Gifts', 'Desk Accessories', 'Wooden Desk Accessory', 'A desk accessory with a warm wooden finish for workspaces.', 'Laser engraving', 'wood, desk accessory', 'Corporate gifting', 'Confirm with supplier', 'Wooden Desk Accessory | The9 Gifts', 'A desk accessory with a warm wooden finish for workspaces.', 'wooden-desk-accessory'],
  ['Corporate Gifts', 'Corporate Gift Sets', 'Notebook and Pen Combo', 'A practical stationery combination for employees and business events.', 'Logo printing; sleeve branding', 'notebook, pen, combo', 'Corporate gifting', 'Confirm with supplier', 'Notebook and Pen Combo | The9 Gifts', 'A practical stationery combination for employees and business events.', 'notebook-and-pen-combo'],
  ['Corporate Gifts', 'Corporate Gift Sets', 'Bottle and Diary Combo', 'A useful pairing for onboarding kits and corporate occasions.', 'Logo printing; name personalisation', 'bottle, diary, combo', 'Corporate gifting', 'Confirm with supplier', 'Bottle and Diary Combo | The9 Gifts', 'A useful pairing for onboarding kits and corporate occasions.', 'bottle-and-diary-combo'],
  ['Personalised Gifts', 'Photo Gifts', 'Personalised Photo Frame', 'A photo frame customised with a favourite picture or message.', 'Photo printing; message', 'photo frame, memory', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Photo Frame | The9 Gifts', 'A photo frame customised with a favourite picture or message.', 'personalised-photo-frame'],
  ['Personalised Gifts', 'Photo Gifts', 'Photo Printed Cushion', 'A soft cushion featuring a photograph, artwork or personal message.', 'Photo printing', 'cushion, photo gift', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Photo Printed Cushion | The9 Gifts', 'A soft cushion featuring a photograph, artwork or personal message.', 'photo-printed-cushion'],
  ['Personalised Gifts', 'Photo Gifts', 'Photo Jigsaw Puzzle', 'A keepsake puzzle created using a chosen photograph or design.', 'Full-surface photo printing', 'puzzle, photo gift', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Photo Jigsaw Puzzle | The9 Gifts', 'A keepsake puzzle created using a chosen photograph or design.', 'photo-jigsaw-puzzle'],
  ['Personalised Gifts', 'Photo Gifts', 'Personalised Photo Lamp', 'A decorative lamp customised with a photo or special design.', 'Photo printing; custom artwork', 'photo lamp, lamp', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Photo Lamp | The9 Gifts', 'A decorative lamp customised with a photo or special design.', 'personalised-photo-lamp'],
  ['Personalised Gifts', 'Name & Message Gifts', 'Name Engraved Bottle', 'A reusable bottle personalised with a name or short message.', 'Laser engraving', 'name engraved, bottle', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Name Engraved Bottle | The9 Gifts', 'A reusable bottle personalised with a name or short message.', 'name-engraved-bottle'],
  ['Personalised Gifts', 'Name & Message Gifts', 'Personalised Keychain', 'A small keepsake customised with a name, initials or logo.', 'Laser engraving; printing', 'keychain, personalised', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Keychain | The9 Gifts', 'A small keepsake customised with a name, initials or logo.', 'personalised-keychain'],
  ['Personalised Gifts', 'Name & Message Gifts', 'Customised Coffee Mug', 'A mug personalised with a name, photograph or message.', 'Sublimation printing', 'custom mug, personalised', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Customised Coffee Mug | The9 Gifts', 'A mug personalised with a name, photograph or message.', 'customised-coffee-mug'],
  ['Personalised Gifts', 'Name & Message Gifts', 'Personalised Notebook', 'A notebook customised for an individual or special occasion.', 'Name printing; cover design', 'notebook, name', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Notebook | The9 Gifts', 'A notebook customised for an individual or special occasion.', 'personalised-notebook'],
  ['Personalised Gifts', 'Home & Lifestyle Gifts', 'Personalised Wall Clock', 'A decorative clock customised with a photo or message.', 'Photo printing; custom design', 'clock, home', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Wall Clock | The9 Gifts', 'A decorative clock customised with a photo or message.', 'personalised-wall-clock'],
  ['Personalised Gifts', 'Home & Lifestyle Gifts', 'Custom Name Plate', 'A personalised name plate for home or office spaces.', 'Name lettering; custom design', 'name plate, home', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Custom Name Plate | The9 Gifts', 'A personalised name plate for home or office spaces.', 'custom-name-plate'],
  ['Personalised Gifts', 'Home & Lifestyle Gifts', 'Personalised Wooden Keepsake', 'A wooden keepsake customised with a name, date or message.', 'Laser engraving', 'wooden gift, keepsake', 'Birthday, anniversary and personal occasions', 'Confirm with supplier', 'Personalised Wooden Keepsake | The9 Gifts', 'A wooden keepsake customised with a name, date or message.', 'personalised-wooden-keepsake'],
  ['Promotional & Branding Gifts', 'Branded Stationery', 'Logo Printed Pen', "A practical promotional pen featuring your organisation's branding.", 'Logo printing', 'pen, branding, event', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Logo Printed Pen | The9 Gifts', "A practical promotional pen featuring your organisation's branding.", 'logo-printed-pen'],
  ['Promotional & Branding Gifts', 'Branded Stationery', 'Branded Notebook', 'A branded notebook for conferences, seminars and daily use.', 'Cover logo printing', 'notebook, promotional', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Branded Notebook | The9 Gifts', 'A branded notebook for conferences, seminars and daily use.', 'branded-notebook'],
  ['Promotional & Branding Gifts', 'Branded Stationery', 'Promotional Desk Calendar', 'A desk calendar that keeps your brand visible throughout the year.', 'Custom calendar artwork', 'calendar, promotional', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Promotional Desk Calendar | The9 Gifts', 'A desk calendar that keeps your brand visible throughout the year.', 'promotional-desk-calendar'],
  ['Promotional & Branding Gifts', 'Promotional Merchandise', 'Logo Printed Keychain', 'A compact branded giveaway for events and campaigns.', 'Logo printing; engraving', 'keychain, giveaway', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Logo Printed Keychain | The9 Gifts', 'A compact branded giveaway for events and campaigns.', 'logo-printed-keychain'],
  ['Promotional & Branding Gifts', 'Promotional Merchandise', 'Branded Tote Bag', 'A reusable bag for events, conferences and promotional campaigns.', 'Screen printing; DTF; transfer', 'tote bag, bag', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Branded Tote Bag | The9 Gifts', 'A reusable bag for events, conferences and promotional campaigns.', 'branded-tote-bag'],
  ['Promotional & Branding Gifts', 'Promotional Merchandise', 'Logo Printed Bottle', 'A reusable bottle customised with your company logo.', 'Logo printing; laser engraving', 'bottle, branding', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Logo Printed Bottle | The9 Gifts', 'A reusable bottle customised with your company logo.', 'logo-printed-bottle'],
  ['Promotional & Branding Gifts', 'Promotional Merchandise', 'Promotional Mobile Holder', 'A useful mobile stand or holder customised for brand visibility.', 'Logo printing; engraving', 'mobile holder, promotional', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Promotional Mobile Holder | The9 Gifts', 'A useful mobile stand or holder customised for brand visibility.', 'promotional-mobile-holder'],
  ['Promotional & Branding Gifts', 'Promotional Merchandise', 'Corporate Merchandise Kit', 'A coordinated set of branded essentials for campaigns and events.', 'Multiple branding methods', 'merchandise, kit', 'Brand promotions, exhibitions and events', 'Confirm with supplier', 'Corporate Merchandise Kit | The9 Gifts', 'A coordinated set of branded essentials for campaigns and events.', 'corporate-merchandise-kit'],
  ['Gift Hampers & Combos', 'Corporate Hampers', 'Premium Corporate Gift Hamper', 'A curated premium hamper for clients, partners and business associates.', 'Custom box; logo sticker; insert card', 'hamper, premium, corporate', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Premium Corporate Gift Hamper | The9 Gifts', 'A curated premium hamper for clients, partners and business associates.', 'premium-corporate-gift-hamper'],
  ['Gift Hampers & Combos', 'Corporate Hampers', 'Dry Fruit Gift Hamper', 'A thoughtful assortment of dry fruits presented in a gift-ready pack.', 'Custom packaging; branding', 'dry fruits, hamper', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Dry Fruit Gift Hamper | The9 Gifts', 'A thoughtful assortment of dry fruits presented in a gift-ready pack.', 'dry-fruit-gift-hamper'],
  ['Gift Hampers & Combos', 'Employee Hampers', 'Employee Welcome Kit', 'A coordinated welcome collection for new team members.', 'Logo branding; personalised note', 'welcome kit, employee', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Employee Welcome Kit | The9 Gifts', 'A coordinated welcome collection for new team members.', 'employee-welcome-kit'],
  ['Gift Hampers & Combos', 'Employee Hampers', 'Employee Appreciation Hamper', 'A curated gift collection to recognise employee contributions.', 'Custom packaging; message card', 'employee, appreciation', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Employee Appreciation Hamper | The9 Gifts', 'A curated gift collection to recognise employee contributions.', 'employee-appreciation-hamper'],
  ['Gift Hampers & Combos', 'Employee Hampers', 'Work Anniversary Gift Set', 'A gift set for celebrating employee milestones and work anniversaries.', 'Name; milestone message; logo', 'anniversary, employee', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Work Anniversary Gift Set | The9 Gifts', 'A gift set for celebrating employee milestones and work anniversaries.', 'work-anniversary-gift-set'],
  ['Gift Hampers & Combos', 'Festive & Premium Hampers', 'Diwali Corporate Hamper', 'A festive gift collection for employees, clients, dealers and distributors.', 'Custom hamper; logo; greeting card', 'diwali, festive, corporate', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Diwali Corporate Hamper | The9 Gifts', 'A festive gift collection for employees, clients, dealers and distributors.', 'diwali-corporate-hamper'],
  ['Gift Hampers & Combos', 'Festive & Premium Hampers', 'New Year Gift Box', 'A seasonal gift box for business greetings and year-end appreciation.', 'Custom sleeve; logo; message', 'new year, gift box', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'New Year Gift Box | The9 Gifts', 'A seasonal gift box for business greetings and year-end appreciation.', 'new-year-gift-box'],
  ['Gift Hampers & Combos', 'Festive & Premium Hampers', 'Eco-Friendly Gift Combo', 'A coordinated gift set featuring reusable and sustainable products.', 'Logo printing; custom packaging', 'eco friendly, combo', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Eco-Friendly Gift Combo | The9 Gifts', 'A coordinated gift set featuring reusable and sustainable products.', 'eco-friendly-gift-combo'],
  ['Gift Hampers & Combos', 'Festive & Premium Hampers', 'Luxury Gift Box', 'A premium presentation box curated around a chosen budget and theme.', 'Custom box; ribbon; insert card', 'luxury, gift box', 'Festivals, employee gifting and client appreciation', 'Confirm with supplier', 'Luxury Gift Box | The9 Gifts', 'A premium presentation box curated around a chosen budget and theme.', 'luxury-gift-box'],
  ['Tech & Electronic Gifts', 'Mobile & Charging Accessories', 'Power Bank', 'A portable charging accessory for travel, work and everyday use.', 'Logo printing; engraving where supported', 'power bank, tech', 'Corporate gifting', 'Confirm with supplier', 'Power Bank | The9 Gifts', 'A portable charging accessory for travel, work and everyday use.', 'power-bank'],
  ['Tech & Electronic Gifts', 'Mobile & Charging Accessories', 'Wireless Charger', 'A convenient charging accessory for compatible devices.', 'Logo printing', 'wireless charger, tech', 'Corporate gifting', 'Confirm with supplier', 'Wireless Charger | The9 Gifts', 'A convenient charging accessory for compatible devices.', 'wireless-charger'],
  ['Tech & Electronic Gifts', 'Mobile & Charging Accessories', 'Multi-Connector Data Cable Set', 'A compact cable set for charging a range of compatible devices.', 'Logo printing; custom packaging', 'data cable, tech', 'Corporate gifting', 'Confirm with supplier', 'Multi-Connector Data Cable Set | The9 Gifts', 'A compact cable set for charging a range of compatible devices.', 'multi-connector-data-cable-set'],
  ['Tech & Electronic Gifts', 'Mobile & Charging Accessories', 'Mobile Stand', 'A practical stand for desks, video calls and everyday viewing.', 'Logo printing; engraving', 'mobile stand, desk', 'Corporate gifting', 'Confirm with supplier', 'Mobile Stand | The9 Gifts', 'A practical stand for desks, video calls and everyday viewing.', 'mobile-stand'],
  ['Tech & Electronic Gifts', 'Mobile & Charging Accessories', 'USB Flash Drive', 'A portable storage accessory for business and event gifting.', 'Logo printing; custom capacity options', 'usb, storage', 'Corporate gifting', 'Confirm with supplier', 'USB Flash Drive | The9 Gifts', 'A portable storage accessory for business and event gifting.', 'usb-flash-drive'],
  ['Tech & Electronic Gifts', 'Audio & Smart Accessories', 'Bluetooth Speaker', 'A portable speaker for music and audio on the go.', 'Logo printing where supported', 'speaker, audio', 'Corporate gifting', 'Confirm with supplier', 'Bluetooth Speaker | The9 Gifts', 'A portable speaker for music and audio on the go.', 'bluetooth-speaker'],
  ['Tech & Electronic Gifts', 'Audio & Smart Accessories', 'Wireless Earbuds', 'A compact audio accessory for commuting and everyday use.', 'Custom packaging; logo branding where supported', 'earbuds, audio', 'Corporate gifting', 'Confirm with supplier', 'Wireless Earbuds | The9 Gifts', 'A compact audio accessory for commuting and everyday use.', 'wireless-earbuds'],
  ['Tech & Electronic Gifts', 'Audio & Smart Accessories', 'LED Desk Lamp', 'A practical lighting accessory for study and office desks.', 'Logo branding where supported', 'led lamp, desk', 'Corporate gifting', 'Confirm with supplier', 'LED Desk Lamp | The9 Gifts', 'A practical lighting accessory for study and office desks.', 'led-desk-lamp'],
  ['Drinkware & Lifestyle', 'Bottles & Flasks', 'Stainless Steel Bottle', 'A reusable metal bottle suitable for office, travel and gifting.', 'Laser name engraving; logo printing', 'steel bottle, drinkware', 'Corporate gifting', 'Confirm with supplier', 'Stainless Steel Bottle | The9 Gifts', 'A reusable metal bottle suitable for office, travel and gifting.', 'stainless-steel-bottle'],
  ['Drinkware & Lifestyle', 'Bottles & Flasks', 'Temperature Display Bottle', 'A metal bottle with a temperature display feature, subject to model availability.', 'Laser name engraving; logo branding where supported', 'temperature bottle, bottle', 'Corporate gifting', 'Confirm with supplier', 'Temperature Display Bottle | The9 Gifts', 'A metal bottle with a temperature display feature, subject to model availability.', 'temperature-display-bottle'],
  ['Drinkware & Lifestyle', 'Bottles & Flasks', 'Copper Bottle', 'A traditional-style reusable copper bottle for personal gifting.', 'Name engraving; custom packaging', 'copper bottle, drinkware', 'Corporate gifting', 'Confirm with supplier', 'Copper Bottle | The9 Gifts', 'A traditional-style reusable copper bottle for personal gifting.', 'copper-bottle'],
  ['Drinkware & Lifestyle', 'Bottles & Flasks', 'Insulated Flask', 'A flask designed to help maintain beverage temperature.', 'Logo printing; name engraving', 'flask, insulated', 'Corporate gifting', 'Confirm with supplier', 'Insulated Flask | The9 Gifts', 'A flask designed to help maintain beverage temperature.', 'insulated-flask'],
  ['Drinkware & Lifestyle', 'Mugs & Tumblers', 'Glass Tumbler with Lid and Straw', 'A glass tumbler set with a glass lid and straw for everyday beverages.', 'Logo printing where supported; custom packaging', 'glass tumbler, straw', 'Corporate gifting', 'Confirm with supplier', 'Glass Tumbler with Lid and Straw | The9 Gifts', 'A glass tumbler set with a glass lid and straw for everyday beverages.', 'glass-tumbler-with-lid-and-straw'],
  ['Drinkware & Lifestyle', 'Mugs & Tumblers', 'Ceramic Coffee Mug', 'A classic ceramic mug for home, office and promotional gifting.', 'Sublimation; logo printing', 'ceramic mug, coffee', 'Corporate gifting', 'Confirm with supplier', 'Ceramic Coffee Mug | The9 Gifts', 'A classic ceramic mug for home, office and promotional gifting.', 'ceramic-coffee-mug'],
  ['Drinkware & Lifestyle', 'Mugs & Tumblers', 'Travel Tumbler', 'A portable tumbler for commuting and everyday use.', 'Logo printing; name personalisation', 'tumbler, travel', 'Corporate gifting', 'Confirm with supplier', 'Travel Tumbler | The9 Gifts', 'A portable tumbler for commuting and everyday use.', 'travel-tumbler'],
  ['Eco-Friendly Gifts', 'Sustainable Stationery', 'Seed Paper Notebook', 'A notebook option using plantable seed paper elements, subject to stock.', 'Cover branding', 'seed paper, eco', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Seed Paper Notebook | The9 Gifts', 'A notebook option using plantable seed paper elements, subject to stock.', 'seed-paper-notebook'],
  ['Eco-Friendly Gifts', 'Sustainable Stationery', 'Bamboo Pen', 'A pen with a bamboo-style finish for eco-conscious gifting.', 'Logo printing; engraving', 'bamboo pen, eco', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Bamboo Pen | The9 Gifts', 'A pen with a bamboo-style finish for eco-conscious gifting.', 'bamboo-pen'],
  ['Eco-Friendly Gifts', 'Sustainable Stationery', 'Recycled Paper Notebook', 'A notebook made with recycled-paper components, subject to specification.', 'Cover branding', 'recycled, notebook', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Recycled Paper Notebook | The9 Gifts', 'A notebook made with recycled-paper components, subject to specification.', 'recycled-paper-notebook'],
  ['Eco-Friendly Gifts', 'Reusable & Natural Products', 'Jute Gift Bag', 'A reusable jute bag for hampers, events and corporate gifting.', 'Screen printing; custom tag', 'jute bag, reusable', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Jute Gift Bag | The9 Gifts', 'A reusable jute bag for hampers, events and corporate gifting.', 'jute-gift-bag'],
  ['Eco-Friendly Gifts', 'Reusable & Natural Products', 'Cotton Tote Bag', 'A reusable cotton bag for events, shopping and promotions.', 'Screen printing; DTF', 'cotton bag, tote', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Cotton Tote Bag | The9 Gifts', 'A reusable cotton bag for events, shopping and promotions.', 'cotton-tote-bag'],
  ['Eco-Friendly Gifts', 'Reusable & Natural Products', 'Bamboo Gift Set', 'A coordinated gift set featuring bamboo-finish products.', 'Logo engraving; custom packaging', 'bamboo, gift set', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Bamboo Gift Set | The9 Gifts', 'A coordinated gift set featuring bamboo-finish products.', 'bamboo-gift-set'],
  ['Eco-Friendly Gifts', 'Reusable & Natural Products', 'Plantable Gift Kit', 'A gift kit designed around seeds and planting activities.', 'Custom sleeve; message card', 'plantable, sustainable', 'Sustainable gifting and corporate events', 'Confirm with supplier', 'Plantable Gift Kit | The9 Gifts', 'A gift kit designed around seeds and planting activities.', 'plantable-gift-kit'],
  ['Awards & Mementos', 'Trophies & Awards', 'Crystal Trophy', 'A premium crystal-style award for recognition and achievement.', 'Custom engraving; logo', 'crystal trophy, award', 'Recognition, events and celebrations', 'Confirm with supplier', 'Crystal Trophy | The9 Gifts', 'A premium crystal-style award for recognition and achievement.', 'crystal-trophy'],
  ['Awards & Mementos', 'Trophies & Awards', 'Acrylic Award', 'A custom-shaped award for events, milestones and recognition.', 'UV printing; engraving', 'acrylic award, trophy', 'Recognition, events and celebrations', 'Confirm with supplier', 'Acrylic Award | The9 Gifts', 'A custom-shaped award for events, milestones and recognition.', 'acrylic-award'],
  ['Awards & Mementos', 'Trophies & Awards', 'Wooden Trophy', 'A wooden-finish award for corporate, school and event recognition.', 'Laser engraving; UV print', 'wooden trophy, award', 'Recognition, events and celebrations', 'Confirm with supplier', 'Wooden Trophy | The9 Gifts', 'A wooden-finish award for corporate, school and event recognition.', 'wooden-trophy'],
  ['Awards & Mementos', 'Trophies & Awards', 'Sports Trophy', 'A trophy for sports competitions, tournaments and team achievements.', 'Name; event; logo', 'sports trophy', 'Recognition, events and celebrations', 'Confirm with supplier', 'Sports Trophy | The9 Gifts', 'A trophy for sports competitions, tournaments and team achievements.', 'sports-trophy'],
  ['Awards & Mementos', 'Mementos & Plaques', 'Corporate Memento', 'A commemorative gift for business events and special milestones.', 'Engraving; custom artwork', 'memento, corporate', 'Recognition, events and celebrations', 'Confirm with supplier', 'Corporate Memento | The9 Gifts', 'A commemorative gift for business events and special milestones.', 'corporate-memento'],
  ['Awards & Mementos', 'Mementos & Plaques', 'Appreciation Plaque', 'A plaque for acknowledging contributions and achievements.', 'Name; message; logo', 'plaque, appreciation', 'Recognition, events and celebrations', 'Confirm with supplier', 'Appreciation Plaque | The9 Gifts', 'A plaque for acknowledging contributions and achievements.', 'appreciation-plaque'],
  ['Awards & Mementos', 'Mementos & Plaques', 'Event Souvenir', 'A customised keepsake for conferences, launches and celebrations.', 'Custom shape; printing; engraving', 'souvenir, event', 'Recognition, events and celebrations', 'Confirm with supplier', 'Event Souvenir | The9 Gifts', 'A customised keepsake for conferences, launches and celebrations.', 'event-souvenir'],
  ['Apparel & Accessories', 'Custom Apparel', 'Customised T-Shirt', 'A branded or personalised T-shirt for teams, events and promotions.', 'DTF; screen printing; embroidery subject to fabric', 't-shirt, apparel', 'Corporate gifting', 'Confirm with supplier', 'Customised T-Shirt | The9 Gifts', 'A branded or personalised T-shirt for teams, events and promotions.', 'customised-t-shirt'],
  ['Apparel & Accessories', 'Custom Apparel', 'Polo T-Shirt', 'A smart-casual polo shirt for teams and corporate uniforms.', 'Logo printing; embroidery', 'polo, uniform', 'Corporate gifting', 'Confirm with supplier', 'Polo T-Shirt | The9 Gifts', 'A smart-casual polo shirt for teams and corporate uniforms.', 'polo-t-shirt'],
  ['Apparel & Accessories', 'Custom Apparel', 'Corporate Shirt / Uniform', 'A coordinated apparel option for staff and business teams.', 'Logo embroidery; printing', 'uniform, corporate', 'Corporate gifting', 'Confirm with supplier', 'Corporate Shirt / Uniform | The9 Gifts', 'A coordinated apparel option for staff and business teams.', 'corporate-shirt-uniform'],
  ['Apparel & Accessories', 'Custom Apparel', 'Hoodie / Sweatshirt', 'A customised layer for teams, events and merchandise collections.', 'DTF; embroidery', 'hoodie, apparel', 'Corporate gifting', 'Confirm with supplier', 'Hoodie / Sweatshirt | The9 Gifts', 'A customised layer for teams, events and merchandise collections.', 'hoodie-sweatshirt'],
  ['Apparel & Accessories', 'Custom Apparel', 'Customised Cap', 'A branded cap for campaigns, teams and outdoor events.', 'Embroidery; printing', 'cap, promotional', 'Corporate gifting', 'Confirm with supplier', 'Customised Cap | The9 Gifts', 'A branded cap for campaigns, teams and outdoor events.', 'customised-cap'],
  ['Apparel & Accessories', 'Bags & Accessories', 'Laptop Bag', 'A practical bag for carrying laptops and work essentials.', 'Logo printing; custom tag', 'laptop bag, accessory', 'Corporate gifting', 'Confirm with supplier', 'Laptop Bag | The9 Gifts', 'A practical bag for carrying laptops and work essentials.', 'laptop-bag'],
  ['Apparel & Accessories', 'Bags & Accessories', 'Corporate Backpack', 'A versatile backpack for employees, students and events.', 'Logo printing; embroidery', 'backpack, bag', 'Corporate gifting', 'Confirm with supplier', 'Corporate Backpack | The9 Gifts', 'A versatile backpack for employees, students and events.', 'corporate-backpack'],
  ['Apparel & Accessories', 'Bags & Accessories', 'Travel Organiser Pouch', 'A compact pouch for organising travel and everyday essentials.', 'Logo printing; custom label', 'pouch, travel', 'Corporate gifting', 'Confirm with supplier', 'Travel Organiser Pouch | The9 Gifts', 'A compact pouch for organising travel and everyday essentials.', 'travel-organiser-pouch'],
  ['Festival & Occasion Gifts', 'Festival Gifting', 'Diwali Gift Collection', 'A selection of festive gifts, hampers and customised packaging.', 'Logo; greeting card; custom packaging', 'diwali, festival', 'Festivals and special occasions', 'Confirm with supplier', 'Diwali Gift Collection | The9 Gifts', 'A selection of festive gifts, hampers and customised packaging.', 'diwali-gift-collection'],
  ['Festival & Occasion Gifts', 'Festival Gifting', 'Navratri Gift Set', 'A festive gift collection for Navratri celebrations and event gifting.', 'Custom sleeve; logo; message', 'navratri, festival', 'Festivals and special occasions', 'Confirm with supplier', 'Navratri Gift Set | The9 Gifts', 'A festive gift collection for Navratri celebrations and event gifting.', 'navratri-gift-set'],
  ['Festival & Occasion Gifts', 'Festival Gifting', 'Christmas Gift Box', 'A seasonal gift box for teams, clients and festive celebrations.', 'Custom box; logo; greeting card', 'christmas, festival', 'Festivals and special occasions', 'Confirm with supplier', 'Christmas Gift Box | The9 Gifts', 'A seasonal gift box for teams, clients and festive celebrations.', 'christmas-gift-box'],
  ['Festival & Occasion Gifts', 'Festival Gifting', 'New Year Corporate Gifts', 'A collection of gifts for year-end and New Year business greetings.', 'Logo; message card; packaging', 'new year, corporate', 'Festivals and special occasions', 'Confirm with supplier', 'New Year Corporate Gifts | The9 Gifts', 'A collection of gifts for year-end and New Year business greetings.', 'new-year-corporate-gifts'],
  ['Festival & Occasion Gifts', 'Personal & Special Occasions', 'Birthday Gift Set', 'A curated gift combination for birthday celebrations.', 'Name; message; custom packaging', 'birthday, personal', 'Festivals and special occasions', 'Confirm with supplier', 'Birthday Gift Set | The9 Gifts', 'A curated gift combination for birthday celebrations.', 'birthday-gift-set'],
  ['Festival & Occasion Gifts', 'Personal & Special Occasions', 'Anniversary Keepsake', 'A personalised keepsake for personal or professional anniversaries.', 'Name; date; message', 'anniversary, keepsake', 'Festivals and special occasions', 'Confirm with supplier', 'Anniversary Keepsake | The9 Gifts', 'A personalised keepsake for personal or professional anniversaries.', 'anniversary-keepsake'],
  ['Festival & Occasion Gifts', 'Personal & Special Occasions', 'Wedding & Return Gifts', 'Customisable gifts and keepsakes for weddings and celebrations.', 'Name; date; event branding', 'wedding, return gift', 'Festivals and special occasions', 'Confirm with supplier', 'Wedding & Return Gifts | The9 Gifts', 'Customisable gifts and keepsakes for weddings and celebrations.', 'wedding-return-gifts'],
  ['Festival & Occasion Gifts', 'Personal & Special Occasions', 'Housewarming Gift Set', 'A thoughtful gift combination for a new home.', 'Custom message; packaging', 'housewarming, home', 'Festivals and special occasions', 'Confirm with supplier', 'Housewarming Gift Set | The9 Gifts', 'A thoughtful gift combination for a new home.', 'housewarming-gift-set'],
  ['Festival & Occasion Gifts', 'Personal & Special Occasions', "Women's Day Appreciation Gift", "A curated appreciation gift for Women's Day events and teams.", 'Logo; message card; custom packaging', 'womens day, appreciation', 'Festivals and special occasions', 'Confirm with supplier', "Women's Day Appreciation Gift | The9 Gifts", "A curated appreciation gift for Women's Day events and teams.", 'women-s-day-appreciation-gift'],
] as const

export const CATALOGUE_PRODUCTS: ProductSeed[] = rawRows.map((r) => ({
  mainCategory: r[0],
  subcategory: r[1],
  title: r[2],
  shortDescription: r[3],
  customisationOptions: r[4],
  searchTags: r[5],
  occasion: r[6],
  moqNote: r[7],
  primaryCta: 'enquiry_quote',
  listingStatus: 'proposed',
  seoTitle: r[8],
  seoDescription: r[9],
  slug: r[10],
}))
