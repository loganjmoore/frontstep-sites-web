// Builds the /websites/ trade landing pages for Front Step Sites. Static output, no dependencies.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { landingPhotoFigure } from "./page-photos.mjs";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://frontstepsites.com";
const START = "https://app.frontstepsites.com/get-started";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const pages = [
 {
  "slug": "tree-service",
  "nav": "Tree service",
  "title": "Tree Service Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for tree service companies. $99 a year with your domain included, no setup fee, and changes made for you when you ask.",
  "h1": "Websites for tree service companies",
  "kicker": "Tree service websites",
  "lead": "When a homeowner has a leaning oak or a storm-damaged limb, they search, look at a few companies, and call the one that looks established and easy to reach. Front Step Sites builds, hosts, and maintains a tree service website for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a tree service website",
    "items": [
     "The jobs you take: removals, trimming, stump grinding, storm cleanup, and lot clearing, each described in plain words.",
     "The towns and counties you serve, so a caller knows you cover their street.",
     "A tap-to-call phone number at the top of every page, because many tree service calls come from a phone.",
     "Real photos of your crew, trucks, and finished jobs, plus how estimates work.",
     "Proof you are a real local business: your business name, service area, and the reviews customers leave on Google."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A clean homepage that says what you do and where, written from your answers to a short questionnaire.",
     "Service descriptions for the tree work you actually offer.",
     "A contact form that sends inquiries to your email, plus click-to-call on phones.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Changes when you ask: sign in and write what you need in plain English."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-tree-service/",
    "Tree service: what your website needs"
   ],
   [
    "/blog/tree-service-website-cost/",
    "Tree service website cost"
   ],
   [
    "/blog/trade-website-example-tree-service-five-sections/",
    "Tree service website example: five sections"
   ],
   [
    "/blog/trades/tree-service/",
    "All tree service guides"
   ]
  ],
  "faqs": [
   [
    "How much does a tree service website cost with Front Step Sites?",
    "The Launch plan is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can you show photos of trees we have removed?",
    "Yes. Send photos of your crew and finished jobs, and we add them to your site. If you do not have photos yet, the site still works with clear service descriptions and contact details."
   ],
   [
    "Will my site list the towns I serve?",
    "Yes. Tell us your service area in the questionnaire and we list the towns and counties you cover."
   ],
   [
    "What if I only have a Facebook page right now?",
    "That is fine. We can link your Facebook page from your new website, and your website gives customers a place to find your services, service area, and contact details in one spot."
   ],
   [
    "Do I own the domain?",
    "Yes. The included domain is registered in your name, and if you ever leave you can take it with you."
   ]
  ]
 },
 {
  "slug": "lawn-care-landscaping",
  "nav": "Lawn care and landscaping",
  "title": "Lawn Care and Landscaping Websites, $99/Yr | Front Step Sites",
  "description": "Done-for-you websites for lawn care and landscaping businesses. $99 a year with your domain included, no setup fee, and updates made for you.",
  "h1": "Websites for lawn care and landscaping businesses",
  "kicker": "Lawn care and landscaping websites",
  "lead": "Homeowners comparing lawn care and landscaping companies want to see the work, the services, and a simple way to ask for an estimate. Front Step Sites builds, hosts, and maintains that website for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a lawn care website",
    "items": [
     "Your services: mowing, edging, cleanups, mulch, sod, planting, hardscapes, and seasonal work.",
     "Before-and-after photos of yards you have worked on.",
     "The neighborhoods and towns you serve.",
     "How to request an estimate, with a short form and a phone number.",
     "Whether you handle residential, commercial, or both."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage that explains your lawn and landscaping services in plain language.",
     "A photo gallery if you have pictures of your work.",
     "A quote request form that lands in your email, plus click-to-call.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Seasonal updates, such as aeration or leaf cleanup, when you ask for them."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-landscaping/",
    "Landscaping: what your website needs"
   ],
   [
    "/blog/trades/landscaping/",
    "All landscaping and lawn care guides"
   ],
   [
    "/blog/website-hosting-and-maintenance-what-99-covers/",
    "What the $99/year plan covers"
   ]
  ],
  "faqs": [
   [
    "How much does a lawn care website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can the site show before-and-after photos?",
    "Yes. Send the photos you want shown and we place them on your site."
   ],
   [
    "Can I update services when the season changes?",
    "Yes. Sign in and write the change you want, like adding fall leaf cleanup, and we make it and publish it."
   ],
   [
    "Do you build online booking or payments?",
    "No. We do not build booking, payment, or store systems, but we can link to a booking or payment provider you already use."
   ],
   [
    "Do I need to write the content?",
    "No. You answer a short questionnaire, and we write the words and build the site."
   ]
  ]
 },
 {
  "slug": "pressure-washing",
  "nav": "Pressure washing",
  "title": "Pressure Washing Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for pressure washing and soft wash businesses. $99 a year with your domain included, no setup fee, and changes made for you.",
  "h1": "Websites for pressure washing businesses",
  "kicker": "Pressure washing websites",
  "lead": "Pressure washing customers often decide from photos. A clear website with your services, service area, and before-and-after pictures helps them choose you. Front Step Sites builds, hosts, and maintains it for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a pressure washing website",
    "items": [
     "The surfaces you clean: driveways, siding, decks, fences, roofs, patios, and commercial lots.",
     "Before-and-after photos that show the difference.",
     "Whether you soft wash, pressure wash, or both, explained simply.",
     "The towns you serve and how to get a quote.",
     "A phone number that works with one tap on a phone."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage built around your services and your best photos.",
     "Service descriptions for each type of cleaning you offer.",
     "A quote request form that sends to your email, plus click-to-call.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Updates when you add a service or change your service area."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-pressure-washing/",
    "Pressure washing: what your website needs"
   ],
   [
    "/blog/pressure-washing-website-cost/",
    "Pressure washing website cost"
   ],
   [
    "/blog/pressure-washing-facebook-vs-website/",
    "Pressure washing: Facebook vs website"
   ],
   [
    "/blog/trades/pressure-washing/",
    "All pressure washing guides"
   ]
  ],
  "faqs": [
   [
    "How much does a pressure washing website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can you add before-and-after photos?",
    "Yes. Send your photos and we add them where customers will see them."
   ],
   [
    "I get most of my jobs from Facebook. Do I still need a website?",
    "A website gives people who search Google a place to see your services, photos, and service area, and you can link it from your Facebook page."
   ],
   [
    "Can customers request a quote from the site?",
    "Yes. Your site includes a contact form that sends inquiries to your email, and a phone number customers can tap to call."
   ],
   [
    "Who makes changes later?",
    "We do. Sign in and write what you need, and we update and publish your site."
   ]
  ]
 },
 {
  "slug": "roofing",
  "nav": "Roofing",
  "title": "Roofing Company Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for roofing contractors. $99 a year with your domain included, no setup fee, and updates made for you when you ask.",
  "h1": "Websites for roofing companies",
  "kicker": "Roofing websites",
  "lead": "After a storm or a leak, homeowners look up roofers and want to know who does the work, where, and how to reach them. Front Step Sites builds, hosts, and maintains a roofing website for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a roofing website",
    "items": [
     "The roofing work you do: repairs, replacements, inspections, storm damage, and gutters.",
     "The roof types and materials you work with.",
     "Your service area and how quickly someone can reach you.",
     "Photos of completed roofs.",
     "License or insurance details you choose to share, shown exactly as you provide them."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage that explains your roofing services and service area.",
     "Clear contact options: click-to-call and a form that emails you.",
     "Space for photos of your finished work.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Changes when you ask, such as adding storm repair information."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-roofing/",
    "Roofing: what your website needs"
   ],
   [
    "/blog/trades/roofing/",
    "All roofing guides"
   ],
   [
    "/blog/trade-business-website-examples-8-sections-in-order/",
    "Trade website examples: 8 sections in order"
   ]
  ],
  "faqs": [
   [
    "How much does a roofing website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can my site mention storm damage inspections?",
    "Yes. Tell us the services you offer, including storm inspections or repairs, and we describe them clearly."
   ],
   [
    "Will you list my license number?",
    "If you give us your license number and want it shown, we add it exactly as you provide it. We never make up credentials."
   ],
   [
    "Can I use a domain I already own?",
    "Yes. We move it into your account at no extra cost, and it stays in your name, or we point it at your new site."
   ],
   [
    "Do I need to know anything technical?",
    "No. You answer a short questionnaire, and we write, build, host, and maintain the site."
   ]
  ]
 },
 {
  "slug": "plumbing",
  "nav": "Plumbing",
  "title": "Plumber Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for plumbers and plumbing companies. $99 a year with your domain included, no setup fee, and changes made for you.",
  "h1": "Websites for plumbers",
  "kicker": "Plumbing websites",
  "lead": "A plumbing problem is usually urgent. People search, pick a plumber who looks trustworthy, and call. Front Step Sites builds, hosts, and maintains a plumber website for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a plumber website",
    "items": [
     "The plumbing jobs you handle: leaks, drains, water heaters, fixtures, and repipes.",
     "Your hours, and whether you take emergency calls.",
     "The towns you serve.",
     "A phone number at the top of the page that dials with one tap.",
     "Your business name and contact details, matching your Google listing."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage that puts your phone number and services up front.",
     "Service descriptions written from your questionnaire answers.",
     "A contact form that sends to your email.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Updates to hours, services, or contact details when you ask."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-plumbing/",
    "Plumber website checklist and working example"
   ],
   [
    "/blog/plumbing-website-cost/",
    "Plumbing: what a website costs"
   ],
   [
    "/blog/trades/plumbing/",
    "All plumbing guides"
   ],
   [
    "/plumber/",
    "Sample plumber website"
   ]
  ],
  "faqs": [
   [
    "How much does a plumber website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can my site say I offer emergency service?",
    "Yes, if you do. Tell us your hours and whether you take emergency calls, and we word it accurately."
   ],
   [
    "Can customers call straight from the site?",
    "Yes. Your phone number is set up so customers on a phone can tap it to call."
   ],
   [
    "Can I see an example?",
    "Yes. You can look at our sample plumber website, and you can preview a version with your own business name."
   ],
   [
    "Do I own the website and domain?",
    "Your domain is registered in your name, and if you ever leave we send you your site's files."
   ]
  ]
 },
 {
  "slug": "handyman",
  "nav": "Handyman",
  "title": "Handyman Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for handyman businesses. $99 a year with your domain included, no setup fee, and updates made for you when you ask.",
  "h1": "Websites for handyman businesses",
  "kicker": "Handyman websites",
  "lead": "Handyman customers often have a list of small jobs and want someone reliable nearby. A simple website that lists what you fix and where you work makes it easy to call you. Front Step Sites builds, hosts, and maintains it for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a handyman website",
    "items": [
     "A clear list of the jobs you take, from drywall patches to door repairs and fixture installs.",
     "The jobs you do not take, so you get fewer calls that are not a fit.",
     "Your service area.",
     "Photos of finished repairs.",
     "An easy way to call or send a message with a description of the job."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage with your services listed in plain language.",
     "A contact form that sends job details to your email, plus click-to-call.",
     "Your service area and contact details.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Changes when you add or drop a service."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-handyman/",
    "Handyman: what your website needs"
   ],
   [
    "/blog/handyman-website-cost/",
    "Handyman website cost"
   ],
   [
    "/blog/handyman-facebook-vs-website/",
    "Handyman: Facebook vs website"
   ],
   [
    "/blog/trades/handyman/",
    "All handyman guides"
   ]
  ],
  "faqs": [
   [
    "How much does a handyman website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "I do many different small jobs. Can the site list them all?",
    "Yes. Send the list of jobs you take, and we organize it so customers can scan it quickly."
   ],
   [
    "Can customers describe their job in the contact form?",
    "Yes. The contact form lets customers write what they need, and it sends to your email."
   ],
   [
    "What if I already have a domain?",
    "We move it into your account at no extra cost, and it stays in your name, or we point it at your new site."
   ],
   [
    "Who updates the site?",
    "We do. Sign in and write the change in plain English, and we make it and publish it."
   ]
  ]
 },
 {
  "slug": "fencing",
  "nav": "Fencing",
  "title": "Fence Company Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for fence contractors and fence companies. $99 a year with your domain included, no setup fee, and changes made for you.",
  "h1": "Websites for fence companies",
  "kicker": "Fence company websites",
  "lead": "People shopping for a fence compare styles, materials, and local installers before they ask for an estimate. A website with photos of your fences and a simple quote request helps them pick you. Front Step Sites builds, hosts, and maintains it for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on a fence company website",
    "items": [
     "The fence types you install: wood, vinyl, chain link, aluminum, farm fence, and gates.",
     "Photos of fences you have built.",
     "Repair work, if you offer it.",
     "The towns and counties you serve.",
     "How to request an estimate."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage that shows your fence styles and service area.",
     "A photo gallery of your installs, if you have pictures.",
     "An estimate request form that sends to your email, plus click-to-call.",
     "Hosting, SSL, and a link to your Google Business Profile.",
     "Updates when you add a fence style or change your service area."
    ]
   }
  ],
  "guides": [
   [
    "/blog/fence-installer-estimate-page/",
    "Fence installer estimate page"
   ],
   [
    "/blog/trade-business-website-examples-8-sections-in-order/",
    "Trade website examples: 8 sections in order"
   ],
   [
    "/blog/trades/",
    "Website guides by trade"
   ]
  ],
  "faqs": [
   [
    "How much does a fence company website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "Can the site show different fence styles?",
    "Yes. Tell us the fence types you install and send photos, and we organize them so customers can compare."
   ],
   [
    "Can customers ask for an estimate online?",
    "Yes. Your site includes a form that sends estimate requests to your email, and a phone number customers can tap to call."
   ],
   [
    "Do you list prices?",
    "Only if you want them shown. Many fence companies prefer to quote each job, and the site can invite customers to request an estimate instead."
   ],
   [
    "Do I own the domain?",
    "Yes. The included domain is registered in your name, and you can take it with you if you leave."
   ]
  ]
 },
 {
  "slug": "auto-detailing",
  "nav": "Auto detailing",
  "title": "Auto Detailing Websites, $99/Year | Front Step Sites",
  "description": "Done-for-you websites for auto detailing businesses, including mobile detailers. $99 a year with your domain included, no setup fee.",
  "h1": "Websites for auto detailing businesses",
  "kicker": "Auto detailing websites",
  "lead": "Detailing customers want to see packages, results, and how to get in touch. Front Step Sites builds, hosts, and maintains an auto detailing website for $99 a year, with your domain included and no setup fee.",
  "sections": [
   {
    "h": "What customers look for on an auto detailing website",
    "items": [
     "Your packages and what each one includes, such as interior, exterior, and full details.",
     "Before-and-after photos of vehicles you have detailed.",
     "Whether you are mobile, work from a shop, or both.",
     "The areas you cover if you are mobile.",
     "How to get in touch with you."
    ]
   },
   {
    "h": "What we build for you",
    "items": [
     "A homepage that lays out your packages and service area.",
     "A photo gallery of your work, if you have pictures.",
     "A contact form that sends to your email, plus click-to-call.",
     "Links to your booking provider or social pages, if you use them.",
     "Hosting, SSL, and a link to your Google Business Profile."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-auto-detailing/",
    "Auto detailing: what your website needs"
   ],
   [
    "/blog/auto-detailing-website-cost/",
    "Auto detailing website cost"
   ],
   [
    "/blog/auto-detailing-facebook-vs-website/",
    "Auto detailing: Facebook vs website"
   ],
   [
    "/blog/trades/auto-detailing/",
    "All auto detailing guides"
   ]
  ],
  "faqs": [
   [
    "How much does an auto detailing website cost?",
    "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."
   ],
   [
    "I am a mobile detailer. Can the site say that?",
    "Yes. Tell us whether you are mobile, shop-based, or both, and which areas you cover."
   ],
   [
    "Can the site link to my booking app?",
    "Yes. We can link to a booking provider you already use. We do not build booking or payment systems ourselves."
   ],
   [
    "Can you show my packages and prices?",
    "Yes, if you want them listed. Send your packages and prices, and we show them exactly as you provide them."
   ],
   [
    "Who makes changes later?",
    "We do. Sign in and write what you need, like a new package, and we update and publish your site."
   ]
  ]
 },
 {
  "slug": "alabama-small-business",
  "nav": "Alabama small businesses",
  "title": "Alabama Small Business Websites, $99/Yr | Front Step Sites",
  "description": "Done-for-you websites for small businesses across Alabama and the Southeast. $99 a year with your domain included, no setup fee, built and maintained for you.",
  "h1": "Affordable websites for Alabama small businesses",
  "kicker": "Alabama and Southeast websites",
  "lead": "Front Step Sites is run by Logan Moore from Alabama, and we build websites for small businesses anywhere in the United States. For $99 a year, with your domain included and no setup fee, we write, build, host, and maintain your site so you can stay focused on your customers.",
  "sections": [
   {
    "h": "Built for local service businesses",
    "items": [
     "Tree services, lawn care and landscaping companies, pressure washing crews, and fence installers.",
     "Roofers, plumbers, HVAC companies, electricians, and handymen.",
     "Auto detailers, cleaning companies, painters, and other local trades.",
     "Shops, salons, and restaurants that need a simple, clear website.",
     "Businesses in Gadsden, Birmingham, Huntsville, Montgomery, Atlanta, Chattanooga, and towns across the Southeast."
    ]
   },
   {
    "h": "What is included",
    "items": [
     "A website written and built from your answers to a short questionnaire.",
     "A domain registered in your name, included in the $99 a year Launch plan.",
     "Hosting, SSL, a contact form that emails you, and a link to your Google Business Profile.",
     "Local SEO basics for your town and services.",
     "Changes when you ask: 4 marketing updates per Central calendar month on Launch."
    ]
   }
  ],
  "guides": [
   [
    "/blog/website-hosting-and-maintenance-what-99-covers/",
    "What the $99/year plan covers"
   ],
   [
    "/blog/what-front-step-sites-does-and-who-its-for/",
    "What Front Step Sites does and who it is for"
   ],
   [
    "/blog/trades/",
    "Website guides by trade"
   ]
  ],
  "faqs": [
   [
    "How much does a small business website cost in Alabama?",
    "With Front Step Sites, the Launch plan is $99 a year with your domain included and no setup fee, for businesses anywhere in Alabama and the rest of the US. Grow is $29 a month or $290 a year."
   ],
   [
    "Do you only work with Alabama businesses?",
    "No. We work with businesses anywhere in the US, entirely online."
   ],
   [
    "Do I need to meet in person?",
    "No. You answer a short questionnaire online, review your site before launch, and request changes from your account."
   ],
   [
    "Can I see my site before it goes live?",
    "Yes. You approve your site before launch."
   ],
   [
    "What if I want to leave?",
    "You can leave any time. Your domain is in your name, and we send you your site's files."
   ]
  ]
 }
];

