/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { STANDARD_SERVICE_SLUGS } from "../config/publicServices";

const STORAGE_KEY = "gistykitchen_public_lang";

const PUBLIC_CONTENT = {
  en: {
    brandName: "GistyKitchen",
    language: {
      en: "English",
      sw: "Kiswahili",
    },
    common: {
      currency: "KES",
      region: "Nairobi & Rift Valley",
      perGuest: "per guest",
    },
    navHome: "Home",
    navMenuLabel: "Explore",
    navMenus: "Menus",
    navPackages: "Packages",
    primaryNavigationLabel: "Primary navigation",
    navPricing: "Pricing",
    navGallery: "Gallery",
    navAbout: "About",
    aboutTitle: "Good food. Thoughtful hosting.",
    aboutSubtitle:
      "GistyKitchen brings catering, live stations, and custom menus together for gatherings across Nairobi and the Rift Valley.",
    aboutStoryHeading: "Catering made for your occasion",
    aboutStoryText:
      "From family celebrations and milestones to weddings and business meetings, we help hosts plan food and service around their guests, preferences, and budget.",
    aboutApproachHeading: "A thoughtful approach to every event",
    aboutApproachText:
      "We keep planning personal and practical, from the first menu conversation through service on the day.",
    aboutValues: [
      {
        title: "Menus for your guests",
        description:
          "Choose from catering menus and live stations, or discuss custom and dietary options with our team.",
      },
      {
        title: "Clear planning",
        description:
          "We confirm the event details, discuss guest numbers and preferences, and prepare a clear KES quote.",
      },
      {
        title: "Support on the day",
        description:
          "Our team coordinates preparation, delivery, setup, and serving support according to your selected service.",
      },
    ],
    aboutMediaLabel: "GistyKitchen catering in action",
    aboutContactCta: "Plan an event with us",
    aboutServicesCta: "Explore our services",
    notFoundHeading: "We couldn't find that page",
    notFoundMessage:
      "The link may be outdated, or the page may have moved. Choose a destination below to continue.",
    notFoundHomeCta: "Go to homepage",
    notFoundServicesCta: "Explore services",
    navBlog: "Blog",
    blogTitle: "Planning Tips & Catering Stories",
    navTestimonials: "Testimonials",
    testimonialsTitle: "What our clients say",
    testimonialsSubtitle:
      "A look at the experiences clients share after planning events with GistyKitchen.",
    testimonialsEmptyHeading: "Client stories are coming soon",
    testimonialsEmptyMessage:
      "We are preparing stories from our clients. In the meantime, tell us about the event you are planning and our team will be happy to help.",
    testimonialsCtaHeading: "Planning an event?",
    testimonialsCtaMessage:
      "Share your plans with our team and we will help you work out the next steps.",
    testimonialsContactCta: "Talk to our team",
    navFaq: "FAQ",
    navPrivacy: "Privacy",
    navTerms: "Terms",
    navContact: "Contact",
    contactHeading: "Let's plan your event",
    contactSubtitle:
      "Share a few details about your event and our catering team will help you plan the next steps.",
    contactMenuHeading: "Let's plan your menu",
    contactMenuSubtitle:
      "Tell us what you have in mind for your menu and our catering team will help you shape the right options.",
    contactPackageHeading: "Let's find the right catering package",
    contactPackageSubtitle:
      "Share a few details about your event and the package you are considering so we can recommend the next steps.",
    contactServiceHeading: "Let's plan your catering service",
    contactServiceSubtitle:
      "Tell us about your event and the service you are interested in so our catering team can help you plan.",
    contactEventHeading: "Let's plan your event",
    contactEventSubtitle:
      "Share a few details about your event and our catering team will help you plan the next steps.",
    customMenuConsultationHeading: "Plan a custom menu",
    customMenuConsultationSubtitle:
      "Tell us about your guests, preferences, and dietary needs. We'll help shape a menu for your event.",
    contactSupportHeading: "Prefer to speak with us?",
    contactSupportText:
      "Call or email our events team if you'd like to talk through your plans.",
    contactEmailLabel: "Email",
    contactPhoneLabel: "Phone",
    contactRegionLabel: "Service area",
    contactDetailsSectionTitle: "Your contact details",
    eventDetailsSectionTitle: "Event details",
    optionalLabel: "Optional",
    requiredFieldLabel: "Required",
    fullNameLabel: "Full name",
    phoneNumberLabel: "Phone number",
    emailAddressLabel: "Email address",
    eventDateLabel: "Event date",
    guestCountLabel: "Estimated guests",
    budgetKesLabel: "Estimated budget (KES)",
    serviceOrMenuLabel: "Service, package, or menu of interest",
    contactInterestNotSpecified: "Not specified",
    contactChoicesLoading: "Loading choices...",
    contactSelectPlaceholder: "Choose an option",
    contactOtherOption: "Other / not listed",
    contactOtherInterestLabel: "Other service or menu",
    contactOtherInterestRequired: "Please describe the other service or menu.",
    contactServicesGroup: "Services",
    contactPackagesGroup: "Packages",
    contactMenusGroup: "Menus",
    contactOptionsUnavailable:
      "Some choices could not be loaded. You can still enter another option.",
    contactInvalidName: "Enter your name using at least 2 characters.",
    contactInvalidPhone:
      "Enter a valid Kenyan mobile number, such as 0712345678 or 254712345678.",
    customMenuConsultationCheckbox: "I'd like a custom menu consultation",
    customMenuNotesLabel: "Dietary needs or menu preferences",
    additionalNotesLabel: "Anything else we should know?",
    submittingLabel: "Sending...",
    submitCustomMenuConsultationCta: "Request menu consultation",
    submitInquiryCta: "Send inquiry",
    inquirySubmitError:
      "We couldn't send your inquiry. Please try again or contact our events team.",
    inquirySubmittedHeading: "Thank you for getting in touch",
    inquirySubmittedMessage:
      "Your event inquiry has been received. Our team will contact you soon to discuss the details.",
    sendAnotherInquiryCta: "Send another inquiry",
    navServices: "Services",
    servicesHeading: "Catering Services",
    servicesSubtitle:
      "Explore our catering services, see what's available, or request a menu tailored to your event.",
    serviceDefaultFit: "Hosts looking for dependable catering for their event.",
    serviceDefaultOffer: "Flexible menus and professional event service.",
    customMenuConsultationLabel: "Custom menu consultation",
    customMenuConsultationCta: "Request a Custom Menu",
    menuAvailableLabel: "menu available",
    openServicePageCta: "View service",
    viewServiceMenusCta: "View menus",
    whoItIsForLabel: "Who it's for",
    howWeOfferItLabel: "How we help",
    menusCountLabel: "menus available",
    catalogComingSoonLabel: "Menus coming soon",
    catalogLoadingLabel: "Loading menu information…",
    catalogUnavailableLabel: "Menu information unavailable",
    backToServicesLabel: "All services",
    bookServiceCta: "Book this service",
    callUsLabel: "Give us a call",
    adminPublishedMenusHeading: "Available menus",
    loadingLabel: "Loading...",
    emptyServiceMenusMessage: "No menus are currently listed for this service.",
    openMenuLabel: "Open menu",
    closeMenuLabel: "Close menu",
    footerTagline:
      "Fresh catering, live stations, and custom menus across Nairobi and the Rift Valley.",
    footerRegionLabel: "Nairobi & Rift Valley",
    footerContactSummary: "bookings@gistykitchen.co.ke · +254 700 000 000",
    footerExploreHeading: "Explore",
    footerServicesHeading: "Catering Services",
    footerRequestQuoteCta: "Request a Quote",
    footerPortalLink: "Staff Portal",
    footerRightsReserved: "All rights reserved.",
    homePackagesHeading: "Catering Packages",
    homeSeeAllPackages: "View all packages",
    homeRequestQuote: "Request a Quote",
    homeEventsHeading: "Services for Every Occasion",
    howItWorksTitle: "How It Works",
    howItWorksSteps: [
      {
        title: "Tell us about your event",
        desc: "Share your date, location, guest count, budget, and menu preferences.",
        alt: "Planning event details",
      },
      {
        title: "Plan the menu and quote",
        desc: "We discuss your menu needs, confirm the details, and prepare a clear quote.",
        alt: "Preparing a menu and catering quote",
      },
      {
        title: "Confirm and enjoy your event",
        desc: "Agree on the deposit and payment schedule, then let our team handle the catering.",
        alt: "Catering service at an event",
      },
    ],
    homeTestimonialsHeading: "What Our Clients Say",
    homeBlogCta: "Read our stories",
    homeFaqHeading: "Frequently Asked Questions",
    homeFaqCta: "Explore FAQs",
    homePartnersHeading: "Partner With Us",
    homePartnersSubtitle:
      "We welcome collaborations with event venues, planners, and organizations.",
    homePartnerTypes: [
      {
        title: "Event venues",
        description:
          "Coordinate venue and catering details for a smoother event experience.",
      },
      {
        title: "Event planners",
        description:
          "Work with our team on menus, service timing, and guest needs.",
      },
      {
        title: "Businesses and organizations",
        description:
          "Plan catering for meetings, team gatherings, and community events.",
      },
    ],
    homePartnersCta: "Discuss a partnership",
    homeCtaHeading: "Ready to plan your event?",
    homeCtaButton: "Request a Quote",
    homeBookCta: "Book your event",
    homeServicesCta: "Explore services",
    serviceSlugs: {
      "weddings-receptions": "Weddings & Receptions",
      "corporate-conferences": "Corporate Conferences",
      "graduations-family-gatherings": "Graduations & Family Gatherings",
      "private-parties-milestones": "Private Parties & Milestones",
      "tea-breaks-refreshments": "Tea Breaks & Refreshments",
      "buffet-live-stations": "Buffet & Live Stations",
      "custom-dietary-menus": "Custom Dietary Menus",
      "onsite-crew-cleanup": "Onsite Crew & Cleanup",
    },
    servicesList: [
      {
        slug: "weddings-receptions",
        name: "Weddings & Receptions",
        summary: "Full-course wedding dining, plated service, and celebratory buffets.",
        fit: "Couples hosting formal receptions, garden weddings, and traditional celebrations.",
        offer: "Full menu planning, service staff, table setup, and coordinated event-day cleanup.",
        subtitle: "A complete catering experience for ceremonies, receptions, and post-wedding celebrations.",
        highlights: [
          "Welcome drinks and canapes",
          "Multi-course hot and cold buffets",
          "Dedicated service staff and table setup",
          "Custom cake table and dessert selection",
        ],
      },
      {
        slug: "corporate-conferences",
        name: "Corporate Conferences",
        summary: "Punctual business lunches, seminar catering, and executive dining.",
        fit: "Teams, conferences, seminars, exhibitions, and executive meetings.",
        offer: "Scheduled meal service, dietary labels, working lunches, and conference support.",
        subtitle: "Professional, punctual catering that keeps meetings and delegates on schedule.",
        highlights: [
          "Morning and afternoon working meal boxes",
          "Hot buffet lunch spreads",
          "Dietary-labeled dishes for teams",
          "On-schedule setup before sessions start",
        ],
      },
      {
        slug: "graduations-family-gatherings",
        name: "Graduations & Family Gatherings",
        summary: "Generous home and venue menus for milestones and family celebrations.",
        fit: "Families celebrating graduations, reunions, birthdays, and home gatherings.",
        offer: "Flexible guest-count menus, family-style dishes, drinks, and serving equipment.",
        subtitle: "Warm, generous menus for meaningful family and milestone celebrations.",
        highlights: [
          "Hearty mains and traditional favorites",
          "Family-style platters and sides",
          "Fresh juices and celebratory bites",
          "Flexible guest-count scaling",
        ],
      },
      {
        slug: "private-parties-milestones",
        name: "Private Parties & Milestones",
        summary: "Tailored menus for birthdays, anniversaries, and intimate hosting.",
        fit: "Hosts planning birthdays, anniversaries, proposals, and private celebrations.",
        offer: "Custom menus, styled service, flexible timing, and intimate event staffing.",
        subtitle: "Personalized hosting menus designed around your occasion and guest list.",
        highlights: [
          "Small-batch dishes cooked fresh",
          "Finger foods, mains, and sweet treats",
          "Styled chafing and serving presentation",
          "Custom hosting timelines",
        ],
      },
      {
        slug: "tea-breaks-refreshments",
        name: "Tea Breaks & Refreshments",
        summary: "Kenyan tea and coffee service with pastries, savories, and fresh fruit.",
        fit: "Meetings, workshops, conferences, churches, and short hospitality breaks.",
        offer: "Hot beverage stations, pastry boxes, fruit, and rapid on-site setup.",
        subtitle: "Fresh tea, coffee, and light bites timed for productive breaks.",
        highlights: [
          "Spiced Kenyan tea, coffee, and herbal infusions",
          "Mandazi, samosas, scones, and sandwiches",
          "Seasonal fruit platters",
          "Quick setup for meetings and workshops",
        ],
      },
      {
        slug: "buffet-live-stations",
        name: "Buffet & Live Stations",
        summary: "Interactive cooking stations and hot buffets prepared to order.",
        fit: "Large celebrations, corporate functions, exhibitions, and gala dinners.",
        offer: "Live grills or cooking stations, buffet setup, replenishment, and chefs.",
        subtitle: "Interactive buffet and live cooking experiences prepared in front of guests.",
        highlights: [
          "Live grill, pasta, or wok stations",
          "Temperature-held buffet chafers",
          "Chefs plating fresh portions on site",
          "Balanced starters, mains, and accompaniments",
        ],
      },
      {
        slug: "custom-dietary-menus",
        name: "Custom Dietary Menus",
        summary: "Thoughtful options for vegetarian, vegan, halal, and allergen-aware guests.",
        fit: "Hosts with vegetarian, vegan, halal, allergy-aware, or specific dietary guests.",
        offer: "Menu consultation, clear labels, ingredient planning, and dietary-safe preparation.",
        subtitle: "Inclusive menus planned with clear ingredients and dietary considerations.",
        highlights: [
          "Plant-based and vegetarian mains",
          "Clear allergen and ingredient notes",
          "Nut-free or low-spice adaptations",
          "Coordinated alongside main event menus",
        ],
      },
      {
        slug: "onsite-crew-cleanup",
        name: "Onsite Crew & Cleanup",
        summary: "Trained servers, kitchen attendants, and tidy post-event pack-down.",
        fit: "Any catered event that needs reliable service and a clean venue close.",
        offer: "Uniformed attendants, replenishment, clearing, waste sorting, and pack-down.",
        subtitle: "Professional event staff and a dependable post-service cleanup.",
        highlights: [
          "Uniformed buffet and dining attendants",
          "Continuous station replenishment",
          "Post-service clearing and waste sorting",
          "Leave-no-trace venue wrap-up",
        ],
      },
    ],
    menus: {
      pageTitle: "Menus",
      pageSubtitle:
        "Explore menu ideas by service and request one for your event.",
      searchLabel: "Search dishes",
      searchPlaceholder: "Dish or dietary need",
      categoryFilterLabel: "Service",
      allMenusTab: "All Menus",
      perGuestLabel: "per guest",
      defaultSectionSubtitle:
        "Freshly prepared selections for events across Nairobi and the Rift Valley.",
      bookMenuCta: "Request this menu",
      customDishesNote:
        "Dishes are finalized with your event coordinator based on guest count and preferences.",
      emptyTitle: "No matching menu items",
      emptyDescription:
        "Try another search or service.",
      resetFiltersCta: "Reset filters",
      requestCustomMenuCta: "Request a custom menu",
      customMenuLabel: "Custom Menu",
    },
    portal: {
      summaryCardsAriaLabel: "Portal summary metrics",
      summaryTotalEvents: "Total Events",
      summaryTotalEventsHint: "All booked and planned catering events",
      summaryUpcomingEvents: "Upcoming Events",
      summaryUpcomingEventsHint: "Scheduled events ahead",
      summaryOpenInquiries: "Open Inquiries",
      summaryOpenInquiriesHint: "Quotes and menu requests pending follow-up",
      summaryQuotedValue: "Quoted Value",
      summaryQuotedValueHint: "Total quoted event value",
      summaryDepositsCollected: "Deposits Collected",
      summaryDepositsCollectedHint: "Recorded payments received",
      summaryBalanceDue: "Balance Due",
      summaryBalanceDueHint: "Remaining event balances",
    },
    // Shared / Actions
    events: "Events",
    schedule: "Schedule",
    back: "Back",
    hide: "Hide",
    all: "All",
    empty: "Empty",
    saving: "Saving",
    save: "Save",
    sending: "Sending",
    failed: "Failed",
    paid: "Paid",
    partial: "Partial",
    unpaid: "Unpaid",
    agreed: "Agreed",
    pending: "Pending",
    locked: "Locked",
    full: "Full",
    installment: "Installment",
    installments: "Installments",
    mpesa: "Mpesa",
    cash: "Cash",
    phone: "Phone",
    amount: "Amount",
    done: "Done",
    later: "Later",
    waiting: "Waiting",
    expired: "Expired",
    saved: "Saved",
    // Booking / CreateEventForm
    booking: "Booking",
    balance: "Balance",
    summary: "Summary",
    event: "Event",
    category: "Category",
    date: "Date",
    client: "Client",
    guests: "Guests",
    quote: "Quote",
    plan: "Plan",
    method: "Method",
    deposit: "Deposit",
    agreement: "Agreement",
    notes: "Notes",
    create: "Create",
    dismiss: "Dismiss",
    payment: "Payment",
    // Allocation / EventsAndInstallments
    allocation: "Allocation",
    menu: "Menu",
    assets: "Assets",
    staff: "Staff",
    share: "Share",
    budget: "Budget",
    // Categories & Agreements
    main: "Main Dish",
    side: "Side & Accompaniment",
    drink: "Drink & Beverage",
    dessert: "Dessert",
    "Signed Catering Contract": "Signed Catering Contract",
    "Written Quote & Terms Approved": "Written Quote & Terms Approved",
    "Corporate Service Order (LPO)": "Corporate Service Order (LPO)",
  },
  sw: {
    brandName: "GistyKitchen",
    language: {
      en: "English",
      sw: "Kiswahili",
    },
    common: {
      currency: "KES",
      region: "Nairobi na Bonde la Ufa",
      perGuest: "kwa mgeni",
    },
    navHome: "Nyumbani",
    navMenuLabel: "Chunguza",
    navMenus: "Menyu",
    navPackages: "Vifurushi",
    primaryNavigationLabel: "Urambazaji mkuu",
    navPricing: "Bei",
    navGallery: "Picha",
    navAbout: "Kuhusu",
    aboutTitle: "Chakula kizuri. Ukarimu wa kipekee.",
    aboutSubtitle:
      "GistyKitchen huandaa upishi, vituo vya chakula, na menyu maalum kwa hafla za Nairobi na Bonde la Ufa.",
    aboutStoryHeading: "Upishi unaolingana na hafla yako",
    aboutStoryText:
      "Kuanzia sherehe za familia na maadhimisho hadi harusi na mikutano ya kikazi, tunakusaidia kupanga chakula na huduma kulingana na wageni, mapendeleo, na bajeti yako.",
    aboutApproachHeading: "Tunazingatia kila hafla kwa makini",
    aboutApproachText:
      "Tunafanya mipango iwe rahisi na ya kibinafsi, kuanzia mazungumzo ya menyu hadi huduma siku ya hafla.",
    aboutValues: [
      {
        title: "Menyu kwa wageni wako",
        description:
          "Chagua menyu na vituo vya chakula, au jadili nasi mahitaji maalum ya lishe.",
      },
      {
        title: "Mipango iliyo wazi",
        description:
          "Tunathibitisha maelezo ya hafla, idadi ya wageni na mapendeleo, kisha tunaandaa makadirio ya KES yaliyo wazi.",
      },
      {
        title: "Usaidizi siku ya hafla",
        description:
          "Timu yetu huratibu maandalizi, usafirishaji, mpangilio, na huduma kulingana na huduma uliyochagua.",
      },
    ],
    aboutMediaLabel: "Huduma za upishi za GistyKitchen",
    aboutContactCta: "Panga hafla nasi",
    aboutServicesCta: "Chunguza huduma zetu",
    notFoundHeading: "Ukurasa huu haujapatikana",
    notFoundMessage:
      "Kiungo hiki kinaweza kuwa cha zamani au ukurasa umehamishwa. Chagua sehemu nyingine ili kuendelea.",
    notFoundHomeCta: "Nenda mwanzo",
    notFoundServicesCta: "Chunguza huduma",
    navBlog: "Blogu",
    blogTitle: "Vidokezo vya Upangaji na Hadithi za Upishi",
    navTestimonials: "Shuhuda",
    testimonialsTitle: "Maoni ya wateja wetu",
    testimonialsSubtitle:
      "Soma kuhusu uzoefu ambao wateja hushiriki baada ya kupanga hafla na GistyKitchen.",
    testimonialsEmptyHeading: "Hadithi za wateja zinakuja hivi karibuni",
    testimonialsEmptyMessage:
      "Tunaandaa hadithi kutoka kwa wateja wetu. Kwa sasa, tuambie kuhusu hafla unayopanga na timu yetu itafurahi kukusaidia.",
    testimonialsCtaHeading: "Unapanga hafla?",
    testimonialsCtaMessage:
      "Shiriki mipango yako na timu yetu ili tukusaidie kupanga hatua zinazofuata.",
    testimonialsContactCta: "Wasiliana na timu yetu",
    navFaq: "Maswali",
    navPrivacy: "Faragha",
    navTerms: "Masharti",
    navContact: "Wasiliana",
    contactHeading: "Hebu tupange hafla yako",
    contactSubtitle:
      "Tuambie machache kuhusu hafla yako ili timu yetu ya upishi ikusaidie kupanga hatua zinazofuata.",
    contactMenuHeading: "Hebu tupange menyu yako",
    contactMenuSubtitle:
      "Tuambie ungependa menyu iweje ili timu yetu ikusaidie kuchagua vyakula vinavyofaa.",
    contactPackageHeading: "Hebu tutafute kifurushi kinachokufaa",
    contactPackageSubtitle:
      "Tuambie kuhusu hafla yako na kifurushi unachokifikiria ili tukushauri hatua zinazofuata.",
    contactServiceHeading: "Hebu tupange huduma yako ya upishi",
    contactServiceSubtitle:
      "Tuambie kuhusu hafla yako na huduma unayohitaji ili timu yetu ikusaidie kupanga.",
    contactEventHeading: "Hebu tupange hafla yako",
    contactEventSubtitle:
      "Tuambie machache kuhusu hafla yako ili timu yetu ya upishi ikusaidie kupanga hatua zinazofuata.",
    customMenuConsultationHeading: "Panga menyu maalum",
    customMenuConsultationSubtitle:
      "Tuambie kuhusu wageni wako, mapendeleo, na mahitaji ya lishe. Tutakusaidia kuunda menyu ya hafla yako.",
    contactSupportHeading: "Ungependa kuzungumza nasi?",
    contactSupportText:
      "Piga simu au tutumie barua pepe ili kujadili mipango yako na timu yetu ya hafla.",
    contactEmailLabel: "Barua pepe",
    contactPhoneLabel: "Simu",
    contactRegionLabel: "Eneo la huduma",
    contactDetailsSectionTitle: "Maelezo yako ya mawasiliano",
    eventDetailsSectionTitle: "Maelezo ya hafla",
    optionalLabel: "Si lazima",
    requiredFieldLabel: "Inahitajika",
    fullNameLabel: "Jina kamili",
    phoneNumberLabel: "Nambari ya simu",
    emailAddressLabel: "Barua pepe",
    eventDateLabel: "Tarehe ya hafla",
    guestCountLabel: "Idadi ya wageni",
    budgetKesLabel: "Bajeti inayokadiriwa (KES)",
    serviceOrMenuLabel: "Huduma, kifurushi, au menyu unayopendelea",
    contactInterestNotSpecified: "Haijachaguliwa",
    contactChoicesLoading: "Inapakia chaguo...",
    contactSelectPlaceholder: "Chagua kipengele",
    contactOtherOption: "Nyingine / halijaorodheshwa",
    contactOtherInterestLabel: "Huduma au menyu nyingine",
    contactOtherInterestRequired: "Eleza huduma au menyu nyingine unayohitaji.",
    contactServicesGroup: "Huduma",
    contactPackagesGroup: "Vifurushi",
    contactMenusGroup: "Menyu",
    contactOptionsUnavailable:
      "Baadhi ya chaguo hazikuweza kupakiwa. Bado unaweza kuandika chaguo jingine.",
    contactInvalidName: "Weka jina lenye angalau herufi 2.",
    contactInvalidPhone:
      "Weka nambari halali ya simu ya Kenya, kama 0712345678 au 254712345678.",
    customMenuConsultationCheckbox: "Ningependa ushauri wa menyu maalum",
    customMenuNotesLabel: "Mahitaji ya lishe au mapendeleo ya menyu",
    additionalNotesLabel: "Je, kuna jambo lingine ungependa kutueleza?",
    submittingLabel: "Inatumwa...",
    submitCustomMenuConsultationCta: "Omba ushauri wa menyu",
    submitInquiryCta: "Tuma ombi",
    inquirySubmitError:
      "Ombi lako halikutumwa. Tafadhali jaribu tena au wasiliana na timu yetu ya hafla.",
    inquirySubmittedHeading: "Asante kwa kuwasiliana nasi",
    inquirySubmittedMessage:
      "Tumepokea ombi lako kuhusu hafla. Timu yetu itawasiliana nawe hivi karibuni kujadili maelezo.",
    sendAnotherInquiryCta: "Tuma ombi lingine",
    navServices: "Huduma",
    servicesHeading: "Huduma za Upishi",
    servicesSubtitle:
      "Chunguza huduma zetu za upishi, angalia zinazopatikana, au omba menyu inayolingana na tukio lako.",
    serviceDefaultFit: "Waandaaji wanaohitaji huduma ya upishi kwa tukio lao.",
    serviceDefaultOffer: "Menyu zinazobadilika na huduma ya kitaalamu ya hafla.",
    customMenuConsultationLabel: "Ushauri wa menyu maalum",
    customMenuConsultationCta: "Omba Menyu Maalum",
    menuAvailableLabel: "menyu inapatikana",
    openServicePageCta: "Tazama huduma",
    viewServiceMenusCta: "Tazama menyu",
    whoItIsForLabel: "Inafaa kwa",
    howWeOfferItLabel: "Huduma yetu",
    menusCountLabel: "menyu zinapatikana",
    catalogComingSoonLabel: "Menyu zinakuja hivi karibuni",
    catalogLoadingLabel: "Inapakia maelezo ya menyu…",
    catalogUnavailableLabel: "Maelezo ya menyu hayapatikani",
    backToServicesLabel: "Huduma zote",
    bookServiceCta: "Weka nafasi ya huduma hii",
    callUsLabel: "Piga simu",
    adminPublishedMenusHeading: "Menyu zinazopatikana",
    loadingLabel: "Inapakia...",
    emptyServiceMenusMessage: "Hakuna menyu zilizoorodheshwa kwa huduma hii kwa sasa.",
    openMenuLabel: "Fungua menyu",
    closeMenuLabel: "Funga menyu",
    footerTagline:
      "Upishi safi, meza za moja kwa moja, na menyu maalum kote Nairobi na Bonde la Ufa.",
    footerRegionLabel: "Nairobi na Bonde la Ufa",
    footerContactSummary: "bookings@gistykitchen.co.ke · +254 700 000 000",
    footerExploreHeading: "Chunguza",
    footerServicesHeading: "Huduma za Upishi",
    footerRequestQuoteCta: "Omba Makadirio",
    footerPortalLink: "Tovuti ya Wafanyakazi",
    footerRightsReserved: "Haki zote zimehifadhiwa.",
    homePackagesHeading: "Vifurushi vya Upishi",
    homeSeeAllPackages: "Tazama vifurushi vyote",
    homeRequestQuote: "Omba Makadirio",
    homeEventsHeading: "Huduma kwa Kila Hafla",
    howItWorksTitle: "Jinsi Inavyofanya Kazi",
    howItWorksSteps: [
      {
        title: "Tuambie kuhusu hafla yako",
        desc: "Tushirikishe tarehe, eneo, idadi ya wageni, bajeti, na mapendeleo ya menyu.",
        alt: "Kupanga maelezo ya hafla",
      },
      {
        title: "Panga menyu na makadirio",
        desc: "Tunajadili mahitaji ya menyu, kuthibitisha maelezo, na kuandaa makadirio yaliyo wazi.",
        alt: "Kuandaa menyu na makadirio ya upishi",
      },
      {
        title: "Thibitisha na ufurahie hafla yako",
        desc: "Kubalianeni kuhusu amana na ratiba ya malipo, kisha timu yetu itashughulikia upishi.",
        alt: "Huduma ya upishi kwenye hafla",
      },
    ],
    homeTestimonialsHeading: "Wateja Wetu Wanasema Nini",
    homeBlogCta: "Soma hadithi zetu",
    homeFaqHeading: "Maswali Yanayoulizwa Mara kwa Mara",
    homeFaqCta: "Tazama maswali",
    homePartnersHeading: "Shirikiana Nasi",
    homePartnersSubtitle:
      "Tunakaribisha ushirikiano na kumbi za hafla, wapangaji, na mashirika.",
    homePartnerTypes: [
      {
        title: "Kumbi za hafla",
        description:
          "Ratibu ukumbi na upishi ili kuhakikisha maandalizi ya hafla yanaenda vizuri.",
      },
      {
        title: "Wapangaji wa hafla",
        description:
          "Shirikiana na timu yetu kupanga menyu, muda wa huduma, na mahitaji ya wageni.",
      },
      {
        title: "Biashara na mashirika",
        description:
          "Panga upishi kwa mikutano, mikusanyiko ya timu, na hafla za jamii.",
      },
    ],
    homePartnersCta: "Jadili ushirikiano",
    homeCtaHeading: "Uko tayari kupanga tukio lako?",
    homeCtaButton: "Omba Makadirio",
    homeBookCta: "Weka nafasi ya tukio",
    homeServicesCta: "Chunguza huduma",
    serviceSlugs: {
      "weddings-receptions": "Harusi na Mapokezi",
      "corporate-conferences": "Mikutano ya Kikazi",
      "graduations-family-gatherings": "Mahafali na Mikusanyiko ya Familia",
      "private-parties-milestones": "Sherehe Binafsi na Kumbukumbu",
      "tea-breaks-refreshments": "Staftahi na Vibweta",
      "buffet-live-stations": "Buffet na Meza za Moja kwa Moja",
      "custom-dietary-menus": "Menyu Maalum za Lishe",
      "onsite-crew-cleanup": "Wahudumu Eneo la Tukio na Usafi",
    },
    servicesList: [
      {
        slug: "weddings-receptions",
        name: "Harusi na Mapokezi",
        summary: "Chakula kamili cha harusi, huduma ya mezani, na buffet za sherehe.",
        fit: "Wanandoa wanaoandaa mapokezi rasmi, harusi za bustani, na sherehe za kitamaduni.",
        offer: "Upangaji wa menyu kamili, wahudumu, mpangilio wa meza, na usafi baada ya tukio.",
        subtitle: "Huduma kamili ya upishi kwa sherehe za ndoa, mapokezi, na sherehe za baada ya harusi.",
        highlights: [
          "Vinywaji vya karibu na vitafunio vidogo",
          "Buffet za vyakula vya moto na baridi",
          "Wahudumu maalum na mpangilio wa meza",
          "Meza ya keki na vitafunio vitamu",
        ],
      },
      {
        slug: "corporate-conferences",
        name: "Mikutano ya Kikazi",
        summary: "Chakula cha mchana kwa wakati, semina, na mikutano ya kiutendaji.",
        fit: "Timu, mikutano, semina, maonyesho, na vikao vya viongozi.",
        offer: "Huduma ya chakula kwa ratiba, lebo za lishe, chakula cha mikutano, na usaidizi wa kongamano.",
        subtitle: "Upishi wa kitaalamu na kwa wakati unaosaidia mikutano na washiriki kufuata ratiba.",
        highlights: [
          "Vifurushi vya chakula vya asubuhi na mchana",
          "Buffet za moto za mchana",
          "Vyakula vyenye maelezo ya lishe kwa washiriki",
          "Maandalizi kabla ya vikao kuanza",
        ],
      },
      {
        slug: "graduations-family-gatherings",
        name: "Mahafali na Mikusanyiko ya Familia",
        summary: "Menyu za kushiba nyumbani au ukumbini kwa mahafali na sherehe za kifamilia.",
        fit: "Familia zinazoadhimisha mahafali, mikutano ya ukoo, siku za kuzaliwa, na hafla za nyumbani.",
        offer: "Menyu zinazolingana na idadi ya wageni, vyakula vya kushirikiana, vinywaji, na vifaa vya kuhudumia.",
        subtitle: "Menyu za ukarimu na za kushiba kwa sherehe za familia na hatua muhimu maishani.",
        highlights: [
          "Vyakula vikuu na vya asili vyenye ladha",
          "Sinia na vyakula vya pembeni vya familia",
          "Juisi mpya na vitafunio vya sherehe",
          "Upangaji rahisi kulingana na idadi ya wageni",
        ],
      },
      {
        slug: "private-parties-milestones",
        name: "Sherehe Binafsi na Kumbukumbu",
        summary: "Menyu zilizobuniwa kwa siku za kuzaliwa, maadhimisho, na sherehe binafsi.",
        fit: "Waandaaji wa siku za kuzaliwa, maadhimisho, posa, na sherehe binafsi.",
        offer: "Menyu maalum, huduma iliyopangwa kwa umaridadi, muda unaobadilika, na wahudumu wa hafla ndogo.",
        subtitle: "Menyu za ukarimu zilizobinafsishwa kulingana na tukio lako na wageni wako.",
        highlights: [
          "Vyakula vinavyopikwa upya kwa kiasi maalum",
          "Vitafunio, vyakula vikuu, na vitamu",
          "Mpangilio nadhifu wa vyombo vya kuhudumia",
          "Ratiba inayolingana na tukio lako",
        ],
      },
      {
        slug: "tea-breaks-refreshments",
        name: "Staftahi na Vibweta",
        summary: "Chai na kahawa ya mtindo wa Kenya pamoja na keki, vitafunio, na matunda.",
        fit: "Mikutano, warsha, makongamano, makanisa, na mapumziko mafupi ya wageni.",
        offer: "Vituo vya vinywaji vya moto, vifurushi vya vitafunio, matunda, na maandalizi ya haraka eneo la tukio.",
        subtitle: "Chai, kahawa, na vitafunio vyepesi vinavyotolewa kwa wakati unaofaa wa mapumziko.",
        highlights: [
          "Chai yenye viungo, kahawa, na vinywaji vya mimea",
          "Mandazi, sambusa, scones, na sandwichi",
          "Sinia za matunda ya msimu",
          "Maandalizi ya haraka kwa mikutano na warsha",
        ],
      },
      {
        slug: "buffet-live-stations",
        name: "Buffet na Meza za Moja kwa Moja",
        summary: "Vituo vya upishi wa moja kwa moja na buffet zinazoandaliwa papo hapo.",
        fit: "Sherehe kubwa, hafla za kampuni, maonyesho, na chakula cha jioni cha kifahari.",
        offer: "Vituo vya kuchoma au kupika, maandalizi ya buffet, kujaza vyakula, na wapishi.",
        subtitle: "Buffet shirikishi na upishi wa moja kwa moja unaotayarishwa mbele ya wageni.",
        highlights: [
          "Vituo vya kuchoma, pasta, au wok papo hapo",
          "Vyombo vya buffet vinavyohifadhi joto",
          "Wapishi wakihudumia sehemu mpya eneo la tukio",
          "Mchanganyiko wa vianzio, vyakula vikuu, na viambato",
        ],
      },
      {
        slug: "custom-dietary-menus",
        name: "Menyu Maalum za Lishe",
        summary: "Chaguo makini kwa walaji mboga, vegan, halal, na wenye mzio wa vyakula.",
        fit: "Waandaaji wenye wageni wanaohitaji vyakula vya mboga, vegan, halal, visivyo na mzio, au lishe maalum.",
        offer: "Ushauri wa menyu, lebo zilizo wazi, upangaji wa viambato, na maandalizi yanayozingatia lishe.",
        subtitle: "Menyu jumuishi zinazopangwa kwa viambato vilivyo wazi na mahitaji ya lishe.",
        highlights: [
          "Vyakula vikuu vya mboga na mimea",
          "Maelezo wazi ya viambato na mzio",
          "Marekebisho ya viungo au karanga",
          "Kuunganishwa vizuri na menyu kuu ya tukio",
        ],
      },
      {
        slug: "onsite-crew-cleanup",
        name: "Wahudumu Eneo la Tukio na Usafi",
        summary: "Wahudumu wali funziwa, wasaidizi wa jikoni, na usafi wa kumalizia tukio.",
        fit: "Hafla yoyote ya upishi inayohitaji huduma ya kuaminika na ukumbi safi baada ya tukio.",
        offer: "Wahudumu waliovaa sare, kujaza vituo, kuondoa vyombo, kupanga taka, na kufunga shughuli.",
        subtitle: "Wahudumu wa hafla wenye weledi na usafi wa kutegemewa baada ya huduma.",
        highlights: [
          "Wahudumu nadhifu wa buffet na mezani",
          "Kujaza vyombo mara kwa mara wakati wa tukio",
          "Kusafisha baada ya huduma na kupanga taka",
          "Kuacha ukumbi ukiwa safi baada ya kumaliza",
        ],
      },
    ],
    menus: {
      pageTitle: "Menyu",
      pageSubtitle:
        "Chunguza menyu kulingana na huduma na uombe inayofaa hafla yako.",
      searchLabel: "Tafuta vyakula",
      searchPlaceholder: "Chakula au hitaji la lishe",
      categoryFilterLabel: "Huduma",
      allMenusTab: "Menyu Zote",
      perGuestLabel: "kwa mgeni",
      defaultSectionSubtitle:
        "Chaguo zilizoandaliwa upya kwa matukio jijini Nairobi na Bonde la Ufa.",
      bookMenuCta: "Omba menyu hii",
      customDishesNote:
        "Vyakula hukamilishwa na mratibu wa tukio kulingana na idadi ya wageni na mapendeleo.",
      emptyTitle: "Hakuna vyakula vilivyolingana",
      emptyDescription:
        "Jaribu utafutaji au huduma nyingine.",
      resetFiltersCta: "Ondoa vichujio",
      requestCustomMenuCta: "Omba menyu maalum",
      customMenuLabel: "Menyu Maalum",
    },
    portal: {
      summaryCardsAriaLabel: "Takwimu kuu za tovuti",
      summaryTotalEvents: "Jumla ya Matukio",
      summaryTotalEventsHint: "Matukio yote yaliyohifadhiwa na kupangwa",
      summaryUpcomingEvents: "Matukio Yajayo",
      summaryUpcomingEventsHint: "Ratiba ya matukio yaliyo mbele",
      summaryOpenInquiries: "Maswali Yaliyo Wazi",
      summaryOpenInquiriesHint: "Makadirio na maombi ya menyu yanayosubiri",
      summaryQuotedValue: "Thamani ya Makadirio",
      summaryQuotedValueHint: "Jumla ya thamani ya matukio yaliyokadiriwa",
      summaryDepositsCollected: "Amana Zilizokusanywa",
      summaryDepositsCollectedHint: "Malipo yaliyorekodiwa kupokelewa",
      summaryBalanceDue: "Salio Linalodaiwa",
      summaryBalanceDueHint: "Salio la matukio linalobaki",
    },
    // Shared / Actions
    events: "Matukio",
    schedule: "Ratiba",
    back: "Rudi",
    hide: "Ficha",
    all: "Zote",
    empty: "Hakuna",
    saving: "Inahifadhi",
    save: "Hifadhi",
    sending: "Inatuma",
    failed: "Imeshindwa",
    paid: "Imelipwa",
    partial: "Kiasi",
    unpaid: "Haijalipwa",
    agreed: "Imekubaliwa",
    pending: "Inasubiri",
    locked: "Imefungwa",
    full: "Kamili",
    installment: "Awamu",
    installments: "Awamu",
    mpesa: "Mpesa",
    cash: "Taslimu",
    phone: "Simu",
    amount: "Kiasi",
    done: "Imekamilika",
    later: "Baadaye",
    waiting: "Inasubiri",
    expired: "Imeisha",
    saved: "Imehifadhiwa",
    // Booking / CreateEventForm
    booking: "Uhifadhi",
    balance: "Salio",
    summary: "Muhtasari",
    event: "Tukio",
    category: "Kundi",
    date: "Tarehe",
    client: "Mteja",
    guests: "Wageni",
    quote: "Makadirio",
    plan: "Mpango",
    method: "Njia",
    deposit: "Amana",
    agreement: "Makubaliano",
    notes: "Maelezo",
    create: "Unda",
    dismiss: "Funga",
    payment: "Malipo",
    // Allocation / EventsAndInstallments
    allocation: "Mgawanyo",
    menu: "Menyu",
    assets: "Vifaa",
    staff: "Wafanyakazi",
    share: "Asilimia",
    budget: "Bajeti",
    // Categories & Agreements
    main: "Chakula Kikuu",
    side: "Kiambato",
    drink: "Kinywaji",
    dessert: "Kitindamlo",
    "Signed Catering Contract": "Mkataba wa Upishi Uliotiwa Sahihi",
    "Written Quote & Terms Approved": "Makadirio na Masharti Yaliyoidhinishwa",
    "Corporate Service Order (LPO)": "Agizo Rasmi la Huduma (LPO)",
  },
};

