import { createContext, useContext, useState } from "react";

const PUBLIC_CONTENT = {
  en: {
    brandName: "GistyKitchen",
    regionBadge: "KES • Africa/Nairobi",
    portal: "Portal",
    signIn: "Sign In",
    signOut: "Sign Out",
    navHome: "Home",
    navAbout: "About",
    navServices: "Services",
    navMenus: "Menus",
    navGallery: "Gallery",
    navPricing: "Pricing",
    navFaq: "FAQ",
    navBlog: "Blog",
    navTestimonials: "Testimonials",
    navContact: "Contact",
    toggleLabel: "Kiswahili",
    homeBadge: "Nairobi & Rift Valley Catering",
    homeTitle: "Memorable Catering with Clear, Flexible Payment Plans",
    homeSubtitle:
      "From weddings and graduations to corporate lunches and family gatherings, GistyKitchen delivers fresh Kenyan and continental dishes in KES with an agreed deposit and clear balance schedule.",
    homeBookCta: "Book an Event",
    homeExploreMenus: "Explore Menus",
    howItWorksTitle: "How Booking & Payment Works",
    howItWorksSteps: [
      {
        title: "1. Share Your Event Details",
        desc: "Tell us your date, guest count, and preferred menu package in KES.",
      },
      {
        title: "2. Agree on Deposit & Balance",
        desc: "Lock in a custom agreed deposit and clear remaining balance schedule before event day.",
      },
      {
        title: "3. Pay via M-Pesa & Celebrate",
        desc: "Settle installments smoothly via M-Pesa STK Push or recorded manual payments.",
      },
    ],
    aboutBadge: "Our Story",
    aboutTitle: "Crafted in Kenya for Every Milestone",
    aboutBody:
      "GistyKitchen prepares flavorful meals with transparent quotes in KES, agreed deposits, and dependable event-day execution.",
    aboutHighlights: [
      "Fresh ingredients sourced locally across Kenya",
      "Transparent KES quotes with custom agreed deposits",
      "Punctual setup, service, and cleanup for every event",
    ],
    servicesBadge: "Catering Services",
    servicesTitle: "Full-Service Event Catering",
    servicesBookBtn: "Inquire About Service",
    servicesList: [
      {
        name: "Weddings & Receptions",
        desc: "Full buffet service, chafing stations, and attentive service staff for large and intimate celebrations.",
      },
      {
        name: "Corporate & Conferences",
        desc: "On-time morning teas, executive lunches, and working platters tailored for teams and workshops.",
      },
      {
        name: "Graduations & Family Gatherings",
        desc: "Hearty Kenyan favorites and celebratory spreads for home, garden, and hall events.",
      },
    ],
    menusBadge: "Sample Menus",
    menusTitle: "Signature Dishes & Buffets",
    menusBookBtn: "Book This Menu",
    menusList: [
      {
        name: "Classic Kenyan Feast",
        desc: "Pilau or biryani, beef stew, grilled chicken, kachumbari, chapati, and seasonal greens.",
      },
      {
        name: "Executive Buffet Spread",
        desc: "Herb-roasted chicken, braised beef, vegetable rice, stir-fried greens, and fruit platter.",
      },
      {
        name: "Celebration Platter & Dessert",
        desc: "Savory bites, grilled meats, accompaniments, and fresh tropical fruit or pastry finish.",
      },
    ],
    galleryBadge: "Event Gallery",
    galleryTitle: "Highlights from Recent Celebrations",
    galleryItems: [
      { title: "Garden Reception Buffet", caption: "Warm chafing stations and full table setup." },
      { title: "Corporate Luncheon", caption: "Individually balanced platters and hot mains." },
      { title: "Graduation Celebration", caption: "Generous Kenyan classics served fresh on site." },
    ],
    pricingBadge: "Transparent Pricing in KES",
    pricingTitle: "Packages & Agreed Deposit Plans",
    pricingSubtitle:
      "Lock your event date with a custom agreed deposit in KES and pay the remaining balance cleanly ahead of event day.",
    pricingSelectBtn: "Select Package",
    pricingPackages: [
      {
        name: "Essential Gathering",
        price: "From KES 45,000",
        note: "Custom agreed deposit + balance before event day",
        features: ["Up to 50 guests", "Two main dishes + rice & greens", "Service setup included"],
      },
      {
        name: "Celebration Buffet",
        price: "From KES 120,000",
        note: "Custom agreed deposit + scheduled balance",
        features: ["Up to 150 guests", "Three mains, sides, salad & dessert", "Dedicated serving team"],
      },
      {
        name: "Grand Wedding & Gala",
        price: "Custom KES Quote",
        note: "Negotiated deposit + milestone balance plan",
        features: ["150+ guests", "Tailored menu tasting & full buffet", "Full event-day kitchen & service crew"],
      },
    ],
    faqBadge: "Common Questions",
    faqTitle: "Frequently Asked Questions",
    faqItems: [
      {
        q: "How does the deposit and balance payment work?",
        a: "Instead of a rigid split, we agree on a custom deposit amount in KES to hold your date, with the remaining balance scheduled ahead of your event.",
      },
      {
        q: "Can payments be made via M-Pesa?",
        a: "Yes. Deposits and balances can be settled through M-Pesa STK Push or recorded manual payments in KES.",
      },
      {
        q: "How early should we send an inquiry?",
        a: "Sending your inquiry at least 2 to 4 weeks ahead helps secure your preferred date and menu customization.",
      },
    ],
    blogBadge: "Kitchen Notes",
    blogTitle: "Planning Tips & Catering Stories",
    blogPosts: [
      {
        title: "Estimating Portions Without Running Short",
        summary: "How guest counts, event duration, and side variety shape realistic catering quantities.",
      },
      {
        title: "Planning Stress-Free Event Budgets in KES",
        summary: "Why agreeing on a clear deposit and balance schedule keeps event planning predictable.",
      },
    ],
    testimonialsBadge: "Client Stories",
    testimonialsTitle: "Trusted by Hosts Across Kenya",
    testimonialsList: [
      {
        quote: "Food arrived hot, well-presented, and right on schedule. Our guests couldn't stop talking about it.",
        author: "Grace Wanjiku • Celebration Host",
      },
      {
        quote: "Clear KES pricing and flexible deposit terms made organizing our event smooth from start to finish.",
        author: "Daniel Kiprop • Event Organizer",
      },
    ],
    contactBadge: "Get in Touch",
    contactTitle: "Send an Event Inquiry",
    contactSubtitle:
      "Share your event date, guest estimate, and preferred package in KES.",
    contactName: "Your Name",
    contactPhone: "Phone / WhatsApp",
    contactDate: "Target Event Date",
    contactPackage: "Package / Topic",
    contactMessage: "Event Details & Guest Estimate",
    contactMessagePlaceholder: "Estimated guests, venue location, and menu preferences...",
    contactSubmit: "Submit Inquiry",
    contactSubmitting: "Sending Inquiry...",
    contactDirectTitle: "GistyKitchen Desk",
    contactPhoneLabel: "Phone / WhatsApp",
    contactEmailLabel: "Email",
    contactCurrencyLabel: "Currency & Timezone",
    contactPlanLabel: "Payment Plan",
    contactPlanValue: "Agreed Deposit + Remaining Balance",
    footerTagline:
      "Fresh event catering across Kenya with transparent KES pricing and flexible agreed deposits.",
    footerQuickLinks: "Quick Links",
    footerContact: "Contact",
    footerStaffAccess: "Team Portal",
    footerCopyright: "All rights reserved.",
  },
  sw: {
    brandName: "GistyKitchen",
    regionBadge: "KES • Africa/Nairobi",
    portal: "Tovuti ya Ndani",
    signIn: "Ingia",
    signOut: "Toka",
    navHome: "Nyumbani",
    navAbout: "Kuhusu",
    navServices: "Huduma",
    navMenus: "Menyu",
    navGallery: "Picha",
    navPricing: "Bei",
    navFaq: "Maswali",
    navBlog: "Blogi",
    navTestimonials: "Ushuhuda",
    navContact: "Wasiliana",
    toggleLabel: "English",
    homeBadge: "Upishi Nairobi & Bonde la Ufa",
    homeTitle: "Upishi Bora wenye Mipango Wazi ya Malipo",
    homeSubtitle:
      "Kuanzia harusi na mahafali hadi chakula cha ofisini na sherehe za familia, GistyKitchen huandaa vyakula vitamu vya Kenya na kimataifa kwa bei ya KES pamoja na amana iliyokubaliwa na ratiba wazi ya salio.",
    homeBookCta: "Weka Nafasi ya Tukio",
    homeExploreMenus: "Tazama Menyu",
    howItWorksTitle: "Jinsi Kuhifadhi na Kulipa Kunavyofanya Kazi",
    howItWorksSteps: [
      {
        title: "1. Shiriki Maelezo ya Tukio",
        desc: "Tuambie tarehe ya tukio, idadi ya wageni, na kifurushi cha menyu unachotaka kwa KES.",
      },
      {
        title: "2. Kubaliana Amana na Salio",
        desc: "Hifadhi nafasi kwa amana maalum iliyokubaliwa na mpango wazi wa salio kabla ya siku ya tukio.",
      },
      {
        title: "3. Lipa kupitia M-Pesa na Usherehekee",
        desc: "Lipa awamu kwa urahisi kupitia M-Pesa STK Push au malipo ya mkono yaliyorekodiwa.",
      },
    ],
    aboutBadge: "Historia Yetu",
    aboutTitle: "Tumeandaliwa Kenya kwa Kila Hatua Muhimu",
    aboutBody:
      "GistyKitchen huandaa chakula kitamu kwa makadirio ya wazi ya KES, amana iliyokubaliwa, na huduma ya kuaminika siku ya tukio.",
    aboutHighlights: [
      "Viungo vibichi vinavyopatikana maeneo mbalimbali ya Kenya",
      "Makadirio ya wazi ya KES yenye amana maalum zilizokubaliwa",
      "Maandalizi ya wakati, huduma nzuri, na usafi kwa kila tukio",
    ],
    servicesBadge: "Huduma za Upishi",
    servicesTitle: "Upishi Kamili wa Matukio",
    servicesBookBtn: "Uliza Kuhusu Huduma",
    servicesList: [
      {
        name: "Harusi na Sherehe za Mapokezi",
        desc: "Huduma kamili ya bafe, vyombo vya kuwekea chakula moto, na wahudumu makini kwa sherehe kubwa na ndogo.",
      },
      {
        name: "Ofisini na Mikutano",
        desc: "Chai ya asubuhi kwa wakati, chakula cha mchana cha hadhi, na sahani maalum kwa timu na warsha.",
      },
      {
        name: "Mahafali na Mikusanyiko ya Familia",
        desc: "Vyakula pendwa vya nyumbani na bafe za sherehe kwa matukio ya nyumbani, bustanini, au ukumbini.",
      },
    ],
    menusBadge: "Mifano ya Menyu",
    menusTitle: "Vyakula Maalum na Bafe",
    menusBookBtn: "Chagua Menyu Hii",
    menusList: [
      {
        name: "Zamu Kuu ya Kienyeji",
        desc: "Pilau au biriani, mchuzi wa nyama, kuku wa kuchoma, kachumbari, chapati, na mboga za majani.",
      },
      {
        name: "Bafe Maalum ya Wageni",
        desc: "Kuku aliyeokwa kwa viungo, nyama laini, wali wa mboga, mboga za kukaanga, na matunda.",
      },
      {
        name: "Sahani za Sherehe na Kitindamlo",
        desc: "Vitafunio vitamu, nyama choma, viambatanisho, na matunda mabichi au keki ya kumalizia.",
      },
    ],
    galleryBadge: "Picha za Matukio",
    galleryTitle: "Matukio ya Hivi Karibuni",
    galleryItems: [
      { title: "Bafe ya Sherehe Bustanini", caption: "Vyombo vya joto na mpangilio kamili wa meza." },
      { title: "Chakula cha Mchana Ofisini", caption: "Sahani zilizopangwa vizuri na vyakula vya moto." },
      { title: "Sherehe ya Mahafali", caption: "Vyakula vitamu vya Kenya vilivyoandaliwa siku ya tukio." },
    ],
    pricingBadge: "Bei Wazi kwa KES",
    pricingTitle: "Vifurushi na Mipango ya Amana",
    pricingSubtitle:
      "Hifadhi tarehe ya tukio lako kwa amana maalum iliyokubaliwa kwa KES na ulipe salio kabla ya siku ya tukio.",
    pricingSelectBtn: "Chagua Kifurushi",
    pricingPackages: [
      {
        name: "Kifurushi cha Msingi",
        price: "Kuanzia KES 45,000",
        note: "Amana iliyokubaliwa + salio kabla ya siku ya tukio",
        features: ["Hadi wageni 50", "Vyakula vikuu viwili + wali na mboga", "Maandalizi ya huduma yamejumuishwa"],
      },
      {
        name: "Bafe ya Sherehe",
        price: "Kuanzia KES 120,000",
        note: "Amana iliyokubaliwa + salio kwa ratiba",
        features: ["Hadi wageni 150", "Vyakula vikuu vitatu, viambatanisho, saladi na kitindamlo", "Timu maalum ya wahudumu"],
      },
      {
        name: "Harusi Kubwa na Gala",
        price: "Makadirio Maalum ya KES",
        note: "Amana iliyojadiliwa + mpango wa salio kwa hatua",
        features: ["Zaidi ya wageni 150", "Uonjaji wa menyu na bafe kamili", "Timu kamili ya jikoni na huduma siku ya tukio"],
      },
    ],
    faqBadge: "Maswali ya Kawaida",
    faqTitle: "Maswali Yanayoulizwa Mara kwa Mara",
    faqItems: [
      {
        q: "Malipo ya amana na salio hufanyikaje?",
        a: "Badala ya mgawanyo mgumu, tunakubaliana kiasi maalum cha amana kwa KES ili kuhifadhi tarehe yako, na salio linalobaki hulipwa kabla ya siku ya tukio.",
      },
      {
        q: "Je, malipo yanaweza kufanywa kupitia M-Pesa?",
        a: "Ndiyo. Amana na salio vinaweza kulipwa kupitia M-Pesa STK Push au kurekodiwa kama malipo ya mkono kwa KES.",
      },
      {
        q: "Tunapaswa kutuma swali mapema kiasi gani?",
        a: "Kutuma swali angalau wiki 2 hadi 4 kabla husaidia kuhifadhi tarehe unayotaka na kurekebisha menyu.",
      },
    ],
    blogBadge: "Maelezo ya Jikoni",
    blogTitle: "Vidokezo vya Kupanga na Hadithi za Upishi",
    blogPosts: [
      {
        title: "Kukadiria Kiasi cha Chakula Bila Upungufu",
        summary: "Jinsi idadi ya wageni, muda wa tukio, na aina ya viambatanisho zinavyosaidia kupanga chakula cha kutosha.",
      },
      {
        title: "Kupanga Bajeti ya Tukio kwa KES Bila Msongo",
        summary: "Kwa nini kukubaliana amana iliyo wazi na ratiba ya salio hurahisisha maandalizi ya tukio.",
      },
    ],
    testimonialsBadge: "Ushuhuda wa Wateja",
    testimonialsTitle: "Wanaotuamini Nchini Kenya",
    testimonialsList: [
      {
        quote: "Chakula kilifika kikiwa moto, kimepangwa vizuri, na kwa wakati. Wageni wetu walifurahia sana.",
        author: "Grace Wanjiku • Mwenyeji wa Sherehe",
      },
      {
        quote: "Bei wazi za KES na masharti rahisi ya amana yalifanya kupanga tukio letu kuwa rahisi kuanzia mwanzo hadi mwisho.",
        author: "Daniel Kiprop • Mratibu wa Tukio",
      },
    ],
    contactBadge: "Wasiliana Nasi",
    contactTitle: "Tuma Swali la Tukio",
    contactSubtitle:
      "Shiriki tarehe ya tukio, makadirio ya wageni, na kifurushi unachopendelea kwa KES.",
    contactName: "Jina Lako",
    contactPhone: "Simu / WhatsApp",
    contactDate: "Tarehe Inayolengwa ya Tukio",
    contactPackage: "Kifurushi / Mada",
    contactMessage: "Maelezo ya Tukio na Makadirio ya Wageni",
    contactMessagePlaceholder: "Makadirio ya wageni, mahali pa tukio, na mapendeleo ya menyu...",
    contactSubmit: "Tuma Swali",
    contactSubmitting: "Inatuma Swali...",
    contactDirectTitle: "Dawati la GistyKitchen",
    contactPhoneLabel: "Simu / WhatsApp",
    contactEmailLabel: "Barua Pepe",
    contactCurrencyLabel: "Sarafu na Saa",
    contactPlanLabel: "Mpango wa Malipo",
    contactPlanValue: "Amana Iliyokubaliwa + Salio",
    footerTagline:
      "Upishi safi wa matukio nchini Kenya kwa bei ya wazi ya KES na amana zinazokubaliwa.",
    footerQuickLinks: "Viungo vya Haraka",
    footerContact: "Mawasiliano",
    footerStaffAccess: "Tovuti ya Timu",
    footerCopyright: "Haki zote zimehifadhiwa.",
  },
};

const PublicLanguageContext = createContext(null);

export function PublicLanguageProvider({ children }) {
  const [publicLang, setPublicLang] = useState("en");

  function togglePublicLang() {
    setPublicLang((prev) => (prev === "en" ? "sw" : "en"));
  }

  function tp(key) {
    return PUBLIC_CONTENT[publicLang]?.[key] ?? PUBLIC_CONTENT.en[key] ?? key;
  }

  return (
    <PublicLanguageContext.Provider
      value={{
        publicLang,
        setPublicLang,
        togglePublicLang,
        tp,
      }}
    >
      {children}
    </PublicLanguageContext.Provider>
  );
}

export function usePublicLanguage() {
  const ctx = useContext(PublicLanguageContext);
  if (!ctx) {
    throw new Error("usePublicLanguage must be used within PublicLanguageProvider");
  }
  return ctx;
}