const hub = {
  slug: "",
  title: "Websites for Local Service Businesses | Front Step Sites",
  description: "Done-for-you websites for tree services, lawn care, pressure washing, roofing, plumbing, handyman, fencing, and auto detailing. $99 a year, domain included.",
};

const css = `.trade-landing main{flex:1}
.lp-hero{background:radial-gradient(ellipse at 80% 60%,#254f79 0%,#122b48 38%,transparent 68%),linear-gradient(115deg,#0b1b31 3%,#102541 60%,#0a1b31);color:#fff;padding:clamp(28px,4vw,60px) 0}
.lp-hero-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,.8fr);gap:clamp(24px,4vw,56px);align-items:center}
.lp-hero .crumbs,.lp-hero .crumbs a{color:#c5d6e6}
.lp-hero .kicker{color:#8df699;font-weight:800;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;margin-top:.4rem}
.lp-hero h1{font-size:clamp(2rem,4.4vw,3.4rem);line-height:1.08;margin:.5rem 0 1rem;letter-spacing:-.04em;text-wrap:balance}
.lp-hero .lead{font-size:clamp(1.02rem,1.4vw,1.18rem);color:#e3edf6;max-width:62ch}
.lp-actions{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:1.5rem}
.lp-secondary{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:4px}
.lp-secondary:hover{color:#8df699}
.lp-points{list-style:none;display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:1.3rem;color:#d5e3ef;font-size:.95rem}
.lp-points li::before{content:"\\2713";color:#65ef76;font-weight:800;margin-right:6px}
.lp-price{background:#ffffff0f;border:1px solid #ffffff26;border-radius:18px;padding:24px}
.lp-price-label{color:#aef3ba;font-weight:800;text-transform:uppercase;letter-spacing:.06em;font-size:.78rem}
.lp-price-amount{font-family:var(--display);font-weight:800;font-size:3rem;line-height:1.1;margin:.2rem 0 .8rem}
.lp-price-amount span{font-size:1.1rem;color:#c5d6e6;margin-left:4px}
.lp-price ul{list-style:none;display:grid;gap:8px;margin-bottom:1.2rem;color:#eef6fc}
.lp-price li::before{content:"\\2713";color:#65ef76;font-weight:800;margin-right:8px}
.lp-price .btn{width:100%}
.lp-body{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:clamp(24px,4vw,48px);padding-block:clamp(32px,5vw,64px)}
.lp-main section{background:#fff;border:1px solid var(--line);border-radius:18px;padding:clamp(20px,3vw,34px);margin-bottom:22px}
.lp-main h2,.lp-hub h2{font-size:clamp(1.4rem,2.2vw,1.85rem);margin-bottom:.7rem}
.lp-checks{list-style:none;display:grid;gap:10px}
.lp-checks li{padding-left:30px;position:relative}
.lp-checks li::before{content:"\\2713";position:absolute;left:0;top:0;color:#168343;font-weight:800}
.lp-steps ol{padding-left:1.3rem;display:grid;gap:10px}
.lp-faq details{border-top:1px solid var(--line);padding:14px 0}
.lp-faq details:last-child{border-bottom:1px solid var(--line)}
.lp-faq summary{cursor:pointer;font-weight:700;font-size:1.05rem}
.lp-faq details p{margin-top:.5rem;color:var(--ink-2)}
.lp-cta{background:linear-gradient(120deg,#112741,#184261)!important;color:#fff;border:0!important}
.lp-cta p{margin-bottom:1rem;color:#e3edf6}
.lp-side{display:grid;gap:18px;align-content:start}
.lp-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}
.lp-card h2{font-size:1.15rem;margin-bottom:.6rem}
.lp-card ul{list-style:none;display:grid;gap:8px}
.lp-card a{text-decoration:none;font-weight:650}
.lp-card a:hover{text-decoration:underline}
.lp-hub{padding-block:clamp(32px,5vw,64px)}
.lp-grid{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:1rem 0 2rem}
.lp-grid a{display:flex;flex-direction:column;gap:6px;height:100%;background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;text-decoration:none;color:var(--ink);box-shadow:0 8px 24px #1025410a}
.lp-grid a:hover{border-color:#65ef76}
.lp-grid strong{font-family:var(--display);font-size:1.15rem}
.lp-grid span{color:var(--ink-2);font-size:.95rem}
.lp-hub .lp-cta,.lp-panel{border-radius:18px;padding:clamp(20px,3vw,34px)}
.lp-panel{background:#fff;border:1px solid var(--line);margin-bottom:22px}
@media (max-width:900px){.lp-hero-grid,.lp-body{grid-template-columns:1fr}.lp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.lp-grid{grid-template-columns:1fr}}
`;