function normalizeLanguage(value) {
  const cleaned = String(value || "").trim().toLowerCase();
  return cleaned === "sw" || cleaned.startsWith("sw-") ? "sw" : "en";
}

function getInitialLanguage() {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return normalizeLanguage(saved);
  } catch {
    // Ignore storage access errors
  }
  const browserLang =
    typeof navigator !== "undefined" ? navigator.language || "" : "";
  return normalizeLanguage(browserLang);
}

function resolveKey(source, key) {
  if (!source || !key) return undefined;
  if (Object.prototype.hasOwnProperty.call(source, key)) {
    return source[key];
  }
  const parts = String(key).split(".");
  let current = source;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    if (!Object.prototype.hasOwnProperty.call(current, part)) return undefined;
    current = current[part];
  }
  return current;
}

// Dynamic label formatter
export function formatDynamicLabel(value, lang = "en") {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const dict = PUBLIC_CONTENT[lang] || PUBLIC_CONTENT.en;
  if (dict[raw]) return dict[raw];
  const lower = raw.toLowerCase();
  if (dict[lower]) return dict[lower];
  return raw
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

// Translator factory used by admin components
export function createTranslator(lang = "en") {
  const activeLang = lang === "sw" ? "sw" : "en";
  return function t(key) {
    if (key == null || key === "") return "";
    return formatDynamicLabel(key, activeLang);
  };
}

const PublicLanguageContext = createContext(null);

export function PublicLanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);

  const setLanguage = useCallback((nextLang) => {
    const normalized = normalizeLanguage(nextLang);
    setLanguageState(normalized);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // Ignore storage write errors
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = language;
    }
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "sw" : "en");
  }, [language, setLanguage]);

  const activeDictionary = PUBLIC_CONTENT[language] || PUBLIC_CONTENT.en;

  const t = useCallback(
    (key, fallback) => {
      const fromActive = resolveKey(activeDictionary, key);
      if (fromActive !== undefined) return fromActive;
      const fromEnglish = resolveKey(PUBLIC_CONTENT.en, key);
      if (fromEnglish !== undefined) return fromEnglish;
      return fallback !== undefined ? fallback : key;
    },
    [activeDictionary]
  );

  const getServiceCopy = useCallback(
    (slug) => {
      const activeList = Array.isArray(activeDictionary.servicesList)
        ? activeDictionary.servicesList
        : [];
      const activeMatched = activeList.find((item) => item.slug === slug);
      const englishMatched = PUBLIC_CONTENT.en.servicesList.find(
        (item) => item.slug === slug
      );
      if (activeMatched || englishMatched) {
        return {
          ...englishMatched,
          ...activeMatched,
          highlights:
            Array.isArray(activeMatched?.highlights) &&
            activeMatched.highlights.length > 0
              ? activeMatched.highlights
              : englishMatched?.highlights || [],
        };
      }
      const fallbackName =
        resolveKey(activeDictionary, `serviceSlugs.${slug}`) ||
        resolveKey(PUBLIC_CONTENT.en, `serviceSlugs.${slug}`) ||
        String(slug || "").replace(/-/g, " ");
      return {
        slug,
        name: fallbackName,
        summary: "",
        highlights: [],
      };
    },
    [activeDictionary]
  );

  const formatDynamicLabelFn = useCallback(
    (value) => formatDynamicLabel(value, language),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      publicLang: language,
      setLanguage,
      setPublicLang: setLanguage,
      toggleLanguage,
      t,
      tp: t,
      getServiceCopy,
      serviceSlugs: STANDARD_SERVICE_SLUGS,
      copy: activeDictionary,
      formatDynamicLabel: formatDynamicLabelFn,
    }),
    [
      language,
      setLanguage,
      toggleLanguage,
      t,
      getServiceCopy,
      activeDictionary,
      formatDynamicLabelFn,
    ]
  );

  return (
    <PublicLanguageContext.Provider value={value}>
      {children}
    </PublicLanguageContext.Provider>
  );
}

export function usePublicLanguage() {
  const ctx = useContext(PublicLanguageContext);
  if (!ctx) {
    throw new Error("usePublicLanguage must be used within a PublicLanguageProvider");
  }
  return ctx;
}

export default PublicLanguageContext;