function head({ title, description, url, schemas }) {
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
'<title>' + esc(title) + '</title>\n' +
'<meta name="description" content="' + esc(description) + '">\n' +
'<link rel="canonical" href="' + url + '">\n' +
'<link rel="alternate" type="application/rss+xml" title="Front Step Sites blog" href="' + SITE + '/feed.xml">\n' +
'<meta property="og:title" content="' + esc(title) + '">\n' +
'<meta property="og:description" content="' + esc(description) + '">\n' +
'<meta property="og:type" content="website">\n' +
'<meta property="og:url" content="' + url + '">\n' +
'<meta property="og:image" content="' + SITE + '/assets/frontstep-sites-logo.png">\n' +
'<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
'<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=optional" rel="stylesheet" media="print" onload="this.media=\'all\'">\n' +
'<noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=optional" rel="stylesheet"></noscript>\n' +
'<link rel="stylesheet" href="/assets/read.css">\n<link rel="stylesheet" href="/assets/trade-landing.css">\n' +
schemas.map((s) => '<script type="application/ld+json">' + JSON.stringify(s).replace(/</g, "\\u003c") + '<\/script>').join("\n") + "\n" +
'<script defer src="/analytics-consent.js"><\/script><script defer src="https://click-shield.loganjmoore.workers.dev/shield.js?site=frontstepsites"><\/script>\n<script defer src="/posthog-web.js"><\/script>\n<script defer src="/moore-product-analytics.js"><\/script>\n<script defer src="/assets/product-analytics.js"><\/script>\n</head>\n<body class="trade-landing">\n' +
'<header class="site"><div class="wrap">\n  <a class="brand" href="/" aria-label="Front Step Sites home"><img src="/assets/frontstep-sites-logo.png" alt="Front Step Sites" width="694" height="160"></a>\n  <nav aria-label="Main navigation">\n    <a class="hide-sm" href="/websites/">Websites by Trade</a>\n    <a class="hide-sm" href="/#examples">Website Examples</a>\n    <a class="hide-sm" href="/#pricing">Pricing</a>\n    <a class="hide-sm" href="/blog/">Blog</a>\n    <a class="hide-sm" href="https://app.frontstepsites.com/login">Sign in</a>\n    <a class="btn" href="' + START + '">Get Started, $99/yr</a>\n  </nav>\n</div></header>\n';
}

const footer = '<footer class="site"><div class="wrap">\n  <span>Front Step Sites &middot; <a href="mailto:hello@frontstepsites.com">hello@frontstepsites.com</a></span>\n  <span><a href="/websites/">Websites by trade</a> &middot; <a href="/blog/">Blog</a> &middot; <a href="/help/">Help</a> &middot; <a href="/privacy/">Privacy</a> &middot; <a href="/terms/">Terms</a> &middot; <a href="https://app.frontstepsites.com/login">Customer sign in</a></span>\n  <span class="disambig">Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company.</span>\n  <address style="font-style: normal; font-size: 14px; line-height: 1.6; margin-top: 16px;"><strong>Mailing address</strong><br>3060 Mercer University Dr Ste 110<br>Atlanta, GA 30341</address>\n</div></footer>\n</body>\n</html>\n';

const org = { "@type": "Organization", "@id": SITE + "/#organization", name: "Front Step Sites", url: SITE + "/", logo: SITE + "/assets/frontstep-sites-logo.png" };
const offer = { "@type": "Offer", price: "99", priceCurrency: "USD", description: "$99 a year, domain included, no setup fee", url: START };
const priceCard = '<aside class="lp-price" aria-label="Launch plan summary">\n      <p class="lp-price-label">Launch plan</p>\n      <p class="lp-price-amount">$99<span>/year</span></p>\n      <ul><li>Done-for-you website</li><li>Domain registered in your name</li><li>Hosting, SSL, and contact form</li><li>4 marketing updates per Central calendar month</li><li>Leave any time and take your domain</li></ul>\n      <a class="btn" href="' + START + '">Start your website</a>\n    </aside>';

function tradeLinks(except) {
  return pages.filter((p) => p.slug !== except).map((p) => '<li><a href="/websites/' + p.slug + '/">' + esc(p.nav) + ' websites</a></li>').join("\n        ");
}

function renderTrade(p) {
  const url = SITE + "/websites/" + p.slug + "/";
  const alabama = p.slug === "alabama-small-business";
  const schemas = [
    { "@context": "https://schema.org", "@type": "Service", name: alabama ? "Small business website design in Alabama" : p.nav + " website design", serviceType: "Done-for-you small business website", description: p.description, url, provider: org,
      areaServed: alabama ? [{ "@type": "State", name: "Alabama" }, { "@type": "Country", name: "United States" }] : { "@type": "Country", name: "United States" },
      audience: { "@type": "BusinessAudience", name: alabama ? "Small businesses in Alabama and the Southeast" : p.nav + " businesses" }, offers: offer },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Websites by trade", item: SITE + "/websites/" },
      { "@type": "ListItem", position: 3, name: p.nav, item: url }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return head({ title: p.title, description: p.description, url, schemas }) + '<main>\n  <section class="lp-hero"><div class="wrap lp-hero-grid">\n    <div>\n      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">&rsaquo;</span><a href="/websites/">Websites by trade</a><span class="sep">&rsaquo;</span><span>' + esc(p.nav) + '</span></nav>\n      <p class="kicker">' + esc(p.kicker) + '</p>\n      <h1>' + esc(p.h1) + '</h1>\n      <p class="lead">' + esc(p.lead) + '</p>\n      <div class="lp-actions"><a class="btn" href="' + START + '">Get started for $99/yr</a><a class="lp-secondary" href="/#examples">See website examples</a></div>\n      <ul class="lp-points"><li>$99 a year</li><li>Domain included</li><li>No setup fee</li><li>We make your changes</li></ul>\n    </div>\n    ' + priceCard + '\n  </div></section>\n  <div class="wrap lp-body">\n    <div class="lp-main">\n' + landingPhotoFigure('/websites/' + p.slug + '/') +
    p.sections.map((s) => '      <section><h2>' + esc(s.h) + '</h2><ul class="lp-checks">' + s.items.map((i) => '<li>' + esc(i) + '</li>').join("") + '</ul></section>').join("\n") +
    '\n      <section class="lp-steps"><h2>How it works</h2><ol><li><strong>Get started.</strong> Choose the Launch plan and answer a short questionnaire about your business.</li><li><strong>Review your site.</strong> We write and build it, and you approve it before launch.</li><li><strong>Ask for changes.</strong> Sign in and write what you need in plain English. We make the change and publish it.</li></ol></section>\n' +
    '      <section class="lp-faq"><h2>Questions ' + (alabama ? "Alabama business owners ask" : esc(p.nav.toLowerCase()) + " owners ask") + '</h2>\n' +
    p.faqs.map(([q, a]) => '        <details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join("\n") +
    '\n      </section>\n      <section class="lp-cta"><h2>Get a website your customers can find and call</h2><p>$99 a year, domain included, no setup fee. We build it, host it, and keep it updated.</p><a class="btn" href="' + START + '">Get started for $99/yr</a></section>\n    </div>\n    <aside class="lp-side">\n      <div class="lp-card"><h2>Helpful guides</h2><ul>' +
    p.guides.map(([h, t]) => '<li><a href="' + h + '">' + esc(t) + '</a></li>').join("") +
    '</ul></div>\n      <div class="lp-card"><h2>Websites for other trades</h2><ul>\n        ' + tradeLinks(p.slug) + '\n        <li><a href="/websites/">All trades</a></li></ul></div>\n    </aside>\n  </div>\n</main>\n' + footer;
}

function renderHub() {
  const url = SITE + "/websites/";
  const schemas = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: hub.title, description: hub.description, url, publisher: org, mainEntity: { "@type": "ItemList", itemListElement: pages.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.h1, url: SITE + "/websites/" + p.slug + "/" })) } },
    { "@context": "https://schema.org", "@type": "Service", name: "Done-for-you websites for local service businesses", serviceType: "Small business website design, hosting, and maintenance", description: hub.description, url, provider: org, areaServed: { "@type": "Country", name: "United States" }, offers: offer },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [ { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "Websites by trade", item: url } ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: hubFaqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  const blurbs = {
    "tree-service": "Show removals, trimming, storm cleanup, and the towns you serve.",
    "lawn-care-landscaping": "Show your lawn and landscape services, photos, and how to get an estimate.",
    "pressure-washing": "Put your before-and-after photos and services where customers can find them.",
    roofing: "Explain repairs, replacements, and storm work, with easy ways to call.",
    plumbing: "Put your phone number, services, and hours up front for urgent searches.",
    handyman: "List the jobs you take and make it easy to send you the details.",
    fencing: "Show fence styles, photos of your installs, and an estimate request.",
    "auto-detailing": "Lay out packages, results, and whether you are mobile or shop-based.",
    "alabama-small-business": "Affordable done-for-you websites for businesses across Alabama and the Southeast.",
  };
  return head({ title: hub.title, description: hub.description, url, schemas }) + '<main>\n  <section class="lp-hero"><div class="wrap lp-hero-grid">\n    <div>\n      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">&rsaquo;</span><span>Websites by trade</span></nav>\n      <p class="kicker">Websites by trade</p>\n      <h1>Websites for local service businesses</h1>\n      <p class="lead">Front Step Sites builds, hosts, and maintains websites for small businesses. Pick your trade to see what customers look for and what we include. Every plan starts at $99 a year, with your domain included and no setup fee.</p>\n      <div class="lp-actions"><a class="btn" href="' + START + '">Get started for $99/yr</a><a class="lp-secondary" href="/#pricing">See pricing</a></div>\n    </div>\n    ' + priceCard + '\n  </div></section>\n  <div class="wrap lp-hub">\n' + landingPhotoFigure('/websites/') + '    <h2>Choose your trade</h2>\n    <ul class="lp-grid">\n      ' +
    pages.map((p) => '<li><a href="/websites/' + p.slug + '/"><strong>' + esc(p.nav) + ' websites</strong><span>' + esc(blurbs[p.slug]) + '</span></a></li>').join("\n      ") +
    '\n    </ul>\n    <section class="lp-faq lp-panel"><h2>Common questions</h2>\n' +
    hubFaqs.map(([q, a]) => '      <details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join("\n") +
    '\n    </section>\n    <section class="lp-cta"><h2>Not sure which page fits your business?</h2><p>We build websites for local businesses of many kinds. Get started and tell us what you do.</p><a class="btn" href="' + START + '">Get started for $99/yr</a></section>\n  </div>\n</main>\n' + footer;
}

const hubFaqs = [
  ["How much does a small business website cost?", "Front Step Sites Launch is $99 a year with your domain included and no setup fee. Grow is $29 a month or $290 a year and also shows your Google reviews on the site."],
  ["Do I have to build the website myself?", "No. You answer a short questionnaire, and we write the words and build the site. When you want a change, sign in and write what you need."],
  ["Do I own my domain?", "Yes. The included domain is registered in your name, and if you ever leave you can take it with you."],
];

mkdirSync(join(WEB, "websites"), { recursive: true });
writeFileSync(join(WEB, "websites", "index.html"), renderHub());
for (const p of pages) {
  mkdirSync(join(WEB, "websites", p.slug), { recursive: true });
  writeFileSync(join(WEB, "websites", p.slug, "index.html"), renderTrade(p));
}
writeFileSync(join(WEB, "assets", "trade-landing.css"), css);
console.log("Wrote /websites/ hub and", pages.length, "trade landing pages.");
